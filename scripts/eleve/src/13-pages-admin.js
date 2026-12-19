/* ================================================================
   ÉLÉVÉ — admin panel (Filament-equivalent): layout, dashboard,
   products, categories, inventory, variants
   ================================================================ */
ELV.Pages = ELV.Pages || {};

ELV.adminLayout = function (active, title, content, actionsHtml = '') {
  const u = ELV.user();
  const nav = [
    ['Overview', [['#/admin', 'a.dash', 'chart'], ['#/admin/analytics', 'a.reports', 'chart'], ['#/admin/diagnostics', 'a.diagnostics', 'shield']]],
    ['Catalog', [['#/admin/products', 'a.products', 'box'], ['#/admin/categories', 'a.categories', 'tag'], ['#/admin/inventory', 'a.inventory', 'pkgs']]],
    ['Sales', [['#/admin/orders', 'a.orders', 'pkgs'], ['#/admin/customers', 'a.customers', 'users'], ['#/admin/payments', 'a.payments', 'lock']]],
    ['Marketing', [['#/admin/coupons', 'a.coupons', 'tag'], ['#/admin/reviews', 'a.reviews', 'star']]],
    ['Content', [['#/admin/homepage', 'a.homepage', 'img'], ['#/admin/content', 'a.content', 'edit']]],
    ['System', [['#/admin/settings', 'a.settings', 'gear'], ['#/admin/diagnostics', 'a.diagnostics', 'check']]]
  ];
  const seen = new Set();
  document.getElementById('view').innerHTML = '<div class="admin-layout">' +
    '<aside class="admin-side"><a href="#/admin" class="brand">ÉLÉVÉ</a><span class="role-tag">' + (u.role === 'admin' ? 'Administrator' : ELV.esc(u.role)) + '</span><nav>' +
    nav.map(([group, items]) => '<div class="group">' + group + '</div>' + items.filter(([h]) => !seen.has(h) ? (seen.add(h), true) : false).map(([h, k, ic]) =>
      '<a href="' + h + '" class="' + (active === h ? 'active' : '') + '">' + ELV.icon(ic) + ' <span>' + ELV.t(k) + '</span></a>').join('')).join('') +
    '</nav><div style="padding:var(--sp-3) var(--sp-4)"><a href="#/" style="font-size:var(--fs-sm)">' + ELV.icon('eye') + ' ' + ELV.t('a.viewStore') + '</a><button class="mt-2" style="display:block;font-size:var(--fs-sm);color:var(--silver)" onclick="ELV.Auth.logout();location.hash=\'#/login\'">' + ELV.icon('out') + ' ' + ELV.t('a.signOut') + '</button></div></aside>' +
    '<div class="admin-main"><div class="admin-top"><h1>' + title + '</h1><div class="flex">' + actionsHtml + '</div></div>' + content + '</div></div>';
};
ELV.adminTable = (cols, rowsHtml, emptyMsg) => rowsHtml ? '<div class="table-wrap"><table class="data-table"><thead><tr>' + cols.map(c => '<th' + (c.num ? ' class="num-cell"' : '') + '>' + c.label + '</th>').join('') + '</tr></thead><tbody>' + rowsHtml + '</tbody></table></div>' : '<div class="card">' + ELV.esc(emptyMsg || ELV.t('a.none')) + '</div>';
ELV.adminField = (name, label, type = 'text', val = '', req = false, opts = {}) => {
  const field = '<div class="field ' + (opts.cls || '') + '"><label for="af-' + name + '">' + label + '</label>';
  if (type === 'select') return field + '<select id="af-' + name + '" name="' + name + '">' + opts.options.map(o => '<option value="' + ELV.esc(o[0]) + '"' + (String(val) === String(o[0]) ? ' selected' : '') + '>' + ELV.esc(o[1]) + '</option>').join('') + '</select><span class="err"></span></div>';
  if (type === 'textarea') return field + '<textarea id="af-' + name + '" name="' + name + '" rows="' + (opts.rows || 4) + '">' + ELV.esc(val) + '</textarea><span class="err"></span></div>';
  if (type === 'checkbox') return '<label class="toggle mb-3"><input type="checkbox" name="' + name + '" ' + (val ? 'checked' : '') + '><span class="track"></span> ' + label + '</label>';
  return field + '<input id="af-' + name + '" name="' + name + '" type="' + type + '" value="' + ELV.esc(val) + '" ' + (type === 'number' ? 'step="' + (opts.step || '1') + '"' : '') + '><span class="err"></span></div>';
};
ELV.chartBars = (points, opts = {}) => {
  const W = 720, H = 200, pad = 8;
  const max = Math.max(...points.map(p => p.value), 1);
  const bw = (W - pad * 2) / points.length;
  const bars = points.map((p, i) => {
    const h = (p.value / max) * (H - 30);
    return '<rect x="' + (pad + i * bw + 1.5).toFixed(1) + '" y="' + (H - 18 - h).toFixed(1) + '" width="' + Math.max(2, bw - 3).toFixed(1) + '" height="' + h.toFixed(1) + '" fill="' + (p.value ? '#111111' : '#ECEEF0') + '" rx="1"><title>' + p.date + ': ' + p.value + '</title></rect>';
  }).join('');
  return '<div class="chart-wrap"><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Revenue chart">' + bars +
    '<line x1="' + pad + '" y1="' + (H - 17) + '" x2="' + (W - pad) + '" y2="' + (H - 17) + '" stroke="#ECEEF0"/></svg></div>';
};

/* ---------- admin dashboard ---------- */
ELV.Pages.adminDashboard = function () {
  const s = ELV.Analytics.summary();
  const series = ELV.Analytics.revenueByDay(30);
  const best = ELV.Analytics.bestSellers(5);
  const low = ELV.Analytics.lowStock();
  const recent = ELV.Orders.all().slice(0, 6);
  const maxBest = Math.max(...best.map(b => b.qty), 1);
  ELV.setMeta(ELV.t('a.dash') + ' — ÉLÉVÉ Admin', '', null);
  ELV.adminLayout('#/admin', ELV.t('a.dash'),
    '<div class="stat-grid">' +
    ['revenue', 'orders', 'pending', 'customers', 'products', 'subscribers'].map(k => {
      const map = { revenue: [ELV.t('a.dash.revenue'), ELV.money(s.revenue)], orders: [ELV.t('a.dash.orders'), s.orders], pending: [ELV.t('a.dash.pending'), s.pending], customers: [ELV.t('a.dash.customers'), s.customers], products: [ELV.t('a.dash.products'), s.products], subscribers: [ELV.t('a.subscribers'), s.subscribers] };
      return '<div class="stat-card"><div class="s-label">' + map[k][0] + '</div><div class="s-value num">' + map[k][1] + '</div></div>';
    }).join('') + '</div>' +
    '<div class="grid-2-1">' +
    '<div class="chart-card"><h3>' + ELV.t('a.dash.sales30') + '</h3>' + ELV.chartBars(series) + '</div>' +
    '<div class="chart-card"><h3>' + ELV.t('a.dash.bestSellers') + '</h3>' + best.map(b => '<div class="bar-row"><div>' + ELV.esc(b.name) + '<div class="bar-track"><div class="bar-fill" style="width:' + (b.qty / maxBest * 100) + '%"></div></div></div><span class="num">' + b.qty + '</span></div>').join('') + '</div></div>' +
    '<div class="grid-2">' +
    '<div class="chart-card"><h3>' + ELV.t('a.dash.recent') + '</h3><div class="table-wrap" style="border:0"><table class="data-table" style="min-width:0"><tbody>' +
    recent.map(o => '<tr><td class="num">' + ELV.esc(o.number) + '</td><td>' + ELV.esc(o.email) + '</td><td class="num-cell num">' + ELV.money(o.total) + '</td><td><span class="status-pill ' + o.status + '">' + ELV.t('o.status.' + o.status) + '</span></td></tr>').join('') + '</tbody></table></div>' +
    '<a class="text-btn mt-3" href="#/admin/orders">' + ELV.t('acc.viewAll') + '</a></div>' +
    '<div class="chart-card"><h3>' + ELV.t('a.dash.lowStock') + '</h3>' +
    (low.length ? low.slice(0, 8).map(v => '<div class="bar-row"><div>' + ELV.esc(v.product.name) + ' <span style="color:var(--gray)">· ' + ELV.esc(v.sku) + '</span></div><span class="num" style="color:' + (v.stock === 0 ? 'var(--danger)' : 'var(--warning)') + '">' + v.stock + '</span></div>').join('') + '<a class="text-btn mt-3" href="#/admin/inventory">' + ELV.t('a.inventory') + '</a>' : '<p style="color:var(--gray)">' + ELV.t('a.dash.lowStockNone') + '</p>') + '</div></div>');
};

/* ---------- products ---------- */
ELV.Pages.adminProducts = function ({ query }) {
  const search = (query.q || '').toLowerCase();
  const statusF = query.status || '';
  let ps = ELV.DB.data.products.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  if (search) ps = ps.filter(p => (p.name + ' ' + p.skuBase + ' ' + p.slug).toLowerCase().includes(search));
  if (statusF) ps = ps.filter(p => p.status === statusF);
  const rows = ps.map(p => {
    const av = ELV.Catalog.availabilityOf(p);
    return '<tr><td><img class="thumb" src="' + p.images[0] + '" alt=""></td><td><strong>' + ELV.esc(p.name) + '</strong><br><span style="color:var(--gray);font-size:.8rem" class="num">' + ELV.esc(p.skuBase) + ' · ' + ELV.esc(p.slug) + '</span></td>' +
      '<td>' + ELV.esc((ELV.Catalog.category(p.category) || {}).name || '') + '</td>' +
      '<td class="num-cell num">' + ELV.money(ELV.Catalog.priceFor(p)) + (p.salePrice != null ? '<br><s style="color:var(--gray);font-size:.8rem">' + ELV.money(p.price) + '</s>' : '') + '</td>' +
      '<td class="num-cell num">' + av.total + '</td>' +
      '<td>' + (p.status === 'published' ? '<span class="status-pill paid">' + ELV.t('a.published') + '</span>' : '<span class="status-pill">' + ELV.t('a.draft') + '</span>') + '</td>' +
      '<td><div class="actions"><button class="btn btn--quiet btn--sm" data-edit="' + p.id + '">' + ELV.t('a.edit') + '</button><button class="btn btn--quiet btn--sm" data-toggle="' + p.id + '">' + (p.status === 'published' ? ELV.t('a.draft') : ELV.t('a.published')) + '</button><button class="btn btn--danger btn--sm" data-del="' + p.id + '">' + ELV.t('a.delete') + '</button></div></td></tr>';
  }).join('');
  ELV.adminLayout('#/admin/products', ELV.t('a.products'),
    '<div class="admin-toolbar"><div class="filters-inline"><input class="search-input" id="p-search" placeholder="' + ELV.t('a.search') + '" value="' + ELV.esc(query.q || '') + '"><select class="sort-select" onchange="ELV.Router.go(\'#/admin/products?status=\' + (this.value || \'\'))"><option value="">' + ELV.t('a.all') + '</option><option value="published"' + (statusF === 'published' ? ' selected' : '') + '>' + ELV.t('a.published') + '</option><option value="draft"' + (statusF === 'draft' ? ' selected' : '') + '>' + ELV.t('a.draft') + '</option></select></div>' +
    '<button class="btn btn--primary btn--sm" id="p-add">' + ELV.icon('plus') + ' ' + ELV.t('a.create') + '</button></div>' +
    ELV.adminTable([{ label: '' }, { label: ELV.t('a.product') }, { label: ELV.t('shop.category') }, { label: ELV.t('a.price'), num: 1 }, { label: ELV.t('a.stock'), num: 1 }, { label: ELV.t('a.status') }, { label: ELV.t('a.actions') }], rows, ELV.t('a.none')));
  const stockImgOptions = ['hero-main.jpg','collection-women.jpg','collection-men.jpg','collection-tailoring.jpg','collection-evening.jpg','lookbook-1.jpg','lookbook-2.jpg','lookbook-3.jpg','about-atelier.jpg'].map(f => ['assets/img/' + f, f]);
  const productForm = (p) => {
    const isNew = !p;
    p = p || { id: ELV.uid('p'), code: 'NEW', slug: '', name: '', category: 'w-dresses', gender: 'women', collections: [], price: 0, salePrice: null, sizes: ['XS','S','M','L','XL'], colors: ['IVR'], images: [], material: '', care: '', short: '', description: '', featured: false, isNew: false, bestSeller: false, popularity: 50, status: 'draft', seoTitle: '', seoDescription: '' };
    ELV.modal.open({
      title: (isNew ? ELV.t('a.create') : ELV.t('a.edit')) + ' — ' + (p.name || ELV.t('a.product')),
      size: '',
      body: '<form id="p-form" novalidate><div class="form-grid">' +
        ELV.adminField('name', ELV.t('a.product'), 'text', p.name, true) +
        ELV.adminField('skuBase', ELV.t('a.sku'), 'text', p.skuBase, true) +
        ELV.adminField('category', ELV.t('shop.category'), 'select', p.category, true, { options: ELV.DB.data.categories.map(c => [c.id, c.group + ' — ' + c.name]) }) +
        ELV.adminField('gender', 'Gender', 'select', p.gender, true, { options: [['women', 'Women'], ['men', 'Men'], ['unisex', 'Unisex']] }) +
        ELV.adminField('price', ELV.t('a.price'), 'number', p.price, true, { step: '0.01' }) +
        ELV.adminField('salePrice', ELV.t('pdp.sale'), 'number', p.salePrice ?? '', false, { step: '0.01' }) +
        '</div>' +
        ELV.adminField('short', 'Short description', 'textarea', p.short, true, { rows: 2 }) +
        ELV.adminField('description', ELV.t('pdp.desc'), 'textarea', p.description, true, { rows: 5 }) +
        '<div class="form-grid">' +
        ELV.adminField('material', ELV.t('pdp.material'), 'text', p.material, false) +
        ELV.adminField('care', ELV.t('pdp.care'), 'text', p.care, false) +
        ELV.adminField('sizes', ELV.t('shop.size') + ' (comma)', 'text', p.sizes.join(','), true) +
        ELV.adminField('colors', ELV.t('shop.color') + ' codes (' + Object.keys(ELV.COLORS).join('/') + ')', 'text', p.colors.join(','), true) +
        '</div>' +
        ELV.adminField('collections', 'Collections (slugs, comma)', 'text', p.collections.join(','), false) +
        ELV.adminField('images', ELV.t('a.images'), 'textarea', p.images.join('\n'), true, { rows: 3 }) +
        '<div class="form-note mb-3">' + ELV.t('a.uploadNote') + ' <button type="button" class="text-btn" id="pick-img">' + ELV.t('a.pickStock') + '</button></div>' +
        '<div class="form-grid">' +
        ELV.adminField('popularity', 'Popularity (0–100)', 'number', p.popularity, false) +
        ELV.adminField('seoTitle', 'SEO title', 'text', p.seoTitle || '') +
        ELV.adminField('seoDescription', 'SEO description', 'text', p.seoDescription || '') +
        '</div>' +
        '<div class="form-grid" style="grid-template-columns:repeat(2,1fr)">' +
        ELV.adminField('status', ELV.t('a.published'), 'checkbox', p.status === 'published') +
        ELV.adminField('featured', ELV.t('a.featured'), 'checkbox', p.featured) +
        ELV.adminField('isNew', ELV.t('a.newFlag'), 'checkbox', p.isNew) +
        ELV.adminField('bestSeller', ELV.t('a.bestFlag'), 'checkbox', p.bestSeller) +
        '</div>' +
        '<div class="form-actions"><button class="btn btn--primary">' + ELV.t('a.save') + '</button><button type="button" class="btn btn--quiet" onclick="ELV.modal.close()">' + ELV.t('a.cancel') + '</button></div></form>',
      onMount(root) {
        root.querySelector('#pick-img').onclick = () => {
          const sel = root.querySelector('[name="images"]');
          const pick = ELV.modal.open({ title: ELV.t('a.pickStock'), size: 'modal-sm', body: '<div class="grid-2" style="gap:.5rem">' + stockImgOptions.map(([v, n]) => '<button type="button" class="btn btn--quiet btn--sm" data-img="' + v + '">' + n + '</button>').join('') + '</div>' });
          setTimeout(() => document.querySelectorAll('[data-img]').forEach(b => b.onclick = () => { sel.value = (sel.value ? sel.value.trim() + '\n' : '') + b.dataset.img; ELV.modal.close(); }), 50);
        };
        root.querySelector('#p-form').onsubmit = e => {
          e.preventDefault();
          const d = ELV.form({ name: [ELV.R.req], skuBase: [ELV.R.req], price: [ELV.R.req], short: [ELV.R.req], description: [ELV.R.req], images: [ELV.R.req] }, e.target);
          if (!d) return;
          const patch = {
            name: d.name, skuBase: d.skuBase.toUpperCase(), category: e.target.category.value, gender: e.target.gender.value,
            price: +d.price, salePrice: e.target.salePrice.value === '' ? null : +e.target.salePrice.value,
            short: d.short, description: d.description, material: e.target.material.value, care: e.target.care.value,
            sizes: e.target.sizes.value.split(',').map(x => x.trim().toUpperCase()).filter(Boolean),
            colors: e.target.colors.value.split(',').map(x => x.trim().toUpperCase()).filter(x => ELV.COLORS[x]),
            collections: e.target.collections.value.split(',').map(x => x.trim()).filter(Boolean),
            images: d.images.split('\n').map(x => x.trim()).filter(Boolean),
            popularity: +e.target.popularity.value || 0, seoTitle: e.target.seoTitle.value, seoDescription: e.target.seoDescription.value,
            status: e.target.status.checked ? 'published' : 'draft', featured: e.target.featured.checked, isNew: e.target.isNew.checked, bestSeller: e.target.bestSeller.checked,
            slug: p.slug || ELV.slugify(d.name) || ELV.uid('p'), updatedAt: ELV.nowISO()
          };
          /* slug uniqueness guard */
          if (!ELV.DB.data.products.some(x => x.id !== p.id && x.slug === patch.slug)) { patch.slug = ELV.slugify(d.name) + '-' + p.skuBase.toLowerCase(); }
          if (isNew) { Object.assign(p, patch); p.createdAt = ELV.nowISO(); p.id = 'p_' + ELV.token(6); p.seoTitle = patch.seoTitle || p.name + ' — ÉLÉVÉ'; ELV.DB.tx(d2 => d2.products.push(p)); ELV.Pages.variantsGenerate(p.id, patch.sizes, patch.colors); }
          else ELV.DB.tx(d2 => { const x = d2.products.find(pp => pp.id === p.id); Object.assign(x, patch); /* rebuild variants when sizes/colors change */ d2.variants = d2.variants.filter(v => v.productId !== p.id); const tmp = ELV.clone(x); const gen = ELV.buildVariantsFor(tmp); d2.variants.push(...gen); });
          ELV.modal.close(); ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
        };
      }
    });
  };
  document.getElementById('p-add').onclick = () => productForm(null);
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => productForm(ELV.Catalog.byId(b.dataset.edit)));
  document.querySelectorAll('[data-toggle]').forEach(b => b.onclick = () => { ELV.DB.tx(d => { const p = d.products.find(x => x.id === b.dataset.toggle); p.status = p.status === 'published' ? 'draft' : 'published'; p.updatedAt = ELV.nowISO(); }); ELV.Router.rerender(); });
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const p = ELV.Catalog.byId(b.dataset.del);
    if (!(await ELV.confirm(ELV.t('a.confirmDelete', { n: p.name })))) return;
    ELV.DB.tx(d => { d.products = d.products.filter(x => x.id !== p.id); d.variants = d.variants.filter(v => v.productId !== p.id); });
    ELV.toast(ELV.t('a.deleted')); ELV.Router.rerender();
  });
  document.getElementById('p-search').addEventListener('input', ELV.debounce(e => ELV.Router.go('#/admin/products?q=' + encodeURIComponent(e.target.value)), 350));
};

/* variant builder shared by seeder + admin editor */
ELV.buildVariantsFor = function (p) {
  const out = [];
  for (const c of p.colors.length ? p.colors : ['IVR']) for (const s of p.sizes.length ? p.sizes : ['M']) {
    const sku = p.skuBase + '-' + c + '-' + s;
    const old = ELV.DB.data.variants.find(v => v.sku === sku);
    out.push({ id: old ? old.id : 'v_' + sku.toLowerCase(), productId: p.id, sku, size: s, color: c, price: old ? old.price : null, stock: old ? old.stock : 0, lowStockThreshold: 5 });
  }
  return out;
};
ELV.Pages.variantsGenerate = function (productId, sizes, colors) {
  const p = ELV.Catalog.byId(productId);
  ELV.DB.tx(d => { d.variants = d.variants.filter(v => v.productId !== productId); const gen = ELV.buildVariantsFor({ ...ELV.clone(p), sizes, colors }); d.variants.push(...gen); });
};

/* ---------- categories ---------- */
ELV.Pages.adminCategories = function () {
  const cats = ELV.DB.data.categories.map(c => ({ ...c, count: ELV.DB.data.products.filter(p => p.category === c.id).length }));
  ELV.adminLayout('#/admin/categories', ELV.t('a.categories'),
    '<div class="admin-toolbar"><span></span><button class="btn btn--primary btn--sm" id="c-add">' + ELV.icon('plus') + ' ' + ELV.t('a.create') + '</button></div>' +
    ELV.adminTable([{ label: ELV.t('shop.category') }, { label: 'Group' }, { label: 'Slug' }, { label: ELV.t('a.products'), num: 1 }, { label: ELV.t('a.actions') }],
      cats.map(c => '<tr><td><strong>' + ELV.esc(c.name) + '</strong></td><td>' + ELV.esc(c.group) + '</td><td class="num">' + ELV.esc(c.id) + '</td><td class="num-cell num">' + c.count + '</td><td class="actions"><button class="btn btn--quiet btn--sm" data-edit="' + c.id + '">' + ELV.t('a.edit') + '</button><button class="btn btn--danger btn--sm" data-del="' + c.id + '">' + ELV.t('a.delete') + '</button></td></tr>').join(''), ELV.t('a.none')));
  const catForm = c => ELV.modal.open({
    title: c ? ELV.t('a.edit') : ELV.t('a.create'),
    size: 'modal-sm',
    body: '<form id="c-form" novalidate>' + ELV.adminField('name', ELV.t('shop.category'), 'text', c?.name || '', true) +
      ELV.adminField('group', 'Group', 'select', c?.group || 'Women', true, { options: [['Women', 'Women'], ['Men', 'Men'], ['Accessories', 'Accessories']] }) +
      ELV.adminField('id', 'Slug', 'text', c?.id || '', true) +
      '<button class="btn btn--primary btn--full">' + ELV.t('a.save') + '</button></form>',
    onMount(root) {
      root.querySelector('#c-form').onsubmit = e => {
        e.preventDefault();
        const d = ELV.form({ name: [ELV.R.req], group: [ELV.R.req], id: [ELV.R.req] }, e.target);
        if (!d) return;
        const id = ELV.slugify(d.id);
        if (c) ELV.DB.tx(db => { const x = db.categories.find(y => y.id === c.id); x.name = d.name; x.group = d.group; if (id !== c.id) { db.products.filter(p => p.category === c.id).forEach(p => p.category = id); db.categories[db.categories.indexOf(x)] = { id, name: d.name, group: d.group }; } else { x.name = d.name; x.group = d.group; } });
        else { if (ELV.DB.data.categories.some(x => x.id === id)) { ELV.toast('Slug already exists', 'err'); return; } ELV.DB.tx(db => db.categories.push({ id, name: d.name, group: d.group })); }
        ELV.modal.close(); ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
      };
    }
  });
  document.getElementById('c-add').onclick = () => catForm(null);
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => catForm(ELV.DB.data.categories.find(c => c.id === b.dataset.edit)));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const c = ELV.DB.data.categories.find(x => x.id === b.dataset.del);
    const used = ELV.DB.data.products.filter(p => p.category === c.id).length;
    if (used) { ELV.toast(c.name + ' — ' + used + ' products still assigned. Reassign first.', 'err', 4200); return; }
    if (await ELV.confirm(ELV.t('a.confirmDelete', { n: c.name }))) { ELV.DB.tx(d => d.categories = d.categories.filter(x => x.id !== c.id)); ELV.toast(ELV.t('a.deleted')); ELV.Router.rerender(); }
  });
};

/* ---------- inventory ---------- */
ELV.Pages.adminInventory = function ({ query }) {
  const search = (query.q || '').toLowerCase();
  const lowOnly = query.low === '1';
  const th = ELV.DB.data.settings.lowStockThreshold;
  let vs = ELV.DB.data.variants.slice();
  if (search) vs = vs.filter(v => { const p = ELV.Catalog.byId(v.productId); return (p.name + ' ' + v.sku).toLowerCase().includes(search); });
  if (lowOnly) vs = vs.filter(v => v.stock <= th);
  vs.sort((a, b) => a.stock - b.stock);
  ELV.adminLayout('#/admin/inventory', ELV.t('a.inventory'),
    '<div class="admin-toolbar"><div class="filters-inline"><input class="search-input" id="i-search" placeholder="' + ELV.t('a.search') + '" value="' + ELV.esc(query.q || '') + '"><label class="toggle"><input type="checkbox" ' + (lowOnly ? 'checked' : '') + ' onchange="ELV.Router.go(\'#/admin/inventory?low=\' + (this.checked ? \'1\' : \'\'))"><span class="track"></span> ' + ELV.t('a.dash.lowStock') + ' (≤ ' + th + ')</label></div>' +
    '<button class="btn btn--primary btn--sm" id="i-apply">' + ELV.t('a.applyStock') + '</button></div>' +
    '<div class="form-note mb-3">' + vs.length + ' variants · ' + ELV.t('a.lowThreshold') + ': ' + th + ' — <button class="text-btn" id="i-th">' + ELV.t('a.edit') + '</button></div>' +
    ELV.adminTable([{ label: ELV.t('a.product') }, { label: ELV.t('a.variant') }, { label: ELV.t('a.sku') }, { label: ELV.t('shop.size') }, { label: ELV.t('shop.color') }, { label: ELV.t('a.stock'), num: 1 }, { label: ELV.t('a.status') }],
      vs.map(v => {
        const p = ELV.Catalog.byId(v.productId);
        return '<tr><td>' + ELV.esc(p.name) + '</td><td class="num">' + ELV.esc(v.id) + '</td><td class="num">' + ELV.esc(v.sku) + '</td><td>' + ELV.esc(v.size) + '</td><td>' + ELV.esc((ELV.COLORS[v.color] || {}).name || v.color) + '</td>' +
          '<td class="num-cell"><input type="number" min="0" class="stock-input" data-sku="' + v.sku + '" value="' + v.stock + '" style="width:80px;border:var(--hairline-mid);padding:.4rem .6rem" aria-label="Stock ' + ELV.esc(v.sku) + '"></td>' +
          '<td>' + (v.stock === 0 ? '<span class="status-pill cancelled">' + ELV.t('pdp.stockOut') + '</span>' : v.stock <= th ? '<span class="status-pill awaiting_payment">' + ELV.t('pdp.stockLow', { n: v.stock }) + '</span>' : '<span class="status-pill paid">' + ELV.t('pdp.stockIn') + '</span>') + '</td></tr>';
      }).join(''), ELV.t('a.none')));
  document.getElementById('i-apply').onclick = () => {
    const inputs = document.querySelectorAll('.stock-input');
    ELV.DB.tx(d => { inputs.forEach(inp => { const v = d.variants.find(x => x.sku === inp.dataset.sku); if (v) v.stock = Math.max(0, parseInt(inp.value, 10) || 0); }); });
    ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
  };
  document.getElementById('i-th').onclick = () => {
    ELV.modal.open({ title: ELV.t('a.lowThreshold'), size: 'modal-sm', body: '<form id="th-form">' + ELV.adminField('th', ELV.t('a.lowThreshold'), 'number', th, true) + '<button class="btn btn--primary btn--full">' + ELV.t('a.save') + '</button></form>', onMount(root) { root.querySelector('#th-form').onsubmit = e => { e.preventDefault(); ELV.Settings.update({ lowStockThreshold: Math.max(0, +e.target.th.value) }); ELV.modal.close(); ELV.Router.rerender(); }; } });
  };
  document.getElementById('i-search').addEventListener('input', ELV.debounce(e => ELV.Router.go('#/admin/inventory?q=' + encodeURIComponent(e.target.value)), 350));
};
