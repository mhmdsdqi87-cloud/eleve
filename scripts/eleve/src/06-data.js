/* ================================================================
   ÉLÉVÉ — seed data (realistic demonstration boutique)
   ================================================================ */
ELV.COLORS = { CHM:{name:'Champagne',hex:'#E8DCC8'}, IVR:{name:'Ivory',hex:'#F6F1E7'}, BLK:{name:'Black',hex:'#111111'}, CHR:{name:'Charcoal',hex:'#202124'}, PRL:{name:'Pearl Grey',hex:'#D9DDE1'}, SLV:{name:'Silver',hex:'#C9CDD2'}, ECR:{name:'Ecru',hex:'#EFE7D8'}, GRA:{name:'Graphite',hex:'#3F4247'}, STN:{name:'Stone',hex:'#C9CBCF'}, WHT:{name:'White',hex:'#FFFFFF' } };
const IMG = 'assets/img/';
const daysAgo = n => new Date(Date.now() - n * 86400000).toISOString();

ELV.SEED = {
  settings: {
    storeName: 'ÉLÉVÉ', tagline: 'هنرِ پوشیدنِ مدرن', currency: 'IRR', localeDefault: 'fa',
    announcement: { enabled: true, text: 'ارسالِ امضادارِ خانه برای سفارش‌های ممتاز · پاییز–زمستان ۱۴۰۵' },
    hero: { custom: false, kicker: 'Autumn — Winter Collection', title1: 'The Art of', title2: 'Modern Dressing', sub: 'Contemporary silhouettes, honest materials and precise tailoring — designed for a wardrobe that outlives the season.', cta1: 'EXPLORE COLLECTION', cta2: 'DISCOVER THE BRAND', image: IMG + 'hero-equestrian.jpg' },
    statement: { custom: false, kicker: 'Our Philosophy', line1: 'We believe elegance is', line2: 'restraint, not excess.', body: 'ÉLÉVÉ designs garments with disciplined silhouettes and enduring materials — pieces intended to be worn for a decade, not a season. Every seam is considered; nothing is decorative without purpose.' },
    newsletter: { custom: false, title: 'Join the House list', body: 'Receive private previews, collection releases and editorial stories. No noise — only what matters.' },
    lookbook: { title: 'The Autumn Lookbook', items: [ { img: IMG + 'lookbook-1.jpg', title: 'Morning Tailoring', sub: 'Look 01 — Ivory & Charcoal', col: 'ivory-tailoring' }, { img: IMG + 'collection-evening.jpg', title: 'After Dark', sub: 'Look 05 — Noir Satin', col: 'noir-automne' }, { img: IMG + 'lookbook-3.jpg', title: 'Silver Details', sub: 'Look 12 — Accessories', col: 'silver-line' }, { img: IMG + 'lookbook-2.jpg', title: 'The Long Walk', sub: 'Look 07 — Stone Overcoat', col: 'the-mens-edit' } ] },
    shipping: { freeThreshold: 500, methods: [ { id: 'std', name: 'Signature Delivery', eta: '4–6 business days', price: 18 }, { id: 'exp', name: 'Express Courier', eta: '1–2 business days', price: 38 } ] },
    taxRate: 0.08,
    lowStockThreshold: 5,
    payment: { provider: 'demo', testMode: true, secret: 'elv_demo_signing_key_2026' },
    seo: { titlePattern: '%s — ÉLÉVÉ', defaultDescription: 'ÉLÉVÉ — contemporary luxury fashion. Refined tailoring, knitwear and evening pieces.' },
    social: { instagram: 'https://instagram.com/eleve.demo', facebook: 'https://facebook.com/eleve.demo', pinterest: 'https://pinterest.com/eleve.demo' },
    contact: { email: 'clientcare@eleve.demo', phone: '+1 (212) 555-0184', address: '12 Crosby Street, SoHo, New York, NY 10012', hours: 'Mon–Fri · 9:00–18:00 GMT' },
    policies: {
      shipping: { updated: daysAgo(40), body: [
        ['Dispatch', 'Orders confirmed before 14:00 GMT are prepared the same business day. Every parcel ships with a tracked, signature-required service and is insured for its full value.'],
        ['Complimentary shipping', 'Signature Delivery is complimentary on all orders of $500 and above. Below that threshold, shipping is a flat $18 — calculated and validated at checkout, never on the client side.'],
        ['Express service', 'Express Courier delivers within 1–2 business days to metropolitan destinations for a flat $38. Cut-off for same-day dispatch is 14:00 GMT.'],
        ['International destinations', 'We currently ship worldwide from our New York atelier. Import duties and taxes for destinations outside the United States are the responsibility of the recipient and are collected by the carrier on delivery.'],
        ['Tracking', 'A tracking reference is issued the moment your parcel leaves the atelier and appears in Order Tracking and in your account within one hour.']
      ]},
      returns: { updated: daysAgo(40), body: [
        ['The 30-day window', 'Unworn pieces in original condition — tags attached, packaging intact — may be returned within 30 days of delivery for a refund to the original payment method.'],
        ['How to return', 'Request a return from your account (Order Details → Return), or write to clientcare@eleve.demo quoting your order number. We issue a prepaid label for domestic returns.'],
        ['Final-sale pieces', 'Garments marked Final Sale at the time of purchase, and personalised or altered pieces, are not eligible for return. This is stated on the product page before checkout.'],
        ['Refund timing', 'Refunds are inspected within 2 business days of arrival and issued within 5 business days to the original payment method. Shipping fees are refunded when the return is the result of our error.'],
        ['Exchanges', 'For a different size, order the replacement immediately and return the original — the size you need will be reserved from live inventory.']
      ]},
      privacy: { updated: daysAgo(40), body: [
        ['What we collect', 'Account details (name, email, hashed password), shipping addresses, order history, and — where consented — newsletter preferences. Payment card data is handled exclusively by the payment gateway; ÉLÉVÉ never stores card numbers.'],
        ['How we use it', 'Your data is used to fulfil orders, provide client care, prevent fraud and — only with explicit consent — send the House newsletter. We do not sell or rent personal data to third parties.'],
        ['Security', 'Passwords are stored as salted, stretched hashes — never in plain text. In the production deployment, sessions are signed, transport is TLS-only, and administrative actions are logged with the acting user.'],
        ['Your rights', 'You may access, correct or export your personal data at any time from Account → Personal Information, or request full erasure by writing to clientcare@eleve.demo.'],
        ['Cookies & local storage', 'This demonstration stores your bag, wishlist and session in browser local storage only. Production deployments add strictly-necessary and consent-gated analytics cookies.']
      ]},
      terms: { updated: daysAgo(40), body: [
        ['The agreement', 'By placing an order with ÉLÉVÉ you accept these terms, the Shipping Policy and the Returns & Refunds Policy. Prices are quoted in the store currency and include the charges shown at checkout before you confirm payment.'],
        ['Orders & acceptance', 'An order is an offer to purchase. A contract forms when payment is verified and the order is accepted — we reserve the right to decline orders in cases of pricing errors, stock unavailability or suspected fraud.'],
        ['Pricing & taxes', 'Prices shown reflect the current collection. Applicable sales tax is calculated at checkout from the shipping destination. Promotional codes cannot be combined unless explicitly stated.'],
        ['Intellectual property', 'All content on this site — photography, text, design and code — is the property of ÉLÉVÉ or its licensors and may not be reproduced without written permission.'],
        ['Liability', 'Nothing in these terms limits liability where doing so would be unlawful. Otherwise our liability for any order is limited to the amount paid for that order.'],
        ['Governing law', 'These terms are governed by the laws of the State of New York. Disputes are subject to the exclusive jurisdiction of the courts of New York County.']
      ]}
    },
    faq: [
      { q: 'How do ÉLÉVÉ sizes run?', a: 'Our tailoring is cut true to European sizing with a contemporary, regular fit. Each product page carries a detailed Size Guide with body measurements — if you are between sizes, we recommend taking the larger.' },
      { q: 'Where are the garments made?', a: 'Pieces are produced in limited runs across our partner ateliers in Italy and Portugal. Every product page lists the material composition and the country of finishing.' },
      { q: 'Can I change my order after paying?', a: 'We can amend an order while its status is Paid or Processing. After it is marked Shipped, the fastest route is to place a new order and return the original within 30 days.' },
      { q: 'Do you offer gift wrapping?', a: 'Every order arrives in the House packaging — a charcoal box, tissue and a silver-foil seal — at no additional cost. A handwritten note can be added in the delivery instructions at checkout.' },
      { q: 'How do I use a promotional code?', a: 'Enter the code in your bag or at checkout. Codes are validated server-side; usage limits, minimum order values and expiry dates apply per campaign.' },
      { q: 'What payment methods do you accept?', a: 'The payment service is provider-independent — the demonstration build ships with a clearly-labelled test gateway, and production deployments connect a licensed acquirer of your choice (cards, wallets, bank transfers).' },
      { q: 'Is my payment information stored?', a: 'No. Card data lives only with the payment provider. ÉLÉVÉ stores the transaction reference and status, never the card number.' },
      { q: 'Can I track my order?', a: 'Yes — use Order Tracking with your order number and the email used at checkout, or follow it from your account dashboard in real time.' }
    ]
  },

  categories: [
    { id:'w-dresses', name:'Dresses', group:'Women' }, { id:'w-outerwear', name:'Coats & Jackets', group:'Women' },
    { id:'w-knitwear', name:'Knitwear', group:'Women' }, { id:'w-skirts', name:'Skirts', group:'Women' },
    { id:'w-shirts', name:'Shirts & Blouses', group:'Women' }, { id:'w-trousers', name:'Trousers', group:'Women' },
    { id:'m-tailoring', name:'Tailoring', group:'Men' }, { id:'m-outerwear', name:'Coats', group:'Men' },
    { id:'m-knitwear', name:'Knitwear', group:'Men' }, { id:'m-shirts', name:'Shirts', group:'Men' },
    { id:'m-trousers', name:'Trousers', group:'Men' },
    { id:'a-bags', name:'Bags', group:'Accessories' }, { id:'a-silk', name:'Silk Accessories', group:'Accessories' }
  ],

  collections: [
    { id:'ivory-tailoring', slug:'ivory-tailoring', name:'Ivory Tailoring', description:'A study in precision — double-faced wool, sharp shoulders and quiet silver hardware.', image: IMG + 'collection-tailoring.jpg' },
    { id:'silver-line', slug:'silver-line', name:'Silver Line', description:'Knitwear and pleats in the House palette: pearl, silver and charcoal.', image: IMG + 'collection-women.jpg' },
    { id:'noir-automne', slug:'noir-automne', name:'Noir Automne', description:'Evening pieces for the dark hours — satin, drape and restraint.', image: IMG + 'collection-evening.jpg' },
    { id:'the-mens-edit', slug:'the-mens-edit', name:'The Men’s Edit', description:'The complete masculine wardrobe: tailoring, overcoats and merino essentials.', image: IMG + 'collection-men.jpg' }
  ],

  products: [
    { id:'p01', code:'SLP', slug:'ivory-silk-slip-dress', name:'Ivory Silk Slip Dress', category:'w-dresses', gender:'women', collections:['noir-automne','silver-line'], price:1190, salePrice:890, sizes:['XS','S','M','L','XL'], colors:['CHM','IVR','BLK'], images:[IMG+'product-silk-slip-dress.jpg', IMG+'lookbook-3.jpg'], material:'100% mulberry silk, 19 momme. French seams throughout.', care:'Dry clean. Cool iron on reverse.', short:'Bias-cut slip dress in 19-momme mulberry silk with French seams.', description:'The slip dress, perfected. Cut on the bias from 19-momme mulberry silk so it moves with a liquid weight, finished with French seams and an adjustable bias strap. It is the House’s most requested piece — worn alone, under tailoring, or layered over fine merino.', featured:true, isNew:true, bestSeller:true, popularity:98, days:5 },
    { id:'p02', code:'WCT', slug:'double-faced-wool-coat', name:'Double-Faced Wool Coat', category:'w-outerwear', gender:'women', collections:['ivory-tailoring'], price:2450, salePrice:null, sizes:['XS','S','M','L','XL'], colors:['IVR','CHR'], images:[IMG+'product-wool-tailored-coat.jpg', IMG+'collection-tailoring.jpg'], material:'70% virgin wool, 30% cashmere, double-faced. Horn buttons.', care:'Specialist dry clean only.', short:'Hand-finished double-faced wool-cashmere coat with raglan shoulders.', description:'A coat built like tailoring. Two layers of wool-cashmere are joined entirely by hand — 14 hours of finishing per piece — with raglan shoulders, welt pockets and horn buttons. There is no lining because none is needed; the inside is as finished as the outside.', featured:true, isNew:false, bestSeller:true, popularity:92, days:34 },
    { id:'p03', code:'CSW', slug:'pearl-cashmere-crewneck', name:'Pearl Cashmere Crewneck', category:'w-knitwear', gender:'women', collections:['silver-line'], price:690, salePrice:null, sizes:['XS','S','M','L','XL'], colors:['PRL','IVR','BLK'], images:[IMG+'product-cashmere-crewneck.jpg', IMG+'collection-women.jpg'], material:'100% grade-A Mongolian cashmere, 2-ply, 16-gauge.', care:'Hand wash cool with cashmere shampoo. Dry flat.', short:'Two-ply grade-A cashmere crewneck with fully-fashioned shoulders.', description:'The everyday luxury. Two-ply grade-A cashmere knitted at 16-gauge with fully-fashioned shoulders — no cut edges, no pilling at the joins. Ribbed collar, cuffs and hem with a generous, quiet drape.', featured:false, isNew:false, bestSeller:true, popularity:88, days:52 },
    { id:'p04', code:'PLS', slug:'silver-pleated-midi-skirt', name:'Silver Pleated Midi Skirt', category:'w-skirts', gender:'women', collections:['silver-line'], price:860, salePrice:645, sizes:['XS','S','M','L','XL'], colors:['SLV','IVR'], images:[IMG+'product-pleated-midi-skirt.jpg', IMG+'lookbook-1.jpg'], material:'100% recycled polyester plissé with silk-touch finish.', care:'Machine wash cold, hang dry — pleats are permanent.', short:'Sunray-pleated midi in a permanent-plissé silver weave.', description:'A sunray-pleated midi with permanent pleats that survive washing. The metallic weft reads as liquid silver under evening light and as quiet pearl-grey by day. Elastic-backed waistband, hidden side zip.', featured:false, isNew:true, bestSeller:false, popularity:71, days:9 },
    { id:'p05', code:'EVG', slug:'noir-satin-evening-gown', name:'Noir Satin Evening Gown', category:'w-dresses', gender:'women', collections:['noir-automne'], price:1980, salePrice:null, sizes:['XS','S','M','L','XL'], colors:['BLK','GRA'], images:[IMG+'product-satin-evening-gown.jpg', IMG+'collection-evening.jpg'], material:'Duchess satin, 82% triacetate 18% polyester. Boned bodice.', care:'Specialist dry clean only.', short:'Floor-length duchess satin gown with boned bodice and column drape.', description:'The evening piece of the collection: a floor-length column in matte duchess satin with an internally boned bodice, cowl back and a hem weighted to fall in a true vertical line. Cut for stillness — it photographs like poured ink.', featured:true, isNew:false, bestSeller:false, popularity:64, days:26 },
    { id:'p06', code:'WPS', slug:'white-poplin-shirt-women', name:'White Poplin Shirt — Women', category:'w-shirts', gender:'women', collections:['the-mens-edit','ivory-tailoring'], price:420, salePrice:null, sizes:['XS','S','M','L','XL','XXL'], colors:['WHT','SLV'], images:[IMG+'product-poplin-shirt-women.jpg', IMG+'lookbook-1.jpg'], material:'Long-staple Egyptian cotton poplin, 120 thread. Mother-of-pearl buttons.', care:'Machine wash 30°. Iron damp for a crisp finish.', short:'Relaxed masculine-cut poplin shirt with mother-of-pearl buttons.', description:'A borrowed-from-him shirt in 120-thread Egyptian poplin, cut relaxed through the body with a dropped shoulder and extended placket. Mother-of-pearl buttons, single-needle topstitching, curved hem.', featured:false, isNew:false, bestSeller:true, popularity:81, days:44 },
    { id:'p07', code:'WTR', slug:'tailored-wool-trousers-women', name:'Tailored Wool Trousers — Women', category:'w-trousers', gender:'women', collections:['ivory-tailoring'], price:580, salePrice:null, sizes:['XS','S','M','L','XL'], colors:['CHR','IVR'], images:[IMG+'product-tailored-trousers-women.jpg', IMG+'collection-tailoring.jpg'], material:'Italian stretch wool (98% wool, 2% elastane). Bemberg lining.', care:'Dry clean. Press with cloth.', short:'High-rise tailored trousers in Italian stretch wool with pressed crease.', description:'A high-rise, full-length trouser in Italian stretch wool with a permanent pressed crease, hidden clasp closure and Bemberg lining to the knee. The leg is cut wide and straight — formal enough for evening, quiet enough for Tuesday.', featured:false, isNew:true, bestSeller:false, popularity:69, days:7 },
    { id:'p08', code:'DBB', slug:'double-breasted-blazer', name:'Double-Breasted Blazer', category:'m-tailoring', gender:'men', collections:['ivory-tailoring','noir-automne'], price:1480, salePrice:null, sizes:['S','M','L','XL','XXL'], colors:['CHR','BLK'], images:[IMG+'product-double-breasted-blazer.jpg', IMG+'collection-men.jpg'], material:'Super 130s wool from Biella. Half-canvas construction, horn buttons.', care:'Dry clean. Rest on a broad hanger.', short:'Half-canvas double-breasted blazer in Super 130s wool with peak lapels.', description:'A six-on-two double-breasted blazer in Super 130s wool from Biella, half-canvas constructed so the chest moulds to the wearer over time. Peak lapels, patch pockets, twin vents — the whole House vocabulary in one jacket.', featured:true, isNew:false, bestSeller:true, popularity:94, days:31 },
    { id:'p09', code:'MTN', slug:'merino-turtleneck', name:'Merino Turtleneck', category:'m-knitwear', gender:'men', collections:['silver-line','the-mens-edit'], price:520, salePrice:null, sizes:['S','M','L','XL','XXL'], colors:['ECR','GRA','BLK'], images:[IMG+'product-merino-turtleneck.jpg', IMG+'lookbook-2.jpg'], material:'100% extra-fine merino wool, 19.5 micron.', care:'Machine wash wool cycle 30°. Dry flat.', short:'Extra-fine merino turtleneck — the House layering essential.', description:'The layering essential: extra-fine 19.5-micron merino knitted seamless on the body so there is nothing to irritate at the collar. A substantial 12-gauge knit that wears under tailoring without bulk.', featured:false, isNew:true, bestSeller:true, popularity:86, days:12 },
    { id:'p10', code:'OVC', slug:'stone-wool-overcoat', name:'Stone Wool Overcoat', category:'m-outerwear', gender:'men', collections:['the-mens-edit'], price:2150, salePrice:null, sizes:['S','M','L','XL','XXL'], colors:['STN','CHR'], images:[IMG+'product-overcoat-men.jpg', IMG+'lookbook-2.jpg'], material:'80% wool, 20% cashmere storm-system cloth. Cupro lining.', care:'Specialist dry clean only.', short:'Storm-system wool-cashmere overcoat with fly-front closure.', description:'A single-breasted overcoat in storm-system wool-cashmere that resists rain without a coating. Fly-front closure, a collar that stands when wanted and falls when not, and a length cut exactly to the calf. Room enough for a blazer beneath.', featured:true, isNew:false, bestSeller:true, popularity:90, days:38 },
    { id:'p11', code:'MPS', slug:'white-poplin-shirt-men', name:'White Poplin Shirt — Men', category:'m-shirts', gender:'men', collections:['the-mens-edit','ivory-tailoring'], price:380, salePrice:null, sizes:['S','M','L','XL','XXL'], colors:['WHT','BLK'], images:[IMG+'product-poplin-shirt-men.jpg', IMG+'collection-men.jpg'], material:'Two-fold 120s Egyptian cotton. Removable collar stays.', care:'Machine wash 30°. Professional finish recommended.', short:'The definitive white shirt — two-fold 120s cotton, single-needle seams.', description:'The definitive white shirt. Two-fold 120s Egyptian cotton, single-needle seams at 8 stitches to the centimetre, a semi-cutaway collar with removable stays and a spare button sewn into the placket. Cut trim through the waist.', featured:false, isNew:false, bestSeller:true, popularity:83, days:47 },
    { id:'p12', code:'MTR', slug:'graphite-wool-trousers-men', name:'Graphite Wool Trousers — Men', category:'m-trousers', gender:'men', collections:['the-mens-edit'], price:490, salePrice:null, sizes:['S','M','L','XL','XXL'], colors:['GRA','IVR'], images:[IMG+'product-wool-trousers-men.jpg', IMG+'lookbook-1.jpg'], material:'Italian wool flannel-weave, 260g. Side adjusters.', care:'Dry clean. Hang by cuff.', short:'Flat-front flannel-weave trousers with side adjusters — no belt required.', description:'Flat-front trousers in a 260-gram Italian flannel weave with side adjusters — the purpose being that no belt ever interrupts the line. Extended tab closure, French-bearer buttons and a leg cut with 18.5 cm opening.', featured:false, isNew:true, bestSeller:false, popularity:66, days:6 },
    { id:'p13', code:'TOTE', slug:'grained-leather-tote', name:'Grained Leather Tote', category:'a-bags', gender:'unisex', collections:['ivory-tailoring','silver-line'], price:1250, salePrice:null, sizes:['ONE'], colors:['IVR','BLK'], images:[IMG+'product-leather-tote.jpg', IMG+'about-atelier.jpg'], material:'Full-grain calfskin, vegetable tanned. Silver-tone brass hardware.', care:'Store in the supplied cotton bag. Condition twice yearly.', short:'Structured full-grain calfskin tote with a suede-lined laptop pocket.', description:'A structured tote in vegetable-tanned full-grain calfskin that will patina, not perish. The interior is suede-lined with a padded 14-inch laptop pocket; hardware is solid brass in silver tone, edge-painted by hand in ivory.', featured:true, isNew:false, bestSeller:false, popularity:74, days:21, priceOverride:{ 'BLK': 1350 } },
    { id:'p14', code:'SCF', slug:'printed-silk-scarf', name:'Printed Silk Scarf', category:'a-silk', gender:'unisex', collections:['noir-automne','silver-line'], price:310, salePrice:null, sizes:['ONE'], colors:['SLV','IVR'], images:[IMG+'product-silk-scarf.jpg', IMG+'lookbook-3.jpg'], material:'90×90 cm twill silk, hand-rolled edges.', care:'Dry clean or hand wash cold. Iron on reverse.', short:'90×90 hand-rolled silk twill in the House silver geometry.', description:'The House signature geometry printed on 90×90 silk twill — eleven screens, one for each tone of grey — with hand-rolled and hand-stitched edges. Wear it at the neck, at the wrist, or folded into a bag handle.', featured:false, isNew:true, bestSeller:true, popularity:77, days:3, priceOverride:{ 'IVR': 340 } }
  ],

  users: [
    { id:'u_admin', firstName:'Teka', lastName:'Studio', email:'admin@eleve.demo', role:'admin', status:'active', createdAt: daysAgo(120), addresses: [] },
    { id:'u_mara', firstName:'Mara', lastName:'Ellison', email:'customer@eleve.demo', role:'customer', status:'active', createdAt: daysAgo(95), addresses: [
      { id:'addr_1', label:'Home', name:'Mara Ellison', phone:'+1 (212) 555-0192', country:'United States', state:'NY', city:'New York', zip:'10012', address:'12 Crosby Street, Apt 5B', instructions:'Leave with building concierge.', isDefault:true },
      { id:'addr_2', label:'Office', name:'Mara Ellison', phone:'+1 (212) 555-0192', country:'United States', state:'NY', city:'New York', zip:'10007', address:'195 Broadway, Floor 21', instructions:'', isDefault:false }
    ] },
    { id:'u_idris', firstName:'Idris', lastName:'Kade', email:'idris@example.com', role:'customer', status:'active', createdAt: daysAgo(60), addresses: [
      { id:'addr_3', label:'Home', name:'Idris Kade', phone:'+1 (415) 555-0171', country:'United States', state:'CA', city:'San Francisco', zip:'94105', address:'55 Lansing Street', instructions:'', isDefault:true }
    ] }
  ],
  userCredentials: {
    'admin@eleve.demo':   { saltSeed: 'elv-admin',  plain: 'Admin!234' },
    'customer@eleve.demo':{ saltSeed: 'elv-mara',   plain: 'Customer!234' },
    'idris@example.com':  { saltSeed: 'elv-idris',  plain: 'Customer!234' }
  },

  coupons: [
    { id:'c1', code:'WELCOME10', type:'percent', value:10, minOrder:0, expiresAt: daysAgo(-120), usageLimit:100, usedCount:3, perUserLimit:1, active:true },
    { id:'c2', code:'SILVER15', type:'percent', value:15, minOrder:1000, expiresAt: daysAgo(-30), usageLimit:50, usedCount:6, perUserLimit:2, active:true },
    { id:'c3', code:'FREESHIP', type:'freeship', value:0, minOrder:300, expiresAt: daysAgo(-60), usageLimit:200, usedCount:11, perUserLimit:5, active:true },
    { id:'c4', code:'ARCHIVE50', type:'fixed', value:50, minOrder:400, expiresAt: daysAgo(5), usageLimit:30, usedCount:30, perUserLimit:1, active:true }
  ],

  reviews: [
    { id:'r1', productId:'p01', userId:'u_mara', name:'Mara E.', rating:5, title:'Liquid silk, exact bias', body:'The drape is extraordinary and the adjustable straps actually stay. I sized per the guide and it fits exactly as photographed.', status:'approved', createdAt: daysAgo(18) },
    { id:'r2', productId:'p02', userId:'u_mara', name:'Mara E.', rating:5, title:'A coat for a decade', body:'Hand-finished means something here — the inside seams are as considered as the outside. Warm through a New York January over a blazer.', status:'approved', createdAt: daysAgo(25) },
    { id:'r3', productId:'p03', userId:'u_idris', name:'Idris K.', rating:4, title:'Beautiful knit, generous fit', body:'Two-ply cashmere with real weight to it. Runs slightly relaxed — the XS was right for a usual S.', status:'approved', createdAt: daysAgo(30) },
    { id:'r4', productId:'p10', userId:'u_mara', name:'Mara E.', rating:5, title:'Rain tested, literally', body:'Storm-system is not marketing — walked home in steady rain and the shoulders shed it. Stone colour is exactly the photography.', status:'approved', createdAt: daysAgo(12) },
    { id:'r5', productId:'p08', userId:'u_idris', name:'Idris K.', rating:5, title:'The chest moulds to you', body:'Half-canvas like they say. After two weeks of wear it stopped being a new jacket and became mine.', status:'approved', createdAt: daysAgo(15) },
    { id:'r6', productId:'p14', userId:'u_mara', name:'Mara E.', rating:4, title:'Eleven greys, really', body:'The print is subtle until sunlight hits it. Hand-rolled edges are flawless.', status:'approved', createdAt: daysAgo(9) },
    { id:'r7', productId:'p05', userId:null, name:'Guest review', rating:2, title:'Runs long', body:'Beautiful gown but I needed 4cm off the hem — worth noting for petites.', status:'pending', createdAt: daysAgo(2) },
    { id:'r8', productId:'p11', userId:null, name:'anon', rating:1, title:'checkout', body:'CHECKOUT BEST PRICE >>> http://spam.example.top/deal', status:'pending', createdAt: daysAgo(1) }
  ],

  newsletterSubscribers: [
    { id:'s1', email:'mara@personal.example.com', consent:true, createdAt: daysAgo(50) },
    { id:'s2', email:'collector@private.example.com', consent:true, createdAt: daysAgo(22) }
  ],
  messages: [
    { id:'msg1', name:'Mara Ellison', email:'customer@eleve.demo', subject:'Size query — Double-Faced Wool Coat', body:'Is the ivory coat restocking in size XS before January?', createdAt: daysAgo(3), status:'open' },
    { id:'msg2', name:'Aurel Vance', email:'aurel@vance.example.com', subject:'Wholesale enquiry', body:'We operate three boutiques in the Gulf region and would like to discuss the Ivory Tailoring collection.', createdAt: daysAgo(8), status:'open' }
  ],
  banners: [ { id:'b1', placement:'shop', title:'Autumn–Winter 2026', sub:'The new collection has landed', image: IMG+'lookbook-1.jpg', link:'#/new', active:true } ],

  shippingMethods: [
    { id:'std', name:'Signature Delivery', eta:'4–6 business days', price:18, active:true },
    { id:'exp', name:'Express Courier', eta:'1–2 business days', price:38, active:true }
  ]
};

/* deterministic variant generation: size × colour with realistic stock + targeted exceptions */
ELV.STOCK_OVERRIDES = {
  'SLP-CHM-XS': 0, 'SLP-CHM-S': 0, 'WCT-CHR-XL': 2, 'EVG-BLK-XS': 3, 'EVG-BLK-M': 2,
  'TOTE-IVR-ONE': 4, 'SCF-SLV-ONE': 1, 'DBB-CHR-XXL': 0, 'OVC-STN-XL': 2, 'MTN-ECR-M': 18
};
const STOCK_PATTERN = [7, 12, 4, 9, 15, 2, 6, 11, 8, 3, 14, 5];
ELV.buildVariants = function () {
  const out = [];
  let i = 0;
  for (const p of ELV.SEED.products) {
    for (const c of p.colors) {
      for (const s of p.sizes) {
        const sku = p.code + '-' + c + '-' + s;
        let stock = STOCK_PATTERN[i % STOCK_PATTERN.length];
        if (sku in ELV.STOCK_OVERRIDES) stock = ELV.STOCK_OVERRIDES[sku];
        out.push({ id: 'v_' + sku.toLowerCase(), productId: p.id, sku, size: s, color: c, price: (p.priceOverride && p.priceOverride[c]) || null, stock, lowStockThreshold: 5 });
        i++;
      }
    }
  }
  return out;
};

/* demo orders with full snapshots + status history */
ELV.buildOrders = function () {
  const mkItem = (p, size, colorCode, qty, unitPrice) => ({ productId: p.id, variantId: 'v_' + p.code + '-' + colorCode + '-' + size.toLowerCase(), sku: p.code + '-' + colorCode + '-' + size, name: p.name, slug: p.slug, image: p.images[0], size, color: ELV.COLORS[colorCode].name, qty, unitPrice, lineTotal: qty * unitPrice });
  const addr = ELV.SEED.users[1].addresses[0];
  const snap = a => ({ label: a.label, name: a.name, phone: a.phone, country: a.country, state: a.state, city: a.city, zip: a.zip, address: a.address, instructions: a.instructions });
  const hist = steps => steps.map(([status, d]) => ({ status, at: daysAgo(d), actor: status === 'awaiting_payment' || status === 'paid' ? 'system' : 'admin@eleve.demo', note: '' }));
  return [
    { id:'o1', number:'ELV-20261116-0001', userId:'u_mara', email:'customer@eleve.demo', status:'delivered',
      items:[ mkItem(ELV.SEED.products[1],'S','IVR',1,2450), mkItem(ELV.SEED.products[2],'XS','PRL',1,690) ],
      address: snap(addr), shippingMethod:{ id:'std', name:'Signature Delivery', eta:'4–6 business days', price:0 },
      coupon:{ code:'SILVER15', type:'percent', amount:471 }, subtotal:3140, discount:471, shipping:0, tax:213.52, total:2882.52,
      paymentRef:'pay_dh3829sk11', paymentStatus:'succeeded', trackingNumber:'ELV8441029774', carrier:'Signature Express',
      placedAt: daysAgo(24), updatedAt: daysAgo(16), statusHistory: hist([['awaiting_payment',24],['paid',24],['processing',23],['shipped',21],['delivered',16]]) },
    { id:'o2', number:'ELV-20261120-0002', userId:'u_mara', email:'customer@eleve.demo', status:'delivered',
      items:[ mkItem(ELV.SEED.products[13],'ONE','SLV',1,310), mkItem(ELV.SEED.products[5],'M','WHT',2,420) ],
      address: snap(ELV.SEED.users[1].addresses[1]), shippingMethod:{ id:'exp', name:'Express Courier', eta:'1–2 business days', price:38 },
      coupon:null, subtotal:1150, discount:0, shipping:38, tax:92, total:1280,
      paymentRef:'pay_ka7712mn02', paymentStatus:'succeeded', trackingNumber:'ELV8441035521', carrier:'Signature Express',
      placedAt: daysAgo(20), updatedAt: daysAgo(13), statusHistory: hist([['awaiting_payment',20],['paid',20],['processing',19],['shipped',18],['delivered',13]]) },
    { id:'o3', number:'ELV-20261203-0003', userId:'u_mara', email:'customer@eleve.demo', status:'shipped',
      items:[ mkItem(ELV.SEED.products[7],'M','CHR',1,1480) ],
      address: snap(addr), shippingMethod:{ id:'std', name:'Signature Delivery', eta:'4–6 business days', price:0 },
      coupon:{ code:'WELCOME10', type:'percent', amount:148 }, subtotal:1480, discount:148, shipping:0, tax:106.56, total:1438.56,
      paymentRef:'pay_pl4406zt03', paymentStatus:'succeeded', trackingNumber:'ELV8441068203', carrier:'Signature Express',
      placedAt: daysAgo(7), updatedAt: daysAgo(4), statusHistory: hist([['awaiting_payment',7],['paid',7],['processing',6],['shipped',4]]) },
    { id:'o4', number:'ELV-20261208-0004', userId:'u_idris', email:'idris@example.com', status:'paid',
      items:[ mkItem(ELV.SEED.products[8],'L','ECR',2,520), mkItem(ELV.SEED.products[11],'M','GRA',1,490) ],
      address: snap(ELV.SEED.users[2].addresses[0]), shippingMethod:{ id:'std', name:'Signature Delivery', eta:'4–6 business days', price:18 },
      coupon:null, subtotal:1530, discount:0, shipping:18, tax:122.4, total:1670.4,
      paymentRef:'pay_qx9915vb04', paymentStatus:'succeeded', trackingNumber:null, carrier:null,
      placedAt: daysAgo(2), updatedAt: daysAgo(2), statusHistory: hist([['awaiting_payment',2],['paid',2]]) },
    { id:'o5', number:'ELV-20260125-0000', userId:'u_mara', email:'customer@eleve.demo', status:'cancelled',
      items:[ mkItem(ELV.SEED.products[12],'ONE','IVR',1,1250) ],
      address: snap(addr), shippingMethod:{ id:'std', name:'Signature Delivery', eta:'4–6 business days', price:18 },
      coupon:null, subtotal:1250, discount:0, shipping:18, tax:100, total:1368,
      paymentRef:'pay_zz0010aa00', paymentStatus:'refunded', trackingNumber:null, carrier:null,
      placedAt: daysAgo(28), updatedAt: daysAgo(27), statusHistory: hist([['awaiting_payment',28],['paid',28],['cancelled',27]]) }
  ];
};

ELV.Seeder = {
  run() {
    const S = ELV.SEED;
    const now = ELV.nowISO();
    const products = S.products.map(p => {
      const c = ELV.clone(p); delete c.priceOverride; delete c.days;
      c.skuBase = p.code; c.status = 'published'; c.createdAt = daysAgo(p.days); c.updatedAt = c.createdAt;
      c.seoTitle = p.name + ' — ÉLÉVÉ'; c.seoDescription = (p.short || '').slice(0, 155);
      return c;
    });
    const users = S.users.map(u => {
      const c = ELV.clone(u); delete c.passHash;
      const cred = S.userCredentials[u.email];
      c.salt = ELV.hashPassword(cred.saltSeed, 'elv-static-salt').slice(0, 32);
      c.passHash = ELV.hashPassword(cred.plain, c.salt);
      c.sessions = []; c.loginHistory = []; c.resetTokens = []; c.wishlistSynced = false;
      return c;
    });
    const orders = ELV.buildOrders();
    const counters = { order: orders.length, payment: orders.length };
    const payments = orders.filter(o => o.paymentRef).map(o => ({ id: o.paymentRef, orderId: o.id, provider: 'demo', status: o.paymentStatus, amount: o.total, currency: ELV.SEED.settings.currency, intentAt: o.placedAt, capturedAt: o.placedAt, logs: [ { at: o.placedAt, event: 'intent.created' }, { at: o.placedAt, event: 'callback.verified' }, { at: o.placedAt, event: 'order.marked_paid' } ] }));
    this.data = {
      meta: { seedVersion: ELV.SEED_VERSION, seededAt: now },
      settings: ELV.clone(S.settings), categories: ELV.clone(S.categories), collections: ELV.clone(S.collections),
      products, variants: ELV.buildVariants(), users, orders, payments,
      coupons: ELV.clone(S.coupons), reviews: ELV.clone(S.reviews), subscribers: ELV.clone(S.newsletterSubscribers),
      messages: ELV.clone(S.messages), banners: ELV.clone(S.banners), shippingMethods: ELV.clone(S.shippingMethods),
      counters, auditLog: [ { at: now, actor: 'system', event: 'seed.completed' } ]
    };
    ELV.DB.data = this.data;
    ELV.store.set('db', this.data);
  }
};
