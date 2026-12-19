/* ================================================================
   ÉLÉVÉ — Cinema layer: WebGL hero (golden particles, silk ribbon,
   gilded sculpture), silk-band shader, GSAP scroll storytelling,
   custom cursor, magnetic buttons, ambient sound, preloader dust.
   Graceful degradation: tier A (desktop GPU) / B (light) / C (CSS+2D).
   ================================================================ */
ELV.Cinema = (function () {
  'use strict';

  var REDUCED = false, FINE = false, MOBILE = false;
  try { REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches; FINE = matchMedia('(pointer: fine)').matches; MOBILE = innerWidth < 861; } catch (e) {}
  var MEM = (navigator.deviceMemory || 4);
  var TIER = REDUCED ? 'C' : (MOBILE ? 'B' : (MEM >= 8 ? 'A' : 'B'));

  var CDN = {
    three: 'https://cdn.jsdelivr.net/npm/three@0.158.0/build/three.min.js',
    gsap: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js',
    st: 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js'
  };

  var S = {
    hero: null, silk: null, cursor: null, sound: null,
    chapters: null, stories: null, progressRAF: 0, dustRAF: 0,
    booted: false, gsapReady: false
  };

  /* ---------------- helpers ---------------- */
  function webglOK() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl') || c.getContext('experimental-webgl'))); }
    catch (e) { return false; }
  }
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script'); s.src = src; s.async = true;
      s.onload = res; s.onerror = function () { rej(new Error('cdn:' + src)); };
      document.head.appendChild(s);
    });
  }
  function onHome() { try { return ELV.Router.parse().path === '/'; } catch (e) { return false; } }
  function isAdmin() { try { return ELV.Router.parse().path.indexOf('/admin') === 0; } catch (e) { return false; } }
  function gold(c) { return c; }
  var GOLD = 0xc5a566, GOLD_L = 0xe0cda2, NAVY = 0x0a0f1c, NAVY_2 = 0x0d1526, PEARL = 0xf2f0ea;

  /* ================= PRELOADER — golden dust (2D, ultra light) ================= */
  function preloaderDust() {
    var pl = document.getElementById('preloader'); if (!pl) return;
    var cv = document.getElementById('pl-canvas'); if (!cv || REDUCED) return;
    var ctx = cv.getContext('2d'); if (!ctx) return;
    var W, H, parts = [], N = MOBILE ? 60 : 110;
    function size() { W = cv.width = cv.offsetWidth * Math.min(devicePixelRatio || 1, 1.5); H = cv.height = cv.offsetHeight * Math.min(devicePixelRatio || 1, 1.5); }
    size();
    for (var i = 0; i < N; i++) parts.push({
      x: Math.random() * W, y: Math.random() * H, r: .6 + Math.random() * 1.7,
      vy: -(.08 + Math.random() * .30), vx: (Math.random() - .5) * .16,
      a: .25 + Math.random() * .6, tw: Math.random() * Math.PI * 2
    });
    var t0 = performance.now();
    (function loop(now) {
      if (!document.body.contains(pl) || pl.dataset.done) { S.dustRAF = 0; return; }
      if (now - t0 > 62) { /* ~32fps */
        t0 = now; ctx.clearRect(0, 0, W, H);
        for (var i = 0; i < parts.length; i++) {
          var p = parts[i];
          p.x += p.vx; p.y += p.vy; p.tw += .045;
          if (p.y < -6) { p.y = H + 6; p.x = Math.random() * W; }
          if (p.x < -6) p.x = W + 6; if (p.x > W + 6) p.x = -6;
          var al = p.a * (.55 + .45 * Math.sin(p.tw));
          ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.2832);
          ctx.fillStyle = 'rgba(197,165,102,' + al.toFixed(3) + ')'; ctx.fill();
          if (p.r > 1.6) { ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 2.6, 0, 6.2832); ctx.fillStyle = 'rgba(224,205,162,' + (al * .10).toFixed(3) + ')'; ctx.fill(); }
        }
      }
      S.dustRAF = requestAnimationFrame(loop);
    })(t0);
  }

  /* ================= HERO — Three.js scene ================= */
  var HERO_VERT_PART = [
    'attribute float aSeed;',
    'uniform float uTime; uniform float uPix;',
    'varying float vA; varying float vSeed;',
    'void main(){',
    '  vec3 p = position;',
    '  p.y += sin(uTime*.14 + aSeed*6.2831)*.55;',
    '  p.x += sin(uTime*.10 + aSeed*12.0)*.42;',
    '  vec4 mv = modelViewMatrix * vec4(p,1.);',
    '  float dist = -mv.z;',
    '  gl_PointSize = (8.0 + aSeed*18.0) * uPix / max(dist,.6);',
    '  vA = (.30 + .55 * (0.5 + 0.5*sin(uTime*(0.6+aSeed*1.4) + aSeed*40.0)));',
    '  vSeed = aSeed;',
    '  gl_Position = projectionMatrix * mv;',
    '}'
  ].join('\n');
  var HERO_FRAG_PART = [
    'precision mediump float;',
    'varying float vA; varying float vSeed;',
    'void main(){',
    '  vec2 c = gl_PointCoord - .5;',
    '  float d = length(c);',
    '  if(d > .5) discard;',
    '  float core = smoothstep(.5, .06, d);',
    '  vec3 gold = vec3(.773,.647,.400); vec3 pearl = vec3(.949,.941,.918);',
    '  vec3 col = mix(gold, pearl, step(.86, vSeed));',
    '  float a = core * vA * (.5 + .5*core);',
    '  gl_FragColor = vec4(col, a);',
    '}'
  ].join('\n');

  var RIB_VERT = [
    'uniform float uTime; uniform float uAmp;',
    'varying vec3 vN; varying vec3 vPos; varying float vW;',
    'void main(){',
    '  vec3 p = position;',
    '  float w1 = sin(p.x*1.05 + uTime*.85);',
    '  float w2 = sin(p.x*2.20 - uTime*.62 + p.y*1.4);',
    '  float w3 = sin(p.y*3.10 + uTime*1.05);',
    '  float dz = (w1*.42 + w2*.20 + w3*.14) * uAmp;',
    '  p.z += dz;',
    '  float dx = cos(p.x*1.05 + uTime*.85)*1.05*.42 + cos(p.x*2.20 - uTime*.62 + p.y*1.4)*2.20*.20;',
    '  float dy = cos(p.y*3.10 + uTime*1.05)*3.10*.14 + cos(p.x*2.20 - uTime*.62 + p.y*1.4)*1.4*.20;',
    '  vN = normalize(vec3(-dx, -dy, 1.0));',
    '  vW = w1*.5 + w3*.5;',
    '  vPos = p;',
    '  gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.);',
    '}'
  ].join('\n');
  var RIB_FRAG = [
    'precision mediump float;',
    'uniform vec3 uCam; uniform float uTime;',
    'varying vec3 vN; varying vec3 vPos; varying float vW;',
    'void main(){',
    '  vec3 V = normalize(uCam - vPos);',
    '  vec3 L = normalize(vec3(.5,.8,.7));',
    '  vec3 H = normalize(L + V);',
    '  float spec = pow(max(dot(vN,H),0.0), 42.0);',
    '  float diff = max(dot(vN,L),0.0);',
    '  vec3 deep = vec3(.20,.15,.06); vec3 gold = vec3(.773,.647,.400); vec3 lite = vec3(.878,.804,.635);',
    '  vec3 col = mix(deep, gold, diff*.60 + .16);',
    '  col += lite * spec * .80;',
    '  col += gold * smoothstep(.5,1.0,vW) * .08;',
    '  float fres = pow(1.0 - max(dot(vN,V),0.0), 2.4);',
    '  col += vec3(.88,.78,.55) * fres * .26;',
    '  gl_FragColor = vec4(col, .58);',
    '}'
  ].join('\n');

  function disposeHero() {
    var h = S.hero; if (!h) return;
    try { h.io && h.io.disconnect(); h.ro && h.ro.disconnect(); cancelAnimationFrame(h.raf); h.renderer.dispose(); h.renderer.forceContextLoss && h.renderer.forceContextLoss(); } catch (e) {}
    S.hero = null;
  }

  function buildHero(canvas, THREE) {
    if (S.hero && S.hero.canvas === canvas) return;
    disposeHero();
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: TIER === 'A', powerPreference: 'high-performance' }); }
    catch (e) { canvas.style.display = 'none'; return; }
    var DPR = Math.min(window.devicePixelRatio || 1, TIER === 'A' ? 1.8 : 1.35);
    renderer.setPixelRatio(DPR);
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(42, 1, .1, 60);
    camera.position.set(0, .15, 8.2);

    scene.add(new THREE.AmbientLight(0x2a3450, .9));
    var key = new THREE.DirectionalLight(0xfff2d0, 1.05); key.position.set(2.5, 3.5, 4.5); scene.add(key);
    var rim = new THREE.PointLight(GOLD, .9, 22); rim.position.set(-3.4, -1.2, 2.4); scene.add(rim);

    /* golden particle field */
    var N = TIER === 'A' ? 2600 : 1100;
    var pos = new Float32Array(N * 3), seed = new Float32Array(N);
    for (var i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - .5) * 17;
      pos[i * 3 + 1] = (Math.random() - .5) * 9.5;
      pos[i * 3 + 2] = (Math.random() - .5) * 7 - 1.2;
      seed[i] = Math.random();
    }
    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    var pmat = new THREE.ShaderMaterial({
      vertexShader: HERO_VERT_PART, fragmentShader: HERO_FRAG_PART,
      uniforms: { uTime: { value: 0 }, uPix: { value: DPR * 13 } },
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
    });
    var points = new THREE.Points(pg, pmat); scene.add(points);

    /* silk ribbon */
    var segX = TIER === 'A' ? 150 : 96, segY = TIER === 'A' ? 18 : 12;
    var rg = new THREE.PlaneGeometry(13.5, 3.4, segX, segY);
    var rmat = new THREE.ShaderMaterial({
      vertexShader: RIB_VERT, fragmentShader: RIB_FRAG,
      uniforms: { uTime: { value: 0 }, uAmp: { value: .75 }, uCam: { value: camera.position } },
      side: THREE.DoubleSide, transparent: true, depthWrite: false
    });
    var ribbon = new THREE.Mesh(rg, rmat);
    ribbon.position.set(-2.9, -.75, -3.6); ribbon.rotation.z = .12;
    ribbon.scale.setScalar(.78);
    scene.add(ribbon);

    var group = new THREE.Group(); scene.add(group);

    if (TIER === 'A') {
      /* gilded knot sculpture */
      var kg = new THREE.TorusKnotGeometry(.62, .17, 170, 26);
      var km = new THREE.MeshPhongMaterial({ color: GOLD, specular: 0xfff4d8, shininess: 88, emissive: 0x241a08 });
      var knot = new THREE.Mesh(kg, km);
      knot.position.set(-3.5, .95, -1.7); knot.scale.setScalar(1.12);
      group.add(knot);
      /* glass shard */
      var gg = new THREE.IcosahedronGeometry(.52, 0);
      var gm = new THREE.MeshPhongMaterial({ color: 0xdfe6f2, specular: 0xffffff, shininess: 130, transparent: true, opacity: .16, side: THREE.DoubleSide });
      var shard = new THREE.Mesh(gg, gm);
      shard.position.set(4.6, -.9, -2.2); shard.rotation.set(.6, .4, .2);
      group.add(shard);
      /* second small gold shard */
      var sg = new THREE.OctahedronGeometry(.34, 0);
      var sm = new THREE.MeshPhongMaterial({ color: GOLD_L, specular: 0xffffff, shininess: 70, emissive: 0x1c1508 });
      var shard2 = new THREE.Mesh(sg, sm);
      shard2.position.set(-1.7, -1.5, -.8);
      group.add(shard2);
      S.hero.solids = { knot: knot, shard: shard, shard2: shard2 };
    }

    var mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    function onMove(e) { mouse.tx = (e.clientX / innerWidth - .5) * 2; mouse.ty = (e.clientY / innerHeight - .5) * 2; }
    if (FINE) window.addEventListener('pointermove', onMove, { passive: true });

    function size() {
      var r = canvas.getBoundingClientRect();
      var w = r.width || canvas.offsetWidth, h = r.height || canvas.offsetHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
    }
    size();
    var onResize = function () { size(); };
    window.addEventListener('resize', onResize);
    if (window.ResizeObserver) { try { S.hero.ro = new ResizeObserver(onResize); S.hero.ro.observe(canvas); } catch (e) {} }

    var t0 = performance.now(), running = true;
    function frame(now) {
      if (!running || !document.body.contains(canvas)) { S.hero.raf = 0; return; }
      if (!document.hidden) {
        var t = (now - t0) / 1000;
        var sy = Math.min(window.scrollY || 0, innerHeight * 1.4) / (innerHeight * 1.4);
        mouse.x += (mouse.tx - mouse.x) * .045;
        mouse.y += (mouse.ty - mouse.y) * .045;
        camera.position.x = mouse.x * .55;
        camera.position.y = .15 + mouse.y * -.32 + sy * 1.05;
        camera.position.z = 8.2 - sy * 2.1;
        camera.lookAt(0, sy * .5, -1.2);
        camera.rotation.z = mouse.x * .018;
        pmat.uniforms.uTime.value = t;
        rmat.uniforms.uTime.value = t;
        ribbon.rotation.y = Math.sin(t * .12) * .22 + mouse.x * .10;
        ribbon.rotation.x = Math.sin(t * .09) * .10 + sy * .35;
        if (S.hero.solids) {
          S.hero.solids.knot.rotation.y = t * .22; S.hero.solids.knot.rotation.x = Math.sin(t * .17) * .3;
          S.hero.solids.shard.rotation.y = t * .30; S.hero.solids.shard.rotation.z = t * .12;
          S.hero.solids.shard2.rotation.y = -t * .26; S.hero.solids.shard2.position.y = -1.5 + Math.sin(t * .5) * .22;
        }
        group.position.y = Math.sin(t * .3) * .06;
        renderer.render(scene, camera);
      }
      S.hero.raf = requestAnimationFrame(frame);
    }
    var io = new IntersectionObserver(function (en) {
      var vis = en[0].isIntersecting && onHome();
      if (vis && !S.hero.raf) { S.hero.raf = requestAnimationFrame(frame); }
      if (!vis && S.hero.raf) { cancelAnimationFrame(S.hero.raf); S.hero.raf = 0; }
    }, { threshold: .02 });
    io.observe(canvas);
    S.hero = { canvas: canvas, renderer: renderer, scene: scene, camera: camera, io: io, raf: 0, materials: [pmat, rmat], geometries: [pg, rg], onMove: onMove, onResize: onResize };
    S.hero.raf = requestAnimationFrame(frame);
  }

  /* ================= SILK BAND — fragment shader quad ================= */
  var SILK_FRAG = [
    'precision mediump float;',
    'uniform float uTime; uniform float uScroll; uniform vec2 uRes;',
    'varying vec2 vUv;',
    'void main(){',
    '  vec2 uv = vUv;',
    '  float w1 = sin(uv.x*7.5 + uTime*.55 + sin(uv.y*3.4 + uTime*.30)*1.05);',
    '  float w2 = sin(uv.x*13.5 - uTime*.38 + uv.y*6.0 + uScroll*2.4);',
    '  float w3 = sin((uv.x+uv.y)*14.0 + uTime*.22);',
    '  float flow = w1*.55 + w2*.30 + w3*.15;',
    '  float sheen = smoothstep(.30,.98, flow*.5+.5);',
    '  vec3 navyA = vec3(.043,.059,.110); vec3 navyB = vec3(.078,.118,.200);',
    '  vec3 base = mix(navyA, navyB, uv.y*.8 + flow*.10);',
    '  vec3 gold = vec3(.773,.647,.400); vec3 lite = vec3(.878,.804,.635);',
    '  vec3 col = base;',
    '  col += gold * sheen * .46;',
    '  col += lite * pow(sheen, 5.5) * .50;',
    '  float grain = fract(sin(dot(uv*uRes, vec2(12.9898,78.233))) * 43758.5453);',
    '  col += (grain-.5) * .022;',
    '  float mask = smoothstep(0.0,.14,uv.y) * smoothstep(1.0,.84,uv.y);',
    '  col = mix(vec3(.043,.059,.110), col, mask);',
    '  float edge = smoothstep(0.0,.06,uv.x)*smoothstep(1.0,.94,uv.x);',
    '  col *= edge;',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');
  var QUAD_VERT = 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }';

  function disposeSilk() {
    var s = S.silk; if (!s) return;
    try { s.io && s.io.disconnect(); cancelAnimationFrame(s.raf); s.renderer.dispose(); s.renderer.forceContextLoss && s.renderer.forceContextLoss(); } catch (e) {}
    S.silk = null;
  }
  function buildSilk(canvas, THREE) {
    if (S.silk && S.silk.canvas === canvas) return;
    disposeSilk();
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: false, powerPreference: 'low-power' }); }
    catch (e) { canvas.style.display = 'none'; return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.3));
    var scene = new THREE.Scene();
    var camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    var mat = new THREE.ShaderMaterial({
      vertexShader: QUAD_VERT, fragmentShader: SILK_FRAG,
      uniforms: { uTime: { value: 0 }, uScroll: { value: 0 }, uRes: { value: new THREE.Vector2(1, 1) } }
    });
    var quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat); scene.add(quad);
    function size() {
      var w = canvas.offsetWidth || 10, h = canvas.offsetHeight || 10;
      renderer.setSize(w, h, false);
      mat.uniforms.uRes.value.set(w, h);
    }
    size();
    window.addEventListener('resize', function () { if (S.silk && S.silk.canvas === canvas) size(); });
    var t0 = performance.now();
    function frame(now) {
      if (!document.body.contains(canvas)) { S.silk.raf = 0; return; }
      if (!document.hidden) {
        var t = (now - t0) / 1000;
        var r = canvas.getBoundingClientRect();
        var prog = Math.max(0, Math.min(1, 1 - (r.top + r.height * .4) / (innerHeight + r.height * .8)));
        mat.uniforms.uTime.value = t;
        mat.uniforms.uScroll.value = prog;
        renderer.render(scene, camera);
      }
      S.silk.raf = requestAnimationFrame(frame);
    }
    var io = new IntersectionObserver(function (en) {
      var vis = en[0].isIntersecting && onHome();
      if (vis && !S.silk.raf) S.silk.raf = requestAnimationFrame(frame);
      if (!vis && S.silk.raf) { cancelAnimationFrame(S.silk.raf); S.silk.raf = 0; }
    }, { threshold: .05 });
    io.observe(canvas);
    S.silk = { canvas: canvas, renderer: renderer, io: io, raf: 0, mat: mat };
    S.silk.raf = requestAnimationFrame(frame);
  }

  /* ================= SCROLL STORYTELLING (GSAP + ScrollTrigger) ================= */
  function disposeStories() {
    if (S.stories && window.gsap && window.ScrollTrigger) {
      try { S.stories.forEach(function (st) { st.kill && st.kill(); }); ScrollTrigger.getAll().forEach(function (t) { t.kill(); }); } catch (e) {}
    }
    S.stories = null;
  }
  function buildStories() {
    if (S.stories || !window.gsap || !window.ScrollTrigger || REDUCED || !onHome()) return;
    var gsap = window.gsap, ST = window.ScrollTrigger;
    gsap.registerPlugin(ST);
    var rtl = document.documentElement.dir === 'rtl';
    var DX = rtl ? 1 : -1; /* visual direction sign */
    var list = [];

    /* hero — cinematic dolly while pinned */
    var hero = document.querySelector('.hero');
    if (hero && S.hero) {
      var tl = gsap.timeline({
        scrollTrigger: { trigger: hero, start: 'top top', end: '+=130%', scrub: .6, pin: true, anticipatePin: 1 }
      });
      tl.to('.hero-copy', { yPercent: -26, opacity: .12, ease: 'power1.in' }, 0)
        .to('.hero-media img', { scale: 1.14, ease: 'none' }, 0)
        .to('.hero-seal', { rotate: 120 * DX, opacity: .25, ease: 'none' }, 0)
        .to('.hero-mark', { scale: 1.28, opacity: .06, ease: 'none' }, 0)
        .to('.hero-veil', { opacity: .55, ease: 'none' }, 0);
      list.push(tl.scrollTrigger);
    }

    /* collection cards — mask reveal + inner zoom */
    document.querySelectorAll('.collection-card').forEach(function (card, i) {
      var img = card.querySelector('img'); if (!img) return;
      var tw = gsap.fromTo(card, { clipPath: 'inset(0% 0% 100% 0%)', y: 44 },
        { clipPath: 'inset(0% 0% 0% 0%)', y: 0, duration: 1.05, delay: (i % 4) * .08, ease: 'power3.out',
          scrollTrigger: { trigger: card, start: 'top 88%' } });
      list.push(tw.scrollTrigger);
      var tw2 = gsap.fromTo(img, { scale: 1.18 }, { scale: 1, duration: 1.6, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 88%' } });
      list.push(tw2.scrollTrigger);
    });

    /* polo band — parallax media + frame draw */
    var poloMedia = document.querySelector('#home-polo .media img');
    if (poloMedia) {
      var tw3 = gsap.fromTo(poloMedia, { yPercent: rtl ? -9 : -9, scale: 1.12 }, { yPercent: 9, scale: 1.04, ease: 'none', scrollTrigger: { trigger: '#home-polo', start: 'top bottom', end: 'bottom top', scrub: .5 } });
      list.push(tw3.scrollTrigger);
    }

    /* brand statement — word breathing */
    var st2 = document.querySelector('.brand-statement h2');
    if (st2) {
      var words = st2.innerHTML.split(/(\s+)/);
      /* wrap non-tag words carefully: only plain text nodes carry fa words; keep <em> intact */
      var tw4 = gsap.fromTo(st2, { opacity: .18, letterSpacing: '.02em' }, { opacity: 1, letterSpacing: '0em', ease: 'power2.out', duration: 1.2, scrollTrigger: { trigger: '.brand-statement', start: 'top 78%' } });
      list.push(tw4.scrollTrigger);
    }

    /* lookbook — asymmetric cinematic reveals */
    document.querySelectorAll('.lookbook-grid figure').forEach(function (fig, i) {
      var img = fig.querySelector('img'); if (!img) return;
      var from = { clipPath: 'inset(12% 18% 12% 18%)', opacity: .25, scale: 1.08 };
      var tw5 = gsap.fromTo(fig, from, { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1, duration: 1.15, delay: (i % 4) * .07, ease: 'power3.out', scrollTrigger: { trigger: fig, start: 'top 90%' } });
      list.push(tw5.scrollTrigger);
      var tw6 = gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: fig, start: 'top bottom', end: 'bottom top', scrub: .6 } });
      list.push(tw6.scrollTrigger);
    });

    /* product grids — soft rise */
    document.querySelectorAll('.product-card').forEach(function (card, i) {
      var tw7 = gsap.fromTo(card, { y: 34, opacity: .0 }, { y: 0, opacity: 1, duration: .8, delay: (i % 8) * .05, ease: 'power2.out', scrollTrigger: { trigger: card, start: 'top 94%' } });
      list.push(tw7.scrollTrigger);
    });

    /* marquee — scroll-velocity drift */
    var track = document.querySelector('.marquee-track');
    if (track) {
      var tw8 = gsap.to(track, { xPercent: rtl ? 6 : -6, ease: 'none', scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: .8 } });
      list.push(tw8.scrollTrigger);
    }

    /* silk band copy */
    var silkCopy = document.querySelector('.silk-copy');
    if (silkCopy) {
      var tw9 = gsap.fromTo(silkCopy, { y: 46, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power2.out', scrollTrigger: { trigger: '#home-silk', start: 'top 70%' } });
      list.push(tw9.scrollTrigger);
    }
    S.stories = list;
    ST.refresh();
  }

  /* ================= CUSTOM CURSOR + MAGNETIC ================= */
  function buildCursor() {
    if (!FINE || MOBILE || REDUCED || S.cursor) return;
    var dot = document.createElement('div'); dot.className = 'cur-dot';
    var ring = document.createElement('div'); ring.className = 'cur-ring';
    var label = document.createElement('span'); label.className = 'cur-label';
    ring.appendChild(label);
    document.body.appendChild(dot); document.body.appendChild(ring);
    document.body.classList.add('cur-on');
    var x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y, seen = false;
    document.addEventListener('pointermove', function (e) {
      x = e.clientX; y = e.clientY;
      if (!seen) { seen = true; rx = x; ry = y; dot.style.opacity = 1; ring.style.opacity = 1; }
    }, { passive: true });
    document.addEventListener('pointerover', function (e) {
      var t = e.target;
      var media = t.closest && (t.closest('.product-card') || t.closest('.collection-card') || t.closest('.lookbook-grid figure') || t.closest('.hero'));
      var link = t.closest && t.closest('a, button, [role="button"], .link-u, input, textarea, select, label');
      var admin = isAdmin();
      ring.classList.toggle('is-media', !!media && !link && !admin);
      ring.classList.toggle('is-link', !!link && !admin);
      ring.classList.toggle('is-hidden', admin);
      dot.classList.toggle('is-hidden', admin);
      if (media && !link && !admin) label.textContent = ELV.t('cin.explore');
    }, { passive: true });
    /* magnetic buttons */
    document.addEventListener('pointermove', function (e) {
      var b = e.target.closest && e.target.closest('.btn--gold, .btn--primary, .hero-scroll');
      document.querySelectorAll('.mg-active').forEach(function (el) { el.classList.remove('mg-active'); el.style.transform = ''; });
      if (b && !isAdmin()) {
        var r = b.getBoundingClientRect();
        var dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
        b.classList.add('mg-active');
        b.style.transform = 'translate(' + (dx * .16).toFixed(1) + 'px,' + (dy * .18).toFixed(1) + 'px)';
      }
    }, { passive: true });
    (function loop() {
      rx += (x - rx) * .16; ry += (y - ry) * .16;
      dot.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      ring.style.transform = 'translate(' + rx + 'px,' + ry + 'px)';
      S.cursor = requestAnimationFrame(loop);
    })();
  }

  /* ================= SCROLL PROGRESS HAIRLINE + CHAPTER RAIL ================= */
  function chrome() {
    var bar = document.createElement('div'); bar.id = 'cin-progress'; document.body.appendChild(bar);
    var tick = false;
    window.addEventListener('scroll', function () {
      if (tick) return; tick = true;
      requestAnimationFrame(function () {
        tick = false;
        var h = document.documentElement.scrollHeight - innerHeight;
        var p = h > 0 ? (window.scrollY / h) : 0;
        bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      });
    }, { passive: true });

    var rail = document.createElement('nav'); rail.id = 'chapter-rail'; rail.setAttribute('aria-label', 'Chapters');
    var map = [
      ['.hero', 'cin.ch1'], ['#home-polo', 'cin.ch2'], ['#home-feat', 'cin.ch3'],
      ['#home-silk', 'cin.ch4'], ['.brand-statement', 'cin.ch5'], ['.lookbook-grid', 'cin.ch6']
    ];
    map.forEach(function (m) {
      var a = document.createElement('a'); a.href = 'javascript:void(0)';
      a.setAttribute('data-target', m[0]); a.setAttribute('aria-label', ELV.t(m[1]));
      a.title = ELV.t(m[1]);
      a.addEventListener('click', function () {
        var el = document.querySelector(m[0]); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      rail.appendChild(a);
    });
    document.body.appendChild(rail);
    var io = new IntersectionObserver(function (ens) {
      ens.forEach(function (en) {
        if (!en.isIntersecting) return;
        var sel = '[data-target="' + cssSel(en.target) + '"]';
        var cur = rail.querySelector(sel);
        if (cur) { rail.querySelectorAll('a').forEach(function (x) { x.classList.remove('on'); }); cur.classList.add('on'); }
      });
    }, { threshold: .3 });
    function cssSel(el) {
      for (var i = 0; i < map.length; i++) { try { if (el.matches(map[i][0])) return map[i][0].replace(/"/g, '\\"'); } catch (e) {} }
      return '';
    }
    map.forEach(function (m) { var el = document.querySelector(m[0]); if (el) io.observe(el); });
    function sync() {
      var show = onHome() && !isAdmin() && innerWidth > 860;
      rail.style.display = show ? '' : 'none';
      bar.style.display = isAdmin() ? 'none' : '';
    }
    sync();
    S.chapters = { rail: rail, sync: sync };
  }

  /* ================= AMBIENT SOUND (opt-in WebAudio) ================= */
  function buildSound() {
    var st = ELV.store.get('prefs', {}).elvSound === true;
    var api = {
      ctx: null, master: null, on: false,
      start: function () {
        if (this.ctx) { this.ctx.resume && this.ctx.resume(); this.on = true; return; }
        var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        var ctx = new AC(); this.ctx = ctx;
        var master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
        this.master = master;
        /* warm pad: A2 + E3 + gentle fifth, filtered */
        [[110, .045], [164.81, .032], [220, .02]].forEach(function (f) {
          var o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f[0];
          var g = ctx.createGain(); g.gain.value = f[1];
          var lfo = ctx.createOscillator(); lfo.frequency.value = .07 + Math.random() * .05;
          var lg = ctx.createGain(); lg.gain.value = f[1] * .5;
          lfo.connect(lg); lg.connect(g.gain);
          var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 760;
          o.connect(g); g.connect(lp); lp.connect(master);
          o.start(); lfo.start();
        });
        /* air: filtered noise, very low */
        var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * .12;
        var nz = ctx.createBufferSource(); nz.buffer = buf; nz.loop = true;
        var nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 620; nf.Q.value = .6;
        var ng = ctx.createGain(); ng.gain.value = .05;
        nz.connect(nf); nf.connect(ng); ng.connect(master); nz.start();
        this.on = true;
      },
      set: function (on) {
        this.on = !!on;
        if (this.on) this.start();
        if (this.master && this.ctx) {
          var g = this.master.gain, ctx = this.ctx;
          g.cancelScheduledValues(ctx.currentTime);
          g.setTargetAtTime(this.on ? .85 : 0, ctx.currentTime, .8);
        }
        if (!this.on && this.ctx) { /* keep ctx, silence */ }
        var prefs = ELV.store.get('prefs', {}); prefs.elvSound = this.on; ELV.store.set('prefs', prefs);
        syncBtn();
      },
      tick: function () {
        if (!this.on || !this.ctx) return;
        var ctx = this.ctx, t = ctx.currentTime;
        var o = ctx.createOscillator(); o.type = 'triangle';
        o.frequency.setValueAtTime(1180, t); o.frequency.exponentialRampToValueAtTime(560, t + .11);
        var g = ctx.createGain(); g.gain.setValueAtTime(.035, t); g.gain.exponentialRampToValueAtTime(.0001, t + .16);
        o.connect(g); g.connect(this.master || ctx.destination);
        o.start(t); o.stop(t + .18);
      }
    };
    function syncBtn() {
      var b = document.getElementById('sound-btn');
      if (!b) return;
      var on = api.on;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.innerHTML = ELV.icon(on ? 'soundOn' : 'soundOff');
      b.classList.toggle('is-on', on);
    }
    S.sound = api; S.soundSync = syncBtn;
    syncBtn();
    return api;
  }
  function soundToggle(btn) {
    if (!S.sound) buildSound();
    var next = !S.sound.on;
    S.sound.set(next);
    try {
      if (btn && btn.classList.contains('m-sub')) btn.textContent = ELV.t(next ? 'cin.soundStateOn' : 'cin.soundStateOff');
      ELV.toast(next ? ELV.t('cin.soundOn') : ELV.t('cin.soundOff'), 'ok');
    } catch (e) {}
    return false;
  }

  /* ================= INIT / ROUTE ================= */
  function ensureHero() {
    var canvas = document.getElementById('hero-webgl');
    if (!canvas) { if (S.hero) disposeHero(); return; }
    if (S.hero && S.hero.canvas === canvas) return;
    if (TIER === 'C' || !webglOK()) { canvas.style.display = 'none'; return; }
    if (window.THREE) { buildHero(canvas, window.THREE); return; }
    loadScript(CDN.three).then(function () {
      if (document.body.contains(canvas)) buildHero(canvas, window.THREE);
    }).catch(function () { canvas.style.display = 'none'; });
  }
  function ensureSilk() {
    var canvas = document.getElementById('silk-webgl');
    if (!canvas) { if (S.silk) disposeSilk(); return; }
    if (S.silk && S.silk.canvas === canvas) return;
    if (TIER === 'C' || !webglOK() || innerWidth < 640) { canvas.style.display = 'none'; return; }
    if (window.THREE) { buildSilk(canvas, window.THREE); return; }
    loadScript(CDN.three).then(function () {
      if (document.body.contains(canvas) && !S.silk) buildSilk(canvas, window.THREE);
    }).catch(function () { canvas.style.display = 'none'; });
  }
  function ensureStories() {
    if (!onHome() || REDUCED) return;
    if (window.gsap && window.ScrollTrigger) { buildStories(); return; }
    Promise.all([loadScript(CDN.gsap), loadScript(CDN.st)]).then(function () {
      if (onHome()) buildStories();
    }).catch(function () {});
  }

  function init() {
    if (S.booted) return; S.booted = true;
    preloaderDust();
    buildSound();
    buildCursor();
    /* keep sound button icon in sync after every header render */
    try {
      var origRender = ELV.Header.render.bind(ELV.Header);
      ELV.Header.render = function () { var r = origRender(); if (S.soundSync) S.soundSync(); return r; };
      /* toasts trigger a soft tick */
      var origToast = ELV.toast.bind(ELV);
      ELV.toast = function (msg, type) { var r = origToast(msg, type); if (type === 'ok' && S.sound && S.sound.tick) S.sound.tick(); return r; };
      /* locale switches re-render the view — rebind cinema to fresh canvases */
      var origRerender = ELV.Router.rerender.bind(ELV.Router);
      ELV.Router.rerender = function () { var r = origRerender(); onRoute(); return r; };
    } catch (e) {}
    chrome();
    if (onHome()) { ensureHero(); ensureSilk(); ensureStories(); }
    /* hero dust fallback for tier C */
    if (TIER === 'C') { var d = document.querySelector('.hero-dust'); if (d) d.classList.add('is-live'); }
  }

  function onRoute() {
    if (!S.booted) return;
    if (S.chapters && S.chapters.sync) S.chapters.sync();
    if (onHome()) {
      ensureHero(); ensureSilk();
      disposeStories(); /* view was wiped; rebuild after paint */
      requestAnimationFrame(function () { ensureStories(); });
    } else {
      disposeStories();
    }
  }

  window.addEventListener('pagehide', function () {
    if (S.hero && S.hero.raf) { cancelAnimationFrame(S.hero.raf); S.hero.raf = 0; }
    if (S.silk && S.silk.raf) { cancelAnimationFrame(S.silk.raf); S.silk.raf = 0; }
  });
  document.addEventListener('visibilitychange', function () {
    /* frames self-guard on document.hidden; nothing needed here */
  });

  return { init: init, onRoute: onRoute, soundToggle: soundToggle, tier: function () { return TIER; } };
})();
