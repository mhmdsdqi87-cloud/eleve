'use strict';
/* ================================================================
   ÉLÉVÉ — core: utils, security primitives, i18n, store, router
   ================================================================ */
const ELV = window.ELV = { version: '1.0.0', TEST_MODE: true };

/* ---------- utilities ---------- */
ELV.esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
ELV.slugify = s => String(s).toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/[\s_]+/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
ELV.uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
ELV.debounce = (fn, ms) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
ELV.clone = o => JSON.parse(JSON.stringify(o));
ELV.sum = arr => arr.reduce((a, b) => a + b, 0);
ELV.range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
ELV.nowISO = () => new Date().toISOString();
ELV.dateFmt = (iso, style = 'long') => {
  if (!iso) return '—';
  const loc = ELV.state.locale === 'fa' ? 'fa-IR' : 'en-GB';
  const d = new Date(iso);
  return d.toLocaleDateString(loc, style === 'long' ? { day: 'numeric', month: 'long', year: 'numeric' } : { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
    d.toLocaleTimeString(loc, { hour: '2-digit', minute: '2-digit' });
};

/* ---------- SHA-256 (pure JS, works on file:// where crypto.subtle is unavailable) ---------- */
ELV.sha256 = (function () {
  const K = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,
    0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,
    0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,
    0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,
    0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  const H0 = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19];
  const rr = (v, a) => (v >>> a) | (v << (32 - a));
  return function (input) {
    const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
    const l = bytes.length;
    const padded = new Uint8Array((((l + 8) >> 6) + 1) * 64);
    padded.set(bytes); padded[l] = 0x80;
    const dv = new DataView(padded.buffer);
    dv.setUint32(padded.length - 4, (l * 8) >>> 0);
    dv.setUint32(padded.length - 8, Math.floor((l * 8) / 4294967296));
    let h = H0.slice();
    const w = new Uint32Array(64);
    for (let off = 0; off < padded.length; off += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getUint32(off + i * 4);
      for (let i = 16; i < 64; i++) {
        const s0 = rr(w[i-15],7) ^ rr(w[i-15],18) ^ (w[i-15] >>> 3);
        const s1 = rr(w[i-2],17) ^ rr(w[i-2],19) ^ (w[i-2] >>> 10);
        w[i] = (w[i-16] + s0 + w[i-7] + s1) >>> 0;
      }
      let [a,b,c,d,e,f,g,hh] = h;
      for (let i = 0; i < 64; i++) {
        const S1 = rr(e,6) ^ rr(e,11) ^ rr(e,25), ch = (e & f) ^ (~e & g), t1 = (hh + S1 + ch + K[i] + w[i]) >>> 0;
        const S0 = rr(a,2) ^ rr(a,13) ^ rr(a,22), maj = (a & b) ^ (a & c) ^ (b & c), t2 = (S0 + maj) >>> 0;
        hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
      }
      h = [ (h[0]+a)>>>0, (h[1]+b)>>>0, (h[2]+c)>>>0, (h[3]+d)>>>0, (h[4]+e)>>>0, (h[5]+f)>>>0, (h[6]+g)>>>0, (h[7]+hh)>>>0 ];
    }
    return h.map(x => x.toString(16).padStart(8, '0')).join('');
  };
})();
/* key-stretched hash for credential storage (demo-grade; production uses bcrypt server-side) */
ELV.hashPassword = (password, salt) => {
  let acc = ELV.sha256(salt + '::' + password);
  for (let i = 0; i < 4000; i++) acc = ELV.sha256(acc + salt + String(i));
  return acc;
};
ELV.newSalt = () => { const a = new Uint8Array(16); (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.floor(Math.random() * 256)); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
ELV.token = (n = 24) => { const a = new Uint8Array(n); (window.crypto && crypto.getRandomValues) ? crypto.getRandomValues(a) : a.forEach((_, i) => a[i] = Math.floor(Math.random() * 256)); return Array.from(a, b => b.toString(16).padStart(2, '0')).join(''); };
/* HMAC-SHA256 over raw bytes (correct for all byte values; RFC 4231 verified in tests) */
ELV.hmac = (key, msg) => {
  const enc = new TextEncoder();
  let k = enc.encode(key);
  if (k.length > 64) k = enc.encode(ELV.sha256(k));
  const kp = new Uint8Array(64); kp.set(k);
  const iP = new Uint8Array(64), oP = new Uint8Array(64);
  for (let idx = 0; idx < 64; idx++) { iP[idx] = kp[idx] ^ 0x36; oP[idx] = kp[idx] ^ 0x5c; }
  const mB = enc.encode(msg);
  const inner = new Uint8Array(64 + mB.length); inner.set(iP); inner.set(mB, 64);
  const innerHex = ELV.sha256(inner);
  const innerBytes = new Uint8Array(32);
  for (let i = 0; i < 32; i++) innerBytes[i] = parseInt(innerHex.substr(i * 2, 2), 16);
  const outer = new Uint8Array(96); outer.set(oP); outer.set(innerBytes, 64);
  return ELV.sha256(outer);
};

/* ---------- i18n ---------- */
ELV.I18N = {
  en: {
    'nav.shop':'Shop','nav.men':'Men','nav.women':'Women','nav.new':'New Arrivals','nav.collections':'Collections','nav.best':'Best Sellers','nav.about':'About','nav.contact':'Contact','nav.account':'Account','nav.wishlist':'Wishlist','nav.bag':'Shopping Bag','nav.search':'Search','nav.menu':'Menu','nav.close':'Close','nav.admin':'Admin Panel','nav.logout':'Sign Out','nav.login':'Sign In','nav.register':'Register','nav.sound':'Ambient sound',
    'cin.ch1':'The Entrance','cin.ch2':'Philosophy','cin.ch3':'Curated','cin.ch4':'The Craft','cin.ch5':'Best Sellers','cin.ch6':'Editorial',
    'cin.silk.kicker':'The Atelier','cin.silk.title':'Cloth in motion','cin.silk.sub':'Silk answers light and air — watch the weave breathe.',
    'cin.explore':'EXPLORE','cin.view':'VIEW',
    'cin.soundOn':'Ambient sound on — mute any time from the header.','cin.soundOff':'Ambient sound muted.',
    'cin.soundStateOn':'Sound: On','cin.soundStateOff':'Sound: Off',
    'ann.close':'Dismiss announcement',
    'hero.kicker':'Autumn — Winter Collection','hero.title1':'The Art of','hero.title2':'Modern Dressing','hero.sub':'Contemporary silhouettes, honest materials and precise tailoring — designed for a wardrobe that outlives the season.','hero.cta1':'Explore Collection','hero.cta2':'Discover the Brand',
    'home.featured.kicker':'Featured Collections','home.featured.title':'Curated by the House','home.featured.cta':'Explore','home.featured.all':'View all collections',
    'home.new.kicker':'Just Landed','home.new.title':'New Arrivals','home.new.cta':'View all new arrivals',
    'home.hero.kicker':'Autumn–Winter 2026 · The Equestrian Edit','home.hero.title1':'The Art of','home.hero.title2':'Modern Dressing','home.hero.sub':'Tailored silhouettes, honest cloth and the quiet discipline of the riding ring — a wardrobe built to outlive the season.','home.hero.cta1':'EXPLORE THE COLLECTION','home.hero.cta2':'DISCOVER THE HOUSE','home.hero.s1':'Couture Tailoring','home.hero.s1s':'Hand-finished in atelier','home.hero.s2':'Noble Materials','home.hero.s2s':'Wool, silk, cashmere','home.hero.s3':'Est. 2026','home.hero.s3s':'Tehran · Milan','home.polo.kicker':'The Polo Heritage','home.polo.title':'Riders, Fields & Fine Cloth','home.polo.sub':'From the ceremonial lawn to the city street — the equestrian edit translates riding attire into modern tailoring: structured shoulders, polished boots and cloth that moves like a stallion at canter.','home.polo.cta':'DISCOVER THE EDIT','home.marquee':'ÉLÉVÉ · The Art of Modern Dressing · Maison de Couture · Est. 2026 · Tehran','home.hero.kicker':'Autumn–Winter 2026 · The Equestrian Edit','home.hero.title1':'The Art of','home.hero.title2':'Modern Dressing','home.hero.sub':'Tailored silhouettes, honest cloth and the quiet discipline of the riding ring — a wardrobe built to outlive the season.','home.hero.cta1':'EXPLORE THE COLLECTION','home.hero.cta2':'DISCOVER THE HOUSE','home.hero.s1':'Couture Tailoring','home.hero.s1s':'Hand-finished in atelier','home.hero.s2':'Noble Materials','home.hero.s2s':'Wool, silk, cashmere','home.hero.s3':'Est. 2026','home.hero.s3s':'Tehran · Milan','home.polo.kicker':'The Polo Heritage','home.polo.title':'Riders, Fields & Fine Cloth','home.polo.sub':'From the ceremonial lawn to the city street — the equestrian edit translates riding attire into modern tailoring: structured shoulders, polished boots and cloth that moves like a stallion at canter.','home.polo.cta':'DISCOVER THE EDIT','home.marquee':'ÉLÉVÉ · The Art of Modern Dressing · Maison de Couture · Est. 2026 · Tehran','home.statement.kicker':'Our Philosophy','home.statement.line1':'We believe elegance is','home.statement.line2':'restraint, not excess.','home.statement.body':'ÉLÉVÉ designs garments with disciplined silhouettes and enduring materials — pieces intended to be worn for a decade, not a season. Every seam is considered; nothing is decorative without purpose.',
    'home.best.kicker':'Most Coveted','home.best.title':'Best Sellers','home.best.cta':'View all best sellers',
    'home.lookbook.kicker':'Editorial','home.lookbook.title':'The Autumn Lookbook','home.lookbook.cta':'View the lookbook',
    'home.news.kicker':'Newsletter','home.news.title':'Join the House list','home.news.body':'Receive private previews, collection releases and editorial stories. No noise — only what matters.','home.news.placeholder':'Your email address','home.news.cta':'Subscribe','home.news.consent':'I agree to receive communications from ÉLÉVÉ and accept the Privacy Policy.','home.news.ok':'Welcome to the House list. A confirmation has been recorded.','home.news.dup':'This email is already subscribed.','home.news.invalid':'Please enter a valid email address.','home.news.consentReq':'Please accept the privacy consent to subscribe.',
    'footer.tagline':'The Art of Modern Dressing. Contemporary luxury fashion designed & developed by TEKA.','footer.shop':'Shop','footer.help':'Customer Care','footer.house':'The House','footer.legal':'Legal','footer.follow':'Follow','footer.news':'Newsletter','footer.rights':'© 2026 ÉLÉVÉ. All rights reserved.','footer.credit':'Designed & Developed by TEKA','footer.demo':'Demonstration build — payments run in test mode.',
    'pdp.addToCart':'Add to Bag','pdp.buyNow':'Buy Now','pdp.wishlistAdd':'Add to Wishlist','pdp.wishlistRemove':'Remove from Wishlist','pdp.selectSize':'Select a size','pdp.selectColor':'Colour','pdp.size':'Size','pdp.qty':'Quantity','pdp.sizeGuide':'Size Guide','pdp.stockIn':'In stock','pdp.stockLow':'Only {n} left','pdp.stockOut':'Out of stock','pdp.desc':'Description','pdp.material':'Material & Composition','pdp.care':'Care Instructions','pdp.shipping':'Shipping & Returns','pdp.related':'You May Also Like','pdp.recent':'Recently Viewed','pdp.added':'Added to your bag','pdp.addedWish':'Added to your wishlist','pdp.removedWish':'Removed from wishlist','pdp.needSize':'Please select a size first.','pdp.quickView':'Quick View','pdp.reviews':'Reviews','pdp.writeReview':'Write a Review','pdp.reviewTitle':'Review title','pdp.reviewBody':'Your review','pdp.reviewSubmitted':'Thank you — your review is awaiting moderation.','pdp.reviewLogin':'Please sign in to write a review.','pdp.noReviews':'No reviews yet — be the first to review this piece.','pdp.sku':'SKU','pdp.unavailable':'This variant is unavailable','pdp.sale':'Sale','pdp.new':'New','pdp.save':'Save {n}',
    'cart.title':'Shopping Bag','cart.empty':'Your bag is empty','cart.emptyBody':'Discover the collection and begin composing your wardrobe.','cart.continue':'Continue Shopping','cart.subtotal':'Subtotal','cart.discount':'Discount','cart.shipping':'Shipping','cart.tax':'Tax','cart.total':'Total','cart.checkout':'Proceed to Checkout','cart.coupon':'Coupon code','cart.couponApply':'Apply','cart.couponRemove':'Remove','cart.couponOk':'Coupon {c} applied.','cart.couponInvalid':'This coupon is not valid.','cart.couponExpired':'This coupon has expired.','cart.couponMin':'Order must reach {m} to use this coupon.','cart.couponLimit':'This coupon has reached its usage limit.','cart.itemRemoved':'Item removed','cart.stockIssue':'Not enough stock — only {n} available.','cart.qtyMax':'Maximum quantity reached for this item.','cart.free':'Complimentary','cart.freeShipHint':'Complimentary shipping on orders over {m}','cart.titleDrawer':'Your Bag ({n})',
    'co.title':'Checkout','co.s1':'Information','co.s2':'Shipping','co.s3':'Review','co.s4':'Payment','co.info':'Customer Information','co.shipping':'Shipping Address','co.method':'Shipping Method','co.review':'Review Your Order','co.payment':'Payment','co.name':'Full name','co.email':'Email','co.phone':'Phone','co.country':'Country','co.state':'State / Province','co.city':'City','co.zip':'Postal code','co.address':'Street address','co.address2':'Apartment, suite (optional)','co.instructions':'Delivery instructions (optional)','co.chooseMethod':'Choose a shipping method','co.sameAs':'Save this address to my account','co.next':'Continue','co.back':'Back','co.placeOrder':'Confirm & Pay','co.orderNote':'By confirming you accept the Terms & Conditions and Privacy Policy.','co.summary':'Order Summary','co.emptyCart':'Your bag is empty — add pieces before checking out.','co.needAccount':'You can check out as a guest, or sign in to track orders.','co.savedTo':'Saved to',
    'pay.title':'ÉLÉVÉ Secure Payment','pay.mode':'TEST MODE — no real charge will be made','pay.card':'Card number','pay.holder':'Cardholder name','pay.exp':'Expiry (MM/YY)','pay.cvc':'CVC','pay.hint':'Demonstration gateway. Use 4242 4242 4242 4242 — success · 4000 0000 0000 9995 — declined.','pay.processing':'Processing payment…','pay.success':'Payment successful','pay.declined':'Payment declined by issuer','pay.cancelled':'Payment cancelled by user','pay.pay':'Pay {m}','pay.cancel':'Cancel payment','pay.retry':'Retry payment','pay.failed':'Payment failed','pay.securedBy':'Demonstrating the gateway handshake: server-side intent → callback signature verification → idempotent capture.',
    'conf.title':'Thank you — your order is confirmed','conf.number':'Order number','conf.body':'A confirmation has been recorded for {email}. You can follow your order at any time.','conf.cta':'Track Order','conf.continue':'Continue Shopping',
    'track.title':'Order Tracking','track.body':'Enter your order number and the email used at checkout.','track.number':'Order number','track.submit':'Track order','track.notFound':'No order matches these details.','track.history':'Order History','track.status':'Status',
    'o.status.pending':'Pending','o.status.awaiting_payment':'Awaiting Payment','o.status.paid':'Paid','o.status.processing':'Processing','o.status.shipped':'Shipped','o.status.delivered':'Delivered','o.status.cancelled':'Cancelled','o.status.refunded':'Refunded',
    'o.order':'Order','o.items':'Items','o.placed':'Placed','o.tracking':'Tracking number','o.carrier':'Carrier','o.cancel':'Cancel order','o.cancelOk':'Order {n} has been cancelled.','o.cancelRules':'Orders can be cancelled before they are marked as shipped.','o.payNow':'Complete payment','o.invoice':'View details',
    'auth.login':'Sign In','auth.register':'Create Account','auth.email':'Email','auth.password':'Password','auth.confirm':'Confirm password','auth.firstName':'First name','auth.lastName':'Last name','auth.forgot':'Forgot your password?','auth.noAccount':'New to ÉLÉVÉ?','auth.hasAccount':'Already registered?','auth.signIn':'Sign In','auth.signUp':'Create Account','auth.welcome':'Welcome back, {n}','auth.created':'Your account has been created. Welcome to ÉLÉVÉ.','auth.invalid':'Incorrect email or password.','auth.locked':'Too many attempts. Try again in {s}s.','auth.demo':'Demo credentials — admin@eleve.demo / Admin!234 · customer@eleve.demo / Customer!234','auth.forgotTitle':'Reset Password','auth.forgotBody':'Enter your account email. For this demonstration, the reset code is displayed below instead of being emailed.','auth.sendCode':'Get reset code','auth.codeSent':'Reset code generated. It expires in 15 minutes.','auth.code':'Reset code','auth.newPassword':'New password','auth.resetSubmit':'Set new password','auth.resetOk':'Password updated. You can now sign in.','auth.emailNotFound':'No account uses this email.','auth.badCode':'This code is invalid or has expired.','auth.loggedOut':'You have been signed out.','auth.terms':'I accept the Terms & Conditions and Privacy Policy.','auth.passWeak':'Password must be 8+ characters with upper, lower and a number.','auth.passMismatch':'Passwords do not match.','auth.emailInUse':'An account with this email already exists.',
    'acc.dashboard':'Dashboard','acc.profile':'Personal Information','acc.addresses':'Addresses','acc.orders':'Orders','acc.wishlist':'Wishlist','acc.security':'Security','acc.hello':'Welcome back','acc.statOrders':'Orders','acc.statSpent':'Lifetime spend','acc.statWishlist':'Wishlist','acc.statPoints':'House credit','acc.recentOrders':'Recent Orders','acc.viewAll':'View all','acc.addAddress':'Add Address','acc.editAddress':'Edit Address','acc.defaultAddr':'Default','acc.setDefauld':'Set as default','acc.noAddresses':'No saved addresses yet.','acc.noOrders':'No orders yet — your history will appear here.','acc.changePass':'Change Password','acc.currentPass':'Current password','acc.passChanged':'Password updated successfully.','acc.passWrong':'Current password is incorrect.','acc.sessions':'Active Sessions','acc.thisDevice':'This device','acc.signOutOthers':'Sign out other sessions','acc.sessionsNote':'Sessions recorded for this demonstration environment.','acc.loginHistory':'Recent Sign-in Activity','acc.deleteAccount':'Close Account','acc.updateOk':'Details updated.','acc.moveCart':'Move to bag','acc.wishEmpty':'Your wishlist is empty.','acc.wishBody':'Tap the heart on any piece to keep it here.','acc.details':'Order Details','acc.snapshotNote':'Prices below are the historical snapshot captured at purchase time.',
    'shop.title.all':'All Pieces','shop.title.men':"Men's Collection",'shop.title.women':"Women's Collection",'shop.title.new':'New Arrivals','shop.title.best':'Best Sellers','shop.title.collection':'Collection','shop.title.search':'Search','shop.filters':'Filters','shop.clear':'Clear all','shop.category':'Category','shop.price':'Price range','shop.size':'Size','shop.color':'Colour','shop.avail':'Availability','shop.inStock':'In stock only','shop.collection':'Collection','shop.sort':'Sort by','shop.sort.featured':'Featured','shop.sort.newest':'Newest','shop.sort.price_asc':'Price ↑','shop.sort.price_desc':'Price ↓','shop.sort.popular':'Popularity','shop.results':'{n} pieces','shop.noResults':'No pieces match your selection.','shop.noResultsBody':'Adjust the filters or explore the full collection.','shop.searchHint':'Search pieces, categories and SKUs…','shop.suggestions':'Suggestions','shop.viewProduct':'View piece',
    'col.title':'Collections','col.body':'Seasonal edits composed by the House — explore the stories behind the pieces.','col.pieces':'{n} pieces','col.explore':'Explore collection',
    'about.kicker':'The House','about.title':'Elegance, reduced to its essence','about.p1':'ÉLÉVÉ was founded on a single conviction: that a wardrobe should be composed, not accumulated. We design a small number of pieces each season, cut from honest materials — double-faced wool, mulberry silk, long-staple cotton — and finished with the patience of atelier craft.','about.p2':'Our palette is deliberately restrained: white, ivory, silver, charcoal. Colour arrives through texture and drape rather than print. The result is clothing designed to sit quietly beside whoever wears it, season after season.','about.p3':'Every ÉLÉVÉ garment is produced in limited runs with traceable sourcing and full-price ethics — we do not run artificial discounts, and we do not chase trends. What remains after the noise is what we make.','about.values':'House principles','about.v1':'Restraint — fewer, better pieces','about.v2':'Honesty — traceable materials, transparent pricing','about.v3':'Craft — precise tailoring, finished by hand','about.v4':'Time — design that outlives seasons',
    'contact.title':'Contact','contact.body':'Client care is available Monday to Friday, 9:00–18:00 (GMT). We reply to every message within one business day.','contact.name':'Name','contact.subject':'Subject','contact.message':'Message','contact.send':'Send Message','contact.ok':'Thank you, {n}. Your message has been received — we will reply to {email}.','contact.email':'clientcare@eleve.demo','contact.phone':'+1 (212) 555-0184','contact.addr':'12 Crosby Street, SoHo, New York, NY 10012','contact.hours':'Mon–Fri 9:00–18:00 GMT',
    'faq.title':'Frequently Asked Questions',
    'sg.title':'Size Guide','sg.body':'All measurements are body measurements in centimetres. If you fall between two sizes, we recommend the larger.','sg.top':'Ready-to-Wear — Tops & Outerwear','sg.bottom':'Trousers & Skirts','sg.chest':'Chest','sg.waist':'Waist','sg.hips':'Hips','sg.shoulder':'Shoulder','sg.length':'Length','sg.size':'Size',
    'pol.shipping':'Shipping Policy','pol.returns':'Returns & Refunds','pol.privacy':'Privacy Policy','pol.terms':'Terms & Conditions','pol.updated':'Last updated',
    '404.title':'Page Not Found','404.body':'The page you are looking for has moved or never existed.','404.cta':'Return Home',
    'a.dash':'Dashboard','a.catalog':'Catalog','a.products':'Products','a.categories':'Categories','a.inventory':'Inventory','a.variants':'Variants','a.sales':'Sales','a.orders':'Orders','a.customers':'Customers','a.marketing':'Marketing','a.coupons':'Coupons','a.payments':'Payments','a.reviews':'Reviews','a.content':'Content','a.homepage':'Homepage','a.reports':'Analytics','a.settings':'Settings','a.system':'System','a.diagnostics':'Diagnostics','a.viewStore':'View storefront','a.signOut':'Sign out',
    'a.dash.revenue':'Revenue','a.dash.orders':'Orders','a.dash.customers':'Customers','a.dash.products':'Products','a.dash.pending':'Pending orders','a.dash.lowStock':'Low-stock alerts','a.dash.recent':'Recent Orders','a.dash.bestSellers':'Best-selling products','a.dash.sales30':'Revenue — last 30 days','a.dash.lowStockNone':'All inventory levels are healthy.',
    'a.save':'Save','a.cancel':'Cancel','a.edit':'Edit','a.delete':'Delete','a.create':'Create','a.actions':'Actions','a.confirmDelete':'Delete “{n}”? This cannot be undone.','a.deleted':'Deleted.','a.saved':'Saved.','a.search':'Search…','a.filter':'Filter','a.all':'All','a.none':'No records found.','a.prev':'Previous','a.next':'Next','a.stock':'Stock','a.status':'Status','a.price':'Price','a.qty':'Qty','a.total':'Total','a.date':'Date','a.customer':'Customer','a.order':'Order','a.product':'Product','a.sku':'SKU','a.published':'Published','a.draft':'Draft','a.featured':'Featured','a.newFlag':'New','a.bestFlag':'Best seller','a.images':'Images (one URL per line)','a.uploadNote':'Image paths resolve under assets/img/. Paste external URLs or pick a stock image below.','a.pickStock':'Use a house stock image','a.variantsFor':'Variants of {n}','a.variant':'Variant','a.addVariant':'Add variant combination','a.genVariants':'Generate size × colour grid','a.restore':'Restore','a.lowThreshold':'Low-stock threshold','a.applyStock':'Apply','a.messages':'Customer Messages','a.subscribers':'Newsletter Subscribers','a.banners':'Banners','a.announcement':'Announcement Bar','a.hero':'Hero Section','a.brandStatement':'Brand Statement','a.lookbook':'Lookbook','a.store':'Store','a.shippingTax':'Shipping & Tax','a.paySettings':'Payment','a.seo':'SEO Defaults','a.social':'Social Links','a.currency':'Currency','a.taxRate':'Tax rate (%)','a.freeThreshold':'Free shipping threshold (0 disables)','a.testMode':'Test mode payment gateway','a.genHmac':'Payment signing secret (demo)','a.resetDemo':'Reset demonstration data','a.resetDemoWarn':'This wipes all local changes and restores the seeded boutique. Continue?','a.resetDone':'Demonstration data restored.','a.runTests':'Run test suite','a.testsPassed':'{p} passed, {f} failed','a.diagNote':'Runs the embedded engineering test suite covering pricing, coupons, inventory, orders, auth and i18n integrity.',
    'g.required':'This field is required.','g.email':'Enter a valid email address.','g.min':'Use at least {n} characters.','g.max':'Use at most {n} characters.','g.phone':'Enter a valid phone number.','g.number':'Enter a valid number.','g.select':'Please choose an option.','g.match':'Values do not match.',
    'u.soon':'This section is part of the production roadmap — see the documentation.',
    'misc.loading':'Loading…','misc.qty':'Qty','misc.remove':'Remove','misc.optional':'optional','misc.of':'of'
  },
  fa: {
    'nav.shop':'فروشگاه','nav.men':'مردانه','nav.women':'زنانه','nav.new':'تازه‌ها','nav.collections':'کالکشن‌ها','nav.best':'پرفروش‌ها','nav.about':'درباره','nav.contact':'تماس','nav.account':'حساب','nav.wishlist':'علاقه‌مندی‌ها','nav.bag':'سبد خرید','nav.search':'جستجو','nav.menu':'منو','nav.close':'بستن','nav.admin':'پنل مدیریت','nav.logout':'خروج','nav.login':'ورود','nav.register':'ثبت‌نام','nav.sound':'صدای محیطی',
    'cin.ch1':'ورود','cin.ch2':'فلسفه','cin.ch3':'منتخب','cin.ch4':'صنعتگری','cin.ch5':'برگزیده','cin.ch6':'ادیتوریال',
    'cin.silk.kicker':'آتلیه','cin.silk.title':'پارچه در حرکت','cin.silk.sub':'ابریشم به نور و هوا پاسخ می‌دهد — تار و پود را در تنفس تماشا کنید.',
    'cin.explore':'کاوش','cin.view':'دیدن',
    'cin.soundOn':'صدای محیطی فعال شد — هر زمان از هدر قابل قطع است.','cin.soundOff':'صدای محیطی قطع شد.',
    'cin.soundStateOn':'صدا: روشن','cin.soundStateOff':'صدا: خاموش',
    'ann.close':'بستن اعلان',
    'hero.kicker':'کالکشن پاییز — زمستان','hero.title1':'هنر','hero.title2':'پوشیدنِ مدرن','hero.sub':'سیلوئت‌های معاصر، متریال صادقانه و دوختِ دقیق — طراحی‌شده برای گاردروبی که از فصل فراتر می‌رود.','hero.cta1':'مشاهده کالکشن','hero.cta2':'آشنایی با برند',
    'home.featured.kicker':'کالکشن‌های منتخب','home.featured.title':'انتخاب خانه','home.featured.cta':'مشاهده','home.featured.all':'همه کالکشن‌ها',
    'home.new.kicker':'تازه رسیده','home.new.title':'تازه‌ترین‌ها','home.new.cta':'مشاهده همه تازه‌ها',
    'home.hero.kicker':'پاییز–زمستان ۱۴۰۵ · کپسول سوارکاری','home.hero.title1':'هنرِ','home.hero.title2':'پوشیدنِ مدرن','home.hero.sub':'سیلوئت‌های خیاطی‌شده، پارچه‌های صادق و انضباطِ آرام میدانِ سوارکاری — گاردروبی که فصل‌ها را درمی‌نوردد.','home.hero.cta1':'کاوش کالکشن','home.hero.cta2':'درباره خانه','home.hero.s1':'خیاطی کوتور','home.hero.s1s':'اتم در آتلیه','home.hero.s2':'متریال نجیب','home.hero.s2s':'پشم، ابریشم، کشمیر','home.hero.s3':'از ۱۴۰۵','home.hero.s3s':'تهران · میلان','home.polo.kicker':'میراث پولو','home.polo.title':'سواران، میدان‌ها و پارچه‌های نجیب','home.polo.sub':'از چمن آیینی تا خیابانِ شهر — کپسول سوارکاری، انضباطِ پوشِ سواری را به خیاطیِ مدرن ترجمه می‌کند: شانه‌های ساختارمند، بوت‌های براق و پارچه‌ای که چون اسب در ترو می‌لغزد.','home.polo.cta':'کاوش کپسول','home.marquee':'ÉLÉVÉ · هنرِ پوشیدنِ مدرن · خانه کوتور · از ۱۴۰۵ · تهران','home.hero.kicker':'پاییز–زمستان ۱۴۰۵ · کپسول سوارکاری','home.hero.title1':'هنرِ','home.hero.title2':'پوشیدنِ مدرن','home.hero.sub':'سیلوئت‌های خیاطی‌شده، پارچه‌های صادق و انضباطِ آرام میدانِ سوارکاری — گاردروبی که فصل‌ها را درمی‌نوردد.','home.hero.cta1':'کاوش کالکشن','home.hero.cta2':'درباره خانه','home.hero.s1':'خیاطی کوتور','home.hero.s1s':'اتم در آتلیه','home.hero.s2':'متریال نجیب','home.hero.s2s':'پشم، ابریشم، کشمیر','home.hero.s3':'از ۱۴۰۵','home.hero.s3s':'تهران · میلان','home.polo.kicker':'میراث پولو','home.polo.title':'سواران، میدان‌ها و پارچه‌های نجیب','home.polo.sub':'از چمن آیینی تا خیابانِ شهر — کپسول سوارکاری، انضباطِ پوشِ سواری را به خیاطیِ مدرن ترجمه می‌کند: شانه‌های ساختارمند، بوت‌های براق و پارچه‌ای که چون اسب در ترو می‌لغزد.','home.polo.cta':'کاوش کپسول','home.marquee':'ÉLÉVÉ · هنرِ پوشیدنِ مدرن · خانه کوتور · از ۱۴۰۵ · تهران','home.statement.kicker':'فلسفه ما','home.statement.line1':'معتقدیم زیبایی در','home.statement.line2':'دست‌داشتن است، نه زیاده‌روی.','home.statement.body':'الوه با سیلوئت‌های منظم و متریال ماندگار طراحی می‌کند — قطعاتی برای یک دهه، نه یک فصل. هر درز اندیشیده شده و هیچ جزئی بدون هدف تزئینی نیست.',
    'home.best.kicker':'محبوب‌ترین‌ها','home.best.title':'پرفروش‌ها','home.best.cta':'مشاهده همه پرفروش‌ها',
    'home.lookbook.kicker':'ادیتوریال','home.lookbook.title':'لوک‌بوک پاییز','home.lookbook.cta':'مشاهده لوک‌بوک',
    'home.news.kicker':'خبرنامه','home.news.title':'به فهرست خانه بپیوندید','home.news.body':'پیش‌نمایش‌های خصوصی، عرضه کالکشن‌ها و روایت‌های ادیتوریال — بدون سروصدا.','home.news.placeholder':'ایمیل شما','home.news.cta':'عضویت','home.news.consent':'با دریافت ارتباطات از الوه و سیاست حفظ حریم خصوصی موافقم.','home.news.ok':'به فهرست خانه خوش آمدید. تأیید شما ثبت شد.','home.news.dup':'این ایمیل قبلاً عضو شده است.','home.news.invalid':'ایمیل معتبر وارد کنید.','home.news.consentReq':'برای عضویت، موافقت حفظ حریم خصوصی لازم است.',
    'footer.tagline':'هنر پوشیدنِ مدرن. مد لوکس معاصر — طراحی و توسعه توسط TEKA.','footer.shop':'فروشگاه','footer.help':'پشتیبانی مشتریان','footer.house':'خانه','footer.legal':'حقوقی','footer.follow':'همراه شوید','footer.news':'خبرنامه','footer.rights':'© ۲۰۲۶ الوه. تمام حقوق محفوظ است.','footer.credit':'طراحی و توسعه: TEKA','footer.demo':'نسخه نمایشی — پرداخت در حالت آزمایشی است.',
    'pdp.addToCart':'افزودن به سبد','pdp.buyNow':'خرید فوری','pdp.wishlistAdd':'افزودن به علاقه‌مندی','pdp.wishlistRemove':'حذف از علاقه‌مندی','pdp.selectSize':'انتخاب سایز','pdp.selectColor':'رنگ','pdp.size':'سایز','pdp.qty':'تعداد','pdp.sizeGuide':'راهنمای سایز','pdp.stockIn':'موجود','pdp.stockLow':'تنها {n} عدد باقی مانده','pdp.stockOut':'ناموجود','pdp.desc':'توضیحات','pdp.material':'جنس و ترکیب','pdp.care':'دستور نگهداری','pdp.shipping':'ارسال و مرجوعی','pdp.related':'پیشنهاد ما','pdp.recent':'بازدیدهای اخیر','pdp.added':'به سبد شما افزوده شد','pdp.addedWish':'به علاقه‌مندی‌ها افزوده شد','pdp.removedWish':'از علاقه‌مندی‌ها حذف شد','pdp.needSize':'ابتدا سایز را انتخاب کنید.','pdp.quickView':'مشاهده سریع','pdp.reviews':'نظرات','pdp.writeReview':'ثبت نظر','pdp.reviewTitle':'عنوان نظر','pdp.reviewBody':'متن نظر شما','pdp.reviewSubmitted':'سپاس — نظر شما در انتظار تأیید است.','pdp.reviewLogin':'برای ثبت نظر وارد شوید.','pdp.noReviews':'هنوز نظری ثبت نشده — نخستین نفر باشید.','pdp.sku':'کد محصول','pdp.unavailable':'این ترکیب موجود نیست','pdp.sale':'حراج','pdp.new':'جدید','pdp.save':'{n} تخفیف',
    'cart.title':'سبد خرید','cart.empty':'سبد شما خالی است','cart.emptyBody':'کالکشن را ببینید و گاردروب خود را بسازید.','cart.continue':'ادامه خرید','cart.subtotal':'جمع سبد','cart.discount':'تخفیف','cart.shipping':'ارسال','cart.tax':'مالیات','cart.total':'مبلغ نهایی','cart.checkout':'تسویه حساب','cart.coupon':'کد تخفیف','cart.couponApply':'اعمال','cart.couponRemove':'حذف','cart.couponOk':'کد {c} اعمال شد.','cart.couponInvalid':'این کد معتبر نیست.','cart.couponExpired':'این کد منقضی شده است.','cart.couponMin':'برای این کد، سفارش باید به {m} برسد.','cart.couponLimit':'سهمیه این کد تکمیل شده است.','cart.itemRemoved':'حذف شد','cart.stockIssue':'موجودی کافی نیست — تنها {n} عدد موجود است.','cart.qtyMax':'حداکثر تعداد برای این کالا.','cart.free':'رایگان','cart.freeShipHint':'ارسال رایگان برای سفارش‌های بالای {m}','cart.titleDrawer':'سبد شما ({n})',
    'co.title':'تسویه حساب','co.s1':'اطلاعات','co.s2':'ارسال','co.s3':'بازبینی','co.s4':'پرداخت','co.info':'اطلاعات مشتری','co.shipping':'نشانی ارسال','co.method':'روش ارسال','co.review':'بازبینی سفارش','co.payment':'پرداخت','co.name':'نام کامل','co.email':'ایمیل','co.phone':'تلفن','co.country':'کشور','co.state':'استان / ایالت','co.city':'شهر','co.zip':'کد پستی','co.address':'نشانی','co.address2':'واحد، طبقه (اختیاری)','co.instructions':'توضیحات ارسال (اختیاری)','co.chooseMethod':'روش ارسال را انتخاب کنید','co.sameAs':'این نشانی در حساب من ذخیره شود','co.next':'ادامه','co.back':'بازگشت','co.placeOrder':'تأیید و پرداخت','co.orderNote':'با تأیید، شرایط استفاده و سیاست حفظ حریم خصوصی را می‌پذیرید.','co.summary':'خلاصه سفارش','co.emptyCart':'سبد شما خالی است — پیش از تسویه، کالایی افزوده کنید.','co.needAccount':'مهمان خرید کنید یا برای پیگیری سفارش‌ها وارد شوید.','co.savedTo':'ذخیره در',
    'pay.title':'پرداخت امن الوه','pay.mode':'حالت آزمایشی — پرداخت واقعی انجام نمی‌شود','pay.card':'شماره کارت','pay.holder':'نام دارنده کارت','pay.exp':'انقضا (MM/YY)','pay.cvc':'CVC','pay.hint':'درگاه نمایشی. 4242 4242 4242 4242 — موفق · 4000 0000 0000 9995 — رد شده.','pay.processing':'در حال پردازش پرداخت…','pay.success':'پرداخت موفق','pay.declined':'پرداخت توسط صادرکننده رد شد','pay.cancelled':'پرداخت توسط کاربر لغو شد','pay.pay':'پرداخت {m}','pay.cancel':'لغو پرداخت','pay.retry':'تلاش مجدد','pay.failed':'پرداخت ناموفق','pay.securedBy':'شبیه‌سازی گردش واقعی: ایجاد نیّت سمت سرور → تأیید امضای callback → تسویه یکتا.',
    'conf.title':'سپاس — سفارش شما تأیید شد','conf.number':'شماره سفارش','conf.body':'تأییدی برای {email} ثبت شد. هر زمان می‌توانید سفارش را پیگیری کنید.','conf.cta':'پیگیری سفارش','conf.continue':'ادامه خرید',
    'track.title':'پیگیری سفارش','track.body':'شماره سفارش و ایمیل زمان خرید را وارد کنید.','track.number':'شماره سفارش','track.submit':'پیگیری','track.notFound':'سفارشی با این اطلاعات یافت نشد.','track.history':'تاریخچه سفارش','track.status':'وضعیت',
    'o.status.pending':'در انتظار','o.status.awaiting_payment':'در انتظار پرداخت','o.status.paid':'پرداخت شده','o.status.processing':'در حال پردازش','o.status.shipped':'ارسال شده','o.status.delivered':'تحویل شده','o.status.cancelled':'لغو شده','o.status.refunded':'مسترد شده',
    'o.order':'سفارش','o.items':'اقلام','o.placed':'ثبت‌شده','o.tracking':'کد رهگیری','o.carrier':'حمل‌ونقل','o.cancel':'لغو سفارش','o.cancelOk':'سفارش {n} لغو شد.','o.cancelRules':'سفارش‌ها پیش از وضعیت «ارسال شده» قابل لغو هستند.','o.payNow':'تکمیل پرداخت','o.invoice':'مشاهده جزئیات',
    'auth.login':'ورود','auth.register':'ساخت حساب','auth.email':'ایمیل','auth.password':'گذرواژه','auth.confirm':'تکرار گذرواژه','auth.firstName':'نام','auth.lastName':'نام خانوادگی','auth.forgot':'گذرواژه را فراموش کرده‌اید؟','auth.noAccount':'تازه‌وارد الوه هستید؟','auth.hasAccount':'قبلاً ثبت‌نام کرده‌اید؟','auth.signIn':'ورود','auth.signUp':'ساخت حساب','auth.welcome':'خوش آمدید {n}','auth.created':'حساب شما ساخته شد. به الوه خوش آمدید.','auth.invalid':'ایمیل یا گذرواژه نادرست است.','auth.locked':'تلاش‌های بیش از حد. {s} ثانیه دیگر تلاش کنید.','auth.demo':'اعتبارنامه نمایشی — admin@eleve.demo / Admin!234 · customer@eleve.demo / Customer!234','auth.forgotTitle':'بازیابی گذرواژه','auth.forgotBody':'ایمیل حساب را وارد کنید. در این نسخه نمایشی، کد بازیابی به‌جای ایمیل در همین‌جا نمایش داده می‌شود.','auth.sendCode':'دریافت کد','auth.codeSent':'کد بازیابی ساخته شد. ۱۵ دقیقه اعتبار دارد.','auth.code':'کد بازیابی','auth.newPassword':'گذرواژه جدید','auth.resetSubmit':'ثبت گذرواژه جدید','auth.resetOk':'گذرواژه به‌روز شد. اکنون می‌توانید وارد شوید.','auth.emailNotFound':'حسابی با این ایمیل وجود ندارد.','auth.badCode':'کد نامعتبر یا منقضی است.','auth.loggedOut':'خارج شدید.','auth.terms':'شرایط استفاده و سیاست حفظ حریم خصوصی را می‌پذیرم.','auth.passWeak':'گذرواژه باید ۸+ نویسه با حرف بزرگ، کوچک و عدد باشد.','auth.passMismatch':'گذرواژه‌ها یکسان نیستند.','auth.emailInUse':'حسابی با این ایمیل موجود است.',
    'acc.dashboard':'میزکار','acc.profile':'اطلاعات شخصی','acc.addresses':'نشانی‌ها','acc.orders':'سفارش‌ها','acc.wishlist':'علاقه‌مندی‌ها','acc.security':'امنیت','acc.hello':'خوش آمدید','acc.statOrders':'سفارش‌ها','acc.statSpent':'مجموع خرید','acc.statWishlist':'علاقه‌مندی','acc.statPoints':'اعتبار خانه','acc.recentOrders':'سفارش‌های اخیر','acc.viewAll':'مشاهده همه','acc.addAddress':'افزودن نشانی','acc.editAddress':'ویرایش نشانی','acc.defaultAddr':'پیش‌فرض','acc.setDefauld':'پیش‌فرض کن','acc.noAddresses':'هنوز نشانی‌ای ثبت نشده است.','acc.noOrders':'هنوز سفارشی ندارید — تاریخچه این‌جا ظاهر می‌شود.','acc.changePass':'تغییر گذرواژه','acc.currentPass':'گذرواژه فعلی','acc.passChanged':'گذرواژه با موفقیت به‌روز شد.','acc.passWrong':'گذرواژه فعلی نادرست است.','acc.sessions':'نشست‌های فعال','acc.thisDevice':'این دستگاه','acc.signOutOthers':'خروج از نشست‌های دیگر','acc.sessionsNote':'نشست‌های این محیط نمایشی ثبت می‌شوند.','acc.loginHistory':'فعالیت اخیر ورود','acc.deleteAccount':'بستن حساب','acc.updateOk':'اطلاعات به‌روز شد.','acc.moveCart':'انتقال به سبد','acc.wishEmpty':'علاقه‌مندی‌های شما خالی است.','acc.wishBody':'با زدن نشان قلب، هر کالایی را این‌جا نگه دارید.','acc.details':'جزئیات سفارش','acc.snapshotNote':'قیمت‌ها عکس لحظه‌ای خرید هستند.',
    'shop.title.all':'همه قطعات','shop.title.men':'کالکشن مردانه','shop.title.women':'کالکشن زنانه','shop.title.new':'تازه‌ها','shop.title.best':'پرفروش‌ها','shop.title.collection':'کالکشن','shop.title.search':'جستجو','shop.filters':'فیلترها','shop.clear':'حذف همه','shop.category':'دسته','shop.price':'محدوده قیمت','shop.size':'سایز','shop.color':'رنگ','shop.avail':'موجودی','shop.inStock':'فقط موجودها','shop.collection':'کالکشن','shop.sort':'ترتیب','shop.sort.featured':'منتخب','shop.sort.newest':'جدیدترین','shop.sort.price_asc':'قیمت ↑','shop.sort.price_desc':'قیمت ↓','shop.sort.popular':'محبوبیت','shop.results':'{n} قطعه','shop.noResults':'قطعه‌ای با این انتخاب یافت نشد.','shop.noResultsBody':'فیلترها را تغییر دهید یا کل کالکشن را ببینید.','shop.searchHint':'جستجوی قطعه، دسته و کد SKU…','shop.suggestions':'پیشنهادها','shop.viewProduct':'مشاهده',
    'col.title':'کالکشن‌ها','col.body':'ادیت‌های فصلی انتخاب‌شده توسط خانه — روایت پشت قطعات را ببینید.','col.pieces':'{n} قطعه','col.explore':'مشاهده کالکشن',
    'about.kicker':'خانه','about.title':'زیبایی، در نهایتِ سادگی','about.p1':'الوه با یک باور ساخته شد: گاردروب باید «چیده» شود، نه انباشته. هر فصل شمار کمی قطعه طراحی می‌کنیم — از پشم دورو، ابریشم توت و پنبه فیلامنت بلند — با صبر و دقت یک آتلیه.','about.p2':'پالت ما آگاهانه محدود است: سفید، شیری، نقره‌ای، زغالی. رنگ از بافت و افت پارچه می‌آید نه از چاپ. نتیجه، پوشاکی است که سال به سال، بی‌صدا کنار پوشنده‌اش می‌نشیند.','about.p3':'هر قطعه الوه در تیراژ محدود با زنجیره تأمین شفاف و قیمت‌گذاری تمام‌ارزش تولید می‌شود — حراج مصنوعی نداریم و دنبال مُد روز نیستیم.','about.values':'اصول خانه','about.v1':'پرهیز از افراط — قطعات کمتر، بهتر','about.v2':'صداقت — متریال قابل ردیابی، قیمت شفاف','about.v3':'صنعتگری — دوخت دقیق، تکمیل دستی','about.v4':'ماندگاری — طراحیِ فراتر از فصل',
    'contact.title':'تماس','contact.body':'پشتیبانی مشتریان شنبه تا چهارشنبه ۹:۰۰–۱۸:۰۰ پاسخ‌گوست. به هر پیام در یک روز کاری پاسخ می‌دهیم.','contact.name':'نام','contact.subject':'موضوع','contact.message':'پیام','contact.send':'ارسال پیام','contact.ok':'سپاس {n}. پیام شما رسید — به {email} پاسخ می‌دهیم.','contact.email':'clientcare@eleve.demo','contact.phone':'+1 (212) 555-0184','contact.addr':'۱۲ کراسبی استریت، سوهو، نیویورک','contact.hours':'شنبه تا چهارشنبه ۹:۰۰–۱۸:۰۰',
    'faq.title':'پرسش‌های متداول',
    'sg.title':'راهنمای سایز','sg.body':'همه اندازه‌ها بر اساس بدن و به سانتی‌متر است. اگر بین دو سایز هستید، سایز بزرگ‌تر را پیشنهاد می‌کنیم.','sg.top':'بالاتنه — تاپ و اورکت','sg.bottom':'شلوار و دامن','sg.chest':'دور سینه','sg.waist':'دور کمر','sg.hips':'دور باسن','sg.shoulder':'سرشانه','sg.length':'قد','sg.size':'سایز',
    'pol.shipping':'سیاست ارسال','pol.returns':'مرجوعی و بازپرداخت','pol.privacy':'سیاست حفظ حریم خصوصی','pol.terms':'شرایط استفاده','pol.updated':'آخرین به‌روزرسانی',
    '404.title':'صفحه یافت نشد','404.body':'صفحه‌ای که می‌خواستید جابه‌جا شده یا هرگز وجود نداشته است.','404.cta':'بازگشت به خانه',
    'a.dash':'میزکار','a.catalog':'کاتالوگ','a.products':'محصولات','a.categories':'دسته‌ها','a.inventory':'موجودی','a.variants':'تنوع‌ها','a.sales':'فروش','a.orders':'سفارش‌ها','a.customers':'مشتریان','a.marketing':'بازاریابی','a.coupons':'کدهای تخفیف','a.payments':'پرداخت‌ها','a.reviews':'نظرات','a.content':'محتوا','a.homepage':'صفحه اصلی','a.reports':'تحلیل‌ها','a.settings':'تنظیمات','a.system':'سیستم','a.diagnostics':'عیب‌یابی','a.viewStore':'مشاهده فروشگاه','a.signOut':'خروج',
    'a.dash.revenue':'درآمد','a.dash.orders':'سفارش‌ها','a.dash.customers':'مشتریان','a.dash.products':'محصولات','a.dash.pending':'سفارش‌های در انتظار','a.dash.lowStock':'هشدار کمبود موجودی','a.dash.recent':'سفارش‌های اخیر','a.dash.bestSellers':'پرفروش‌ترین‌ها','a.dash.sales30':'درآمد — ۳۰ روز اخیر','a.dash.lowStockNone':'سطح همه موجودی‌ها سالم است.',
    'a.save':'ذخیره','a.cancel':'انصراف','a.edit':'ویرایش','a.delete':'حذف','a.create':'ایجاد','a.actions':'عملیات','a.confirmDelete':'«{n}» حذف شود؟ بازگشت‌پذیر نیست.','a.deleted':'حذف شد.','a.saved':'ذخیره شد.','a.search':'جستجو…','a.filter':'فیلتر','a.all':'همه','a.none':'رکوردی یافت نشد.','a.prev':'قبلی','a.next':'بعدی','a.stock':'موجودی','a.status':'وضعیت','a.price':'قیمت','a.qty':'تعداد','a.total':'جمع','a.date':'تاریخ','a.customer':'مشتری','a.order':'سفارش','a.product':'محصول','a.sku':'کد','a.published':'منتشرشده','a.draft':'پیش‌نویس','a.featured':'منتخب','a.newFlag':'جدید','a.bestFlag':'پرفروش','a.images':'تصاویر (هر خط یک نشانی)','a.uploadNote':'مسیر تصاویر زیر assets/img/ حل می‌شود. نشانی بیرونی بدهید یا از تصاویر خانه انتخاب کنید.','a.pickStock':'تصویر خانه','a.variantsFor':'تنوع‌های {n}','a.variant':'تنوع','a.addVariant':'افزودن ترکیب','a.genVariants':'ساخت ماتریس سایز × رنگ','a.restore':'بازگردانی','a.lowThreshold':'حد هشدار موجودی','a.applyStock':'اعمال','a.messages':'پیام‌های مشتریان','a.subscribers':'اعضای خبرنامه','a.banners':'بنرها','a.announcement':'نوار اعلان','a.hero':'بخش هیرو','a.brandStatement':'بیانیه برند','a.lookbook':'لوک‌بوک','a.store':'فروشگاه','a.shippingTax':'ارسال و مالیات','a.paySettings':'پرداخت','a.seo':'پیش‌فرض‌های سئو','a.social':'شبکه‌های اجتماعی','a.currency':'ارز','a.taxRate':'نرخ مالیات (٪)','a.freeThreshold':'سقف ارسال رایگان (۰ = غیرفعال)','a.testMode':'درگاه آزمایشی پرداخت','a.genHmac':'کلید امضای پرداخت (نمایشی)','a.resetDemo':'بازنشانی داده‌های نمایشی','a.resetDemoWarn':'همه تغییرات محلی پاک و فروشگاه نمونه بازسازی می‌شود. ادامه؟','a.resetDone':'داده‌های نمایشی بازسازی شد.','a.runTests':'اجرای تست‌ها','a.testsPassed':'{p} موفق، {f} ناموفق','a.diagNote':'مجموعه تست‌های مهندسی تعبیه‌شده: قیمت‌گذاری، کدها، موجودی، سفارش، احراز هویت و یکپارچگی i18n.',
    'g.required':'این فیلد الزامی است.','g.email':'ایمیل معتبر وارد کنید.','g.min':'حداقل {n} نویسه.','g.max':'حداکثر {n} نویسه.','g.phone':'شماره تلفن معتبر وارد کنید.','g.number':'عدد معتبر وارد کنید.','g.select':'یک گزینه انتخاب کنید.','g.match':'مقادیر یکسان نیستند.',
    'u.soon':'این بخش در نقشه راه نسخه تولیدی است — مستندات را ببینید.',
    'misc.loading':'در حال بارگذاری…','misc.qty':'تعداد','misc.remove':'حذف','misc.optional':'اختیاری','misc.of':'از'
  }
};
ELV.t = (key, vars) => {
  let s = (ELV.I18N[ELV.state?.locale] && ELV.I18N[ELV.state.locale][key]) || ELV.I18N.en[key] || key;
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.split('{' + k + '}').join(String(v));
  return s;
};

/* ---------- persistent store ---------- */
ELV.store = {
  get(k, fallback = null) { try { const v = localStorage.getItem('eleve.' + k); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
  set(k, v) { localStorage.setItem('eleve.' + k, JSON.stringify(v)); },
  del(k) { localStorage.removeItem('eleve.' + k); }
};

ELV.state = { locale: ELV.store.get('prefs', { locale: 'fa' }).locale || 'fa' };
ELV.setLocale = loc => {
  ELV.state.locale = loc;
  ELV.store.set('prefs', { locale: loc });
  document.documentElement.lang = loc === 'fa' ? 'fa' : 'en';
  document.documentElement.dir = loc === 'fa' ? 'rtl' : 'ltr';
  ELV.Router.rerender();
};

/* ---------- database ---------- */
ELV.DB = {
  data: null,
  load() {
    const seeded = ELV.store.get('db');
    if (seeded && seeded.meta && seeded.meta.seedVersion === ELV.SEED_VERSION) { this.data = seeded; }
    else { ELV.Seeder.run(); }
    return this.data;
  },
  save() { ELV.store.set('db', this.data); },
  reset() { ELV.store.del('db'); ELV.store.del('session'); ['guest'].forEach(a => { ELV.store.del('cart.' + a); ELV.store.del('wishlist.' + a); }); ELV.store.del('recent'); ELV.Seeder.run(); },
  /* atomic multi-table mutation — mirrors a database transaction */
  tx(fn) {
    const snapshot = JSON.stringify(this.data);
    try { fn(this.data); this.save(); return true; }
    catch (e) { this.data = JSON.parse(snapshot); ELV.store.set('db', this.data); throw e; }
  }
};
ELV.SEED_VERSION = 4;

/* setting-or-i18n: admin override wins only when marked custom */
ELV.sf = (o, f, k) => (o && o.custom && o[f] != null && o[f] !== '') ? ELV.esc(o[f]) : ELV.t(k);

/* ---------- router ---------- */
ELV.Router = {
  routes: [],
  add(pattern, handler, opts = {}) { this.routes.push({ pattern, handler, opts }); },
  parse() {
    let h = location.hash || '#/';
    let path = h.startsWith('#') ? h.slice(1) : h;
    if (!path.startsWith('/')) path = '/' + path;
    const qi = path.indexOf('?');
    const query = {};
    if (qi >= 0) {
      for (const [k, v] of new URLSearchParams(path.slice(qi + 1))) query[k] = v;
      path = path.slice(0, qi);
    }
    if (path.length > 1) path = path.replace(/\/+$/, '');
    return { path, query };
  },
  match(path) {
    for (const r of this.routes) {
      const pp = r.pattern.split('/').filter(Boolean);
      const cp = path.split('/').filter(Boolean);
      if (r.pattern === '/' && cp.length === 0) return { route: r, params: {} };
      if (pp.length !== cp.length) continue;
      const params = {}; let ok = true;
      for (let i = 0; i < pp.length; i++) {
        if (pp[i].startsWith(':')) params[pp[i].slice(1)] = decodeURIComponent(cp[i]);
        else if (pp[i] !== cp[i]) { ok = false; break; }
      }
      if (ok) return { route: r, params };
    }
    return null;
  },
  render() {
    const { path, query } = this.parse();
    const m = this.match(path);
    const view = document.getElementById('view');
    if (!m) { ELV.renderNotFound(); return; }
    const { route, params } = m;
    if (route.opts.admin && !(ELV.user() && ELV.user().role === 'admin')) { location.hash = '#/login?next=' + encodeURIComponent('#' + path); return; }
    if (route.opts.auth && !ELV.user()) { location.hash = '#/login?next=' + encodeURIComponent('#' + path); return; }
    try {
      route.handler({ params, query, path });
    } catch (e) {
      console.error('Route error', path, e);
      view.innerHTML = '<div class="container"><div class="empty-state"><h1>Something went wrong</h1><p>' + ELV.esc(e.message) + '</p><a class="btn btn--primary" href="#/">Return home</a></div></div>';
    }
    if (route.opts.title !== false) {
      const head = document.querySelector('.page-head');
      view.classList.remove('view-enter'); void view.offsetWidth; view.classList.add('view-enter');
    }
    if (!route.opts.noScroll) window.scrollTo({ top: 0, behavior: 'auto' });
    ELV.observeReveals();
    ELV.Header.updateChrome();
  },
  rerender() { this.render(); },
  go(hash) { if (location.hash === hash) this.render(); else location.hash = hash; }
};
