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
      var open = toggle.getAttribute("aria-expanded") !== "true";
      setOpen(open);
      // F-09: the nav comes before the button in the DOM (so desktop order matches),
      // so move focus into the opened menu for keyboard users.
      if (open) nav.querySelector("a").focus();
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
  // One rule per field: the check and the dictionary key of its error message.
  var RULES = {
    name: { valid: function (v) { return v.length >= 2; }, error: "form.err.name" },
    email: { valid: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }, error: "form.err.email" },
    message: { valid: function (v) { return v.length >= 10; }, error: "form.err.message" }
  };
  var FIELDS = Object.keys(RULES);

  function readValues(form) {
    var values = {};
    FIELDS.forEach(function (field) {
      values[field] = form.elements[field].value.trim();
    });
    return values;
  }

  function validate(values) {
    var errors = {};
    FIELDS.forEach(function (field) {
      errors[field] = RULES[field].valid(values[field]) ? null : RULES[field].error;
    });
    return errors;
  }

  // Shows a translated message in a box and remembers its key for re-translation.
  function setMessage(box, key) {
    if (key) box.setAttribute("data-msg-key", key);
    else box.removeAttribute("data-msg-key");
    box.textContent = key ? tr(key) : "";
  }

  function showErrors(form, errors) {
    var firstInvalid = null;
    FIELDS.forEach(function (field) {
      var input = form.elements[field];
      input.setAttribute("aria-invalid", errors[field] ? "true" : "false");
      setMessage(document.getElementById("err-" + field), errors[field]);
      if (errors[field] && !firstInvalid) firstInvalid = input;
    });
    return firstInvalid;
  }

  function mailtoLink(values) {
    var subject = tr("form.subject") + " — " + values.name;
    var body = values.message + "\n\n— " + values.name + " <" + values.email + ">";
    return "mailto:" + CONTACT_EMAIL + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);
  }

  function initForm() {
    var form = document.getElementById("contact-form");
    if (!form) return;
    var status = document.getElementById("form-status");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      var values = readValues(form);
      var firstInvalid = showErrors(form, validate(values));
      if (firstInvalid) {
        setMessage(status, null);
        firstInvalid.focus();
        return;
      }
      setMessage(status, "form.ok");
      window.location.href = mailtoLink(values);
    });

    // Re-translate every visible message when the language changes.
    document.addEventListener("langchange", function () {
      form.querySelectorAll("[data-msg-key]").forEach(function (box) {
        box.textContent = tr(box.getAttribute("data-msg-key"));
      });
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
