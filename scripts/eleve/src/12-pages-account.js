/* ================================================================
   ÉLÉVÉ — auth pages & customer account area
   ================================================================ */
ELV.Pages = ELV.Pages || {};
const nextHash = () => { const q = ELV.Router.parse().query; return q.next ? '#/' + String(q.next).replace(/^#?\/?/, '') : '#/account'; };

/* ---------- login ---------- */
ELV.Pages.login = function () {
  if (ELV.user()) { ELV.Router.go('#/account'); return; }
  ELV.setMeta(ELV.t('auth.login') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = '<div class="section"><div class="container" style="max-width:460px">' +
    '<div class="kicker" style="text-align:center">ÉLÉVÉ</div><h1 style="font-size:var(--fs-h1);text-align:center;margin-bottom:var(--sp-5)">' + ELV.t('auth.login') + '</h1>' +
    '<form id="login-form" novalidate>' +
    ELV.field('email', ELV.t('auth.email'), 'email', '', true) +
    '<div class="field"><label for="f-password">' + ELV.t('auth.password') + '</label><input id="f-password" name="password" type="password" required autocomplete="current-password"><span class="err"></span></div>' +
    '<div class="flex-between mb-3"><a class="text-btn" href="#/forgot">' + ELV.t('auth.forgot') + '</a><label class="checkbox-row"><input type="checkbox" name="showDemo"> ' + ELV.t('auth.demo').split('—')[0] + '</label></div>' +
    '<button class="btn btn--primary btn--full">' + ELV.t('auth.signIn') + '</button></form>' +
    '<p class="form-note mt-3" id="demo-creds" hidden>' + ELV.t('auth.demo') + '</p>' +
    '<div class="mt-5" style="text-align:center"><span class="form-note">' + ELV.t('auth.noAccount') + '</span> <a class="text-btn" href="#/register">' + ELV.t('auth.register') + '</a></div>' +
    '</div></div>';
  const form = document.getElementById('login-form');
  form.showDemo.onchange = e => document.getElementById('demo-creds').hidden = !e.target.checked;
  form.onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ email: [ELV.R.req, ELV.R.email], password: [ELV.R.req] }, form);
    if (!data) return;
    try {
      const u = ELV.Auth.login(data.email, data.password);
      ELV.toast(ELV.t('auth.welcome', { n: u.firstName }), 'ok');
      ELV.Header.render(); ELV.Footer.render();
      ELV.Router.go(nextHash());
    } catch (err) { ELV.toast(err.msg || err.message, 'err', 3600); }
  };
};

/* ---------- register ---------- */
ELV.Pages.register = function () {
  if (ELV.user()) { ELV.Router.go('#/account'); return; }
  ELV.setMeta(ELV.t('auth.register') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = '<div class="section"><div class="container" style="max-width:520px">' +
    '<div class="kicker" style="text-align:center">ÉLÉVÉ</div><h1 style="font-size:var(--fs-h1);text-align:center;margin-bottom:var(--sp-5)">' + ELV.t('auth.register') + '</h1>' +
    '<form id="reg-form" novalidate><div class="form-grid">' +
    ELV.field('firstName', ELV.t('auth.firstName'), 'text', '', true) +
    ELV.field('lastName', ELV.t('auth.lastName'), 'text', '', true) + '</div>' +
    ELV.field('email', ELV.t('auth.email'), 'email', '', true) +
    '<div class="field"><label for="f-password">' + ELV.t('auth.password') + '</label><input id="f-password" name="password" type="password" required autocomplete="new-password"><span class="err"></span><div class="hint">' + ELV.t('auth.passWeak') + '</div></div>' +
    '<div class="field"><label for="f-confirm">' + ELV.t('auth.confirm') + '</label><input id="f-confirm" name="confirm" type="password" required autocomplete="new-password"><span class="err"></span></div>' +
    '<label class="checkbox-row mb-3"><input type="checkbox" name="terms" required><span>' + ELV.t('auth.terms') + '</span></label>' +
    '<button class="btn btn--primary btn--full">' + ELV.t('auth.signUp') + '</button></form>' +
    '<div class="mt-5" style="text-align:center"><span class="form-note">' + ELV.t('auth.hasAccount') + '</span> <a class="text-btn" href="#/login">' + ELV.t('auth.login') + '</a></div></div></div>';
  const form = document.getElementById('reg-form');
  form.onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ firstName: [ELV.R.req], lastName: [ELV.R.req], email: [ELV.R.req, ELV.R.email], password: [ELV.R.req], confirm: [ELV.R.req], terms: [{ rule: 'req' }] }, form);
    if (!data) return;
    try {
      const u = ELV.Auth.register(data);
      ELV.toast(ELV.t('auth.created'), 'ok');
      ELV.Header.render(); ELV.Footer.render();
      ELV.Router.go(nextHash());
    } catch (err) { ELV.toast(err.msg || err.message, 'err', 4200); }
  };
};

/* ---------- forgot / reset ---------- */
ELV.Pages.forgot = function () {
  ELV.setMeta(ELV.t('auth.forgotTitle') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = '<div class="section"><div class="container" style="max-width:460px">' +
    '<h1 style="font-size:var(--fs-h1);text-align:center;margin-bottom:var(--sp-3)">' + ELV.t('auth.forgotTitle') + '</h1>' +
    '<p class="lead" style="text-align:center;margin-bottom:var(--sp-5)">' + ELV.t('auth.forgotBody') + '</p>' +
    '<form id="fg-form" novalidate>' + ELV.field('email', ELV.t('auth.email'), 'email', '', true) +
    '<button class="btn btn--primary btn--full">' + ELV.t('auth.sendCode') + '</button></form>' +
    '<div id="fg-result" class="mt-4"></div></div></div>';
  document.getElementById('fg-form').onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ email: [ELV.R.req, ELV.R.email] }, e.target);
    if (!data) return;
    try {
      const code = ELV.Auth.requestReset(data.email);
      document.getElementById('fg-result').innerHTML = '<div class="card"><h3>' + ELV.t('auth.codeSent') + '</h3><p style="font-size:2rem;font-family:var(--font-display);letter-spacing:.4em" class="num">' + ELV.esc(code) + '</p><a class="btn btn--primary btn--full" href="#/reset?e=' + encodeURIComponent(data.email) + '">' + ELV.t('auth.resetSubmit') + '</a></div>';
    } catch (err) { ELV.toast(err.msg || err.message, 'err'); }
  };
};
ELV.Pages.reset = function ({ query }) {
  ELV.setMeta(ELV.t('auth.forgotTitle') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = '<div class="section"><div class="container" style="max-width:460px">' +
    '<h1 style="font-size:var(--fs-h1);text-align:center;margin-bottom:var(--sp-5)">' + ELV.t('auth.forgotTitle') + '</h1>' +
    '<form id="rs-form" novalidate>' + ELV.field('email', ELV.t('auth.email'), 'email', query.e || '', true) +
    ELV.field('code', ELV.t('auth.code'), 'text', '', true) +
    '<div class="field"><label for="f-password">' + ELV.t('auth.newPassword') + '</label><input id="f-password" name="password" type="password" required autocomplete="new-password"><span class="err"></span></div>' +
    '<button class="btn btn--primary btn--full">' + ELV.t('auth.resetSubmit') + '</button></form></div></div>';
  document.getElementById('rs-form').onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ email: [ELV.R.req, ELV.R.email], code: [ELV.R.req], password: [ELV.R.req] }, e.target);
    if (!data) return;
    try {
      ELV.Auth.resetPassword(data.email, data.code, data.password);
      ELV.toast(ELV.t('auth.resetOk'), 'ok');
      ELV.Router.go('#/login');
    } catch (err) { ELV.toast(err.msg || err.message, 'err'); }
  };
};

/* ---------- account shell ---------- */
ELV.accountNav = active => {
  const u = ELV.user();
  const items = [['#/account', 'acc.dashboard', 'chart'], ['#/account/profile', 'acc.profile', 'user'], ['#/account/addresses', 'acc.addresses', 'pin'], ['#/account/orders', 'acc.orders', 'pkgs'], ['#/account/wishlist', 'acc.wishlist', 'heart'], ['#/account/security', 'acc.security', 'shield']];
  return '<aside class="account-nav"><div class="a-head"><div class="who">' + ELV.esc(u.firstName + ' ' + u.lastName) + '</div><div class="mail">' + ELV.esc(u.email) + '</div></div>' +
    items.map(([h, k, ic]) => '<a href="' + h + '"' + (active === k ? ' aria-current="page"' : '') + '>' + ELV.icon(ic) + ' ' + ELV.t(k) + '</a>').join('') +
    '<button onclick="ELV.Header.logout()">' + ELV.icon('out') + ' ' + ELV.t('nav.logout') + '</button></aside>';
};

/* ---------- dashboard ---------- */
ELV.Pages.accountHome = function () {
  const u = ELV.user();
  ELV.setMeta(ELV.t('acc.dashboard') + ' — ÉLÉVÉ', '', null);
  const orders = ELV.Orders.forUser(u.id);
  const spent = round2(ELV.sum(orders.filter(o => ELV.Analytics.PAID.includes(o.status)).map(o => o.total)));
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.hello') + ', ' + u.firstName) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.dashboard') +
    '<div><div class="stat-grid">' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('acc.statOrders') + '</div><div class="s-value num">' + orders.length + '</div></div>' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('acc.statSpent') + '</div><div class="s-value num">' + ELV.money(spent) + '</div></div>' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('acc.statWishlist') + '</div><div class="s-value num">' + ELV.Wishlist.list().length + '</div></div>' +
    '<div class="stat-card"><div class="s-label">' + ELV.t('acc.statPoints') + '</div><div class="s-value num">' + ELV.money(round2(spent * 0.02)) + '</div><div class="s-sub">2% House credit</div></div></div>' +
    '<div class="card"><h3>' + ELV.t('acc.recentOrders') + '</h3>' +
    (orders.length ? ELV.ordersTable(orders.slice(0, 4)) : '<p style="color:var(--gray)">' + ELV.t('acc.noOrders') + '</p>') +
    (orders.length > 4 ? '<a class="text-btn mt-3" href="#/account/orders">' + ELV.t('acc.viewAll') + '</a>' : '') + '</div>' +
    '<div class="grid-2 mt-3"><div class="card"><h3>' + ELV.t('acc.addresses') + '</h3><p style="color:var(--gray);font-size:.9rem">' + (u.addresses.length ? u.addresses.map(a => ELV.esc(a.label + ' — ' + a.city)).join(' · ') : ELV.t('acc.noAddresses')) + '</p><a class="text-btn" href="#/account/addresses">' + ELV.t('acc.viewAll') + '</a></div>' +
    '<div class="card"><h3>' + ELV.t('acc.wishlist') + '</h3><div style="display:flex;gap:var(--sp-2)">' + ELV.Wishlist.hydrated().slice(0, 4).map(p => '<a href="#/product/' + p.slug + '"><img src="' + p.images[0] + '" alt="' + ELV.esc(p.name) + '" style="width:64px;height:80px;object-fit:cover"></a>').join('') + (ELV.Wishlist.hydrated().length ? '' : '<span style="color:var(--gray)">' + ELV.t('acc.wishEmpty') + '</span>') + '</div><a class="text-btn mt-3" href="#/account/wishlist" style="display:inline-block">' + ELV.t('acc.viewAll') + '</a></div></div>' +
    '</div></div></div>';
};

ELV.ordersTable = orders => '<div class="table-wrap"><table class="data-table"><thead><tr><th>' + ELV.t('o.order') + '</th><th>' + ELV.t('a.date') + '</th><th>' + ELV.t('o.items') + '</th><th class="num-cell">' + ELV.t('a.total') + '</th><th>' + ELV.t('a.status') + '</th><th></th></tr></thead><tbody>' +
  orders.map(o => '<tr><td class="num">' + ELV.esc(o.number) + '</td><td>' + ELV.dateFmt(o.placedAt, 'short') + '</td><td>' + o.items.reduce((a, i) => a + i.qty, 0) + '</td><td class="num-cell num">' + ELV.money(o.total) + '</td><td><span class="status-pill ' + o.status + '">' + ELV.t('o.status.' + o.status) + '</span></td><td class="actions"><a class="text-btn" href="#/order/' + o.number + '">' + ELV.t('o.invoice') + '</a></td></tr>').join('') + '</tbody></table></div>';

/* ---------- profile ---------- */
ELV.Pages.accountProfile = function () {
  const u = ELV.user();
  ELV.setMeta(ELV.t('acc.profile') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.profile')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.profile') +
    '<div class="card" style="max-width:640px"><h3>' + ELV.t('acc.profile') + '</h3>' +
    '<form id="pf-form" novalidate><div class="form-grid">' +
    ELV.field('firstName', ELV.t('auth.firstName'), 'text', u.firstName, true) +
    ELV.field('lastName', ELV.t('auth.lastName'), 'text', u.lastName, true) + '</div>' +
    '<div class="field"><label>' + ELV.t('auth.email') + '</label><input value="' + ELV.esc(u.email) + '" disabled><div class="hint">Email changes require client care — <a href="#/contact" class="text-btn">contact</a></div></div>' +
    '<button class="btn btn--primary">' + ELV.t('a.save') + '</button></form>' +
    '<p class="form-note mt-3">' + ELV.t('acc.statPoints') + ' member since ' + ELV.dateFmt(u.createdAt, 'short') + '</p></div></div></div>';
  document.getElementById('pf-form').onsubmit = e => {
    e.preventDefault();
    const d = ELV.form({ firstName: [ELV.R.req], lastName: [ELV.R.req] }, e.target);
    if (!d) return;
    ELV.Account.updateProfile(u, d); ELV.toast(ELV.t('acc.updateOk'), 'ok'); ELV.Header.render();
  };
};

/* ---------- addresses ---------- */
ELV.Pages.accountAddresses = function () {
  const u = ELV.user();
  ELV.setMeta(ELV.t('acc.addresses') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.addresses')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.addresses') +
    '<div><div class="flex-between mb-3"><h2 style="font-size:var(--fs-h3)">' + ELV.t('acc.addresses') + '</h2><button class="btn btn--primary btn--sm" id="add-addr">' + ELV.icon('plus') + ' ' + ELV.t('acc.addAddress') + '</button></div>' +
    (u.addresses.length ? '<div class="grid-2">' + u.addresses.map(a => '<div class="card"><div class="flex-between"><h3 style="font-size:1.1rem">' + ELV.esc(a.label) + (a.isDefault ? ' <span class="badge">' + ELV.t('acc.defaultAddr') + '</span>' : '') + '</h3><div class="flex" style="gap:.4rem"><button class="icon-btn" data-edit="' + a.id + '" aria-label="Edit">' + ELV.icon('edit') + '</button><button class="icon-btn" data-del="' + a.id + '" aria-label="Delete">' + ELV.icon('trash') + '</button></div></div>' +
      '<p style="color:var(--gray);font-size:.9rem;margin:0">' + ELV.esc(a.name) + '<br>' + ELV.esc(a.address) + ', ' + ELV.esc(a.city) + ' ' + ELV.esc(a.zip) + ', ' + ELV.esc(a.country) + '<br>' + ELV.esc(a.phone) + (a.instructions ? '<br>“' + ELV.esc(a.instructions) + '”' : '') + '</p>' +
      (a.isDefault ? '' : '<button class="text-btn mt-3" data-def="' + a.id + '">' + ELV.t('acc.setDefauld') + '</button>') + '</div>').join('') + '</div>' : ELV.empty(ELV.t('acc.noAddresses'), '', null)) +
    '</div></div></div>';
  const addrForm = (a, onDone) => ELV.modal.open({
    title: a ? ELV.t('acc.editAddress') : ELV.t('acc.addAddress'),
    body: '<form id="addr-form" novalidate><div class="form-grid">' +
      ELV.field('label', 'Label', 'text', a?.label || 'Home', true) + ELV.field('name', ELV.t('co.name'), 'text', a?.name || u.firstName + ' ' + u.lastName, true) +
      ELV.field('phone', ELV.t('co.phone'), 'tel', a?.phone || '', true) + ELV.field('country', ELV.t('co.country'), 'text', a?.country || 'United States', true) +
      ELV.field('state', ELV.t('co.state'), 'text', a?.state || '', true) + ELV.field('city', ELV.t('co.city'), 'text', a?.city || '', true) +
      ELV.field('zip', ELV.t('co.zip'), 'text', a?.zip || '', true) + ELV.field('address', ELV.t('co.address'), 'text', a?.address || '', true) + '</div>' +
      ELV.field('instructions', ELV.t('co.instructions'), 'text', a?.instructions || '') +
      '<label class="checkbox-row mb-3"><input type="checkbox" name="isDefault" ' + (a?.isDefault ? 'checked' : '') + '> ' + ELV.t('acc.defaultAddr') + '</label>' +
      '<button class="btn btn--primary btn--full">' + ELV.t('a.save') + '</button></form>',
    onMount(root) {
      root.querySelector('#addr-form').onsubmit = e => {
        e.preventDefault();
        const d = ELV.form({ label: [ELV.R.req], name: [ELV.R.req], phone: [ELV.R.req, ELV.R.phone], country: [ELV.R.req], state: [ELV.R.req], city: [ELV.R.req], zip: [ELV.R.req], address: [ELV.R.req] }, e.target);
        if (!d) return;
        d.isDefault = e.target.isDefault.checked;
        if (a) ELV.Account.updateAddress(u, a.id, d); else ELV.Account.addAddress(u, d);
        ELV.modal.close(); ELV.toast(ELV.t('a.saved'), 'ok'); onDone();
      };
    }
  });
  document.getElementById('add-addr').onclick = () => addrForm(null, () => ELV.Pages.accountAddresses());
  document.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => addrForm(u.addresses.find(x => x.id === b.dataset.edit), () => ELV.Pages.accountAddresses()));
  document.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    const a = u.addresses.find(x => x.id === b.dataset.del);
    if (await ELV.confirm(ELV.esc(a.address))) { ELV.Account.deleteAddress(u, a.id); ELV.toast(ELV.t('a.deleted')); ELV.Pages.accountAddresses(); }
  });
  document.querySelectorAll('[data-def]').forEach(b => b.onclick = () => { ELV.Account.updateAddress(u, b.dataset.def, { isDefault: true }); ELV.toast(ELV.t('a.saved')); ELV.Pages.accountAddresses(); });
};

/* ---------- orders ---------- */
ELV.Pages.accountOrders = function () {
  const u = ELV.user();
  const orders = ELV.Orders.forUser(u.id);
  ELV.setMeta(ELV.t('acc.orders') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.orders')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.orders') +
    '<div>' + (orders.length ? ELV.ordersTable(orders) : ELV.empty(ELV.t('acc.noOrders'), '', '#/shop', ELV.t('cart.continue'))) + '</div></div></div>';
};

/* ---------- wishlist ---------- */
ELV.Pages.accountWishlist = function () {
  ELV.setMeta(ELV.t('acc.wishlist') + ' — ÉLÉVÉ', '', null);
  const items = ELV.Wishlist.hydrated();
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.wishlist')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.wishlist') +
    '<div>' + (items.length ? ELV.gridProducts(items) : ELV.empty(ELV.t('acc.wishEmpty'), ELV.t('acc.wishBody'), '#/shop', ELV.t('cart.continue'))) + '</div></div></div>';
  ELV.observeReveals();
};

/* ---------- security ---------- */
ELV.Pages.accountSecurity = function () {
  const u = ELV.user();
  ELV.setMeta(ELV.t('acc.security') + ' — ÉLÉVÉ', '', null);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('acc.security')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="account-layout">' + ELV.accountNav('acc.security') +
    '<div style="max-width:680px">' +
    '<div class="card mb-3"><h3>' + ELV.t('acc.changePass') + '</h3><form id="pw-form" novalidate>' +
    '<div class="field"><label for="f-current">' + ELV.t('acc.currentPass') + '</label><input id="f-current" name="current" type="password" required autocomplete="current-password"><span class="err"></span></div>' +
    '<div class="field"><label for="f-next">' + ELV.t('auth.newPassword') + '</label><input id="f-next" name="next" type="password" required autocomplete="new-password"><span class="err"></span><div class="hint">' + ELV.t('auth.passWeak') + '</div></div>' +
    '<button class="btn btn--primary">' + ELV.t('a.save') + '</button></form></div>' +
    '<div class="card mb-3"><h3>' + ELV.t('acc.sessions') + '</h3>' +
    '<p class="form-note mb-3">' + ELV.t('acc.sessionsNote') + '</p>' +
    u.sessions.map(s => '<div class="flex-between" style="padding:.7rem 0;border-bottom:var(--hairline)"><span>' + ELV.icon('lock') + ' ' + ELV.esc(s.device) + '</span><span class="form-note">' + ELV.dateFmt(s.createdAt) + ' · ' + ELV.t('acc.thisDevice') + '</span></div>').join('') + '</div>' +
    '<div class="card mb-3"><h3>' + ELV.t('acc.loginHistory') + '</h3>' +
    (u.loginHistory || []).map(h => '<div class="flex-between" style="padding:.5rem 0;border-bottom:var(--hairline)"><span style="font-size:.9rem;color:var(--gray)">' + ELV.dateFmt(h.at) + '</span><span class="status-pill" style="' + (h.ok ? 'border-color:var(--success);color:var(--success)' : 'border-color:var(--danger);color:var(--danger)') + '">' + (h.ok ? 'OK' : 'FAILED') + '</span></div>').join('') + '</div>' +
    '<p class="form-note">' + ELV.icon('info') + ' ' + ELV.t('u.soon') + '</p></div></div></div>';
  document.getElementById('pw-form').onsubmit = e => {
    e.preventDefault();
    const d = ELV.form({ current: [ELV.R.req], next: [ELV.R.req] }, e.target);
    if (!d) return;
    try { ELV.Auth.changePassword(u, d.current, d.next); ELV.toast(ELV.t('acc.passChanged'), 'ok'); e.target.reset(); }
    catch (err) { ELV.toast(err.msg || err.message, 'err'); }
  };
};
