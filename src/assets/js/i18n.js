/*
 * Language switching for kk / ru / en.
 * - Text comes from window.SITE_CONTENT (content.js).
 * - Elements opt in with data-i18n="key" (text) and
 *   data-i18n-attr="attr:key;attr2:key2" (attributes such as alt or aria-label).
 * - The choice is taken from ?lang=, then localStorage, then the browser language.
 */
(function () {
  "use strict";

  var SUPPORTED = ["kk", "ru", "en"];
  var DEFAULT_LANG = "en";
  var STORAGE_KEY = "lang";
  var HOST_PARAMS = ["i"]; // D-03: InfinityFree's anti-bot marker, never part of our URLs
  var content = window.SITE_CONTENT || {};
  var current = DEFAULT_LANG;

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  /* ---------- storage (may be blocked: fail silently) ---------- */
  var storage = {
    get: function () {
      try {
        return window.localStorage.getItem(STORAGE_KEY);
      } catch (e) {
        return null;
      }
    },
    set: function (lang) {
      try {
        window.localStorage.setItem(STORAGE_KEY, lang);
      } catch (e) {
        /* ignore */
      }
    }
  };

  function detect() {
    var candidates = [
      new URLSearchParams(window.location.search).get("lang"),
      storage.get(),
      (navigator.language || "").slice(0, 2).toLowerCase()
    ];
    for (var i = 0; i < candidates.length; i++) {
      if (isSupported(candidates[i])) return candidates[i];
    }
    return DEFAULT_LANG;
  }

  function t(key, lang) {
    var dict = content[lang || current] || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    var fallback = content[DEFAULT_LANG] || {};
    return fallback[key] !== undefined ? fallback[key] : "";
  }

  /* ---------- the parts of apply() ---------- */
  function translateTexts() {
    each("[data-i18n]", function (node) {
      node.textContent = t(node.getAttribute("data-i18n"));
    });
  }

  function translateAttributes() {
    each("[data-i18n-attr]", function (node) {
      node.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var parts = pair.split(":");
        if (parts.length === 2) node.setAttribute(parts[0].trim(), t(parts[1].trim()));
      });
    });
  }

  function translateMeta() {
    var titleKey = document.body.getAttribute("data-title-key");
    if (titleKey) document.title = t(titleKey);
    var descKey = document.body.getAttribute("data-desc-key");
    var desc = document.querySelector('meta[name="description"]');
    if (desc && descKey) desc.setAttribute("content", t(descKey));
  }

  function syncButtons(lang) {
    each("[data-lang]", function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-lang") === lang));
    });
  }

  // Keep the URL shareable without reloading the page.
  function syncUrl(lang) {
    try {
      var url = new URL(window.location.href);
      HOST_PARAMS.forEach(function (name) {
        url.searchParams.delete(name);
      });
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {
      /* ignore */
    }
  }

  function apply(lang) {
    current = isSupported(lang) ? lang : DEFAULT_LANG;
    document.documentElement.lang = current;
    translateTexts();
    translateAttributes();
    translateMeta();
    syncButtons(current);
    syncUrl(current);
    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: current } }));
  }

  function init() {
    each("[data-lang]", function (button) {
      button.addEventListener("click", function () {
        var lang = button.getAttribute("data-lang");
        storage.set(lang); // F-10: remember only an explicit choice, not a language from a link
        apply(lang);
      });
    });
    apply(detect());
  }

  window.I18N = {
    t: t,
    apply: apply,
    current: function () {
      return current;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
