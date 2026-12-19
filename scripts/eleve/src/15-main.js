/* ================================================================
   ÉLÉVÉ — routes, boot, embedded test suite
   ================================================================ */
(function () {
  const R = ELV.Router;
  R.add('/', ELV.Pages.home, { title: false });
  R.add('/shop', q => ELV.Pages.catalog({ title: ELV.t('shop.title.all'), preset: 'all', kicker: 'ÉLÉVÉ' }), { title: false });
  R.add('/men', q => ELV.Pages.catalog({ title: ELV.t('shop.title.men'), preset: 'men', kicker: 'ÉLÉVÉ' }), { title: false });
  R.add('/women', q => ELV.Pages.catalog({ title: ELV.t('shop.title.women'), preset: 'women', kicker: 'ÉLÉVÉ' }), { title: false });
  R.add('/new', q => ELV.Pages.catalog({ title: ELV.t('shop.title.new'), preset: 'new', kicker: 'Autumn — Winter 2026' }), { title: false });
  R.add('/best', q => ELV.Pages.catalog({ title: ELV.t('shop.title.best'), preset: 'best', kicker: 'The most coveted' }), { title: false });
  R.add('/collections', ELV.Pages.collections, { title: false });
  R.add('/collection/:slug', ({ params }) => { const c = ELV.Catalog.collection(params.slug); if (!c) { ELV.renderNotFound(); return; } ELV.Pages.catalog({ title: c.name, col: c.slug, kicker: ELV.t('shop.title.collection') }); }, { title: false });
  R.add('/product/:slug', ELV.Pages.product, { title: false });
  R.add('/search', ({ query }) => ELV.Pages.catalog({ title: ELV.t('shop.title.search') + (query.q ? ': “' + query.q + '”' : ''), preset: 'all', kicker: ELV.t('nav.search') }), { title: false });
  R.add('/cart', ELV.Pages.cart);
  R.add('/checkout', ELV.Pages.checkout);
  R.add('/pay/:id', ELV.Pages.gateway, { noScroll: false });
  R.add('/pay/callback/:id', ELV.Pages.payCallback);
  R.add('/order/:number', ELV.Pages.order);
  R.add('/tracking', ELV.Pages.tracking);
  R.add('/about', ELV.Pages.about);
  R.add('/contact', ELV.Pages.contact);
  R.add('/faq', ELV.Pages.faq);
  R.add('/size-guide', ELV.Pages.sizeGuide);
  R.add('/shipping', ELV.Pages.shipping);
  R.add('/returns', ELV.Pages.returns);
  R.add('/privacy', ELV.Pages.privacy);
  R.add('/terms', ELV.Pages.terms);
  R.add('/login', ELV.Pages.login);
  R.add('/register', ELV.Pages.register);
  R.add('/forgot', ELV.Pages.forgot);
  R.add('/reset', ELV.Pages.reset);
  R.add('/account', ELV.Pages.accountHome, { auth: true });
  R.add('/account/profile', ELV.Pages.accountProfile, { auth: true });
  R.add('/account/addresses', ELV.Pages.accountAddresses, { auth: true });
  R.add('/account/orders', ELV.Pages.accountOrders, { auth: true });
  R.add('/account/wishlist', ELV.Pages.accountWishlist, { auth: true });
  R.add('/account/security', ELV.Pages.accountSecurity, { auth: true });
  R.add('/admin', ELV.Pages.adminDashboard, { admin: true });
  R.add('/admin/products', ELV.Pages.adminProducts, { admin: true });
  R.add('/admin/categories', ELV.Pages.adminCategories, { admin: true });
  R.add('/admin/inventory', ELV.Pages.adminInventory, { admin: true });
  R.add('/admin/orders', ELV.Pages.adminOrders, { admin: true });
  R.add('/admin/customers', ELV.Pages.adminCustomers, { admin: true });
  R.add('/admin/coupons', ELV.Pages.adminCoupons, { admin: true });
  R.add('/admin/payments', ELV.Pages.adminPayments, { admin: true });
  R.add('/admin/reviews', ELV.Pages.adminReviews, { admin: true });
  R.add('/admin/homepage', ELV.Pages.adminHomepage, { admin: true });
  R.add('/admin/content', ELV.Pages.adminContent, { admin: true });
  R.add('/admin/analytics', ELV.Pages.adminAnalytics, { admin: true });
  R.add('/admin/settings', ELV.Pages.adminSettings, { admin: true });
  R.add('/admin/diagnostics', ELV.Pages.adminDiagnostics, { admin: true });
})();

/* ---------------- preloader (signature opening sequence) ---------------- */
ELV.Preloader = {
  init() {
    const pl = document.getElementById('preloader'); if (!pl) return;
    const view = document.getElementById('view');
    const reveal = () => { ELV._plLock = false; document.body.classList.remove('pl-lock'); view.classList.add('hero-go'); ELV.observeReveals(true); };
    const finish = () => {
      if (pl.dataset.done) return; pl.dataset.done = '1';
      pl.classList.add('done'); reveal();
      setTimeout(() => { try { pl.remove(); } catch (e) {} }, 900);
    };
    let reduced = false, seen = false;
    try { reduced = matchMedia('(prefers-reduced-motion: reduce)').matches; seen = !!sessionStorage.getItem('elv-pl'); sessionStorage.setItem('elv-pl', '1'); } catch (e) {}
    if (reduced || seen) { pl.classList.add('instant'); setTimeout(reveal, 60); setTimeout(() => { try { pl.remove(); } catch (e) {} }, 200); return; }
    ELV._plLock = true; document.body.classList.add('pl-lock');
    let fired = false;
    const once = fn => { if (fired) return; fired = true; fn(); };
    const t0 = Date.now();
    /* let the opening sequence breathe even on fast loads — release at ~1.9s or on late load */
    const onLoad = () => once(() => setTimeout(finish, Math.max(120, 1900 - (Date.now() - t0))));
    if (document.readyState === 'complete') onLoad();
    else window.addEventListener('load', onLoad, { once: true });
    setTimeout(() => once(onLoad), 2450); /* hard cap */
  }
};

/* ---------------- boot ---------------- */
ELV.boot = function () {
  ELV.Preloader.init();
  ELV.DB.load();
  try { const _h = ELV.DB.data.settings.hero; if (_h.image && _h.image.indexOf('hero-main.jpg') >= 0) _h.image = 'assets/img/hero-equestrian.jpg'; } catch (e) {}
  document.documentElement.lang = ELV.state.locale === 'fa' ? 'fa' : 'en';
  document.documentElement.dir = ELV.state.locale === 'fa' ? 'rtl' : 'ltr';
  window.addEventListener('hashchange', () => {
    ELV.CartDrawer.close();
    ELV.modal.close();
    const path = ELV.Router.parse().path;
    const isAdmin = path.startsWith('/admin');
    document.getElementById('site-footer').style.display = isAdmin ? 'none' : '';
    document.getElementById('announcement').style.display = isAdmin ? 'none' : '';
    ELV.Header.render();
    ELV.Footer.render();
    ELV.Router.render();
    if (ELV.Cinema) ELV.Cinema.onRoute();
  });
  ELV.Header.render();
  ELV.Footer.render();
  ELV.Router.render();
  if (ELV.Cinema) ELV.Cinema.init();
  window.addEventListener('error', e => { if (e.message && !/ResizeObserver/.test(e.message)) ELV.toast('Error: ' + e.message, 'err'); });
  /* hero parallax */
  let _plTick = false;
  window.addEventListener('scroll', () => {
    if (_plTick) return; _plTick = true;
    requestAnimationFrame(() => {
      _plTick = false;
      try {
        if (matchMedia('(prefers-reduced-motion: reduce)').matches || innerWidth < 861) return;
        const img = document.querySelector('.hero .hero-media img');
        if (!img) return;
        img.style.transform = 'translateY(' + Math.min(window.scrollY, 1000) * .16 + 'px)';
      } catch (e) {}
    });
  }, { passive: true });
};

/* ---------------- embedded engineering test suite ---------------- */
ELV.runTests = function () {
  const cases = [];
  const t = (name, fn) => {
    try { const r = fn(); cases.push([name, r === true || (r && r.ok), typeof r === 'string' ? r : (r && r.msg) || '']); }
    catch (e) { cases.push([name, false, e.message || String(e)]); }
  };
  const eq = (a, b, eps = 0.01) => Math.abs(a - b) <= eps || a === b;
  const snap = JSON.stringify(ELV.DB.data);
  try {
    t('sha256 known vector ("abc")', () => ELV.sha256('abc') === 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
    t('HMAC-SHA256 RFC vector', () => ELV.hmac('key', 'The quick brown fox jumps over the lazy dog') === 'f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8');
    t('XSS escaping (esc)', () => { const out = ELV.esc('<scr' + 'ipt>alert("x")</scr' + 'ipt>'); return !out.includes('<') && out.includes('&lt;'); });
    t('Price: sale price honored', () => ELV.Catalog.priceFor(ELV.Catalog.byId('p01')) === 890);
    t('Price: variant override', () => { const p = ELV.Catalog.byId('p14'); const v = ELV.Catalog.variantFor('p14', 'ONE', 'IVR'); return ELV.Catalog.priceFor(p, v) === 340; });
    t('Coupon: expired rejected', () => ELV.Coupons.validate('ARCHIVE50', 5000).reason === 'expired');
    t('Coupon: min-order guard', () => ELV.Coupons.validate('SILVER15', 500).reason === 'min' && ELV.Coupons.validate('SILVER15', 2000).ok);
    t('Coupon: unknown code rejected', () => ELV.Coupons.validate('NOPE-404', 1000).reason === 'invalid');
    t('Totals: percent coupon math', () => { const lines = [{ lineTotal: 1000 }]; const tt = ELV.Totals.compute(lines, 'WELCOME10', 'std'); const th = ELV.DB.data.settings.shipping.freeThreshold; const ship = 1000 >= th ? 0 : 18; const taxable = 1000 - 100; return eq(tt.discount, 100) && eq(tt.tax, round2(taxable * ELV.DB.data.settings.taxRate)) && eq(tt.total, round2(taxable + ship + taxable * ELV.DB.data.settings.taxRate)) && tt.couponApplied.code === 'WELCOME10'; });
    t('Totals: free shipping threshold', () => ELV.Totals.compute([{ lineTotal: 900 }], null, 'std').shipping === 0);
    t('Cart: rejects out-of-stock add', () => { try { ELV.Cart.add('v_slp-chm-xs', 1); return false; } catch (e) { return true; } });
    t('Cart: caps quantity at stock', () => { const v = ELV.Catalog.DB || null; try { ELV.Cart.add('v_tote-ivr-one', 10); return false; } catch (e) { return /stock|موجودی/i.test(e.msg); } });
    t('Order status: illegal transition rejected', () => { try { ELV.Orders.setStatus('o1', 'shipped', 'test'); return false; } catch (e) { return /Invalid transition/.test(e.msg); } });
    t('Catalog: filters compose (category+price)', () => { const r = ELV.Catalog.query({ cats: ['w-dresses'], min: 1000 }); return r.items.length > 0 && r.items.every(p => p.category === 'w-dresses' && ELV.Catalog.priceFor(p) >= 1000); });
    t('Catalog: search by SKU prefix', () => ELV.Catalog.query({ q: 'SLP' }).total > 0);
    t('Auth: duplicate registration rejected', () => { try { ELV.Auth.register({ firstName: 'X', lastName: 'Y', email: 'customer@eleve.demo', password: 'Passw0rdX', confirm: 'Passw0rdX', terms: true }); return false; } catch (e) { return /account|حساب/i.test(e.msg); } });
    t('Auth: password stretch deterministic', () => { const h1 = ELV.hashPassword('Test!123', 'salt-x'); const h2 = ELV.hashPassword('Test!123', 'salt-x'); const h3 = ELV.hashPassword('Test!124', 'salt-x'); return h1 === h2 && h1 !== h3; });
    t('i18n: EN/FA dictionaries complete', () => {
      const src = Array.from(document.scripts).map(s => s.textContent).join('');
      const used = new Set(); const re = /\bt\('([a-z0-9.-]+)'/gi; let m;
      while ((m = re.exec(src))) used.add(m[1]);
      const dynamic = [...used].filter(k => k.endsWith('.'));
      const staticKeys = [...used].filter(k => !k.endsWith('.'));
      const missEn = staticKeys.filter(k => !(k in ELV.I18N.en));
      const missFa = staticKeys.filter(k => !(k in ELV.I18N.fa));
      if (missEn.length || missFa.length) return { ok: false, msg: 'missing EN:[' + missEn.join(',') + '] FA:[' + missFa.join(',') + '] dynamic:' + dynamic.length };
      return { ok: true, msg: staticKeys.length + ' keys verified in EN+FA (+' + dynamic.length + ' dynamic prefixes)' };
    });
    t('Inventory: order placement decrements stock', () => {
      const before = ELV.Catalog.variantById('v_wct-ivr-s').stock;
      ELV.state.co = { step: 3, contact: { name: 'Test', email: 'qa@eleve.demo', phone: '+1 555 000' }, address: { name: 'Test', phone: '+1 555 000', country: 'US', state: 'NY', city: 'NYC', zip: '10012', address: '1 Test St' }, methodId: 'std' };
      ELV.Cart.add('v_wct-ivr-s', 1);
      const { order } = ELV.Orders.place({ contact: ELV.state.co.contact, address: ELV.state.co.address, methodId: 'std', couponCode: null });
      const after = ELV.Catalog.variantById('v_wct-ivr-s').stock;
      ELV.state.co = null;
      return { ok: after === before - 1 && order.status === 'awaiting_payment', msg: 'stock ' + before + '→' + after + ', status=' + order.status };
    });
    t('Payments: bad HMAC signature rejected', () => { const o = ELV.DB.data.orders.find(x => x.paymentRef); return ELV.Payments.verifyCallback('pi_' + 'nonexistent', 1, 'bad').ok === false && ELV.Payments.verifyCallback(ELV.Payments.all()[0].id, 12345, 'forged-sig').ok === false; });
    t('Payments: valid callback marks paid (idempotent)', () => {
      const o = ELV.Orders.all().find(x => x.status === 'awaiting_payment');
      if (!o) return { ok: true, msg: 'no awaiting order (skipped)' };
      const p = ELV.Payments.byIntent(o.paymentRef);
      const sig = ELV.hmac(ELV.DB.data.settings.payment.secret, p.id + '|' + p.amount + '|' + o.number);
      const r1 = ELV.Payments.verifyCallback(p.id, String(p.amount), sig);
      const r2 = ELV.Payments.verifyCallback(p.id, String(p.amount), sig);
      return { ok: r1.ok && r2.ok && r2.idempotent && ELV.Orders.byId(o.id).status === 'paid', msg: 'verified + idempotent replay accepted' };
    });
    t('Order lifecycle: paid→shipped→delivered', () => {
      const o = ELV.Orders.all().find(x => x.status === 'paid');
      if (!o) return { ok: true, msg: 'no paid order (skipped)' };
      ELV.Orders.setStatus(o.id, 'processing', 'qa'); ELV.Orders.setStatus(o.id, 'shipped', 'qa'); ELV.Orders.setStatus(o.id, 'delivered', 'qa');
      return ELV.Orders.byId(o.id).status === 'delivered';
    });
    t('Inventory: cancellation restores stock', () => {
      const v = ELV.DB.data.variants.find(x => x.sku === 'SCF-SLV-ONE');
      const before = v.stock;
      ELV.state.co = { step: 3, contact: { name: 'Test', email: 'qa@eleve.demo', phone: '+1 555 000' }, address: { name: 'Test', phone: '+1 555', country: 'US', state: 'NY', city: 'NYC', zip: '10012', address: '1 Test' }, methodId: 'std' };
      ELV.Cart.add(v.id, 1);
      const { order } = ELV.Orders.place({ contact: ELV.state.co.contact, address: ELV.state.co.address, methodId: 'std', couponCode: null });
      ELV.state.co = null;
      const afterPlace = ELV.Catalog.variantById(v.id).stock;
      ELV.Orders.setStatus(order.id, 'cancelled', 'qa');
      const afterCancel = ELV.Catalog.variantById(v.id).stock;
      return { ok: afterPlace === before - 1 && afterCancel === before, msg: before + '→' + afterPlace + '→' + afterCancel };
    });
    t('Order snapshot: stored total matches recomputation', () => { const o = ELV.Orders.all()[0]; return eq(o.total, round2(o.subtotal - o.discount + o.shipping + o.tax)); });
    t('Data integrity: every variant maps to a product', () => ELV.DB.data.variants.every(v => ELV.Catalog.byId(v.productId)));
  } finally {
    ELV.DB.data = JSON.parse(snap);
    ELV.store.set('db', ELV.DB.data);
  }
  const passed = cases.filter(c => c[1]).length;
  return { passed, failed: cases.length - passed, cases };
};

document.addEventListener('DOMContentLoaded', ELV.boot);
if (document.readyState !== 'loading') ELV.boot();
</script>
</body>
</html>
