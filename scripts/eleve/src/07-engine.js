/* ================================================================
   ÉLÉVÉ — engine: auth, catalog, cart, coupons, checkout, payments,
   orders, wishlist, reviews, newsletter, analytics
   All pricing/stock/coupon decisions come from the catalog DB, never
   from client-submitted values — mirrors server-authoritative rules.
   ================================================================ */
const round2 = n => Math.round(n * 100) / 100;

/* ---------------- auth ---------------- */
ELV.Auth = {
  _attemptsKey(email) { return 'auth.attempts.' + email.toLowerCase(); },
  locked(email) { const a = ELV.store.get(this._attemptsKey(email)); return a && a.lockedUntil > Date.now() ? Math.ceil((a.lockedUntil - Date.now()) / 1000) : 0; },
  _fail(email) { const a = ELV.store.get(this._attemptsKey(email), { fails: 0 }); a.fails++; if (a.fails >= 5) { a.lockedUntil = Date.now() + 60000; a.fails = 0; } ELV.store.set(this._attemptsKey(email), a); },
  _clear(email) { ELV.store.del(this._attemptsKey(email)); },
  register({ firstName, lastName, email, password, confirm, terms }) {
    email = email.trim().toLowerCase();
    if (ELV.DB.data.users.some(u => u.email === email)) throw { field: 'email', msg: ELV.t('auth.emailInUse') };
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) throw { field: 'password', msg: ELV.t('auth.passWeak') };
    if (password !== confirm) throw { field: 'confirm', msg: ELV.t('auth.passMismatch') };
    const user = { id: ELV.uid('u'), firstName, lastName, email, role: 'customer', status: 'active', createdAt: ELV.nowISO(), addresses: [], sessions: [], loginHistory: [], resetTokens: [] };
    user.salt = ELV.newSalt();
    user.passHash = ELV.hashPassword(password, user.salt);
    ELV.DB.tx(d => d.users.push(user));
    /* merge guest cart + wishlist into the new account */
    this._startSession(user);
    ELV.Cart.mergeGuest(user.id); ELV.Wishlist.mergeGuest(user.id);
    ELV.Audit.log(user.email, 'auth.register');
    return user;
  },
  login(email, password) {
    email = email.trim().toLowerCase();
    const lock = this.locked(email);
    if (lock) throw { msg: ELV.t('auth.locked', { s: lock }) };
    const user = ELV.DB.data.users.find(u => u.email === email);
    const ok = user && user.status === 'active' && ELV.hashPassword(password, user.salt) === user.passHash;
    if (!ok) { this._fail(email); throw { msg: ELV.t('auth.invalid') }; }
    this._clear(email);
    this._startSession(user);
    ELV.Cart.mergeGuest(user.id); ELV.Wishlist.mergeGuest(user.id);
    ELV.Audit.log(user.email, 'auth.login');
    return user;
  },
  _startSession(user) {
    const session = { token: ELV.token(16), userId: user.id, device: navigator.userAgent.slice(0, 40), createdAt: ELV.nowISO() };
    user.sessions = [session]; /* single active session model: sign-in supersedes others */
    user.loginHistory = [{ at: session.createdAt, ok: true }].concat((user.loginHistory || []).slice(0, 9));
    ELV.store.set('session', { userId: user.id, token: session.token });
    ELV.DB.save();
  },
  logout() { ELV.store.del('session'); ELV.store.del('cart.guest'); ELV.Audit.log('session', 'auth.logout'); },
  requestReset(email) {
    email = email.trim().toLowerCase();
    const user = ELV.DB.data.users.find(u => u.email === email);
    if (!user) throw { msg: ELV.t('auth.emailNotFound') };
    const tok = { token: ELV.token(6).toUpperCase().slice(0, 6), expiresAt: Date.now() + 15 * 60000 };
    user.resetTokens = (user.resetTokens || []).filter(t => t.expiresAt > Date.now()); user.resetTokens.push(tok);
    ELV.DB.save();
    ELV.Audit.log(email, 'auth.reset_requested');
    return tok.token;
  },
  resetPassword(email, code, password) {
    email = email.trim().toLowerCase();
    const user = ELV.DB.data.users.find(u => u.email === email);
    if (!user) throw { msg: ELV.t('auth.emailNotFound') };
    const tok = (user.resetTokens || []).find(t => t.token === code && t.expiresAt > Date.now());
    if (!tok) throw { msg: ELV.t('auth.badCode') };
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(password)) throw { field: 'password', msg: ELV.t('auth.passWeak') };
    user.salt = ELV.newSalt(); user.passHash = ELV.hashPassword(password, user.salt);
    user.resetTokens = []; ELV.DB.save();
    ELV.Audit.log(email, 'auth.reset_completed');
    return true;
  },
  changePassword(user, current, next) {
    if (ELV.hashPassword(current, user.salt) !== user.passHash) throw { field: 'current', msg: ELV.t('acc.passWrong') };
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(next)) throw { field: 'next', msg: ELV.t('auth.passWeak') };
    user.salt = ELV.newSalt(); user.passHash = ELV.hashPassword(next, user.salt);
    ELV.DB.save(); ELV.Audit.log(user.email, 'auth.password_changed');
    return true;
  }
};
ELV.user = function () {
  const s = ELV.store.get('session');
  if (!s) return null;
  const u = ELV.DB.data.users.find(x => x.id === s.userId && x.sessions.some(sess => sess.token === s.token));
  return u || null;
};
ELV.actorKey = () => { const u = ELV.user(); return u ? 'u:' + u.id : 'guest'; };

/* ---------------- catalog ---------------- */
ELV.Catalog = {
  published() { return ELV.DB.data.products.filter(p => p.status === 'published'); },
  byId(id) { return ELV.DB.data.products.find(p => p.id === id) || null; },
  bySlug(slug) { return ELV.DB.data.products.find(p => p.slug === slug && p.status === 'published') || null; },
  variantsOf(productId) { return ELV.DB.data.variants.filter(v => v.productId === productId); },
  variantById(id) { return ELV.DB.data.variants.find(v => v.id === id) || null; },
  variantFor(productId, size, color) { return ELV.DB.data.variants.find(v => v.productId === productId && v.size === size && v.color === color) || null; },
  priceFor(product, variant = null) {
    const base = product.salePrice != null && product.salePrice < product.price ? product.salePrice : product.price;
    return variant && variant.price != null ? variant.price : base;
  },
  availabilityOf(product) {
    const vs = this.variantsOf(product.id);
    const total = ELV.sum(vs.map(v => v.stock));
    const bySize = {}; for (const s of product.sizes) bySize[s] = ELV.sum(vs.filter(v => v.size === s).map(v => v.stock));
    const byColor = {}; for (const c of product.colors) byColor[c] = ELV.sum(vs.filter(v => v.color === c).map(v => v.stock));
    return { total, bySize, byColor, inStock: total > 0 };
  },
  category(id) { return ELV.DB.data.categories.find(c => c.id === id) || null; },
  collection(idOrSlug) { const c = ELV.DB.data.collections; return c.find(x => x.slug === idOrSlug) || c.find(x => x.id === idOrSlug) || null; },
  colorsOf(products) { const set = new Map(); for (const p of products) for (const c of p.colors) { const col = ELV.COLORS[c]; if (col) set.set(c, col); } return [...set.entries()].map(([code, c]) => ({ code, ...c })); },
  sizesOf(products) { const order = ['XS','S','M','L','XL','XXL','ONE']; const set = new Set(); products.forEach(p => p.sizes.forEach(s => set.add(s))); return order.filter(s => set.has(s)); },
  PRESETS: {
    all: ps => ps,
    men: ps => ps.filter(p => p.gender === 'men' || p.gender === 'unisex'),
    women: ps => ps.filter(p => p.gender === 'women' || p.gender === 'unisex'),
    new: ps => ps.filter(p => p.isNew),
    best: ps => ps.filter(p => p.bestSeller)
  },
  SORTS: {
    featured: ps => ps.slice().sort((a, b) => (b.featured - a.featured) || (b.popularity - a.popularity)),
    newest: ps => ps.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    price_asc: ps => ps.slice().sort((a, b) => ELV.Catalog.priceFor(a) - ELV.Catalog.priceFor(b)),
    price_desc: ps => ps.slice().sort((a, b) => ELV.Catalog.priceFor(b) - ELV.Catalog.priceFor(a)),
    popular: ps => ps.slice().sort((a, b) => b.popularity - a.popularity)
  },
  query(opt = {}) {
    let ps = this.published();
    if (opt.preset && this.PRESETS[opt.preset]) ps = this.PRESETS[opt.preset](ps);
    if (opt.gender) ps = ps.filter(p => p.gender === opt.gender || p.gender === 'unisex');
    if (opt.col) { const c = this.collection(opt.col); ps = c ? ps.filter(p => p.collections.includes(c.id)) : []; }
    if (opt.cats && opt.cats.length) ps = ps.filter(p => opt.cats.includes(p.category));
    if (opt.sizes && opt.sizes.length) ps = ps.filter(p => { const a = this.availabilityOf(p); return opt.sizes.some(s => a.bySize[s] > 0); });
    if (opt.colors && opt.colors.length) ps = ps.filter(p => opt.colors.some(c => p.colors.includes(c)));
    if (opt.inStock === '1' || opt.inStock === 1 || opt.inStock === true) ps = ps.filter(p => this.availabilityOf(p).inStock);
    if (opt.min != null && opt.min !== '') ps = ps.filter(p => this.priceFor(p) >= +opt.min);
    if (opt.max != null && opt.max !== '') ps = ps.filter(p => this.priceFor(p) <= +opt.max);
    if (opt.q) {
      const q = String(opt.q).toLowerCase();
      ps = ps.filter(p => {
        const cat = this.category(p.category);
        const hay = [p.name, p.short, p.description, p.skuBase, cat ? cat.name : '', cat ? cat.group : '', p.collections.map(cc => (this.collection(cc) || {}).name || '')].join(' ').toLowerCase();
        return hay.includes(q);
      });
    }
    const total = ps.length;
    const sort = this.SORTS[opt.sort] && opt.sort ? opt.sort : 'featured';
    ps = this.SORTS[sort](ps);
    const per = opt.per || 12;
    const pages = Math.max(1, Math.ceil(total / per));
    const page = Math.min(Math.max(1, +(opt.page || 1)), pages);
    return { items: ps.slice((page - 1) * per, page * per), total, page, pages, per };
  },
  suggestions(q, limit = 6) {
    if (!q || q.length < 2) return [];
    return this.query({ q, per: limit, sort: 'popular' }).items.map(p => ({ name: p.name, slug: p.slug, price: this.priceFor(p), image: p.images[0], skuBase: p.skuBase }));
  },
  related(product, limit = 4) {
    return this.published().filter(p => p.id !== product.id)
      .map(p => ({ p, score: (p.gender === product.gender ? 2 : 0) + p.collections.filter(c => product.collections.includes(c)).length * 2 + (p.category === product.category ? 1 : 0) }))
      .sort((a, b) => b.score - a.score || b.p.popularity - a.p.popularity).slice(0, limit).map(x => x.p);
  }
};

/* ---------------- cart ---------------- */
ELV.Cart = {
  key() { return 'cart.' + ELV.actorKey(); },
  raw() { return ELV.store.get(this.key(), []); },
  save(lines) { ELV.store.set(this.key(), lines); },
  add(variantId, qty = 1) {
    const v = ELV.Catalog.variantById(variantId);
    if (!v) throw { msg: ELV.t('cart.couponInvalid') };
    const p = ELV.Catalog.byId(v.productId);
    if (!p || p.status !== 'published') throw { msg: ELV.t('pdp.unavailable') };
    if (v.stock <= 0) throw { msg: ELV.t('pdp.stockOut') };
    const lines = this.raw();
    const existing = lines.find(l => l.variantId === variantId);
    const cap = Math.min(v.stock, 10);
    if (existing) { if (existing.qty + qty > cap) throw { msg: ELV.t('cart.stockIssue', { n: cap }) }; existing.qty += qty; }
    else { if (qty > cap) throw { msg: ELV.t('cart.stockIssue', { n: cap }) }; lines.push({ variantId, qty, addedAt: ELV.nowISO() }); }
    this.save(lines); return true;
  },
  update(variantId, qty) {
    const lines = this.raw();
    if (qty <= 0) return this.remove(variantId);
    const v = ELV.Catalog.variantById(variantId);
    const cap = v ? Math.min(v.stock, 10) : 0;
    if (!v || cap <= 0) throw { msg: ELV.t('pdp.stockOut') };
    if (qty > cap) throw { msg: ELV.t('cart.stockIssue', { n: cap }) };
    const line = lines.find(l => l.variantId === variantId);
    if (line) { line.qty = qty; this.save(lines); }
    return true;
  },
  remove(variantId) { this.save(this.raw().filter(l => l.variantId !== variantId)); },
  clear() { this.save([]); },
  count() { return ELV.sum(this.hydrated().map(l => l.qty)); },
  mergeGuest(userId) {
    const guest = ELV.store.get('cart.guest', []), own = ELV.store.get('cart.u:' + userId, []);
    const merged = own.slice();
    for (const g of guest) { const ex = merged.find(m => m.variantId === g.variantId); if (ex) ex.qty = Math.min(10, ex.qty + g.qty); else merged.push(g); }
    ELV.store.set('cart.u:' + userId, merged); ELV.store.del('cart.guest');
  },
  /* hydrate against the live catalog — prices and availability ALWAYS recomputed */
  hydrated() {
    const lines = this.raw(); const out = [];
    for (const l of lines) {
      const v = ELV.Catalog.variantById(l.variantId);
      const p = v ? ELV.Catalog.byId(v.productId) : null;
      if (!v || !p || p.status !== 'published') { continue; } /* deleted/unpublished products drop silently */
      const unit = ELV.Catalog.priceFor(p, v);
      out.push({ ...l, variant: v, product: p, unitPrice: unit, lineTotal: round2(unit * l.qty), maxQty: Math.min(v.stock, 10), stockIssue: v.stock <= 0 });
    }
    return out;
  }
};

/* ---------------- coupons ---------------- */
ELV.Coupons = {
  find(code) { return ELV.DB.data.coupons.find(c => c.code.toUpperCase() === String(code).toUpperCase()); },
  validate(code, subtotal, userId = null) {
    const c = this.find(code);
    if (!c || !c.active) return { ok: false, reason: 'invalid' };
    if (c.expiresAt && new Date(c.expiresAt).getTime() < Date.now()) return { ok: false, reason: 'expired' };
    if (c.usageLimit && c.usedCount >= c.usageLimit) return { ok: false, reason: 'limit' };
    if (subtotal < c.minOrder) return { ok: false, reason: 'min', min: c.minOrder };
    if (userId && c.perUserLimit) {
      const used = ELV.DB.data.orders.filter(o => o.userId === userId && o.couponCode === c.code && !['cancelled', 'refunded'].includes(o.status)).length;
      if (used >= c.perUserLimit) return { ok: false, reason: 'limit' };
    }
    return { ok: true, coupon: c };
  },
  amountFor(c, subtotal, shippingPrice) {
    if (c.type === 'percent') return round2(subtotal * c.value / 100);
    if (c.type === 'fixed') return round2(Math.min(c.value, subtotal));
    if (c.type === 'freeship') return round2(shippingPrice);
    return 0;
  }
};

/* ---------------- totals (single source of truth) ---------------- */
ELV.Totals = {
  compute(lines, couponCode = null, methodId = null, userId = null) {
    const s = ELV.DB.data.settings;
    const subtotal = round2(ELV.sum(lines.map(l => l.lineTotal)));
    let discount = 0, couponApplied = null, shipping = 0, freeship = false;
    if (couponCode) {
      const v = ELV.Coupons.validate(couponCode, subtotal, userId);
      if (v.ok) {
        couponApplied = { code: v.coupon.code, type: v.coupon.type, value: v.coupon.value };
        if (v.coupon.type === 'freeship') freeship = true;
      }
    }
    const method = ELV.DB.data.shippingMethods.find(m => m.id === methodId) || null;
    const preDiscount = subtotal - discount;
    shipping = method ? method.price : 0;
    if (freeship) shipping = 0;
    else if (s.shipping.freeThreshold > 0 && subtotal >= s.shipping.freeThreshold) shipping = 0;
    if (couponApplied && couponApplied.type !== 'freeship') discount = ELV.Coupons.amountFor({ ...couponApplied, ...ELV.Coupons.find(couponApplied.code) }, subtotal, method ? method.price : 0);
    if (couponApplied && couponApplied.type === 'freeship') discount = 0;
    const taxable = Math.max(0, subtotal - discount);
    const tax = round2(taxable * s.taxRate);
    const total = round2(taxable + shipping + tax);
    return { subtotal, discount, shipping, tax, total, couponApplied: couponApplied ? { ...couponApplied } : null, shippingMethod: method ? { id: method.id, name: method.name, eta: method.eta } : null };
  }
};

/* ---------------- orders & checkout ---------------- */
ELV.Orders = {
  STATUS_FLOW: { awaiting_payment: ['paid', 'cancelled'], pending: ['paid', 'cancelled'], paid: ['processing', 'cancelled', 'refunded'], processing: ['shipped', 'cancelled'], shipped: ['delivered', 'refunded'], delivered: ['refunded'], cancelled: [], refunded: [] },
  canTransition(from, to) { return (this.STATUS_FLOW[from] || []).includes(to); },
  all() { return ELV.DB.data.orders.slice().sort((a, b) => b.placedAt.localeCompare(a.placedAt)); },
  byId(id) { return ELV.DB.data.orders.find(o => o.id === id) || null; },
  byNumber(number) { return ELV.DB.data.orders.find(o => o.number.toUpperCase() === String(number).toUpperCase()) || null; },
  forUser(userId) { return this.all().filter(o => o.userId === userId); },
  findByNumberAndEmail(number, email) { const o = this.byNumber(number); return o && email && o.email.toLowerCase() === email.trim().toLowerCase() ? o : null; },
  _nextNumber(d) {
    d.counters.order++;
    const dt = new Date(); const ymd = dt.getFullYear() + String(dt.getMonth() + 1).padStart(2, '0') + String(dt.getDate()).padStart(2, '0');
    return 'ELV-' + ymd + '-' + String(d.counters.order).padStart(4, '0');
  },
  place({ contact, address, methodId, couponCode }) {
    const lines = ELV.Cart.hydrated();
    if (!lines.length) throw { msg: ELV.t('co.emptyCart') };
    /* server-side stock re-validation before accepting the order */
    for (const l of lines) {
      const v = ELV.Catalog.variantById(l.variantId);
      if (!v || v.stock < l.qty) throw { msg: ELV.t('cart.stockIssue', { n: v ? v.stock : 0 }) };
    }
    const u = ELV.user();
    const totals = ELV.Totals.compute(lines, couponCode || null, methodId, u ? u.id : null);
    const method = ELV.DB.data.shippingMethods.find(m => m.id === methodId);
    if (!method) throw { msg: ELV.t('g.select') };
    let orderId;
    ELV.DB.tx(d => {
      orderId = ELV.uid('o');
      const number = this._nextNumber(d);
      for (const l of lines) { const v = d.variants.find(x => x.id === l.variantId); v.stock -= l.qty; }
      const order = {
        id: orderId, number, userId: u ? u.id : null, email: contact.email.toLowerCase(), status: 'awaiting_payment',
        items: lines.map(l => ({ productId: l.product.id, variantId: l.variant.id, sku: l.variant.sku, name: l.product.name, slug: l.product.slug, image: l.product.images[0], size: l.variant.size, color: ELV.COLORS[l.variant.color] ? ELV.COLORS[l.variant.color].name : l.variant.color, qty: l.qty, unitPrice: l.unitPrice, lineTotal: l.lineTotal })),
        address: { name: address.name, phone: address.phone, country: address.country, state: address.state, city: address.city, zip: address.zip, address: address.address, address2: address.address2 || '', instructions: address.instructions || '' },
        shippingMethod: { id: method.id, name: method.name, eta: method.eta, price: method.price },
        couponCode: totals.couponApplied ? totals.couponApplied.code : null,
        coupon: totals.couponApplied ? { code: totals.couponApplied.code, type: totals.couponApplied.type, value: totals.couponApplied.value, amount: totals.discount } : null,
        subtotal: totals.subtotal, discount: totals.discount, shipping: totals.shipping, tax: totals.tax, total: totals.total,
        paymentRef: null, paymentStatus: 'awaiting', trackingNumber: null, carrier: null,
        placedAt: ELV.nowISO(), updatedAt: ELV.nowISO(),
        statusHistory: [{ status: 'awaiting_payment', at: ELV.nowISO(), actor: u ? u.email : 'guest', note: 'Order placed' }]
      };
      d.orders.push(order);
      const c = totals.couponApplied ? d.coupons.find(x => x.code === totals.couponApplied.code) : null;
      if (c) c.usedCount++;
      d.auditLog.unshift({ at: ELV.nowISO(), actor: u ? u.email : contact.email, event: 'order.placed:' + number });
      if (d.auditLog.length > 200) d.auditLog.length = 200;
      return order;
    });
    const order = this.byId(orderId);
    ELV.Cart.clear();
    const intent = ELV.Payments.createIntent(order);
    return { order, intent };
  },
  setStatus(id, status, actor = 'system', note = '') {
    ELV.DB.tx(d => {
      const o = d.orders.find(x => x.id === id);
      if (!o) throw new Error('order not found');
      if (!this.canTransition(o.status, status)) throw { msg: 'Invalid transition ' + o.status + ' → ' + status };
      /* stock restoration on cancel/refund before shipment */
      if ((status === 'cancelled' || status === 'refunded') && !['shipped', 'delivered'].includes(o.status)) {
        for (const it of o.items) { const v = d.variants.find(x => x.id === it.variantId); if (v) v.stock += it.qty; }
      }
      if ((status === 'cancelled' || status === 'refunded') && o.couponCode) {
        const c = d.coupons.find(x => x.code === o.couponCode); if (c && c.usedCount > 0) c.usedCount--;
      }
      o.status = status; o.updatedAt = ELV.nowISO();
      o.statusHistory.push({ status, at: ELV.nowISO(), actor, note });
      if (status === 'refunded') { o.paymentStatus = 'refunded'; const p = d.payments.find(x => x.orderId === o.id); if (p) p.status = 'refunded'; }
      d.auditLog.unshift({ at: ELV.nowISO(), actor, event: 'order.status:' + o.number + '→' + status });
    });
    return this.byId(id);
  },
  cancelByCustomer(id) {
    const o = this.byId(id); const u = ELV.user();
    if (!o || !u || o.userId !== u.id) throw { msg: ELV.t('auth.invalid') };
    if (!this.canTransition(o.status, 'cancelled')) throw { msg: ELV.t('o.cancelRules') };
    return this.setStatus(id, 'cancelled', u.email, 'Cancelled by customer');
  },
  markTracking(id, { carrier, trackingNumber }) {
    ELV.DB.tx(d => { const o = d.orders.find(x => x.id === id); o.carrier = carrier; o.trackingNumber = trackingNumber; o.updatedAt = ELV.nowISO(); });
    return this.byId(id);
  }
};

/* ---------------- payments (provider-independent service) ---------------- */
ELV.Payments = {
  createIntent(order) {
    const intentId = 'pi_' + ELV.token(10);
    const amount = Math.round(order.total * 100);
    const sig = ELV.hmac(ELV.DB.data.settings.payment.secret, intentId + '|' + amount + '|' + order.number);
    ELV.DB.tx(d => {
      d.payments.push({ id: intentId, orderId: order.id, orderNumber: order.number, provider: d.settings.payment.provider, status: 'requires_action', amount, currency: d.settings.currency, intentAt: ELV.nowISO(), capturedAt: null, logs: [{ at: ELV.nowISO(), event: 'intent.created', amount }] });
      const o = d.orders.find(x => x.id === order.id); o.paymentRef = intentId; o.updatedAt = ELV.nowISO();
    });
    return { intentId, amount, sig, orderNumber: order.number };
  },
  /* verifies the callback signature the way a server verifies a gateway webhook */
  verifyCallback(intentId, amount, sig, outcome = 'success') {
    const expected = ELV.hmac(ELV.DB.data.settings.payment.secret, intentId + '|' + amount + '|' + (ELV.Payments.byIntent(intentId) || {}).orderNumber || '');
    const p = ELV.Payments.byIntent(intentId);
    if (!p) return { ok: false, reason: 'unknown_intent' };
    if (sig !== ELV.hmac(ELV.DB.data.settings.payment.secret, intentId + '|' + amount + '|' + p.orderNumber)) return { ok: false, reason: 'bad_signature' };
    if (p.status === 'succeeded') return { ok: true, idempotent: true, payment: p }; /* duplicate callback ignored */
    if (outcome !== 'success') {
      ELV.DB.tx(d => {
        const pp = d.payments.find(x => x.id === intentId); pp.status = outcome === 'cancel' ? 'cancelled' : 'failed';
        pp.logs.push({ at: ELV.nowISO(), event: 'callback.' + outcome, amount });
        const o = d.orders.find(x => x.id === pp.orderId);
        if (o && outcome === 'cancel' && o.status === 'awaiting_payment') { /* release reserved stock */ for (const it of o.items) { const v = d.variants.find(x => x.id === it.variantId); if (v) v.stock += it.qty; } o.status = 'cancelled'; o.paymentStatus = 'cancelled'; o.statusHistory.push({ status: 'cancelled', at: ELV.nowISO(), actor: 'system', note: 'Payment cancelled at gateway' }); }
        if (o && outcome === 'fail') { o.paymentStatus = 'failed'; o.statusHistory.push({ status: o.status, at: ELV.nowISO(), actor: 'system', note: 'Payment declined — order remains awaiting payment' }); }
      });
      return { ok: false, reason: outcome === 'cancel' ? 'cancelled' : 'declined' };
    }
    ELV.DB.tx(d => {
      const pp = d.payments.find(x => x.id === intentId);
      pp.status = 'succeeded'; pp.capturedAt = ELV.nowISO(); pp.logs.push({ at: ELV.nowISO(), event: 'callback.verified', amount }); pp.logs.push({ at: ELV.nowISO(), event: 'order.marked_paid' });
      const o = d.orders.find(x => x.id === pp.orderId);
      if (o.status === 'awaiting_payment' || o.status === 'pending') {
        o.status = 'paid'; o.paymentStatus = 'succeeded'; o.updatedAt = ELV.nowISO();
        o.statusHistory.push({ status: 'paid', at: ELV.nowISO(), actor: 'system', note: 'Gateway callback verified (HMAC)' });
      }
    });
    return { ok: true, payment: ELV.Payments.byIntent(intentId) };
  },
  byIntent(intentId) { return ELV.DB.data.payments.find(p => p.id === intentId) || null; },
  all() { return ELV.DB.data.payments.slice().sort((a, b) => b.intentAt.localeCompare(a.intentAt)); }
};

/* ---------------- wishlist ---------------- */
ELV.Wishlist = {
  key() { return 'wishlist.' + ELV.actorKey(); },
  list() { return ELV.store.get(this.key(), []); },
  has(productId) { return this.list().includes(productId); },
  toggle(productId) {
    let l = this.list();
    if (l.includes(productId)) { l = l.filter(x => x !== productId); ELV.toast(ELV.t('pdp.removedWish')); }
    else { l.push(productId); ELV.toast(ELV.t('pdp.addedWish')); }
    ELV.store.set(this.key(), l); return l.includes(productId);
  },
  mergeGuest(userId) {
    const guest = ELV.store.get('wishlist.guest', []), own = ELV.store.get('wishlist.u:' + userId, []);
    ELV.store.set('wishlist.u:' + userId, [...new Set(own.concat(guest))]); ELV.store.del('wishlist.guest');
  },
  hydrated() { return this.list().map(id => ELV.Catalog.byId(id)).filter(Boolean).filter(p => p.status === 'published'); }
};

/* ---------------- reviews / newsletter / account ---------------- */
ELV.Reviews = {
  approvedFor(productId) { return ELV.DB.data.reviews.filter(r => r.productId === productId && r.status === 'approved').sort((a, b) => b.createdAt.localeCompare(a.createdAt)); },
  summary(productId) { const rs = this.approvedFor(productId); return rs.length ? { count: rs.length, avg: round2(rs.reduce((a, r) => a + r.rating, 0) / rs.length) } : { count: 0, avg: 0 }; },
  add({ productId, rating, title, body }) {
    const u = ELV.user();
    if (!u) throw { msg: ELV.t('pdp.reviewLogin') };
    const r = { id: ELV.uid('r'), productId, userId: u.id, name: u.firstName + ' ' + u.lastName.charAt(0) + '.', rating: Math.max(1, Math.min(5, +rating)), title, body, status: 'pending', createdAt: ELV.nowISO() };
    ELV.DB.tx(d => d.reviews.push(r));
    return r;
  },
  moderate(id, status) { ELV.DB.tx(d => { const r = d.reviews.find(x => x.id === id); if (r) r.status = status; }); }
};
ELV.Newsletter = {
  subscribe(email, consent) {
    email = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw { msg: ELV.t('home.news.invalid') };
    if (!consent) throw { msg: ELV.t('home.news.consentReq') };
    if (ELV.DB.data.subscribers.some(s => s.email === email)) throw { msg: ELV.t('home.news.dup') };
    ELV.DB.tx(d => d.subscribers.push({ id: ELV.uid('s'), email, consent: true, createdAt: ELV.nowISO() }));
    return true;
  }
};
ELV.Account = {
  updateProfile(user, { firstName, lastName }) { ELV.DB.tx(d => { const u = d.users.find(x => x.id === user.id); u.firstName = firstName; u.lastName = lastName; }); return true; },
  addAddress(user, addr) { ELV.DB.tx(d => { const u = d.users.find(x => x.id === user.id); const a = { ...addr, id: ELV.uid('addr'), isDefault: u.addresses.length === 0 }; if (a.isDefault === true || addr.isDefault) u.addresses.forEach(x => x.isDefault = false); if (addr.isDefault) a.isDefault = true; u.addresses.push(a); }); },
  updateAddress(user, id, patch) { ELV.DB.tx(d => { const u = d.users.find(x => x.id === user.id); const a = u.addresses.find(x => x.id === id); Object.assign(a, patch, { id }); if (patch.isDefault) u.addresses.forEach(x => x.isDefault = x.id === id); }); },
  deleteAddress(user, id) { ELV.DB.tx(d => { const u = d.users.find(x => x.id === user.id); u.addresses = u.addresses.filter(x => x.id !== id); if (u.addresses.length && !u.addresses.some(x => x.isDefault)) u.addresses[0].isDefault = true; }); }
};

/* ---------------- analytics ---------------- */
ELV.Analytics = {
  PAID: ['paid', 'processing', 'shipped', 'delivered'],
  summary() {
    const d = ELV.DB.data;
    const paidOrders = d.orders.filter(o => this.PAID.includes(o.status));
    const revenue = round2(ELV.sum(paidOrders.map(o => o.total)));
    return {
      revenue, orders: paidOrders.length, customers: d.users.filter(u => u.role === 'customer').length,
      products: d.products.length, pending: d.orders.filter(o => ['awaiting_payment', 'pending', 'paid', 'processing'].includes(o.status)).length,
      subscribers: d.subscribers.length, pendingReviews: d.reviews.filter(r => r.status === 'pending').length,
      openMessages: d.messages.filter(m => m.status === 'open').length
    };
  },
  revenueByDay(days = 30) {
    const d = ELV.DB.data; const out = [];
    for (let i = days - 1; i >= 0; i--) {
      const day = new Date(Date.now() - i * 86400000); const key = day.toISOString().slice(0, 10);
      const rev = ELV.sum(d.orders.filter(o => this.PAID.includes(o.status) && o.placedAt.slice(0, 10) === key).map(o => o.total));
      out.push({ date: key, value: round2(rev) });
    }
    return out;
  },
  bestSellers(limit = 5) {
    const d = ELV.DB.data; const map = new Map();
    for (const o of d.orders.filter(o => this.PAID.includes(o.status))) for (const it of o.items) map.set(it.name, (map.get(it.name) || 0) + it.qty);
    return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, limit).map(([name, qty]) => ({ name, qty }));
  },
  lowStock() {
    const th = ELV.DB.data.settings.lowStockThreshold;
    return ELV.DB.data.variants.filter(v => v.stock <= th).map(v => ({ ...v, product: ELV.Catalog.byId(v.productId) })).filter(x => x.product);
  }
};
ELV.Audit = {
  log(actor, event) { ELV.DB.tx(d => { d.auditLog.unshift({ at: ELV.nowISO(), actor, event }); if (d.auditLog.length > 200) d.auditLog.length = 200; }); }
};

/* ---------------- recently viewed ---------------- */
ELV.Recent = {
  push(productId) { let l = ELV.store.get('recent', []); l = [productId, ...l.filter(x => x !== productId)].slice(0, 8); ELV.store.set('recent', l); },
  list() { return ELV.store.get('recent', []).map(id => ELV.Catalog.byId(id)).filter(Boolean).filter(p => p.status === 'published'); }
};

/* ---------------- settings management (admin) ---------------- */
ELV.Settings = {
  update(patch) { ELV.DB.tx(d => { Object.assign(d.settings, patch); }); },
  updateDeep(path, value) { ELV.DB.tx(d => { const keys = path.split('.'); let o = d.settings; while (keys.length > 1) o = o[keys.shift()]; o[keys[0]] = value; }); }
};
