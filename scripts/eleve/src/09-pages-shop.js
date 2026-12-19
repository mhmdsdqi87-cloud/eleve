/* ================================================================
   ÉLÉVÉ — public pages: home, catalog, product detail, search
   ================================================================ */
ELV.Pages = ELV.Pages || {};

/* ---------- homepage ---------- */
ELV.Pages.home = function () {
  const s = ELV.DB.data.settings;
  ELV.setMeta('ÉLÉVÉ — ' + s.tagline, s.seo.defaultDescription, location.href);
  ELV.jsonld({ '@context': 'https://schema.org', '@type': 'Organization', name: 'ÉLÉVÉ', slogan: s.tagline, url: location.href });
  const newIn = ELV.Catalog.query({ preset: 'new', sort: 'newest', per: 8 }).items;
  const best = ELV.Catalog.query({ preset: 'best', sort: 'popular', per: 8 }).items;
  const cols = ELV.DB.data.collections.slice(0, 4);
  const H = s.hero;
  const marq = ELV.t('home.marquee');
  const SEAL = '<div class="hero-seal" aria-hidden="true"><svg viewBox="0 0 150 150">' +
    '<defs><path id="seal-c" d="M75 75m-56 0a56 56 0 1 1 112 0a56 56 0 1 1 -112 0"/></defs>' +
    '<circle cx="75" cy="75" r="72" fill="none" stroke="rgba(197,165,102,.4)" stroke-width="1"/>' +
    '<g class="seal-ring"><text font-size="9.5" letter-spacing="3.4" fill="#C5A566" font-family="Jost,Georgia,serif"><textPath href="#seal-c">\u00c9L\u00c9V\u00c9 \u00b7 MAISON DE COUTURE \u00b7 EST. 2026 \u00b7 TEHRAN \u00b7</textPath></text></g>' +
    '<circle cx="75" cy="75" r="38" fill="none" stroke="rgba(197,165,102,.35)" stroke-width="1"/>' +
    '<g transform="translate(63,62)" stroke="#C5A566" fill="none" stroke-width="1.8" stroke-linecap="round"><path d="M6 24v-8a6 6 0 0 1 12 0v8"/><path d="M6 20l2.4-.8M18 20l-2.4-.8M12 9.5v2"/></g>' +
    '</svg></div>';
  document.getElementById('view').innerHTML =
    '<section class="hero" id="top">' +
    '<div class="hero-media"><img src="' + H.image + '" alt="ÉLÉVÉ — ' + ELV.t('home.hero.kicker') + '" fetchpriority="high"></div>' +
    '<canvas id="hero-webgl" aria-hidden="true"></canvas><div class="hero-dust" aria-hidden="true"></div>' +
    '<div class="hero-veil"></div><div class="hero-pattern"></div><div class="hero-frame" aria-hidden="true"></div>' +
    '<div class="container hero-inner"><div class="hero-copy">' +
    '<div class="hero-crest" aria-hidden="true" style="--hd:.05s">' + ELV.icon('crest') + '</div>' +
    '<div class="kicker" style="--hd:.15s">' + ELV.sf(H, 'kicker', 'home.hero.kicker') + '</div>' +
    '<h1 style="--hd:.25s">' + ELV.sf(H, 'title1', 'home.hero.title1') + '<em>' + ELV.sf(H, 'title2', 'home.hero.title2') + '</em></h1>' +
    '<p style="--hd:.35s">' + ELV.sf(H, 'sub', 'home.hero.sub') + '</p>' +
    '<div class="hero-ctas" style="--hd:.45s"><a class="btn btn--gold" href="#/shop">' + ELV.sf(H, 'cta1', 'home.hero.cta1') + '</a><a class="btn btn--ghost" href="#/about">' + ELV.sf(H, 'cta2', 'home.hero.cta2') + '</a></div>' +
    '<div class="hero-stats" style="--hd:.6s">' +
    '<div class="hs"><b>' + ELV.t('home.hero.s1') + '</b><span>' + ELV.t('home.hero.s1s') + '</span></div>' +
    '<div class="hs"><b>' + ELV.t('home.hero.s2') + '</b><span>' + ELV.t('home.hero.s2s') + '</span></div>' +
    '<div class="hs"><b>' + ELV.t('home.hero.s3') + '</b><span>' + ELV.t('home.hero.s3s') + '</span></div>' +
    '</div></div></div>' +
    '<div class="hero-mark" aria-hidden="true">É</div>' +
    SEAL +
    '<a class="hero-scroll" role="button" tabindex="0" onclick="document.getElementById(\'home-feat\').scrollIntoView({behavior:\'smooth\'})" aria-label="' + ELV.t('home.featured.title') + '">' + ELV.icon('chevD') + '</a>' +
    '</section>' +

    '<section class="polo-band" id="home-polo"><div class="polo-band-grid">' +
    '<div class="media"><img src="assets/img/editorial-polo.jpg" alt="' + ELV.t('home.polo.title') + '" loading="lazy"></div>' +
    '<div class="copy"><div class="orn-frame" aria-hidden="true"></div>' +
    '<div class="kicker reveal">' + ELV.t('home.polo.kicker') + '</div>' +
    '<h2 class="reveal reveal-d1">' + ELV.t('home.polo.title') + '</h2>' +
    '<p class="reveal reveal-d2">' + ELV.t('home.polo.sub') + '</p>' +
    '<a class="btn btn--gold reveal reveal-d3" href="#/collections">' + ELV.t('home.polo.cta') + '</a></div>' +
    '</div></section>' +

    '<section class="section" id="home-feat"><div class="container"><div class="section-head reveal"><h2>' + ELV.t('home.featured.title') + '</h2><div class="rule"></div><a class="link-u" href="#/collections">' + ELV.t('home.featured.all') + '</a></div>' +
    '<div class="collection-grid">' + cols.map(c => '<a class="collection-card reveal" href="#/collection/' + c.slug + '"><img src="' + c.image + '" alt="' + ELV.esc(c.name) + '" loading="lazy"><div class="info"><h3>' + ELV.esc(c.name) + '</h3><p>' + ELV.esc(c.description) + '</p><span class="link-u">' + ELV.t('home.featured.cta') + '</span></div></a>').join('') + '</div></div></section>' +

    '<section class="section section--soft"><div class="container"><div class="section-head reveal"><h2>' + ELV.t('home.new.title') + '</h2><div class="rule"></div><a class="link-u" href="#/new">' + ELV.t('home.new.cta') + '</a></div>' + ELV.gridProducts(newIn) + '</div></section>' +

    '<section class="marquee" aria-hidden="true"><div class="marquee-track"><span>' + marq + '</span><span>' + marq + '</span></div></section>' +

    '<section class="brand-statement"><div class="container reveal"><div class="kicker kicker--center">' + ELV.t('home.statement.kicker') + '</div><h2>' + ELV.sf(s.statement, 'line1', 'home.statement.line1') + ' <em>' + ELV.sf(s.statement, 'line2', 'home.statement.line2') + '</em></h2><p>' + ELV.sf(s.statement, 'body', 'home.statement.body') + '</p><a class="link-u mt-4" href="#/about" style="display:inline-block">' + ELV.t('nav.about') + '</a></div></section>' +

    '<section class="silk-band" id="home-silk"><canvas id="silk-webgl" aria-hidden="true"></canvas><div class="silk-copy reveal"><div class="kicker kicker--center">' + ELV.t('cin.silk.kicker') + '</div><h2>' + ELV.t('cin.silk.title') + '</h2><p>' + ELV.t('cin.silk.sub') + '</p></div></section>' +

    '<section class="section"><div class="container"><div class="section-head reveal"><h2>' + ELV.t('home.best.title') + '</h2><div class="rule"></div><a class="link-u" href="#/best">' + ELV.t('home.best.cta') + '</a></div>' + ELV.gridProducts(best) + '</div></section>' +

    '<section class="section section--soft"><div class="container"><div class="section-head reveal"><h2>' + ELV.t('home.lookbook.title') + '</h2><div class="rule"></div></div>' +
    '<div class="lookbook-grid">' + s.lookbook.items.map((it, i) => '<figure class="reveal look-' + 'abcd'[i % 4] + '" onclick="ELV.Router.go(\'#/collection/' + (it.col || 'shop') + '\')"><img src="' + it.img + '" alt="' + ELV.esc(it.title) + '" loading="lazy"><figcaption>' + ELV.esc(it.title) + '<span style="display:block;font-size:.75rem;letter-spacing:.2em;text-transform:uppercase;opacity:.8;margin-top:.3rem">' + ELV.esc(it.sub) + '</span></figcaption></figure>').join('') + '</div></div></section>' +

    '<section class="section"><div class="container"><div class="news-panel"><div class="kicker kicker--center reveal">' + ELV.t('home.news.kicker') + '</div><h2 class="reveal" style="font-size:var(--fs-h2)">' + ELV.sf(s.newsletter, 'title', 'home.news.title') + '</h2><p class="lead reveal mt-3" style="margin-inline:auto">' + ELV.sf(s.newsletter, 'body', 'home.news.body') + '</p>' +
    '<form class="mt-4" onsubmit="return ELV.Pages.newsletterSubmit(this)" style="text-align:start">' +
    '<div class="row" style="display:flex;gap:var(--sp-2)"><div class="field" style="flex:1;margin:0"><label class="visually-hidden" for="nl-email">Email</label><input id="nl-email" type="email" name="email" placeholder="' + ELV.t('home.news.placeholder') + '" required></div><button class="btn btn--primary" type="submit">' + ELV.t('home.news.cta') + '</button></div>' +
    '<label class="checkbox-row mt-3" style="color:var(--gray)"><input type="checkbox" name="consent"><span>' + ELV.t('home.news.consent') + '</span></label></form></div></div></section>';
  ELV.observeReveals();
};
ELV.Pages.newsletterSubmit = function (form) {
  try { ELV.Newsletter.subscribe(form.email.value, form.consent.checked); ELV.toast(ELV.t('home.news.ok'), 'ok'); form.reset(); }
  catch (e) { ELV.toast(e.msg || e.message, 'err'); }
  return false;
};

/* ---------- catalog pages ---------- */
ELV.Pages.catalog = function ({ title, preset, gender, col, kicker, sub }) {
  const q = ELV.Router.parse().query;
  const catList = (q.cat || '').split(',').filter(Boolean);
  const sizeList = (q.size || '').split(',').filter(Boolean);
  const colorList = (q.color || '').split(',').filter(Boolean);
  const sort = q.sort || 'featured';
  const page = +(q.p || 1);
  const res = ELV.Catalog.query({ preset, gender, col, q: q.q, cats: catList, sizes: sizeList, colors: colorList, min: q.min, max: q.max, inStock: q.stock, sort, page, per: 12 });
  const pool = ELV.Catalog.query({ preset, gender, col, per: 9999 }).items;
  const s = ELV.DB.data.settings;
  ELV.setMeta(title + ' — ÉLÉVÉ', sub || s.seo.defaultDescription, location.href);
  const base = { q: q.q, cat: catList, size: sizeList, color: colorList, min: q.min, max: q.max, stock: q.stock, sort } ;
  const buildQuery = (over = {}, dropP = true) => {
    const merged = { ...base, ...over };
    const parts = [];
    for (const [k, v] of Object.entries(merged)) {
      if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue;
      parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(Array.isArray(v) ? v.join(',') : v));
    }
    return parts.length ? '?' + parts.join('&') : '';
  };
  const toggleIn = (key, val) => { const cur = (base[key] || []).slice(); const i = cur.indexOf(val); if (i >= 0) cur.splice(i, 1); else cur.push(val); return buildQuery({ [key]: cur }); };
  const catGroups = {};
  pool.forEach(p => { const c = ELV.Catalog.category(p.category); if (c) { (catGroups[c.group] = catGroups[c.group] || new Set()).add(c.id); } });
  const colorOpts = ELV.Catalog.colorsOf(pool);
  const sizeOpts = ELV.Catalog.sizesOf(pool);
  const banners = ELV.DB.data.banners.filter(b => b.active && b.placement === 'shop');
  const hasFilters = catList.length || sizeList.length || colorList.length || q.min || q.max || q.stock || q.q;

  document.getElementById('view').innerHTML =
    ELV.pageHead(title, sub || (col ? (ELV.Catalog.collection(col) || {}).description : ''), kicker) +
    (banners.length && !hasFilters ? '<div class="container"><a class="collection-card reveal" href="' + ELV.esc(banners[0].link) + '" style="margin-bottom:var(--sp-5)"><img src="' + banners[0].image + '" alt="' + ELV.esc(banners[0].title) + '" style="aspect-ratio:1344/380;object-fit:cover"><div class="info"><h3>' + ELV.esc(banners[0].title) + '</h3><p>' + ELV.esc(banners[0].sub) + '</p></div></a></div>' : '') +
    '<div class="container">' +
    '<div class="catalog-layout">' +
    '<aside class="filters" id="filters" aria-label="' + ELV.t('shop.filters') + '">' +
    (Object.keys(catGroups).length > 1 ? Object.entries(catGroups).map(([g, ids]) => '<fieldset><legend>' + ELV.esc(g) + '</legend>' + [...ids].map(id => { const c = ELV.Catalog.category(id); const cnt = pool.filter(p => p.category === id).length; return '<label class="f-row"><input type="checkbox" ' + (catList.includes(id) ? 'checked' : '') + ' onchange="ELV.Pages.filterGo(\'cat\',\'' + id + '\')"> ' + ELV.esc(c.name) + ' <span class="cnt num">(' + cnt + ')</span></label>'; }).join('') + '</fieldset>').join('') : '') +
    '<fieldset><legend>' + ELV.t('shop.price') + '</legend><form class="price-inputs" onsubmit="return false"><input type="number" id="f-min" placeholder="0" min="0" value="' + ELV.esc(q.min || '') + '" aria-label="Min price"><span>—</span><input type="number" id="f-max" placeholder="' + Math.max(...pool.map(p => ELV.Catalog.priceFor(p))) + '" min="0" value="' + ELV.esc(q.max || '') + '" aria-label="Max price"><button class="btn btn--quiet btn--sm" onclick="ELV.Pages.priceGo()">→</button></form></fieldset>' +
    (sizeOpts.length ? '<fieldset><legend>' + ELV.t('shop.size') + '</legend>' + sizeOpts.map(sz => '<label class="f-row"><input type="checkbox" ' + (sizeList.includes(sz) ? 'checked' : '') + ' onchange="ELV.Pages.filterGo(\'size\',\'' + sz + '\')"> ' + sz + '</label>').join('') + '</fieldset>' : '') +
    (colorOpts.length ? '<fieldset><legend>' + ELV.t('shop.color') + '</legend>' + colorOpts.map(c => '<label class="f-row"><input type="checkbox" ' + (colorList.includes(c.code) ? 'checked' : '') + ' onchange="ELV.Pages.filterGo(\'color\',\'' + c.code + '\')"> <span class="swatch" style="background:' + c.hex + '"></span> ' + ELV.esc(c.name) + '</label>').join('') + '</fieldset>' : '') +
    '<fieldset><legend>' + ELV.t('shop.avail') + '</legend><label class="f-row"><input type="checkbox" ' + (q.stock === '1' ? 'checked' : '') + ' onchange="ELV.Pages.filterSet(\'stock\', this.checked ? \'1\' : null)"> ' + ELV.t('shop.inStock') + '</label></fieldset>' +
    (hasFilters ? '<button class="text-btn" onclick="ELV.Router.go(\'#' + (preset ? '/' + preset : col ? '/collection/' + col : '/shop') + '\')">' + ELV.t('shop.clear') + '</button>' : '') +
    '</aside>' +
    '<div>' +
    '<div class="catalog-toolbar"><span class="result">' + ELV.t('shop.results', { n: res.total }) + '</span><div class="flex"><button class="btn btn--quiet btn--sm filter-toggle" onclick="document.getElementById(\'filters\').classList.toggle(\'open\')">' + ELV.icon('pkgs') + ' ' + ELV.t('shop.filters') + '</button><label class="visually-hidden" for="sort-sel">' + ELV.t('shop.sort') + '</label><select id="sort-sel" class="sort-select" onchange="ELV.Router.go(\'#\' + ELV.Pages.catalogQ({sort:this.value,p:null}))">' + ['featured','newest','price_asc','price_desc','popular'].map(o => '<option value="' + o + '"' + (sort === o ? ' selected' : '') + '>' + ELV.t('shop.sort.' + o) + '</option>').join('') + '</select></div></div>' +
    (res.items.length ? '<div>' + ELV.gridProducts(res.items) + '</div>' + ELV.pager(res.page, res.pages, (preset ? '/' + preset : col ? '/collection/' + col : '/search') + buildQuery({}, false)) : ELV.empty(ELV.t('shop.noResults'), ELV.t('shop.noResultsBody'), '#/shop', ELV.t('cart.continue'))) +
    '</div></div></div>';
  ELV.observeReveals();
};
/* helpers for catalog URL state — single source of truth is the current hash query */
ELV.Pages.catalogQ = function (over) {
  const q = ELV.Router.parse().query;
  const cur = { q: q.q, cat: (q.cat || '').split(',').filter(Boolean), size: (q.size || '').split(',').filter(Boolean), color: (q.color || '').split(',').filter(Boolean), min: q.min, max: q.max, stock: q.stock, sort: q.sort, ...over };
  const parts = [];
  for (const [k, v] of Object.entries(cur)) { if (v == null || v === '' || (Array.isArray(v) && !v.length)) continue; parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(Array.isArray(v) ? v.join(',') : v)); }
  return ELV.Router.parse().path + (parts.length ? '?' + parts.join('&') : '');
};
ELV.Pages.filterGo = (key, val) => {
  const q = ELV.Router.parse().query;
  const cur = (q[key] || '').split(',').filter(Boolean);
  const i = cur.indexOf(val);
  if (i >= 0) cur.splice(i, 1); else cur.push(val);
  ELV.Router.go('#' + ELV.Pages.catalogQ({ [key]: cur, p: null }));
};
ELV.Pages.filterSet = (key, val) => ELV.Router.go('#' + ELV.Pages.catalogQ({ [key]: val, p: null }));
ELV.Pages.priceGo = () => ELV.Router.go('#' + ELV.Pages.catalogQ({ min: document.getElementById('f-min').value || null, max: document.getElementById('f-max').value || null, p: null }));
ELV.Pages.toggleArr = (arr, val) => { const c = arr.slice(); const i = c.indexOf(val); if (i >= 0) c.splice(i, 1); else c.push(val); return c; };

/* ---------- product detail ---------- */
ELV.Pages.product = function ({ params }) {
  const p = ELV.Catalog.bySlug(params.slug);
  const view = document.getElementById('view');
  if (!p) { ELV.renderNotFound(); return; }
  const av = ELV.Catalog.availabilityOf(p);
  const cat = ELV.Catalog.category(p.category);
  const revs = ELV.Reviews.approvedFor(p.id);
  const rs = ELV.Reviews.summary(p.id);
  const price = ELV.Catalog.priceFor(p);
  const sale = p.salePrice != null && p.salePrice < p.price;
  const u = ELV.user();
  ELV.Recent.push(p.id);
  ELV.setMeta(p.seoTitle || p.name, p.seoDescription || p.short, location.href);
  ELV.jsonld({ '@context': 'https://schema.org', '@type': 'Product', name: p.name, image: p.images, description: p.short, sku: p.skuBase, brand: { '@type': 'Brand', name: 'ÉLÉVÉ' }, offers: { '@type': 'Offer', price, priceCurrency: ELV.DB.data.settings.currency, availability: av.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock' }, ...(rs.count ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: rs.avg, reviewCount: rs.count } } : {}) });

  view.innerHTML =
    ELV.crumbs([{ name: 'Home', href: '#/' }, { name: cat ? cat.group : 'Shop', href: '#' + (cat && cat.group === 'Men' ? '/men' : cat && cat.group === 'Women' ? '/women' : '/shop') }, ...(cat ? [{ name: cat.name, href: '#/shop?cat=' + cat.id }] : []), { name: p.name }]) +
    '<div class="container"><div class="pdp">' +
    '<div class="pdp-gallery"><div class="pdp-thumbs" id="pdp-thumbs">' + p.images.map((im, i) => '<button class="' + (i === 0 ? 'active' : '') + '" data-thumb="' + i + '" aria-label="Image ' + (i + 1) + '"><img src="' + im + '" alt="' + ELV.esc(p.name) + ' view ' + (i + 1) + '"></button>').join('') + '</div>' +
    '<div class="pdp-main" id="pdp-main" title="Zoom"><img id="pdp-img" src="' + p.images[0] + '" alt="' + ELV.esc(p.name) + '"></div></div>' +
    '<div class="pdp-info"><div class="kicker">' + ELV.esc(cat ? cat.group + ' — ' + cat.name : '') + '</div><h1>' + ELV.esc(p.name) + '</h1>' +
    (rs.count ? '<a href="#reviews" class="review-summary" style="color:inherit">' + ELV.stars(rs.avg, rs.count) + '</a>' : '') +
    '<div class="pdp-price"><span class="num">' + (sale ? '<span class="old">' + ELV.money(p.price) + '</span>' : '') + ' <span class="' + (sale ? 'sale' : '') + '">' + ELV.money(price) + '</span>' + (sale ? '<span class="save-badge">' + ELV.t('pdp.save', { n: Math.round((1 - price / p.price) * 100) + '%' }) + '</span>' : '') + '</span></div>' +
    '<div class="pdp-opt"><div class="opt-label"><span>' + ELV.t('pdp.selectColor') + '</span><span class="val" id="color-val"></span></div><div class="color-row" id="color-row">' + p.colors.map((c, i) => '<button class="color-btn' + (i === 0 ? ' active' : '') + '" data-color="' + c + '" style="background:' + ELV.COLORS[c].hex + '" aria-label="' + ELV.esc(ELV.COLORS[c].name) + '" title="' + ELV.esc(ELV.COLORS[c].name) + '"></button>').join('') + '</div></div>' +
    '<div class="pdp-opt"><div class="opt-label"><span>' + ELV.t('pdp.size') + '</span><span><button class="text-btn" data-sizeguide style="text-transform:none">' + ELV.t('pdp.sizeGuide') + '</button></span></div><div class="size-row" id="size-row">' + p.sizes.map(sz => { const st = av.bySize[sz] || 0; return '<button class="size-btn" data-size="' + sz + '"' + (st === 0 ? ' disabled title="' + ELV.t('pdp.stockOut') + '"' : '') + '>' + sz + '</button>'; }).join('') + '</div></div>' +
    '<div class="qty-row"><div><div class="opt-label"><span>' + ELV.t('pdp.qty') + '</span></div><span class="stepper"><button id="qty-dec" aria-label="−">−</button><span class="qty-val" id="qty-val">1</span><button id="qty-inc" aria-label="+">+</button></span></div>' +
    '<p class="stock-note" id="stock-note" style="margin:0"></p></div>' +
    '<div class="pdp-ctas"><button class="btn btn--primary btn--full" id="add-btn">' + ELV.t('pdp.addToCart') + '</button><button class="btn btn--ghost btn--full" id="buy-btn">' + ELV.t('pdp.buyNow') + '</button><button class="btn btn--quiet btn--full" id="wish-btn">' + ELV.icon('heart') + ' <span id="wish-label">' + ELV.t(ELV.Wishlist.has(p.id) ? 'pdp.wishlistRemove' : 'pdp.wishlistAdd') + '</span></button></div>' +
    '<div class="acc mt-4"><details open><summary>' + ELV.t('pdp.desc') + '</summary><div class="acc-body">' + ELV.esc(p.description) + '</div></details>' +
    '<details><summary>' + ELV.t('pdp.material') + '</summary><div class="acc-body">' + ELV.esc(p.material) + '</div></details>' +
    '<details><summary>' + ELV.t('pdp.care') + '</summary><div class="acc-body">' + ELV.esc(p.care) + '</div></details>' +
    '<details><summary>' + ELV.t('pdp.shipping') + '</summary><div class="acc-body">Complimentary signature delivery over ' + ELV.money(ELV.DB.data.settings.shipping.freeThreshold) + ' · 30-day returns · <a href="#/shipping" class="text-btn">' + ELV.t('pol.shipping') + '</a> · <a href="#/returns" class="text-btn">' + ELV.t('pol.returns') + '</a></div></details></div>' +
    '<div class="pdp-trust"><span class="t-item">' + ELV.icon('truck') + ELV.t('pol.shipping') + '</span><span class="t-item">' + ELV.icon('refresh') + ELV.t('pol.returns') + '</span><span class="t-item">' + ELV.icon('shield') + 'Secure test-mode payment</span></div>' +
    '<p class="form-note mt-3">' + ELV.t('pdp.sku') + ': <span class="num">' + ELV.esc(p.skuBase) + '</span></p></div>' +
    '</div></div>' +

    '<section class="section section--soft"><div class="container"><div class="section-head"><h2>' + ELV.t('pdp.related') + '</h2><div class="rule"></div></div>' + ELV.gridProducts(ELV.Catalog.related(p, 4)) + '</div></section>' +

    '<section class="section" id="reviews"><div class="container"><div class="section-head"><h2>' + ELV.t('pdp.reviews') + '</h2><div class="rule"></div>' + (u ? '<button class="text-btn" id="rev-open">' + ELV.t('pdp.writeReview') + '</button>' : '<a class="text-btn" href="#/login?next=' + encodeURIComponent('#/product/' + p.slug) + '">' + ELV.t('auth.login') + '</a>') + '</div>' +
    (revs.length ? '<div style="max-width:760px">' + revs.map(r => '<div class="review-item"><div class="r-head"><span class="who">' + ELV.esc(r.name) + ' ' + ELV.stars(r.rating) + '</span><span class="num" style="color:var(--gray)">' + ELV.dateFmt(r.createdAt, 'short') + '</span></div><h4 style="margin:.3rem 0 .2rem;font-size:1rem">' + ELV.esc(r.title) + '</h4><p>' + ELV.esc(r.body) + '</p></div>').join('') + '</div>' : ELV.empty(ELV.t('pdp.noReviews'), '', null)) + '</div></section>' +

    '<section class="section section--soft" id="recent"><div class="container" id="recent-wrap"></div></section>';

  /* gallery interactions */
  const main = document.getElementById('pdp-main'), img = document.getElementById('pdp-img');
  document.querySelectorAll('[data-thumb]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-thumb]').forEach(x => x.classList.remove('active')); b.classList.add('active'); img.style.opacity = 0; setTimeout(() => { img.src = p.images[+b.dataset.thumb]; img.style.opacity = 1; }, 120); });
  main.addEventListener('mousemove', e => { if (!main.classList.contains('zoomed')) return; const r = main.getBoundingClientRect(); img.style.transformOrigin = ((e.clientX - r.left) / r.width * 100) + '% ' + ((e.clientY - r.top) / r.height * 100) + '%'; });
  main.onclick = () => main.classList.toggle('zoomed');

  /* selection state */
  let selColor = p.colors[0], selSize = null;
  const sizeRow = document.getElementById('size-row'), stockNote = document.getElementById('stock-note');
  const refreshSizes = () => {
    sizeRow.querySelectorAll('[data-size]').forEach(b => {
      const v = ELV.Catalog.variantFor(p.id, b.dataset.size, selColor);
      const st = v ? v.stock : 0;
      b.disabled = st === 0; b.title = st === 0 ? ELV.t('pdp.stockOut') : '';
      b.classList.toggle('active', selSize === b.dataset.size);
    });
    const v = selSize ? ELV.Catalog.variantFor(p.id, selSize, selColor) : null;
    const unit = ELV.Catalog.priceFor(p, v);
    document.querySelector('.pdp-price .num').innerHTML = (sale || (v && v.price != null) ? '<span class="old">' + ELV.money(p.price) + '</span>' : '') + ' <span class="' + (sale || (v && v.price != null && v.price < p.price) ? 'sale' : '') + '">' + ELV.money(unit) + '</span>';
    if (!av.inStock) { stockNote.textContent = ELV.t('pdp.stockOut'); stockNote.className = 'stock-note out'; }
    else if (!selSize) { stockNote.textContent = ELV.t('pdp.selectSize'); stockNote.className = 'stock-note'; }
    else { const st = v.stock; stockNote.textContent = st === 0 ? ELV.t('pdp.stockOut') : st <= ELV.DB.data.settings.lowStockThreshold ? ELV.t('pdp.stockLow', { n: st }) : ELV.t('pdp.stockIn'); stockNote.className = 'stock-note ' + (st === 0 ? 'out' : st <= ELV.DB.data.settings.lowStockThreshold ? 'low' : ''); }
    document.getElementById('add-btn').disabled = !selSize || !v || v.stock === 0;
    document.getElementById('buy-btn').disabled = document.getElementById('add-btn').disabled;
  };
  document.querySelectorAll('[data-color]').forEach(b => b.onclick = () => { document.querySelectorAll('[data-color]').forEach(x => x.classList.remove('active')); b.classList.add('active'); selColor = b.dataset.color; document.getElementById('color-val').textContent = ELV.COLORS[selColor].name; if (selSize && ELV.Catalog.variantFor(p.id, selSize, selColor)?.stock === 0) selSize = null; refreshSizes(); });
  sizeRow.querySelectorAll('[data-size]').forEach(b => b.onclick = () => { selSize = b.dataset.size; refreshSizes(); });
  document.getElementById('color-val').textContent = ELV.COLORS[selColor].name;
  let qty = 1;
  const qtyVal = document.getElementById('qty-val');
  document.getElementById('qty-dec').onclick = () => { qty = Math.max(1, qty - 1); qtyVal.textContent = qty; };
  document.getElementById('qty-inc').onclick = () => { qty = Math.min(10, qty + 1); qtyVal.textContent = qty; };
  const add = goCheckout => {
    const v = ELV.Catalog.variantFor(p.id, selSize, selColor);
    if (!v || v.stock === 0) { ELV.toast(ELV.t('pdp.stockOut'), 'err'); return; }
    try { ELV.Cart.add(v.id, qty); if (goCheckout) ELV.Router.go('#/checkout'); else { ELV.CartDrawer.open(); ELV.toast(ELV.t('pdp.added'), 'ok'); } }
    catch (e) { ELV.toast(e.msg || e.message, 'err'); }
  };
  document.getElementById('add-btn').onclick = () => add(false);
  document.getElementById('buy-btn').onclick = () => add(true);
  document.getElementById('wish-btn').onclick = () => { const on = ELV.Wishlist.toggle(p.id); document.getElementById('wish-label').textContent = ELV.t(on ? 'pdp.wishlistRemove' : 'pdp.wishlistAdd'); };
  document.querySelector('[data-sizeguide]').onclick = () => ELV.Pages.sizeGuideModal();
  refreshSizes();

  /* recently viewed */
  const recent = ELV.Recent.list().filter(x => x.id !== p.id).slice(0, 4);
  if (recent.length) document.getElementById('recent-wrap').innerHTML = '<div class="section-head"><h2 style="font-size:var(--fs-h3)">' + ELV.t('pdp.recent') + '</h2><div class="rule"></div></div>' + ELV.gridProducts(recent);

  /* review form */
  const revOpen = document.getElementById('rev-open');
  if (revOpen) revOpen.onclick = () => ELV.modal.open({
    title: ELV.t('pdp.writeReview') + ' — ' + p.name,
    body: '<form id="rev-form"><div class="field"><label>' + ELV.t('pdp.reviews') + '</label><div class="size-row" id="rev-stars">' + [1,2,3,4,5].map(i => '<button type="button" class="size-btn" data-star="' + i + '" aria-label="' + i + '★">★'.repeat(0) + i + '</button>').join('') + '</div></div>' +
      '<div class="field"><label for="rev-title">' + ELV.t('pdp.reviewTitle') + '</label><input id="rev-title" name="title" required maxlength="80"><span class="err"></span></div>' +
      '<div class="field"><label for="rev-body">' + ELV.t('pdp.reviewBody') + '</label><textarea id="rev-body" name="body" rows="4" required maxlength="600"></textarea><span class="err"></span></div>' +
      '<button class="btn btn--primary btn--full">' + ELV.t('pdp.writeReview') + '</button></form>',
    onMount(root) {
      let rating = 5;
      root.querySelectorAll('[data-star]').forEach(b => { b.textContent = '★'; b.onclick = () => { rating = +b.dataset.star; root.querySelectorAll('[data-star]').forEach(x => x.classList.toggle('active', +x.dataset.star <= rating)); }; });
      root.querySelectorAll('[data-star]').forEach((x, i) => x.classList.toggle('active', i < rating));
      document.getElementById('rev-form').onsubmit = e => {
        e.preventDefault();
        const fd = new FormData(e.target);
        try { ELV.Reviews.add({ productId: p.id, rating, title: fd.get('title'), body: fd.get('body') }); ELV.modal.close(); ELV.toast(ELV.t('pdp.reviewSubmitted'), 'ok'); }
        catch (err) { ELV.toast(err.msg || err.message, 'err'); }
      };
    }
  });
};

/* ---------- size guide ---------- */
ELV.Pages.sizeGuideModal = function () {
  ELV.modal.open({
    title: ELV.t('sg.title'),
    body: '<p style="color:var(--gray)">' + ELV.t('sg.body') + '</p>' + ELV.sizeTable(),
    size: 'modal-sm'
  });
};
ELV.sizeTable = function () {
  const rows = { XS: [82, 64, 90, 39], S: [87, 69, 95, 40], M: [92, 74, 100, 41], L: [99, 81, 107, 42], XL: [106, 88, 114, 43], XXL: [113, 95, 121, 44] };
  const rowsB = { XS: [70, 39], S: [74, 40], M: [78, 41], L: [84, 42], XL: [90, 43], XXL: [96, 44] };
  return '<div class="size-table-wrap"><table class="size-table"><thead><tr><th>' + ELV.t('sg.size') + '</th><th>' + ELV.t('sg.chest') + '</th><th>' + ELV.t('sg.waist') + '</th><th>' + ELV.t('sg.hips') + '</th><th>' + ELV.t('sg.shoulder') + '</th></tr></thead><tbody>' +
    Object.entries(rows).map(([s, r]) => '<tr><td>' + s + '</td><td class="num">' + r.join('</td><td class="num">') + '</td></tr>').join('') + '</tbody></table></div>' +
    '<h3 style="margin:1.2rem 0 .6rem;font-size:1.1rem">' + ELV.t('sg.bottom') + '</h3>' +
    '<div class="size-table-wrap"><table class="size-table"><thead><tr><th>' + ELV.t('sg.size') + '</th><th>' + ELV.t('sg.waist') + '</th><th>' + ELV.t('sg.length') + '</th></tr></thead><tbody>' +
    Object.entries(rowsB).map(([s, r]) => '<tr><td>' + s + '</td><td class="num">' + r[0] + '</td><td class="num">' + r[1] + '</td></tr>').join('') + '</tbody></table></div>';
};
ELV.Pages.sizeGuide = function () {
  ELV.setMeta(ELV.t('sg.title') + ' — ÉLÉVÉ', ELV.t('sg.body'), location.href);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('sg.title'), ELV.t('sg.body')) + '<div class="container section" style="padding-top:0">' + ELV.sizeTable() + '</div>';
};
