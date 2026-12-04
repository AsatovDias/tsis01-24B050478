/*
 * Page behaviour: mobile menu, reveal-on-scroll, contact form.
 * Depends on window.I18N (i18n.js) for translated messages.
 */
(function () {
  "use strict";

  var CONTACT_EMAIL = "diasasat@gmail.com";

  function tr(key) {
    return window.I18N ? window.I18N.t(key) : key;
  }

  /* ---------- Mobile menu ---------- */
  function initMenu() {
    var toggle = document.querySelector('[data-testid="menu"]');
    var nav = document.getElementById("site-nav");
    if (!toggle || !nav) return;

    function setOpen(open) {
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("is-open", open);
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (event) {
      if (event.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
  }

  /* ---------- Reveal sections on scroll ---------- */
  function initReveal() {
    var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    var items = document.querySelectorAll(".reveal");
    document.documentElement.classList.add("can-reveal");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -10% 0px" }
    );
    items.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Contact form (client-side only, opens mail app) ---------- */
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function validate(form) {
    var name = form.elements.name.value.trim();
    var email = form.elements.email.value.trim();
    var message = form.elements.message.value.trim();
    return {
      name: name.length >= 2 ? null : "form.err.name",
      email: EMAIL_RE.test(email) ? null : "form.err.email",
      message: message.length >= 10 ? null : "form.err.message"
    };
  }

  function showErrors(form, errors) {
    var firstInvalid = null;
    ["name", "email", "message"].forEach(function (field) {
      var input = form.elements[field];
      var box = document.getElementById("err-" + field);
      var key = errors[field];
      input.setAttribute("aria-invalid", key ? "true" : "false");
      box.setAttribute("data-error-key", key || "");
      box.textContent = key ? tr(key) : "";
      if (key && !firstInvalid) firstInvalid = input;
    });
    return firstInvalid;
  }

  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    var status = document.getElementById("form-status");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      status.textContent = "";
      status.removeAttribute("data-status-key");
      var firstInvalid = showErrors(form, validate(form));
      if (firstInvalid) {
        firstInvalid.focus();
        return;
      }
      var subject = tr("form.subject") + " — " + form.elements.name.value.trim();
      var body = form.elements.message.value.trim() + "\n\n— " + form.elements.name.value.trim() + " <" + form.elements.email.value.trim() + ">";
      status.setAttribute("data-status-key", "form.ok");
      status.textContent = tr("form.ok");
      window.location.href =
        "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
    });

    // Re-translate visible messages when the language changes.
    document.addEventListener("langchange", function () {
      form.querySelectorAll("[data-error-key]").forEach(function (box) {
        var key = box.getAttribute("data-error-key");
        box.textContent = key ? tr(key) : "";
      });
      var statusKey = status.getAttribute("data-status-key");
      if (statusKey) status.textContent = tr(statusKey);
    });
  }

  function init() {
    initMenu();
    initReveal();
    initForm();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
