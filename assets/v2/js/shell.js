/* UVB.Shell — navigation disclosure, UTC clock, search shortcut, file:// links. */
(function (UVB) {
  "use strict";

  function base() {
    return (document.body && document.body.getAttribute("data-base")) || "";
  }

  function archiveUrl() {
    return base() + (location.protocol === "file:" ? "archive/index.html" : "archive/");
  }

  function initClock() {
    var nodes = document.querySelectorAll("[data-utc-clock]");
    if (!nodes.length) return;

    function tick() {
      var now = new Date();
      var text = String(now.getUTCHours()).padStart(2, "0") + ":" +
        String(now.getUTCMinutes()).padStart(2, "0") + " UTC";
      Array.prototype.forEach.call(nodes, function (node) {
        node.textContent = text;
        node.setAttribute("datetime", now.toISOString());
      });
    }

    tick();
    window.setInterval(tick, 1000);
  }

  function initNav() {
    var details = document.querySelector("[data-nav]");
    if (!details) return;
    var summary = details.querySelector("summary");

    details.addEventListener("click", function (event) {
      if (event.target.closest("a")) details.open = false;
    });

    document.addEventListener("click", function (event) {
      if (!details.open) return;
      if (!details.contains(event.target)) details.open = false;
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !details.open) return;
      details.open = false;
      if (summary) summary.focus();
    });
  }

  function initSearchShortcut() {
    document.addEventListener("keydown", function (event) {
      if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey) return;
      if (UVB.DOM && UVB.DOM.isTyping(event.target)) return;

      var inputs = document.querySelectorAll("[data-search-input]");
      for (var i = 0; i < inputs.length; i += 1) {
        var input = inputs[i];
        if (input.offsetParent === null) continue;
        event.preventDefault();
        input.focus();
        if (input.select) input.select();
        return;
      }

      event.preventDefault();
      location.href = archiveUrl();
    });
  }

  function fixDirectory(value) {
    var match = /^([^?#]*)(\?[^#]*)?(#.*)?$/.exec(value);
    if (!match) return value;
    var path = match[1] || "";
    if (!path || path.charAt(path.length - 1) !== "/") return value;
    return path + "index.html" + (match[2] || "") + (match[3] || "");
  }

  function initFileLinks() {
    if (location.protocol !== "file:") return;

    Array.prototype.forEach.call(document.querySelectorAll("a[href]"), function (link) {
      var href = link.getAttribute("href");
      if (!href || /^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(href)) return;
      var fixed = fixDirectory(href);
      if (fixed !== href) link.setAttribute("href", fixed);
    });

    Array.prototype.forEach.call(document.querySelectorAll("form[action]"), function (form) {
      var action = form.getAttribute("action");
      if (!action || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(action)) return;
      var fixed = fixDirectory(action);
      if (fixed !== action) form.setAttribute("action", fixed);
    });
  }

  function initTheme() {
    var root = document.documentElement;
    var button = document.querySelector("[data-theme-toggle]");
    if (!button) return;

    var label = button.querySelector("[data-theme-label]");
    var meta = document.querySelector('meta[name="theme-color"]');

    function sync() {
      var dark = root.getAttribute("data-theme") !== "light";
      if (label) label.textContent = dark ? "Light" : "Dark";
      button.setAttribute("aria-label", "Switch to " + (dark ? "light" : "dark") + " theme");
      button.setAttribute("title", "Switch to " + (dark ? "light" : "dark") + " theme");
      button.setAttribute("aria-pressed", dark ? "true" : "false");
      if (meta) meta.setAttribute("content", dark ? "#0E1411" : "#E8E7DF");
    }

    button.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      root.setAttribute("data-theme", next);
      try { localStorage.setItem("uvb-theme", next); } catch (error) { /* storage unavailable */ }
      sync();
    });

    sync();
  }

  function init() {
    initTheme();
    initFileLinks();
    initClock();
    initNav();
    initSearchShortcut();
  }

  UVB.Shell = { init: init, archiveUrl: archiveUrl };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window.UVB = window.UVB || {});
