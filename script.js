(function () {
  'use strict';
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var TAU = Math.PI * 2, root = document.documentElement;

  function isLight() {
    var t = root.getAttribute('data-theme');
    return t ? t === 'light' : matchMedia('(prefers-color-scheme: light)').matches;
  }
  function pal() {
    return isLight()
      ? { c: '10,118,168', v: '90,79,214', p: '217,47,61', y: '166,124,0', b: '30,100,220' }
      : { c: '111,220,255', v: '154,143,255', p: '255,90,100', y: '255,210,63', b: '70,140,255' };
  }
  function A(c, a) { return 'rgba(' + c + ',' + a + ')'; }
  function R(a, b) { return a + Math.random() * (b - a); }
  function $(s) { return document.querySelector(s); }

  /* ---------- Меню, тема, клавіатурні скорочення, пошук ---------- */
  var bur = $('#bur'), menu = $('#menu');
  if (bur && menu) {
    bur.addEventListener('click', function () {
      var o = menu.classList.toggle('open');
      bur.setAttribute('aria-expanded', o);
    });
  }
  document.querySelectorAll('.dd').forEach(function (d) {
    d.querySelector('.ddb').addEventListener('click', function (e) {
      d.classList.toggle('open');
      e.stopPropagation();
    });
  });
  document.addEventListener('click', function (e) {
    document.querySelectorAll('.dd.open').forEach(function (d) {
      if (!d.contains(e.target)) d.classList.remove('open');
    });
  });

  function toggleTheme() {
    var n = isLight() ? 'dark' : 'light';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('theme', n); } catch (e) {}
    if (typeof initParticles === 'function') initParticles();
  }
  var thm = $('#thm');
  if (thm) thm.addEventListener('click', toggleTheme);

  var sr = $('#sr'), q = $('#q'), res = $('#res');
  function esc(s) { return s.replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function rx(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  function doSearch() {
    var v = q.value.trim().toLowerCase(); res.innerHTML = ''; if (v.length < 2) return;
    var tk = v.split(/\s+/), out = [];
    (window.IDX || []).forEach(function (e) {
      var t = e.t.toLowerCase(), x = e.x.toLowerCase(), sc = 0, ok = true;
      tk.forEach(function (w) {
        var i = x.indexOf(w), j = t.indexOf(w);
        if (i < 0 && j < 0) ok = false; else sc += (j >= 0 ? 6 : 0) + x.split(w).length - 1;
      });
      if (ok) out.push({ e: e, s: sc });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    if (!out.length) { res.innerHTML = '<li class="none">Нічого не знайдено</li>'; return; }
    out.slice(0, 8).forEach(function (o) {
      var x = o.e.x, i = Math.max(0, x.toLowerCase().indexOf(tk[0])), st = Math.max(0, i - 50);
      var sn = (st ? '…' : '') + x.slice(st, st + 150) + '…';
      var h = esc(sn).replace(new RegExp('(' + tk.map(function (w) { return rx(esc(w)); }).join('|') + ')', 'gi'), '<mark>$1</mark>');
      var li = document.createElement('li');
      li.innerHTML = '<a href="' + o.e.u + '"><strong>' + esc(o.e.t) + '</strong><small>' + h + '</small></a>';
      res.appendChild(li);
    });
  }
  function openS() { if (!sr) return; sr.classList.add('open'); q.value = ''; res.innerHTML = ''; setTimeout(function () { q.focus(); }, 30); }
  function closeS() { if (sr) sr.classList.remove('open'); }
  if (sr) {
    $('#srch').addEventListener('click', openS);
    q.addEventListener('input', doSearch);
    q.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = res.querySelector('a'); if (a) a.click(); } });
    sr.addEventListener('click', function (e) { if (e.target === sr) closeS(); });
    res.addEventListener('click', function () { setTimeout(closeS, 0); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeS();
      if (/INPUT|TEXTAREA/.test(document.activeElement.tagName)) return;
      if (e.key === '/') { e.preventDefault(); openS(); }
      if ((e.key === 't' || e.key === 'T') && !e.ctrlKey && !e.metaKey && !e.altKey) { toggleTheme(); }
    });
  }

  /* ---------- Фільтр посилань ---------- */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('.filters button'); if (!b) return;
    var f = b.dataset.f;
    document.querySelectorAll('.filters button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
    document.querySelectorAll('.links li').forEach(function (l) { l.hidden = !(f === 'all' || l.dataset.c === f); });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  });

  /* ---------- Інтерактивний пульс ---------- */
  var pulseBoost = 0;
  var bpmEl = $('#bpm'), monEl = $('.monitor');
  if (!reduce) {
    setInterval(function () {
      if (!bpmEl) return;
      if (pulseBoost > 0) {
        pulseBoost--;
        bpmEl.textContent = 88 + Math.floor(Math.random() * 9);
      } else {
        bpmEl.textContent = 70 + Math.floor(Math.random() * 7);
      }
    }, 1400);
  }
  if (monEl) {
    monEl.addEventListener('click', function () {
      pulseBoost = 3;
      if (bpmEl) bpmEl.textContent = 92;
      monEl.classList.remove('spike');
      void monEl.offsetWidth;
      monEl.classList.add('spike');
    });
  }

  /* ---------- Кнопка «Нагору» з кільцем прогресу + Lenis Smooth Scroll ---------- */
  var totop = $('.totop'), totopArc = null, arcLen = 2 * Math.PI * 25;
  if (totop) {
    totop.removeAttribute('onclick');
    totop.innerHTML = '<svg class="totop-svg" viewBox="0 0 56 56" aria-hidden="true">'
      + '<circle class="totop-track" cx="28" cy="28" r="25"></circle>'
      + '<circle class="totop-arc" cx="28" cy="28" r="25" stroke-dasharray="' + arcLen.toFixed(2) + '" stroke-dashoffset="' + arcLen.toFixed(2) + '"></circle>'
      + '</svg><span class="totop-arr">↑</span>';
    totopArc = totop.querySelector('.totop-arc');
  }

  var lenis = null;
  if (!reduce && typeof window.Lenis === 'function') {
    lenis = new window.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 0.95
    });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(function (time) { lenis.raf(time * 1000); });
      window.gsap.ticker.lagSmoothing(0);
    } else {
      (function lenisRaf(time) { lenis.raf(time); requestAnimationFrame(lenisRaf); })(0);
    }
  }

  if (totop) {
    totop.addEventListener('click', function () {
      if (lenis) lenis.scrollTo(0, { duration: 1.1 });
      else window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    });
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !lenis) return;
    var id = a.getAttribute('href');
    if (id.length > 1) {
      var target = document.querySelector(id);
      if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -80 }); }
    }
  });

  var bar = $('.progress i'), nav = $('.nav'), tick = false;
  function updateScrollUI() {
    var m = root.scrollHeight - innerHeight;
    var p = m > 0 ? Math.min(1, Math.max(0, scrollY / m)) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p + ')';
    if (totopArc) totopArc.style.strokeDashoffset = (arcLen * (1 - p)).toFixed(2);
    if (totop) totop.classList.toggle('show', scrollY > 280);
    if (nav) nav.classList.toggle('scrolled', scrollY > 24);
    tick = false;
  }
  addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(updateScrollUI); } }, { passive: true });
  updateScrollUI();

  /* ---------- Безшовні переходи між сторінками ---------- */
  var veil = document.createElement('div');
  veil.className = 'page-veil';
  document.body.appendChild(veil);
  addEventListener('pageshow', function () { veil.classList.remove('active'); });
  if (!reduce) {
    document.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest && e.target.closest('a[href]');
      if (!a) return;
      var href = a.getAttribute('href');
      if (!href || href.charAt(0) === '#' || a.target === '_blank' || /^https?:|^mailto:|^tel:/i.test(href)) return;
      e.preventDefault();
      veil.style.setProperty('--vx', e.clientX + 'px');
      veil.style.setProperty('--vy', e.clientY + 'px');
      veil.classList.add('active');
      setTimeout(function () { location.href = a.href; }, 210);
    });
  }

  /* ---------- GSAP + ScrollTrigger хореографія ---------- */
  function splitWords(el) {
    if (!el || el.dataset.split) return [];
    el.dataset.split = '1';
    var txt = el.textContent.trim();
    el.setAttribute('aria-label', txt);
    var words = txt.split(/\s+/);
    el.innerHTML = words.map(function (w) {
      return '<span class="word-mask" aria-hidden="true"><span class="word-in">' + esc(w) + '</span></span>';
    }).join(' ');
    return el.querySelectorAll('.word-in');
  }

  function initGSAP() {
    var gsap = window.gsap, ST = window.ScrollTrigger;
    if (!gsap || reduce) return false;
    root.classList.add('gsap-ready');
    if (ST) gsap.registerPlugin(ST);

    // 1. Кінематографічний вхід шапки
    var h1 = $('.hero h1');
    var words = splitWords(h1);
    var tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    var badge = $('.hero .monitor') || $('.hero .crumbs');
    if (badge) tl.from(badge, { y: 18, opacity: 0, duration: 0.55 }, 0.05);
    if (words.length) {
      tl.from(words, { yPercent: 115, opacity: 0, duration: 0.78, stagger: 0.055 }, 0.12);
    } else if (h1) {
      tl.from(h1, { y: 24, opacity: 0, duration: 0.7 }, 0.12);
    }
    var lead = $('.hero p');
    if (lead) tl.from(lead, { y: 20, opacity: 0, duration: 0.65 }, 0.34);
    var btns = $('.hero .btns');
    if (btns) tl.from(btns.children, { y: 18, opacity: 0, scale: 0.94, duration: 0.55, stagger: 0.09 }, 0.46);

    if (!ST) return true;

    // 2. Легкий паралакс шапки при скролі
    var ht = $('.hero .ht');
    if (ht) {
      gsap.to(ht, {
        y: 44,
        opacity: 0.25,
        ease: 'none',
        scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true }
      });
    }

    // 3. Каскадна поява карток при скролі
    var cardSelectors = '.pcard, .card, .src, .links li, .chip, .acc details';
    gsap.set(cardSelectors, { y: 34, opacity: 0, scale: 0.97 });
    ST.batch(cardSelectors, {
      start: 'top 90%',
      once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: { each: 0.07, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity'
        });
      }
    });

    // 4. Заголовки, текстові блоки, відео-сцена
    gsap.utils.toArray('.prose, .callout, .relh, .grp, .filters, .stage, .vmeta, .cap2').forEach(function (el) {
      gsap.from(el, {
        y: 26,
        opacity: 0,
        duration: 0.68,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: { trigger: el, start: 'top 90%', once: true }
      });
    });

    // 5. Хронологія: прогрес лінії + виліт елементів
    var tlList = $('.tl');
    if (tlList) {
      tlList.style.setProperty('--tl-prog', '0');
      gsap.to(tlList, {
        '--tl-prog': 1,
        ease: 'none',
        scrollTrigger: { trigger: tlList, start: 'top 75%', end: 'bottom 75%', scrub: 0.4 }
      });
      gsap.utils.toArray('.tl li').forEach(function (li) {
        gsap.from(li, {
          x: -24,
          opacity: 0,
          duration: 0.65,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: { trigger: li, start: 'top 88%', once: true }
        });
      });
    }

    // 6. Анімовані лічильники (номери джерел та бейджі кількості)
    gsap.utils.toArray('.sn, .grp .cnt').forEach(function (el) {
      var raw = el.textContent.trim();
      var num = parseInt(raw, 10);
      if (isNaN(num)) return;
      var pad = raw.length > 1 && raw.charAt(0) === '0';
      var obj = { v: 0 };
      gsap.to(obj, {
        v: num,
        duration: 0.9,
        ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 92%', once: true },
        onUpdate: function () {
          var iv = Math.round(obj.v);
          el.textContent = (pad && iv < 10 ? '0' : '') + iv;
        }
      });
    });

    return true;
  }

  function revealFallback() {
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } });
      }, { threshold: .1, rootMargin: '0px 0px -40px 0px' });
      var sel = '.pcard,.card,.acc details,.tl li,.filters,.links li,.src,.grp,.stage,.vmeta,.acard,.chip,.prose,.callout,.relh';
      document.querySelectorAll(sel).forEach(function (e) {
        e.style.setProperty('--i', Math.min([].indexOf.call(e.parentNode.children, e), 6));
        e.classList.add('rv');
        io.observe(e);
      });
    }
  }
  window.__reveal = revealFallback;
  if (!initGSAP()) revealFallback();

  /* ---------- 3D-нахил карток (Vanilla-Tilt) ---------- */
  if (!reduce && finePointer && typeof window.VanillaTilt !== 'undefined') {
    var tiltCards = document.querySelectorAll('.pcard, .card, .src, .links a, .tl li');
    if (tiltCards.length) {
      window.VanillaTilt.init(tiltCards, {
        max: 6,
        speed: 450,
        perspective: 1000,
        scale: 1.015,
        glare: true,
        'max-glare': 0.14,
        gyroscope: false
      });
    }
    var stage = $('.stage');
    if (stage) {
      window.VanillaTilt.init(stage, {
        max: 3.5,
        speed: 550,
        perspective: 1400,
        glare: false,
        gyroscope: false
      });
    }
  }

  /* ---------- Інтерактивні фони: плаваючі орби, X-Ray патерни й tsParticles ---------- */
  if (!reduce) {
    var orbs = document.createElement('div');
    orbs.id = 'bg-orbs';
    orbs.setAttribute('aria-hidden', 'true');
    orbs.innerHTML = '<div class="bg-orb o1"></div><div class="bg-orb o2"></div><div class="bg-orb o3"></div>';
    document.body.insertBefore(orbs, document.body.firstChild);

    if (finePointer && window.gsap) {
      var qOrbX = window.gsap.quickTo(orbs, 'x', { duration: 1.4, ease: 'power2.out' });
      var qOrbY = window.gsap.quickTo(orbs, 'y', { duration: 1.4, ease: 'power2.out' });
      addEventListener('pointermove', function (e) {
        qOrbX((e.clientX / innerWidth - 0.5) * -42);
        qOrbY((e.clientY / innerHeight - 0.5) * -32);
      }, { passive: true });
    }
  }

  var ptEl = document.createElement('div');
  ptEl.id = 'bg-particles';
  ptEl.setAttribute('aria-hidden', 'true');
  document.body.insertBefore(ptEl, document.body.firstChild);

  document.querySelectorAll('.band').forEach(function (band) {
    var xr = document.createElement('div');
    xr.className = 'band-xray';
    xr.setAttribute('aria-hidden', 'true');
    band.insertBefore(xr, band.firstChild);
    if (finePointer && !reduce) {
      band.addEventListener('pointermove', function (e) {
        var r = band.getBoundingClientRect();
        band.style.setProperty('--bx', (e.clientX - r.left) + 'px');
        band.style.setProperty('--by', (e.clientY - r.top) + 'px');
      }, { passive: true });
    }
  });

  function initParticles() {
    if (reduce || !window.tsParticles) return;
    var light = isLight();
    var page = document.body.dataset.page || 'index';
    var palette = light
      ? ['#0a76a8', '#5a4fd6', '#d92f3d']
      : ['#6fdcff', '#9a8fff', '#ff5a64'];
    if (page === 'ukraina') {
      palette = light ? ['#0057b8', '#d9a300', '#0a76a8'] : ['#3b9eff', '#ffd700', '#6fdcff'];
    } else if (page === 'bezpeka') {
      palette = light ? ['#15803d', '#0a76a8', '#d92f3d'] : ['#4ade80', '#6fdcff', '#ff5a64'];
    } else if (page === 'shi') {
      palette = light ? ['#a67c00', '#5a4fd6', '#0a76a8'] : ['#ffd23f', '#9a8fff', '#6fdcff'];
    }

    var shapeType = 'circle';
    if (page === 'napryamy' || page === 'bezpeka') shapeType = ['circle', 'polygon'];
    else if (page === 'tekhnologiyi' || page === 'shi') shapeType = ['circle', 'triangle'];

    var linkColor = palette[0];
    var count = innerWidth < 768 ? 28 : 48;

    window.tsParticles.load('bg-particles', {
      fullScreen: { enable: false },
      fpsLimit: 60,
      detectRetina: true,
      particles: {
        number: { value: count, density: { enable: true, area: 950 } },
        color: { value: palette },
        shape: {
          type: shapeType,
          options: { polygon: { sides: 6 } }
        },
        opacity: {
          value: { min: light ? 0.25 : 0.22, max: light ? 0.58 : 0.62 },
          animation: { enable: true, speed: 0.9, minimumValue: 0.18, sync: false }
        },
        size: {
          value: { min: 1.6, max: page === 'ukraina' ? 4.4 : 3.4 },
          animation: { enable: true, speed: 1.6, minimumValue: 1.2, sync: false }
        },
        links: {
          enable: page !== 'ukraina',
          distance: 145,
          color: linkColor,
          opacity: light ? 0.22 : 0.24,
          width: 1.1
        },
        move: {
          enable: true,
          speed: page === 'telemedytsyna' ? 1.15 : 0.75,
          direction: 'none',
          random: true,
          straight: false,
          outModes: { default: 'out' }
        }
      },
      interactivity: {
        detectsOn: 'window',
        events: {
          onHover: { enable: finePointer, mode: ['grab', 'bubble'] },
          onClick: { enable: true, mode: 'push' },
          resize: true
        },
        modes: {
          grab: { distance: 185, links: { opacity: light ? 0.52 : 0.65, color: palette[1] } },
          bubble: { distance: 170, size: 5.5, duration: 1.4, opacity: 0.9 },
          push: { quantity: 3 }
        }
      }
    });
  }
  initParticles();

  /* ---------- Скляні підказки Tippy.js ---------- */
  if (typeof window.tippy === 'function') {
    var tipOpts = { theme: 'medglass', animation: 'shift-away', delay: [180, 0], duration: [200, 140], arrow: true };
    if ($('#srch')) window.tippy('#srch', Object.assign({ content: 'Пошук по сайту (клавіша /)' }, tipOpts));
    if ($('#thm')) window.tippy('#thm', Object.assign({ content: 'Змінити тему (клавіша T)' }, tipOpts));
    if (totop) window.tippy(totop, Object.assign({ content: 'Повернутися нагору', placement: 'left' }, tipOpts));
    if (monEl) window.tippy(monEl, Object.assign({ content: 'Живий ЕКГ-симулятор · Клікніть для імпульсу!', placement: 'right' }, tipOpts));
  }

  /* ---------- Анімація шапки (інтерактивні сцени для мишки) ---------- */
  var net = $('#net'), ecg = $('#ecg'); if (!net || !ecg) return;
  var nx = net.getContext('2d'), ex = ecg.getContext('2d'), dpr = Math.min(window.devicePixelRatio || 1, 2);
  var W = 0, H = 0, EW = 0, EH = 0, mouse = { x: -999, y: -999 }, smouse = { x: -999, y: -999 }, curName = null, scenes = {};
  function size() {
    var r = net.parentNode.getBoundingClientRect(); W = r.width; H = r.height;
    net.width = W * dpr; net.height = H * dpr; nx.setTransform(dpr, 0, 0, dpr, 0, 0);
    EW = W; EH = ecg.getBoundingClientRect().height; ecg.width = EW * dpr; ecg.height = Math.max(EH, 1) * dpr; ex.setTransform(dpr, 0, 0, dpr, 0, 0);
    curName = null;
  }
  net.parentNode.addEventListener('pointermove', function (e) {
    var r = net.getBoundingClientRect();
    mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    if (smouse.x < -500) { smouse.x = mouse.x; smouse.y = mouse.y; }
  }, { passive: true });
  net.parentNode.addEventListener('pointerleave', function () { mouse.x = -999; mouse.y = -999; });

  /* Головна: інтерактивна мережа даних і ЕКГ */
  var nodes = [], off = 0, P = [[0,0],[40,0],[50,-7],[60,0],[88,0],[93,5],[100,-58],[107,20],[114,0],[140,0],[158,-13],[176,0],[230,0]];
  function wave(x) {
    var t = ((x % 230) + 230) % 230;
    for (var i = 1; i < P.length; i++) if (t <= P[i][0]) { var a = P[i - 1], b = P[i]; return a[1] + (b[1] - a[1]) * (t - a[0]) / (b[0] - a[0]); }
    return 0;
  }
  scenes.home = {
    init: function () {
      nodes = [];
      for (var i = 0, n = Math.round(Math.min(78, W / 14)); i < n; i++) {
        nodes.push({ x: R(0, W), y: R(0, H), vx: R(-.38, .38), vy: R(-.38, .38), r: R(1.1, 2.8) });
      }
    },
    draw: function () {
      var C = pal(); nx.clearRect(0, 0, W, H);
      nodes.forEach(function (p) {
        if (reduce) return;
        p.x += p.vx; p.y += p.vy;
        if (p.x < 0 || p.x > W) p.vx *= -1;
        if (p.y < 0 || p.y > H) p.vy *= -1;
        var dx = mouse.x - p.x, dy = mouse.y - p.y, d = Math.hypot(dx, dy);
        if (d < 155 && d > 0) { p.x -= dx / d * .55; p.y -= dy / d * .55; }
      });
      for (var i = 0; i < nodes.length; i++) {
        var a = nodes[i];
        for (var j = i + 1; j < nodes.length; j++) {
          var b = nodes[j], d2 = Math.hypot(a.x - b.x, a.y - b.y);
          if (d2 < 135) {
            nx.strokeStyle = A(C.c, .28 * (1 - d2 / 135));
            nx.lineWidth = 1;
            nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(b.x, b.y); nx.stroke();
          }
        }
        if (mouse.x > 0) {
          var dm = Math.hypot(a.x - mouse.x, a.y - mouse.y);
          if (dm < 170) {
            nx.strokeStyle = A(C.v, .45 * (1 - dm / 170));
            nx.lineWidth = 1.2;
            nx.beginPath(); nx.moveTo(a.x, a.y); nx.lineTo(mouse.x, mouse.y); nx.stroke();
          }
        }
        nx.fillStyle = A(C.c, .8); nx.beginPath(); nx.arc(a.x, a.y, a.r, 0, TAU); nx.fill();
      }
      ex.clearRect(0, 0, EW, EH);
      var base = EH * .6, pl = A(C.p, 1), g = ex.createLinearGradient(0, 0, EW, 0);
      g.addColorStop(0, A(C.p, 0)); g.addColorStop(.7, pl); g.addColorStop(1, pl);
      var amp = (EH / 150) * (pulseBoost > 0 ? 1.22 : 1);
      ex.strokeStyle = g; ex.lineWidth = 2.6; ex.lineJoin = 'round'; ex.shadowColor = pl; ex.shadowBlur = 15; ex.beginPath();
      for (var x = 0; x <= EW; x += 2) {
        var y = base + wave(x + off) * amp;
        if (x) ex.lineTo(x, y); else ex.moveTo(x, y);
      }
      ex.stroke(); ex.shadowBlur = 0; ex.fillStyle = pl; ex.beginPath();
      ex.arc(EW, base + wave(EW + off) * amp, 4.5, 0, TAU); ex.fill();
      if (!reduce) off += pulseBoost > 0 ? 2.4 : 1.6;
    }
  };

  /* Стільники з підсвіткою під мишкою */
  function hexPath(x, y, r) {
    nx.beginPath();
    for (var k = 0; k < 6; k++) {
      var a = Math.PI / 180 * (60 * k - 30), px = x + r * Math.cos(a), py = y + r * Math.sin(a);
      if (k) nx.lineTo(px, py); else nx.moveTo(px, py);
    }
    nx.closePath();
  }
  scenes.hex = {
    init: function () { this.s = Math.max(22, Math.min(34, W / 30)); },
    draw: function (t) {
      var C = pal(), s = this.s, w = Math.sqrt(3) * s, vs = 1.5 * s; nx.clearRect(0, 0, W, H);
      for (var r = -1; r * vs < H + s; r++) for (var c = -1; c * w < W + w; c++) {
        var x = c * w + (r & 1 ? w / 2 : 0), y = r * vs;
        var b = Math.pow((Math.sin(t * .9 + Math.sin(c * 1.7 + r * 2.3) * 4 + x * .006) + 1) / 2, 4);
        var hover = mouse.x > 0 ? Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 160) : 0;
        b = Math.min(1, b + hover * 0.85);
        var col = hover > 0.25 ? C.p : (((c + r) & 1) ? C.c : C.v);
        hexPath(x, y, s * .92); nx.fillStyle = A(col, .28 * b); nx.fill(); nx.strokeStyle = A(col, .1 + .65 * b); nx.lineWidth = 1.2; nx.stroke();
      }
    }
  };

  /* Схема з імпульсами та інтерактивним вузлом мишки */
  scenes.circuit = {
    init: function () {
      this.paths = [];
      for (var i = 0, n = Math.min(22, Math.round(W / 60) + 6); i < n; i++) {
        var x = R(0, W), y = R(0, H), dir = Math.random() < .5 ? -1 : 1, pts = [[x, y]], cum = [0];
        for (var k = 0; k < 6; k++) {
          if (k % 2 === 0) x += dir * R(60, 200);
          else { var d = R(40, 130); x += dir * d; y += (Math.random() < .5 ? -1 : 1) * d; }
          pts.push([x, y]); cum.push(cum[k] + Math.hypot(x - pts[k][0], y - pts[k][1]));
        }
        this.paths.push({ pts: pts, cum: cum, tot: cum[6], sp: R(70, 160), off: R(0, cum[6]), hot: Math.random() < .3 });
      }
    },
    at: function (p, d) {
      for (var i = 1; i < p.pts.length; i++) if (d <= p.cum[i]) {
        var f = (d - p.cum[i - 1]) / (p.cum[i] - p.cum[i - 1]), a = p.pts[i - 1], b = p.pts[i];
        return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
      }
      return p.pts[6];
    },
    draw: function (t) {
      var C = pal(), self = this; nx.clearRect(0, 0, W, H);
      this.paths.forEach(function (p) {
        var nearAny = false;
        p.pts.forEach(function (q) { if (mouse.x > 0 && Math.hypot(q[0] - mouse.x, q[1] - mouse.y) < 160) nearAny = true; });
        nx.strokeStyle = A(nearAny ? C.v : C.c, nearAny ? .48 : .22); nx.lineWidth = nearAny ? 2 : 1.5; nx.beginPath();
        p.pts.forEach(function (q, i) { if (i) nx.lineTo(q[0], q[1]); else nx.moveTo(q[0], q[1]); });
        nx.stroke();
        var pos = (p.off + p.sp * t) % p.tot, col = p.hot ? C.p : (nearAny ? C.v : C.c);
        for (var j = 0; j < 8; j++) {
          var d = pos - j * 9; if (d < 0) break;
          var q = self.at(p, d);
          nx.fillStyle = A(col, .95 * (1 - j / 8));
          nx.beginPath(); nx.arc(q[0], q[1], (nearAny ? 4.2 : 3.4) - j * .25, 0, TAU); nx.fill();
        }
        if (mouse.x > 0 && nearAny) {
          var head = self.at(p, pos);
          if (Math.hypot(head[0] - mouse.x, head[1] - mouse.y) < 160) {
            nx.strokeStyle = A(C.p, .4); nx.lineWidth = 1;
            nx.beginPath(); nx.moveTo(head[0], head[1]); nx.lineTo(mouse.x, mouse.y); nx.stroke();
          }
        }
      });
    }
  };

  /* Радар */
  scenes.radar = {
    init: function () {
      this.cx = W > 700 ? W * .74 : W * .5; this.cy = H * .5; this.r = Math.min(H * .85, W * .45, 280);
      this.bl = []; for (var i = 0; i < 11; i++) this.bl.push({ a: R(0, TAU), d: R(.25, .95) });
    },
    draw: function (t) {
      var C = pal(), cx = this.cx, cy = this.cy, r = this.r, ang = (t * 1.1) % TAU; nx.clearRect(0, 0, W, H);
      nx.strokeStyle = A(C.c, .22); nx.lineWidth = 1;
      for (var i = 1; i <= 4; i++) { nx.beginPath(); nx.arc(cx, cy, r * i / 4, 0, TAU); nx.stroke(); }
      for (var k = 0; k < 40; k++) {
        var a = ang - k * .025;
        nx.fillStyle = A(C.c, .32 * (1 - k / 40));
        nx.beginPath(); nx.moveTo(cx, cy); nx.arc(cx, cy, r, a - .026, a); nx.closePath(); nx.fill();
      }
      nx.strokeStyle = A(C.c, .88); nx.lineWidth = 2;
      nx.beginPath(); nx.moveTo(cx, cy); nx.lineTo(cx + r * Math.cos(ang), cy + r * Math.sin(ang)); nx.stroke();
      if (mouse.x > 0 && Math.hypot(mouse.x - cx, mouse.y - cy) < r) {
        nx.strokeStyle = A(C.p, .35); nx.lineWidth = 1; nx.setLineDash([4, 4]);
        nx.beginPath(); nx.arc(mouse.x, mouse.y, 18, 0, TAU); nx.stroke(); nx.setLineDash([]);
      }
      this.bl.forEach(function (b) {
        var df = (((ang - b.a) % TAU) + TAU) % TAU, al = Math.max(0, 1 - df / 3.5), x = cx + Math.cos(b.a) * r * b.d, y = cy + Math.sin(b.a) * r * b.d;
        var near = mouse.x > 0 && Math.hypot(x - mouse.x, y - mouse.y) < 85;
        nx.fillStyle = A(C.p, near ? 1 : al); nx.beginPath(); nx.arc(x, y, near ? 6.5 : 4, 0, TAU); nx.fill();
        if (near) { nx.strokeStyle = A(C.p, .45); nx.lineWidth = 1.2; nx.beginPath(); nx.arc(x, y, 13, 0, TAU); nx.stroke(); }
      });
    }
  };

  /* Стрічка часу */
  var YEARS = [1987, 1993, 1996, 2014, 2018, 2020, 2022];
  scenes.timeline = {
    init: function () { this.d = []; for (var i = 0; i < 36; i++) this.d.push({ x: R(0, W), y: R(0, H), s: R(.8, 2), v: R(1.2, 2.4) }); },
    draw: function (t) {
      var C = pal(), y0 = H * .82, gap = 230, mxShift = mouse.x > 0 ? (mouse.x / W - .5) * 140 : 0, off2 = t * 40 + mxShift; nx.clearRect(0, 0, W, H);
      this.d.forEach(function (d) { var x = (((d.x - off2 * d.v) % W) + W) % W; nx.fillStyle = A(C.v, .35); nx.beginPath(); nx.arc(x, d.y, d.s, 0, TAU); nx.fill(); });
      nx.strokeStyle = A(C.c, .32); nx.lineWidth = 2; nx.beginPath(); nx.moveTo(0, y0); nx.lineTo(W, y0); nx.stroke();
      var base = Math.floor(off2 / gap); nx.textAlign = 'center';
      for (var i = -1; i * gap < W + gap; i++) {
        var idx = (((i + base) % YEARS.length) + YEARS.length) % YEARS.length, x2 = i * gap - (((off2 % gap) + gap) % gap) + 110, up = idx % 2 === 0, ph = (t * 18 + idx * 9) % 22;
        var near = mouse.x > 0 && Math.abs(x2 - mouse.x) < 90;
        nx.strokeStyle = A(C.p, (1 - ph / 22) * (near ? 1 : .7)); nx.lineWidth = near ? 2 : 1.5; nx.beginPath(); nx.arc(x2, y0, (near ? 9 : 6) + ph * .8, 0, TAU); nx.stroke();
        nx.fillStyle = A(C.p, near ? 1 : .85); nx.beginPath(); nx.arc(x2, y0, near ? 6.5 : 5, 0, TAU); nx.fill();
        nx.strokeStyle = A(C.c, near ? .6 : .28); nx.beginPath(); nx.moveTo(x2, y0); nx.lineTo(x2, y0 + (up ? -28 : 24)); nx.stroke();
        nx.font = '600 15px Unbounded, Onest, sans-serif'; nx.fillStyle = A(C.c, near ? .95 : .55); nx.fillText(YEARS[idx], x2, y0 + (up ? -34 : 40));
      }
    }
  };

  /* Хвилі з реактивною брижею від мишки */
  scenes.waves = {
    init: function () { this.cr = []; for (var i = 0; i < 16; i++) this.cr.push({ x: R(0, W), y: R(0, H + 40), v: R(10, 28), s: R(6, 12), c: i % 2 }); },
    draw: function (t) {
      var C = pal(), mBoost = mouse.y > 0 ? (1 - mouse.y / H) * 14 : 0;
      nx.clearRect(0, 0, W, H);
      [[C.b, .6, 26 + mBoost, .9, 1.2], [C.y, .7, 18 + mBoost * .6, 1.4, 2]].forEach(function (L) {
        nx.beginPath();
        for (var x = 0; x <= W; x += 6) {
          var ripple = mouse.x > 0 ? Math.exp(-Math.pow((x - mouse.x) / 110, 2)) * 22 * Math.sin((x - mouse.x) * .05 - t * 5) : 0;
          var y = H * L[1] + L[2] * Math.sin(x * .008 * L[3] + t * L[4]) + L[2] * .5 * Math.sin(x * .02 + t * .8) + ripple;
          if (x) nx.lineTo(x, y); else nx.moveTo(x, y);
        }
        nx.strokeStyle = A(L[0], .95); nx.lineWidth = 2.5; nx.stroke(); nx.lineTo(W, H); nx.lineTo(0, H); nx.closePath();
        var g = nx.createLinearGradient(0, H * .4, 0, H); g.addColorStop(0, A(L[0], .3)); g.addColorStop(1, A(L[0], 0)); nx.fillStyle = g; nx.fill();
      });
      this.cr.forEach(function (c) {
        var y = (((c.y - c.v * t) % (H + 40)) + H + 40) % (H + 40) - 20, col = c.c ? C.y : C.b;
        var dx = c.x - mouse.x, dy = y - mouse.y, d = mouse.x > 0 ? Math.hypot(dx, dy) : 999;
        var push = d < 120 && d > 0 ? (1 - d / 120) * 18 : 0;
        var px = c.x + (d < 120 && d > 0 ? dx / d * push : 0), py = y + (d < 120 && d > 0 ? dy / d * push : 0);
        nx.strokeStyle = A(col, d < 120 ? .9 : .55); nx.lineWidth = 2; nx.beginPath();
        nx.moveTo(px - c.s, py); nx.lineTo(px + c.s, py); nx.moveTo(px, py - c.s); nx.lineTo(px, py + c.s); nx.stroke();
      });
    }
  };

  /* Глобус з нахилом до мишки */
  scenes.globe = {
    init: function () {
      var n = 120, i; this.p = []; this.l = [];
      for (i = 0; i < n; i++) { var y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), th = i * 2.399963; this.p.push([Math.cos(th) * r, y, Math.sin(th) * r]); }
      for (i = 0; i < n; i++) for (var j = i + 1; j < n; j++) { var a = this.p[i], b = this.p[j]; if (Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < .42) this.l.push([i, j]); }
      this.cx = W > 700 ? W * .76 : W * .5; this.cy = H * .5; this.r = Math.min(H * .46, W * .42, 210); this.k = W > 700 ? 1 : .6;
    },
    draw: function (t) {
      var C = pal(), mxOff = mouse.x > 0 ? (mouse.x / W - .5) * .6 : 0, myOff = mouse.y > 0 ? (mouse.y / H - .5) * .5 : 0;
      var ry = t * .35 + mxOff, cy_ = Math.cos(ry), sy = Math.sin(ry), cx_ = Math.cos(.4 + myOff), sx = Math.sin(.4 + myOff), self = this, q = [];
      nx.clearRect(0, 0, W, H);
      this.p.forEach(function (p) {
        var x1 = p[0] * cy_ + p[2] * sy, z1 = -p[0] * sy + p[2] * cy_, y2 = p[1] * cx_ - z1 * sx, z2 = p[1] * sx + z1 * cx_;
        q.push([self.cx + x1 * self.r, self.cy + y2 * self.r, (z2 + 1) / 2]);
      });
      nx.strokeStyle = A(C.c, .2 * this.k); nx.lineWidth = 1; nx.beginPath(); nx.arc(this.cx, this.cy, this.r * 1.02, 0, TAU); nx.stroke();
      this.l.forEach(function (e) { var a = q[e[0]], b = q[e[1]]; nx.strokeStyle = A(C.c, .42 * (a[2] + b[2]) / 2 * self.k); nx.beginPath(); nx.moveTo(a[0], a[1]); nx.lineTo(b[0], b[1]); nx.stroke(); });
      q.forEach(function (p, i) { var hot = i % 17 === 0; nx.fillStyle = A(hot ? C.p : C.c, (.25 + .75 * p[2]) * self.k); nx.beginPath(); nx.arc(p[0], p[1], (hot ? 2.8 : 1.4) + 1.6 * p[2], 0, TAU); nx.fill(); });
    }
  };

  /* Зв’язок: курсор стає інтерактивним ретранслятором */
  scenes.link = {
    init: function () {
      var m = W > 700;
      this.a = m ? [W * .58, H * .68] : [W * .22, H * .72];
      this.b = m ? [W * .9, H * .36] : [W * .8, H * .34];
      this.c = [(this.a[0] + this.b[0]) / 2, Math.min(this.a[1], this.b[1]) - H * .22];
    },
    q: function (u) {
      var a = this.a, b = this.b, c = this.c;
      return [(1 - u) * (1 - u) * a[0] + 2 * (1 - u) * u * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * (1 - u) * u * c[1] + u * u * b[1]];
    },
    draw: function (t) {
      var C = pal(), a = this.a, b = this.b, c = this.c; nx.clearRect(0, 0, W, H);
      nx.strokeStyle = A(C.c, .3); nx.lineWidth = 1.5; nx.setLineDash([6, 8]); nx.beginPath(); nx.moveTo(a[0], a[1]); nx.quadraticCurveTo(c[0], c[1], b[0], b[1]); nx.stroke();
      if (mouse.x > 0) {
        [a, b].forEach(function (endp, idx) {
          nx.strokeStyle = A(idx ? C.p : C.v, .42); nx.beginPath(); nx.moveTo(mouse.x, mouse.y); nx.lineTo(endp[0], endp[1]); nx.stroke();
          var u = (t * .55 + idx * .5) % 1;
          var px = mouse.x + (endp[0] - mouse.x) * u, py = mouse.y + (endp[1] - mouse.y) * u;
          nx.fillStyle = A(C.y, .95); nx.beginPath(); nx.arc(px, py, 3.2, 0, TAU); nx.fill();
        });
      }
      nx.setLineDash([]);
      [a, b].forEach(function (p, k) {
        for (var i = 0; i < 3; i++) {
          var ph = ((t * .5 + i / 3 + k * .5) % 1);
          nx.strokeStyle = A(k ? C.p : C.c, .6 * (1 - ph)); nx.lineWidth = 1.5; nx.beginPath(); nx.arc(p[0], p[1], 14 + ph * 70, 0, TAU); nx.stroke();
        }
        nx.fillStyle = A(k ? C.p : C.c, .95); nx.beginPath(); nx.arc(p[0], p[1], 14, 0, TAU); nx.fill();
      });
      for (var i = 0; i < 9; i++) {
        var u = ((t * .3 + i / 9) % 1), fw = i % 2 === 0, p = this.q(fw ? u : 1 - u);
        nx.fillStyle = A(fw ? C.c : C.y, .95); nx.beginPath(); nx.arc(p[0], p[1], 3.5, 0, TAU); nx.fill();
      }
    }
  };

  /* Нейромережа з реакцією на мишку */
  scenes.neural = {
    init: function () {
      var L = [4, 7, 7, 3], x0 = W > 700 ? W * .48 : W * .08, x1 = W > 700 ? W * .94 : W * .92; this.n = [];
      for (var l = 0; l < L.length; l++) {
        var col = [], x = x0 + (x1 - x0) * l / (L.length - 1);
        for (var i = 0; i < L[l]; i++) col.push([x, H * .5 + (i - (L[l] - 1) / 2) * Math.min(38, H / 9)]);
        this.n.push(col);
      }
    },
    draw: function (t) {
      var C = pal(), n = this.n; nx.clearRect(0, 0, W, H);
      function act(l, i) {
        var base = (Math.sin(t * 2.2 - l * 1.2 + i * .8) + 1) / 2;
        if (mouse.x > 0) {
          var d = Math.hypot(n[l][i][0] - mouse.x, n[l][i][1] - mouse.y);
          if (d < 130) base = Math.min(1, base + (1 - d / 130) * .75);
        }
        return base;
      }
      for (var l = 0; l < n.length - 1; l++) for (var i = 0; i < n[l].length; i++) for (var j = 0; j < n[l + 1].length; j++) {
        var s = act(l, i) * act(l + 1, j);
        nx.strokeStyle = A(C.c, .07 + .55 * s * s); nx.lineWidth = 1;
        nx.beginPath(); nx.moveTo(n[l][i][0], n[l][i][1]); nx.lineTo(n[l + 1][j][0], n[l + 1][j][1]); nx.stroke();
      }
      for (l = 0; l < n.length; l++) for (i = 0; i < n[l].length; i++) {
        var a = act(l, i);
        nx.fillStyle = A(l === n.length - 1 ? C.p : (l ? C.v : C.c), .35 + .65 * a);
        nx.beginPath(); nx.arc(n[l][i][0], n[l][i][1], 5 + 4.5 * a, 0, TAU); nx.fill();
      }
    }
  };

  /* Цифровий дощ із кібер-щитом навколо курсора */
  scenes.rain = {
    init: function () {
      this.cw = 18; this.col = [];
      for (var i = 0, n = Math.ceil(W / this.cw); i < n; i++) this.col.push({ off: R(0, 1000), sp: R(30, 90), hot: Math.random() < .08 });
    },
    draw: function (t) {
      var C = pal(), cw = this.cw, len = 12; nx.clearRect(0, 0, W, H); nx.font = '14px monospace'; nx.textAlign = 'center';
      if (mouse.x > 0) {
        nx.strokeStyle = A(C.c, .32); nx.lineWidth = 1.5;
        nx.beginPath(); nx.arc(mouse.x, mouse.y, 62, 0, TAU); nx.stroke();
      }
      for (var i = 0; i < this.col.length; i++) {
        var c = this.col[i], head = (c.off + c.sp * t) % (H + len * 16), colX = i * cw + cw / 2;
        for (var k = 0; k < len; k++) {
          var y = head - k * 16; if (y < -16 || y > H + 16) continue;
          var dx = colX - mouse.x, dy = y - mouse.y, d = mouse.x > 0 ? Math.hypot(dx, dy) : 999;
          var drawX = colX;
          if (d < 68 && d > 0) { drawX += (dx / d) * (68 - d) * 0.75; }
          var blocked = d < 78;
          nx.fillStyle = A((c.hot && k < 2) || blocked ? C.p : C.c, (k === 0 ? .95 : .52) * (1 - k / len));
          nx.fillText(((i * 7 + Math.floor(y / 16) * 3) % 2) ? '1' : '0', drawX, y);
        }
      }
    }
  };

  /* Цикл: працює лише поки шапку видно */
  var raf = 0, visible = true;
  function frame(ts) {
    var name = document.body.dataset.scene || 'home', sc = scenes[name] || scenes.home;
    if (name !== curName) { curName = name; sc.init(); }
    sc.draw(reduce ? 0 : ts / 1000);
  }
  function loop(ts) { raf = 0; if (!visible) return; frame(ts); if (!reduce) raf = requestAnimationFrame(loop); }
  function start() { if (!reduce && !raf) raf = requestAnimationFrame(loop); }
  size();
  addEventListener('resize', function () { size(); if (reduce) frame(0); });
  if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; if (visible) start(); }).observe(net.parentNode);
  if (reduce) frame(0); else start();
})();
