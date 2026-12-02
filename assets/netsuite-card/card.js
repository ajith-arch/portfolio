/* NetSuite card: live on hover (desktop) or while in view (touch).
   Cross-fades five real "published" frames; extra frames load on first use. */
(function () {
  'use strict';
  var card = document.querySelector('[data-nsc]');
  if (!card) return;
  var imgs = Array.prototype.slice.call(card.querySelectorAll('.nsc-stage img'));
  var label = card.querySelector('.nsc-step span'), count = card.querySelector('.nsc-step b');
  var names = ['Utes Script Baseball Jersey', 'Interlocking UU Hockey Jersey', 'Utah Est. 1850 Hoodie', 'Interlocking UU Raglan Tee', 'UU Mock Neck Fitted Tee'];
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var i = 0, timer = 0, loaded = false;

  function load() {
    if (loaded) return; loaded = true;
    imgs.forEach(function (im) { if (!im.getAttribute('src')) im.src = im.dataset.src; });
  }
  function show(n) {
    imgs.forEach(function (im, j) { im.classList.toggle('is-on', j === n); });
    count.textContent = (n + 1) + '/5';
    label.classList.add('is-swap');
    setTimeout(function () { label.textContent = names[n] + ' · published'; label.classList.remove('is-swap'); }, 180);
  }
  function start() {
    if (card.classList.contains('is-live')) return;
    load(); card.classList.add('is-live');
    if (reduce) return;
    timer = setInterval(function () { i = (i + 1) % imgs.length; show(i); }, 1700);
  }
  function stop() {
    card.classList.remove('is-live');
    clearInterval(timer); timer = 0;
  }

  var hover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (hover) {
    card.addEventListener('mouseenter', start);
    card.addEventListener('mouseleave', stop);
    card.addEventListener('focus', start);
    card.addEventListener('blur', stop);
    new IntersectionObserver(function (es, o) { if (es[0].isIntersecting) { setTimeout(load, 800); o.disconnect(); } }, { rootMargin: '200px 0px' }).observe(card);
  } else {
    new IntersectionObserver(function (es) { es[0].isIntersecting ? start() : stop(); }, { threshold: .5 }).observe(card);
  }
})();
