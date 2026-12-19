/* ================================================================
   ÉLÉVÉ — cart page, checkout wizard, test-mode gateway, callback,
   confirmation, order tracking
   ================================================================ */
ELV.Pages = ELV.Pages || {};

/* ---------- cart page ---------- */
ELV.Pages.cart = function () {
  ELV.setMeta(ELV.t('cart.title') + ' — ÉLÉVÉ', ELV.t('cart.title'), location.href);
  const lines = ELV.Cart.hydrated();
  const coupon = ELV.state.draftCoupon || null;
  const s = ELV.DB.data.settings;
  if (!lines.length) {
    document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('cart.title')) + '<div class="container section">' + ELV.empty(ELV.t('cart.empty'), ELV.t('cart.emptyBody'), '#/shop', ELV.t('cart.continue')) + '</div>';
    return;
  }
  const totals = ELV.Totals.compute(lines, coupon);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('cart.title'), ELV.t('cart.freeShipHint', { m: ELV.money(s.shipping.freeThreshold) })) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="checkout-layout">' +
    '<div>' + lines.map(l => '<div class="cart-line" style="grid-template-columns:110px 1fr auto"><a href="#/product/' + l.product.slug + '"><img src="' + l.product.images[0] + '" alt="' + ELV.esc(l.product.name) + '" style="width:110px;height:138px"></a>' +
      '<div class="cl-info"><h4 style="font-size:1.05rem">' + ELV.esc(l.product.name) + '</h4><div class="variant">' + ELV.esc((ELV.COLORS[l.variant.color] || {}).name || '') + ' · ' + ELV.esc(l.variant.size) + ' · <span class="num">' + ELV.esc(l.variant.sku) + '</span></div>' +
      '<div class="cl-controls"><span class="stepper"><button aria-label="−" onclick="ELV.Pages.cartQty(\'' + l.variantId + '\',' + (l.qty - 1) + ')">−</button><span class="qty-val">' + l.qty + '</span><button aria-label="+" onclick="ELV.Pages.cartQty(\'' + l.variantId + '\',' + (l.qty + 1) + ')">+</button></span>' +
      '<button class="remove-btn" onclick="ELV.Pages.cartRemove(\'' + l.variantId + '\')">' + ELV.t('misc.remove') + '</button></div></div>' +
      '<div class="cl-line-total num">' + ELV.money(l.lineTotal) + '</div></div>').join('') +
    '<div class="form-actions mt-5"><a class="btn btn--quiet" href="#/shop">' + ELV.t('cart.continue') + '</a></div></div>' +
    '<aside class="summary-card"><h3>' + ELV.t('co.summary') + '</h3>' +
    (totals.couponApplied ? '<div class="coupon-applied"><span>' + ELV.icon('tag') + ' ' + totals.couponApplied.code + '</span><button class="text-btn" onclick="ELV.Pages.cartCoupon(null)">' + ELV.t('cart.couponRemove') + '</button></div>'
      : '<form class="coupon-row" onsubmit="ELV.Pages.cartCoupon(this.code.value);return false"><input name="code" placeholder="' + ELV.t('cart.coupon') + '" aria-label="' + ELV.t('cart.coupon') + '"><button class="btn btn--quiet btn--sm">' + ELV.t('cart.couponApply') + '</button></form>') +
    '<div class="totals-row"><span>' + ELV.t('cart.subtotal') + '</span><span class="num">' + ELV.money(totals.subtotal) + '</span></div>' +
    (totals.discount ? '<div class="totals-row"><span>' + ELV.t('cart.discount') + ' (' + ELV.esc(totals.couponApplied.code) + ')</span><span class="num">−' + ELV.money(totals.discount) + '</span></div>' : '') +
    '<div class="totals-row"><span>' + ELV.t('cart.shipping') + '</span><span class="num">' + (totals.shipping === 0 ? ELV.t('cart.free') : ELV.money(totals.shipping)) + '</span></div>' +
    '<div class="totals-row"><span>' + ELV.t('cart.tax') + ' (' + Math.round(ELV.DB.data.settings.taxRate * 100) + '%)</span><span class="num">' + ELV.money(totals.tax) + '</span></div>' +
    '<div class="totals-row grand"><span>' + ELV.t('cart.total') + '</span><span class="num">' + ELV.money(totals.total) + '</span></div>' +
    '<a class="btn btn--primary btn--full mt-4" href="#/checkout">' + ELV.t('cart.checkout') + '</a>' +
    '<p class="form-note mt-3">' + ELV.icon('shield') + ' ' + ELV.t('pay.securedBy') + '</p></aside>' +
    '</div></div>';
};
ELV.Pages.cartQty = (id, q) => { try { ELV.Cart.update(id, q); } catch (e) { ELV.toast(e.msg || e.message, 'err'); } ELV.Pages.cart(); ELV.Header.updateCounts(); };
ELV.Pages.cartRemove = id => { ELV.Cart.remove(id); ELV.toast(ELV.t('cart.itemRemoved')); ELV.Pages.cart(); ELV.Header.updateCounts(); };
ELV.Pages.cartCoupon = code => {
  if (!code) { ELV.state.draftCoupon = null; ELV.Pages.cart(); return; }
  const v = ELV.Coupons.validate(code, ELV.Totals.compute(ELV.Cart.hydrated()).subtotal, ELV.user()?.id || null);
  if (!v.ok) { ELV.toast(ELV.t({ invalid: 'cart.couponInvalid', expired: 'cart.couponExpired', min: 'cart.couponMin', limit: 'cart.couponLimit' }[v.reason], { m: v.min ? ELV.money(v.min) : '' }), 'err'); return; }
  ELV.state.draftCoupon = v.coupon.code; ELV.toast(ELV.t('cart.couponOk', { c: v.coupon.code }), 'ok'); ELV.Pages.cart();
};

/* ---------- checkout wizard ---------- */
ELV.Pages.checkout = function () {
  const lines = ELV.Cart.hydrated();
  if (!lines.length) { ELV.Router.go('#/cart'); return; }
  const u = ELV.user();
  const st = ELV.state.co = ELV.state.co || {
    step: 1, contact: null, address: null, methodId: 'std', sameAs: false,
    addressId: u && u.addresses.length ? u.addresses.find(a => a.isDefault)?.id || u.addresses[0].id : null
  };
  ELV.setMeta(ELV.t('co.title') + ' — ÉLÉVÉ', ELV.t('co.title'), location.href);
  const totals = ELV.Totals.compute(lines, ELV.state.draftCoupon, st.methodId, u?.id || null);
  const steps = ['co.s1', 'co.s2', 'co.s3', 'co.s4'].map((k, i) => '<div class="step ' + (st.step === i + 1 ? 'current' : st.step > i + 1 ? 'done' : '') + '">' + (i + 1) + '. ' + ELV.t(k) + '</div>').join('');
  const summary = '<aside class="summary-card"><h3>' + ELV.t('co.summary') + '</h3>' +
    lines.map(l => '<div class="mini-line"><img src="' + l.product.images[0] + '" alt=""><div class="m-info"><span>' + ELV.esc(l.product.name) + '</span><div class="variant">' + ELV.esc(l.variant.size) + ' · ' + ELV.esc((ELV.COLORS[l.variant.color] || {}).name || '') + ' × ' + l.qty + '</div></div><span class="num">' + ELV.money(l.lineTotal) + '</span></div>').join('') +
    (ELV.state.draftCoupon ? '<div class="coupon-applied mt-3"><span>' + ELV.icon('tag') + ' ' + ELV.state.draftCoupon + '</span><button class="text-btn" onclick="ELV.state.draftCoupon=null;ELV.Pages.checkout()">' + ELV.t('cart.couponRemove') + '</button></div>' : '<form class="coupon-row mt-3" onsubmit="ELV.state.draftCoupon=this.code.value.toUpperCase();ELV.Pages.checkout();return false"><input name="code" placeholder="' + ELV.t('cart.coupon') + '"><button class="btn btn--quiet btn--sm">' + ELV.t('cart.couponApply') + '</button></form>') +
    '<div class="totals-row"><span>' + ELV.t('cart.subtotal') + '</span><span class="num">' + ELV.money(totals.subtotal) + '</span></div>' +
    (totals.discount ? '<div class="totals-row"><span>' + ELV.t('cart.discount') + '</span><span class="num">−' + ELV.money(totals.discount) + '</span></div>' : '') +
    '<div class="totals-row"><span>' + ELV.t('cart.shipping') + '</span><span class="num">' + (totals.shipping === 0 ? ELV.t('cart.free') : ELV.money(totals.shipping)) + '</span></div>' +
    '<div class="totals-row"><span>' + ELV.t('cart.tax') + '</span><span class="num">' + ELV.money(totals.tax) + '</span></div>' +
    '<div class="totals-row grand"><span>' + ELV.t('cart.total') + '</span><span class="num">' + ELV.money(totals.total) + '</span></div></aside>';

  let stepHtml = '';
  if (st.step === 1) {
    stepHtml = '<h2 class="mb-4" style="font-size:var(--fs-h3)">' + ELV.t('co.info') + '</h2><form id="co-form" novalidate>' +
      '<div class="form-grid">' +
      ELV.field('name', ELV.t('co.name'), 'text', st.contact?.name || (u ? u.firstName + ' ' + u.lastName : ''), true) +
      ELV.field('email', ELV.t('co.email'), 'email', st.contact?.email || (u ? u.email : ''), true) +
      ELV.field('phone', ELV.t('co.phone'), 'tel', st.contact?.phone || '', true) + '</div>' +
      (!u ? '<p class="form-note">' + ELV.t('co.needAccount') + ' <a href="#/login?next=' + encodeURIComponent('#/checkout') + '" class="text-btn">' + ELV.t('auth.login') + '</a></p>' : '') +
      '<div class="form-actions"><button class="btn btn--primary">' + ELV.t('co.next') + '</button></div></form>';
  } else if (st.step === 2) {
    const addrs = u ? u.addresses : [];
    stepHtml = '<h2 class="mb-4" style="font-size:var(--fh3);font-size:var(--fs-h3)">' + ELV.t('co.shipping') + '</h2><form id="co-form" novalidate>' +
      (addrs.length ? '<div class="pay-methods mb-4">' + addrs.map(a => '<label class="pay-method' + (st.addressId === a.id ? ' active' : '') + '"><input type="radio" name="savedAddr" value="' + a.id + '" ' + (st.addressId === a.id ? 'checked' : '') + ' onchange="ELV.state.co.addressId=this.value;ELV.Pages.checkout()"><div><strong>' + ELV.esc(a.label) + '</strong> — ' + ELV.esc(a.address) + ', ' + ELV.esc(a.city) + ' ' + ELV.esc(a.zip) + '</div></label>').join('') + '</div>' : '') +
      '<div class="form-grid">' +
      ELV.field('name', ELV.t('co.name'), 'text', st.address?.name || st.contact?.name || '', true) +
      ELV.field('phone', ELV.t('co.phone'), 'tel', st.address?.phone || st.contact?.phone || '', true) +
      ELV.field('country', ELV.t('co.country'), 'text', st.address?.country || 'United States', true) +
      ELV.field('state', ELV.t('co.state'), 'text', st.address?.state || '', true) +
      ELV.field('city', ELV.t('co.city'), 'text', st.address?.city || '', true) +
      ELV.field('zip', ELV.t('co.zip'), 'text', st.address?.zip || '', true) +
      ELV.field('address', ELV.t('co.address'), 'text', st.address?.address || '', true, 'span-2') +
      ELV.field('address2', ELV.t('co.address2'), 'text', st.address?.address2 || '', false, 'span-2') +
      ELV.field('instructions', ELV.t('co.instructions'), 'text', st.address?.instructions || '', false, 'span-2') + '</div>' +
      (u ? '<label class="checkbox-row"><input type="checkbox" name="sameAs" ' + (st.sameAs ? 'checked' : '') + '> ' + ELV.t('co.sameAs') + '</label>' : '') +
      '<div class="form-actions"><button type="button" class="btn btn--quiet" onclick="ELV.state.co.step=1;ELV.Pages.checkout()">' + ELV.t('co.back') + '</button><button class="btn btn--primary">' + ELV.t('co.next') + '</button></div></form>';
  } else if (st.step === 3) {
    const methods = ELV.DB.data.shippingMethods.filter(m => m.active);
    stepHtml = '<h2 class="mb-4" style="font-size:var(--fs-h3)">' + ELV.t('co.method') + '</h2><div class="pay-methods mb-4">' +
      methods.map(m => { const t = ELV.Totals.compute(lines, ELV.state.draftCoupon, m.id, u?.id || null); return '<label class="pay-method' + (st.methodId === m.id ? ' active' : '') + '"><input type="radio" name="method" value="' + m.id + '" ' + (st.methodId === m.id ? 'checked' : '') + ' onchange="ELV.state.co.methodId=this.value;ELV.Pages.checkout()"><div style="flex:1"><strong>' + ELV.esc(m.name) + '</strong> <span style="color:var(--gray)">— ' + ELV.esc(m.eta) + '</span></div><span class="num">' + (t.shipping === 0 ? ELV.t('cart.free') : ELV.money(t.shipping)) + '</span></label>'; }).join('') + '</div>' +
      '<h2 class="mb-4" style="font-size:var(--fs-h3)">' + ELV.t('co.review') + '</h2>' +
      '<div class="card mb-4"><h3>' + ELV.t('co.info') + '</h3><p style="margin:0;color:var(--gray)">' + ELV.esc(st.contact.name) + ' · ' + ELV.esc(st.contact.email) + ' · ' + ELV.esc(st.contact.phone) + '</p></div>' +
      '<div class="card mb-4"><h3>' + ELV.t('co.shipping') + '</h3><p style="margin:0;color:var(--gray)">' + ELV.esc(st.address.name) + ', ' + ELV.esc(st.address.address) + (st.address.address2 ? ', ' + ELV.esc(st.address.address2) : '') + ', ' + ELV.esc(st.address.city) + ' ' + ELV.esc(st.address.zip) + ', ' + ELV.esc(st.address.country) + (st.address.instructions ? ' — “' + ELV.esc(st.address.instructions) + '”' : '') + '</p></div>' +
      '<div class="card mb-4"><h3>' + ELV.t('o.items') + '</h3>' + lines.map(l => '<div class="mini-line"><img src="' + l.product.images[0] + '" alt=""><div class="m-info">' + ELV.esc(l.product.name) + '<div class="variant">' + ELV.esc(l.variant.size) + ' · ' + ELV.esc((ELV.COLORS[l.variant.color] || {}).name || '') + ' × ' + l.qty + '</div></div><span class="num">' + ELV.money(l.lineTotal) + '</span></div>').join('') + '</div>' +
      '<div class="form-actions"><button type="button" class="btn btn--quiet" onclick="ELV.state.co.step=2;ELV.Pages.checkout()">' + ELV.t('co.back') + '</button><button class="btn btn--primary" id="place-btn">' + ELV.t('co.placeOrder') + ' · ' + ELV.money(totals.total) + '</button></div>' +
      '<p class="form-note mt-3">' + ELV.icon('lock') + ' ' + ELV.t('co.orderNote') + '</p>';
  }
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('co.title')) + '<div class="container section" style="padding-top:var(--sp-4)">' +
    '<div class="checkout-steps">' + steps + '</div>' +
    '<div class="checkout-layout"><div>' +
    '<div class="test-mode-banner"><strong>' + ELV.t('pay.mode') + '</strong> — ' + ELV.t('pay.securedBy') + '</div>' + stepHtml + '</div>' + summary + '</div></div>';

  const form = document.getElementById('co-form');
  if (st.step === 1 && form) form.onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ name: [ELV.R.req], email: [ELV.R.req, ELV.R.email], phone: [ELV.R.req, ELV.R.phone] }, form);
    if (!data) return;
    ELV.state.co.contact = data; ELV.state.co.step = 2; ELV.Pages.checkout();
  };
  if (st.step === 2 && form) form.onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ name: [ELV.R.req], phone: [ELV.R.req, ELV.R.phone], country: [ELV.R.req], state: [ELV.R.req], city: [ELV.R.req], zip: [ELV.R.req], address: [ELV.R.req] }, form);
    if (!data) return;
    data.sameAs = form.sameAs?.checked || false;
    ELV.state.co.address = data;
    if (data.sameAs && u) { ELV.Account.addAddress(u, data); ELV.toast(ELV.t('co.savedTo') + ' ' + ELV.t('acc.addresses')); }
    ELV.state.co.step = 3; ELV.Pages.checkout();
  };
  if (st.step === 3) document.getElementById('place-btn').onclick = () => {
    try {
      const { order, intent } = ELV.Orders.place({ contact: st.contact, address: st.address, methodId: st.methodId, couponCode: ELV.state.draftCoupon });
      ELV.state.draftCoupon = null; ELV.state.co = null;
      location.hash = '#/pay/' + intent.intentId + '?s=' + intent.sig + '&a=' + intent.amount;
    } catch (e) { ELV.toast(e.msg || e.message, 'err'); }
  };
};
/* field builder + validation rule shorthands */
ELV.R = { req: { rule: 'req' }, email: { rule: 'email' }, phone: { rule: 'phone' }, min6: { rule: 'min', n: 6 } };
ELV.field = (name, label, type, val = '', req = false, cls = '') =>
  '<div class="field ' + cls + '"><label for="f-' + name + '">' + label + (req ? '' : ' <span style="opacity:.6">(' + ELV.t('misc.optional') + ')</span>') + '</label>' +
  '<input id="f-' + name + '" name="' + name + '" type="' + type + '" value="' + ELV.esc(val) + '"' + (req ? ' required' : '') + (type === 'email' ? ' autocomplete="email"' : '') + '><span class="err"></span></div>';

/* ---------- test-mode gateway ---------- */
ELV.Pages.gateway = function ({ params, query }) {
  const p = ELV.Payments.byIntent(params.id);
  if (!p) { ELV.renderNotFound(); return; }
  const order = ELV.Orders.byId(p.orderId);
  const s = ELV.DB.data.settings;
  ELV.setMeta(ELV.t('pay.title'), '', null);
  document.getElementById('view').innerHTML = '<div class="section"><div class="container">' +
    '<div class="test-mode-banner" style="max-width:480px;margin-inline:auto"><strong>' + ELV.t('pay.mode') + '</strong></div>' +
    '<div class="gateway"><div class="g-head"><div><div style="font-family:var(--font-display);font-size:1.4rem">ÉLÉVÉ</div><div style="font-size:var(--fs-xs);color:var(--gray);letter-spacing:.14em">' + ELV.t('pay.title') + '</div></div><div class="amount num">' + ELV.money(p.amount / 100) + '</div></div>' +
    '<p class="form-note mb-4">' + ELV.t('o.order') + ' <strong class="num">' + ELV.esc(order.number) + '</strong> · ' + ELV.t('a.date') + ' ' + ELV.dateFmt(p.intentAt) + '</p>' +
    '<form id="gw-form" novalidate>' +
    '<div class="field"><label for="gw-card">' + ELV.t('pay.card') + '</label><input id="gw-card" name="card" inputmode="numeric" placeholder="4242 4242 4242 4242" required><span class="err"></span></div>' +
    '<div class="form-grid">' + ELV.field('holder', ELV.t('pay.holder'), 'text', '', true) + ELV.field('exp', ELV.t('pay.exp'), 'text', '', true) + '</div>' +
    '<div class="form-grid">' + ELV.field('cvc', ELV.t('pay.cvc'), 'text', '', true) + '<div></div></div>' +
    '<p class="form-note">' + ELV.t('pay.hint') + '</p>' +
    '<button class="btn btn--primary btn--full mt-2" id="gw-pay">' + ELV.t('pay.pay', { m: ELV.money(p.amount / 100) }) + '</button>' +
    '<button type="button" class="btn btn--quiet btn--full mt-2" id="gw-cancel">' + ELV.t('pay.cancel') + '</button></form></div>' +
    '<p class="form-note mt-4" style="text-align:center;max-width:560px;margin-inline:auto">' + ELV.icon('lock') + ' ' + ELV.esc(s.payment.provider.toUpperCase()) + ' · HMAC intent signature: <span class="num" style="word-break:break-all">' + ELV.esc(String(query.s || '').slice(0, 16)) + '…</span></p>' +
    '</div></div>';
  document.getElementById('gw-cancel').onclick = () => {
    location.hash = '#/pay/callback/' + params.id + '?s=' + query.s + '&a=' + query.a + '&outcome=cancel';
  };
  document.getElementById('gw-form').onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ card: [ELV.R.req, { rule: 'custom', fn: v => /^\d{14,19}$/.test(v.replace(/\s/g, '')) ? '' : ELV.t('g.number') }], holder: [ELV.R.req], exp: [ELV.R.req], cvc: [ELV.R.req] }, e.target);
    if (!data) return;
    const btn = document.getElementById('gw-pay');
    btn.disabled = true; btn.textContent = ELV.t('pay.processing');
    const outcome = /9995$/.test(data.card.replace(/\s/g, '')) ? 'fail' : 'success';
    setTimeout(() => { location.hash = '#/pay/callback/' + params.id + '?s=' + query.s + '&a=' + query.a + '&outcome=' + outcome; }, 900);
  };
};

/* ---------- gateway callback (server-verified) ---------- */
ELV.Pages.payCallback = function ({ params, query }) {
  const res = ELV.Payments.verifyCallback(params.id, query.a, query.s, query.outcome || 'success');
  const p = ELV.Payments.byIntent(params.id);
  if (res.ok && res.idempotent) { ELV.Router.go('#/order/' + p.orderNumber); return; }
  if (res.ok) { ELV.toast(ELV.t('pay.success'), 'ok'); ELV.Router.go('#/order/' + p.orderNumber); return; }
  const order = p ? ELV.Orders.byId(p.orderId) : null;
  if (res.reason === 'cancelled') { ELV.toast(ELV.t('pay.cancelled'), 'err'); document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('pay.failed')) + '<div class="container section">' + ELV.empty(ELV.t('pay.cancelled'), order ? ELV.t('o.order') + ' ' + order.number : '', order ? '#/checkout' : '#/', ELV.t('pay.retry')) + '</div>'; return; }
  ELV.toast(ELV.t('pay.declined'), 'err');
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('pay.failed')) + '<div class="container section">' +
    ELV.empty(ELV.t('pay.declined'), order ? ELV.t('o.order') + ' ' + order.number + ' — ' + ELV.t('o.status.' + order.status) : '', '#/checkout', ELV.t('pay.retry')) + '</div>';
};

/* ---------- order confirmation / details ---------- */
ELV.Pages.order = function ({ params }) {
  const o = ELV.Orders.byNumber(params.number);
  if (!o) { ELV.renderNotFound(); return; }
  const u = ELV.user();
  const isOwner = u && o.userId === u.id;
  const isAdmin = u && u.role === 'admin';
  /* guests may view via the session-stamped ref; ownership enforced otherwise */
  if (o.userId && !isOwner && !isAdmin) { ELV.Router.go('#/login?next=' + encodeURIComponent('#/order/' + o.number)); return; }
  ELV.setMeta(ELV.t('o.order') + ' ' + o.number + ' — ÉLÉVÉ', '', null);
  const canCancel = ['awaiting_payment', 'pending', 'paid', 'processing'].includes(o.status);
  const timeline = ['awaiting_payment', 'paid', 'processing', 'shipped', 'delivered'];
  const tlIndex = { awaiting_payment: 0, pending: 0, paid: 1, processing: 2, shipped: 3, delivered: 4, cancelled: -1, refunded: -2 };
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('conf.title'), ELV.t('conf.body', { email: o.email })) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="checkout-layout">' +
    '<div><div class="card mb-4"><div class="flex-between wrap"><div><div class="kicker">' + ELV.t('conf.number') + '</div><h3 class="num" style="font-size:1.5rem">' + ELV.esc(o.number) + '</h3></div>' +
    '<div style="text-align:end"><span class="status-pill ' + o.status + '">' + ELV.t('o.status.' + o.status) + '</span><div class="form-note mt-2">' + ELV.t('o.placed') + ' ' + ELV.dateFmt(o.placedAt) + '</div></div></div></div>' +
    (['cancelled', 'refunded'].includes(o.status) ? '' : '<div class="card mb-4"><h3>' + ELV.t('track.history') + '</h3><div class="order-timeline">' + timeline.map((st, i) => {
      const h = o.statusHistory.filter(x => x.status === st).pop();
      const cls = i < tlIndex[o.status] ? 'done' : i === tlIndex[o.status] ? 'current' : '';
      return '<div class="tl-step ' + cls + '"><span class="tl-dot">' + (i < tlIndex[o.status] ? '✓' : i + 1) + '</span><div class="tl-body"><h4>' + ELV.t('o.status.' + st) + '</h4><div class="when">' + (h ? ELV.dateFmt(h.at) : '—') + '</div></div></div>';
    }).join('') + '</div>' +
    (o.trackingNumber ? '<p class="mt-3 form-note">' + ELV.t('o.carrier') + ': <strong>' + ELV.esc(o.carrier) + '</strong> · ' + ELV.t('o.tracking') + ': <strong class="num">' + ELV.esc(o.trackingNumber) + '</strong></p>' : '') + '</div>') +
    '<div class="card mb-4"><h3>' + ELV.t('o.items') + '</h3>' + o.items.map(it => '<div class="mini-line"><img src="' + it.image + '" alt="' + ELV.esc(it.name) + '"><div class="m-info"><a href="#/product/' + it.slug + '">' + ELV.esc(it.name) + '</a><div class="variant">' + ELV.esc(it.size) + ' · ' + ELV.esc(it.color) + ' · <span class="num">' + ELV.esc(it.sku) + '</span> × ' + it.qty + '</div></div><span class="num">' + ELV.money(it.lineTotal) + '</span></div>').join('') + '</div>' +
    '<div class="card"><h3>' + ELV.t('co.shipping') + '</h3><p style="margin:0;color:var(--gray)">' + ELV.esc(o.address.name) + ', ' + ELV.esc(o.address.address) + (o.address.address2 ? ', ' + ELV.esc(o.address.address2) : '') + ', ' + ELV.esc(o.address.city) + ' ' + ELV.esc(o.address.zip) + ', ' + ELV.esc(o.address.country) + '</p>' +
    '<p class="form-note mt-2">' + ELV.esc(o.shippingMethod.name) + ' — ' + ELV.esc(o.shippingMethod.eta) + (o.address.instructions ? ' · “' + ELV.esc(o.address.instructions) + '”' : '') + '</p></div></div>' +
    '<aside class="summary-card"><h3>' + ELV.t('co.summary') + '</h3>' +
    '<div class="totals-row"><span>' + ELV.t('cart.subtotal') + '</span><span class="num">' + ELV.money(o.subtotal) + '</span></div>' +
    (o.discount ? '<div class="totals-row"><span>' + ELV.t('cart.discount') + ' (' + ELV.esc(o.couponCode) + ')</span><span class="num">−' + ELV.money(o.discount) + '</span></div>' : '') +
    '<div class="totals-row"><span>' + ELV.t('cart.shipping') + '</span><span class="num">' + (o.shipping === 0 ? ELV.t('cart.free') : ELV.money(o.shipping)) + '</span></div>' +
    '<div class="totals-row"><span>' + ELV.t('cart.tax') + '</span><span class="num">' + ELV.money(o.tax) + '</span></div>' +
    '<div class="totals-row grand"><span>' + ELV.t('cart.total') + '</span><span class="num">' + ELV.money(o.total) + '</span></div>' +
    '<p class="form-note mt-3">' + ELV.t('acc.snapshotNote') + '</p>' +
    (o.status === 'awaiting_payment' ? '<a class="btn btn--primary btn--full mt-3" href="' + ELV.payAgainHref(o) + '">' + ELV.t('o.payNow') + '</a>' : '') +
    (canCancel ? '<button class="btn btn--danger btn--full mt-2" id="cancel-btn">' + ELV.t('o.cancel') + '</button>' : '') +
    '<a class="btn btn--ghost btn--full mt-2" href="' + (u ? '#/account/orders' : '#/tracking') + '">' + (u ? ELV.t('acc.orders') : ELV.t('track.title')) + '</a></aside>' +
    '</div></div>';
  const cb = document.getElementById('cancel-btn');
  if (cb) cb.onclick = async () => {
    if (!(await ELV.confirm(ELV.t('o.cancel') + ' ' + o.number + '?', { yes: ELV.t('o.cancel') }))) return;
    try { ELV.Orders.cancelByCustomer(o.id); ELV.toast(ELV.t('o.cancelOk', { n: o.number }), 'ok'); ELV.Pages.order({ params }); } catch (e) { ELV.toast(e.msg || e.message, 'err'); }
  };
};
ELV.payAgainHref = o => { const p = ELV.DB.data.payments.find(x => x.orderId === o.id && x.status !== 'succeeded'); if (p) { const sig = ELV.hmac(ELV.DB.data.settings.payment.secret, p.id + '|' + p.amount + '|' + o.number); return '#/pay/' + p.id + '?s=' + sig + '&a=' + p.amount; } return '#/'; };

/* ---------- public tracking ---------- */
ELV.Pages.tracking = function ({ query }) {
  ELV.setMeta(ELV.t('track.title') + ' — ÉLÉVÉ', ELV.t('track.body'), location.href);
  let result = null, notFound = false;
  if (query.n && query.e) {
    result = ELV.Orders.findByNumberAndEmail(query.n, query.e);
    notFound = !result;
  }
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('track.title'), ELV.t('track.body')) +
    '<div class="container section" style="padding-top:var(--sp-4);max-width:640px">' +
    '<form id="track-form" class="card"><div class="form-grid">' +
    ELV.field('n', ELV.t('track.number'), 'text', query.n || '', true) +
    ELV.field('e', ELV.t('co.email'), 'email', query.e || '', true) + '</div>' +
    '<button class="btn btn--primary btn--full">' + ELV.t('track.submit') + '</button></form>' +
    (notFound ? '<div class="mt-4">' + ELV.empty(ELV.t('track.notFound'), ELV.t('contact.body'), '#/contact', ELV.t('nav.contact')) + '</div>' : '') +
    (result ? '<div class="mt-5"><div class="card"><div class="flex-between wrap"><h3 class="num" style="font-size:1.3rem">' + ELV.esc(result.number) + '</h3><span class="status-pill ' + result.status + '">' + ELV.t('o.status.' + result.status) + '</span></div>' +
      '<p class="form-note">' + ELV.t('o.placed') + ' ' + ELV.dateFmt(result.placedAt) + (result.trackingNumber ? ' · ' + ELV.t('o.tracking') + ' <strong class="num">' + ELV.esc(result.trackingNumber) + '</strong> (' + ELV.esc(result.carrier) + ')' : '') + '</p>' +
      '<div class="order-timeline">' + [['awaiting_payment'], ['paid'], ['processing'], ['shipped'], ['delivered']].map((x, i) => '').join('') +
      result.statusHistory.map(h => '<div class="tl-step done"><span class="tl-dot">✓</span><div class="tl-body"><h4>' + ELV.t('o.status.' + h.status) + '</h4><div class="when">' + ELV.dateFmt(h.at) + '</div></div></div>').join('') + '</div>' +
      '<a class="btn btn--ghost btn--full mt-3" href="#/order/' + result.number + '">' + ELV.t('o.invoice') + '</a></div></div>' : '') +
    '</div>';
  const f = document.getElementById('track-form');
  f.onsubmit = e => { e.preventDefault(); const d = ELV.form({ n: [ELV.R.req], e: [ELV.R.req, ELV.R.email] }, f); if (d) ELV.Router.go('#/tracking?n=' + encodeURIComponent(d.n) + '&e=' + encodeURIComponent(d.e)); };
};

/* ---------- collections index ---------- */
ELV.Pages.collections = function () {
  ELV.setMeta(ELV.t('col.title') + ' — ÉLÉVÉ', ELV.t('col.body'), location.href);
  const cols = ELV.DB.data.collections;
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('col.title'), ELV.t('col.body')) +
    '<div class="container section" style="padding-top:var(--sp-3)"><div class="collection-grid">' +
    cols.map(c => { const n = ELV.Catalog.query({ col: c.slug, per: 999 }).total; return '<a class="collection-card reveal" href="#/collection/' + c.slug + '"><img src="' + c.image + '" alt="' + ELV.esc(c.name) + '" loading="lazy"><div class="info"><h3>' + ELV.esc(c.name) + '</h3><p>' + ELV.esc(c.description) + '</p><span class="link-u">' + ELV.t('col.explore') + ' · ' + ELV.t('col.pieces', { n }) + '</span></div></a>'; }).join('') +
    '</div></div>';
  ELV.observeReveals();
};
