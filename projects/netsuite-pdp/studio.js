/* PDP Studio case study interactions. No dependencies. */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- Top bar: solid after hero, progress line ---------- */
  var bar = $('#bar'), rail = $('#rail'), hero = $('.hero');
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
      bar.style.setProperty('--p', h > 0 ? Math.min(1, y / h) : 0);
      var past = y > hero.offsetHeight - 80;
      bar.classList.toggle('is-solid', past);
      rail.classList.toggle('is-on', past);
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Chapter rail highlight ---------- */
  var links = $$('a', rail);
  var secIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      links.forEach(function (a) { a.classList.toggle('is-on', a.getAttribute('href') === '#' + e.target.id); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  links.forEach(function (a) { var t = $(a.getAttribute('href')); if (t) secIO.observe(t); });

  /* ---------- Reveal on scroll + count-ups ---------- */
  function countUp(el) {
    var to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0);
    if (reduce) return;
    var t0 = null, dur = 1300;
    function step(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      el.textContent = (to * e).toFixed(dec);
      if (k < 1) requestAnimationFrame(step); else el.textContent = to.toFixed(dec);
    }
    requestAnimationFrame(step);
  }
  var revIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('is-in');
      $$('[data-count]', e.target).forEach(countUp);
      revIO.unobserve(e.target);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  $$('.reveal, #gantt').forEach(function (el) { revIO.observe(el); });

  /* ---------- Lazy videos: play only while visible ---------- */
  var vidIO = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      var v = e.target;
      if (e.isIntersecting) {
        if (v.preload === 'none') { v.preload = 'auto'; }
        if (!reduce) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
      } else { v.pause(); }
    });
  }, { rootMargin: '150px 0px' });
  $$('video[data-lazy]').forEach(function (v) { vidIO.observe(v); });

  /* ---------- Hero studio: publishes a real week's drop, one product at a time ---------- */
  var stage = $('#stage');
  var steps = $$('#steps li'), checks = $$('#checks li'), drops = $$('#drop i');
  var ringV = $('#ringV'), ringN = $('#ringN'), ringL = $('#ringL'), pub = $('#pubBtn'), heroDraft = $('#heroDraft');
  var P = [
    { img: 'baseball-jersey', title: 'Utes Script Baseball Jersey · Black', short: 'Utes Script Baseball Jersey',
      text: 'A black button-front baseball jersey with the Utes script across the chest in red, finished with red piping down the placket and around the sleeves.' },
    { img: 'hockey-jersey', title: 'Interlocking UU Hockey Jersey · Red', short: 'Interlocking UU Hockey Jersey',
      text: 'A red hockey-style jersey with the interlocking UU on the chest, a lace-up collar, and black and white stripes across the sleeves and hem.' },
    { img: 'hoodie', title: 'Utah Est. 1850 Hoodie · Oatmeal', short: 'Utah Est. 1850 Hoodie',
      text: 'An oatmeal pullover hoodie with UTAH and EST. 1850 arched across the chest in red. An easy everyday layer for campus.' },
    { img: 'raglan-tee', title: 'Interlocking UU Raglan Tee · Cream / Red', short: 'Interlocking UU Raglan Tee',
      text: 'A cream raglan tee with red sleeves and a red interlocking UU across the front. A classic varsity look that pairs with denim.' },
    { img: 'mock-neck-tee', title: 'UU Mock Neck Fitted Tee · Red', short: 'UU Mock Neck Fitted Tee',
      text: 'A fitted red mock-neck tee with a small interlocking UU on the chest. A clean, minimal way to wear the colours.' }
  ];
  var C = 2 * Math.PI * 28, cur = 0;

  function setScore(n, label) {
    ringV.style.strokeDashoffset = (C * (1 - n / 100)).toFixed(1);
    ringV.style.stroke = n >= 90 ? '#3f5f4a' : n >= 60 ? '#2a2f3a' : '#a98b6d';
    ringL.textContent = label;
    var from = +ringN.textContent || 0, t0 = null;
    function step(t) { if (!t0) t0 = t; var k = Math.min(1, (t - t0) / 600); ringN.textContent = Math.round(from + (n - from) * k); if (k < 1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  function setStep(i) { steps.forEach(function (li, j) { li.classList.toggle('is-done', j < i); li.classList.toggle('is-now', j === i); }); }
  function check(i) { if (checks[i]) checks[i].classList.add('ok'); }
  function type(el, text, ms, done) {
    var i = 0; el.innerHTML = '<span class="caret"></span>';
    var caret = el.firstChild;
    (function tick() {
      if (i >= text.length) { if (done) done(); return; }
      var n = Math.min(text.length, i + 2 + Math.round(Math.random() * 2));
      caret.insertAdjacentText('beforebegin', text.slice(i, n)); i = n;
      timers.push(setTimeout(tick, ms));
    })();
  }
  var timers = [];
  function later(fn, ms) { timers.push(setTimeout(fn, ms)); }
  function showProduct(p) {
    var box = $('#prodImg'), pic = $('#prodPic');
    box.classList.add('is-swap');
    later(function () {
      pic.src = 'netsuite-pdp/products/' + p.img + '.webp';
      $('#prevPic').src = pic.src;
      box.classList.remove('is-swap');
    }, 300);
    $('#crumb').textContent = p.title; $('#prodTitle').textContent = p.title; $('#prevName').textContent = p.short;
  }
  function updateDrop() {
    drops.forEach(function (d, j) { d.classList.toggle('is-done', j < cur); d.classList.toggle('is-now', j === cur); });
    $('#dropCount').textContent = cur + ' of ' + P.length + ' published';
  }
  function runOne() {
    if (cur >= P.length) { cur = 0; }
    var p = P[cur];
    checks.forEach(function (c) { c.classList.remove('ok'); });
    pub.classList.remove('is-ready'); pub.textContent = 'Publish';
    heroDraft.innerHTML = '<span class="caret"></span>';
    ringN.textContent = '0'; setScore(0, 'Add media and content');
    updateDrop(); showProduct(p);
    setStep(0); later(function () { check(0); setScore(20, 'Title and category set'); }, 400);
    later(function () { setStep(1); check(1); setScore(44, 'Primary image added'); }, 1000);
    later(function () {
      setStep(2);
      type(heroDraft, p.text, 26, function () {
        check(2); setScore(70, 'Description reviewed');
        later(function () { setStep(3); check(3); setScore(86, 'Price and tax code set'); }, 500);
        later(function () { setStep(4); check(4); setScore(96, 'Ready to publish'); }, 1100);
        later(function () { setStep(6); pub.classList.add('is-ready'); pub.textContent = 'Published ✓'; cur++; updateDrop(); }, 1800);
        later(runOne, 3600);
      });
    }, 1600);
  }
  if (stage) {
    var started = false;
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting || started) return;
        stage.classList.add('is-in'); started = true;
        if (reduce) {
          setStep(6); checks.forEach(function (c) { c.classList.add('ok'); });
          heroDraft.textContent = P[0].text; setScore(96, 'Ready to publish'); pub.classList.add('is-ready'); cur = 0; updateDrop();
        } else { runOne(); }
      });
    }, { threshold: .2 }).observe(stage);
  }

  /* ---------- Tab maze toggle ---------- */
  var maze = $('#maze');
  if (maze) {
    var stat = $('#mazeStat'), note = $('#mazeNote');
    var copy = {
      before: ['<b>18+</b>transitions per SKU', 'Every trip ends back at Web Store. Users finish content, then remember visibility, categories, images and cross-sell live somewhere else.'],
      after: ['<b>6</b>steps, one screen', 'The same work in the order people think. Visibility, categories and cross-sell are steps on the path, and media is uploaded in place.']
    };
    function draw(path) {
      if (reduce) return;
      var L = path.getTotalLength();
      path.style.transition = 'none'; path.style.strokeDasharray = L; path.style.strokeDashoffset = L;
      path.getBoundingClientRect();
      path.style.transition = 'stroke-dashoffset 1.8s cubic-bezier(.65,0,.35,1)'; path.style.strokeDashoffset = 0;
    }
    function setMode(m) {
      maze.dataset.mode = m;
      $$('.toggle button', maze).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.mode === m); });
      stat.innerHTML = copy[m][0]; note.textContent = copy[m][1];
      draw($(m === 'before' ? '#routeB' : '#routeA'));
    }
    $$('.toggle button', maze).forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.mode); }); });
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { draw($('#routeB')); o.disconnect(); } }, { threshold: .4 }).observe(maze);
  }

  /* ---------- Live AI demo (deterministic simulation of the panel rules) ---------- */
  var demo = $('#demo');
  if (demo) {
    var A = {
      cap: '20 oz capacity', steel: 'Stainless steel', vac: 'Double-wall vacuum', copper: 'Copper-coated', lid: 'Spill-resistant lid', design: 'Bryce Canyon artwork'
    };
    var tone = 'expert';
    function on(k) { var b = $('.attr[data-k="' + k + '"]', demo); return b && b.getAttribute('aria-pressed') === 'true'; }
    function g(k, text) { return on(k) ? '<span class="g" data-src="' + A[k] + '">' + text + '</span>' : null; }
    function flag(field) { return '<span class="flag">[confirm: ' + field + ']</span>'; }
    function build() {
      var missing = [], used = 0;
      function need(k, text, field) { var x = g(k, text); if (x) { used++; return x; } missing.push(field); return flag(field); }
      var cap = need('cap', '20 oz', 'capacity');
      var mat = need('steel', 'stainless steel', 'material');
      var vac = need('vac', 'double-wall vacuum insulation', 'insulation');
      var art = on('design') ? (used++, g('design', 'Bryce Canyon artwork')) : null;
      var cop = on('copper') ? (used++, g('copper', 'copper-coated')) : null;
      var lid = on('lid') ? (used++, g('lid', 'spill-resistant lid')) : null;
      var html;
      if (tone === 'short') {
        html = 'Powder Tumbler, Bryce Canyon. ' + cap + ', ' + mat + ', ' + vac + (lid ? ', ' + lid : '') + '.' + (art ? ' Features ' + art + '.' : '');
      } else if (tone === 'friendly') {
        html = 'Take a little Bryce Canyon to class. This ' + cap + ' tumbler is made from ' + mat + (cop ? ' and ' + cop + ' inside' : '') + ', and ' + vac + ' keeps coffee hot and water cold between lectures.' + (lid ? ' The ' + lid + ' means it can ride in your backpack.' : '') + (art ? ' Plus, ' + art + ' you will actually want to show off.' : '');
      } else {
        html = 'Inspired by Bryce Canyon National Park, this ' + cap + ' powder tumbler is built from ' + mat + ' with ' + vac + (cop ? ' and a ' + cop + ' inner wall' : '') + ' to hold temperature for hot and cold drinks.' + (lid ? ' A ' + lid + ' makes it easy to carry.' : '') + (art ? ' Finished with ' + art + '.' : '');
      }
      return { html: html, missing: missing, used: used };
    }
    var draftEl = $('#draft'), genBtn = $('#gen');
    function render() {
      var r = build();
      genBtn.disabled = true;
      draftEl.innerHTML = '<span class="ai-tag draft__tag"><svg viewBox="0 0 24 24" fill="currentColor" width="11" height="11"><path d="M12 2.5c.9 5.2 2.8 7.1 8 8-5.2.9-7.1 2.8-8 8-.9-5.2-2.8-7.1-8-8 5.2-.9 7.1-2.8 8-8z"/></svg>AI draft</span><span class="caret"></span>';
      var tmp = document.createElement('div'); tmp.innerHTML = r.html;
      var nodes = Array.prototype.slice.call(tmp.childNodes), caret = draftEl.lastChild;
      var i = 0;
      (function next() {
        if (i >= nodes.length) { caret.remove(); finish(r); return; }
        caret.parentNode.insertBefore(nodes[i++], caret);
        setTimeout(next, reduce ? 0 : 70);
      })();
    }
    function finish(r) {
      genBtn.disabled = false;
      $('#cG').innerHTML = '<span class="ok">✓ ' + r.used + ' of ' + r.used + ' phrases sourced</span>';
      $('#cM').innerHTML = r.missing.length ? '<span class="wn">' + r.missing.length + ' flagged: ' + r.missing.join(', ') + '</span>' : '<span class="ok">None</span>';
      $('#cP').innerHTML = r.missing.length ? '<span class="wn">Blocked until confirmed</span>' : '<span class="ok">Ready for editor review</span>';
    }
    $$('.attr', demo).forEach(function (b) { b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') !== 'true'); }); });
    $$('#tones button', demo).forEach(function (b) { b.addEventListener('click', function () { tone = b.dataset.t; $$('#tones button', demo).forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); }); });
    genBtn.addEventListener('click', render);
  }

  /* ---------- Before/after slider ---------- */
  var cmp = $('#compare');
  if (cmp) { var rng = $('input', cmp); rng.addEventListener('input', function () { cmp.style.setProperty('--x', rng.value + '%'); }); }

  /* ---------- Impact calculator ---------- */
  var sk = $('#skus');
  if (sk) {
    var fmt = function (n) { return n.toLocaleString('en-US'); };
    var upd = function () {
      var n = +sk.value, min = 22 * n, h = min / 60;
      $('#cN').textContent = n; $('#cNl').textContent = n + ' SKUs';
      $('#cMin').textContent = fmt(min) + ' min';
      $('#cH').textContent = h.toFixed(1);
      $('#cF').textContent = (Math.floor(h / 40 * 100) / 100).toFixed(2);
    };
    sk.addEventListener('input', upd); upd();
  }
})();
