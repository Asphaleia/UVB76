/* UVB.Record — a result row and the full record dossier.
   Every value goes in through textContent; no string HTML, no escaping bugs. */
(function (UVB) {
  "use strict";

  var DOM = UVB.DOM;
  var Format = UVB.Format;

  var TYPE_LABELS = {
    "voice message": "Voice message",
    "test": "Test",
    "command": "Command",
    "call check": "Call check",
    "phone call": "Phone call"
  };

  var LAYER_LABELS = {
    priyom: "Priyom logs",
    supplemental: "Supplemental logs",
    recent: "Telegram and recent monitoring"
  };

  var ERA_RANGES = {
    "UZB-76": "to 7 Sep 2010",
    "MDZhB": "7 Sep 2010 – 28 Dec 2015",
    "ZhUOZ": "28 Dec 2015 – 1 Mar 2019",
    "ANVF": "1 Mar 2019 – 30 Dec 2020",
    "NZhTI": "30 Dec 2020 – present",
    "other": "mixed or unattributed",
    "unknown": "no callsign in the log"
  };

  var CONF_DEFINITION = {
    confirmed: "two or more independent monitors",
    reported: "one monitoring source",
    unverified: "a claim that could not be cross-checked"
  };

  function typeLabel(value) {
    return TYPE_LABELS[value] || String(value || "Message");
  }

  function layerLabel(value) {
    return LAYER_LABELS[value] || String(value || "Unknown layer");
  }

  function sourceLink(url, className) {
    var domain = Format.domain(url);
    var link = DOM.el("a", {
      className: className || "rec-source",
      href: url,
      target: "_blank",
      rel: "noopener noreferrer",
      title: url
    }, domain || url, DOM.el("span", { className: "sr-only", text: " (opens in a new tab)" }));
    return link;
  }

  function evidence(confidence) {
    var conf = Format.confidence(confidence);
    var node = DOM.el("span", { className: "ev " + conf.cls });
    node.appendChild(DOM.el("span", { className: "ev__mark", "aria-hidden": "true" }));
    node.appendChild(document.createTextNode(conf.label));
    return node;
  }

  function mergedFrom(notes) {
    var text = String(notes || "");
    var match = /MERGED SOURCE:\s*([^|]+)\|([^|]+)\|([^|]+)\|([^|]*)/i.exec(text);
    if (!match) return null;
    var confidence = (match[4] || "").replace(/confidence\s*=\s*/i, "").trim();
    return {
      layer: match[1].trim(),
      stamp: match[2].trim(),
      url: match[3].trim(),
      confidence: confidence
    };
  }

  /** One table row.  The date is a real link; the row is also Enter-openable. */
  function row(message, options) {
    var opts = options || {};
    var href = (opts.href || "?id=") + encodeURIComponent(message.id);
    var transcript = String(message.transcript || "");
    var cyrillic = UVB.Search.hasCyrillic(transcript);

    var tr = DOM.el("tr", {
      className: "ex-row",
      dataset: { id: message.id },
      tabindex: "0",
      role: "link",
      "aria-label": "Record " + message.id + ", " + Format.dateLong(message.date)
    });

    var dateCell = DOM.el("th", { className: "ex-cell ex-cell--date", scope: "row" });
    var dateLink = DOM.el("a", { className: "ex-row__link", href: href, dataset: { open: message.id } });
    var time = DOM.el("time", { datetime: message.date, text: message.date });
    dateLink.appendChild(time);
    dateCell.appendChild(dateLink);

    var timeCell = DOM.el("td", { className: "ex-cell ex-cell--time mono" },
      message.time ? message.time : DOM.el("span", { className: "ex-dim", text: "—" }));
    if (!message.time) timeCell.title = "Time not logged in the source";

    var eraCell = DOM.el("td", { className: "ex-cell ex-cell--era" },
      DOM.el("span", { className: "ex-era", text: message.group || "—" }));

    var textCell = DOM.el("td", { className: "ex-cell ex-cell--text" });
    if (transcript) {
      textCell.appendChild(DOM.el("span", {
        className: "ex-text",
        text: transcript,
        lang: cyrillic ? "ru" : null
      }));
      if (cyrillic) {
        textCell.appendChild(DOM.el("span", {
          className: "ex-translit",
          text: UVB.Search.translit(transcript)
        }));
      }
    } else {
      textCell.appendChild(DOM.el("span", {
        className: "ex-text ex-text--empty",
        text: "[no transcript in source]"
      }));
    }

    var typeCell = DOM.el("td", { className: "ex-cell ex-cell--type", text: typeLabel(message.type) });
    var confCell = DOM.el("td", { className: "ex-cell ex-cell--conf" });
    confCell.appendChild(evidence(message.confidence));

    var srcCell = DOM.el("td", { className: "ex-cell ex-cell--src" });
    if (message.source_url) srcCell.appendChild(sourceLink(message.source_url, "ex-source"));
    else srcCell.appendChild(DOM.el("span", { className: "ex-dim", text: "—" }));

    tr.appendChild(dateCell);
    tr.appendChild(timeCell);
    tr.appendChild(eraCell);
    tr.appendChild(textCell);
    tr.appendChild(typeCell);
    tr.appendChild(confCell);
    tr.appendChild(srcCell);
    return tr;
  }

  function metaRow(label, value) {
    var rowNode = DOM.el("div", { className: "rec-meta__row" });
    rowNode.appendChild(DOM.el("dt", { text: label }));
    var dd = DOM.el("dd");
    if (value && value.nodeType) dd.appendChild(value);
    else dd.textContent = value == null ? "" : String(value);
    rowNode.appendChild(dd);
    return rowNode;
  }

  function block(label, className) {
    var section = DOM.el("section", { className: "rec-block " + (className || "") });
    section.appendChild(DOM.el("h3", { className: "rec-label", text: label }));
    return section;
  }

  /** Full dossier, ready to drop into the dialog body. */
  function detail(message) {
    var wrap = DOM.el("div", { className: "rec-detail" });
    var transcript = String(message.transcript || "");
    var cyrillic = UVB.Search.hasCyrillic(transcript);

    var head = DOM.el("div", { className: "rec-detail__head" });
    head.appendChild(DOM.el("p", { className: "rec-detail__date", text: Format.dateLong(message.date) }));
    head.appendChild(DOM.el("p", { className: "rec-detail__time mono",
      text: message.time ? message.time + " UTC" : "time not logged" }));
    var tags = DOM.el("p", { className: "rec-detail__tags" });
    tags.appendChild(DOM.el("span", { className: "ex-era", text: message.group || "—" }));
    tags.appendChild(DOM.el("span", { className: "rec-detail__type", text: typeLabel(message.type) }));
    tags.appendChild(evidence(message.confidence));
    head.appendChild(tags);
    wrap.appendChild(head);

    var transcriptBlock = block("Transcript");
    if (transcript) {
      transcriptBlock.appendChild(DOM.el("p", {
        className: "rec-transcript",
        text: transcript,
        lang: cyrillic ? "ru" : null
      }));
      if (cyrillic) {
        transcriptBlock.appendChild(DOM.el("p", { className: "rec-translit-label", text: "Latin transliteration" }));
        transcriptBlock.appendChild(DOM.el("p", { className: "rec-translit", text: UVB.Search.translit(transcript) }));
      }
    } else {
      transcriptBlock.appendChild(DOM.el("p", {
        className: "rec-transcript rec-transcript--empty",
        text: "No transcript was captured in the source. The transmission is recorded with its date, time and source only."
      }));
    }
    wrap.appendChild(transcriptBlock);

    if (message.translation) {
      var translationBlock = block("Translation");
      translationBlock.appendChild(DOM.el("p", { className: "rec-translation", text: message.translation }));
      wrap.appendChild(translationBlock);
    }

    var recordBlock = block("Record");
    var dl = DOM.el("dl", { className: "rec-meta" });
    dl.appendChild(metaRow("Record", message.id));
    dl.appendChild(metaRow("Date", message.date));
    dl.appendChild(metaRow("Time UTC", message.time || "not logged"));
    dl.appendChild(metaRow("Callsign", message.callsign || "—"));
    dl.appendChild(metaRow("Era", (message.group || "—") + " (" + (ERA_RANGES[message.group] || "unattributed") + ")"));
    dl.appendChild(metaRow("Frequency", "4625 kHz · USB"));
    dl.appendChild(metaRow("Type", typeLabel(message.type)));
    dl.appendChild(metaRow("Certainty", Format.confidence(message.confidence).label + " — " +
      (CONF_DEFINITION[message.confidence] || "no definition")));
    dl.appendChild(metaRow("Source layer", layerLabel(message.layer)));
    recordBlock.appendChild(dl);
    wrap.appendChild(recordBlock);

    var provenance = block("Provenance");
    var provDl = DOM.el("dl", { className: "rec-meta rec-meta--provenance" });
    var sourceValue = message.source_url ? sourceLink(message.source_url, "rec-source") :
      DOM.el("span", { className: "ex-dim", text: "No source URL in the record" });
    provDl.appendChild(metaRow("Primary source", sourceValue));

    var merged = mergedFrom(message.notes);
    if (merged) {
      var mergedNode = DOM.el("span", { className: "rec-merged" });
      mergedNode.appendChild(DOM.el("span", { className: "rec-merged__layer", text: merged.layer }));
      if (merged.stamp) mergedNode.appendChild(document.createTextNode(" · " + merged.stamp));
      if (merged.url) {
        mergedNode.appendChild(document.createTextNode(" · "));
        mergedNode.appendChild(sourceLink(merged.url, "rec-source"));
      }
      if (merged.confidence) {
        mergedNode.appendChild(document.createTextNode(" · confidence " + merged.confidence));
      }
      provDl.appendChild(metaRow("Merged from", mergedNode));
    }
    provenance.appendChild(provDl);

    if (message.notes) {
      var notes = String(message.notes).split(/\s*\|\s*/).filter(function (part) { return part.trim(); });
      var notesWrap = DOM.el("div", { className: "rec-notes" });
      notesWrap.appendChild(DOM.el("h4", { className: "rec-notes__label", text: "Notes from the source" }));
      notes.forEach(function (part) {
        var mergedNote = /^MERGED SOURCE:/i.test(part);
        notesWrap.appendChild(DOM.el("p", {
          className: "rec-note" + (mergedNote ? " rec-note--merged" : ""),
          text: part.trim()
        }));
      });
      provenance.appendChild(notesWrap);
    }
    wrap.appendChild(provenance);

    var fragment = document.createDocumentFragment();
    fragment.appendChild(wrap);
    return fragment;
  }

  function siteBase() {
    var canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      var href = canonical.getAttribute("href") || "";
      var index = href.indexOf("/archive/");
      if (index !== -1) return href.slice(0, index + 1);
    }
    return "https://asphaleia.github.io/UVB76/";
  }

  function accessDate() {
    var meta = (UVB.data && UVB.data.meta) || {};
    return meta.updated ? Format.dateLong(meta.updated) : "7 December 2026";
  }

  function citation(message) {
    var stamp = message.date + (message.time ? " " + message.time : "") + " UTC";
    return "UVB-76 Archive, message " + message.id + ", " + stamp + ". " +
      siteBase() + "archive/?id=" + message.id + " (accessed " + accessDate() + ").";
  }

  function permalink(message) {
    return siteBase() + "archive/?id=" + message.id;
  }

  UVB.Record = {
    row: row,
    detail: detail,
    sourceLink: sourceLink,
    evidence: evidence,
    citation: citation,
    permalink: permalink,
    typeLabel: typeLabel,
    layerLabel: layerLabel
  };
})(window.UVB = window.UVB || {});
