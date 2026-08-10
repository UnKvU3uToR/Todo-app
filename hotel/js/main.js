/* ============ Azure Bay — landing scripts ============ */
(function () {
  'use strict';

  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  /* --- sticky header --- */
  function onScroll() {
    header.classList.toggle('is-stuck', window.scrollY > 40);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* --- mobile menu --- */
  burger.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') {
      nav.classList.remove('is-open');
      burger.setAttribute('aria-expanded', 'false');
    }
  });

  /* --- reveal on scroll --- */
  var items = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        setTimeout(function () { el.classList.add('is-visible'); }, i * 70);
        io.unobserve(el);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -60px 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* --- "Выбрать" в карточке номера подставляет номер в форму --- */
  var roomSelect = document.getElementById('roomSelect');
  document.querySelectorAll('[data-room]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (roomSelect) roomSelect.value = btn.getAttribute('data-room');
    });
  });

  /* --- даты: минимум сегодня, выезд позже заезда --- */
  var form = document.getElementById('bookingForm');
  var status = document.getElementById('formStatus');
  var checkin = form.querySelector('[name="checkin"]');
  var checkout = form.querySelector('[name="checkout"]');
  var today = new Date().toISOString().slice(0, 10);
  checkin.min = today;
  checkout.min = today;
  checkin.addEventListener('change', function () {
    checkout.min = checkin.value || today;
    if (checkout.value && checkout.value <= checkin.value) checkout.value = '';
  });

  /* --- отправка заявки (демо, без бэкенда) --- */
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var required = form.querySelectorAll('[required]');
    var ok = true;

    required.forEach(function (field) {
      var valid = field.value.trim() !== '';
      if (valid && field.name === 'phone') {
        valid = field.value.replace(/\D/g, '').length >= 10;
      }
      field.classList.toggle('is-error', !valid);
      if (!valid) ok = false;
    });

    if (ok && checkout.value <= checkin.value) {
      checkout.classList.add('is-error');
      ok = false;
      status.textContent = 'Дата выезда должна быть позже даты заезда.';
      status.classList.add('is-error');
      return;
    }

    if (!ok) {
      status.textContent = 'Проверьте заполнение отмеченных полей.';
      status.classList.add('is-error');
      return;
    }

    status.classList.remove('is-error');
    status.textContent = 'Спасибо! Заявка отправлена — перезвоним в течение 15 минут.';
    form.reset();
    checkin.min = today;
    checkout.min = today;
  });

  /* --- очистка ошибки при вводе --- */
  form.addEventListener('input', function (e) {
    e.target.classList.remove('is-error');
  });
})();
