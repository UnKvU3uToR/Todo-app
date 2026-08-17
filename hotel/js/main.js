/* ============================================================
   Azure Bay — landing scripts
   Всё, что двигается, синхронизировано с rAF; уважается
   prefers-reduced-motion.
   ============================================================ */
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = window.matchMedia("(pointer: fine)").matches;

  var header = document.getElementById("header");
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  var progress = document.getElementById("progress");
  var heroBg = document.querySelector(".hero__bg");
  var heroContent = document.querySelector(".hero__content");
  var hero = document.querySelector(".hero");
  var fab = document.querySelector(".fab");

  /* ============ 1. Скролл: прогресс, шапка, параллакс ============ */
  var lastY = window.scrollY;
  var ticking = false;

  function onFrame() {
    var y = window.scrollY;
    var docH = document.documentElement.scrollHeight - window.innerHeight;

    /* полоса прогресса чтения */
    if (progress) {
      progress.style.transform =
        "scaleX(" + (docH > 0 ? Math.min(y / docH, 1) : 0) + ")";
    }

    /* шапка: фон после 40px, прячется при скролле вниз */
    header.classList.toggle("is-stuck", y > 40);
    var menuOpen = nav.classList.contains("is-open");
    header.classList.toggle("is-hidden", y > 400 && y > lastY + 6 && !menuOpen);

    /* плавающая кнопка появляется после первого экрана */
    if (fab) fab.classList.toggle("is-shown", y > window.innerHeight * 0.8);

    /* параллакс первого экрана */
    if (!reduced && hero && y < window.innerHeight * 1.2) {
      if (heroBg)
        heroBg.style.transform =
          "translate3d(0," + (y * 0.32).toFixed(1) + "px,0)";
      if (heroContent) {
        heroContent.style.transform =
          "translate3d(0," + (y * 0.14).toFixed(1) + "px,0)";
        heroContent.style.opacity = String(
          Math.max(0, 1 - y / (window.innerHeight * 0.75)),
        );
      }
    }

    lastY = y;
    ticking = false;
  }

  function requestFrame() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onFrame);
    }
  }
  window.addEventListener("scroll", requestFrame, { passive: true });
  window.addEventListener("resize", requestFrame, { passive: true });
  onFrame();

  /* ============ 2. Мобильное меню ============ */
  burger.addEventListener("click", function () {
    var open = nav.classList.toggle("is-open");
    burger.setAttribute("aria-expanded", String(open));
    if (open) header.classList.remove("is-hidden");
    haptic(8);
  });

  nav.addEventListener("click", function (e) {
    if (e.target.closest("a")) {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("click", function (e) {
    if (!nav.contains(e.target) && !burger.contains(e.target)) {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      nav.classList.remove("is-open");
      burger.setAttribute("aria-expanded", "false");
    }
  });

  /* ============ 3. Тактильность кнопок ============ */

  /* короткая вибрация на устройствах, которые её поддерживают */
  function haptic(ms) {
    if (!reduced && navigator.vibrate) {
      try {
        navigator.vibrate(ms);
      } catch (err) {
        /* игнорируем */
      }
    }
  }

  /* ripple из точки нажатия */
  function addRipple(e) {
    var el = e.currentTarget;
    if (reduced) return;
    var rect = el.getBoundingClientRect();
    var size = Math.max(rect.width, rect.height) * 2.2;
    var point = e.touches ? e.touches[0] : e;
    var span = document.createElement("span");
    span.className = "ripple";
    span.style.width = span.style.height = size + "px";
    span.style.left =
      (point.clientX || rect.left + rect.width / 2) - rect.left + "px";
    span.style.top =
      (point.clientY || rect.top + rect.height / 2) - rect.top + "px";
    el.appendChild(span);
    setTimeout(function () {
      span.remove();
    }, 640);
  }

  document.querySelectorAll(".btn, .fab").forEach(function (btn) {
    btn.addEventListener("pointerdown", function (e) {
      addRipple(e);
      haptic(10);
    });
  });

  /* лёгкое «магнитное» притяжение крупных кнопок к курсору */
  if (fine && !reduced) {
    document.querySelectorAll(".btn--lg").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) / r.width;
        var dy = (e.clientY - (r.top + r.height / 2)) / r.height;
        btn.style.transform =
          "translate(" +
          (dx * 7).toFixed(2) +
          "px," +
          (dy * 5 - 3).toFixed(2) +
          "px) scale(1.02)";
      });
      btn.addEventListener("pointerleave", function () {
        btn.style.transform = "";
      });
      btn.addEventListener("pointerdown", function () {
        btn.style.transform = "";
      });
    });
  }

  /* свечение под курсором в карточках услуг */
  if (fine && !reduced) {
    document.querySelectorAll(".service").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", e.clientX - r.left + "px");
        card.style.setProperty("--my", e.clientY - r.top + "px");
      });
    });
  }

  /* ============ 4. Появление блоков при скролле ============ */
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(
      function (entries) {
        /* блоки, которые проскочили над экраном (переход по якорю),
         показываем сразу — иначе они остались бы невидимыми */
        entries.forEach(function (entry) {
          if (!entry.isIntersecting && entry.boundingClientRect.top < 0) {
            entry.target.classList.add("is-visible");
            io.unobserve(entry.target);
          }
        });
        /* остальные — каскадом, с задержкой внутри одной «пачки» */
        entries
          .filter(function (en) {
            return en.isIntersecting;
          })
          .forEach(function (entry, i) {
            var el = entry.target;
            setTimeout(function () {
              el.classList.add("is-visible");
            }, i * 90);
            io.unobserve(el);
          });
      },
      { threshold: 0.12, rootMargin: "0px 0px -70px 0px" },
    );
    items.forEach(function (el) {
      io.observe(el);
    });
  } else {
    items.forEach(function (el) {
      el.classList.add("is-visible");
    });
  }

  /* ============ 5. Счётчики в цифрах первого экрана ============ */
  function countUp(el) {
    var target = parseFloat(el.dataset.count);
    var decimals = (el.dataset.count.split(".")[1] || "").length;
    var suffix = el.dataset.suffix || "";
    var duration = 1400;
    var start = performance.now();

    function step(now) {
      var p = Math.min((now - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3); /* ease-out cubic */
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (reduced) {
    counters.forEach(function (el) {
      el.textContent = el.dataset.count + (el.dataset.suffix || "");
    });
  } else {
    setTimeout(function () {
      counters.forEach(countUp);
    }, 700);
  }

  /* ============ 6. Подсветка активного пункта меню ============ */
  var links = Array.prototype.slice.call(
    nav.querySelectorAll("a:not(.nav__cta)"),
  );
  var sections = links
    .map(function (a) {
      return document.querySelector(a.getAttribute("href"));
    })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var spy = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          links.forEach(function (a) {
            a.classList.toggle(
              "is-active",
              a.getAttribute("href") === "#" + entry.target.id,
            );
          });
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    sections.forEach(function (s) {
      spy.observe(s);
    });
  }

  /* ============ 7. Форма бронирования ============ */
  var roomSelect = document.getElementById("roomSelect");
  var form = document.getElementById("bookingForm");
  var status = document.getElementById("formStatus");
  var checkin = form.querySelector('[name="checkin"]');
  var checkout = form.querySelector('[name="checkout"]');
  var today = new Date().toISOString().slice(0, 10);

  /* «Выбрать» в карточке номера подставляет номер в форму */
  document.querySelectorAll("[data-room]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!roomSelect) return;
      roomSelect.value = btn.getAttribute("data-room");
      /* короткая подсветка, чтобы было видно, что поле изменилось */
      roomSelect.style.transition = "box-shadow .4s var(--ease-out)";
      roomSelect.style.boxShadow = "0 0 0 4px rgba(14,124,155,.28)";
      setTimeout(function () {
        roomSelect.style.boxShadow = "";
      }, 900);
    });
  });

  checkin.min = today;
  checkout.min = today;
  checkin.addEventListener("change", function () {
    checkout.min = checkin.value || today;
    if (checkout.value && checkout.value <= checkin.value) checkout.value = "";
  });

  function showStatus(text, isError) {
    status.textContent = text;
    status.classList.toggle("is-error", !!isError);
    status.classList.add("is-shown");
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var ok = true;
    var firstBad = null;

    form.querySelectorAll("[required]").forEach(function (field) {
      var valid = field.value.trim() !== "";
      if (valid && field.name === "phone") {
        valid = field.value.replace(/\D/g, "").length >= 10;
      }
      field.classList.toggle("is-error", !valid);
      if (!valid) {
        ok = false;
        if (!firstBad) firstBad = field;
      }
    });

    if (ok && checkout.value <= checkin.value) {
      checkout.classList.add("is-error");
      firstBad = checkout;
      ok = false;
      showStatus("Дата выезда должна быть позже даты заезда.", true);
    } else if (!ok) {
      showStatus("Проверьте заполнение отмеченных полей.", true);
    }

    if (!ok) {
      haptic([12, 60, 12]);
      if (firstBad) firstBad.focus({ preventScroll: false });
      return;
    }

    var submitBtn = form.querySelector('[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.style.opacity = ".75";
    submitBtn.textContent = "Отправляем…";

    /* демо-режим: заявка никуда не уходит */
    setTimeout(function () {
      showStatus(
        "Спасибо! Заявка принята — перезвоним в течение 15 минут.",
        false,
      );
      haptic(18);
      form.reset();
      checkin.min = today;
      checkout.min = today;
      submitBtn.disabled = false;
      submitBtn.style.opacity = "";
      submitBtn.textContent = "Отправить заявку";
    }, 900);
  });

  /* ошибка снимается, как только пользователь начал править поле */
  form.addEventListener("input", function (e) {
    e.target.classList.remove("is-error");
  });

  /* ============ 8. Заявка в WhatsApp без бэкенда ============
     Небольшому отелю этого достаточно: заявка уходит прямо в мессенджер
     владельца готовым текстом. Номер задаётся один раз в WA_NUMBER. */
  var WA_NUMBER = "70000000000"; /* TODO: номер отеля, только цифры */
  var waBtn = document.getElementById("waSend");

  if (waBtn) {
    waBtn.addEventListener("click", function () {
      var d = new FormData(form);
      var lines = [
        "Здравствуйте! Хочу забронировать номер в Azure Bay.",
        "",
        "Имя: " + (d.get("name") || "—"),
        "Телефон: " + (d.get("phone") || "—"),
        "Заезд: " + (d.get("checkin") || "—"),
        "Выезд: " + (d.get("checkout") || "—"),
        "Номер: " + (d.get("room") || "—"),
        "Гостей: " + (d.get("guests") || "—"),
      ];
      if ((d.get("comment") || "").trim()) {
        lines.push("Пожелания: " + d.get("comment").trim());
      }
      haptic(10);
      window.open(
        "https://wa.me/" +
          WA_NUMBER +
          "?text=" +
          encodeURIComponent(lines.join("\n")),
        "_blank",
        "noopener",
      );
    });
  }

  /* ============ 9. Демо-слой для владельцев отелей ============
     Панель внизу и окно с оффером. Если разметки нет — блок молча
     пропускается, сам лендинг от этого не зависит. */
  var demobar = document.getElementById("demobar");
  var modal = document.getElementById("offerModal");

  if (demobar && modal) {
    var DISMISS_KEY = "azurebay:demobar-dismissed";
    var dismissed = false;
    try {
      dismissed = localStorage.getItem(DISMISS_KEY) === "1";
    } catch (err) {
      /* приватный режим — просто показываем панель */
    }

    if (!dismissed) {
      demobar.hidden = false;
      document.body.classList.add("has-demobar");
      /* панель выезжает, когда гость досмотрел первый экран */
      var showBar = function () {
        if (window.scrollY > window.innerHeight * 0.6) {
          demobar.classList.add("is-shown");
          window.removeEventListener("scroll", showBar);
        }
      };
      window.addEventListener("scroll", showBar, { passive: true });
      setTimeout(showBar, 6000);
    }

    document
      .getElementById("demobarClose")
      .addEventListener("click", function () {
        demobar.classList.remove("is-shown");
        document.body.classList.remove("has-demobar");
        try {
          localStorage.setItem(DISMISS_KEY, "1");
        } catch (err) {
          /* не смогли запомнить — не страшно */
        }
      });

    var lastFocused = null;

    function openModal() {
      lastFocused = document.activeElement;
      modal.hidden = false;
      requestAnimationFrame(function () {
        modal.classList.add("is-open");
      });
      document.body.style.overflow = "hidden";
      modal.querySelector(".modal__close").focus();
    }

    function closeModal() {
      modal.classList.remove("is-open");
      document.body.style.overflow = "";
      setTimeout(function () {
        modal.hidden = true;
      }, 350);
      if (lastFocused) lastFocused.focus();
    }

    document.getElementById("offerOpen").addEventListener("click", openModal);
    modal.querySelectorAll("[data-close]").forEach(function (el) {
      el.addEventListener("click", closeModal);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.hidden) closeModal();
    });
  }
})();
