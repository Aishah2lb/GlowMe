/* GlowMe — enhancement behaviours (sticky nav, chat pop-over, confirm dialogs, lightbox).
   Loaded after gm-ui.js; it never edits the prototype behaviours, only adds to them. */
(function () {
  'use strict';

  var token = (document.querySelector('meta[name="csrf-token"]') || {}).content || '';

  function h(tag, cls, html) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html !== undefined) el.innerHTML = html;
    return el;
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------------------------------------------------------
     1. Landing nav: fix to the top once you scroll past it
     --------------------------------------------------------- */
  (function stickyNav() {
    if (!document.body.classList.contains('gm-landing')) return;
    var nav = document.querySelector('header.nav');
    if (!nav) return;
    var spacer = h('div', 'gm-nav-spacer');
    spacer.style.height = nav.offsetHeight + 'px';
    nav.parentNode.insertBefore(spacer, nav.nextSibling);
    var start = nav.getBoundingClientRect().top + window.scrollY;

    function onScroll() {
      var stuck = window.scrollY > start + 12;
      nav.classList.toggle('gm-stuck', stuck);
      document.body.classList.toggle('gm-has-stuck', stuck);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () { spacer.style.height = nav.offsetHeight + 'px'; });
    onScroll();
  })();

  /* ---------------------------------------------------------
     2. Confirm dialog for destructive / state-changing actions
        Usage: <form data-gm-confirm="Message" data-gm-confirm-title="Title"
                     data-gm-confirm-ok="Yes, do it" data-gm-confirm-tone="danger|safe">
        or on a link/button: <a data-gm-confirm="…" href="…">
     --------------------------------------------------------- */
  var confirmScrim = null;
  function buildConfirm() {
    if (confirmScrim) return confirmScrim;
    confirmScrim = h('div', 'gm-confirm-scrim');
    confirmScrim.hidden = true;
    confirmScrim.innerHTML =
      '<div class="gm-confirm-box" role="dialog" aria-modal="true">' +
        '<div class="ic"><i class="bi bi-exclamation-triangle-fill"></i></div>' +
        '<h3></h3><p></p>' +
        '<div class="acts"><button type="button" class="btn b-line gm-c-no">Cancel</button>' +
        '<button type="button" class="btn b-danger-solid gm-c-yes">Confirm</button></div>' +
      '</div>';
    document.body.appendChild(confirmScrim);
    confirmScrim.addEventListener('click', function (e) {
      if (e.target === confirmScrim || e.target.closest('.gm-c-no')) hideConfirm();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !confirmScrim.hidden) hideConfirm();
    });
    return confirmScrim;
  }
  function hideConfirm() { if (confirmScrim) confirmScrim.hidden = true; }

  function askConfirm(opts, onYes) {
    var s = buildConfirm();
    var box = s.querySelector('.gm-confirm-box');
    box.classList.toggle('is-safe', opts.tone === 'safe');
    box.classList.toggle('is-note', opts.tone === 'note');
    var icons = { safe: 'bi-check-circle-fill', note: 'bi-info-circle-fill' };
    box.querySelector('.ic i').className = 'bi ' + (icons[opts.tone] || 'bi-exclamation-triangle-fill');
    box.querySelector('h3').textContent = opts.title || 'Are you sure?';
    box.querySelector('p').textContent = opts.message || '';
    var yes = box.querySelector('.gm-c-yes');
    yes.textContent = opts.ok || 'Confirm';
    yes.className = 'btn gm-c-yes ' + (opts.tone === 'safe' || opts.tone === 'note' ? 'b-plum' : 'b-danger-solid');
    var no = box.querySelector('.gm-c-no');
    no.textContent = opts.cancel || 'Cancel';
    no.hidden = !!opts.notice;
    var fresh = yes.cloneNode(true);
    yes.parentNode.replaceChild(fresh, yes);
    fresh.addEventListener('click', function () { hideConfirm(); onYes(); });
    s.hidden = false;
    fresh.focus();
  }
  window.gmConfirm = askConfirm;

  document.addEventListener('submit', function (e) {
    var form = e.target.closest('form[data-gm-confirm]');
    if (!form || form.dataset.gmConfirmed === '1') return;
    e.preventDefault();
    askConfirm({
      title: form.dataset.gmConfirmTitle,
      message: form.dataset.gmConfirm,
      ok: form.dataset.gmConfirmOk,
      tone: form.dataset.gmConfirmTone
    }, function () { form.dataset.gmConfirmed = '1'; form.submit(); });
  }, true);

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-gm-confirm], button[data-gm-confirm]:not([type=submit])');
    if (!link) return;
    e.preventDefault();
    askConfirm({
      title: link.dataset.gmConfirmTitle,
      message: link.dataset.gmConfirm,
      ok: link.dataset.gmConfirmOk,
      tone: link.dataset.gmConfirmTone
    }, function () {
      if (link.tagName === 'A') window.location.href = link.href;
    });
  });

  /* A read-only explanation — one button, nothing happens on close.
     Usage: <button data-gm-notice="Why this is blocked" data-gm-notice-title="Title"> */
  window.gmNotice = function (opts) { askConfirm({
    title: opts.title, message: opts.message, ok: opts.ok || 'Got it', tone: 'note', notice: true
  }, function () {}); };

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-gm-notice]');
    if (!el) return;
    e.preventDefault(); e.stopPropagation();
    window.gmNotice({ title: el.dataset.gmNoticeTitle, message: el.dataset.gmNotice, ok: el.dataset.gmNoticeOk });
  }, true);

  /* Show the chosen file's name on an upload tile. */
  document.addEventListener('change', function (e) {
    var input = e.target.closest('.gm-upload input[type=file]');
    if (!input) return;
    var tile = input.closest('.gm-upload');
    var label = tile.querySelector('[data-gm-filename]');
    var file = input.files && input.files[0];
    if (label) label.textContent = file ? file.name : 'Choose a file';
    tile.classList.toggle('has', !!file);
    tile.classList.remove('err');
  });

  /* ---------------------------------------------------------
     3. Chat pop-over (chat-bot style)
     --------------------------------------------------------- */
  (function chat() {
    var root = document.querySelector('[data-gm-chat]');
    if (!root) return;
    var base = root.getAttribute('data-gm-chat');          // /chat  (role-scoped)
    var unread = parseInt(root.getAttribute('data-gm-chat-unread') || '0', 10);

    var fab = h('button', 'gm-chat-fab');
    fab.type = 'button';
    fab.setAttribute('aria-label', 'Messages');
    fab.innerHTML = '<i class="bi bi-chat-dots-fill"></i>' + (unread ? '<span class="gm-chat-badge">' + unread + '</span>' : '');
    document.body.appendChild(fab);

    var panel = h('div', 'gm-chat-panel');
    panel.hidden = true;
    panel.innerHTML =
      '<div class="gm-chat-head">' +
        '<button type="button" class="gm-chat-back" hidden><i class="bi bi-arrow-left"></i></button>' +
        '<div><b class="gm-chat-title">Messages</b><span class="sub gm-chat-sub">Your conversations</span></div>' +
        '<span class="sp"></span>' +
        '<button type="button" class="gm-chat-del" hidden title="Delete conversation"><i class="bi bi-trash"></i></button>' +
        '<button type="button" class="gm-chat-close"><i class="bi bi-x-lg"></i></button>' +
      '</div>' +
      '<div class="gm-chat-body"><div class="gm-chat-list"></div></div>' +
      '<form class="gm-chat-foot" hidden><input type="text" maxlength="1000" placeholder="Write a message…" autocomplete="off">' +
      '<button type="submit"><i class="bi bi-send"></i></button></form>';
    document.body.appendChild(panel);

    var listEl = panel.querySelector('.gm-chat-list');
    var bodyEl = panel.querySelector('.gm-chat-body');
    var footEl = panel.querySelector('.gm-chat-foot');
    var backBtn = panel.querySelector('.gm-chat-back');
    var delBtn = panel.querySelector('.gm-chat-del');
    var titleEl = panel.querySelector('.gm-chat-title');
    var subEl = panel.querySelector('.gm-chat-sub');
    var current = null;

    function api(path, opts) {
      opts = opts || {};
      opts.headers = Object.assign({ 'X-CSRF-TOKEN': token, 'X-Requested-With': 'XMLHttpRequest' }, opts.headers || {});
      return fetch(base + path, opts).then(function (r) { return r.json(); });
    }

    function openPanel() { panel.hidden = false; if (!current) loadThreads(); }
    function closePanel() { panel.hidden = true; }

    fab.addEventListener('click', function () { panel.hidden ? openPanel() : closePanel(); });
    panel.querySelector('.gm-chat-close').addEventListener('click', closePanel);
    backBtn.addEventListener('click', function () { current = null; loadThreads(); });

    function showThreadsChrome() {
      backBtn.hidden = true; delBtn.hidden = true; footEl.hidden = true;
      titleEl.textContent = 'Messages'; subEl.textContent = 'Your conversations';
    }

    function loadThreads() {
      showThreadsChrome();
      listEl.innerHTML = '<div class="gm-chat-empty"><i class="bi bi-hourglass-split"></i>Loading…</div>';
      api('/threads').then(function (d) {
        if (!d.threads || !d.threads.length) {
          listEl.innerHTML = '<div class="gm-chat-empty"><i class="bi bi-chat-dots"></i>No conversations yet.</div>';
          return;
        }
        listEl.innerHTML = d.threads.map(function (t) {
          var av = t.photo
            ? '<img src="' + esc(t.photo) + '" alt="">'
            : '<span class="gm-av" style="width:40px;height:40px;font-size:15px">' + esc(t.initials) + '</span>';
          return '<button type="button" class="gm-chat-thread-row" data-id="' + t.id + '">' + av +
            '<span><span class="nm">' + esc(t.name) + '</span><span class="ls">' + esc(t.last || '') + '</span></span>' +
            (t.unread ? '<span class="un">' + t.unread + '</span>' : '') + '</button>';
        }).join('');
      });
    }

    function loadThread(id, name) {
      current = id;
      backBtn.hidden = false; delBtn.hidden = false; footEl.hidden = false;
      titleEl.textContent = name || 'Conversation';
      subEl.textContent = 'Tap a message to remove it';
      listEl.innerHTML = '<div class="gm-chat-empty"><i class="bi bi-hourglass-split"></i>Loading…</div>';
      api('/thread/' + id).then(function (d) {
        titleEl.textContent = d.name || name || 'Conversation';
        subEl.textContent = d.sub || '';
        if (!d.messages.length) {
          listEl.innerHTML = '<div class="gm-chat-empty"><i class="bi bi-chat-heart"></i>Say hello.</div>';
        } else {
          listEl.innerHTML = '<div class="gm-chat-msgs">' + d.messages.map(function (m) {
            return '<div class="gm-bub ' + (m.mine ? 'me' : 'them') + '" data-mid="' + m.id + '">' + esc(m.text) +
              '<span class="tm">' + esc(m.time) + '</span>' +
              (m.mine ? '<button type="button" class="gm-del-msg" title="Delete"><i class="bi bi-trash"></i></button>' : '') +
              '</div>';
          }).join('') + '</div>';
        }
        bodyEl.scrollTop = bodyEl.scrollHeight;
        if (d.unreadCleared) refreshBadge(-d.unreadCleared);
      });
    }

    function refreshBadge(delta) {
      var b = fab.querySelector('.gm-chat-badge');
      var n = (b ? parseInt(b.textContent, 10) : 0) + (delta || 0);
      if (n > 0) {
        if (!b) { b = h('span', 'gm-chat-badge'); fab.appendChild(b); }
        b.textContent = n;
      } else if (b) { b.remove(); }
    }

    listEl.addEventListener('click', function (e) {
      var row = e.target.closest('.gm-chat-thread-row');
      if (row) { loadThread(row.dataset.id, row.querySelector('.nm').textContent); return; }
      var del = e.target.closest('.gm-del-msg');
      if (del) {
        var bub = del.closest('.gm-bub');
        askConfirm({ title: 'Delete this message?', message: 'It will be removed for both of you.', ok: 'Delete' }, function () {
          api('/message/' + bub.dataset.mid, { method: 'POST', body: new URLSearchParams({ _method: 'DELETE' }) })
            .then(function () { bub.remove(); });
        });
      }
    });

    delBtn.addEventListener('click', function () {
      if (!current) return;
      askConfirm({ title: 'Delete this conversation?', message: 'Every message in it will be removed for both of you.', ok: 'Delete all' }, function () {
        api('/thread/' + current, { method: 'POST', body: new URLSearchParams({ _method: 'DELETE' }) })
          .then(function () { current = null; loadThreads(); });
      });
    });

    footEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var input = footEl.querySelector('input');
      var text = input.value.trim();
      if (!text || !current) return;
      input.value = '';
      var wrap = listEl.querySelector('.gm-chat-msgs');
      if (!wrap) { listEl.innerHTML = '<div class="gm-chat-msgs"></div>'; wrap = listEl.querySelector('.gm-chat-msgs'); }
      api('/thread/' + current, { method: 'POST', body: new URLSearchParams({ MessageText: text }) })
        .then(function (m) {
          wrap.insertAdjacentHTML('beforeend',
            '<div class="gm-bub me" data-mid="' + m.id + '">' + esc(m.text) + '<span class="tm">' + esc(m.time) + '</span>' +
            '<button type="button" class="gm-del-msg" title="Delete"><i class="bi bi-trash"></i></button></div>');
          bodyEl.scrollTop = bodyEl.scrollHeight;
        });
    });

    // open straight into a conversation: <a data-gm-chat-open="12" data-gm-chat-name="Sara">
    document.addEventListener('click', function (e) {
      var opener = e.target.closest('[data-gm-chat-open]');
      if (!opener) return;
      e.preventDefault();
      openPanel();
      loadThread(opener.getAttribute('data-gm-chat-open'), opener.getAttribute('data-gm-chat-name'));
    });
  })();

  /* ---------------------------------------------------------
     4. Lightbox for portfolio / gallery images
     --------------------------------------------------------- */
  (function lightbox() {
    var shots = [].slice.call(document.querySelectorAll('[data-gm-shot]'));
    if (!shots.length) return;
    var box = h('div', 'gm-lightbox');
    box.hidden = true;
    box.innerHTML = '<button type="button" class="cl"><i class="bi bi-x-lg"></i></button>' +
      '<button type="button" class="nav-btn prev"><i class="bi bi-chevron-left"></i></button>' +
      '<img alt=""><div class="cap"></div>' +
      '<button type="button" class="nav-btn next"><i class="bi bi-chevron-right"></i></button>';
    document.body.appendChild(box);
    var img = box.querySelector('img'), cap = box.querySelector('.cap'), i = 0;

    function show(n) {
      i = (n + shots.length) % shots.length;
      img.src = shots[i].getAttribute('data-gm-shot');
      cap.textContent = shots[i].getAttribute('data-gm-cap') || '';
      box.hidden = false;
    }
    shots.forEach(function (s, n) { s.addEventListener('click', function (e) { e.preventDefault(); show(n); }); });
    box.addEventListener('click', function (e) {
      if (e.target.closest('.next')) show(i + 1);
      else if (e.target.closest('.prev')) show(i - 1);
      else if (e.target.closest('.cl') || e.target === box) box.hidden = true;
    });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') box.hidden = true;
      if (e.key === 'ArrowRight') show(i + 1);
      if (e.key === 'ArrowLeft') show(i - 1);
    });
  })();

/* ---------------------------------------------------------
   5. Custom dropdown — replaces the native <select> option list
      everywhere, while keeping the real <select> for submit
      and HTML5 validation. Opt out with data-gm-native.
   --------------------------------------------------------- */
(function selects() {
  var openDd = null;

  function closeOpen(except) {
    if (openDd && openDd !== except) {
      openDd.menu.hidden = true;
      openDd.host.classList.remove('open');
      openDd = null;
    }
  }
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.gm-dd-menu') && !e.target.closest('[data-gm-dd-trigger]')) closeOpen(null);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeOpen(null);
  });

  function build(select) {
    if (select.hasAttribute('data-gm-native') || select.hasAttribute('data-gm-dd-bound')) return;
    if (select.multiple || select.size > 1) return;
    select.setAttribute('data-gm-dd-bound', '1');

    var inInput = select.closest('.input');
    var host, valEl, caret;

    if (inInput) {
      host = inInput;
      host.classList.add('gm-dd-host');
      host.setAttribute('data-gm-dd-trigger', '1');
      valEl = document.createElement('span');
      valEl.className = 'gm-dd-val';
      select.parentNode.insertBefore(valEl, select.nextSibling);
      caret = host.querySelector('.bi-chevron-down');
      if (!caret) {
        caret = document.createElement('i');
        caret.className = 'bi bi-chevron-down';
        host.appendChild(caret);
      }
      caret.classList.add('gm-dd-caret');
    } else {
      host = document.createElement('div');
      host.className = 'gm-dd' + (select.classList.contains('gm-select') ? '' : ' block');
      host.setAttribute('data-gm-dd-trigger', '1');
      select.parentNode.insertBefore(host, select);
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'gm-dd-btn';
      btn.innerHTML = '<span class="gm-dd-val"></span><i class="bi bi-chevron-down gm-dd-caret"></i>';
      host.appendChild(btn);
      host.appendChild(select);
      valEl = btn.querySelector('.gm-dd-val');
      if (select.disabled) btn.disabled = true;
    }

    var menu = document.createElement('div');
    menu.className = 'gm-dd-menu';
    menu.hidden = true;
    menu.setAttribute('role', 'listbox');
    host.appendChild(menu);

    function label(opt) { return opt ? (opt.textContent || '').trim() : ''; }

    function render() {
      menu.innerHTML = '';
      Array.prototype.forEach.call(select.options, function (opt, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'gm-dd-opt';
        b.setAttribute('role', 'option');
        b.setAttribute('data-i', i);
        var isReal = !opt.disabled && opt.value !== '';
        b.setAttribute('aria-selected', (isReal && i === select.selectedIndex) ? 'true' : 'false');
        if (opt.disabled) b.disabled = true;
        b.innerHTML = '<span>' + (label(opt) || '&nbsp;') + '</span><i class="bi bi-check-lg gm-dd-tick"></i>';
        menu.appendChild(b);
      });
    }

    function sync() {
      var opt = select.options[select.selectedIndex];
      var txt = label(opt);
      valEl.textContent = txt || '';
      var isPlaceholder = !opt || opt.value === '' || opt.disabled;
      valEl.classList.toggle('ph', !!isPlaceholder);
    }

    function open() {
      if (select.disabled) return;
      closeOpen(null);
      render();
      menu.hidden = false;
      host.classList.add('open');
      openDd = { menu: menu, host: host };
      // flip upwards when there is no room below
      menu.classList.remove('up');
      var r = menu.getBoundingClientRect();
      if (r.bottom > window.innerHeight - 8) menu.classList.add('up');
      var sel = menu.querySelector('[aria-selected="true"]');
      if (sel) sel.scrollIntoView({ block: 'nearest' });
    }

    host.addEventListener('click', function (e) {
      if (e.target.closest('.gm-dd-menu')) return;
      e.preventDefault();
      if (menu.hidden) open(); else closeOpen(null);
    });

    menu.addEventListener('click', function (e) {
      var opt = e.target.closest('.gm-dd-opt');
      if (!opt || opt.disabled) return;
      select.selectedIndex = parseInt(opt.getAttribute('data-i'), 10);
      sync();
      closeOpen(null);
      select.dispatchEvent(new Event('input', { bubbles: true }));
      select.dispatchEvent(new Event('change', { bubbles: true }));
    });

    host.addEventListener('keydown', function (e) {
      if (['Enter', ' ', 'ArrowDown', 'ArrowUp'].indexOf(e.key) === -1) return;
      if (menu.hidden) { e.preventDefault(); open(); return; }
      var opts = [].slice.call(menu.querySelectorAll('.gm-dd-opt:not([disabled])'));
      var cur = menu.querySelector('.gm-dd-opt.hl') || menu.querySelector('[aria-selected="true"]');
      var idx = opts.indexOf(cur);
      if (e.key === 'ArrowDown') { e.preventDefault(); idx = Math.min(opts.length - 1, idx + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); idx = Math.max(0, idx - 1); }
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (cur) cur.click(); return; }
      opts.forEach(function (o) { o.classList.remove('hl'); });
      if (opts[idx]) { opts[idx].classList.add('hl'); opts[idx].scrollIntoView({ block: 'nearest' }); }
    });

    if (!inInput) host.querySelector('.gm-dd-btn').tabIndex = 0;
    else host.tabIndex = 0;

    select.addEventListener('change', sync);
    sync();
  }

  function scan(root) {
    (root || document).querySelectorAll('select').forEach(build);
  }
  scan(document);
  window.gmRefreshSelects = scan;
})();


  /* ---------------------------------------------------------
     6. Sidebar: scroll the active link into view on load
     --------------------------------------------------------- */
  (function sidebarScroll() {
    var side = document.querySelector('body.gm-provider .shell > .side');
    if (!side) return;
    var active = side.querySelector('.navi a.on');
    if (!active) return;
    var sr = side.getBoundingClientRect(), ar = active.getBoundingClientRect();
    if (ar.top < sr.top + 8 || ar.bottom > sr.bottom - 8) {
      side.scrollTop += (ar.top - sr.top) - (side.clientHeight / 2) + (ar.height / 2);
    }
  })();

  /* ---------------------------------------------------------
     7. Topbar account menu
     --------------------------------------------------------- */
  (function acctMenu() {
    document.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-gm-acct]');
      var menus = document.querySelectorAll('.gm-acct-menu');
      if (btn) {
        e.preventDefault();
        var m = btn.parentNode.querySelector('.gm-acct-menu');
        menus.forEach(function (x) { if (x !== m) x.hidden = true; });
        if (m) m.hidden = !m.hidden;
        return;
      }
      if (!e.target.closest('.gm-acct-menu')) menus.forEach(function (x) { x.hidden = true; });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') document.querySelectorAll('.gm-acct-menu').forEach(function (x) { x.hidden = true; });
    });
  })();

  /* ---------------------------------------------------------
     8. Category image picker (URL <-> upload) in the admin modal
     --------------------------------------------------------- */
  (function imgPick() {
    document.addEventListener('click', function (e) {
      var tab = e.target.closest('[data-gm-imgmode]');
      if (!tab) return;
      e.preventDefault();
      var wrap = tab.closest('.gm-img-pick');
      var mode = tab.getAttribute('data-gm-imgmode');
      wrap.querySelectorAll('[data-gm-imgmode]').forEach(function (b) { b.classList.toggle('on', b === tab); });
      wrap.querySelectorAll('[data-gm-imgpane]').forEach(function (p) {
        p.hidden = p.getAttribute('data-gm-imgpane') !== mode;
      });
    });
    document.addEventListener('change', function (e) {
      var file = e.target.closest('input[type=file][data-gm-imgfile]');
      if (!file || !file.files[0]) return;
      var prev = file.closest('.gm-img-pick').querySelector('.prev');
      var r = new FileReader();
      r.onload = function () { prev.style.backgroundImage = 'url(' + r.result + ')'; prev.innerHTML = ''; };
      r.readAsDataURL(file.files[0]);
    });
    document.addEventListener('input', function (e) {
      var url = e.target.closest('input[data-gm-imgurl]');
      if (!url) return;
      var prev = url.closest('.gm-img-pick').querySelector('.prev');
      if (url.value.trim()) { prev.style.backgroundImage = 'url(' + url.value.trim() + ')'; prev.innerHTML = ''; }
    });
  })();

})();
