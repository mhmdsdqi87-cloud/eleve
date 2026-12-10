/* ================================================================
   ÉLÉVÉ — content pages: about, contact, faq, policies, 404
   ================================================================ */
ELV.Pages = ELV.Pages || {};

ELV.Pages.about = function () {
  const s = ELV.DB.data.settings;
  ELV.setMeta(ELV.t('nav.about') + ' — ÉLÉVÉ', ELV.t('about.p1').slice(0, 150), location.href);
  document.getElementById('view').innerHTML =
    '<section class="split-feature"><div class="media"><img src="assets/img/about-atelier.jpg" alt="ÉLÉVÉ atelier — ivory drapery and tailoring tools"></div>' +
    '<div class="copy"><div class="kicker">' + ELV.t('about.kicker') + '</div><h1 style="font-size:var(--fs-h1)">' + ELV.t('about.title') + '</h1>' +
    '<p>' + ELV.t('about.p1') + '</p><p>' + ELV.t('about.p2') + '</p><p>' + ELV.t('about.p3') + '</p></div></section>' +
    '<section class="section"><div class="container"><div class="section-head"><h2>' + ELV.t('about.values') + '</h2><div class="rule"></div></div>' +
    '<div class="grid-2" style="gap:var(--sp-3)">' + [ELV.t('about.v1'), ELV.t('about.v2'), ELV.t('about.v3'), ELV.t('about.v4')].map((v, i) => '<div class="card reveal" style="display:flex;gap:1rem;align-items:baseline"><span class="num" style="font-family:var(--font-display);font-size:1.8rem;color:var(--silver)">0' + (i + 1) + '</span><p style="margin:0;font-family:var(--font-display);font-size:1.2rem">' + v + '</p></div>').join('') + '</div>' +
    '<div class="flex mt-6" style="justify-content:center"><a class="btn btn--primary" href="#/collections">' + ELV.t('nav.collections') + '</a></div></div></section>';
  ELV.observeReveals();
};

ELV.Pages.contact = function () {
  const c = ELV.DB.data.settings.contact;
  ELV.setMeta(ELV.t('contact.title') + ' — ÉLÉVÉ', ELV.t('contact.body'), location.href);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('contact.title'), ELV.t('contact.body')) +
    '<div class="container section" style="padding-top:var(--sp-4)"><div class="grid-2">' +
    '<form id="ct-form" novalidate>' +
    '<div class="form-grid">' + ELV.field('name', ELV.t('contact.name'), 'text', '', true) + ELV.field('email', ELV.t('co.email'), 'email', '', true) + '</div>' +
    ELV.field('subject', ELV.t('contact.subject'), 'text', '', true, '') +
    '<div class="field"><label for="f-msg">' + ELV.t('contact.message') + '</label><textarea id="f-msg" name="message" rows="6" required></textarea><span class="err"></span></div>' +
    '<button class="btn btn--primary">' + ELV.t('contact.send') + '</button></form>' +
    '<div><div class="card"><h3>' + ELV.t('footer.help') + '</h3>' +
    '<p style="margin:.2rem 0;display:flex;gap:.7rem;align-items:center">' + ELV.icon('mail') + '<a href="mailto:' + ELV.esc(c.email) + '">' + ELV.esc(c.email) + '</a></p>' +
    '<p style="margin:.2rem 0;display:flex;gap:.7rem;align-items:center">' + ELV.icon('phone') + '<a href="tel:' + ELV.esc(c.phone.replace(/[^+\d]/g, '')) + '">' + ELV.esc(c.phone) + '</a></p>' +
    '<p style="margin:.2rem 0;display:flex;gap:.7rem;align-items:center">' + ELV.icon('pin') + ELV.esc(c.address) + '</p>' +
    '<p style="margin:.2rem 0;display:flex;gap:.7rem;align-items:center">' + ELV.icon('clock') + ELV.esc(c.hours) + '</p></div></div>' +
    '</div></div>';
  document.getElementById('ct-form').onsubmit = e => {
    e.preventDefault();
    const data = ELV.form({ name: [ELV.R.req], email: [ELV.R.req, ELV.R.email], subject: [ELV.R.req], message: [ELV.R.req, ELV.R.min6] }, e.target);
    if (!data) return;
    ELV.DB.tx(d => d.messages.push({ id: ELV.uid('msg'), name: data.name, email: data.email, subject: data.subject, body: data.message, createdAt: ELV.nowISO(), status: 'open' }));
    ELV.toast(ELV.t('contact.ok', { n: data.name, email: data.email }), 'ok', 4200);
    e.target.reset();
  };
};

ELV.Pages.faq = function () {
  ELV.setMeta('FAQ — ÉLÉVÉ', ELV.t('faq.title'), location.href);
  document.getElementById('view').innerHTML = ELV.pageHead(ELV.t('faq.title')) +
    '<div class="container section" style="padding-top:var(--sp-4);max-width:820px"><div class="acc">' +
    ELV.DB.data.settings.faq.map((f, i) => '<details' + (i === 0 ? ' open' : '') + '><summary>' + ELV.esc(f.q) + '</summary><div class="acc-body">' + ELV.esc(f.a) + '</div></details>').join('') +
    '</div><div class="flex mt-5" style="justify-content:center"><p style="color:var(--gray)">' + ELV.t('contact.body') + '</p></div><div class="flex" style="justify-content:center"><a class="btn btn--quiet" href="#/contact">' + ELV.t('nav.contact') + '</a></div></div>';
};

ELV.Pages.policy = function (key) {
  const s = ELV.DB.data.settings;
  const titles = { shipping: 'pol.shipping', returns: 'pol.returns', privacy: 'pol.privacy', terms: 'pol.terms' };
  const pol = s.policies[key];
  if (!pol) { ELV.renderNotFound(); return; }
  const title = ELV.t(titles[key]);
  ELV.setMeta(title + ' — ÉLÉVÉ', title, location.href);
  document.getElementById('view').innerHTML = ELV.pageHead(title, ELV.t('pol.updated') + ': ' + ELV.dateFmt(pol.updated)) +
    '<div class="container section prose" style="padding-top:var(--sp-4)">' +
    pol.body.map(([h, body]) => '<h2>' + ELV.esc(h) + '</h2><p>' + ELV.esc(body) + '</p>').join('') +
    '</div>';
};
ELV.Pages.shipping = () => ELV.Pages.policy('shipping');
ELV.Pages.returns = () => ELV.Pages.policy('returns');
ELV.Pages.privacy = () => ELV.Pages.policy('privacy');
ELV.Pages.terms = () => ELV.Pages.policy('terms');

ELV.renderNotFound = function () {
  ELV.setMeta('404 — ÉLÉVÉ', ELV.t('404.title'), null);
  document.getElementById('view').innerHTML = '<div class="container"><div class="empty-state" style="padding-block:var(--sp-7)"><div class="kicker">404</div><h1 style="font-size:var(--fs-h1);font-family:var(--font-display)">' + ELV.t('404.title') + '</h1><p>' + ELV.t('404.body') + '</p><a class="btn btn--primary mt-3" href="#/" style="display:inline-flex">' + ELV.t('404.cta') + '</a></div></div>';
};
