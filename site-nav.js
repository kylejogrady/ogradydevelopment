/* ============================================
   O'GRADY DEVELOPMENT COMPANY
   Site header behaviour: dropdowns, phone menu groups, active page
   Loaded on every page with  <script src="/site-nav.js" defer></script>
   ============================================ */
(function () {
  'use strict';

  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  var SECTION = {
    'for-sale': 'homes', 'communities': 'homes', 'victoria-farms': 'homes', 'westacres': 'homes',
    'peninsula-shores': 'homes', 'pinecliff': 'homes', 'brook-valley': 'homes', 'sell-land': 'homes',
    'vf19': 'homes', 'vf1179': 'homes', 'ps13': 'homes', 'ps39': 'homes',
    'experience': 'experience', 'our-work': 'work',
    'about': 'about', 'sales-partners': 'about', 'faq': 'about', 'contact': 'about'
  };

  function init() {
    /* Active section in the top bar */
    var sec = SECTION[page];
    if (sec) {
      var a = document.querySelector('.header .nav [data-section="' + sec + '"]');
      if (a) a.classList.add('active');
    }

    /* Desktop dropdowns: hover opens them (CSS); this adds tap/click and keyboard support */
    var items = document.querySelectorAll('.nav-item');
    var coarse = window.matchMedia && window.matchMedia('(hover: none)').matches;
    function closeAll(except) {
      items.forEach(function (it) { if (it !== except) { it.classList.remove('open'); var t = it.querySelector('.nav-link'); if (t) t.setAttribute('aria-expanded', 'false'); } });
    }
    function place(it) {
      var panel = it.querySelector('.nav-panel'), box = it.querySelector('.nav-panel-box'), trig = it.querySelector('.nav-link');
      if (!panel || !box || !trig) return;
      panel.style.left = '';
      var r = box.getBoundingClientRect(), tr = trig.getBoundingClientRect();
      var shift = Math.min(0, window.innerWidth - 24 - r.right);
      if (shift) panel.style.left = (parseFloat(getComputedStyle(panel).left) + shift) + 'px';
      var nr = box.getBoundingClientRect();
      box.style.setProperty('--caret', Math.round(tr.left + tr.width / 2 - nr.left - 7) + 'px');
    }
    items.forEach(function (it) {
      var trig = it.querySelector('.nav-link');
      it.addEventListener('mouseenter', function () { it.classList.remove('closed'); place(it); });
      if (trig) {
        trig.setAttribute('aria-haspopup', 'true');
        trig.setAttribute('aria-expanded', 'false');
        trig.addEventListener('focus', function () { place(it); });
        trig.addEventListener('click', function (e) {
          // On touch screens the first tap opens the menu; a second tap follows the link.
          if (coarse && !it.classList.contains('open')) {
            e.preventDefault(); closeAll(it); it.classList.add('open'); trig.setAttribute('aria-expanded', 'true'); place(it);
          }
        });
      }
      it.querySelectorAll('.nav-panel a').forEach(function (l) {
        l.addEventListener('click', function () { it.classList.add('closed'); closeAll(); });
      });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.nav-item')) closeAll(); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeAll(); items.forEach(function (it) { it.classList.add('closed'); }); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
    });
    items.forEach(function (it) { it.addEventListener('mouseleave', function () { it.classList.remove('closed'); }); });
    window.addEventListener('resize', function () { items.forEach(function (it) { if (it.classList.contains('open')) place(it); }); });

    /* Phone menu: tap a group to open it */
    document.querySelectorAll('.mm-group').forEach(function (g) {
      var h = g.querySelector('.mm-head');
      if (!h) return;
      h.addEventListener('click', function () {
        var open = g.classList.toggle('open');
        h.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    });
    // Open the group for the current section so visitors see where they are
    if (sec === 'homes' || sec === 'about') {
      var g = document.querySelector('.mm-group[data-section="' + sec + '"]');
      if (g) { g.classList.add('open'); var h = g.querySelector('.mm-head'); if (h) h.setAttribute('aria-expanded', 'true'); }
    }

    /* Match the phone icon and divider to the header's current colours (light pages vs. photo headers) */
    var phMob = document.querySelector('.nav-phone-mob'), sep = document.querySelector('.nav-sep'),
        bar = document.querySelector('.mobile-toggle span'), link = document.querySelector('.header .nav-link');
    function syncColors() {
      if (phMob && bar && !document.body.classList.contains('menu-open')) phMob.style.color = getComputedStyle(bar).backgroundColor;
      if (phMob && document.body.classList.contains('menu-open')) phMob.style.color = '#1a1a1a';
      if (sep && link) { sep.style.background = getComputedStyle(link).color; sep.style.opacity = '0.35'; }
    }
    syncColors();
    var st; window.addEventListener('scroll', function () { requestAnimationFrame(syncColors); clearTimeout(st); st = setTimeout(syncColors, 450); }, { passive: true });
    var tg = document.getElementById('mob-toggle');
    if (tg) tg.addEventListener('click', function () { setTimeout(syncColors, 0); setTimeout(syncColors, 400); });
    document.querySelectorAll('#mob-menu a').forEach(function (l) { l.addEventListener('click', function () { setTimeout(syncColors, 0); }); });

    /* Keep the logo and the close (X) button on top of the open phone menu on every page */
    var mm = document.getElementById('mob-menu');
    if (mm && window.MutationObserver) {
      var syncMenu = function () { document.body.classList.toggle('menu-open', mm.classList.contains('open')); syncColors(); };
      new MutationObserver(syncMenu).observe(mm, { attributes: true, attributeFilter: ['class'] });
      syncMenu();
    }

    /* Calls from the header count as leads in Analytics */
    document.querySelectorAll('a[href^="tel:"]').forEach(function (l) {
      l.addEventListener('click', function () {
        if (typeof gtag === 'function') gtag('event', 'phone_call_click', { link_location: l.closest('.header, .mobile-menu') ? 'header' : 'page', page_path: location.pathname });
      });
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
