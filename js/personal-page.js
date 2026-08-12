(function () {
  "use strict";

  var STORAGE_KEY = "personal-page-theme";

  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    var label = document.getElementById("theme-toggle-label");
    if (label) {
      label.textContent = theme === "dark" ? "Light" : "Dark";
    }
  }

  function initTheme() {
    var saved = null;
    try {
      saved = localStorage.getItem(STORAGE_KEY);
    } catch (e) {
      saved = null;
    }
    if (saved === "dark" || saved === "light") {
      applyTheme(saved);
    }
  }

  function initToggle() {
    var toggle = document.getElementById("theme-toggle");
    if (!toggle) return;
    toggle.addEventListener("click", function () {
      var current = document.documentElement.dataset.theme;
      var next = current === "dark" ? "light" : "dark";
      applyTheme(next);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {
      }
    });
  }

  function initYear() {
    var yearEl = document.getElementById("year");
    if (yearEl) {
      yearEl.textContent = new Date().getFullYear();
    }
  }

  function init() {
    initTheme();
    initToggle();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();