// GlowMe — small UI behaviours for all shells (no library needed).
// 1. Burger [data-md-toggle]: landing/customer links drop down, provider/admin sidebar slides in (gm-responsive.css);
//    Escape, the backdrop, a link click, a click outside or resizing to desktop closes it.
// 2. Pop-overs: [data-gm-pop="id"] toggles the element with that id (.gm-menu under .me, the notifications .panel).
// 3. Dialogs: [data-gm-open="id"] shows .scrim.gm-dialog#id, [data-gm-close] or a click on the scrim hides it.
// 4. Password meter: <input data-gm-meter="meterId"> fills the four <i> of .meter#meterId (bad / mid / on).
// 5. Price range: .range[data-gm-range] with two <input type=range> moves the drawn track and the labels.
// 6. Phone fields [data-gm-phone] are shown as 05X XXX XXXX while typing (the server stores digits only).
// 7. Card fields: [data-gm-card] groups digits by 4, [data-gm-expiry] writes MM / YY.
// 8. Countdowns: [data-gm-countdown="seconds"] counts down mm:ss (verify email resend, slot hold), then fires
//    the element's data-gm-done: "enable" (enables the button inside) or "reload".
(function () {
  var body = document.body;

  function setNav(open) {
    body.classList.toggle('md-nav-open', open);
    document.querySelectorAll('[data-md-toggle]').forEach(function (b) { b.setAttribute('aria-expanded', open ? 'true' : 'false'); });
  }
  function closePops(except) {
    document.querySelectorAll('.gm-menu:not([hidden]), .panel[data-gm-popover]:not([hidden])').forEach(function (p) {
      if (p !== except) p.hidden = true;
    });
  }

  document.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-md-toggle]')) { setNav(!body.classList.contains('md-nav-open')); return; }
    if (t.closest('.md-backdrop') || t.closest('.navi a, .nav-links a, .bar nav a')) setNav(false);
    else if (body.classList.contains('md-nav-open') && !t.closest('.side, .nav-links, .bar nav')) setNav(false);

    var pop = t.closest('[data-gm-pop]');
    if (pop) {
      var el = document.getElementById(pop.getAttribute('data-gm-pop'));
      if (el && !t.closest('.gm-menu, .panel')) { closePops(el); el.hidden = !el.hidden; e.preventDefault(); return; }
    }
    if (!t.closest('.gm-menu, .panel[data-gm-popover]')) closePops(null);

    var opener = t.closest('[data-gm-open]');
    if (opener) {
      var dlg = document.getElementById(opener.getAttribute('data-gm-open'));
      if (dlg) { dlg.hidden = false; e.preventDefault(); var f = dlg.querySelector('input, textarea, select, button'); if (f) f.focus(); }
      return;
    }
    if (t.closest('[data-gm-close]') || t.classList.contains('gm-dialog')) {
      var d = t.closest('.gm-dialog'); if (d) { d.hidden = true; e.preventDefault(); }
    }
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    setNav(false); closePops(null);
    document.querySelectorAll('.gm-dialog:not([hidden])').forEach(function (d) { d.hidden = true; });
  });
  window.addEventListener('resize', function () { if (window.innerWidth >= 992) setNav(false); });

  // 4. password meter — same rule as the server: 8+ chars, a capital letter, a number, no char 3 times in a row
  document.querySelectorAll('[data-gm-meter]').forEach(function (input) {
    var meter = document.getElementById(input.getAttribute('data-gm-meter'));
    if (!meter) return;
    var bars = meter.querySelectorAll('i');
    function paint() {
      var v = input.value, score = 0;
      if (v.length >= 8) score++;
      if (/[A-Z]/.test(v)) score++;
      if (/\d/.test(v)) score++;
      if (v.length >= 12 && !/(.)\1\1/.test(v)) score++;
      var cls = score <= 1 ? 'bad' : score <= 3 ? 'mid' : 'on';
      bars.forEach(function (b, i) { b.className = (v && i < score) ? cls : ''; });
    }
    input.addEventListener('input', paint); paint();
  });

  // 5. price range
  document.querySelectorAll('.range[data-gm-range]').forEach(function (r) {
    var ins = r.querySelectorAll('input[type=range]'), fill = r.querySelector('i'), a = r.querySelector('b.a'), b = r.querySelector('b.b');
    var lab = document.querySelectorAll('[data-gm-range-label="' + r.getAttribute('data-gm-range') + '"] span');
    function sync() {
      var lo = Math.min(+ins[0].value, +ins[1].value), hi = Math.max(+ins[0].value, +ins[1].value);
      var min = +ins[0].min, max = +ins[0].max, pl = (lo - min) / (max - min) * 100, pr = 100 - (hi - min) / (max - min) * 100;
      fill.style.left = pl + '%'; fill.style.right = pr + '%'; a.style.left = pl + '%'; b.style.right = pr + '%';
      if (lab.length === 2) { lab[0].textContent = 'SAR ' + lo; lab[1].textContent = 'SAR ' + hi; }
    }
    ins.forEach(function (i) { i.addEventListener('input', sync); }); sync();
  });

  // 6. phone 05X XXX XXXX
  document.querySelectorAll('[data-gm-phone]').forEach(function (i) {
    i.addEventListener('input', function () {
      var d = i.value.replace(/\D/g, '').slice(0, 10);
      i.value = d.length > 6 ? d.slice(0, 3) + ' ' + d.slice(3, 6) + ' ' + d.slice(6) : d.length > 3 ? d.slice(0, 3) + ' ' + d.slice(3) : d;
    });
  });

  // 7. card number / expiry (sent to the payment gateway only, never stored)
  document.querySelectorAll('[data-gm-card]').forEach(function (i) {
    i.addEventListener('input', function () { i.value = i.value.replace(/\D/g, '').slice(0, 16).replace(/(\d{4})(?=\d)/g, '$1 '); });
  });
  document.querySelectorAll('[data-gm-expiry]').forEach(function (i) {
    i.addEventListener('input', function () { var d = i.value.replace(/\D/g, '').slice(0, 4); i.value = d.length > 2 ? d.slice(0, 2) + ' / ' + d.slice(2) : d; });
  });

  // 8. countdowns
  document.querySelectorAll('[data-gm-countdown]').forEach(function (el) {
    var left = parseInt(el.getAttribute('data-gm-countdown'), 10) || 0;
    function show() { var m = Math.floor(left / 60), s = left % 60; el.textContent = (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s; }
    show();
    var timer = setInterval(function () {
      left = Math.max(0, left - 1); show();
      if (left === 0) {
        clearInterval(timer);
        var done = el.getAttribute('data-gm-done'), scope = el.closest('[data-gm-countdown-scope]') || document;
        if (done === 'enable') scope.querySelectorAll('button[disabled][data-gm-after]').forEach(function (b) { b.disabled = false; });
        if (done === 'reload') window.location.reload();
      }
    }, 1000);
  });
})();
