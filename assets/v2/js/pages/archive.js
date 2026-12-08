/* UVB page: /archive/ — mount the explorer against the generated index. */
(function (UVB) {
  "use strict";

  function init() {
    var root = document.querySelector("[data-explorer]");
    if (!root) return;

    var help = document.getElementById("search-help");
    if (help) {
      if (location.hash === "#search-help") help.open = true;
      window.addEventListener("hashchange", function () {
        if (location.hash === "#search-help") help.open = true;
      });
    }

    var error = root.querySelector("[data-error]");
    var data = {
      messages: (UVB.data && UVB.data.messages) || [],
      meta: (UVB.data && UVB.data.meta) || {}
    };

    if (!data.messages.length) {
      if (error) error.hidden = false;
      return;
    }

    try {
      UVB.Explorer.mount(root, data, { pageSize: 50 });
    } catch (failure) {
      if (error) error.hidden = false;
      if (window.console && console.error) console.error(failure);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window.UVB = window.UVB || {});
