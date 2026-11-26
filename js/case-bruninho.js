(function () {
  'use strict';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Entrada suave */
  var items = document.querySelectorAll('.reveal');
  if (reduced || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* Pílula do capítulo atual */
  var pills = document.querySelectorAll('.pills a');
  var pillBar = document.querySelector('.pills');
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        pills.forEach(function (p) {
          var on = p.getAttribute('href') === '#' + e.target.id;
          p.classList.toggle('is-active', on);
          if (on) pillBar.scrollTo({ left: p.offsetLeft - 20, behavior: reduced ? 'auto' : 'smooth' });
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    pills.forEach(function (p) {
      var s = document.querySelector(p.getAttribute('href'));
      if (s) spy.observe(s);
    });
  }

  /* Só um vídeo tocando por vez */
  var videos = document.querySelectorAll('video');
  videos.forEach(function (v) {
    v.addEventListener('play', function () {
      videos.forEach(function (o) { if (o !== v) o.pause(); });
    });
  });

  /* Indicadores dos carrosséis do celular */
  document.querySelectorAll('[data-rail]').forEach(function (track) {
    var slides = Array.prototype.slice.call(track.children);
    if (slides.length < 2) return;
    var dots = document.createElement('div');
    dots.className = 'dots';
    slides.forEach(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('aria-label', 'Ir para o item ' + (i + 1) + ' de ' + slides.length);
      b.addEventListener('click', function () {
        track.scrollTo({ left: slide.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: reduced ? 'auto' : 'smooth' });
      });
      dots.appendChild(b);
    });
    track.parentNode.insertBefore(dots, track.nextSibling);
    var btns = dots.children, ticking = false;
    var update = function () {
      ticking = false;
      var step = (slides[1].offsetLeft - slides[0].offsetLeft) || 1;
      var idx = Math.round(track.scrollLeft / step);
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) idx = slides.length - 1;
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('is-active', i === idx);
    };
    track.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    update();
  });
})();
