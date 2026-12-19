/* ================================================================
   ÉLÉVÉ — UI components: icons, header, footer, cards, drawer,
   modals, toasts, forms, reveal-on-scroll
   ================================================================ */
ELV.money = n => {
  const loc = ELV.state.locale === 'fa' ? 'fa-IR' : 'en-US';
  const opts = { style: 'currency', currency: ELV.DB.data.settings.currency, minimumFractionDigits: Number.isInteger(+n) ? 0 : 2, maximumFractionDigits: 2 };
  try { return new Intl.NumberFormat(loc, opts).format(+n); } catch { return '$' + (+n).toFixed(2); }
};

ELV.icon = (function () {
  const P = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 3.6-6.5 8-6.5s8 2.5 8 6.5"/>',
    heart: '<path d="M12 20.5C7 16.5 3.5 13.4 3.5 9.6 3.5 7 5.4 5 7.9 5c1.6 0 3.1.8 4.1 2.2C13 5.8 14.5 5 16.1 5c2.5 0 4.4 2 4.4 4.6 0 3.8-3.5 6.9-8.5 10.9z"/>',
    bag: '<path d="M6 8h12l1 13H5L6 8z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>',
    star4: '<path d="M12 2c.6 4.4 3.6 7.4 8 8-4.4.6-7.4 3.6-8 8-.6-4.4-3.6-7.4-8-8 4.4-.6 7.4-3.6 8-8z"/>',
    horseshoe: '<path d="M7 20v-6.5a5 5 0 0 1 10 0V20"/><path d="M7 16.6l2-.7M17 16.6l-2-.7M12 8.2v1.9"/>',
    mallets: '<path d="M5 19l8.5-8.5"/><path d="M12 9l3.2-3.2a2.1 2.1 0 0 1 3 0a2.1 2.1 0 0 1 0 3L15 12z"/><path d="M19 19l-8.5-8.5"/><path d="M12 9L8.8 5.8a2.1 2.1 0 0 0-3 0a2.1 2.1 0 0 0 0 3L9 12z"/>',
    laurel: '<path d="M7 20C5 14 6 8 11 4"/><path d="M7.2 15.5c2.6-.4 4.2-1.9 4.8-4.5M8 10.5c2-1 3.1-2.6 3.4-5.2"/>',
    crest: '<path d="M12 2l8 2.4V12c0 4.8-3.3 8-8 9.8C7.3 20 4 16.8 4 12V4.4z"/><path d="M9.2 15.5V12a2.8 2.8 0 0 1 5.6 0v3.5"/><path d="M12 5.2l.8 1.6 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8L9.4 7.1l1.8-.3z"/>',
    star4: '<path d="M12 2c.6 4.4 3.6 7.4 8 8-4.4.6-7.4 3.6-8 8-.6-4.4-3.6-7.4-8-8 4.4-.6 7.4-3.6 8-8z"/>',
    horseshoe: '<path d="M7 20v-6.5a5 5 0 0 1 10 0V20"/><path d="M7 16.6l2-.7M17 16.6l-2-.7M12 8.2v1.9"/>',
    mallets: '<path d="M5 19l8.5-8.5"/><path d="M12 9l3.2-3.2a2.1 2.1 0 0 1 3 0a2.1 2.1 0 0 1 0 3L15 12z"/><path d="M19 19l-8.5-8.5"/><path d="M12 9L8.8 5.8a2.1 2.1 0 0 0-3 0a2.1 2.1 0 0 0 0 3L9 12z"/>',
    laurel: '<path d="M7 20C5 14 6 8 11 4"/><path d="M7.2 15.5c2.6-.4 4.2-1.9 4.8-4.5M8 10.5c2-1 3.1-2.6 3.4-5.2"/>',
    crest: '<path d="M12 2l8 2.4V12c0 4.8-3.3 8-8 9.8C7.3 20 4 16.8 4 12V4.4z"/><path d="M9.2 15.5V12a2.8 2.8 0 0 1 5.6 0v3.5"/><path d="M12 5.2l.8 1.6 1.8.3-1.3 1.3.3 1.8-1.6-.9-1.6.9.3-1.8L9.4 7.1l1.8-.3z"/>',
    chevD: '<path d="M6 9l6 6 6-6"/>',
    soundOn: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.3 5.7a9 9 0 0 1 0 12.6"/>',
    soundOff: '<path d="M11 5L6 9H2v6h4l5 4z"/><path d="M22 9l-6 6M16 9l6 6"/>',
    chevL: '<path d="M15 6l-6 6 6 6"/>',
    chevR: '<path d="M9 6l6 6-6 6"/>',
    trash: '<path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13"/>',
    check: '<path d="M5 13l4 4L19 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    star: '<path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1.1 5.8L12 16.9l-5.3 2.7 1.1-5.8L3.5 9.7l5.9-.8z"/>',
    truck: '<path d="M1.5 7h12v10h-12zM13.5 10h5l3 3.5V17h-8z"/><circle cx="6" cy="19" r="1.8"/><circle cx="17.5" cy="19" r="1.8"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
    refresh: '<path d="M20 12a8 8 0 1 1-2.3-5.6M20 3v5h-5"/>',
    ruler: '<rect x="2" y="9" width="20" height="6" rx="1"/><path d="M7 9v3M12 9v3M17 9v3"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="1"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14 0 18-3-4-3-14.5 0-18z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M12 11v6"/>',
    alert: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 7 9-7"/>',
    phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
    pin: '<path d="M12 21s-7-5.5-7-11a7 7 0 0 1 14 0c0 5.5-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3"/>',
    edit: '<path d="M4 20h4L20 8l-4-4L4 16v4z"/>',
    out: '<path d="M9 4H5v16h4M14 8l4 4-4 4M18 12H9"/>',
    box: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
    tag: '<path d="M3 12l9-9h9v9l-9 9z"/><circle cx="16.5" cy="7.5" r="1.5"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    img: '<rect x="3" y="5" width="18" height="14" rx="1"/><circle cx="9" cy="10" r="1.5"/><path d="M3 17l5-5 4 4 3-3 6 6"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M19.1 4.9L17 7M7 17l-2.1 2.1"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><path d="M17 7h.01"/>',
    fb: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    pinInt: '<circle cx="12" cy="12" r="9"/><path d="M12 7c-2.5 0-4.5 1.8-4.5 4 0 1.6 1 2.7 2.3 2.7.6 0 1.1-.5 1-1.1M12 7c2.5 0 4.5 1.8 4.5 4 0 3.5-2 6.5-4.5 6.5-1.2 0-2-.8-2-2 0-1.4 1-2.6 2-4.6"/>',
    users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.4 3-5.5 6.5-5.5s6.5 2.1 6.5 5.5"/><circle cx="17.5" cy="9" r="2.5"/><path d="M17 14.7c2.7.4 4.5 2.2 4.5 4.8"/>',
    msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/>',
    pkgs: '<path d="M4 7h16M4 12h16M4 17h10"/>',
    key: '<circle cx="8" cy="14" r="4"/><path d="M11 11L20 2M16 6l3 3M13 9l2 2"/>'
  };
  return (name, cls = '') => '<svg class="' + cls + '" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">' + (P[name] || '') + '</svg>';
})();

/* ---------- header / announcement / mobile nav ---------- */
ELV.Header = {
  render() {
    const s = ELV.DB.data.settings, u = ELV.user();
    const ann = document.getElementById('announcement');
    ann.hidden = !(s.announcement && s.announcement.enabled && s.announcement.text);
    ann.innerHTML = s.announcement && s.announcement.text ? '<span>' + ELV.esc(s.announcement.text) + '</span><button class="close-ann" aria-label="' + ELV.t('ann.close') + '" onclick="ELV.Header.dismissAnn()">' + ELV.icon('close') + '</button>' : '';
    const path = ELV.Router.parse().path;
    const isAdmin = path.startsWith('/admin');
    const nav = [
      ['#/shop', ELV.t('nav.shop')],
      ['#/men', ELV.t('nav.men')],
      ['#/women', ELV.t('nav.women')],
      ['#/new', ELV.t('nav.new')],
      ['#/collections', ELV.t('nav.collections')],
      ['#/best', ELV.t('nav.best')]
    ];
    document.getElementById('site-header').innerHTML = isAdmin ? '' : (
      '<div class="container"><div class="header-inner">' +
      '<div class="flex"><button class="icon-btn hamburger" aria-label="' + ELV.t('nav.menu') + '" onclick="ELV.Header.mobileNav(true)">' + ELV.icon('menu') + '</button>' +
      '<a href="#/" class="brand">ÉLÉVÉ</a></div>' +
      '<nav class="header-nav" aria-label="Primary">' + nav.map(([h, l]) => '<a href="' + h + '"' + (location.hash === h || (h !== '#/' && location.hash.startsWith(h)) ? ' aria-current="page"' : '') + '>' + l + '</a>').join('') + '</nav>' +
      '<div class="header-actions">' +
      '<button class="icon-btn icon-btn--sound" id="sound-btn" aria-label="' + ELV.t('nav.sound') + '" aria-pressed="false" onclick="return ELV.Cinema.soundToggle(this)">' + ELV.icon('soundOff') + '</button>' +
      '<button class="icon-btn" aria-label="' + ELV.t('nav.search') + '" onclick="ELV.Header.toggleSearch()">' + ELV.icon('search') + '</button>' +
      '<button class="icon-btn" aria-label="' + ELV.t('nav.wishlist') + '" onclick="ELV.Router.go(\'#/account/wishlist\')">' + ELV.icon('heart') + (ELV.Wishlist.list().length ? '<span class="count">' + ELV.Wishlist.list().length + '</span>' : '') + '</button>' +
      '<button class="icon-btn" aria-label="' + ELV.t('nav.account') + '" onclick="ELV.Router.go(\'' + (u ? '#/account' : '#/login') + '\')">' + ELV.icon('user') + '</button>' +
      (u && u.role === 'admin' ? '<a class="icon-btn" href="#/admin" aria-label="' + ELV.t('nav.admin') + '" title="' + ELV.t('nav.admin') + '">' + ELV.icon('gear') + '</a>' : '') +
      '<button class="icon-btn" aria-label="' + ELV.t('nav.bag') + '" onclick="ELV.CartDrawer.open()">' + ELV.icon('bag') + '<span class="count" id="cart-count" hidden>0</span></button>' +
      '</div></div></div>' +
      '<div class="search-panel" id="search-panel"><div class="container"><div class="search-row">' + ELV.icon('search') +
      '<input id="search-input" type="search" autocomplete="off" placeholder="' + ELV.t('shop.searchHint') + '" aria-label="' + ELV.t('nav.search') + '"/>' +
      '<button class="icon-btn" aria-label="' + ELV.t('nav.close') + '" onclick="ELV.Header.toggleSearch(false)">' + ELV.icon('close') + '</button></div>' +
      '<div class="search-suggest" id="search-suggest"></div></div></div>'
    );
    const mi = document.getElementById('mobile-nav-root');
    mi.innerHTML = '<div class="mobile-nav" id="mobile-nav" role="dialog" aria-modal="true" aria-label="' + ELV.t('nav.menu') + '"><div class="scrim" onclick="ELV.Header.mobileNav(false)"></div><div class="panel">' +
      '<div class="flex-between mb-3"><a href="#/" class="brand" style="font-size:1.3rem">ÉLÉVÉ</a><button class="icon-btn" aria-label="' + ELV.t('nav.close') + '" onclick="ELV.Header.mobileNav(false)">' + ELV.icon('close') + '</button></div>' +
      '<nav>' + [['#/shop', ELV.t('nav.shop')], ['#/men', ELV.t('nav.men')], ['#/women', ELV.t('nav.women')], ['#/new', ELV.t('nav.new')], ['#/collections', ELV.t('nav.collections')], ['#/best', ELV.t('nav.best')]].map(([h, l]) => '<a class="m-link" href="' + h + '" onclick="ELV.Header.mobileNav(false)">' + l + '</a>').join('') + '</nav>' +
      '<div class="mt-4">' +
      (u ? '<a class="m-sub" href="#/account" onclick="ELV.Header.mobileNav(false)">' + ELV.t('nav.account') + '</a>' + (u.role === 'admin' ? '<a class="m-sub" href="#/admin" onclick="ELV.Header.mobileNav(false)">' + ELV.t('nav.admin') + '</a>' : '') + '<button class="m-sub" onclick="ELV.Header.logout()">' + ELV.t('nav.logout') + '</button>'
        : '<a class="m-sub" href="#/login" onclick="ELV.Header.mobileNav(false)">' + ELV.t('nav.login') + '</a><a class="m-sub" href="#/register" onclick="ELV.Header.mobileNav(false)">' + ELV.t('nav.register') + '</a>') +
      '<button class="m-sub" onclick="ELV.setLocale(\'' + (ELV.state.locale === 'en' ? 'fa' : 'en') + '\');ELV.Header.mobileNav(false)">' + (ELV.state.locale === 'en' ? 'فارسی' : 'English') + '</button>' +
      '<button class="m-sub" onclick="return ELV.Cinema.soundToggle(this)">' + ELV.t(ELV.store.get('prefs', {}).elvSound ? 'cin.soundStateOn' : 'cin.soundStateOff') + '</button>' +
      '</div></div></div>';
    this.bindSearch();
    this.updateCounts();
  },
  dismissAnn() { document.getElementById('announcement').hidden = true; },
  toggleSearch(force) {
    const p = document.getElementById('search-panel');
    if (!p) return;
    const open = force !== undefined ? force : !p.classList.contains('open');
    p.classList.toggle('open', open);
    if (open) { const i = document.getElementById('search-input'); i.value = ''; document.getElementById('search-suggest').innerHTML = ''; setTimeout(() => i.focus(), 50); }
  },
  bindSearch() {
    const input = document.getElementById('search-input');
    if (!input) return;
    input.addEventListener('input', ELV.debounce(() => {
      const q = input.value.trim();
      const box = document.getElementById('search-suggest');
      if (q.length < 2) { box.innerHTML = ''; return; }
      const res = ELV.Catalog.suggestions(q, 6);
      box.innerHTML = '<div class="s-label">' + ELV.t('shop.suggestions') + '</div><ul>' +
        (res.length ? res.map(r => '<li><a href="#/product/' + r.slug + '" onclick="ELV.Header.toggleSearch(false)"><span>' + ELV.esc(r.name) + '</span><span class="num">' + ELV.money(r.price) + '</span></a></li>').join('') : '<li><span style="color:var(--gray)">' + ELV.esc(q) + ' — ' + ELV.t('shop.noResults') + '</span></li>') + '</ul>' +
        '<a href="#/search?q=' + encodeURIComponent(q) + '" class="text-btn mt-3" onclick="ELV.Header.toggleSearch(false)" style="display:inline-block;margin-top:1rem">' + ELV.t('shop.results', { n: ELV.Catalog.query({ q }).total }) + ' →</a>';
    }, 180));
    input.addEventListener('keydown', e => { if (e.key === 'Enter') { const q = input.value.trim(); if (q) { ELV.Header.toggleSearch(false); ELV.Router.go('#/search?q=' + encodeURIComponent(q)); } } });
  },
  mobileNav(open) {
    const el = document.getElementById('mobile-nav');
    if (!el) return;
    el.classList.toggle('open', open);
    if (open) el.querySelector('.close, [aria-label="' + ELV.t('nav.close') + '"]')?.focus();
  },
  logout() { ELV.Auth.logout(); ELV.Header.mobileNav(false); ELV.toast(ELV.t('auth.loggedOut')); ELV.Router.go('#/'); ELV.Header.render(); },
  updateCounts() {
    const c = document.getElementById('cart-count'), w = document.querySelector('.header-actions [aria-label="' + ELV.t('nav.wishlist') + '"] .count');
    if (c) { const n = ELV.Cart.count(); c.hidden = n === 0; c.textContent = n; }
  },
  updateChrome() {
    const path = ELV.Router.parse().path;
    const header = document.getElementById('site-header');
    header.classList.toggle('header-transparent', path === '/' && window.scrollY < 60);
    header.classList.toggle('scrolled', window.scrollY >= 60);
    header.classList.toggle('is-compact', window.scrollY > 8 && path !== '/');
  }
};
window.addEventListener('scroll', () => ELV.Header.updateChrome(), { passive: true });

/* ---------- footer ---------- */
ELV.Footer = {
  render() {
    const s = ELV.DB.data.settings;
    const col = (title, links) => '<div class="footer-col"><h4>' + title + '</h4><ul>' + links.map(([h, l]) => '<li><a href="' + h + '">' + l + '</a></li>').join('') + '</ul></div>';
    document.getElementById('site-footer').innerHTML = '<div class="container">' +
      '<div class="footer-grid">' +
      '<div class="footer-brand"><div class="footer-crest" aria-hidden="true">' + ELV.icon('crest') + '</div><a href="#/" class="brand">ÉLÉVÉ</a><p>' + ELV.t('footer.tagline') + '</p>' +
      '<div class="footer-social">' +
      '<a href="' + ELV.esc(s.social.instagram) + '" aria-label="Instagram" rel="noopener" target="_blank">' + ELV.icon('ig') + '</a>' +
      '<a href="' + ELV.esc(s.social.facebook) + '" aria-label="Facebook" rel="noopener" target="_blank">' + ELV.icon('fb') + '</a>' +
      '<a href="' + ELV.esc(s.social.pinterest) + '" aria-label="Pinterest" rel="noopener" target="_blank">' + ELV.icon('pinInt') + '</a></div></div>' +
      col(ELV.t('footer.shop'), [['#/shop', ELV.t('nav.shop')], ['#/women', ELV.t('nav.women')], ['#/men', ELV.t('nav.men')], ['#/new', ELV.t('nav.new')], ['#/best', ELV.t('nav.best')], ['#/collections', ELV.t('nav.collections')]]) +
      col(ELV.t('footer.help'), [['#/contact', ELV.t('nav.contact')], ['#/faq', 'FAQ'], ['#/size-guide', ELV.t('sg.title')], ['#/shipping', ELV.t('pol.shipping')], ['#/returns', ELV.t('pol.returns')], ['#/tracking', ELV.t('track.title')]]) +
      col(ELV.t('footer.house'), [['#/about', ELV.t('nav.about')], ['#/privacy', ELV.t('pol.privacy')], ['#/terms', ELV.t('pol.terms')], [u_admin(), ELV.t('nav.admin')]]) +
      '<div class="footer-col footer-news"><h4>' + ELV.t('footer.news') + '</h4><form onsubmit="return ELV.Footer.news(this)">' +
      '<div class="row"><input type="email" name="email" required placeholder="' + ELV.t('home.news.placeholder') + '" aria-label="Email"><button class="btn btn--light btn--sm" type="submit">' + ELV.t('home.news.cta') + '</button></div>' +
      '<label class="checkbox-row mt-2" style="color:var(--gray)"><input type="checkbox" name="consent" required><span>' + ELV.t('home.news.consent') + '</span></label></form></div>' +
      '</div>' +
      '<div class="footer-bottom"><span>' + ELV.t('footer.rights') + '</span><span>' + ELV.t('footer.credit') + ' · ' + ELV.t('footer.demo') + '</span></div></div>';
    function u_admin() { return ELV.user() && ELV.user().role === 'admin' ? '#/admin' : '#/about'; }
  },
  news(form) {
    try { ELV.Newsletter.subscribe(form.email.value, form.consent.checked); ELV.toast(ELV.t('home.news.ok'), 'ok'); form.reset(); }
    catch (e) { ELV.toast(e.msg || e.message, 'err'); }
    return false;
  }
};

/* ---------- product card ---------- */
ELV.cardProduct = function (p, opts = {}) {
  const av = ELV.Catalog.availabilityOf(p);
  const price = ELV.Catalog.priceFor(p);
  const sale = p.salePrice != null && p.salePrice < p.price;
  const wished = ELV.Wishlist.has(p.id);
  const badges = (sale ? '<span class="badge badge--sale">' + ELV.t('pdp.save', { n: Math.round((1 - price / p.price) * 100) + '%' }) + '</span>' : '') + (p.isNew ? '<span class="badge badge--new">' + ELV.t('pdp.new') + '</span>' : '') + (!av.inStock ? '<span class="badge badge--out">' + ELV.t('pdp.stockOut') + '</span>' : '');
  return '<article class="product-card reveal">' +
    '<div class="media">' + badges +
    '<button class="wish' + (wished ? ' active' : '') + '" data-wish="' + p.id + '" aria-label="' + (wished ? ELV.t('pdp.wishlistRemove') : ELV.t('pdp.wishlistAdd')) + '">' + ELV.icon('heart') + '</button>' +
    '<a href="#/product/' + p.slug + '" aria-label="' + ELV.esc(p.name) + '"><img src="' + p.images[0] + '" alt="' + ELV.esc(p.name) + ' — ' + ELV.esc((ELV.COLORS[p.colors[0]] || {}).name || '') + '" loading="lazy"></a>' +
    (opts.quick !== false ? '<div class="quick"><button class="btn btn--sm" data-quickview="' + p.id + '">' + ELV.t('pdp.quickView') + '</button>' + (av.inStock ? '<button class="btn btn--sm" data-quickadd="' + p.id + '">' + ELV.t('pdp.addToCart') + '</button>' : '') + '</div>' : '') +
    '</div>' +
    '<div class="info"><h3><a href="#/product/' + p.slug + '">' + ELV.esc(p.name) + '</a></h3>' +
    '<div class="p-meta"><span class="price">' + (sale ? '<span class="old">' + ELV.money(p.price) + '</span><span class="sale num">' + ELV.money(price) + '</span>' : '<span class="num">' + ELV.money(price) + '</span>') + '</span>' +
    '<span class="swatch-row">' + p.colors.slice(0, 3).map(c => '<span class="swatch" style="background:' + (ELV.COLORS[c] || {}).hex + '" title="' + ELV.esc((ELV.COLORS[c] || {}).name || '') + '"></span>').join('') + '</span></div>' +
    '</div></article>';
};
ELV.gridProducts = (ps, cols) => '<div class="product-grid' + (cols === 3 ? ' product-grid--3' : '') + '">' + ps.map(p => ELV.cardProduct(p)).join('') + '</div>';

/* ---------- drawer (cart) ---------- */
ELV.CartDrawer = {
  open() { this.render(); document.getElementById('cart-drawer').classList.add('open'); document.body.style.overflow = 'hidden'; },
  close() { const d = document.getElementById('cart-drawer'); if (d) { d.classList.remove('open'); } document.body.style.overflow = ''; },
  render() {
    const root = document.getElementById('cart-drawer-root');
    if (!document.getElementById('cart-drawer')) {
      root.innerHTML = '<div class="drawer" id="cart-drawer" role="dialog" aria-modal="true" aria-label="Shopping bag"><div class="scrim" onclick="ELV.CartDrawer.close()"></div><div class="panel"><div class="drawer-head"><h3 id="drawer-title"></h3><button class="icon-btn" aria-label="' + ELV.t('nav.close') + '" onclick="ELV.CartDrawer.close()">' + ELV.icon('close') + '</button></div><div class="drawer-body" id="drawer-body"></div><div class="drawer-foot" id="drawer-foot"></div></div></div>';
    }
    const lines = ELV.Cart.hydrated();
    document.getElementById('drawer-title').textContent = ELV.t('cart.titleDrawer', { n: ELV.sum(lines.map(l => l.qty)) });
    const body = document.getElementById('drawer-body'), foot = document.getElementById('drawer-foot');
    if (!lines.length) {
      body.innerHTML = '<div class="empty-state">' + ELV.icon('bag') + '<h3>' + ELV.t('cart.empty') + '</h3><p>' + ELV.t('cart.emptyBody') + '</p><a href="#/shop" class="btn btn--primary" onclick="ELV.CartDrawer.close()">' + ELV.t('cart.continue') + '</a></div>';
      foot.innerHTML = '';
      return;
    }
    const totals = ELV.Totals.compute(lines, ELV.state.draftCoupon || null);
    body.innerHTML = lines.map(l => '<div class="cart-line"><a href="#/product/' + l.product.slug + '" onclick="ELV.CartDrawer.close()"><img src="' + l.product.images[0] + '" alt="' + ELV.esc(l.product.name) + '"></a>' +
      '<div class="cl-info"><h4>' + ELV.esc(l.product.name) + '</h4><div class="variant">' + ELV.esc(l.variant.color && (ELV.COLORS[l.variant.color] || {}).name || l.variant.color) + ' · ' + ELV.esc(l.variant.size) + '</div>' +
      '<div class="cl-controls"><span class="stepper"><button aria-label="−" onclick="ELV.CartDrawer.qty(\'' + l.variantId + '\',' + (l.qty - 1) + ')">−</button><span class="qty-val">' + l.qty + '</span><button aria-label="+" onclick="ELV.CartDrawer.qty(\'' + l.variantId + '\',' + (l.qty + 1) + ')">+</button></span>' +
      '<button class="remove-btn" onclick="ELV.CartDrawer.remove(\'' + l.variantId + '\')">' + ELV.t('misc.remove') + '</button></div></div>' +
      '<div class="cl-line-total num">' + ELV.money(l.lineTotal) + '</div></div>').join('');
    foot.innerHTML = (totals.couponApplied ?
      '<div class="coupon-applied"><span>' + ELV.icon('tag') + ' ' + totals.couponApplied.code + '</span><button class="text-btn" onclick="ELV.CartDrawer.coupon(null)">' + ELV.t('cart.couponRemove') + '</button></div>' :
      '<form class="coupon-row" onsubmit="ELV.CartDrawer.coupon(this.code.value);return false"><input name="code" placeholder="' + ELV.t('cart.coupon') + '" aria-label="' + ELV.t('cart.coupon') + '"><button class="btn btn--quiet btn--sm">' + ELV.t('cart.couponApply') + '</button></form>') +
      '<div class="totals-row"><span>' + ELV.t('cart.subtotal') + '</span><span class="num">' + ELV.money(totals.subtotal) + '</span></div>' +
      (totals.discount ? '<div class="totals-row"><span>' + ELV.t('cart.discount') + '</span><span class="num">−' + ELV.money(totals.discount) + '</span></div>' : '') +
      '<div class="totals-row grand"><span>' + ELV.t('cart.total') + '</span><span class="num">' + ELV.money(totals.total) + '</span></div>' +
      '<a href="#/checkout" class="btn btn--primary btn--full mt-3" onclick="ELV.CartDrawer.close()">' + ELV.t('cart.checkout') + '</a>' +
      '<a href="#/cart" class="btn btn--ghost btn--full mt-2" onclick="ELV.CartDrawer.close()">' + ELV.t('cart.title') + '</a>';
    ELV.Header.updateCounts();
  },
  qty(variantId, q) { try { ELV.Cart.update(variantId, q); } catch (e) { ELV.toast(e.msg || e.message, 'err'); } this.render(); },
  remove(variantId) { ELV.Cart.remove(variantId); ELV.toast(ELV.t('cart.itemRemoved')); this.render(); },
  coupon(code) {
    if (!code) { ELV.state.draftCoupon = null; }
    else {
      const v = ELV.Coupons.validate(code, ELV.Totals.compute(ELV.Cart.hydrated()).subtotal, ELV.user()?.id || null);
      if (!v.ok) { ELV.toast(ELV.t('cart.coupon' + v.reason.charAt(0).toUpperCase() + v.reason.slice(1), { m: v.min ? ELV.money(v.min) : '', c: code }), 'err'); return; }
      ELV.state.draftCoupon = v.coupon.code; ELV.toast(ELV.t('cart.couponOk', { c: v.coupon.code }), 'ok');
    }
    this.render();
  }
};

/* ---------- modal & toast ---------- */
ELV.modal = {
  lastFocus: null,
  open({ title, body, size = '', onMount }) {
    const root = document.getElementById('modal-root');
    this.lastFocus = document.activeElement;
    root.innerHTML = '<div class="scrim" onclick="ELV.modal.close()"></div><div class="modal ' + size + '" role="document"><button class="icon-btn modal-close" aria-label="' + ELV.t('nav.close') + '" onclick="ELV.modal.close()">' + ELV.icon('close') + '</button>' + (title ? '<h2 id="modal-title" style="font-size:1.6rem;margin-bottom:1.2rem">' + ELV.esc(title) + '</h2>' : '') + '<div id="modal-body">' + body + '</div></div>';
    root.classList.add('open'); document.body.style.overflow = 'hidden';
    root._trap = e => { if (e.key === 'Escape') this.close(); };
    document.addEventListener('keydown', root._trap);
    const first = root.querySelector('input,button,select,textarea'); if (first) first.focus();
    if (onMount) onMount(root);
  },
  close() {
    const root = document.getElementById('modal-root');
    root.classList.remove('open'); root.innerHTML = ''; document.body.style.overflow = '';
    if (root._trap) document.removeEventListener('keydown', root._trap);
    if (this.lastFocus) try { this.lastFocus.focus(); } catch {}
  }
};
ELV.confirm = (msg, opts = {}) => new Promise(resolve => {
  ELV.modal.open({
    title: opts.title || ELV.t('a.delete'),
    size: 'modal-sm',
    body: '<p style="color:var(--gray)">' + ELV.esc(msg) + '</p><div class="form-actions"><button class="btn btn--danger" id="cf-yes">' + (opts.yes || ELV.t('a.delete')) + '</button><button class="btn btn--quiet" id="cf-no">' + ELV.t('a.cancel') + '</button></div>',
    onMount() {
      document.getElementById('cf-yes').onclick = () => { ELV.modal.close(); resolve(true); };
      document.getElementById('cf-no').onclick = () => { ELV.modal.close(); resolve(false); };
    }
  });
});
ELV.toast = (msg, type = 'ok', ms = 2600) => {
  const root = document.getElementById('toast-root');
  const el = document.createElement('div');
  el.className = 'toast ' + (type === 'err' ? 'err' : type === 'ok' ? 'ok' : '');
  el.setAttribute('role', 'status');
  el.innerHTML = ELV.icon(type === 'err' ? 'alert' : 'check') + '<span>' + ELV.esc(msg) + '</span>';
  root.appendChild(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 320); }, ms);
};

/* ---------- forms ---------- */
ELV.form = function (schema, formEl, opt = {}) {
  const data = {}; let ok = true;
  for (const [field, rules] of Object.entries(schema)) {
    const el = formEl.querySelector('[name="' + field + '"]');
    const wrap = el ? el.closest('.field') : null;
    let val = el ? (el.type === 'checkbox' ? el.checked : el.value.trim()) : undefined;
    data[field] = val;
    let err = '';
    for (const r of rules) {
      if (r.rule === 'req' && (val === '' || val === false || val == null)) { err = ELV.t('g.required'); break; }
      if (r.rule === 'email' && val && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) { err = ELV.t('g.email'); break; }
      if (r.rule === 'min' && val && String(val).length < r.n) { err = ELV.t('g.min', { n: r.n }); break; }
      if (r.rule === 'max' && val && String(val).length > r.n) { err = ELV.t('g.max', { n: r.n }); break; }
      if (r.rule === 'phone' && val && !/^[+()\-\s\d]{7,}$/.test(val)) { err = ELV.t('g.phone'); break; }
      if (r.rule === 'match' && val !== data[r.field]) { err = ELV.t('g.match'); break; }
      if (r.rule === 'custom' && val) { const c = r.fn(val, data); if (c) { err = c; break; } }
    }
    if (wrap) {
      wrap.classList.toggle('has-error', !!err);
      const e = wrap.querySelector('.err'); if (e) e.textContent = err;
    }
    if (err) ok = false;
  }
  return ok ? data : null;
};

/* ---------- helpers ---------- */
ELV.stars = (rating, count) => {
  const full = Math.round(rating);
  let h = '<span class="stars" aria-label="' + rating + ' / 5">';
  for (let i = 1; i <= 5; i++) h += '<span class="' + (i <= full ? '' : 'dim') + '">★</span>';
  return h + '</span>' + (count != null ? ' <span style="color:var(--gray);font-size:.8rem">(' + count + ')</span>' : '');
};
ELV.crumbs = items => '<nav class="crumbs container" aria-label="Breadcrumb">' + items.map((it, i) => it.href ? '<a href="' + it.href + '">' + ELV.esc(it.name) + '</a>' : '<span aria-current="page">' + ELV.esc(it.name) + '</span>').join('<span class="sep">/</span>') + '</nav>';
ELV.jsonld = obj => { let s = document.getElementById('jsonld'); if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.id = 'jsonld'; document.head.appendChild(s); } s.textContent = JSON.stringify(obj); };
ELV.setMeta = (title, desc, canonical) => {
  document.title = title;
  const md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', desc || '');
  const c = document.getElementById('meta-canonical'); if (c && canonical) c.setAttribute('href', canonical);
};
ELV.observeReveals = function (force) {
  if (ELV._plLock && !force) return;
  const els = document.querySelectorAll('.reveal:not(.in)');
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach(e => e.classList.add('in')); return; }
  const io = new IntersectionObserver(entries => entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } }), { threshold: 0.12 });
  els.forEach(e => io.observe(e));
};
ELV.pageHead = (title, sub, kicker) => '<section class="page-head"><div class="container">' + (kicker ? '<div class="kicker">' + ELV.esc(kicker) + '</div>' : '') + '<h1>' + ELV.esc(title) + '</h1>' + (sub ? '<p>' + ELV.esc(sub) + '</p>' : '') + '</div></section>';
ELV.empty = (title, body, ctaHref, ctaLabel) => '<div class="empty-state"><h3>' + ELV.esc(title) + '</h3><p>' + ELV.esc(body) + '</p>' + (ctaHref ? '<a class="btn btn--primary" href="' + ctaHref + '">' + ELV.esc(ctaLabel) + '</a>' : '') + '</div>';
ELV.pager = (page, pages, base) => {
  if (pages <= 1) return '';
  const sep = base.includes('?') ? '&' : '?';
  let h = '<nav class="pager" aria-label="Pagination">';
  h += '<button ' + (page <= 1 ? 'disabled' : '') + ' onclick="ELV.Router.go(\'' + base + (page > 1 ? sep + 'p=' + (page - 1) : '') + '\')" aria-label="' + ELV.t('a.prev') + '">←</button>';
  for (let i = 1; i <= pages; i++) h += '<button ' + (i === page ? 'aria-current="page"' : '') + ' onclick="ELV.Router.go(\'' + base + (i > 1 ? sep + 'p=' + i : '') + '\')">' + i + '</button>';
  h += '<button ' + (page >= pages ? 'disabled' : '') + ' onclick="ELV.Router.go(\'' + base + sep + 'p=' + (page + 1) + '\')" aria-label="' + ELV.t('a.next') + '">→</button></nav>';
  return h;
};

/* ---------- global delegated events (wishlist / quick view / quick add) ---------- */
document.addEventListener('click', e => {
  const wish = e.target.closest('[data-wish]');
  if (wish) { e.preventDefault(); ELV.Wishlist.toggle(wish.dataset.wish); const btn = wish; btn.classList.toggle('active'); btn.classList.add('pop'); setTimeout(() => btn.classList.remove('pop'), 500); ELV.Header.updateCounts(); if (ELV.Router.parse().path.startsWith('/account/wishlist')) ELV.Router.rerender(); return; }
  const qv = e.target.closest('[data-quickview]');
  if (qv) { e.preventDefault(); ELV.quickView(qv.dataset.quickview); return; }
  const qa = e.target.closest('[data-quickadd]');
  if (qa) { e.preventDefault(); ELV.quickAdd(qa.dataset.quickadd); return; }
});
ELV.quickAdd = function (productId) {
  const p = ELV.Catalog.byId(productId); if (!p) return;
  const vs = ELV.Catalog.variantsOf(p.id).filter(v => v.stock > 0);
  if (!vs.length) { ELV.toast(ELV.t('pdp.stockOut'), 'err'); return; }
  ELV.modal.open({
    title: ELV.t('pdp.selectSize') + ' — ' + p.name,
    size: 'modal-sm',
    body: '<div class="size-row">' + vs.map(v => '<button class="size-btn" data-add="' + v.id + '">' + ELV.esc(v.size) + (v.stock <= ELV.DB.data.settings.lowStockThreshold ? ' <span style="opacity:.6">(' + v.stock + ')</span>' : '') + '</button>').join('') + '</div>',
    onMount(root) { root.querySelectorAll('[data-add]').forEach(b => b.onclick = () => { try { ELV.Cart.add(b.dataset.add, 1); ELV.modal.close(); ELV.CartDrawer.open(); ELV.toast(ELV.t('pdp.added'), 'ok'); } catch (e) { ELV.toast(e.msg || e.message, 'err'); } }); }
  });
};
ELV.quickView = function (productId) {
  const p = ELV.Catalog.byId(productId); if (!p) return;
  const price = ELV.Catalog.priceFor(p); const sale = p.salePrice != null && p.salePrice < p.price;
  const av = ELV.Catalog.availabilityOf(p);
  ELV.modal.open({
    title: p.name,
    body: '<div class="grid-2" style="gap:var(--sp-4)"><img src="' + p.images[0] + '" alt="' + ELV.esc(p.name) + '" style="aspect-ratio:768/1000;object-fit:cover">' +
      '<div><div class="pdp-price"><span class="num" style="font-size:1.1rem">' + (sale ? '<span class="old">' + ELV.money(p.price) + '</span> ' : '') + ELV.money(price) + '</span></div>' +
      '<p style="color:var(--gray);font-size:.9rem">' + ELV.esc(p.short) + '</p>' +
      '<div class="swatch-row mb-3">' + p.colors.map(c => '<span class="swatch" style="background:' + (ELV.COLORS[c] || {}).hex + '"></span>').join('') + '</div>' +
      '<p class="stock-note ' + (av.inStock ? '' : 'out') + '">' + (av.inStock ? ELV.t('pdp.stockIn') : ELV.t('pdp.stockOut')) + '</p>' +
      '<div class="form-actions"><a class="btn btn--primary" href="#/product/' + p.slug + '" onclick="ELV.modal.close()">' + ELV.t('shop.viewProduct') + '</a>' +
      (av.inStock ? '<button class="btn btn--ghost" onclick="ELV.modal.close();ELV.quickAdd(\'' + p.id + '\')">' + ELV.t('pdp.addToCart') + '</button>' : '') + '</div></div></div>'
  });
};
