/* Home page wiring — mount the activity navigator against the build payload. */
(function (UVB) {
  "use strict";

  function init() {
    var root = document.querySelector("[data-activity]");
    if (!root || !UVB.Chart) return;
    var data = UVB.data && UVB.data.summary;
    if (!data || !data.months) return;
    UVB.Chart.mount(root, data);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window.UVB = window.UVB || {});
