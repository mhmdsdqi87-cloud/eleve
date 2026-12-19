/* ================================================================
   ÉLÉVÉ — admin panel part 2: orders, customers, coupons, payments,
   reviews, content, homepage, analytics, settings, diagnostics
   ================================================================ */
ELV.Pages = ELV.Pages || {};

/* ---------- orders ---------- */
ELV.Pages.adminOrders = function ({ query }) {
  const search = (query.q || '').toLowerCase();
  const statusF = query.status || '';
  let os = ELV.Orders.all();
  if (search) os = os.filter(o => (o.number + ' ' + o.email).toLowerCase().includes(search));
  if (statusF) os = os.filter(o => o.status === statusF);
  ELV.adminLayout('#/admin/orders', ELV.t('a.orders'),
    '<div class="admin-toolbar"><div class="filters-inline"><input class="search-input" id="o-search" placeholder="' + ELV.t('a.search') + '" value="' + ELV.esc(query.q || '') + '"><select class="sort-select" onchange="ELV.Router.go(\'#/admin/orders?status=\' + (this.value || \'\'))"><option value="">' + ELV.t('a.all') + '</option>' + Object.keys(ELV.Orders.STATUS_FLOW).map(st => '<option value="' + st + '"' + (statusF === st ? ' selected' : '') + '>' + ELV.t('o.status.' + st) + '</option>').join('') + '</select></div><span class="form-note">' + os.length + ' / ' + ELV.DB.data.orders.length + '</span></div>' +
    ELV.adminTable([{ label: ELV.t('o.order') }, { label: ELV.t('a.date') }, { label: ELV.t('a.customer') }, { label: ELV.t('o.items') }, { label: ELV.t('a.total'), num: 1 }, { label: ELV.t('a.status') }, { label: ELV.t('a.actions') }],
      os.map(o => '<tr><td class="num">' + ELV.esc(o.number) + '</td><td>' + ELV.dateFmt(o.placedAt, 'short') + '</td><td>' + ELV.esc(o.email) + '</td><td>' + o.items.reduce((a, i) => a + i.qty, 0) + '</td><td class="num-cell num">' + ELV.money(o.total) + '</td><td><span class="status-pill ' + o.status + '">' + ELV.t('o.status.' + o.status) + '</span></td><td class="actions"><button class="btn btn--quiet btn--sm" data-view="' + o.id + '">' + ELV.t('a.edit') + '</button></td></tr>').join(''), ELV.t('a.none')));
  document.getElementById('o-search').addEventListener('input', ELV.debounce(e => ELV.Router.go('#/admin/orders?q=' + encodeURIComponent(e.target.value)), 350));
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => ELV.Pages.adminOrderDetail(b.dataset.view));
};
ELV.Pages.adminOrderDetail = function (id) {
  const o = ELV.Orders.byId(id);
  const p = ELV.Payments.byIntent(o.paymentRef);
  const u = ELV.user();
  const nexts = ELV.Orders.STATUS_FLOW[o.status] || [];
  ELV.modal.open({
    title: ELV.t('o.order') + ' ' + o.number,
    body:
      '<div class="flex-between wrap mb-3"><span class="status-pill ' + o.status + '">' + ELV.t('o.status.' + o.status) + '</span><span class="form-note">' + ELV.dateFmt(o.placedAt) + '</span></div>' +
      '<p style="color:var(--gray)">' + ELV.esc(o.email) + ' → ' + ELV.esc(o.address.name) + ', ' + ELV.esc(o.address.city) + ', ' + ELV.esc(o.address.country) + ' · ' + ELV.esc(o.shippingMethod.name) + '</p>' +
      o.items.map(it => '<div class="mini-line"><img src="' + it.image + '" alt=""><div class="m-info">' + ELV.esc(it.name) + '<div class="variant">' + ELV.esc(it.sku) + ' × ' + it.qty + '</div></div><span class="num">' + ELV.money(it.lineTotal) + '</span></div>').join('') +
      '<div class="mt-3"><div class="totals-row"><span>' + ELV.t('cart.subtotal') + '</span><span class="num">' + ELV.money(o.subtotal) + '</span></div>' +
      (o.discount ? '<div class="totals-row"><span>' + ELV.t('cart.discount') + '</span><span class="num">−' + ELV.money(o.discount) + '</span></div>' : '') +
      '<div class="totals-row"><span>' + ELV.t('cart.shipping') + '</span><span class="num">' + ELV.money(o.shipping) + '</span></div>' +
      '<div class="totals-row"><span>' + ELV.t('cart.tax') + '</span><span class="num">' + ELV.money(o.tax) + '</span></div>' +
      '<div class="totals-row grand"><span>' + ELV.t('cart.total') + '</span><span class="num">' + ELV.money(o.total) + '</span></div></div>' +
      (p ? '<div class="mt-3 form-note">' + ELV.t('a.paySettings') + ': <strong class="num">' + ELV.esc(p.id) + '</strong> — ' + ELV.t('a.status') + ': ' + p.status + '<br>' + p.logs.map(l => l.event + ' @ ' + ELV.dateFmt(l.at, 'short')).join('<br>') + '</div>' : '') +
      '<h3 style="font-size:1.1rem;margin:1.2rem 0 .6rem">' + ELV.t('a.status') + ' →</h3>' +
      '<div class="form-grid">' + ELV.adminField('carrier', ELV.t('o.carrier'), 'text', o.carrier || '') + ELV.adminField('tracking', ELV.t('o.tracking'), 'text', o.trackingNumber || '') + '</div>' +
      (nexts.length ? '<div class="form-actions">' + nexts.map(n => '<button class="btn ' + (n === 'cancelled' || n === 'refunded' ? 'btn--danger' : 'btn--primary') + ' btn--sm" data-status="' + n + '">' + ELV.t('o.status.' + n) + '</button>').join('') + '</div>'
        : '<p class="form-note">Terminal state — no further transitions.</p>') +
      '<h3 style="font-size:1.1rem;margin:1.2rem 0 .6rem">' + ELV.t('track.history') + '</h3>' +
      o.statusHistory.map(h => '<div class="flex-between" style="padding:.4rem 0;border-bottom:var(--hairline);font-size:.85rem"><span>' + ELV.t('o.status.' + h.status) + (h.note ? ' — ' + ELV.esc(h.note) : '') + '</span><span style="color:var(--gray)">' + ELV.dateFmt(h.at, 'short') + ' · ' + ELV.esc(h.actor) + '</span></div>').join(''),
    onMount(root) {
      root.querySelectorAll('[data-status]').forEach(btn => btn.onclick = () => {
        const to = btn.dataset.status;
        const note = to === 'shipped' ? (root.querySelector('[name="carrier"]').value + ' ' + root.querySelector('[name="tracking"]').value).trim() : '';
        try {
          ELV.Orders.setStatus(o.id, to, u.email, note);
          if (to === 'shipped' && root.querySelector('[name="tracking"]').value) ELV.Orders.markTracking(o.id, { carrier: root.querySelector('[name="carrier"]').value || 'ÉLÉVÉ Courier', trackingNumber: root.querySelector('[name="tracking"]').value });
          ELV.modal.close(); ELV.toast(ELV.t('o.order') + ' → ' + ELV.t('o.status.' + to), 'ok'); ELV.Router.rerender();
        } catch (e) { ELV.toast(e.msg || e.message, 'err'); }
      });
    }
  });
};

/* ---------- customers ---------- */
ELV.Pages.adminCustomers = function ({ query }) {
  const tab = query.tab || 'customers';
  const search = (query.q || '').toLowerCase();
  if (tab === 'messages') {
    const msgs = ELV.DB.data.messages.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    ELV.adminLayout('#/admin/customers', ELV.t('a.messages'),
      '<div class="admin-toolbar"><div class="filters-inline"><a class="btn btn--quiet btn--sm" href="#/admin/customers">← ' + ELV.t('a.customers') + '</a></div></div>' +
      ELV.adminTable([{ label: ELV.t('a.date') }, { label: ELV.t('a.customer') }, { label: ELV.t('contact.subject') }, { label: ELV.t('contact.message') }, { label: ELV.t('a.status') }],
        msgs.map(m => '<tr><td>' + ELV.dateFmt(m.createdAt, 'short') + '</td><td>' + ELV.esc(m.name) + '<br><span style="color:var(--gray);font-size:.8rem">' + ELV.esc(m.email) + '</span></td><td><strong>' + ELV.esc(m.subject) + '</strong></td><td style="max-width:340px">' + ELV.esc(m.body.slice(0, 140)) + '…</td><td><span class="status-pill ' + (m.status === 'open' ? 'awaiting_payment' : 'paid') + '">' + m.status + '</span></td><td class="actions"><button class="btn btn--quiet btn--sm" data-close="' + m.id + '">Close</button></td></tr>').join(''), ELV.t('a.none')));
    document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => { ELV.DB.tx(d => { const m = d.messages.find(x => x.id === b.dataset.close); m.status = 'closed'; }); ELV.Router.rerender(); });
    return;
  }
  let us = ELV.DB.data.users.filter(u => u.role === 'customer');
  if (search) us = us.filter(u => (u.firstName + ' ' + u.lastName + ' ' + u.email).toLowerCase().includes(search));
  ELV.adminLayout('#/admin/customers', ELV.t('a.customers'),
    '<div class="admin-toolbar"><div class="filters-inline"><input class="search-input" id="u-search" placeholder="' + ELV.t('a.search') + '" value="' + ELV.esc(query.q || '') + '"><a class="btn btn--quiet btn--sm" href="#/admin/customers?tab=messages">' + ELV.icon('msg') + ' ' + ELV.t('a.messages') + ' (' + ELV.DB.data.messages.filter(m => m.status === 'open').length + ')</a><a class="btn btn--quiet btn--sm" href="#/admin/customers?tab=subscribers">' + ELV.icon('mail') + ' ' + ELV.t('a.subscribers') + ' (' + ELV.DB.data.subscribers.length + ')</a></div></div>' +
    ELV.adminTable([{ label: ELV.t('a.customer') }, { label: ELV.t('auth.email') }, { label: ELV.t('a.date') }, { label: ELV.t('acc.orders'), num: 1 }, { label: ELV.t('acc.statSpent'), num: 1 }, { label: ELV.t('a.status') }, { label: ELV.t('a.actions') }],
      us.map(u => {
        const os = ELV.Orders.forUser(u.id);
        const spent = round2(ELV.sum(os.filter(o => ELV.Analytics.PAID.includes(o.status)).map(o => o.total)));
        return '<tr><td><strong>' + ELV.esc(u.firstName + ' ' + u.lastName) + '</strong></td><td>' + ELV.esc(u.email) + '</td><td>' + ELV.dateFmt(u.createdAt, 'short') + '</td><td class="num-cell num">' + os.length + '</td><td class="num-cell num">' + ELV.money(spent) + '</td><td><span class="status-pill ' + (u.status === 'active' ? 'paid' : 'cancelled') + '">' + u.status + '</span></td><td class="actions"><button class="btn btn--quiet btn--sm" data-block="' + u.id + '">' + (u.status === 'active' ? 'Block' : 'Activate') + '</button></td></tr>';
      }).join(''), ELV.t('a.none')));
  document.getElementById('u-search').addEventListener('input', ELV.debounce(e => ELV.Router.go('#/admin/customers?q=' + encodeURIComponent(e.target.value)), 350));
  document.querySelectorAll('[data-block]').forEach(b => b.onclick = () => {
    ELV.DB.tx(d => { const u = d.users.find(x => x.id === b.dataset.block); u.status = u.status === 'active' ? 'blocked' : 'active'; });
    ELV.Router.rerender();
  });
};

/* ---------- coupons ---------- */
ELV.Pages.adminCoupons = function () {
  ELV.adminLayout('#/admin/coupons', ELV.t('a.coupons'),
    '<div class="admin-toolbar"><span></span><button class="btn btn--primary btn--sm" id="cp-add">' + ELV.icon('plus') + ' ' + ELV.t('a.create') + '</button></div>' +
    ELV.adminTable([{ label: 'Code' }, { label: 'Type' }, { label: 'Value' }, { label: 'Min order', num: 1 }, { label: 'Used', num: 1 }, { label: 'Limit' }, { label: 'Expires' }, { label: ELV.t('a.status') }, { label: ELV.t('a.actions') }],
      ELV.DB.data.coupons.map(c => '<tr><td class="num"><strong>' + ELV.esc(c.code) + '</strong></td><td>' + c.type + '</td><td class="num">' + (c.type === 'percent' ? c.value + '%' : c.type === 'fixed' ? ELV.money(c.value) : '—') + '</td><td class="num-cell num">' + (c.minOrder ? ELV.money(c.minOrder) : '—') + '</td><td class="num-cell num">' + c.usedCount + '</td><td class="num-cell num">' + (c.usageLimit || '∞') + '</td><td>' + (c.expiresAt ? ELV.dateFmt(c.expiresAt, 'short') : '—') + '</td><td><span class="status-pill ' + (c.active ? 'paid' : '') + '">' + (c.active ? 'active' : 'inactive') + '</span></td><td class="actions"><button class="btn btn--quiet btn--sm" data-edit="' + c.id + '">' + ELV.t('a.edit') + '</button><button class="btn btn--danger btn--sm" data-del="' + c.id + '">' + ELV.t('a.delete') + '</button></td></tr>').join(''), ELV.t('a.none')));
  const cpForm = c => ELV.modal.open({
    title: c ? ELV.t('a.edit') : ELV.t('a.create'),
    body: '<form id="cp-form" novalidate><div class="form-grid">' +
      ELV.adminField('code', 'Code', 'text', c?.code || '', true) +
      ELV.adminField('type', 'Type', 'select', c?.type || 'percent', true, { options: [['percent', 'Percent'], ['fixed', 'Fixed amount'], ['freeship', 'Free shipping']] }) +
      ELV.adminField('value', 'Value', 'number', c?.value ?? 0, false, { step: '0.01' }) +
      ELV.adminField('minOrder', 'Min order', 'number', c?.minOrder ?? 0, false, { step: '0.01' }) +
      ELV.adminField('usageLimit', 'Usage limit', 'number', c?.usageLimit ?? 0, false) +
      ELV.adminField('perUserLimit', 'Per-user limit', 'number', c?.perUserLimit ?? 1, false) +
      ELV.adminField('expiresAt', 'Expires (ISO or blank)', 'text', c?.expiresAt || '') +
      ELV.adminField('active', 'Active', 'checkbox', c?.active ?? true) + '</div>' +
      '<button class="btn btn--primary btn--full">' + ELV.t('a.save') + '</button></form>',
    onMount(root) {
      root.querySelector('#cp-form').onsubmit = e => {
        e.preventDefault();
        const d = ELV.form({ code: [ELV.R.req] }, e.target);
        if (!d) return;
        const rec = { code: d.code.toUpperCase().trim(), type: e.target.type.value, value: +e.target.value.value || 0, minOrder: +e.target.minOrder.value || 0, usageLimit: +e.target.usageLimit.value || 0, perUserLimit: +e.target.perUserLimit.value || 0, expiresAt: e.target.expiresAt.value || null, active: e.target.active.checked };
        if (c) ELV.DB.tx(db => { Object.assign(db.coupons.find(x => x.id === c.id), rec); });
        else ELV.DB.tx(db => db.coupons.push({ id: ELV.uid('c'), usedCount: 0, ...rec }));
        ELV.modal.close(); ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
      };
    }
  });
  document.getElementById('cp-add').onclick = () => cpForm(null);
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => cpForm(ELV.DB.data.coupons.find(c => c.id === b.dataset.edit)));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const c = ELV.DB.data.coupons.find(x => x.id === b.dataset.del);
    if (await ELV.confirm(ELV.t('a.confirmDelete', { n: c.code }))) { ELV.DB.tx(d => d.coupons = d.coupons.filter(x => x.id !== c.id)); ELV.toast(ELV.t('a.deleted')); ELV.Router.rerender(); }
  });
};

/* ---------- payments ---------- */
ELV.Pages.adminPayments = function () {
  ELV.adminLayout('#/admin/payments', ELV.t('a.payments'),
    '<p class="form-note mb-3">' + ELV.t('pay.mode') + ' — ' + ELV.t('pay.securedBy') + '</p>' +
    ELV.adminTable([{ label: 'Intent' }, { label: ELV.t('o.order') }, { label: 'Provider' }, { label: 'Amount', num: 1 }, { label: ELV.t('a.status') }, { label: ELV.t('a.date') }, { label: 'Log' }],
      ELV.Payments.all().map(p => {
        const o = ELV.Orders.byId(p.orderId);
        return '<tr><td class="num">' + ELV.esc(p.id) + '</td><td class="num">' + ELV.esc(o ? o.number : '—') + '</td><td>' + ELV.esc(p.provider) + '</td><td class="num-cell num">' + ELV.money(p.amount / 100) + '</td><td><span class="status-pill ' + (p.status === 'succeeded' ? 'paid' : p.status === 'cancelled' ? 'cancelled' : p.status === 'failed' ? 'cancelled' : 'awaiting_payment') + '">' + p.status + '</span></td><td>' + ELV.dateFmt(p.intentAt, 'short') + '</td><td style="font-size:.78rem;color:var(--gray)">' + p.logs.map(l => l.event).join('<br>') + '</td></tr>';
      }).join(''), ELV.t('a.none')));
};

/* ---------- reviews moderation ---------- */
ELV.Pages.adminReviews = function () {
  const rs = ELV.DB.data.reviews.slice().sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  ELV.adminLayout('#/admin/reviews', ELV.t('a.reviews'),
    '<div class="form-note mb-3">' + rs.filter(r => r.status === 'pending').length + ' awaiting moderation</div>' +
    ELV.adminTable([{ label: ELV.t('a.product') }, { label: 'Author' }, { label: 'Rating' }, { label: ELV.t('pdp.reviewTitle') }, { label: ELV.t('pdp.reviewBody') }, { label: ELV.t('a.status') }, { label: ELV.t('a.actions') }],
      rs.map(r => {
        const p = ELV.Catalog.byId(r.productId);
        return '<tr><td>' + ELV.esc(p ? p.name : r.productId) + '</td><td>' + ELV.esc(r.name) + '</td><td class="num">' + ELV.stars(r.rating) + '</td><td><strong>' + ELV.esc(r.title) + '</strong></td><td style="max-width:300px">' + ELV.esc(r.body.slice(0, 120)) + '…</td><td><span class="status-pill ' + (r.status === 'approved' ? 'paid' : r.status === 'pending' ? 'awaiting_payment' : 'cancelled') + '">' + r.status + '</span></td><td class="actions">' +
          (r.status !== 'approved' ? '<button class="btn btn--quiet btn--sm" data-mod="' + r.id + '|approved">Approve</button>' : '') +
          (r.status !== 'rejected' ? '<button class="btn btn--danger btn--sm" data-mod="' + r.id + '|rejected">Reject</button>' : '') + '</td></tr>';
      }).join(''), ELV.t('a.none')));
  document.querySelectorAll('[data-mod]').forEach(b => b.onclick = () => { const [id, st] = b.dataset.mod.split('|'); ELV.Reviews.moderate(id, st); ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender(); });
};

/* ---------- homepage content management ---------- */
ELV.Pages.adminHomepage = function () {
  const s = ELV.DB.data.settings;
  const imgOptions = ['hero-main.jpg','collection-women.jpg','collection-men.jpg','collection-tailoring.jpg','collection-evening.jpg','lookbook-1.jpg','lookbook-2.jpg','lookbook-3.jpg','about-atelier.jpg'].map(f => ['assets/img/' + f, f]);
  ELV.adminLayout('#/admin/homepage', ELV.t('a.homepage'),
    '<form id="hp-form" style="max-width:820px">' +
    '<div class="card mb-3"><h3>' + ELV.t('a.announcement') + '</h3>' + ELV.adminField('annEnabled', 'Enabled', 'checkbox', s.announcement.enabled) + ELV.adminField('annText', 'Text', 'text', s.announcement.text) + '</div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.hero') + '</h3><div class="form-grid">' +
    ELV.adminField('heroKicker', 'Kicker', 'text', s.hero.kicker) + ELV.adminField('heroT1', 'Title line 1', 'text', s.hero.title1) +
    ELV.adminField('heroT2', 'Title line 2 (italic)', 'text', s.hero.title2) + ELV.adminField('heroCta1', 'CTA 1', 'text', s.hero.cta1) +
    ELV.adminField('heroCta2', 'CTA 2', 'text', s.hero.cta2) + ELV.adminField('heroImg', 'Image', 'select', s.hero.image, false, { options: imgOptions }) + '</div>' +
    ELV.adminField('heroSub', 'Subtitle', 'textarea', s.hero.sub, false, { rows: 2 }) + '</div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.brandStatement') + '</h3><div class="form-grid">' +
    ELV.adminField('stKicker', 'Kicker', 'text', s.statement.kicker) + '</div>' +
    ELV.adminField('stL1', 'Line 1', 'text', s.statement.line1) + ELV.adminField('stL2', 'Line 2 (italic)', 'text', s.statement.line2) +
    ELV.adminField('stBody', 'Body', 'textarea', s.statement.body, false, { rows: 3 }) + '</div>' +
    '<div class="card mb-3"><h3>' + ELV.t('home.news.kicker') + '</h3><div class="form-grid">' +
    ELV.adminField('nlTitle', 'Title', 'text', s.newsletter.title) + '</div>' + ELV.adminField('nlBody', 'Body', 'textarea', s.newsletter.body, false, { rows: 2 }) + '</div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.lookbook') + '</h3>' +
    s.lookbook.items.map((it, i) => '<div class="form-grid"><div class="field"><label>Tile ' + (i + 1) + ' — title</label><input name="lkTitle' + i + '" value="' + ELV.esc(it.title) + '"></div><div class="field"><label>Subtitle</label><input name="lkSub' + i + '" value="' + ELV.esc(it.sub) + '"></div><div class="field"><label>Image</label><select name="lkImg' + i + '">' + imgOptions.map(([v, n]) => '<option value="' + v + '"' + (it.img === v ? ' selected' : '') + '>' + n + '</option>').join('') + '</select></div><div class="field"><label>Links to collection</label><select name="lkCol' + i + '">' + ELV.DB.data.collections.map(c => '<option value="' + c.slug + '"' + (it.col === c.slug ? ' selected' : '') + '>' + ELV.esc(c.name) + '</option>').join('') + '</select></div></div>').join('') + '</div>' +
    '<button class="btn btn--primary">' + ELV.t('a.save') + '</button></form>');
  document.getElementById('hp-form').onsubmit = e => {
    e.preventDefault();
    const items = s.lookbook.items.map((it, i) => ({ ...it, title: e.target['lkTitle' + i].value, sub: e.target['lkSub' + i].value, img: e.target['lkImg' + i].value, col: e.target['lkCol' + i].value }));
    ELV.Settings.update({
      announcement: { enabled: e.target.annEnabled.checked, text: e.target.annText.value },
      hero: { custom: true, kicker: e.target.heroKicker.value, title1: e.target.heroT1.value, title2: e.target.heroT2.value, sub: e.target.heroSub.value, cta1: e.target.heroCta1.value, cta2: e.target.heroCta2.value, image: e.target.heroImg.value },
      statement: { custom: true, kicker: e.target.stKicker.value, line1: e.target.stL1.value, line2: e.target.stL2.value, body: e.target.stBody.value },
      newsletter: { custom: true, title: e.target.nlTitle.value, body: e.target.nlBody.value },
      lookbook: { ...s.lookbook, items }
    });
    ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Header.render(); ELV.Router.rerender();
  };
};

/* ---------- content management (policies + FAQ) ---------- */
ELV.Pages.adminContent = function ({ query }) {
  const tab = query.tab || 'faq';
  const s = ELV.DB.data.settings;
  if (tab === 'faq') {
    ELV.adminLayout('#/admin/content', ELV.t('a.content') + ' — FAQ',
      '<div class="admin-toolbar"><div class="filters-inline"><a class="btn btn--quiet btn--sm active" href="#/admin/content?tab=faq">FAQ</a><a class="btn btn--quiet btn--sm" href="#/admin/content?tab=policies">' + ELV.t('footer.legal') + '</a></div><button class="btn btn--primary btn--sm" id="f-add">' + ELV.icon('plus') + ' ' + ELV.t('a.create') + '</button></div>' +
      ELV.adminTable([{ label: 'Q' }, { label: 'A' }, { label: ELV.t('a.actions') }],
        s.faq.map((f, i) => '<tr><td><strong>' + ELV.esc(f.q) + '</strong></td><td style="max-width:380px">' + ELV.esc(f.a.slice(0, 140)) + '…</td><td class="actions"><button class="btn btn--quiet btn--sm" data-edit="' + i + '">' + ELV.t('a.edit') + '</button><button class="btn btn--danger btn--sm" data-del="' + i + '">' + ELV.t('a.delete') + '</button></td></tr>').join(''), ELV.t('a.none')));
    const fForm = (f, i) => ELV.modal.open({
      title: i != null ? ELV.t('a.edit') : ELV.t('a.create'),
      body: '<form id="f-form" novalidate>' + ELV.adminField('q', 'Question', 'text', f?.q || '', true) + ELV.adminField('a', 'Answer', 'textarea', f?.a || '', true, { rows: 4 }) + '<button class="btn btn--primary btn--full">' + ELV.t('a.save') + '</button></form>',
      onMount(root) {
        root.querySelector('#f-form').onsubmit = e => {
          e.preventDefault();
          const d = ELV.form({ q: [ELV.R.req], a: [ELV.R.req] }, e.target);
          if (!d) return;
          const faq = ELV.clone(s.faq);
          if (i != null) faq[i] = d; else faq.push(d);
          ELV.Settings.update({ faq });
          ELV.modal.close(); ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
        };
      }
    });
    document.getElementById('f-add').onclick = () => fForm(null, null);
    document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => fForm(s.faq[+b.dataset.edit], +b.dataset.edit));
    document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      const i = +b.dataset.del;
      if (await ELV.confirm(ELV.t('a.confirmDelete', { n: s.faq[i].q }))) { const faq = ELV.clone(s.faq); faq.splice(i, 1); ELV.Settings.update({ faq }); ELV.toast(ELV.t('a.deleted')); ELV.Router.rerender(); }
    });
    return;
  }
  /* policies */
  ELV.adminLayout('#/admin/content', ELV.t('a.content') + ' — ' + ELV.t('footer.legal'),
    '<div class="admin-toolbar"><div class="filters-inline"><a class="btn btn--quiet btn--sm" href="#/admin/content?tab=faq">FAQ</a><a class="btn btn--quiet btn--sm active" href="#/admin/content?tab=policies">' + ELV.t('footer.legal') + '</a></div></div>' +
    '<form id="pol-form" style="max-width:820px">' + Object.entries(s.policies).map(([k, p]) => {
      const titles = { shipping: 'pol.shipping', returns: 'pol.returns', privacy: 'pol.privacy', terms: 'pol.terms' };
      return '<div class="card mb-3"><h3>' + ELV.t(titles[k]) + '</h3>' + p.body.map((sec, i) => '<div class="field"><label>Section ' + (i + 1) + ' — heading</label><input name="' + k + '-h' + i + '" value="' + ELV.esc(sec[0]) + '"><label class="mt-2">Body</label><textarea name="' + k + '-b' + i + '" rows="3">' + ELV.esc(sec[1]) + '</textarea></div>').join('') + '</div>';
    }).join('') + '<button class="btn btn--primary">' + ELV.t('a.save') + '</button></form>');
  document.getElementById('pol-form').onsubmit = e => {
    e.preventDefault();
    const policies = ELV.clone(s.policies);
    for (const k of Object.keys(policies)) {
      policies[k].body = policies[k].body.map((sec, i) => [e.target[k + '-h' + i].value, e.target[k + '-b' + i].value]);
      policies[k].updated = ELV.nowISO();
    }
    ELV.Settings.update({ policies });
    ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Router.rerender();
  };
};

/* ---------- analytics ---------- */
ELV.Pages.adminAnalytics = function () {
  const series = ELV.Analytics.revenueByDay(30);
  const best = ELV.Analytics.bestSellers(8);
  const st = ELV.Analytics.summary();
  const statusDist = {};
  ELV.DB.data.orders.forEach(o => statusDist[o.status] = (statusDist[o.status] || 0) + 1);
  const maxBest = Math.max(...best.map(b => b.qty), 1);
  const subCsv = 'data:text/csv;charset=utf-8,' + encodeURIComponent('email,consent,createdAt\n' + ELV.DB.data.subscribers.map(x => x.email + ',' + x.consent + ',' + x.createdAt).join('\n'));
  ELV.adminLayout('#/admin/analytics', ELV.t('a.reports'),
    '<div class="stat-grid">' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('a.dash.revenue') + ' (30d)</div><div class="s-value num">' + ELV.money(round2(ELV.sum(series.map(x => x.value)))) + '</div></div>' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('a.dash.orders') + '</div><div class="s-value num">' + st.orders + '</div></div>' +
    '<div class="stat-card"><div class="s-label">AOV</div><div class="s-value num">' + ELV.money(st.orders ? round2(st.revenue / st.orders) : 0) + '</div></div>' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('a.dash.customers') + '</div><div class="s-value num">' + st.customers + '</div></div></div>' +
    '<div class="chart-card"><h3>' + ELV.t('a.dash.sales30') + '</h3>' + ELV.chartBars(series) + '</div>' +
    '<div class="grid-2"><div class="chart-card"><h3>' + ELV.t('a.dash.bestSellers') + '</h3>' + best.map(b => '<div class="bar-row"><div>' + ELV.esc(b.name) + '<div class="bar-track"><div class="bar-fill" style="width:' + (b.qty / maxBest * 100) + '%"></div></div></div><span class="num">' + b.qty + '</span></div>').join('') + '</div>' +
    '<div class="chart-card"><h3>' + ELV.t('a.status') + '</h3>' + Object.entries(statusDist).map(([k, v]) => '<div class="bar-row"><div>' + ELV.t('o.status.' + k) + '</div><span class="num">' + v + '</span></div>').join('') +
    '<h3 class="mt-4" style="font-size:1rem">' + ELV.t('a.subscribers') + '</h3><p class="form-note">' + st.subscribers + ' subscribers · ' + st.pendingReviews + ' reviews pending · ' + st.openMessages + ' messages open</p><a class="btn btn--quiet btn--sm" download="subscribers.csv" href="' + subCsv + '">' + ELV.icon('pkgs') + ' Export CSV</a></div></div>');
};

/* ---------- settings ---------- */
ELV.Pages.adminSettings = function () {
  const s = ELV.DB.data.settings;
  ELV.adminLayout('#/admin/settings', ELV.t('a.settings'),
    '<form id="set-form" style="max-width:820px">' +
    '<div class="card mb-3"><h3>' + ELV.t('a.store') + '</h3><div class="form-grid">' +
    ELV.adminField('storeName', 'Store name', 'text', s.storeName, true) +
    ELV.adminField('currency', ELV.t('a.currency'), 'select', s.currency, true, { options: [['USD', 'USD $'], ['EUR', 'EUR €'], ['GBP', 'GBP £'], ['AED', 'AED']] }) +
    ELV.adminField('taxRate', ELV.t('a.taxRate'), 'number', Math.round(s.taxRate * 10000) / 100, false, { step: '0.01' }) +
    ELV.adminField('lowStockThreshold', ELV.t('a.lowThreshold'), 'number', s.lowStockThreshold) + '</div></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.shippingTax') + '</h3><div class="form-grid">' +
    ELV.adminField('freeThreshold', ELV.t('a.freeThreshold'), 'number', s.shipping.freeThreshold) +
    ELV.adminField('stdPrice', 'Standard price', 'number', s.shipping.methods[0].price, false, { step: '0.01' }) +
    ELV.adminField('expPrice', 'Express price', 'number', s.shipping.methods[1].price, false, { step: '0.01' }) + '</div></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.paySettings') + '</h3>' +
    '<div class="test-mode-banner"><strong>' + ELV.t('pay.mode') + '</strong> — ' + ELV.t('pay.securedBy') + '</div>' +
    ELV.adminField('testMode', ELV.t('a.testMode'), 'checkbox', s.payment.testMode) +
    ELV.adminField('secret', ELV.t('a.genHmac'), 'text', s.payment.secret) +
    '<p class="form-note">Production: connect a licensed provider via the provider-independent PaymentService — see docs/security.md. The secret is stored in environment variables in production (PAYMENT_SIGNING_SECRET), never in source.</p></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.seo') + '</h3><div class="form-grid">' +
    ELV.adminField('seoPattern', 'Title pattern', 'text', s.seo.titlePattern) +
    ELV.adminField('seoDesc', 'Default description', 'text', s.seo.defaultDescription) + '</div></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('contact.title') + '</h3><div class="form-grid">' +
    ELV.adminField('ctEmail', ELV.t('auth.email'), 'text', s.contact.email) +
    ELV.adminField('ctPhone', ELV.t('co.phone'), 'text', s.contact.phone) +
    ELV.adminField('ctAddr', ELV.t('co.address'), 'text', s.contact.address) +
    ELV.adminField('ctHours', ELV.t('contact.hours'), 'text', s.contact.hours) + '</div></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('a.social') + '</h3><div class="form-grid">' +
    ELV.adminField('socIg', 'Instagram', 'text', s.social.instagram) +
    ELV.adminField('socFb', 'Facebook', 'text', s.social.facebook) +
    ELV.adminField('socPin', 'Pinterest', 'text', s.social.pinterest) + '</div></div>' +
    '<div class="form-actions"><button class="btn btn--primary">' + ELV.t('a.save') + '</button><button type="button" class="btn btn--danger" id="reset-demo">' + ELV.t('a.resetDemo') + '</button></div></form>');
  document.getElementById('set-form').onsubmit = e => {
    e.preventDefault();
    ELV.Settings.update({
      storeName: e.target.storeName.value, currency: e.target.currency.value,
      taxRate: (+e.target.taxRate.value || 0) / 100,
      lowStockThreshold: Math.max(0, +e.target.lowStockThreshold.value || 0),
      shipping: { ...s.shipping, freeThreshold: +e.target.freeThreshold.value || 0, methods: [ { ...s.shipping.methods[0], price: +e.target.stdPrice.value || 0 }, { ...s.shipping.methods[1], price: +e.target.expPrice.value || 0 } ] },
      payment: { ...s.payment, testMode: e.target.testMode.checked, secret: e.target.secret.value || s.payment.secret },
      seo: { titlePattern: e.target.seoPattern.value, defaultDescription: e.target.seoDesc.value },
      contact: { email: e.target.ctEmail.value, phone: e.target.ctPhone.value, address: e.target.ctAddr.value, hours: e.target.ctHours.value },
      social: { instagram: e.target.socIg.value, facebook: e.target.socFb.value, pinterest: e.target.socPin.value }
    });
    ELV.toast(ELV.t('a.saved'), 'ok'); ELV.Footer.render(); ELV.Header.render(); ELV.Router.rerender();
  };
  document.getElementById('reset-demo').onclick = async () => {
    if (!(await ELV.confirm(ELV.t('a.resetDemoWarn'), { yes: ELV.t('a.resetDemo') }))) return;
    ELV.DB.reset(); ELV.state.draftCoupon = null;
    ELV.toast(ELV.t('a.resetDone'), 'ok'); location.hash = '#/admin'; ELV.Router.rerender();
  };
};

/* ---------- diagnostics (embedded test suite runner) ---------- */
ELV.Pages.adminDiagnostics = function () {
  const results = ELV.runTests ? ELV.runTests() : { passed: 0, failed: 1, cases: [['Test runner', false, 'ELV.runTests not found']] };
  ELV.adminLayout('#/admin/diagnostics', ELV.t('a.diagnostics'),
    '<p class="form-note mb-3">' + ELV.t('a.diagNote') + '</p>' +
    '<div class="stat-grid" style="grid-template-columns:1fr 1fr 1fr">' +
    '<div class="stat-card"><div class="s-label">Passed</div><div class="s-value num" style="color:var(--success)">' + results.passed + '</div></div>' +
    '<div class="stat-card"><div class="s-label">Failed</div><div class="s-value num" style="color:' + (results.failed ? 'var(--danger)' : 'var(--gray)') + '">' + results.failed + '</div></div>' +
    '<div class="stat-card"><div class="s-label">Version</div><div class="s-value num">' + ELV.version + '</div></div></div>' +
    ELV.adminTable([{ label: 'Test' }, { label: 'Result' }, { label: 'Detail' }],
      results.cases.map(c => '<tr><td><strong>' + ELV.esc(c[0]) + '</strong></td><td><span class="status-pill ' + (c[1] ? 'paid' : 'cancelled') + '">' + (c[1] ? 'PASS' : 'FAIL') + '</span></td><td style="color:var(--gray)">' + ELV.esc(c[2] || '') + '</td></tr>').join(''), '—') +
    '<div class="form-actions mt-4"><button class="btn btn--primary" onclick="ELV.Router.rerender()">' + ELV.t('a.runTests') + '</button></div>');
};
