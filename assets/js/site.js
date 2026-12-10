/* US GAMES · small progressive enhancements. Everything works without JS. */
(function () {
  'use strict';
  var d = document, root = d.documentElement;
  root.classList.remove('no-js'); root.classList.add('js');

  // Opened straight from disk (file://)? Folder links need an explicit index.html.
  if (location.protocol === 'file:') {
    d.querySelectorAll('a[href]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (!/^[a-z]+:|^#|^\/\//i.test(h)) {
        var m = h.match(/^([^#?]*)(.*)$/);
        if (m[1] === '' || /\/$/.test(m[1])) a.setAttribute('href', m[1] + 'index.html' + m[2]);
      }
    });
  }

  // Language choice is remembered (localStorage only; no cookies).
  d.querySelectorAll('[data-lang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { localStorage.setItem('usg-lang', a.getAttribute('data-lang')); } catch (e) {}
    });
  });

  // Header: border on scroll + mobile menu
  var head = d.querySelector('.site-head');
  if (head) {
    var onScroll = function () { head.classList.toggle('scrolled', window.scrollY > 4); };
    onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
    var btn = head.querySelector('.menu-btn'), nav = head.querySelector('.nav');
    if (btn && nav) {
      var setOpen = function (o) { nav.classList.toggle('open', o); btn.setAttribute('aria-expanded', String(o)); };
      btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nav.classList.contains('open')) { setOpen(false); btn.focus(); } });
    }
  }

  // Reveal on scroll (skipped entirely when reduced motion is preferred)
  var rv = d.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    rv.forEach(function (el) { io.observe(el); });
  } else rv.forEach(function (el) { el.classList.add('in'); });

  // Screenshot gallery: arrows + lightbox
  d.querySelectorAll('.gallery-wrap').forEach(function (wrap) {
    var list = wrap.querySelector('.gallery'), prev = wrap.querySelector('.gal-prev'), next = wrap.querySelector('.gal-next');
    var links = Array.prototype.slice.call(list.querySelectorAll('a'));
    var step = function () { var li = list.querySelector('li'); return li ? li.getBoundingClientRect().width + 16 : 240; };
    var upd = function () {
      if (!prev) return;
      prev.disabled = list.scrollLeft < 4;
      next.disabled = list.scrollLeft + list.clientWidth >= list.scrollWidth - 4;
    };
    if (prev) {
      prev.addEventListener('click', function () { list.scrollBy({ left: -step(), behavior: 'smooth' }); });
      next.addEventListener('click', function () { list.scrollBy({ left: step(), behavior: 'smooth' }); });
      list.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
    }
    var dlg = wrap.querySelector('dialog');
    if (!dlg || typeof dlg.showModal !== 'function') return;
    var img = dlg.querySelector('img'), cap = dlg.querySelector('p'), cur = 0, opener = null;
    var show = function (i) {
      cur = (i + links.length) % links.length;
      var a = links[cur], t = a.querySelector('img');
      img.src = a.getAttribute('href'); img.alt = t.alt;
      cap.textContent = (cur + 1) + ' / ' + links.length + ' · ' + (a.getAttribute('data-cap') || '');
    };
    links.forEach(function (a, i) {
      a.addEventListener('click', function (e) { e.preventDefault(); opener = a; show(i); dlg.showModal(); });
    });
    dlg.querySelector('.x').addEventListener('click', function () { dlg.close(); });
    dlg.querySelector('.pv').addEventListener('click', function () { show(cur - 1); });
    dlg.querySelector('.nx').addEventListener('click', function () { show(cur + 1); });
    dlg.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.classList.contains('lb-inner')) dlg.close(); });
    dlg.addEventListener('close', function () { if (opener) opener.focus(); });
    var sx = null;
    dlg.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    dlg.addEventListener('touchend', function (e) {
      if (sx === null) return; var dx = e.changedTouches[0].clientX - sx; sx = null;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
    });
  });

  var y = d.getElementById('year'); if (y) y.textContent = new Date().getFullYear();
})();
