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
  var content = window.SITE_CONTENT || {};
  var current = DEFAULT_LANG;

  function isSupported(lang) {
    return SUPPORTED.indexOf(lang) !== -1;
  }

  function readStored() {
    try {
      return window.localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      return null; // storage blocked (private mode etc.): fall back silently
    }
  }

  function store(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (e) {
      /* ignore */
    }
  }

  function detect() {
    var fromUrl = new URLSearchParams(window.location.search).get("lang");
    if (isSupported(fromUrl)) return fromUrl;
    var stored = readStored();
    if (isSupported(stored)) return stored;
    var browser = (navigator.language || "").slice(0, 2).toLowerCase();
    if (isSupported(browser)) return browser;
    return DEFAULT_LANG;
  }

  function t(key, lang) {
    var dict = content[lang || current] || {};
    if (Object.prototype.hasOwnProperty.call(dict, key)) return dict[key];
    var fallback = content[DEFAULT_LANG] || {};
    return fallback[key] !== undefined ? fallback[key] : "";
  }

  function apply(lang) {
    if (!isSupported(lang)) lang = DEFAULT_LANG;
    current = lang;
    document.documentElement.lang = lang;

    var nodes = document.querySelectorAll("[data-i18n]");
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute("data-i18n"));
    }

    var attrNodes = document.querySelectorAll("[data-i18n-attr]");
    for (var j = 0; j < attrNodes.length; j++) {
      var pairs = attrNodes[j].getAttribute("data-i18n-attr").split(";");
      for (var k = 0; k < pairs.length; k++) {
        var parts = pairs[k].split(":");
        if (parts.length === 2) attrNodes[j].setAttribute(parts[0].trim(), t(parts[1].trim()));
      }
    }

    var titleKey = document.body.getAttribute("data-title-key");
    if (titleKey) document.title = t(titleKey);
    var desc = document.querySelector('meta[name="description"]');
    if (desc && document.body.getAttribute("data-desc-key")) {
      desc.setAttribute("content", t(document.body.getAttribute("data-desc-key")));
    }

    var buttons = document.querySelectorAll("[data-lang]");
    for (var b = 0; b < buttons.length; b++) {
      buttons[b].setAttribute("aria-pressed", String(buttons[b].getAttribute("data-lang") === lang));
    }

    store(lang);

    // Keep the URL shareable without reloading the page.
    try {
      var url = new URL(window.location.href);
      // D-03: drop InfinityFree's anti-bot marker (?i=1) so shared links stay clean.
      url.searchParams.delete("i");
      url.searchParams.set("lang", lang);
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    } catch (e) {
      /* ignore */
    }

    document.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang } }));
  }

  function init() {
    var buttons = document.querySelectorAll("[data-lang]");
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", function (event) {
        apply(event.currentTarget.getAttribute("data-lang"));
      });
    }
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
