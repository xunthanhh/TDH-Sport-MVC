/*
 * TDH Sport — Vanilla JavaScript
 * Bulletproof initialization. No dependencies. No modules. No races.
 *
 * SAFETY ARCHITECTURE:
 *   1. Loader is display:none by default in CSS. JS adds .is-active to show it.
 *   2. If JS fails entirely, loader never appears, page is immediately usable.
 *   3. Safety timeout force-removes loader after 5s even if animation fails.
 *   4. Loader element is removed from DOM (not just hidden) when done.
 *   5. Body overflow is always restored.
 *   6. cursor:none only applies when html.cursor-ready is set by JS.
 *   7. Content has CSS safety animation that reveals it after 4s even if JS fails.
 */
(function () {
  'use strict';

  /* Prevent double initialization */
  if (window.__tdhInitialized) return;
  window.__tdhInitialized = true;

  /* ═══════════════════════════════════════════════════
   *  Section 1 — Cinematic Liquid-Fill Loader
   * ═══════════════════════════════════════════════════ */

  function initLoader() {
    var loader = document.getElementById('tdh-loader');
    var app = document.getElementById('tdh-app');

    // If no loader element, reveal content immediately
    if (!loader) {
      if (app) { app.classList.remove('app--hidden'); app.classList.add('app--reveal'); }
      document.body.style.overflow = '';
      return;
    }

    // Lock scroll during loading
    document.body.style.overflow = 'hidden';

    // Show the loader
    loader.classList.add('is-active');

    var liquid = loader.querySelector('.loader__liquid');
    var wave1 = loader.querySelector('.loader__wave-1');
    var wave2 = loader.querySelector('.loader__wave-2');
    var sheen = loader.querySelector('.loader__sheen');
    var wordmark = loader.querySelector('.loader__wordmark');

    var PHASES = { FILL: 400, SHEEN: 1900, SCALE: 2200, EXIT: 2600, DONE: 3200 };

    // Liquid wave animation
    var liquidRaf = 0;
    var liquidStart = null;

    function animateLiquid(ts) {
      if (!liquidStart) liquidStart = ts;
      var elapsed = ts - liquidStart;
      var progress = Math.min(elapsed / 1500, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var y = 420 - eased * 420;

      if (liquid) liquid.setAttribute('transform', 'translate(0 ' + y + ')');
      if (wave1) wave1.setAttribute('transform', 'translate(' + (Math.sin(elapsed / 200) * 10) + ' 0)');
      if (wave2) wave2.setAttribute('transform', 'translate(' + (Math.cos(elapsed / 250) * 8) + ' 0)');

      if (elapsed < 1600) {
        liquidRaf = requestAnimationFrame(animateLiquid);
      }
    }

    function startLiquid() {
      liquidStart = null;
      cancelAnimationFrame(liquidRaf);
      liquidRaf = requestAnimationFrame(animateLiquid);
    }

    // Phase timers
    var timers = [];

    timers.push(setTimeout(function () {
      loader.classList.add('loader--fill');
      startLiquid();
      if (wordmark) wordmark.classList.add('is-visible');
    }, PHASES.FILL));

    timers.push(setTimeout(function () {
      loader.classList.remove('loader--fill');
      loader.classList.add('loader--sheen');
      if (sheen) sheen.classList.add('is-active');
    }, PHASES.SHEEN));

    timers.push(setTimeout(function () {
      loader.classList.remove('loader--sheen');
      loader.classList.add('loader--scale');
    }, PHASES.SCALE));

    timers.push(setTimeout(function () {
      loader.classList.remove('loader--scale');
      loader.classList.add('loader--exit');
    }, PHASES.EXIT));

    // Final cleanup — THIS is the critical function
    function finishLoading() {
      // Reveal content
      if (app) {
        app.classList.remove('app--hidden');
        app.classList.add('app--reveal');
      }
      // Restore scroll
      document.body.style.overflow = '';
      window.scrollTo(0, 0);
      // Remove loader from DOM completely
      if (loader && loader.parentNode) {
        loader.parentNode.removeChild(loader);
      }
      // Cancel animation
      cancelAnimationFrame(liquidRaf);
      // Clear timers
      timers.forEach(function (t) { clearTimeout(t); });
      timers = [];
    }

    timers.push(setTimeout(finishLoading, PHASES.DONE));

    // SAFETY: If something goes wrong, force-finish after 5 seconds
    setTimeout(finishLoading, 5000);
  }

  /* ═══════════════════════════════════════════════════
   *  Section 2 — Motion Library
   * ═══════════════════════════════════════════════════ */

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isTouch = 'ontouchstart' in window && /Mobi|Android/i.test(navigator.userAgent);
  var noHover = window.matchMedia('(hover: none)').matches;

  // 2.1 — Smooth scrolling
  function smoothScroll() {
    if (reducedMotion || isTouch) return;

    var target = window.scrollY;
    var current = target;
    var raf = 0;
    var ticking = false;
    var ease = 0.085;

    function loop() {
      var diff = target - current;
      current += diff * ease;
      if (Math.abs(diff) < 0.4) {
        current = target;
        ticking = false;
        return;
      }
      window.scrollTo(0, current);
      raf = requestAnimationFrame(loop);
    }

    window.addEventListener('scroll', function () {
      target = window.scrollY;
      if (!ticking) {
        ticking = true;
        raf = requestAnimationFrame(loop);
      }
    }, { passive: true });
  }

  // 2.2 — Scroll reveal
  function scrollReveal() {
    var els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    els.forEach(function (el) { io.observe(el); });
  }

  // 2.3 — Parallax
  function parallax() {
    var els = document.querySelectorAll('[data-parallax]');
    if (!els.length || reducedMotion) return;

    var raf = 0;

    function update() {
      var vh = window.innerHeight;
      els.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var center = rect.top + rect.height / 2;
        var distance = center - vh / 2;
        var speed = parseFloat(el.getAttribute('data-parallax')) || 0.15;
        var move = distance * speed * -1;
        el.style.transform = 'translate3d(0, ' + move.toFixed(2) + 'px, 0)';
      });
      raf = 0;
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener('resize', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  // 2.4 — Mouse parallax
  function mouseParallax() {
    var els = document.querySelectorAll('[data-mouse-parallax]');
    if (!els.length || noHover) return;

    var raf = 0;
    var mx = 0, my = 0;

    function update() {
      els.forEach(function (el) {
        var depth = parseFloat(el.getAttribute('data-mouse-parallax')) || 0.02;
        var tx = mx * depth * 100;
        var ty = my * depth * 100;
        el.style.transform = 'translate3d(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px, 0)';
      });
      raf = 0;
    }

    window.addEventListener('mousemove', function (e) {
      mx = (e.clientX / window.innerWidth - 0.5) * 2;
      my = (e.clientY / window.innerHeight - 0.5) * 2;
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
  }

  // 2.5 — Count-up animation
  function counters() {
    var els = document.querySelectorAll('[data-count]');
    if (!els.length) return;

    function animate(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
      var suffix = el.getAttribute('data-suffix') || '';
      var prefix = el.getAttribute('data-prefix') || '';
      var duration = 1800;
      var start = performance.now();

      function tick(now) {
        var p = Math.min((now - start) / duration, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        var val = (target * eased).toFixed(decimals);
        el.textContent = prefix + val + suffix;
        if (p < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = prefix + target.toFixed(decimals) + suffix;
        }
      }

      requestAnimationFrame(tick);
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    els.forEach(function (el) { io.observe(el); });
  }

  // 2.6 — 3D tilt
  function tilt() {
    var els = document.querySelectorAll('[data-tilt]');
    if (!els.length || noHover) return;

    els.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var px = (e.clientX - rect.left) / rect.width - 0.5;
        var py = (e.clientY - rect.top) / rect.height - 0.5;
        el.style.transform = 'perspective(900px) rotateX(' + (-py * 6).toFixed(2) + 'deg) rotateY(' + (px * 8).toFixed(2) + 'deg) translateY(-6px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  // 2.7 — Magnetic hover
  function magnetic() {
    var els = document.querySelectorAll('[data-magnetic]');
    if (!els.length || noHover) return;

    els.forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var rect = el.getBoundingClientRect();
        var x = e.clientX - rect.left - rect.width / 2;
        var y = e.clientY - rect.top - rect.height / 2;
        el.style.transform = 'translate(' + (x * 0.25) + 'px, ' + (y * 0.25) + 'px)';
      });
      el.addEventListener('mouseleave', function () {
        el.style.transform = '';
      });
    });
  }

  // 2.8 — Custom cursor
  function customCursor() {
    if (noHover || reducedMotion) return;

    var dot = document.createElement('div');
    var ring = document.createElement('div');
    dot.className = 'cursor-dot';
    ring.className = 'cursor-ring';
    document.body.appendChild(dot);
    document.body.appendChild(ring);

    var mx = window.innerWidth / 2;
    var my = window.innerHeight / 2;
    var rx = mx, ry = my;
    var raf = 0;

    function loop() {
      rx += (mx - rx) * 0.18;
      ry += (my - ry) * 0.18;
      ring.style.transform = 'translate3d(' + (rx - 18) + 'px, ' + (ry - 18) + 'px, 0)';
      raf = 0;
      if (Math.abs(mx - rx) > 0.5 || Math.abs(my - ry) > 0.5) {
        raf = requestAnimationFrame(loop);
      }
    }

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX;
      my = e.clientY;
      dot.style.transform = 'translate3d(' + (mx - 4) + 'px, ' + (my - 4) + 'px, 0)';
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });

    document.addEventListener('mouseover', function (e) {
      var target = e.target.closest('[data-cursor], a, button, input');
      if (target) {
        var type = target.getAttribute('data-cursor') || 'link';
        ring.classList.add('cursor-ring--active');
        if (type === 'card') ring.classList.add('cursor-ring--card');
        if (type === 'view') ring.classList.add('cursor-ring--view');
        dot.classList.add('cursor-dot--active');
      }
    });

    document.addEventListener('mouseout', function (e) {
      var target = e.target.closest('[data-cursor], a, button, input');
      if (target) {
        ring.classList.remove('cursor-ring--active', 'cursor-ring--card', 'cursor-ring--view');
        dot.classList.remove('cursor-dot--active');
      }
    });

    document.addEventListener('mousedown', function () { ring.classList.add('cursor-ring--down'); });
    document.addEventListener('mouseup', function () { ring.classList.remove('cursor-ring--down'); });

    // Only hide native cursor after custom cursor is confirmed working
    document.documentElement.classList.add('cursor-ready');
  }

  // 2.9 — Ripple effect
  function ripple() {
    var els = document.querySelectorAll('[data-ripple]');
    if (!els.length || noHover) return;

    els.forEach(function (el) {
      el.addEventListener('click', function (e) {
        var rect = el.getBoundingClientRect();
        var size = Math.max(rect.width, rect.height);
        var x = e.clientX - rect.left - size / 2;
        var y = e.clientY - rect.top - size / 2;
        var r = document.createElement('span');
        r.className = 'ripple';
        r.style.width = size + 'px';
        r.style.height = size + 'px';
        r.style.left = x + 'px';
        r.style.top = y + 'px';
        el.appendChild(r);
        setTimeout(function () {
          if (r.parentNode) r.parentNode.removeChild(r);
        }, 700);
      });
    });
  }

  /* ═══════════════════════════════════════════════════
   *  Section 3 — Site Interactions
   * ═══════════════════════════════════════════════════ */

  // 3.1 — Navbar shrink on scroll
  function navbarShrink() {
    var nav = document.querySelector('.nav');
    if (!nav) return;

    function onScroll() {
      if (window.scrollY > 40) {
        nav.classList.add('nav--shrink');
      } else {
        nav.classList.remove('nav--shrink');
      }
    }

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // 3.2 — Mobile menu
  function mobileMenu() {
    var openBtn = document.querySelector('.nav__burger--open');
    var closeBtn = document.querySelector('.nav__burger--close');
    var menu = document.querySelector('.mobile-menu');
    var overlay = document.querySelector('.mobile-menu__overlay');

    if (!menu) return;

    function open() {
      menu.classList.add('is-open');
      if (overlay) overlay.classList.add('is-visible');
      document.body.style.overflow = 'hidden';
    }

    function close() {
      menu.classList.remove('is-open');
      if (overlay) overlay.classList.remove('is-visible');
      document.body.style.overflow = '';
    }

    if (openBtn) openBtn.addEventListener('click', open);
    if (closeBtn) closeBtn.addEventListener('click', close);
    if (overlay) overlay.addEventListener('click', close);

    // Close on nav link click
    var links = menu.querySelectorAll('a');
    links.forEach(function (link) {
      link.addEventListener('click', close);
    });

    // Close on Escape
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('is-open')) {
        close();
      }
    });
  }

  // 3.3 — Products tab switching
  function productTabs() {
    var tabs = document.querySelectorAll('.products__tab');
    var grid = document.querySelector('.products__grid');
    if (!tabs.length || !grid) return;

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-tab');

        tabs.forEach(function (t) { t.classList.remove('is-active'); });
        tab.classList.add('is-active');

        var items = grid.querySelectorAll('[data-tag]');
        items.forEach(function (item) {
          if (item.getAttribute('data-tag') === target) {
            item.style.display = '';
            item.classList.remove('is-visible');
            void item.offsetWidth;
            item.classList.add('is-visible');
          } else {
            item.style.display = 'none';
          }
        });
      });
    });
  }

  // 3.4 — Newsletter form
  function newsletter() {
    var form = document.querySelector('.newsletter__form');
    if (!form) return;

    var input = form.querySelector('input[type="email"]');
    var submitText = form.querySelector('.newsletter__submit-text');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!input || !input.value.trim()) return;
      if (submitText) submitText.textContent = 'Subscribed ✓';
      input.value = '';
      setTimeout(function () {
        if (submitText) submitText.textContent = 'Subscribe';
      }, 3500);
    });
  }

  // 3.5 — Scroll progress bar
  function progressBar() {
    var bar = document.querySelector('.progress__bar');
    if (!bar) return;

    var raf = 0;

    function update() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      var p = h > 0 ? (window.scrollY / h) * 100 : 0;
      bar.style.transform = 'scaleX(' + (p / 100) + ')';
      raf = 0;
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  // 3.6 — Hero scroll parallax + fade
  function heroScroll() {
    var hero = document.querySelector('.hero');
    if (!hero) return;

    var raf = 0;

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(function () {
        var y = window.scrollY;
        hero.style.setProperty('--scroll', (y * 0.4) + 'px');
        hero.style.setProperty('--opacity', Math.max(0, 1 - y / 700));
        raf = 0;
      });
    }, { passive: true });

    setTimeout(function () { hero.classList.add('is-loaded'); }, 80);
  }

  /* ═══════════════════════════════════════════════════
   *  Section 4 — Initialization
   * ═══════════════════════════════════════════════════ */

  function init() {
    initLoader();

    smoothScroll();
    scrollReveal();
    parallax();
    mouseParallax();
    counters();
    tilt();
    magnetic();
    customCursor();
    ripple();

    navbarShrink();
    mobileMenu();
    productTabs();
    newsletter();
    progressBar();
    heroScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
