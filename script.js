(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window;
  var VER = (function () { var s = d.currentScript && d.currentScript.src || ''; var m = s.match(/[?&]v=([^&]+)/); return m ? m[1] : '1'; })();
  var qs = new URLSearchParams(location.search);
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); };
  var RM = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqDesk = w.matchMedia('(min-width: 900px)');
  var hasG = !!w.gsap, gsap = w.gsap, ST = w.ScrollTrigger;
  var hero = $('#hero'), hdr = $('#hdr'), lenis = null;
  var PHONE = '77078520076';

  /* ---------- время Астаны (UTC+5) ---------- */
  function astanaMinutes() {
    var t = qs.get('t');
    if (t && /^\d{1,2}[:.]\d{2}$/.test(t)) { var p = t.split(/[:.]/); return ((+p[0] % 24) * 60 + (+p[1] % 60)); }
    var n = new Date(Date.now() + 5 * 3600e3);
    return n.getUTCHours() * 60 + n.getUTCMinutes();
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  /* рассрочка Kaspi 0-0-24 действует по 31.12.2026 включительно, дальше блок и упоминания скрываются сами */
  if (Date.now() >= Date.UTC(2026, 11, 31, 19, 0, 0)) root.classList.add('kaspi-off');
  /* сезон ставит короткий скрипт в <head> по дате Астаны, ?s=summer - посмотреть другой; у каждого сезона свой световой день */
  var season = root.getAttribute('data-season') || 'winter';
  var LIGHT = { winter: [510, 1050], spring: [330, 1185], summer: [270, 1230], autumn: [405, 1095] }[season];
  function tick() {
    var m = astanaMinutes();
    var open = m >= 600 || m < 120;
    var day = m >= LIGHT[0] && m < LIGHT[1];
    if (hero) { hero.setAttribute('data-phase', day ? 'day' : 'night'); hero.setAttribute('data-open', open ? '1' : '0'); }
    $$('[data-status]').forEach(function (el) { el.classList.toggle('is-closed', !open); el.classList.toggle('is-late', open && (m >= 1200 || m < 120)); });
    $$('[data-clock]').forEach(function (el) { el.textContent = pad(Math.floor(m / 60)) + ':' + pad(m % 60); });
    var now = ((m - 600 + 1440) % 1440) / 960;
    $$('[data-dayscale]').forEach(function (el) {
      el.classList.toggle('is-closed', !open);
      if (open) el.style.setProperty('--now', Math.min(1, Math.max(0, now)).toFixed(4));
    });
    if (hdr) hdr.classList.toggle('is-day', day);
  }
  tick(); setInterval(tick, 20000);

  /* ---------- WhatsApp ---------- */
  var HI = 'Здравствуйте! ';
  function waText(el) {
    var k = el.getAttribute('data-wa'), n = el.getAttribute('data-wa-name') || '';
    switch (k) {
      case 'cons': return HI + 'Хочу записаться на бесплатную консультацию в HOT ICE Dental.';
      case 'svc': return HI + 'Хочу записаться в HOT ICE Dental.\nУслуга: ' + n;
      case 'doc': return HI + 'Хочу записаться в HOT ICE Dental.\nВрач: ' + n;
      case 'kid': return HI + 'Хочу записать ребёнка на приём в HOT ICE Dental.';
      case 'pay': return HI + 'Подскажите условия рассрочки Kaspi 0-0-24 в HOT ICE Dental.';
      case 'cost': return HI + 'Хочу уточнить стоимость лечения в HOT ICE Dental.';
      default: return HI + 'Хочу записаться на приём в HOT ICE Dental.';
    }
  }
  function waUrl(text) { return 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(text); }
  function setWa() { $$('a[data-wa]').forEach(function (a) { a.href = waUrl(waText(a)); }); }
  setWa();

  /* ---------- язык ---------- */
  var RU = null, lang = 'ru', metaD = $('meta[name="description"]'), menu = $('#menu');
  function snapshotRu() {
    if (RU) return; RU = { 'meta.title': d.title, 'meta.desc': metaD ? metaD.content : '' };
    $$('[data-i18n]').forEach(function (el) { var k = el.getAttribute('data-i18n'); if (!(k in RU)) RU[k] = el.innerHTML; });
    $$('[data-i18n-ph]').forEach(function (el) { RU[el.getAttribute('data-i18n-ph')] = el.getAttribute('placeholder') || ''; });
  }
  function applyLang(l) {
    snapshotRu();
    var dict = l === 'kk' ? (w.SITE_KK || {}) : RU;
    $$('[data-i18n]').forEach(function (el) { var v = dict[el.getAttribute('data-i18n')]; if (v != null) el.innerHTML = v; });
    $$('[data-i18n-ph]').forEach(function (el) { var v = dict[el.getAttribute('data-i18n-ph')]; if (v != null) el.setAttribute('placeholder', v); });
    lang = l; root.lang = l;
    d.title = l === 'kk' && dict['meta.title'] || RU['meta.title'];
    if (metaD) metaD.content = l === 'kk' && dict['meta.desc'] || RU['meta.desc'];
    if (menu) d.body.classList.toggle('is-kk', l === 'kk');
    $$('[data-lang]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-lang') === l ? 'true' : 'false'); });
    setWa(); moveMark();
    if (ST) ST.refresh();
  }
  var kkLoading = null;
  function loadKk() {
    if (w.SITE_KK) return Promise.resolve();
    if (kkLoading) return kkLoading;
    kkLoading = new Promise(function (res, rej) {
      var s = d.createElement('script'); s.src = 'assets/lang/kk.js?v=' + VER; s.onload = res; s.onerror = rej; d.head.appendChild(s);
    });
    return kkLoading;
  }
  function setLang(l, save) {
    if (save) { try { localStorage.setItem('lang', l); } catch (e) {} }
    if (l === 'kk') loadKk().then(function () { applyLang('kk'); }).catch(function () {});
    else if (lang !== 'ru') applyLang('ru');
  }
  $$('[data-lang]').forEach(function (b) { b.addEventListener('click', function () { setLang(b.getAttribute('data-lang'), true); }); });
  (function () {
    var q = qs.get('lang'), st = null;
    try { st = localStorage.getItem('lang'); } catch (e) {}
    var l = (q === 'kk' || q === 'ru') ? q : (st === 'kk' ? 'kk' : 'ru');
    if (l === 'kk') setLang('kk', false);
  })();

  /* ---------- плавная прокрутка ---------- */
  if (w.Lenis && !RM) {
    lenis = new w.Lenis({ duration: 1.05, smoothWheel: true });
    if (hasG && ST) { lenis.on('scroll', ST.update); gsap.ticker.add(function (t) { lenis.raf(t * 1000); }); gsap.ticker.lagSmoothing(0); }
    else { (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0); }
  }
  if (hasG && ST) gsap.registerPlugin(ST);
  function hh() { return hdr ? hdr.offsetHeight : 0; }
  function goTo(el) {
    var off = -(hh() + 16);
    if (lenis) lenis.scrollTo(el, { offset: off, duration: 1.1 });
    else w.scrollTo({ top: el.getBoundingClientRect().top + w.pageYOffset + off, behavior: RM ? 'auto' : 'smooth' });
  }
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]'); if (!a) return;
    var id = a.getAttribute('href').slice(1);
    var t = id ? d.getElementById(id) : null; if (!t) return;
    e.preventDefault();
    closeMenu();
    if (id === 'top') { lenis ? lenis.scrollTo(0) : w.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (t.tagName === 'DETAILS' && !t.open) openGroup(t, true);
    setTimeout(function () { goTo(t); }, 30);
    try { history.replaceState(null, '', '#' + id); } catch (er) {}
  });

  /* ---------- шапка, меню, панель ---------- */
  var burger = $('.burger'), mbar = $('#mbar');
  function closeMenu() {
    if (!menu || menu.hidden) return;
    menu.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); d.body.classList.remove('menu-open');
    if (lenis) lenis.start(); d.body.style.overflow = '';
    setTimeout(function () { if (!menu.classList.contains('is-open')) menu.hidden = true; }, 300);
  }
  function openMenu() {
    menu.hidden = false; menu.offsetHeight; menu.classList.add('is-open'); burger.setAttribute('aria-expanded', 'true'); d.body.classList.add('menu-open');
    if (lenis) lenis.stop(); d.body.style.overflow = 'hidden';
  }
  if (burger) burger.addEventListener('click', function () { burger.getAttribute('aria-expanded') === 'true' ? closeMenu() : openMenu(); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  w.addEventListener('resize', function () { if (w.innerWidth > 1259) closeMenu(); });
  if (menu) menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeMenu(); });

  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = w.pageYOffset, vh = w.innerHeight;
      if (hdr) hdr.classList.toggle('is-solid', y > 30 || !mqDesk.matches);
      if (mbar) mbar.classList.toggle('is-on', y > vh * 0.5);
      navActive(vh);
    });
  }
  w.addEventListener('scroll', onScroll, { passive: true });
  w.addEventListener('resize', onScroll);

  /* ---------- подбор ---------- */
  var tabs = $$('.pick__tab');
  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var i = tab.getAttribute('data-pick');
      tabs.forEach(function (t) { var on = t === tab; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on ? 'true' : 'false'); });
      $$('.pick__panel').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-panel') === i); });
      $$('.pick__photo img').forEach(function (p) { p.classList.toggle('is-on', p.getAttribute('data-photo') === i); });
    });
  });

  /* ---------- прайс ---------- */
  var groups = $$('.pgroup'), navA = $$('.pnav__a'), mark = $('.pnav__mark'), activeNav = null;
  function refreshSoon() { if (ST) setTimeout(function () { ST.refresh(); }, 60); }
  function openGroup(g, instant) {
    var body = $('.pgroup__body', g);
    g.open = true;
    if (instant || RM || !hasG) { refreshSoon(); return; }
    gsap.fromTo(body, { height: 0, opacity: 0 }, { height: body.scrollHeight, opacity: 1, duration: .5, ease: 'power3.out', clearProps: 'height,opacity', onComplete: refreshSoon });
    gsap.from($$('.rows li', body).slice(0, 14), { opacity: 0, y: 10, duration: .4, stagger: .025, ease: 'power2.out', clearProps: 'all' });
  }
  function closeGroup(g) {
    var body = $('.pgroup__body', g);
    if (RM || !hasG) { g.open = false; refreshSoon(); return; }
    gsap.to(body, { height: 0, opacity: 0, duration: .35, ease: 'power2.inOut', onComplete: function () { g.open = false; gsap.set(body, { clearProps: 'height,opacity' }); refreshSoon(); } });
  }
  groups.forEach(function (g) {
    $('summary', g).addEventListener('click', function (e) { e.preventDefault(); g.open ? closeGroup(g) : openGroup(g); });
  });
  function moveMark() {
    if (!mark || !activeNav) return;
    mark.style.transform = 'translateY(' + activeNav.offsetTop + 'px)'; mark.style.height = activeNav.offsetHeight + 'px';
  }
  function navActive(vh) {
    if (!navA.length || !mqDesk.matches) return;
    var cur = groups[0];
    groups.forEach(function (g) { if (g.getBoundingClientRect().top < vh * 0.42) cur = g; });
    var a = navA.filter(function (x) { return x.getAttribute('href') === '#' + cur.id; })[0];
    if (a && a !== activeNav) { navA.forEach(function (x) { x.classList.toggle('is-on', x === a); }); activeNav = a; moveMark(); }
  }

  /* ---------- шаги ---------- */
  /* один таймер ведёт всё сразу: кружок, линию, заголовок, фото и подпись */
  var stepEls = $$('.step'), stepLine = $('.steps__line i'), stepImgs = $$('#stepPh img'), stepCaps = $$('#stepCap > span');
  (function () {
    if (!stepEls.length || stepImgs.length !== stepEls.length) return;
    var HOLD = 3500, cur = 0, timer = 0, seen = false, held = false;
    var calm = w.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in w);
    function linePos(i) { return Math.min(1, (stepEls[i].offsetTop - stepEls[0].offsetTop) / (stepLine.offsetHeight || 1)); }
    function line(i, run) {
      stepLine.style.transition = 'none'; stepLine.style.setProperty('--p', linePos(i).toFixed(4));
      if (!run || i === stepEls.length - 1) return;
      void stepLine.offsetWidth;
      stepLine.style.transition = 'transform ' + HOLD + 'ms linear'; stepLine.style.setProperty('--p', linePos(i + 1).toFixed(4));
    }
    function show(i) {
      if (i !== cur) stepImgs.forEach(function (x, k) { x.classList.toggle('was', k === cur); x.classList.toggle('is-on', k === i); });
      cur = i;
      stepCaps.forEach(function (x, k) { x.classList.toggle('is-on', k === i); });
      stepEls.forEach(function (x, k) { x.classList.toggle('is-on', k <= i); x.classList.toggle('is-cur', k === i); });
      clearTimeout(timer);
      var run = seen && !held && !calm && !d.hidden;
      line(i, run);
      if (run) timer = setTimeout(function () { show((cur + 1) % stepEls.length); }, HOLD);
    }
    stepEls.forEach(function (s, i) {
      s.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { held = true; show(i); } });
      s.addEventListener('click', function () { held = true; show(i); });
    });
    $('#steps').addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') { held = false; show(cur); } });
    d.addEventListener('visibilitychange', function () { show(cur); });
    w.addEventListener('resize', function () { if (!timer || held) line(cur, false); });
    if ('IntersectionObserver' in w) {
      new IntersectionObserver(function (en, ob) { if (en[0].isIntersecting) { stepImgs.forEach(function (x) { x.loading = 'eager'; }); ob.disconnect(); } }, { rootMargin: '900px' }).observe($('#stepPh'));
      new IntersectionObserver(function (en) { var v = en[en.length - 1].isIntersecting; if (v !== seen) { seen = v; show(cur); } }, { threshold: 0.5 }).observe($('#stepPh'));
    }
    show(0);
  })();

  /* ---------- раскрытия ---------- */
  $$('.head').forEach(function (h) { $$(':scope > *', h).forEach(function (el, i) { el.classList.add('rv'); el.style.transitionDelay = (i * 0.08) + 's'; }); });
  $$('.pay__bars i').forEach(function (b, i) { b.style.setProperty('--i', i); });
  var revs = $$('.rv, .wedge:not(path), .pay__bars');
  if ('IntersectionObserver' in w && !RM) {
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { var t = e.target; t.classList.add('is-in'); io.unobserve(t); if (t.classList.contains('wedge')) setTimeout(function () { t.classList.add('is-done'); }, 1400); } });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.12 });
    revs.forEach(function (el) { io.observe(el); });
  } else revs.forEach(function (el) { el.classList.add('is-in'); });

  /* ---------- форма ---------- */
  var form = $('#leadForm');
  if (form) {
    var ph = form.elements.phone;
    ph.addEventListener('input', function () {
      var v = ph.value.replace(/\D/g, ''); if (!v) { ph.value = ''; return; }
      var plus = ph.value.trim()[0] === '+';
      if (!plus && v.length === 10 && v[0] === '7') v = '7' + v;
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v[0] !== '7') v = '7' + v;
      if (v[1] === '8' || (v.length > 11 && v[1] === '7' && v[2] === '7')) v = '7' + v.slice(2);
      v = v.slice(0, 11);
      var o = '+7'; if (v.length > 1) o += ' ' + v.slice(1, 4); if (v.length > 4) o += ' ' + v.slice(4, 7); if (v.length > 7) o += ' ' + v.slice(7, 9); if (v.length > 9) o += ' ' + v.slice(9, 11);
      ph.value = o;
    });
    ph.addEventListener('focus', function () { if (!ph.value) ph.value = '+7 '; });
    ph.addEventListener('blur', function () { if (ph.value.replace(/\D/g, '').length < 2) ph.value = ''; });
    $$('input', form).forEach(function (i) { i.addEventListener('input', function () { i.closest('.fld').classList.remove('is-err'); i.removeAttribute('aria-invalid'); }); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = form.elements.name, ok = true;
      [[name, name.value.trim().length > 1], [ph, ph.value.replace(/\D/g, '').length >= 11]].forEach(function (p) {
        p[0].closest('.fld').classList.toggle('is-err', !p[1]); p[0].setAttribute('aria-invalid', p[1] ? 'false' : 'true'); if (!p[1] && ok) { ok = false; p[0].focus(); }
      });
      if (!ok) return;
      var txt = HI + 'Заявка с сайта HOT ICE Dental.\nИмя: ' + name.value.trim() + '\nТелефон: ' + ph.value + '\nОбращение: ' + form.elements.what.value;
      var tm = form.elements.time.value.trim(); if (tm) txt += '\nУдобное время: ' + tm;
      w.open(waUrl(txt), '_blank', 'noopener');
      fireConv('form');
      var okMsg = $('.form__ok', form); if (okMsg) okMsg.hidden = false;
    });
  }

  /* ---------- зум лицензии ---------- */
  var zoom = $('#zoom');
  if (zoom && zoom.showModal) {
    $$('[data-zoom]').forEach(function (b) { b.addEventListener('click', function () { $('img', zoom).src = b.getAttribute('data-zoom'); $('img', zoom).alt = $('img', b).alt; zoom.showModal(); }); });
    zoom.addEventListener('click', function (e) { if (e.target === zoom || e.target.closest('.zoom__x')) zoom.close(); });
  }

  /* ---------- в воздухе: снег, лепестки, пух и светлячки, листья ---------- */
  function Snow(cv, opt) {
    if (!cv || RM) return null;
    var ctx = cv.getContext('2d'), W = 0, H = 0, fl = [], run = false, raf = 0, dpr = Math.min(w.devicePixelRatio || 1, 1.5), last = 0;
    function size() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height; if (!W || !H) return;
      cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.min(opt.max || 200, Math.round(W * H / 8500)); fl = [];
      if (season !== 'winter') n = Math.max(season === 'summer' ? 14 : 9, Math.round(n * (season === 'spring' ? .15 : .2)));
      for (var i = 0; i < n; i++) fl.push(mk(true));
    }
    function mk(any) { var z = Math.random(); return { c: Math.floor(Math.random() * 3), k: Math.random(), y0: Math.random() * H, x: Math.random() * W, y: any ? Math.random() * H : -6, r: .6 + z * 2.1, v: 14 + z * 42, a: .25 + z * .65, ph: Math.random() * 6.28, sw: 6 + Math.random() * 14 }; }
    function frame(t) {
      if (!run) return; raf = requestAnimationFrame(frame);
      var dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
      ctx.clearRect(0, 0, W, H);
      if (season !== 'winter') { drift(dt); return; }
      var gl = opt.glow ? opt.glow() : null;
      for (var i = 0; i < fl.length; i++) {
        var f = fl[i]; f.y += f.v * dt; f.ph += dt; f.x += Math.sin(f.ph) * f.sw * dt + 5 * dt;
        if (f.y > H + 6) { fl[i] = mk(false); continue; } if (f.x > W + 6) f.x = -6;
        var warm = 0;
        if (gl) { var dx = f.x - gl.x, dy = f.y - gl.y, q = Math.sqrt(dx * dx + dy * dy) / gl.r; if (q < 1) warm = 1 - q; }
        ctx.globalAlpha = Math.min(1, f.a + warm * .5);
        ctx.fillStyle = warm > .08 ? 'rgb(255,' + Math.round(255 - warm * 60) + ',' + Math.round(255 - warm * 150) + ')' : '#fff';
        ctx.beginPath(); ctx.arc(f.x, f.y, f.r + warm * .5, 0, 6.283); ctx.fill();
      }
    }
    var TONE = { spring: ['#FFFFFF', '#FBD3DF', '#F4AFC6'], autumn: ['#E99B37', '#D0682A', '#F4C04E'] }[season];
    function drift(dt) {
      var night = !opt.hero || hero.getAttribute('data-phase') === 'night';
      for (var i = 0; i < fl.length; i++) {
        var f = fl[i]; f.ph += dt;
        if (season === 'summer' && night) {
          // светлячок: медленно кружит и то вспыхивает, то гаснет
          var x = f.x + Math.sin(f.ph * .35 + f.k * 6) * 34, y = H * .45 + f.y0 * .5 + Math.cos(f.ph * .5) * 16;
          var g = Math.pow(Math.max(0, Math.sin(f.ph * (.7 + f.k * .5))), 2), R = 9 + f.k * 6;
          if (g < .02) continue;
          var gr = ctx.createRadialGradient(x, y, 0, x, y, R);
          gr.addColorStop(0, 'rgba(255,246,190,1)'); gr.addColorStop(.22, 'rgba(236,240,130,.8)'); gr.addColorStop(1, 'rgba(200,230,110,0)');
          ctx.globalAlpha = g; ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R, 0, 6.283); ctx.fill();
          continue;
        }
        var fluff = season === 'summer';
        f.y += (fluff ? 7 + f.k * 9 : 16 + f.k * 22) * dt; f.x += (Math.sin(f.ph * .9) * (fluff ? 12 : 26) + 9) * dt;
        if (f.y > H + 10) { fl[i] = mk(false); continue; } if (f.x > W + 10) f.x = -10;
        ctx.globalAlpha = fluff ? .75 : night ? .7 : .95;
        ctx.fillStyle = fluff ? '#fff' : TONE[f.c];
        ctx.save(); ctx.translate(f.x, f.y);
        if (fluff) { ctx.beginPath(); ctx.arc(0, 0, 1.2 + f.k, 0, 6.283); ctx.fill(); }
        else {
          // лист или лепесток: вращается и переворачивается ребром
          var L = season === 'autumn' ? 5 + f.k * 3 : 3 + f.k * 1.8;
          ctx.rotate(f.ph * (.5 + f.k) + f.k * 6); ctx.scale(1, .35 + .65 * Math.abs(Math.sin(f.ph * 1.3)));
          ctx.beginPath(); ctx.moveTo(-L, 0); ctx.quadraticCurveTo(0, -L * .9, L, 0); ctx.quadraticCurveTo(0, L * .9, -L, 0); ctx.fill();
        }
        ctx.restore();
      }
    }
    size(); var rt; w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    return { start: function () { if (run) return; run = true; last = performance.now(); raf = requestAnimationFrame(frame); }, stop: function () { run = false; cancelAnimationFrame(raf); }, size: size };
  }

  /* ---------- герой ---------- */
  var scene = $('#scene'), layers = $$('.ly'), door = $('#door-anchor'), light = $('#heroLight');
  var doorPos = null;
  function measureDoor() {
    if (!door || !scene) return;
    var r = door.getBoundingClientRect(), s = scene.getBoundingClientRect();
    doorPos = { x: r.left + r.width / 2 - s.left, y: r.top + r.height * .55 - s.top, r: Math.max(s.width, s.height) * .3 };
  }
  var snow1 = Snow($('#snow'), { hero: true, max: 230, glow: function () { return (hero && hero.getAttribute('data-open') === '1' && !zoomed) ? doorPos : null; } });
  var snow2 = Snow($('#snow2'), { max: 120 });
  var zoomed = false;
  function watch(el, on, off) {
    if (!el || !('IntersectionObserver' in w)) { on(); return; }
    new IntersectionObserver(function (en) { en[0].isIntersecting ? on() : off(); }, { rootMargin: '80px' }).observe(el);
  }
  if (hero) watch(hero, function () { hero.classList.remove('is-paused'); snow1 && snow1.start(); }, function () { hero.classList.add('is-paused'); snow1 && snow1.stop(); });
  if (snow2) watch($('#kontakty'), function () { snow2.start(); }, function () { snow2.stop(); });

  function initHero() {
    measureDoor();
    if (!hasG || RM || !hero) return;
    // вход
    gsap.from($$('.hero__text > *, .status--hero, .dayscale--hero'), { opacity: 0, y: 26, duration: 1, ease: 'power3.out', stagger: .09, delay: .15, clearProps: 'opacity,transform' });
    gsap.from('.ly-main, .ly-front', { opacity: 0, duration: 1.4, ease: 'power2.out' });
    if (!ST) return;
    var mm = gsap.matchMedia();
    mm.add('(min-width: 900px)', function () {
      root.classList.add('pin');
      gsap.set(layers, { clearProps: 'transform' });
      measureDoor();
      var hr = hero.getBoundingClientRect();
      var dr = door.getBoundingClientRect();
      var ox = dr.left + dr.width / 2 - hr.left, oy = dr.top + dr.height * .62 - hr.top;
      layers.forEach(function (l) { gsap.set(l, { transformOrigin: ox + 'px ' + oy + 'px' }); });
      var next = $('#ceny'), st = { p: 0 };
      function draw() {
        var p = st.p; zoomed = p > 0.02;
        if (p <= 0.001) { light.style.visibility = 'hidden'; return; }
        var r = door.getBoundingClientRect(), h = hero.getBoundingClientRect(), W = h.width, H = h.height;
        var pt = p * p, pb = Math.min(1, p * 1.5);
        function lp(a, b, k) { return a + (b - a) * k; }
        var x1 = lp(r.left - h.left, -W * .1, pt), x2 = lp(r.right - h.left, W * 1.1, pt), y1 = lp(r.top - h.top, -H * .1, pt);
        var x3 = lp(r.right - h.left, W * 1.7, pb), x4 = lp(r.left - h.left, -W * .7, pb), y2 = lp(r.bottom - h.top, H * 1.1, pb);
        light.style.visibility = 'visible';
        light.style.opacity = Math.min(1, .6 + p * 2);
        light.style.clipPath = 'polygon(' + x1 + 'px ' + y1 + 'px,' + x2 + 'px ' + y1 + 'px,' + x3 + 'px ' + y2 + 'px,' + x4 + 'px ' + y2 + 'px)';
      }
      var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: hero, start: 'top top', end: '+=110%', pin: true, scrub: .5, anticipatePin: 1, invalidateOnRefresh: true } });
      tl.fromTo('.hero__text', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -50, duration: .3, ease: 'power1.in', immediateRender: false }, 0)
        .fromTo('.status--hero, .dayscale--hero', { autoAlpha: 1 }, { autoAlpha: 0, duration: .22, immediateRender: false }, 0);
      layers.forEach(function (l) {
        var dp = parseFloat(l.getAttribute('data-depth')) || 1;
        tl.to(l, { scale: 1 + 1.9 * Math.pow(dp, 1.5), duration: 1, ease: 'power2.in' }, 0);
      });
      tl.to(st, { p: 1, duration: .62, ease: 'power1.inOut', onUpdate: draw }, .38)
        .fromTo(next, { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: .3, ease: 'power2.out' }, .7);
      tl.set(scene, { autoAlpha: 0 }, .995);
      tl.eventCallback('onUpdate', draw);
      // параллакс от курсора
      var qx = layers.map(function (l) { return gsap.quickTo(l, 'x', { duration: .9, ease: 'power3.out' }); });
      var qy = layers.map(function (l) { return gsap.quickTo(l, 'y', { duration: .9, ease: 'power3.out' }); });
      function mv(e) {
        var nx = e.clientX / w.innerWidth - .5, ny = e.clientY / w.innerHeight - .5;
        layers.forEach(function (l, i) { var dp = parseFloat(l.getAttribute('data-depth')) || 1; qx[i](-nx * dp * 26); qy[i](-ny * dp * 10); });
      }
      hero.addEventListener('mousemove', mv);
      return function () { root.classList.remove('pin'); hero.removeEventListener('mousemove', mv); light.style.visibility = 'hidden'; zoomed = false; gsap.set(layers, { clearProps: 'transform' }); gsap.set([next, scene], { clearProps: 'all' }); };
    });
    mm.add('(max-width: 899px)', function () {
      var t = gsap.to('.scene__layers', { yPercent: 6, scale: 1.08, transformOrigin: '58% 80%', ease: 'none', scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true } });
      return function () { t.kill(); };
    });
    // коллаж детского блока и фото
    $$('[data-par]').forEach(function (el) {
      gsap.fromTo(el, { y: -parseFloat(el.getAttribute('data-par')) }, { y: parseFloat(el.getAttribute('data-par')), ease: 'none', scrollTrigger: { trigger: el.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    $$('.doorframe:not(.doorframe--steps) img').forEach(function (im) {
      gsap.fromTo(im, { scale: 1.14 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: im, start: 'top bottom', end: 'bottom top', scrub: true } });
    });
    var cnt = $('[data-count]');
    if (cnt) { var o = { v: 0 }; gsap.to(o, { v: 24, duration: 1.4, ease: 'power2.out', scrollTrigger: { trigger: cnt, start: 'top 85%' }, onUpdate: function () { cnt.textContent = Math.round(o.v); } }); }
  }
  function openHash() {
    var t = location.hash.length > 1 && d.getElementById(location.hash.slice(1)); if (!t || t.id === 'top') return;
    if (t.tagName === 'DETAILS') openGroup(t, true);
    setTimeout(function () { if (ST) ST.refresh(); goTo(t); }, 350);
  }
  function boot() { initHero(); openHash(); onScroll(); navActive(w.innerHeight); w.addEventListener('resize', measureDoor); }
  if (d.readyState === 'complete') boot(); else w.addEventListener('load', boot);
  onScroll();
})();

/* конверсии Google Ads: звонок, WhatsApp, форма */
function fireConv(key) {
  if (typeof window.gtag_report_conversion !== 'function' || !window.AW_CONV) return;
  var sendTo = window.AW_CONV[key];
  if (sendTo) window.gtag_report_conversion(undefined, sendTo);
}
document.addEventListener('click', function (e) {
  var a = e.target && e.target.closest ? e.target.closest('a[href^="tel:"], a[href*="wa.me"]') : null;
  if (!a) return;
  fireConv(a.getAttribute('href').indexOf('tel:') === 0 ? 'phone' : 'contact');
});
