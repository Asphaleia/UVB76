/* UVB.Explorer — search, filters, chips, results, pagination and URL state.
   The engine is UVB.Search; this file is the surface.  State is the URL. */
(function (UVB) {
  "use strict";

  var DOM = UVB.DOM;
  var Format = UVB.Format;
  var UrlState = UVB.UrlState;

  var PAGE_SIZE = 50;

  var TYPE_LABELS = {
    voice: "Voice message",
    test: "Test",
    command: "Command",
    "call-check": "Call check",
    "phone-call": "Phone call"
  };

  var CONF_LABELS = {
    confirmed: "Confirmed",
    reported: "Reported",
    unverified: "Unverified"
  };

  var LAYER_LABELS = {
    priyom: "Priyom logs",
    supplemental: "Supplemental logs",
    recent: "Telegram, 2023–2026"
  };

  var HAS_LABELS = {
    translation: "Has an English translation",
    cyrillic: "Cyrillic transcript",
    none: "No transcript"
  };

  function merge(base, patch) {
    var out = {};
    Object.keys(base).forEach(function (key) { out[key] = base[key]; });
    Object.keys(patch || {}).forEach(function (key) { out[key] = patch[key]; });
    return out;
  }

  function pageList(current, total) {
    var pages = [];
    for (var page = 1; page <= total; page += 1) {
      if (page === 1 || page === total || Math.abs(page - current) <= 1) pages.push(page);
    }
    var out = [];
    var previous = 0;
    pages.forEach(function (page) {
      if (previous && page - previous > 1) out.push(0);
      out.push(page);
      previous = page;
    });
    return out;
  }

  function mount(root, data, options) {
    if (!root) return null;

    var messages = (data && data.messages) || [];
    var meta = (data && data.meta) || {};
    if (!messages.length || !UVB.Search) return null;

    var opts = options || {};
    var search = UVB.Search.create(messages);
    var pageSize = opts.pageSize || PAGE_SIZE;

    var nodes = {
      form: root.querySelector("[data-explorer-form]"),
      input: root.querySelector("[data-search-input]"),
      clearQ: root.querySelector("[data-clear-q]"),
      chips: root.querySelector("[data-active-filters]"),
      count: root.querySelector("[data-count]"),
      tbody: root.querySelector("[data-records]"),
      table: root.querySelector("[data-records-table]"),
      empty: root.querySelector("[data-empty]"),
      emptyDiag: root.querySelector("[data-empty-diag]"),
      emptyYears: root.querySelector("[data-empty-years]"),
      emptyTip: root.querySelector("[data-empty-tip]"),
      pager: root.querySelector("[data-pagination]"),
      error: root.querySelector("[data-error]"),
      sort: root.querySelector("[data-sort]"),
      more: root.querySelector("[data-more]"),
      moreCount: root.querySelector("[data-more-count]"),
      clearAll: root.querySelector("[data-clear-all]"),
      dialogNode: root.querySelector("[data-dialog]"),
      from: root.querySelector("[data-from]"),
      to: root.querySelector("[data-to]"),
      cw: root.querySelector("[data-cw]")
    };

    var selects = {
      era: root.querySelector('[data-facet="era"]'),
      type: root.querySelector('[data-facet="type"]'),
      conf: root.querySelector('[data-facet="conf"]'),
      year: root.querySelector('[data-facet="year"]'),
      layer: root.querySelector('[data-facet="layer"]')
    };

    var hasInputs = DOM.$$("[data-has]", root);

    var state = UrlState.parse(location.search);
    var result = null;
    var currentIds = [];
    var dialog = null;
    var dialogId = "";
    var dialogPushed = false;
    var dialogTrigger = null;
    var typingTimer = null;

    // ---------------------------------------------------------------- dialog
    if (nodes.dialogNode && UVB.Dialog) {
      dialog = UVB.Dialog.mount(nodes.dialogNode, {
        onRequestClose: requestClose,
        onClose: onDialogClosed
      });
    }

    function onDialogClosed() {
      dialogId = "";
      if (state.id) {
        state.id = "";
        UrlState.write(state, { replace: true });
      }
    }

    function requestClose() {
      if (!dialog || !dialog.isOpen()) return;
      if (dialogPushed) {
        dialogPushed = false;
        try { history.back(); } catch (error) { dialog.close(); }
      } else {
        dialog.close();
      }
    }

    function copyText(value, button) {
      var original = button.textContent;
      var done = function () {
        button.textContent = "Copied";
        window.setTimeout(function () { button.textContent = original; }, 1600);
      };
      var legacy = function () {
        var area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.top = "-1000px";
        document.body.appendChild(area);
        area.select();
        try { document.execCommand("copy"); } catch (error) { /* clipboard blocked */ }
        document.body.removeChild(area);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(value).then(done, function () { legacy(); done(); });
      } else {
        legacy();
        done();
      }
    }

    function buildFooter(message, nav) {
      var fragment = document.createDocumentFragment();
      var bar = DOM.el("div", { className: "rec-actions" });

      var copy = DOM.el("button", {
        type: "button",
        className: "btn btn--small",
        dataset: { copy: "citation" }
      }, "Copy citation");
      copy.addEventListener("click", function () {
        copyText(UVB.Record.citation(message), copy);
      });
      bar.appendChild(copy);

      if (nav) {
        var prev = DOM.el("button", {
          type: "button",
          className: "rec-step",
          disabled: !nav.prev
        }, "← Previous record");
        if (nav.prev) {
          prev.addEventListener("click", function () { openRecord(nav.prev, null, "replace"); });
        }
        var next = DOM.el("button", {
          type: "button",
          className: "rec-step",
          disabled: !nav.next
        }, "Next record →");
        if (nav.next) {
          next.addEventListener("click", function () { openRecord(nav.next, null, "replace"); });
        }
        var position = DOM.el("span", {
          className: "rec-step__pos mono",
          text: nav.index + " of " + nav.total
        });
        bar.appendChild(prev);
        bar.appendChild(position);
        bar.appendChild(next);
      }

      fragment.appendChild(bar);
      return fragment;
    }

    function openRecord(id, trigger, mode) {
      if (!dialog) return;
      var normalized = UrlState.normalizeId(id);
      var opener = trigger || (dialogTrigger && document.contains(dialogTrigger) ? dialogTrigger : nodes.input);
      dialogTrigger = opener;
      var message = search.find(normalized);
      var index = currentIds.indexOf(normalized);
      var nav = index === -1 ? null : {
        index: index + 1,
        total: currentIds.length,
        prev: index > 0 ? currentIds[index - 1] : "",
        next: index < currentIds.length - 1 ? currentIds[index + 1] : ""
      };

      if (!message) {
        var body = document.createDocumentFragment();
        body.appendChild(DOM.el("p", { className: "rec-missing", text: "That record is not in the archive." }));
        body.appendChild(DOM.el("p", {
          className: "rec-missing__hint",
          text: "Check the ID, or close this panel and search the archive."
        }));
        dialog.open({
          kicker: "Record " + (normalized || "unknown"),
          title: "Not found",
          content: body,
          footer: null,
          trigger: opener
        });
        dialogId = normalized;
        state.id = normalized;
        if (mode !== "none") UrlState.write(state, { replace: mode !== "push" });
        return;
      }

      dialog.open({
        kicker: "Message " + message.id + (nav ? " · " + nav.index + " of " + nav.total : ""),
        title: "Message " + message.id + ", " + Format.dateLong(message.date),
        content: UVB.Record.detail(message),
        footer: buildFooter(message, nav),
        trigger: opener
      });
      dialogId = message.id;

      if (mode !== "none") {
        state.id = message.id;
        var pushed = UrlState.write(state, { replace: mode !== "push" });
        if (mode === "push") dialogPushed = pushed;
      }
    }

    // ---------------------------------------------------------------- render
    function renderRows() {
      var start = (state.page - 1) * pageSize;
      var slice = result.rows.slice(start, start + pageSize);
      DOM.clear(nodes.tbody);
      var fragment = document.createDocumentFragment();
      slice.forEach(function (message) {
        fragment.appendChild(UVB.Record.row(message, { href: "?id=" }));
      });
      nodes.tbody.appendChild(fragment);
    }

    function renderCount() {
      DOM.clear(nodes.count);
      if (!result.total) {
        nodes.count.textContent = "No matches.";
        return;
      }
      nodes.count.appendChild(DOM.el("strong", {
        text: Format.num(result.total) + (result.total === 1 ? " message" : " messages")
      }));
      nodes.count.appendChild(document.createTextNode(" · " + result.first + " → " + result.last));
    }

    function renderPager(pages) {
      DOM.clear(nodes.pager);
      if (!result.total) {
        nodes.pager.hidden = true;
        return;
      }
      nodes.pager.hidden = false;

      var previous = DOM.el(state.page > 1 ? "a" : "span", {
        className: "ex-pager__step",
        href: state.page > 1 ? UrlState.href(merge(state, { page: state.page - 1 })) : null,
        rel: state.page > 1 ? "prev" : null,
        dataset: state.page > 1 ? { page: state.page - 1 } : null,
        "aria-disabled": state.page > 1 ? null : "true"
      }, "← Previous");
      nodes.pager.appendChild(previous);

      var list = DOM.el("span", { className: "ex-pager__pages" });
      pageList(state.page, pages).forEach(function (page) {
        if (!page) {
          list.appendChild(DOM.el("span", { className: "ex-pager__gap", "aria-hidden": "true", text: "…" }));
        } else if (page === state.page) {
          list.appendChild(DOM.el("span", {
            className: "ex-pager__page ex-pager__page--current",
            "aria-current": "page",
            text: String(page)
          }));
        } else {
          list.appendChild(DOM.el("a", {
            className: "ex-pager__page",
            href: UrlState.href(merge(state, { page: page })),
            dataset: { page: page },
            "aria-label": "Page " + page
          }, String(page)));
        }
      });
      nodes.pager.appendChild(list);

      var next = DOM.el(state.page < pages ? "a" : "span", {
        className: "ex-pager__step",
        href: state.page < pages ? UrlState.href(merge(state, { page: state.page + 1 })) : null,
        rel: state.page < pages ? "next" : null,
        dataset: state.page < pages ? { page: state.page + 1 } : null,
        "aria-disabled": state.page < pages ? null : "true"
      }, "Next →");
      nodes.pager.appendChild(next);

      var start = (state.page - 1) * pageSize + 1;
      var end = Math.min(state.page * pageSize, result.total);
      nodes.pager.appendChild(DOM.el("p", {
        className: "ex-pager__info",
        text: "Page " + state.page + " of " + pages + " · " + Format.num(start) + "–" +
          Format.num(end) + " of " + Format.num(result.total)
      }));
    }

    function rangeLabel() {
      if (state.from && state.to) {
        if (state.from.slice(0, 7) === state.to.slice(0, 7)) {
          return Format.month(Number(state.from.slice(5, 7)) - 1, true) + " " + state.from.slice(0, 4);
        }
        return state.from + " → " + state.to;
      }
      if (state.from) return "From " + state.from;
      return "To " + state.to;
    }

    function filterCount() {
      var total = 0;
      if (state.era) total += 1;
      if (state.type) total += 1;
      if (state.conf) total += 1;
      if (state.year) total += 1;
      if (state.from || state.to) total += 1;
      if (state.layer) total += 1;
      total += state.has.length;
      if (state.cw) total += 1;
      return total;
    }

    function hiddenFilterCount() {
      var total = 0;
      if (state.layer) total += 1;
      if (state.from || state.to) total += 1;
      total += state.has.length;
      if (state.cw) total += 1;
      return total;
    }

    function chip(label, key, value) {
      var button = DOM.el("button", {
        type: "button",
        className: "ex-chip",
        dataset: { chip: key, value: value || "" },
        "aria-label": "Remove filter: " + label
      });
      button.appendChild(document.createTextNode(label));
      button.appendChild(DOM.el("span", { className: "ex-chip__x", "aria-hidden": "true", text: "×" }));
      return button;
    }

    function renderChips() {
      DOM.clear(nodes.chips);
      var items = [];

      if (state.era) items.push(["era", state.era, state.era]);
      if (state.type) items.push(["type", TYPE_LABELS[state.type] || state.type, state.type]);
      if (state.conf) items.push(["conf", CONF_LABELS[state.conf] || state.conf, state.conf]);
      if (state.year) items.push(["year", state.year, state.year]);
      if (state.from || state.to) items.push(["range", rangeLabel(), ""]);
      if (state.layer) items.push(["layer", LAYER_LABELS[state.layer] || state.layer, state.layer]);
      state.has.forEach(function (flag) {
        items.push(["has", HAS_LABELS[flag] || flag, flag]);
      });
      if (state.cw) items.push(["cw", "Code word: " + state.cw, state.cw]);

      items.forEach(function (item) {
        nodes.chips.appendChild(chip(item[1], item[0], item[2]));
      });
      nodes.chips.hidden = !items.length;

      if (nodes.clearAll) nodes.clearAll.hidden = !(state.q || items.length);
    }

    function renderEmpty() {
      if (!nodes.empty) return;
      nodes.empty.hidden = result.total !== 0;
      if (result.total !== 0) return;

      var diagnosis = [];
      if (state.q) diagnosis.push("\"" + state.q + "\"");
      var filters = filterCount();
      if (filters) diagnosis.push(filters + (filters === 1 ? " filter" : " filters"));
      if (nodes.emptyDiag) nodes.emptyDiag.textContent = diagnosis.join(" · ");

      if (nodes.emptyYears) {
        nodes.emptyYears.hidden = !(state.year || state.from || state.to);
      }
      if (nodes.emptyTip) {
        nodes.emptyTip.hidden = /[0-9]/.test(state.q);
      }
    }

    function fillOptions(select, counts, all) {
      if (!select) return;
      DOM.$$("option", select).forEach(function (option) {
        var base = option.getAttribute("data-label");
        if (base === null) {
          base = option.textContent;
          option.setAttribute("data-label", base);
        }
        if (option.value === "") {
          option.textContent = base + (all == null ? "" : " (" + Format.num(all) + ")");
          option.disabled = false;
          return;
        }
        if (option.value === "custom") {
          option.textContent = base;
          return;
        }
        var key = option.getAttribute("data-count-key") || option.value;
        var count = counts && counts[key] != null ? counts[key] : 0;
        option.textContent = base + " (" + Format.num(count) + ")";
        option.disabled = count === 0 && select.value !== option.value;
      });
    }

    function updateControls() {
      var facets = result.facets;

      if (nodes.input && document.activeElement !== nodes.input && nodes.input.value !== state.q) {
        nodes.input.value = state.q;
      }
      if (nodes.clearQ) nodes.clearQ.hidden = !state.q;

      if (selects.era) selects.era.value = state.era;
      if (selects.type) selects.type.value = state.type;
      if (selects.conf) selects.conf.value = state.conf;
      if (selects.year) {
        selects.year.value = state.year || ((state.from || state.to) ? "custom" : "");
      }
      if (selects.layer) selects.layer.value = state.layer;

      if (nodes.from && document.activeElement !== nodes.from) nodes.from.value = state.from;
      if (nodes.to && document.activeElement !== nodes.to) nodes.to.value = state.to;
      if (nodes.cw && document.activeElement !== nodes.cw) nodes.cw.value = state.cw;

      hasInputs.forEach(function (box) {
        box.checked = state.has.indexOf(box.value) !== -1;
      });

      if (nodes.sort) nodes.sort.value = state.sort;

      if (nodes.moreCount) {
        var hidden = hiddenFilterCount();
        nodes.moreCount.textContent = hidden ? "(" + hidden + ")" : "";
      }

      fillOptions(selects.era, facets.era, facets.eraAll);
      fillOptions(selects.type, facets.type, facets.typeAll);
      fillOptions(selects.conf, facets.conf, facets.confAll);
      fillOptions(selects.year, facets.year, facets.yearAll);
      fillOptions(selects.layer, facets.layer, facets.layerAll);
    }

    function render() {
      result = search.query(state);
      currentIds = result.rows.map(function (message) { return message.id; });

      var pages = Math.max(1, Math.ceil(result.total / pageSize));
      var clamped = false;
      if (state.page > pages) { state.page = pages; clamped = true; }
      if (state.page < 1) { state.page = 1; clamped = true; }

      if (nodes.table) nodes.table.hidden = result.total === 0;
      renderRows();
      renderCount();
      renderPager(pages);
      renderChips();
      renderEmpty();
      updateControls();

      if (clamped) UrlState.write(state, { replace: true });
    }

    // ----------------------------------------------------------------- state
    function commit(patch, commitOptions) {
      var commitOpts = commitOptions || {};
      window.clearTimeout(typingTimer);
      typingTimer = null;

      var changes = merge({}, patch || {});
      if (nodes.input && changes.q === undefined && nodes.input.value !== state.q) {
        changes.q = nodes.input.value;
      }

      var next = merge(state, changes);
      if (UrlState.serialize(next) === UrlState.serialize(state) && !commitOpts.force) return;

      if (commitOpts.resetPage !== false && changes.page === undefined) next.page = 1;
      state = UrlState.parse(UrlState.serialize(next));
      render();
      UrlState.write(state, { replace: commitOpts.replace === true });

      if (typeof opts.onState === "function") {
        try { opts.onState(state, result); } catch (error) { /* consumer error */ }
      }
    }

    function setState(patch, setOptions) {
      commit(patch, setOptions);
    }

    function removeChip(key, value) {
      if (key === "range") {
        commit({ from: "", to: "" }, {});
      } else if (key === "has") {
        commit({ has: state.has.filter(function (flag) { return flag !== value; }) }, {});
      } else {
        var patch = {};
        patch[key] = "";
        commit(patch, {});
      }
    }

    // ---------------------------------------------------------------- events
    if (nodes.form) {
      nodes.form.addEventListener("submit", function (event) {
        event.preventDefault();
        commit({ q: nodes.input ? nodes.input.value : state.q }, { resetPage: true });
      });
    }

    if (nodes.input) {
      nodes.input.addEventListener("input", function () {
        if (nodes.clearQ) nodes.clearQ.hidden = !nodes.input.value;
        window.clearTimeout(typingTimer);
        typingTimer = window.setTimeout(function () {
          if (nodes.input.value === state.q) return;
          commit({ q: nodes.input.value }, { replace: true });
        }, 260);
      });

      nodes.input.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          if (nodes.input.value) {
            event.preventDefault();
            nodes.input.value = "";
            commit({ q: "" }, { replace: true });
          } else {
            nodes.input.blur();
          }
        }
      });
    }

    if (nodes.clearQ) {
      nodes.clearQ.addEventListener("click", function () {
        if (nodes.input) nodes.input.value = "";
        commit({ q: "" }, {});
        if (nodes.input) nodes.input.focus();
      });
    }

    Object.keys(selects).forEach(function (key) {
      var select = selects[key];
      if (!select) return;
      select.addEventListener("change", function () {
        var value = select.value;
        if (key === "year" && value === "custom") {
          commit({ year: "" }, {});
          if (nodes.more) nodes.more.open = true;
          if (nodes.from) nodes.from.focus();
          return;
        }
        var patch = {};
        patch[key] = value;
        if (key === "year" && value) {
          patch.from = "";
          patch.to = "";
        }
        commit(patch, {});
      });
    });

    if (nodes.from) {
      nodes.from.addEventListener("change", function () {
        commit({ from: nodes.from.value, to: nodes.to ? nodes.to.value : state.to, year: "" }, {});
      });
    }

    if (nodes.to) {
      nodes.to.addEventListener("change", function () {
        commit({ to: nodes.to.value, from: nodes.from ? nodes.from.value : state.from, year: "" }, {});
      });
    }

    hasInputs.forEach(function (box) {
      box.addEventListener("change", function () {
        var list = hasInputs.filter(function (input) { return input.checked; })
          .map(function (input) { return input.value; });
        commit({ has: list }, {});
      });
    });

    if (nodes.cw) {
      nodes.cw.addEventListener("change", function () {
        commit({ cw: nodes.cw.value }, {});
      });
      nodes.cw.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
          event.preventDefault();
          commit({ cw: nodes.cw.value }, {});
        }
      });
    }

    if (nodes.sort) {
      nodes.sort.addEventListener("change", function () {
        commit({ sort: nodes.sort.value }, { resetPage: true });
      });
    }

    if (nodes.more) {
      nodes.more.addEventListener("keydown", function (event) {
        if (event.key !== "Escape" || !nodes.more.open) return;
        event.preventDefault();
        nodes.more.open = false;
        var summary = nodes.more.querySelector("summary");
        if (summary) summary.focus();
      });
    }

    if (nodes.chips) {
      nodes.chips.addEventListener("click", function (event) {
        var target = event.target.closest("[data-chip]");
        if (!target) return;
        event.preventDefault();
        removeChip(target.getAttribute("data-chip"), target.getAttribute("data-value"));
      });
    }

    if (nodes.clearAll) {
      nodes.clearAll.addEventListener("click", function () {
        commit({
          q: "", era: "", type: "", conf: "", year: "", from: "", to: "",
          layer: "", has: [], cw: "", page: 1
        }, { resetPage: false });
        if (nodes.input) nodes.input.value = "";
      });
    }

    if (nodes.empty) {
      var emptyClear = nodes.empty.querySelector("[data-clear-all-empty]");
      if (emptyClear) {
        emptyClear.addEventListener("click", function () {
          commit({
            q: "", era: "", type: "", conf: "", year: "", from: "", to: "",
            layer: "", has: [], cw: "", page: 1
          }, { resetPage: false });
          if (nodes.input) nodes.input.value = "";
        });
      }
      if (nodes.emptyYears) {
        nodes.emptyYears.addEventListener("click", function () {
          commit({ year: "", from: "", to: "" }, {});
        });
      }
      DOM.$$("[data-suggest]", nodes.empty).forEach(function (button) {
        button.addEventListener("click", function () {
          var value = button.getAttribute("data-suggest");
          if (nodes.input) nodes.input.value = value;
          commit({ q: value, year: "", from: "", to: "" }, {});
        });
      });
    }

    if (nodes.pager) {
      nodes.pager.addEventListener("click", function (event) {
        var link = event.target.closest("a[data-page]");
        if (!link) return;
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        event.preventDefault();
        commit({ page: parseInt(link.getAttribute("data-page"), 10) }, { resetPage: false });
      });
    }

    if (nodes.tbody) {
      nodes.tbody.addEventListener("click", function (event) {
        var row = event.target.closest("tr[data-id]");
        if (!row) return;
        var link = event.target.closest("a");
        if (link) {
          if (link.hasAttribute("data-open")) {
            event.preventDefault();
            openRecord(row.getAttribute("data-id"), link, "push");
          }
          return;
        }
        openRecord(row.getAttribute("data-id"), row, "push");
      });

      nodes.tbody.addEventListener("keydown", function (event) {
        var row = event.target;
        if (!row || row.tagName !== "TR" || !row.hasAttribute("data-id")) return;
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          openRecord(row.getAttribute("data-id"), row, "push");
          return;
        }
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
          event.preventDefault();
          var rows = DOM.$$("tr[data-id]", nodes.tbody);
          var index = rows.indexOf(row);
          var target = rows[index + (event.key === "ArrowDown" ? 1 : -1)];
          if (target) target.focus();
        }
      });
    }

    function setPlaceholder() {
      if (!nodes.input) return;
      nodes.input.placeholder = window.innerWidth < 700
        ? "Search " + Format.num(search.size) + " messages…"
        : "Search word, phrase, date or era:NZhTI";
    }

    document.addEventListener("keydown", function (event) {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== "j" && event.key !== "k") return;
      if (UVB.DOM.isTyping(event.target)) return;
      if (dialog && dialog.isOpen()) return;
      var rows = DOM.$$("tr[data-id]", nodes.tbody);
      if (!rows.length) return;
      var current = document.activeElement && document.activeElement.closest
        ? document.activeElement.closest("tr[data-id]")
        : null;
      var index = current ? rows.indexOf(current) : -1;
      if (index === -1) index = event.key === "j" ? 0 : rows.length - 1;
      else index = Math.min(rows.length - 1, Math.max(0, index + (event.key === "j" ? 1 : -1)));
      event.preventDefault();
      rows[index].focus();
    });

    // ------------------------------------------------------------------ init
    function handleHash() {
      var id = UrlState.readHash();
      if (!id) return;
      state.id = id;
      render();
      if (currentIds.indexOf(id) === -1) {
        state = UrlState.defaults();
        state.id = id;
        if (nodes.input) nodes.input.value = "";
        render();
      }
      openRecord(id, null, "replace");
    }

    window.addEventListener("popstate", function () {
      var previousId = dialogId;
      state = UrlState.parse(location.search);
      dialogPushed = false;
      render();
      if (state.id) {
        if (state.id !== dialogId) openRecord(state.id, null, "none");
      } else if (dialog && dialog.isOpen()) {
        dialog.close();
      }
      if (!state.id && previousId) {
        var row = nodes.tbody.querySelector('tr[data-id="' + previousId + '"]');
        var target = row ? row.querySelector("a[data-open]") : null;
        if (target) target.focus();
      }
    });

    window.addEventListener("hashchange", function () {
      if (!UrlState.readHash()) return;
      handleHash();
    });

    var hashId = UrlState.readHash();
    if (hashId) state.id = hashId;
    setPlaceholder();
    window.addEventListener("resize", setPlaceholder);
    render();
    if (hashId) handleHash();
    else if (state.id) openRecord(state.id, null, "none");

    if (nodes.more && hiddenFilterCount()) nodes.more.open = true;

    var canonical = UrlState.serialize(state);
    if (canonical !== location.search.replace(/^\?/, "")) {
      UrlState.write(state, { replace: true, keepHash: true });
    }

    return {
      getState: function () { return merge({}, state); },
      setState: function (patch) { setState(patch, {}); },
      refresh: render,
      focusSearch: function () { if (nodes.input) nodes.input.focus(); },
      destroy: function () { if (dialog) dialog.close(); }
    };
  }

  UVB.Explorer = { mount: mount };
})(window.UVB = window.UVB || {});
