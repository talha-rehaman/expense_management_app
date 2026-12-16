(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* theme */
  $('#theme').addEventListener('click', function () {
    var n = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', n);
    try { localStorage.setItem('theme', n); } catch (e) {}
  });

  /* header */
  var header = $('header');
  var onScroll = function () { header.classList.toggle('scrolled', scrollY > 10); };
  addEventListener('scroll', onScroll, { passive: true }); onScroll();

  /* reveal */
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  $$('.reveal').forEach(function (el) { io.observe(el); });

  /* marquees: duplicate content for a seamless loop */
  ['chips', 'gtrack'].forEach(function (id) {
    var t = document.getElementById(id);
    Array.prototype.slice.call(t.children).forEach(function (c) {
      var k = c.cloneNode(true); k.setAttribute('aria-hidden', 'true'); t.appendChild(k);
    });
  });

  /* card spotlight */
  $$('.card').forEach(function (c) {
    c.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty('--mx', (e.clientX - r.left) + 'px');
      c.style.setProperty('--my', (e.clientY - r.top) + 'px');
    });
  });

  /* hero background: glowing embers */
  (function () {
    var cv = $('#bgfx'), hero = $('.hero'); if (!cv) return;
    var ctx = cv.getContext('2d'), W = 0, H = 0, dpr = Math.min(2, devicePixelRatio || 1), P = [], mx = 0, run = true, raf, tint = ['168,162,255', '94,234,212', '255,255,255', '196,148,255'];
    function size() {
      W = hero.clientWidth; H = hero.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cv.style.height = H + 'px'; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(120, W * H / 14000)); P = [];
      for (var i = 0; i < n; i++) P.push(spawn(true));
    }
    function spawn(any) { return { x: Math.random() * W, y: any ? Math.random() * H : H + 10, r: .8 + Math.random() * 2.2, v: .15 + Math.random() * .55, ph: Math.random() * 6.28, a: .25 + Math.random() * .6, c: tint[(Math.random() * tint.length) | 0], z: .3 + Math.random() * .7 }; }
    function frame(t) {
      ctx.clearRect(0, 0, W, H); ctx.globalCompositeOperation = 'lighter';
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!reduce) { p.y -= p.v; p.x += Math.sin(t / 1800 + p.ph) * .25; if (p.y < -10) P[i] = p = spawn(false); }
        var x = p.x + mx * 30 * p.z, tw = .6 + .4 * Math.sin(t / 700 + p.ph);
        var g = ctx.createRadialGradient(x, p.y, 0, x, p.y, p.r * 6);
        g.addColorStop(0, 'rgba(' + p.c + ',' + (p.a * tw) + ')'); g.addColorStop(1, 'rgba(' + p.c + ',0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, p.y, p.r * 6, 0, 6.2832); ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      if (!reduce && run) raf = requestAnimationFrame(frame);
    }
    hero.addEventListener('pointermove', function (e) { var r = hero.getBoundingClientRect(); mx = (e.clientX - r.left) / r.width - .5; });
    addEventListener('resize', function () { size(); if (reduce) frame(0); });
    new IntersectionObserver(function (es) { run = es[0].isIntersecting; if (run && !reduce) { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); } }, { threshold: 0 }).observe(hero);
    size(); raf = requestAnimationFrame(frame);
  })();

  /* rotating headline word */
  (function () {
    var rot = $('#rot'), inn = $('#rotIn'); if (!rot) return;
    var w = $$('em', inn), i = 0;
    function set(k, anim) {
      rot.style.width = w[k].offsetWidth + 'px';
      inn.style.transition = anim ? '' : 'none';
      inn.style.transform = 'translateY(' + (-k * 1.28) + 'em)';
    }
    function init() { set(0, false); }
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init); init();
    addEventListener('resize', function () { set(i, false); });
    if (!reduce) setInterval(function () { i = (i + 1) % w.length; set(i, true); }, 2400);
  })();

  /* phone toast cycle */
  (function () {
    var t = $('#toast'); if (!t || reduce) return;
    var msgs = [['↻', '#4f46e5', 'Rent · Rs 25,000 added'], ['!', '#d97706', '80% of your limit used'], ['✓', '#0e8a5f', 'Receipt attached'], ['☁', '#2563eb', 'Backup saved to a file']], k = 0;
    function show() {
      var m = msgs[k++ % msgs.length];
      $('#toastI').textContent = m[0]; t.style.setProperty('--tc', m[1]); $('#toastT').textContent = m[2];
      t.classList.add('show'); setTimeout(function () { t.classList.remove('show'); }, 2600);
    }
    setTimeout(function () { show(); setInterval(show, 4200); }, 2200);
  })();

  /* scroll parallax for the stage */
  (function () {
    var st = $('#stage'); if (!st || reduce) return;
    addEventListener('scroll', function () { st.style.setProperty('--sy', Math.min(scrollY, 1200)); }, { passive: true });
  })();

  /* stage: rising coins */
  var bb = $('#bubbles');
  if (bb && !reduce) {
    var sy = ['Rs', '+', '%', '₨', '✓', 'Rs', '+'];
    for (var m = 0; m < 12; m++) {
      var e = document.createElement('b');
      e.textContent = sy[m % sy.length];
      e.style.cssText = '--x:' + (8 + Math.random() * 84) + '%;--s:' + (26 + Math.random() * 20) + 'px;--t:' + (9 + Math.random() * 7) + 's;--w:' + (3 + Math.random() * 3) + 's;--dl:' + (-Math.random() * 14) + 's';
      bb.appendChild(e);
    }
  }

  /* hero phone tilt */
  var stage = $('#stage'), hp = $('#heroPhone');
  if (!reduce && matchMedia('(hover:hover)').matches) {
    stage.addEventListener('pointermove', function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      hp.style.transform = 'perspective(1200px) rotateY(' + (x * 10) + 'deg) rotateX(' + (-y * 6) + 'deg)';
    });
    stage.addEventListener('pointerleave', function () { hp.style.transform = ''; });
  }

  /* panel toggle + bars */
  var panel = $('#panel'), tabsP = $$('.toggle button', panel), panes = $$('[data-pane]', panel), bg = $('.pillbg', panel);
  function movePill(b) { bg.style.width = b.offsetWidth + 'px'; bg.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)'; }
  function fillBars(p) { $$('.bigbar i', p).forEach(function (i) { i.style.width = '0'; requestAnimationFrame(function () { requestAnimationFrame(function () { i.style.width = i.dataset.w; }); }); }); }
  tabsP.forEach(function (b, i) {
    b.addEventListener('click', function () {
      tabsP.forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      panes.forEach(function (p, j) { p.classList.toggle('on', i === j); });
      movePill(b); fillBars(panes[i]);
    });
  });
  movePill(tabsP[0]); addEventListener('resize', function () { movePill($('.toggle [aria-selected="true"]', panel)); });
  new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { fillBars(panes[0]); o.disconnect(); } }, { threshold: .4 }).observe(panel);

  /* 3D phone on scroll */
  var tilt = $('#tilt'), tp = $('.phone', tilt);
  function tiltUpdate() {
    if (reduce) { tp.style.setProperty('--rx', '0deg'); tp.style.setProperty('--ry', '0deg'); tp.style.setProperty('--rz', '0deg'); return; }
    var r = tilt.getBoundingClientRect(), vh = innerHeight;
    var p = Math.min(1, Math.max(0, 1 - (r.top + r.height * .25) / vh)); // 0 → 1 as it scrolls in
    var k = 1 - Math.min(1, p * 1.5);
    tp.style.setProperty('--rx', (18 * k) + 'deg');
    tp.style.setProperty('--ry', (-22 * k) + 'deg');
    tp.style.setProperty('--rz', (6 * k) + 'deg');
  }
  addEventListener('scroll', tiltUpdate, { passive: true }); tiltUpdate();

  /* interactive screens */
  var DUR = 5000;
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  var items = [
    { icon: 'home', t: 'Home & budget', img: 'budget', g: ['#4f46e5', '#8b83ff'], d: 'Your balance, spending limit and the last seven days — the whole month in one glance.' },
    { icon: 'pie', t: 'Reports', img: 'reports', g: ['#5b4be0', '#a79bff'], d: 'A donut of where the money went, by category, for any date range.' },
    { icon: 'chart', t: 'Compare months', img: 'compare', g: ['#4338ca', '#7c74ff'], d: 'See whether this month is lighter or heavier than the last, category by category.' },
    { icon: 'list', t: 'History & search', img: 'history', g: ['#6247e6', '#b3a8ff'], d: 'Every entry in one list, with search and a calendar view when you want it.' },
    { icon: 'repeat', t: 'Recurring bills', img: 'recurring-form', g: ['#4f46e5', '#9b8cff'], d: 'Rent, subscriptions and EMIs: choose a schedule and let the app handle it.' },
    { icon: 'tag', t: 'Your categories', img: 'new-category', g: ['#3f4fd8', '#8aa0ff'], d: 'Create a category and find its icon by searching — over 500 to choose from.' },
    { icon: 'cloud', t: 'Backup & restore', img: 'settings-data', g: ['#4a3fd0', '#8f88ff'], d: 'Export your records to a file and bring them back on any phone.' },
    { icon: 'chat', t: 'Quick add', img: 'quick-add', g: ['#4f46e5', '#8b83ff'], d: 'Type “spent 500 on petrol” or a Roman Urdu sentence — the amount and category are filled in for you.' },
    { icon: 'scan', t: 'Scan receipt', img: 'scan-receipt', g: ['#5b4be0', '#a79bff'], d: 'Photograph a bill. The amount, date and shop are read on your phone and shown as a draft to confirm.' },
    { icon: 'wallet', t: 'Accounts & transfers', img: 'accounts', g: ['#4338ca', '#7c74ff'], d: 'Cash, JazzCash, Easypaisa and bank balances in one place. Record transfers instead of fake expenses.' },
    { icon: 'users', t: 'Lending & borrowing', img: 'lending', g: ['#6247e6', '#b3a8ff'], d: 'Who owes you, whom you owe, partial repayments and a WhatsApp reminder — outside your budget.' },
    { icon: 'flag', t: 'Savings committee', img: 'committee', g: ['#4f46e5', '#9b8cff'], d: 'Track every contribution and your payout turn, with due dates and overdue alerts.' },
    { icon: 'target', t: 'Savings goals', img: 'savings-goals', g: ['#3f4fd8', '#8aa0ff'], d: 'Set a target and a date. The app works out how much to save each month.' },
    { icon: 'bell', t: 'Auto-capture (beta)', img: 'auto-capture', g: ['#4a3fd0', '#8f88ff'], d: 'Payment notifications become drafts you confirm. You choose the apps; the text never leaves your phone.' },
    { icon: 'lock', t: 'Privacy & data', img: 'settings-privacy', g: ['#5b4be0', '#a79bff'], d: 'Optional PIN, daily reminder, backup with receipt photos, and CSV export for Excel.' }
  ];
  var tabs = $('#tabs'), idx = 0, timer = null, paused = false, visible = false;
  items.forEach(function (it, i) {
    var b = document.createElement('button');
    b.className = 'tab'; b.setAttribute('role', 'tab');
    b.innerHTML = '<span class="icon"><svg class="ic"><use href="#i-' + it.icon + '"/></svg></span>' + it.t + '<span class="n">' + pad(i + 1) + '</span><span class="prog"></span>';
    b.addEventListener('click', function () { select(i, true); });
    tabs.appendChild(b);
    new Image().src = 'screens/' + it.img + '.webp';
  });
  var st = $('#stage2');
  function select(i, manual) {
    idx = i;
    var it = items[i];
    $$('.tab', tabs).forEach(function (t, j) {
      var on = j === i; t.setAttribute('aria-selected', on);
      var pr = $('.prog', t); pr.style.animation = 'none'; void pr.offsetWidth; pr.style.animation = '';
    });
    st.style.setProperty('--g1', it.g[0]); st.style.setProperty('--g2', it.g[1]);
    $('#sNum').textContent = 'SCREEN ' + pad(i + 1) + ' / ' + pad(items.length);
    $('#sTitle').textContent = it.t; $('#sText').textContent = it.d;
    var ph = $('#sPhone'), img = $('#sImg');
    img.src = 'screens/' + it.img + '.webp'; img.alt = it.t + ' screen';
    ph.style.animation = 'none'; void ph.offsetWidth; ph.style.animation = '';
    $$('.copy > *', st).forEach(function (el) { el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; });
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (reduce || paused || !visible) return;
    timer = setTimeout(function () { select((idx + 1) % items.length); }, DUR);
  }
  $('.show').addEventListener('pointerenter', function () { paused = true; clearTimeout(timer); $$('.tab[aria-selected="true"] .prog', tabs).forEach(function (p) { p.style.animationPlayState = 'paused'; }); });
  $('.show').addEventListener('pointerleave', function () { paused = false; select(idx); });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) select(idx); else clearTimeout(timer); }, { threshold: .35 }).observe($('.show'));
  select(0);

  /* alert gauge */
  var orbit = $('#orbit');
  $$('.levels button').forEach(function (b) {
    b.addEventListener('click', function () {
      $$('.levels button').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
      orbit.style.setProperty('--p', b.dataset.p); orbit.style.setProperty('--tone', b.dataset.c);
      $('#gNum').textContent = b.dataset.p + '%'; $('#gTag').textContent = b.dataset.t;
    });
  });

  /* count up */
  var cio = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      var el = e.target, to = +el.dataset.count, suf = el.dataset.suffix || '';
      if (reduce || !to) { el.textContent = to + suf; return; }
      var t0 = performance.now();
      (function step(t) { var p = Math.min(1, (t - t0) / 1400); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))) + suf; if (p < 1) requestAnimationFrame(step); })(t0);
    });
  }, { threshold: .6 });
  $$('[data-count]').forEach(function (el) { cio.observe(el); });
})();
