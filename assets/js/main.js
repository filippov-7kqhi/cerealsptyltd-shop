/* Om Vegetarian – site scripts: mobile menu, smooth scroll, contact form (mailto), legal dialogs */
(function () {
  'use strict';

  var EMAIL = 'omvegetarian@gmail.com';
  var PHONE_DISPLAY = '(03) 9639 9412';
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Footer year ---------- */
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---------- Header shadow on scroll ---------- */
  var header = document.getElementById('site-header');
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var toggle = document.getElementById('menu-toggle');
  var menu = document.getElementById('mobile-menu');

  function setMenu(open) {
    if (!toggle || !menu) return;
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menu.classList.toggle('hidden', !open);
    var label = toggle.querySelector('[data-menu-label]');
    if (label) label.textContent = open ? 'Close menu' : 'Open menu';
    var iconOpen = toggle.querySelector('[data-icon="open"]');
    var iconClose = toggle.querySelector('[data-icon="close"]');
    if (iconOpen) iconOpen.classList.toggle('hidden', open);
    if (iconClose) iconClose.classList.toggle('hidden', !open);
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      setMenu(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth >= 1024) setMenu(false);
    });
  }

  /* ---------- Smooth scroll for in-page links ---------- */
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1);
      if (!id) return;
      var target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      setMenu(false);
      target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
      if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
      target.focus({ preventScroll: true });
      if (history.pushState) history.pushState(null, '', '#' + id);
    });
  });

  /* ---------- Legal dialogs ---------- */
  var lastTrigger = null;

  function openDialog(dialog, trigger) {
    if (!dialog) return;
    lastTrigger = trigger || null;
    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('dialog-open');
    var closeBtn = dialog.querySelector('[data-close-dialog]');
    if (closeBtn) closeBtn.focus();
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function') {
      dialog.close();
    } else {
      dialog.removeAttribute('open');
      afterClose();
    }
  }

  function afterClose() {
    document.body.classList.remove('dialog-open');
    if (lastTrigger) lastTrigger.focus();
    lastTrigger = null;
  }

  document.querySelectorAll('[data-open-dialog]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var current = document.querySelector('dialog[open]');
      if (current) closeDialog(current);
      openDialog(document.getElementById(btn.getAttribute('data-open-dialog')), btn);
    });
  });

  document.querySelectorAll('dialog').forEach(function (dialog) {
    dialog.querySelectorAll('[data-close-dialog]').forEach(function (btn) {
      btn.addEventListener('click', function () { closeDialog(dialog); });
    });
    // Esc closes natively; 'close' fires for both Esc and close()
    dialog.addEventListener('close', afterClose);
    // Click on the backdrop closes the dialog
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) return;
      var r = dialog.getBoundingClientRect();
      var inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      if (!inside) closeDialog(dialog);
    });
  });

  /* ---------- Contact form (opens the visitor's email app) ---------- */
  var form = document.getElementById('contact-form');
  if (!form) return;

  var statusBox = document.getElementById('form-status');
  var topic = document.getElementById('f-topic');
  var cateringFields = document.getElementById('catering-fields');

  function isCatering(value) {
    return value === 'Event catering' || value === 'Office lunch deliveries';
  }

  function updateCatering() {
    if (cateringFields && topic) cateringFields.classList.toggle('hidden', !isCatering(topic.value));
  }
  if (topic) {
    topic.addEventListener('change', updateCatering);
    updateCatering();
  }

  var rules = {
    name: function (v) {
      if (!v) return 'Please enter your name.';
      if (v.length < 2) return 'Please enter at least 2 characters.';
      return '';
    },
    email: function (v) {
      if (!v) return 'Please enter your email address.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Please enter a valid email address, like name@domain.com.au.';
      return '';
    },
    phone: function (v) {
      if (!v) return '';
      if (!/^[0-9+()\s.-]{8,20}$/.test(v)) return 'Please enter a valid phone number, or leave this blank.';
      return '';
    },
    topic: function (v) {
      return v ? '' : 'Please choose what your enquiry is about.';
    },
    guests: function (v) {
      if (!v) return '';
      var n = Number(v);
      if (!Number.isFinite(n) || n < 1 || Math.floor(n) !== n) return 'Please enter a whole number of people.';
      return '';
    },
    message: function (v) {
      if (!v) return 'Please enter your message.';
      if (v.length < 10) return 'Please write a little more (at least 10 characters).';
      return '';
    }
  };

  function field(name) { return form.elements[name]; }

  function showError(name, msg) {
    var input = field(name);
    if (!input) return;
    var err = document.getElementById(input.id + '-error');
    if (msg) {
      input.setAttribute('aria-invalid', 'true');
      if (err) { err.textContent = msg; err.classList.remove('hidden'); }
    } else {
      input.removeAttribute('aria-invalid');
      if (err) { err.textContent = ''; err.classList.add('hidden'); }
    }
  }

  function validate(name) {
    var input = field(name);
    if (!input || !rules[name]) return '';
    var msg = rules[name](input.value.trim());
    showError(name, msg);
    return msg;
  }

  Object.keys(rules).forEach(function (name) {
    var input = field(name);
    if (!input) return;
    input.addEventListener('blur', function () {
      if (input.value.trim() || input.hasAttribute('aria-invalid')) validate(name);
    });
    input.addEventListener('input', function () {
      if (input.hasAttribute('aria-invalid')) validate(name);
    });
  });

  function setStatus(type, html) {
    statusBox.className = 'mt-5 rounded-2xl p-4 text-sm ' + (type === 'success' ? 'status-success' : 'status-error');
    statusBox.innerHTML = html;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var names = ['name', 'email', 'phone', 'topic', 'message'];
    if (topic && isCatering(topic.value)) names.push('guests');

    var firstInvalid = null;
    names.forEach(function (name) {
      if (validate(name) && !firstInvalid) firstInvalid = field(name);
    });

    if (firstInvalid) {
      setStatus('error', 'Please fix the highlighted fields and try again.');
      firstInvalid.focus();
      return;
    }

    var v = function (name) { var f = field(name); return f ? f.value.trim() : ''; };
    var lines = [
      'Name: ' + v('name'),
      'Email: ' + v('email')
    ];
    if (v('phone')) lines.push('Phone: ' + v('phone'));
    lines.push('Enquiry about: ' + v('topic'));
    if (isCatering(v('topic'))) {
      if (v('date')) lines.push('Preferred date: ' + v('date'));
      if (v('guests')) lines.push('Number of people: ' + v('guests'));
    }
    lines.push('', 'Message:', v('message'), '', '(Sent from the contact form on cerealsptyltd.shop)');

    var subject = 'Website enquiry: ' + v('topic') + ' (' + v('name') + ')';
    var href = 'mailto:' + EMAIL +
      '?subject=' + encodeURIComponent(subject) +
      '&body=' + encodeURIComponent(lines.join('\r\n'));

    window.location.href = href;

    setStatus('success',
      '<strong>Your email app has opened with your message. Press send to reach us.</strong> ' +
      'If nothing opened, email us directly at <a class="text-link" href="mailto:' + EMAIL + '">' + EMAIL + '</a> ' +
      'or call <a class="text-link" href="tel:+61396399412">' + PHONE_DISPLAY + '</a>.');
  });
})();
