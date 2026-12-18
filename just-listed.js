/* ============================================
   O'GRADY DEVELOPMENT COMPANY
   "Just Listed" announcement — site-wide
   --------------------------------------------
   Loaded on every page with:
     <script src="/just-listed.js" defer></script>

   Behaviour
   - A small card slides in DELAY_SECONDS after a page loads
     (bottom-left on desktop, bottom sheet on phones).
   - Shows once per visit. A visitor who closes it isn't shown it
     again for SNOOZE_DAYS; a visitor who clicks "More Info" isn't
     shown it again at all.
   - Never shows on the home's own page or on the pages in SKIP_PAGES.
   - Fires GA4 events "just_listed_view" and "just_listed_click".
   - To turn it off: set ENABLED = false. To feature a different home
     later: change the HOME settings and bump KEY (e.g. 'ogjl_next').
   ============================================ */

(function () {
  'use strict';

  /* ---------- SETTINGS ---------- */
  var ENABLED       = true;
  var DELAY_SECONDS = 4;
  var SNOOZE_DAYS   = 3;
  var KEY           = 'ogjl_vantage';   // change for each new announcement

  var HOME = {
    label: 'Just Listed',
    name:  'The Vantage',
    place: 'at Peninsula Shores',
    facts: '$2,700,000 &middot; 4 Bed &middot; 3.5 Bath &middot; Boat Slip',
    img:   '/images/communities/peninsula-shores/15877-waters-edge/02-great-room-bay-view-thumb.jpg',
    alt:   'Great room with East Grand Traverse Bay views at The Vantage',
    url:   '/vantage.html',
    page:  'vantage',
    cta:   'More Info'
  };

  var SKIP_PAGES = ['vantage', 'contact', 'sell-land', 'privacy', 'terms'];

  /* ---------- helpers ---------- */
  if (!ENABLED) return;
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') || 'index';
  if (page === HOME.page || SKIP_PAGES.indexOf(page) !== -1) return;

  function get(kind, k) { try { return window[kind].getItem(k); } catch (e) { return null; } }
  function set(kind, k, v) { try { window[kind].setItem(k, v); } catch (e) {} }
  function track(name) {
    try { if (typeof gtag === 'function') gtag('event', name, { home: HOME.name, page: page }); } catch (e) {}
  }

  if (get('localStorage', KEY + '_clicked') === '1') return;
  if (parseInt(get('localStorage', KEY + '_snooze') || '0', 10) > Date.now()) return;
  if (get('sessionStorage', KEY + '_shown') === '1') return;

  /* ---------- styles ---------- */
  var css =
  '.ogjl{position:fixed;left:24px;bottom:24px;z-index:9998;width:340px;max-width:calc(100% - 32px);background:#faf9f7;' +
    'box-shadow:0 18px 50px rgba(0,0,0,.22);border-radius:4px;overflow:hidden;font-family:Montserrat,sans-serif;' +
    'transform:translateY(24px);opacity:0;pointer-events:none;transition:transform .5s cubic-bezier(.2,.7,.2,1),opacity .5s ease}' +
  '.ogjl.is-open{transform:none;opacity:1;pointer-events:auto}' +
  '.ogjl-imglink{display:block}.ogjl-img{display:block;width:100%;height:170px;object-fit:cover;background:#f0ede8}' +
  '.ogjl-body{padding:18px 22px 22px}' +
  '.ogjl-lbl{font-size:9px;font-weight:500;letter-spacing:3px;text-transform:uppercase;color:#b8a88a;margin:0 0 8px}' +
  '.ogjl-name{font-family:"Cormorant Garamond",Georgia,serif;font-size:28px;font-weight:300;line-height:1.1;color:#1a1a1a;margin:0}' +
  '.ogjl-name em{font-style:italic;color:#b8a88a}' +
  '.ogjl-facts{font-size:11px;font-weight:300;color:#666;margin:10px 0 16px;line-height:1.6}' +
  '.ogjl-cta{display:inline-flex;align-items:center;gap:8px;background:#1a1a1a;color:#fff;text-decoration:none;font-size:10px;' +
    'font-weight:500;letter-spacing:2.5px;text-transform:uppercase;padding:13px 22px;transition:gap .2s ease,background .2s ease}' +
  '.ogjl-cta::after{content:"\\2192"}' +
  '.ogjl-cta:hover{gap:12px;background:#000}' +
  '.ogjl-x{position:absolute;top:10px;right:10px;width:32px;height:32px;border:0;border-radius:50%;cursor:pointer;' +
    'background:rgba(26,26,26,.55);color:#fff;font-size:18px;line-height:32px;text-align:center;padding:0}' +
  '.ogjl-x:hover{background:rgba(26,26,26,.8)}' +
  '@media (max-width:600px){' +
    '.ogjl{left:0;right:0;bottom:0;width:100%;max-width:100%;border-radius:14px 14px 0 0;display:flex;align-items:stretch;transform:translateY(100%)}' +
    '.ogjl-imglink{flex:0 0 118px}.ogjl-img{width:100%;height:100%;min-height:150px}' +
    '.ogjl-body{padding:16px 46px 18px 16px}' +
    '.ogjl-name{font-size:22px}.ogjl-facts{margin:6px 0 12px;font-size:10px}' +
    '.ogjl-cta{padding:11px 16px}' +
    '.ogjl-x{background:transparent;color:#1a1a1a}' +
  '}' +
  '@media (prefers-reduced-motion:reduce){.ogjl{transition:none}}';

  /* ---------- build ---------- */
  function build() {
    var style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    var box = document.createElement('aside');
    box.className = 'ogjl';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', HOME.label + ': ' + HOME.name);
    box.innerHTML =
      '<button type="button" class="ogjl-x" aria-label="Close">&times;</button>' +
      '<a class="ogjl-imglink" href="' + HOME.url + '" tabindex="-1" aria-hidden="true"><img class="ogjl-img" src="' + HOME.img + '" alt="' + HOME.alt + '" loading="lazy" decoding="async"></a>' +
      '<div class="ogjl-body">' +
        '<p class="ogjl-lbl">' + HOME.label + '</p>' +
        '<p class="ogjl-name">' + HOME.name + ' <em>' + HOME.place + '</em></p>' +
        '<p class="ogjl-facts">' + HOME.facts + '</p>' +
        '<a class="ogjl-cta" href="' + HOME.url + '">' + HOME.cta + '</a>' +
      '</div>';
    document.body.appendChild(box);

    function close() {
      box.classList.remove('is-open');
      set('localStorage', KEY + '_snooze', String(Date.now() + SNOOZE_DAYS * 864e5));
      setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 600);
    }
    box.querySelector('.ogjl-x').addEventListener('click', close);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && box.classList.contains('is-open')) close(); });
    Array.prototype.forEach.call(box.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function () { set('localStorage', KEY + '_clicked', '1'); track('just_listed_click'); });
    });

    setTimeout(function () {
      set('sessionStorage', KEY + '_shown', '1');
      box.classList.add('is-open');
      track('just_listed_view');
    }, DELAY_SECONDS * 1000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
