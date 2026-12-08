/* UVB.Chart — one shared year scale, two panels.
   Top: an annual panel, 2010–2026, with exactly the same 17 columns as the
   month matrix below it, so every bar is centred over its own column.
   Bottom: a month matrix, 2010–2026 (17 years x 12 months).
   The fragmentary 1994–2009 record is not drawn here; it lives in the
   separate, differently scaled inset in the section head. Hand-built SVG,
   no dependencies, no fetch: the data is UVB.data.summary. */
(function (UVB) {
  "use strict";

  var SVG_NS = "http://www.w3.org/2000/svg";

  var FIRST_YEAR = 1994;
  var LAST_YEAR = 2026;
  var FROM_YEAR = 2010;
  var N_YEARS = LAST_YEAR - FROM_YEAR + 1;

  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  var MONTHS_UP = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN",
    "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];

  var LEVELS = ["0", "1", "2–4", "5–9", "10–24", "25–49", "50+"];

  /* The three ingestion holes named in the activity spec. A month is hatched
     only when it falls inside a range *and* holds no record, so a partially
     covered month is never painted as missing. */
  var GAPS = [
    { from: "2010-02", to: "2010-07", days: 210 },
    { from: "2018-03", to: "2018-08", days: 200 },
    { from: "2022-03", to: "2022-09", days: 237 }
  ];

  var COVERAGE_TEXT = {
    regular: "Logged month",
    empty: "Zero messages",
    gap: "Source gap — no record",
    partial: "Partial coverage — selected rows"
  };

  var NOTES = [
    { date: "1997", title: "First voice message", text: "24 Dec 1997, under UZB-76." },
    { date: "2010", title: "Continuous logging begins", text: "From Sep 2010, the MDZhB era." },
    { date: "Oct 2015", title: "Busiest month", text: "112 messages in 113 observations." },
    { date: "18 Sep 2024", title: "Record day", text: "27 messages, 06:10–14:26 UTC." },
    { date: "2010 · 2018 · 2022", title: "Source gaps", text: "210, 200 and 237 days without a record." },
    { date: "2025–26", title: "Partial coverage", text: "Selected rows, not station totals." }
  ];

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function num(value) {
    return String(value).replace(/\B(?=(?:\d{3})+(?!\d))/g, ",");
  }

  function clamp(value, min, max) {
    return value < min ? min : value > max ? max : value;
  }

  function svg(tag, attrs) {
    var node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var value = attrs[key];
        if (value === null || value === undefined || value === false) return;
        node.setAttribute(key, String(value));
      });
    }
    return node;
  }

  function svgText(value, attrs) {
    var node = svg("text", attrs);
    node.textContent = value;
    return node;
  }

  function node(tag, className, textValue) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (textValue !== undefined && textValue !== null) element.textContent = textValue;
    return element;
  }

  function ymKey(year, month) {
    return year + "-" + pad2(month + 1);
  }

  function level(value) {
    if (!value) return 0;
    if (value < 2) return 1;
    if (value < 5) return 2;
    if (value < 10) return 3;
    if (value < 25) return 4;
    if (value < 50) return 5;
    return 6;
  }

  function gapAt(key) {
    for (var i = 0; i < GAPS.length; i += 1) {
      if (key >= GAPS[i].from && key <= GAPS[i].to) return GAPS[i];
    }
    return null;
  }

  function buildModel(summary) {
    var byMonth = {};
    (summary.months || []).forEach(function (row) {
      byMonth[row[0] + "-" + pad2(row[1] + 1)] = { messages: row[2], observations: row[3] };
    });

    var years = {};
    (summary.years || []).forEach(function (row) {
      years[row.year] = { messages: row.messages, observations: row.observations };
    });
    for (var year = FIRST_YEAR; year <= LAST_YEAR; year += 1) {
      if (!years[year]) years[year] = { messages: 0, observations: 0 };
    }

    return {
      byMonth: byMonth,
      years: years,
      eras: summary.eras || [],
      totals: summary.totals || {},
      max: summary.max || {}
    };
  }

  function eraAt(key, eras) {
    var date = key + "-15";
    var fallback = eras.length ? eras[0] : { name: "—", label: "" };
    for (var i = 0; i < eras.length; i += 1) {
      var era = eras[i];
      if (era.start && date < era.start) continue;
      if (era.end && date >= era.end) continue;
      return era;
    }
    return fallback;
  }

  function coverageOf(key, rec) {
    var year = Number(key.slice(0, 4));
    if (year >= 2025) return "partial";
    if (!rec && gapAt(key)) return "gap";
    if (!rec) return "empty";
    return "regular";
  }

  function partition(model, metric) {
    var withData = 0;
    var zero = 0;
    var covered = 0;
    for (var year = FROM_YEAR; year <= LAST_YEAR; year += 1) {
      for (var month = 0; month < 12; month += 1) {
        var key = ymKey(year, month);
        var rec = model.byMonth[key];
        if (year >= 2025) { covered += 1; continue; }
        if (!rec && gapAt(key)) { covered += 1; continue; }
        if (rec && Number(rec[metric]) > 0) withData += 1;
        else zero += 1;
      }
    }
    return { total: N_YEARS * 12, withData: withData, zero: zero, covered: covered };
  }

  function Chart(root, summary) {
    this.root = root;
    this.summary = summary;
    this.model = buildModel(summary);

    this.state = { metric: "messages", brush: null, selected: null };
    this.width = 0;
    this.mode = "";
    this.from = FROM_YEAR;
    this.layout = null;

    this.cells = [];
    this.cellsByKey = {};
    this.spineItems = [];
    this.spineByYear = {};
    this.yearLinks = [];
    this.yearLabels = {};
    this.slots = {};
    this.activeKey = null;

    this.readUrl();
    this.buildChrome();
    this.bind();
    this.observe();
    this.measure(true);

    if (this.state.selected) {
      this.updateBrush();
      this.readout();
    }
  }

  /* ---------------------------------------------------------------- state */

  Chart.prototype.readUrl = function () {
    var params;
    try {
      params = new URLSearchParams(location.search);
    } catch (error) {
      return;
    }

    if (params.get("metric") === "observations") this.state.metric = "observations";

    var selected = params.get("ym");
    var year = params.get("year");
    if (selected && /^\d{4}-\d{2}$/.test(selected)) {
      this.state.selected = selected;
    } else if (year && /^\d{4}$/.test(year)) {
      var numeric = Number(year);
      if (numeric >= FROM_YEAR && numeric <= LAST_YEAR) {
        this.state.brush = { from: numeric, to: numeric };
      }
    }
  };

  Chart.prototype.syncUrl = function () {
    if (!history.replaceState) return;
    try {
      var params = new URLSearchParams(location.search);
      if (this.state.metric === "observations") params.set("metric", "observations");
      else params.delete("metric");
      params.delete("view");
      var query = params.toString();
      history.replaceState(null, "", location.pathname + (query ? "?" + query : "") + location.hash);
    } catch (error) {
      /* file:// and sandboxed contexts do not allow history changes */
    }
  };

  Chart.prototype.href = function (query) {
    var base = (document.body && document.body.getAttribute("data-base")) || "";
    var path = base + "archive/";
    if (location.protocol === "file:") path += "index.html";
    return path + query;
  };

  /* ---------------------------------------------------------------- chrome */

  Chart.prototype.buildChrome = function () {
    var self = this;
    var mount = this.root.querySelector("[data-activity-mount]");
    if (!mount) return;

    var head = node("div", "act__head");

    var metricGroup = node("div", "act__metric");
    metricGroup.setAttribute("role", "group");
    metricGroup.setAttribute("aria-label", "Measure");
    [["messages", "Messages", this.model.totals.messages], ["observations", "Observations", this.model.totals.observations]]
      .forEach(function (item) {
        var button = node("button", "act__metric-btn");
        button.type = "button";
        button.setAttribute("data-metric", item[0]);
        button.setAttribute("aria-pressed", "false");
        button.appendChild(document.createTextNode(item[1]));
        var count = node("span", "act__metric-n", num(item[2] || 0));
        button.appendChild(count);
        metricGroup.appendChild(button);
      });

    var readout = node("p", "act__readout");
    var live = node("span", "", "");
    live.setAttribute("data-readout", "");
    live.setAttribute("aria-live", "polite");
    readout.appendChild(live);
    var open = node("a", "act__open", "Open in the archive →");
    open.hidden = true;
    open.setAttribute("data-open", "");
    readout.appendChild(open);

    var tools = node("div", "act__tools");
    tools.appendChild(readout);

    head.appendChild(metricGroup);
    head.appendChild(tools);

    var canvas = node("div", "act__canvas");
    var svgNode = svg("svg", {
      "class": "act__svg",
      "role": "group",
      "tabindex": "-1",
      "aria-labelledby": "act-svg-title act-svg-desc",
      "shape-rendering": "crispEdges"
    });
    var title = svg("title");
    title.id = "act-svg-title";
    title.textContent = "Activity by year and month, 2010 to 2026";
    var desc = svg("desc");
    desc.id = "act-svg-desc";
    desc.textContent = "";
    svgNode.appendChild(title);
    svgNode.appendChild(desc);

    var tip = node("div", "act__tip");
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");

    canvas.appendChild(svgNode);
    canvas.appendChild(tip);

    var legendWrap = node("div", "act__legend-wrap");

    var valueGroup = node("div", "act__legend-group");
    var legendLead = node("span", "act__legend-lead", "Messages per month");
    legendLead.setAttribute("data-legend-lead", "");
    var legend = node("ul", "act__legend");
    legend.setAttribute("aria-label", "Monthly value scale");
    LEVELS.forEach(function (label, index) {
      var item = node("li", "act__legend-item");
      var swatch = node("span", "act__sw act__sw--" + index);
      swatch.setAttribute("aria-hidden", "true");
      item.appendChild(swatch);
      item.appendChild(document.createTextNode(label));
      item.setAttribute("title", index === 0 ? "No messages in the selected measure" : label + " per month");
      legend.appendChild(item);
    });
    valueGroup.appendChild(legendLead);
    valueGroup.appendChild(legend);

    var coverageGroup = node("div", "act__legend-group");
    var coverageLead = node("span", "act__legend-lead", "Coverage");
    var coverageLegend = node("ul", "act__legend");
    coverageLegend.setAttribute("aria-label", "Coverage states");
    [["gap", "source gap"], ["partial", "2025–26 partial"]].forEach(function (entry) {
      var item = node("li", "act__legend-item");
      var swatch = node("span", "act__sw act__sw--" + entry[0]);
      swatch.setAttribute("aria-hidden", "true");
      item.appendChild(swatch);
      item.appendChild(document.createTextNode(entry[1]));
      coverageLegend.appendChild(item);
    });
    coverageGroup.appendChild(coverageLead);
    coverageGroup.appendChild(coverageLegend);

    var hint = node("span", "act__hint", "Click a month · drag the year header to brush");
    legendWrap.appendChild(valueGroup);
    legendWrap.appendChild(coverageGroup);
    legendWrap.appendChild(hint);

    var notes = node("ol", "act__notes");
    notes.setAttribute("aria-label", "Annotations");
    NOTES.forEach(function (entry, index) {
      var item = node("li", "act__note");
      var number = node("span", "act__note-num", String(index + 1));
      number.setAttribute("aria-hidden", "true");
      var body = node("span", "act__note-body");
      body.appendChild(node("span", "act__note-date", entry.date));
      body.appendChild(document.createTextNode(" "));
      body.appendChild(node("strong", "act__note-title", entry.title));
      body.appendChild(document.createTextNode(" "));
      body.appendChild(node("span", "act__note-text", entry.text));
      item.appendChild(number);
      item.appendChild(body);
      notes.appendChild(item);
    });

    var tableWrap = node("div", "sr-only");
    var table = node("table", "act__table");
    table.setAttribute("data-table", "");

    mount.appendChild(head);
    mount.appendChild(canvas);
    mount.appendChild(legendWrap);
    mount.appendChild(notes);
    tableWrap.appendChild(table);
    mount.appendChild(tableWrap);

    this.els = {
      head: head,
      metric: metricGroup,
      canvas: canvas,
      svg: svgNode,
      tip: tip,
      readout: live,
      open: open,
      legendLead: legendLead,
      notes: notes,
      table: table,
      title: title,
      desc: desc
    };

    this.svg = svgNode;
    this.canvas = canvas;
    this.tip = tip;

    Array.prototype.forEach.call(metricGroup.querySelectorAll("[data-metric]"), function (button) {
      button.addEventListener("click", function () {
        self.setMetric(button.getAttribute("data-metric"));
      });
    });
  };

  /* --------------------------------------------------------------- events */

  Chart.prototype.bind = function () {
    var self = this;

    this.svg.addEventListener("mouseover", function (event) {
      var spine = event.target.closest ? event.target.closest(".act-spine-link") : null;
      if (spine) { self.showSpineTip(spine); return; }
      var cell = event.target.closest ? event.target.closest(".act-cell") : null;
      if (!cell) return;
      self.showTip(cell);
    });

    this.svg.addEventListener("mouseout", function (event) {
      var spine = event.target.closest ? event.target.closest(".act-spine-link") : null;
      var cell = event.target.closest ? event.target.closest(".act-cell") : null;
      var source = spine || cell;
      if (!source) return;
      if (event.relatedTarget && source.contains(event.relatedTarget)) return;
      self.hideTip();
    });

    this.svg.addEventListener("focusin", function (event) {
      var spine = event.target.closest ? event.target.closest(".act-spine-link") : null;
      if (spine) { self.showSpineTip(spine); return; }
      var cell = event.target.closest ? event.target.closest(".act-cell") : null;
      if (cell) self.showTip(cell);
    });

    this.svg.addEventListener("focusout", function (event) {
      var next = event.relatedTarget;
      if (next && next.closest && (next.closest(".act-cell") || next.closest(".act-spine-link") || next.closest(".act-year-link"))) return;
      self.hideTip();
    });

    this.svg.addEventListener("keydown", function (event) {
      self.onKey(event);
    });

    this.bindDrag();
  };

  /* Brushing reads the same column index as the matrix and the annual bars,
     so a dragged range is exactly the columns it covers. */
  Chart.prototype.bindDrag = function () {
    var self = this;
    var drag = null;

    this.svg.addEventListener("pointerdown", function (event) {
      if (event.button !== undefined && event.button !== 0) return;
      var item = event.target.closest
        ? event.target.closest(".act-year-link, .act-spine-link")
        : null;
      if (!item) return;
      var index = Number(item.getAttribute("data-index"));
      if (!isFinite(index)) return;
      drag = { start: index, last: index, x: event.clientX, y: event.clientY, moved: false };
    });

    function move(event) {
      if (!drag) return;
      if (!drag.moved && Math.abs(event.clientX - drag.x) < 5 && Math.abs(event.clientY - drag.y) < 5) return;
      drag.moved = true;
      var index = self.indexFromPoint(event.clientX, event.clientY);
      if (index === drag.last) return;
      drag.last = index;
      self.state.selected = null;
      self.state.brush = {
        from: FROM_YEAR + Math.min(drag.start, index),
        to: FROM_YEAR + Math.max(drag.start, index)
      };
      self.updateBrush();
      self.readout();
    }

    function end() {
      if (!drag) return;
      var moved = drag.moved;
      drag = null;
      if (moved) {
        self.suppressClick = true;
        window.setTimeout(function () { self.suppressClick = false; }, 0);
      }
    }

    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);

    this.svg.addEventListener("click", function (event) {
      if (!self.suppressClick) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  };

  Chart.prototype.indexFromPoint = function (clientX, clientY) {
    var rect = this.svg.getBoundingClientRect();
    if (!rect.width || !this.layout) return 0;
    var scale = this.width / rect.width;
    var x = (clientX - rect.left) * scale;
    var y = (clientY - rect.top) * scale;
    var l = this.layout;
    if (l.transposed) {
      return clamp(Math.floor((y - l.matrixTop) / l.cellH), 0, N_YEARS - 1);
    }
    return clamp(Math.floor((x - l.padL) / l.cellW), 0, N_YEARS - 1);
  };

  Chart.prototype.onKey = function (event) {
    var target = event.target;
    var cell = target.closest ? target.closest(".act-cell") : null;
    var spine = target.closest ? target.closest(".act-spine-link") : null;
    var yearLink = target.closest ? target.closest(".act-year-link") : null;
    var key = event.key;
    var l = this.layout;

    if (cell) {
      var index = this.cells.indexOf(cell);
      if (l && l.transposed) {
        if (key === "ArrowDown") { this.focusCell(index + 12); event.preventDefault(); return; }
        if (key === "ArrowUp") { this.focusCell(index - 12); event.preventDefault(); return; }
        if (key === "ArrowRight") { this.focusCell(index + 1); event.preventDefault(); return; }
        if (key === "ArrowLeft") { this.focusCell(index - 1); event.preventDefault(); return; }
      } else {
        if (key === "ArrowRight") { this.focusCell(index + 12); event.preventDefault(); return; }
        if (key === "ArrowLeft") { this.focusCell(index - 12); event.preventDefault(); return; }
        if (key === "ArrowDown") { this.focusCell(index + 1); event.preventDefault(); return; }
        if (key === "ArrowUp") { this.focusCell(index - 1); event.preventDefault(); return; }
      }
      if (key === "PageDown") { this.focusCell(index + 60); event.preventDefault(); return; }
      if (key === "PageUp") { this.focusCell(index - 60); event.preventDefault(); return; }
      if (key === "Home") { this.focusCell(index - (index % 12)); event.preventDefault(); return; }
      if (key === "End") { this.focusCell(index - (index % 12) + 11); event.preventDefault(); return; }
      if (key === "Escape") {
        this.clearSelection();
        event.preventDefault();
      }
      return;
    }

    if (spine || yearLink) {
      var element = spine || yearLink;
      var position = this.yearLinks.indexOf(element);
      if (position < 0) return;
      if (key === "ArrowRight") { this.focusYear(position + 1); event.preventDefault(); return; }
      if (key === "ArrowLeft") { this.focusYear(position - 1); event.preventDefault(); return; }
      if (key === "ArrowDown") { this.focusYear(position + 1); event.preventDefault(); return; }
      if (key === "ArrowUp") { this.focusYear(position - 1); event.preventDefault(); return; }
      if (key === "PageDown") { this.focusYear(position + 5); event.preventDefault(); return; }
      if (key === "PageUp") { this.focusYear(position - 5); event.preventDefault(); return; }
      if (key === "Home") { this.focusYear(0); event.preventDefault(); return; }
      if (key === "End") { this.focusYear(this.yearLinks.length - 1); event.preventDefault(); return; }
      if (key === "Escape") {
        this.clearSelection();
        event.preventDefault();
      }
    }
  };

  Chart.prototype.clearSelection = function () {
    this.state.brush = null;
    this.state.selected = null;
    this.updateBrush();
    this.readout();
    this.hideTip();
    this.svg.focus();
  };

  Chart.prototype.focusCell = function (index) {
    if (!this.cells.length) return;
    var next = clamp(index, 0, this.cells.length - 1);
    this.cells.forEach(function (cell) { cell.setAttribute("tabindex", "-1"); });
    var target = this.cells[next];
    target.setAttribute("tabindex", "0");
    this.activeKey = target.getAttribute("data-key");
    try {
      target.focus({ preventScroll: true });
    } catch (error) {
      target.focus();
    }
  };

  Chart.prototype.focusYear = function (index) {
    if (!this.yearLinks.length) return;
    var next = clamp(index, 0, this.yearLinks.length - 1);
    this.yearLinks.forEach(function (link) { link.setAttribute("tabindex", "-1"); });
    var target = this.yearLinks[next];
    target.setAttribute("tabindex", "0");
    try {
      target.focus({ preventScroll: true });
    } catch (error) {
      target.focus();
    }
  };

  /* ----------------------------------------------------------------- sizing */

  Chart.prototype.observe = function () {
    var self = this;
    if (typeof ResizeObserver === "function") {
      this.observer = new ResizeObserver(function () { self.measure(false); });
      this.observer.observe(this.canvas);
    }
    window.addEventListener("resize", function () { self.measure(false); });
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) self.measure(false);
    });
  };

  Chart.prototype.measure = function (force) {
    var width = Math.floor(this.canvas.clientWidth);
    if (width < 200) return;
    var mode = width < 640 ? "transposed" : "grid";
    if (!force && width === this.width && mode === this.mode) return;
    this.width = width;
    this.mode = mode;
    this.render();
  };

  /* ---------------------------------------------------------------- layout */

  Chart.prototype.layoutFor = function (width, transposed) {
    if (transposed) {
      var padL = width < 340 ? 50 : 56;
      var padR = width < 340 ? 42 : 48;
      var plotW = width - padL - padR;
      var cellW = plotW / 12;
      var cellH = 20;
      var stripTitleY = 12;
      var stripTop = 16;
      var stripBase = 36;
      var stripLabelY = 36;
      var monthLabelY = 56;
      var matrixRuleY = 62;
      var matrixTop = 70;
      var matrixBottom = matrixTop + cellH * N_YEARS;
      return {
        width: width,
        transposed: true,
        from: FROM_YEAR,
        nYears: N_YEARS,
        padL: padL,
        padR: padR,
        plotW: plotW,
        cellW: cellW,
        cellH: cellH,
        stripTitleY: stripTitleY,
        stripTop: stripTop,
        stripBase: stripBase,
        stripH: stripBase - stripTop,
        stripLabelY: stripLabelY,
        monthLabelY: monthLabelY,
        matrixRuleY: matrixRuleY,
        matrixTop: matrixTop,
        matrixH: cellH * N_YEARS,
        matrixBottom: matrixBottom,
        height: matrixBottom + 8
      };
    }

    var padLg = 44;
    var plotWg = width - padLg - 2;
    var cellWg = plotWg / N_YEARS;
    var cellHg = 18;
    var barTop = 34;
    var barBase = 96;
    var matrixRuleYg = 142;
    var matrixTopG = 150;
    var matrixBottomG = matrixTopG + cellHg * 12;
    return {
      width: width,
      transposed: false,
      from: FROM_YEAR,
      nYears: N_YEARS,
      padL: padLg,
      padR: 2,
      plotW: plotWg,
      cellW: cellWg,
      cellH: cellHg,
      titleY: 11,
      barTop: barTop,
      barBase: barBase,
      barH: barBase - barTop,
      yearLabelY: 115,
      markerY: 130,
      matrixRuleY: matrixRuleYg,
      matrixTop: matrixTopG,
      matrixH: cellHg * 12,
      matrixBottom: matrixBottomG,
      bottomLabelY: matrixBottomG + 17,
      height: matrixBottomG + 29
    };
  };

  /* ----------------------------------------------------------------- render */

  Chart.prototype.render = function () {
    var width = this.width;
    if (!width) return;

    var transposed = this.mode === "transposed";
    var l = this.layoutFor(width, transposed);
    this.layout = l;
    this.from = FROM_YEAR;

    this.cells = [];
    this.cellsByKey = {};
    this.spineItems = [];
    this.spineByYear = {};
    this.yearLinks = [];
    this.yearLabels = {};
    this.slots = {};

    var svgNode = this.svg;
    while (svgNode.firstChild) svgNode.removeChild(svgNode.firstChild);
    svgNode.setAttribute("viewBox", "0 0 " + width + " " + l.height);
    svgNode.setAttribute("height", String(l.height));

    var metric = this.state.metric;
    var metricWord = metric === "messages" ? "messages" : "observations";
    var MetricWord = metric === "messages" ? "Messages" : "Observations";
    var counts = partition(this.model, metric);

    var title = svg("title");
    title.id = "act-svg-title";
    title.textContent = MetricWord + " by year and month, " + FROM_YEAR + " to " + LAST_YEAR;
    svgNode.appendChild(title);

    var desc = svg("desc");
    desc.id = "act-svg-desc";
    desc.textContent = "Annual " + metricWord + " for " + FROM_YEAR + "–" + LAST_YEAR +
      " sit above a month matrix with the same " + N_YEARS + " year columns, so each bar is centred over its column. " +
      counts.total + " calendar months: " + counts.withData + " with " + metricWord + ", " +
      counts.zero + " zero-" + metricWord.replace(/s$/, "") + ", " + counts.covered + " gap or partial. " +
      "The fragmentary 1994–2009 record is shown separately and is not to the same scale. " +
      "Arrow keys move between months, Enter opens one in the archive, Escape clears the selection.";
    svgNode.appendChild(desc);

    var defs = svg("defs");
    var hatch = svg("pattern", {
      id: "act-gap-hatch",
      width: 6,
      height: 6,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)"
    });
    hatch.appendChild(svg("rect", { width: 6, height: 6, style: "fill: var(--paper)" }));
    hatch.appendChild(svg("line", { x1: 0, y1: 0, x2: 0, y2: 6, style: "stroke: var(--hatch)", "stroke-width": 1 }));
    defs.appendChild(hatch);

    var partialHatch = svg("pattern", {
      id: "act-partial-hatch",
      width: 7,
      height: 7,
      patternUnits: "userSpaceOnUse",
      patternTransform: "rotate(45)"
    });
    partialHatch.appendChild(svg("rect", { width: 7, height: 7, style: "fill: var(--paper)" }));
    partialHatch.appendChild(svg("line", { x1: 0, y1: 0, x2: 0, y2: 7, style: "stroke: var(--amber)", "stroke-width": 2 }));
    defs.appendChild(partialHatch);

    svgNode.appendChild(defs);

    if (transposed) {
      this.renderTransposed(svgNode, l, metric, metricWord);
    } else {
      this.renderGrid(svgNode, l, metric, metricWord);
    }

    this.syncControls();
    this.buildTable();
    this.updateBrush();
    this.readout();

    var selectedCell = this.state.selected ? this.cellsByKey[this.state.selected] : null;
    var active = selectedCell || (this.activeKey && this.cellsByKey[this.activeKey]) || this.cells[0];
    if (active) active.setAttribute("tabindex", "0");
    if (this.yearLinks.length) this.yearLinks[0].setAttribute("tabindex", "0");
  };

  /* The shared grid view: annual bars, year header, month rows — one pitch. */
  Chart.prototype.renderGrid = function (svgNode, l, metric, metricWord) {
    var padL = l.padL;
    var cellW = l.cellW;
    var barTop = l.barTop;
    var barBase = l.barBase;
    var barH = l.barH;

    var yMax = Math.max(1, Number(this.model.max[metric]) || 0);
    var midValue = Math.round(yMax / 2);

    /* Partial-coverage band behind the last two columns. */
    var bandX = padL + (2025 - FROM_YEAR) * cellW;
    svgNode.appendChild(svg("rect", {
      "class": "act-band",
      x: bandX,
      y: l.matrixTop,
      width: 2 * cellW,
      height: l.matrixH
    }));
    svgNode.appendChild(svg("line", {
      "class": "act-band-edge",
      x1: bandX,
      y1: l.matrixTop + 0.5,
      x2: bandX + 2 * cellW,
      y2: l.matrixTop + 0.5
    }));

    var panel = svg("g", { "class": "act-spine-panel" });
    panel.appendChild(svgText("ANNUAL RECORD · " + FROM_YEAR + "–" + LAST_YEAR, {
      "class": "act-panel-title",
      x: padL,
      y: l.titleY
    }));
    panel.appendChild(svgText("ONE BAR = ONE YEAR · " + metricWord.toUpperCase(), {
      "class": "act-panel-note",
      x: l.width - 2,
      y: l.titleY,
      "text-anchor": "end"
    }));

    /* Y axis, 0 / mid / max, with the baseline as the only solid rule. */
    [[yMax, barTop], [midValue, barTop + barH / 2]].forEach(function (tick) {
      panel.appendChild(svg("line", {
        "class": "act-gridline",
        x1: padL,
        y1: tick[1] + 0.5,
        x2: l.width - 2,
        y2: tick[1] + 0.5
      }));
      panel.appendChild(svg("line", {
        "class": "act-tick",
        x1: padL - 3,
        y1: tick[1] + 0.5,
        x2: padL,
        y2: tick[1] + 0.5
      }));
      panel.appendChild(svgText(num(tick[0]), {
        "class": "act-axis",
        x: padL - 8,
        y: tick[1] + 4,
        "text-anchor": "end"
      }));
    });
    panel.appendChild(svgText("0", {
      "class": "act-axis",
      x: padL - 8,
      y: barBase + 4,
      "text-anchor": "end"
    }));
    panel.appendChild(svg("line", {
      "class": "act-baseline",
      x1: padL,
      y1: barBase + 0.5,
      x2: l.width - 2,
      y2: barBase + 0.5
    }));

    /* Bars, centred on the same columns as the cells below. */
    var barW = Math.max(6, Math.min(30, cellW * 0.46));
    var peakYear = FROM_YEAR;
    var peakValue = 0;
    for (var year = FROM_YEAR; year <= LAST_YEAR; year += 1) {
      var index = year - FROM_YEAR;
      var stats = this.model.years[year];
      var count = Number(stats[metric]) || 0;
      if (count > peakValue) { peakValue = count; peakYear = year; }
      var cx = padL + (index + 0.5) * cellW;
      var barHeight = count ? Math.max(1, (count / yMax) * barH) : 0;
      var item = svg("a", {
        "class": "act-spine-link",
        href: this.href("?year=" + year),
        tabindex: "-1",
        "data-year": year,
        "data-index": index,
        "aria-label": year + ": " + num(stats.messages) + " messages, " +
          num(stats.observations) + " observations. Open " + year + " in the archive."
      });
      item.appendChild(svg("rect", {
        "class": "act-spine-hit",
        x: padL + index * cellW,
        y: barTop - 3,
        width: Math.max(1, cellW),
        height: barH + 8
      }));
      if (count) {
        item.appendChild(svg("rect", {
          "class": "act-spine-bar" + (year >= 2025 ? " act-spine-bar--partial" : ""),
          x: cx - barW / 2,
          y: barBase - barHeight,
          width: barW,
          height: barHeight,
          style: "--i:" + index
        }));
      } else {
        item.appendChild(svg("rect", {
          "class": "act-spine-zero",
          x: cx - 0.5,
          y: barBase - 4,
          width: 1,
          height: 4
        }));
      }
      panel.appendChild(item);
      this.spineItems.push(item);
      this.spineByYear[year] = item;
    }

    if (peakValue) {
      panel.appendChild(svgText(peakYear + " peak · " + num(peakValue), {
        "class": "act-peak",
        x: padL + (peakYear - FROM_YEAR + 0.5) * cellW,
        y: barTop - 7,
        "text-anchor": "middle"
      }));
    }

    panel.appendChild(svgText("PARTIAL 2025–26", {
      "class": "act-direct act-direct--partial",
      x: padL + (2025 - FROM_YEAR + 1) * cellW,
      y: barTop - 5,
      "text-anchor": "middle"
    }));

    /* Hover and brush washes behind the bars. */
    this.hoverAnnual = svg("rect", { "class": "act-hover-annual", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    this.brushAnnual = svg("rect", { "class": "act-brush-annual", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    panel.appendChild(this.hoverAnnual);
    panel.appendChild(this.brushAnnual);

    svgNode.appendChild(panel);

    /* Year header: this is the shared axis. Every label is a year link and
       every column hit area maps to the same index as the bar above. */
    var header = svg("g", { "class": "act-year-header" });
    header.appendChild(svgText("MONTH", {
      "class": "act-panel-note act-gutter-note",
      x: padL - 8,
      y: l.yearLabelY,
      "text-anchor": "end"
    }));
    for (var hy = FROM_YEAR; hy <= LAST_YEAR; hy += 1) {
      var hi = hy - FROM_YEAR;
      var hx = padL + hi * cellW;
      var link = svg("a", {
        "class": "act-year-link",
        href: this.href("?year=" + hy),
        tabindex: "-1",
        "data-year": hy,
        "data-index": hi,
        "aria-label": hy + ": open this year in the archive."
      });
      link.appendChild(svg("rect", {
        "class": "act-year-hit",
        x: hx,
        y: barBase + 8,
        width: cellW,
        height: l.matrixRuleY - barBase - 4
      }));
      link.appendChild(svg("line", {
        "class": "act-tick",
        x1: hx + cellW / 2,
        y1: barBase + 2,
        x2: hx + cellW / 2,
        y2: barBase + 5
      }));
      var label = svgText(String(hy), {
        "class": "act-year",
        x: hx + cellW / 2,
        y: l.yearLabelY,
        "text-anchor": "middle"
      });
      link.appendChild(label);
      header.appendChild(link);
      this.yearLinks.push(link);
      this.yearLabels[hy] = label;
    }
    header.appendChild(svg("line", {
      "class": "act-rule",
      x1: padL,
      y1: l.matrixRuleY + 0.5,
      x2: l.width - 2,
      y2: l.matrixRuleY + 0.5
    }));
    svgNode.appendChild(header);

    /* Matrix cells. */
    var matrix = svg("g", { "class": "act-matrix-panel" });
    this.hoverRect = svg("rect", { "class": "act-hover", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    this.hoverRule = svg("line", { "class": "act-hover-rule", x1: 0, y1: 0, x2: 0, y2: 0, visibility: "hidden" });
    this.brushRect = svg("rect", { "class": "act-brush", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    this.brushRule = svg("line", { "class": "act-brush-rule", x1: 0, y1: 0, x2: 0, y2: 0, visibility: "hidden" });
    matrix.appendChild(this.hoverRect);
    matrix.appendChild(this.hoverRule);
    matrix.appendChild(this.brushRect);
    matrix.appendChild(this.brushRule);

    for (var my = FROM_YEAR; my <= LAST_YEAR; my += 1) {
      for (var mm = 0; mm < 12; mm += 1) {
        this.appendCell(matrix, l, my, mm, my - FROM_YEAR, mm);
      }
    }

    for (var m = 0; m < 12; m += 1) {
      matrix.appendChild(svgText(MONTHS_UP[m], {
        "class": "act-month",
        x: padL - 8,
        y: l.matrixTop + m * l.cellH + l.cellH / 2 + 4,
        "text-anchor": "end"
      }));
    }

    /* Direct labels on the coverage columns. */
    [2010, 2018, 2022].forEach(function (gapYear) {
      var gx = padL + (gapYear - FROM_YEAR + 0.5) * cellW;
      matrix.appendChild(svg("rect", {
        "class": "act-gap-key",
        x: gx - 18,
        y: l.bottomLabelY - 8,
        width: 8,
        height: 8
      }));
      matrix.appendChild(svgText("gap", {
        "class": "act-direct",
        x: gx - 6,
        y: l.bottomLabelY,
        "text-anchor": "start"
      }));
    });
    matrix.appendChild(svg("line", {
      "class": "act-partial-rule",
      x1: padL + 15 * cellW,
      y1: l.matrixBottom + 4.5,
      x2: l.width - 2,
      y2: l.matrixBottom + 4.5
    }));
    matrix.appendChild(svgText("partial 2025–26", {
      "class": "act-direct act-direct--partial",
      x: l.width - 2,
      y: l.bottomLabelY,
      "text-anchor": "end"
    }));

    /* Numbered annotations, anchored to the column or cell they explain. */
    this.badge(matrix, padL + 0.5 * cellW, l.markerY, 2, "2010: continuous logging begins");
    this.badge(matrix, padL + 8.5 * cellW, l.markerY, 5, "2010, 2018, 2022: three source gaps");
    this.badge(matrix, padL + 15.5 * cellW, l.markerY, 6, "2025–26: partial coverage");
    this.badge(matrix,
      padL + 6 * cellW - 8,
      l.matrixTop + 9 * l.cellH + l.cellH / 2,
      3, "Oct 2015: 112 messages in 113 observations");
    this.badge(matrix,
      padL + 15 * cellW - 8,
      l.matrixTop + 8 * l.cellH + l.cellH / 2,
      4, "18 Sep 2024: record day, 27 messages");

    svgNode.appendChild(matrix);
  };

  /* The 390 view: the matrix transposes, and the annual panel becomes a
     compact 17-bar strip in the same year order as the rows below. */
  Chart.prototype.renderTransposed = function (svgNode, l, metric, metricWord) {
    var padL = l.padL;
    var yMax = Math.max(1, Number(this.model.max[metric]) || 0);

    var panel = svg("g", { "class": "act-spine-panel act-spine-panel--strip" });
    panel.appendChild(svgText("ANNUAL · " + FROM_YEAR + "–" + LAST_YEAR, {
      "class": "act-panel-title",
      x: 1,
      y: l.stripTitleY
    }));
    panel.appendChild(svgText("17 BARS · SAME ORDER AS ROWS", {
      "class": "act-panel-note act-panel-note--strip",
      x: l.width - 2,
      y: l.stripTitleY,
      "text-anchor": "end"
    }));

    var pitch = (l.width - 2) / N_YEARS;
    var barW = Math.max(4, Math.min(12, pitch * 0.54));
    for (var year = FROM_YEAR; year <= LAST_YEAR; year += 1) {
      var index = year - FROM_YEAR;
      var stats = this.model.years[year];
      var count = Number(stats[metric]) || 0;
      var cx = (index + 0.5) * pitch;
      var barHeight = count ? Math.max(1, (count / yMax) * l.stripH) : 0;
      var item = svg("a", {
        "class": "act-spine-link",
        href: this.href("?year=" + year),
        tabindex: "-1",
        "data-year": year,
        "data-index": index,
        "aria-label": year + ": " + num(stats.messages) + " messages, " +
          num(stats.observations) + " observations. Open " + year + " in the archive."
      });
      item.appendChild(svg("rect", {
        "class": "act-spine-hit",
        x: index * pitch,
        y: l.stripTop - 4,
        width: pitch,
        height: l.stripH + 8
      }));
      item.appendChild(svg("rect", {
        "class": "act-spine-bar" + (year >= 2025 ? " act-spine-bar--partial" : ""),
        x: cx - barW / 2,
        y: l.stripBase - barHeight,
        width: barW,
        height: barHeight || 1,
        style: "--i:" + index
      }));
      panel.appendChild(item);
    }
    panel.appendChild(svg("line", {
      "class": "act-baseline",
      x1: 0,
      y1: l.stripBase + 0.5,
      x2: l.width - 2,
      y2: l.stripBase + 0.5
    }));

    svgNode.appendChild(panel);

    /* Month header. */
    var header = svg("g", { "class": "act-month-header" });
    for (var m = 0; m < 12; m += 1) {
      var monthLabel = svgText(MONTHS_UP[m], {
        "class": "act-month act-month--top",
        x: padL + m * l.cellW + l.cellW / 2,
        y: l.monthLabelY,
        "text-anchor": "middle"
      });
      if (l.cellW < 24) {
        monthLabel.setAttribute("textLength", String(Math.max(14, l.cellW - 3)));
        monthLabel.setAttribute("lengthAdjust", "spacingAndGlyphs");
      }
      header.appendChild(monthLabel);
    }
    header.appendChild(svg("line", {
      "class": "act-rule",
      x1: padL,
      y1: l.matrixRuleY + 0.5,
      x2: l.width - 2,
      y2: l.matrixRuleY + 0.5
    }));
    svgNode.appendChild(header);

    var matrix = svg("g", { "class": "act-matrix-panel" });
    this.hoverRect = svg("rect", { "class": "act-hover", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    this.hoverRule = svg("line", { "class": "act-hover-rule", x1: 0, y1: 0, x2: 0, y2: 0, visibility: "hidden" });
    this.brushRect = svg("rect", { "class": "act-brush", x: 0, y: 0, width: 0, height: 0, visibility: "hidden" });
    this.brushRule = svg("line", { "class": "act-brush-rule", x1: 0, y1: 0, x2: 0, y2: 0, visibility: "hidden" });
    matrix.appendChild(this.hoverRect);
    matrix.appendChild(this.hoverRule);
    matrix.appendChild(this.brushRect);
    matrix.appendChild(this.brushRule);

    for (var my = FROM_YEAR; my <= LAST_YEAR; my += 1) {
      for (var mm = 0; mm < 12; mm += 1) {
        this.appendCell(matrix, l, my, mm, mm, my - FROM_YEAR);
      }
    }

    /* Year gutter: every year, plus a direct coverage tag where it applies. */
    for (var ty = FROM_YEAR; ty <= LAST_YEAR; ty += 1) {
      var rowY = l.matrixTop + (ty - FROM_YEAR) * l.cellH;
      var link = svg("a", {
        "class": "act-year-link",
        href: this.href("?year=" + ty),
        tabindex: "-1",
        "data-year": ty,
        "data-index": ty - FROM_YEAR,
        "aria-label": ty + ": open this year in the archive."
      });
      link.appendChild(svg("rect", {
        "class": "act-year-hit",
        x: 0,
        y: rowY,
        width: padL - 2,
        height: l.cellH
      }));
      var label = svgText(String(ty), {
        "class": "act-year",
        x: padL - 8,
        y: rowY + l.cellH / 2 + 4,
        "text-anchor": "end"
      });
      link.appendChild(label);
      matrix.appendChild(link);
      this.yearLinks.push(link);
      this.yearLabels[ty] = label;

      if (ty === 2010 || ty === 2018 || ty === 2022) {
        matrix.appendChild(svgText("gap", {
          "class": "act-direct act-direct--row",
          x: l.width - 2,
          y: rowY + l.cellH / 2 + 4,
          "text-anchor": "end"
        }));
      } else if (ty >= 2025) {
        matrix.appendChild(svgText("partial", {
          "class": "act-direct act-direct--row",
          x: l.width - 2,
          y: rowY + l.cellH / 2 + 4,
          "text-anchor": "end"
        }));
      }
    }

    this.badge(matrix, 10, l.matrixTop + 0.5 * l.cellH, 2, "2010: continuous logging begins");
    this.badge(matrix, 10, l.matrixTop + 8.5 * l.cellH, 5, "2010, 2018, 2022: three source gaps");
    this.badge(matrix, 10, l.matrixTop + 15.5 * l.cellH, 6, "2025–26: partial coverage");
    this.badge(matrix,
      padL + 9 * l.cellW + l.cellW - 8,
      l.matrixTop + 5.5 * l.cellH,
      3, "Oct 2015: 112 messages in 113 observations");
    this.badge(matrix,
      padL + 8 * l.cellW + l.cellW - 8,
      l.matrixTop + 14.5 * l.cellH,
      4, "18 Sep 2024: record day, 27 messages");

    svgNode.appendChild(matrix);
  };

  Chart.prototype.appendCell = function (parent, l, year, month, col, row) {
    var key = ymKey(year, month);
    var rec = this.model.byMonth[key];
    var value = rec ? Number(rec[this.state.metric]) : 0;
    var observations = rec ? Number(rec.observations) : 0;
    var messages = rec ? Number(rec.messages) : 0;
    var coverage = coverageOf(key, rec);
    var era = eraAt(key, this.model.eras);

    var x = l.padL + col * l.cellW;
    var y = l.matrixTop + row * l.cellH;

    var cell = svg("a", {
      "class": "act-cell",
      href: this.href("?ym=" + key),
      tabindex: "-1",
      "data-key": key,
      "data-year": year,
      "data-month": month,
      "aria-label": MONTHS[month] + " " + year + ": " +
        num(messages) + " message" + (messages === 1 ? "" : "s") + ", " +
        num(observations) + " observation" + (observations === 1 ? "" : "s") + ". " +
        (era.name || "Unknown era") + " era. " + COVERAGE_TEXT[coverage] + ". Open this month in the archive."
    });
    cell.setAttribute("data-level", String(level(value)));
    if (!value) cell.setAttribute("data-empty", "true");
    if (coverage === "gap") cell.setAttribute("data-gap", "true");
    if (coverage === "partial") cell.setAttribute("data-partial", "true");

    cell.appendChild(svg("rect", {
      "class": "act-cell-hit",
      x: x,
      y: y,
      width: l.cellW,
      height: l.cellH
    }));
    cell.appendChild(svg("rect", {
      "class": "act-cell-face",
      x: x + 1,
      y: y + 1,
      width: Math.max(1, l.cellW - 2),
      height: Math.max(1, l.cellH - 2)
    }));

    parent.appendChild(cell);
    this.cells.push(cell);
    this.cellsByKey[key] = cell;
    this.slots[key] = { x: x, y: y, w: l.cellW, h: l.cellH, year: year, month: month };
  };

  Chart.prototype.badge = function (parent, x, y, number, label) {
    var group = svg("g", { "class": "act-badge", "aria-hidden": "true" });
    var title = svg("title");
    title.textContent = label;
    group.appendChild(title);
    group.appendChild(svg("circle", {
      "class": "act-badge-dot",
      cx: x,
      cy: y,
      r: this.layout && this.layout.transposed ? 7 : 8
    }));
    group.appendChild(svgText(String(number), {
      "class": "act-badge-n",
      x: x,
      y: y + 3.8,
      "text-anchor": "middle"
    }));
    parent.appendChild(group);
  };

  /* ------------------------------------------------------------- controls */

  Chart.prototype.syncControls = function () {
    var metric = this.state.metric;
    Array.prototype.forEach.call(this.els.metric.querySelectorAll("[data-metric]"), function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-metric") === metric ? "true" : "false");
    });
    this.els.legendLead.textContent = (metric === "messages" ? "Messages" : "Observations") + " per month";
  };

  Chart.prototype.setMetric = function (metric) {
    if (metric !== "messages" && metric !== "observations") return;
    if (metric === this.state.metric) return;
    this.state.metric = metric;
    this.syncUrl();
    this.render();
  };

  /* --------------------------------------------------------------- brushes */

  Chart.prototype.updateBrush = function () {
    if (!this.layout) return;
    var l = this.layout;
    var range = null;
    var selected = this.state.selected;

    if (selected) {
      var selectedYear = Number(selected.slice(0, 4));
      if (selectedYear >= FROM_YEAR && selectedYear <= LAST_YEAR) {
        range = { from: selectedYear, to: selectedYear };
      }
    } else if (this.state.brush) {
      var bFrom = Math.max(this.state.brush.from, FROM_YEAR);
      var bTo = Math.min(this.state.brush.to, LAST_YEAR);
      if (bTo >= bFrom) range = { from: bFrom, to: bTo };
    }

    if (!range) {
      this.brushRect.setAttribute("visibility", "hidden");
      this.brushRule.setAttribute("visibility", "hidden");
      if (this.brushAnnual) this.brushAnnual.setAttribute("visibility", "hidden");
    } else if (l.transposed) {
      var ry = l.matrixTop + (range.from - FROM_YEAR) * l.cellH;
      var rh = (range.to - range.from + 1) * l.cellH;
      this.brushRect.setAttribute("x", l.padL);
      this.brushRect.setAttribute("y", ry);
      this.brushRect.setAttribute("width", 12 * l.cellW);
      this.brushRect.setAttribute("height", rh);
      this.brushRect.setAttribute("visibility", "visible");
      this.brushRule.setAttribute("x1", 0);
      this.brushRule.setAttribute("x2", l.width - 1);
      this.brushRule.setAttribute("y1", ry);
      this.brushRule.setAttribute("y2", ry + rh);
      this.brushRule.setAttribute("visibility", "visible");
    } else {
      var rx = l.padL + (range.from - FROM_YEAR) * l.cellW;
      var rw = (range.to - range.from + 1) * l.cellW;
      this.brushRect.setAttribute("x", rx);
      this.brushRect.setAttribute("y", l.matrixTop);
      this.brushRect.setAttribute("width", rw);
      this.brushRect.setAttribute("height", l.matrixH);
      this.brushRect.setAttribute("visibility", "visible");
      this.brushRule.setAttribute("x1", rx);
      this.brushRule.setAttribute("x2", rx + rw);
      this.brushRule.setAttribute("y1", l.matrixBottom + 1);
      this.brushRule.setAttribute("y2", l.matrixBottom + 1);
      this.brushRule.setAttribute("visibility", "visible");
      if (this.brushAnnual) {
        this.brushAnnual.setAttribute("x", rx);
        this.brushAnnual.setAttribute("y", l.barTop);
        this.brushAnnual.setAttribute("width", rw);
        this.brushAnnual.setAttribute("height", l.barH);
        this.brushAnnual.setAttribute("visibility", "visible");
      }
    }

    this.cells.forEach(function (cell) {
      if (selected && cell.getAttribute("data-key") === selected) cell.classList.add("is-selected");
      else cell.classList.remove("is-selected");
    });
  };

  Chart.prototype.readout = function () {
    if (!this.layout) return;
    var metric = this.state.metric;
    var metricWord = metric === "messages" ? "messages" : "observations";
    var MetricWord = metric === "messages" ? "Messages" : "Observations";
    var text = "";
    var link = null;

    if (this.state.selected) {
      var slot = this.slots[this.state.selected];
      var rec = this.model.byMonth[this.state.selected] || { messages: 0, observations: 0 };
      if (slot) {
        text = MetricWord + " · " + MONTHS[slot.month] + " " + slot.year + " · " +
          num(rec.messages) + " message" + (rec.messages === 1 ? "" : "s") + " · " +
          num(rec.observations) + " observation" + (rec.observations === 1 ? "" : "s");
        link = { href: this.href("?ym=" + this.state.selected), label: "Open this month" };
      }
    } else if (this.state.brush) {
      var from = Math.max(this.state.brush.from, FROM_YEAR);
      var to = Math.min(this.state.brush.to, LAST_YEAR);
      if (to >= from) {
        var total = 0;
        for (var year = from; year <= to; year += 1) total += Number(this.model.years[year][metric]) || 0;
        text = MetricWord + " · " + (from === to ? String(from) : from + "–" + to) + " · " +
          num(total) + " " + metricWord +
          (from === to ? "" : " · " + (to - from + 1) + " years");
        link = from === to ? {
          href: this.href("?year=" + from),
          label: "Open this year"
        } : {
          href: this.href("?from=" + from + "-01-01&to=" + to + "-12-31"),
          label: "Open this range"
        };
      }
    }

    if (!text) {
      var counts = partition(this.model, metric);
      text = MetricWord + " · " + FROM_YEAR + "–" + LAST_YEAR + " · " +
        counts.total + " calendar months · " + counts.withData + " with " + metricWord + " · " +
        counts.zero + " zero-" + metricWord.replace(/s$/, "") + " · " +
        counts.covered + " gap/partial";
    }

    this.els.readout.textContent = text;
    if (link) {
      this.els.open.hidden = false;
      this.els.open.setAttribute("href", link.href);
      this.els.open.textContent = link.label + " →";
    } else {
      this.els.open.hidden = true;
      this.els.open.textContent = "";
      this.els.open.removeAttribute("href");
    }
  };

  /* --------------------------------------------------------------- tooltip */

  Chart.prototype.positionTip = function (rect) {
    var tip = this.tip;
    var canvasRect = this.canvas.getBoundingClientRect();
    var tipW = tip.offsetWidth;
    var tipH = tip.offsetHeight;
    var cx = rect.left - canvasRect.left + rect.width / 2;
    var cy = rect.top - canvasRect.top;
    var left = clamp(cx - tipW / 2, 2, Math.max(2, canvasRect.width - tipW - 2));
    var top = cy - tipH - 8;
    if (top < 0) top = cy + rect.height + 8;
    tip.style.left = Math.round(left) + "px";
    tip.style.top = Math.round(top) + "px";
  };

  Chart.prototype.showTip = function (cell) {
    var key = cell.getAttribute("data-key");
    if (!key) return;
    var year = Number(cell.getAttribute("data-year"));
    var month = Number(cell.getAttribute("data-month"));
    var rec = this.model.byMonth[key] || { messages: 0, observations: 0 };
    var era = eraAt(key, this.model.eras);
    var coverage = coverageOf(key, rec);

    var tip = this.tip;
    tip.textContent = "";
    tip.appendChild(node("div", "act__tip-month", MONTHS[month] + " " + year));
    tip.appendChild(node("div", "act__tip-count", num(rec.messages) + " messages"));
    tip.appendChild(node("div", "act__tip-count act__tip-count--dim", num(rec.observations) + " observations"));
    tip.appendChild(node("div", "act__tip-meta", (era.name || "Unknown era") + (era.label ? " · " + era.label : "")));
    tip.appendChild(node("div", "act__tip-meta", COVERAGE_TEXT[coverage]));
    tip.appendChild(node("div", "act__tip-hint", "Click to open this month"));

    tip.hidden = false;
    tip.style.visibility = "hidden";
    tip.style.left = "0px";
    tip.style.top = "0px";
    this.positionTip(cell.getBoundingClientRect());
    tip.style.visibility = "";

    this.setHover(year, month);
  };

  Chart.prototype.showSpineTip = function (item) {
    var year = Number(item.getAttribute("data-year"));
    if (!year) return;
    var rec = this.model.years[year] || { messages: 0, observations: 0 };
    var tip = this.tip;
    tip.textContent = "";
    tip.appendChild(node("div", "act__tip-month", String(year)));
    tip.appendChild(node("div", "act__tip-count", num(rec.messages) + " messages"));
    tip.appendChild(node("div", "act__tip-count act__tip-count--dim", num(rec.observations) + " observations"));
    tip.appendChild(node("div", "act__tip-meta", rec.messages ? "Open this year in the archive" : "No messages in the archive"));
    if (rec.messages) tip.appendChild(node("div", "act__tip-hint", "Click to open this year"));

    tip.hidden = false;
    tip.style.visibility = "hidden";
    tip.style.left = "0px";
    tip.style.top = "0px";
    this.positionTip(item.getBoundingClientRect());
    tip.style.visibility = "";
    this.setHover(year, null);
  };

  Chart.prototype.hideTip = function () {
    if (!this.tip) return;
    this.tip.hidden = true;
    this.setHover(null, null);
  };

  Chart.prototype.setHover = function (year, month) {
    if (!this.layout) return;
    var l = this.layout;
    if (year === null || year === undefined) {
      if (this.hoverRect) this.hoverRect.setAttribute("visibility", "hidden");
      if (this.hoverRule) this.hoverRule.setAttribute("visibility", "hidden");
      if (this.hoverAnnual) this.hoverAnnual.setAttribute("visibility", "hidden");
      if (this.hotSpine) {
        this.hotSpine.classList.remove("is-hot");
        this.hotSpine = null;
      }
      if (this.hotYearLabel) {
        this.hotYearLabel.classList.remove("is-hot");
        this.hotYearLabel = null;
      }
      return;
    }

    if (l.transposed) {
      var rowY = l.matrixTop + (year - FROM_YEAR) * l.cellH;
      this.hoverRect.setAttribute("x", l.padL);
      this.hoverRect.setAttribute("y", rowY);
      this.hoverRect.setAttribute("width", 12 * l.cellW);
      this.hoverRect.setAttribute("height", l.cellH);
      this.hoverRule.setAttribute("x1", 0);
      this.hoverRule.setAttribute("x2", l.width - 1);
      this.hoverRule.setAttribute("y1", rowY);
      this.hoverRule.setAttribute("y2", rowY + l.cellH);
      this.hoverRect.setAttribute("visibility", "visible");
      this.hoverRule.setAttribute("visibility", "visible");
      if (this.hoverAnnual) this.hoverAnnual.setAttribute("visibility", "hidden");
    } else {
      var colX = l.padL + (year - FROM_YEAR) * l.cellW;
      this.hoverRect.setAttribute("x", colX);
      this.hoverRect.setAttribute("y", l.matrixTop);
      this.hoverRect.setAttribute("width", l.cellW);
      this.hoverRect.setAttribute("height", l.matrixH);
      this.hoverRule.setAttribute("x1", colX);
      this.hoverRule.setAttribute("x2", colX + l.cellW);
      this.hoverRule.setAttribute("y1", l.matrixBottom + 1);
      this.hoverRule.setAttribute("y2", l.matrixBottom + 1);
      this.hoverRect.setAttribute("visibility", "visible");
      this.hoverRule.setAttribute("visibility", "visible");
      if (this.hoverAnnual) {
        this.hoverAnnual.setAttribute("x", colX);
        this.hoverAnnual.setAttribute("y", l.barTop);
        this.hoverAnnual.setAttribute("width", l.cellW);
        this.hoverAnnual.setAttribute("height", l.barH);
        this.hoverAnnual.setAttribute("visibility", "visible");
      }
    }

    if (this.hotSpine) this.hotSpine.classList.remove("is-hot");
    var item = this.spineByYear[year];
    if (item) {
      item.classList.add("is-hot");
      this.hotSpine = item;
    }

    if (this.hotYearLabel) this.hotYearLabel.classList.remove("is-hot");
    var yearLabel = this.yearLabels[year];
    if (yearLabel) {
      yearLabel.classList.add("is-hot");
      this.hotYearLabel = yearLabel;
    }
  };

  /* ------------------------------------------------------------------ table */

  Chart.prototype.buildTable = function () {
    var table = this.els.table;
    while (table.firstChild) table.removeChild(table.firstChild);

    var metric = this.state.metric;
    var caption = node("caption", "", "Archived " + metric + " by month, " + FROM_YEAR + " to " + LAST_YEAR +
      " — " + N_YEARS * 12 + " calendar months. Months outside the record are marked —; the source gaps and the 2025–26 partial band are noted in the chart. Observations include messages, silences, tests and station events.");
    table.appendChild(caption);

    var thead = node("thead");
    var headRow = node("tr");
    var corner = node("th", "", "Year");
    corner.setAttribute("scope", "col");
    headRow.appendChild(corner);
    MONTHS_SHORT.forEach(function (label) {
      var th = node("th", "", label);
      th.setAttribute("scope", "col");
      headRow.appendChild(th);
    });
    thead.appendChild(headRow);
    table.appendChild(thead);

    var tbody = node("tbody");
    for (var year = FROM_YEAR; year <= LAST_YEAR; year += 1) {
      var row = node("tr");
      var th = node("th", "", String(year));
      th.setAttribute("scope", "row");
      row.appendChild(th);
      for (var month = 0; month < 12; month += 1) {
        var rec = this.model.byMonth[ymKey(year, month)];
        var value = rec ? Number(rec[this.state.metric]) : 0;
        var td = node("td", "", value ? num(value) : "—");
        if (!value) td.setAttribute("data-empty", "true");
        row.appendChild(td);
      }
      tbody.appendChild(row);
    }
    table.appendChild(tbody);
  };

  /* ------------------------------------------------------------------- api */

  UVB.Chart = {
    mount: function (root, summary) {
      if (!root || !summary) return null;
      var chart = new Chart(root, summary);
      root.__chart = chart;
      return chart;
    }
  };
})(window.UVB = window.UVB || {});
