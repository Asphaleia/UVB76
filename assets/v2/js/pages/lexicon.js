/* UVB lexicon page — mount the code-word index. */
(function (UVB) {
  "use strict";

  function init() {
    var root = document.querySelector("[data-lexicon]");
    if (!root || !UVB.Lexicon) return;
    UVB.Lexicon.init(root);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window.UVB = window.UVB || {});
