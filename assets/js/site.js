/* Site behaviour: accessible mobile navigation and the contact form. No dependencies. */
(function () {
  'use strict';
  var root = document.documentElement;

  // ---- Mobile navigation ----
  var toggle = document.querySelector('[data-nav-toggle]');
  var nav = document.querySelector('[data-nav]');
  if (toggle && nav) {
    var setOpen = function (open) {
      toggle.setAttribute('aria-expanded', String(open));
      nav.classList.toggle('is-open', open);
    };
    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  // ---- Contact topic can be preselected, e.g. /contact/?topic=book ----
  var topicSelect = document.getElementById('topic');
  if (topicSelect && window.URLSearchParams) {
    var wanted = new URLSearchParams(window.location.search).get('topic');
    if (wanted) {
      Array.prototype.forEach.call(topicSelect.options, function (o) {
        if (o.getAttribute('data-param') === wanted) { topicSelect.value = o.value; }
      });
    }
  }

  // ---- Contact form (posts to the existing Formspree endpoint) ----
  var form = document.querySelector('[data-contact-form]');
  if (!form || !window.fetch) { return; }

  var status = document.getElementById('form-status');
  var button = document.getElementById('sendMessageButton');
  var messages = {
    name: 'Please enter your name.',
    email: 'Please enter a valid email address.',
    message: 'Please write a message.'
  };

  function validateField(input) {
    var err = document.getElementById(input.id + '-error');
    var ok = input.value.trim() !== '' && input.checkValidity();
    input.setAttribute('aria-invalid', ok ? 'false' : 'true');
    if (err) { err.textContent = ok ? '' : messages[input.id]; }
    return ok;
  }

  Array.prototype.forEach.call(form.querySelectorAll('input, textarea'), function (el) {
    el.addEventListener('blur', function () { validateField(el); });
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') { validateField(el); }
    });
  });

  function show(kind, text) {
    status.className = 'form__status is-' + kind;
    status.textContent = text;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var fields = Array.prototype.slice.call(form.querySelectorAll('input, textarea'));
    var invalid = fields.filter(function (f) { return !validateField(f); });
    if (invalid.length) { invalid[0].focus(); return; }

    button.disabled = true;
    show('success', 'Sending…');
    fetch(form.action, {
      method: 'POST',
      body: new FormData(form),
      headers: { 'Accept': 'application/json' }
    }).then(function (res) {
      if (!res.ok) { throw new Error('Request failed'); }
      form.reset();
      show('success', 'Thank you, your message has been sent. I’ll get back to you soon.');
    }).catch(function () {
      show('error', 'Sorry, something went wrong and your message was not sent. Please try again, or email me directly.');
    }).then(function () { button.disabled = false; });
  });
})();
