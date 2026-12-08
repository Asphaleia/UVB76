/* UVB.Dialog — one native <dialog> for a record.
   showModal() supplies the focus trap and the inert background; the fallback
   only needs the open attribute and a manual Tab cycle. */
(function (UVB) {
  "use strict";

  var FOCUSABLE = "button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

  function mount(element, options) {
    if (!element) return null;

    var opts = options || {};
    var supportsModal = typeof element.showModal === "function";
    var lastFocus = null;
    var openFlag = false;
    var keyHandler = null;

    var refs = {
      kicker: element.querySelector("[data-dialog-kicker]"),
      title: element.querySelector("[data-dialog-title]"),
      body: element.querySelector("[data-dialog-body]"),
      foot: element.querySelector("[data-dialog-foot]"),
      close: element.querySelector("[data-dialog-close]")
    };

    function focusables() {
      return Array.prototype.slice.call(element.querySelectorAll(FOCUSABLE)).filter(function (node) {
        return node.getClientRects().length > 0;
      });
    }

    function restore() {
      var target = lastFocus;
      lastFocus = null;
      if (target && target.focus && document.contains(target)) {
        try { target.focus(); } catch (error) { /* node may be gone after render */ }
      }
    }

    function finish() {
      if (!openFlag) return;
      openFlag = false;
      document.documentElement.classList.remove("dialog-open");
      if (keyHandler) {
        document.removeEventListener("keydown", keyHandler, true);
        keyHandler = null;
      }
      restore();
      if (typeof opts.onClose === "function") opts.onClose();
    }

    function close() {
      if (!openFlag) return;
      if (supportsModal && element.open) element.close();
      else element.removeAttribute("open");
      finish();
    }

    function open(config) {
      var data = config || {};
      lastFocus = data.trigger && data.trigger.focus ? data.trigger : document.activeElement;

      if (refs.kicker) refs.kicker.textContent = data.kicker || "";
      if (refs.title) refs.title.textContent = data.title || "";
      if (refs.body) {
        while (refs.body.firstChild) refs.body.removeChild(refs.body.firstChild);
        if (data.content) refs.body.appendChild(data.content);
      }
      if (refs.foot) {
        while (refs.foot.firstChild) refs.foot.removeChild(refs.foot.firstChild);
        if (data.footer) refs.foot.appendChild(data.footer);
        refs.foot.hidden = !data.footer;
      }

      if (supportsModal) {
        if (!element.open) element.showModal();
      } else {
        element.setAttribute("open", "");
        element.setAttribute("role", "dialog");
        element.setAttribute("aria-modal", "true");
      }

      openFlag = true;
      document.documentElement.classList.add("dialog-open");

      var target = refs.close || refs.title;
      if (target && target.focus) {
        try { target.focus({ preventScroll: true }); } catch (error) { target.focus(); }
      }

      if (!supportsModal) {
        keyHandler = function (event) {
          if (event.key !== "Tab") return;
          var nodes = focusables();
          if (!nodes.length) return;
          var first = nodes[0];
          var last = nodes[nodes.length - 1];
          if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last.focus();
          } else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        };
        document.addEventListener("keydown", keyHandler, true);
      }
    }

    if (refs.close) {
      refs.close.addEventListener("click", function (event) {
        event.preventDefault();
        if (typeof opts.onRequestClose === "function") opts.onRequestClose();
        else close();
      });
    }

    // Backdrop: a click whose target is the <dialog> itself, not the panel.
    element.addEventListener("click", function (event) {
      if (event.target !== element) return;
      if (typeof opts.onRequestClose === "function") opts.onRequestClose();
      else close();
    });

    // Esc: let the page decide, because closing may need to undo history.
    element.addEventListener("cancel", function (event) {
      event.preventDefault();
      if (typeof opts.onRequestClose === "function") opts.onRequestClose();
      else close();
    });

    element.addEventListener("close", function () {
      finish();
    });

    return {
      open: open,
      close: close,
      isOpen: function () { return openFlag; },
      element: element
    };
  }

  UVB.Dialog = { mount: mount };
})(window.UVB = window.UVB || {});
