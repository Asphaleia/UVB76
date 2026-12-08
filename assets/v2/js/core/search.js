/* UVB.Search — one engine over every archived message.
   Folding: NFKD, diacritics stripped, lowercase, Cyrillic transliterated,
   everything that is not [a-z0-9'] collapsed to a space.  The same fold is
   used for the query, the haystack and code-word comparison.

   Grammar (one box, no hidden modes):
     word            all terms must match, in any order
     "exact phrase"  adjacent phrase after folding
     2024-12-11      exact day
     2024-12         month prefix
     2024            year
     era:MDZhB  type:test  conf:confirmed  layer:priyom  callsign:NZhTI
     cw:BROMAL  date:2024-12  year:2024
   Unknown prefixes are treated as plain text.  No OR, no wildcards, no
   exclusions — the filters express those exactly. */
(function (UVB) {
  "use strict";

  var CYR = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "j", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya"
  };

  var CYR_UPPER = {};
  Object.keys(CYR).forEach(function (key) {
    CYR_UPPER[key.toUpperCase()] = CYR[key].toUpperCase();
  });
  CYR_UPPER["Ё"] = "E";

  var CYRILLIC_RE = /[\u0400-\u04FF]/;

  var TYPE_KEYS = {
    voice: "voicemessage",
    voicemessage: "voicemessage",
    test: "test",
    command: "command",
    callcheck: "callcheck",
    phonecall: "phonecall"
  };

  var LAYER_KEYS = {
    priyom: "priyom",
    supplemental: "supplemental",
    recent: "recent",
    telegram: "recent",
    tme: "recent"
  };

  var ERA_ORDER = ["UZB-76", "MDZhB", "ZhUOZ", "ANVF", "NZhTI", "other", "unknown"];

  var FIELD_ALIASES = {
    call: "callsign",
    callsign: "callsign",
    era: "era",
    group: "era",
    type: "type",
    conf: "conf",
    confidence: "conf",
    evidence: "conf",
    layer: "layer",
    source: "layer",
    src: "layer",
    cw: "cw",
    word: "cw",
    date: "date",
    day: "date",
    year: "year"
  };

  function fold(value) {
    var text = String(value == null ? "" : value);
    if (text.normalize) text = text.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    text = text.toLowerCase();
    var out = "";
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (CYR[ch] !== undefined) out += CYR[ch];
      else if (/[a-z0-9\s']/.test(ch)) out += ch;
      else out += " ";
    }
    return out.replace(/\s+/g, " ").trim();
  }

  /** Latin reading of a Cyrillic string, for the dim line under a transcript. */
  function translit(value) {
    var text = String(value == null ? "" : value);
    var out = "";
    for (var i = 0; i < text.length; i += 1) {
      var ch = text.charAt(i);
      if (CYR_UPPER[ch] !== undefined) out += CYR_UPPER[ch];
      else if (CYR[ch] !== undefined) out += CYR[ch];
      else out += ch;
    }
    return out;
  }

  function compact(value) {
    return fold(value).replace(/\s+/g, "");
  }

  function typeKey(value) {
    var key = fold(value).replace(/[\s-]+/g, "");
    return TYPE_KEYS[key] || "";
  }

  function layerKey(value) {
    return LAYER_KEYS[fold(value).replace(/\s+/g, "")] || "";
  }

  function hasCyrillic(value) {
    return CYRILLIC_RE.test(String(value || ""));
  }

  /** Split a query into {field, value, phrase} tokens, honouring quotes. */
  function tokenize(raw) {
    var query = String(raw == null ? "" : raw)
      .replace(/[\u201C\u201D\u2033]/g, "\"")
      .replace(/[\u2018\u2019]/g, "'");
    var tokens = [];
    var i = 0;
    var length = query.length;

    while (i < length) {
      while (i < length && /\s/.test(query.charAt(i))) i += 1;
      if (i >= length) break;

      var field = "";
      var rest = query.slice(i);
      var prefix = /^([a-z][a-z-]*):/i.exec(rest);
      if (prefix && query.charAt(i) !== "\"") {
        var canonical = FIELD_ALIASES[prefix[1].toLowerCase()];
        if (canonical) {
          field = canonical;
          i += prefix[0].length;
        }
      }

      var value = "";
      var phrase = false;
      if (query.charAt(i) === "\"") {
        phrase = true;
        i += 1;
        var start = i;
        while (i < length && query.charAt(i) !== "\"") i += 1;
        value = query.slice(start, i);
        if (query.charAt(i) === "\"") i += 1;
      } else {
        var begin = i;
        while (i < length && !/\s/.test(query.charAt(i))) i += 1;
        value = query.slice(begin, i);
      }

      if (!field && !phrase && value.indexOf(":") !== -1) {
        // An unknown "foo:bar" prefix is a text term, colon included.
        value = value;
      }
      value = value.trim();
      if (value) tokens.push({ field: field, value: value, phrase: phrase || value.indexOf(" ") !== -1 });
    }

    return tokens;
  }

  function dateKind(value) {
    var year = Number(value.slice(0, 4));
    if (!isFinite(year) || year < 1900 || year > 2100) return "";
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return "day";
    if (/^\d{4}-\d{2}$/.test(value)) return "month";
    if (/^\d{4}$/.test(value)) return "year";
    return "";
  }

  function eraIndex(group) {
    var index = ERA_ORDER.indexOf(group);
    return index === -1 ? ERA_ORDER.length : index;
  }

  function create(messages) {
    var list = (messages || []).slice();
    var entries = list.map(function (message) {
      var transcript = String(message.transcript || "");
      var hay = fold([
        message.id,
        message.date,
        message.time,
        message.callsign,
        message.group,
        transcript,
        message.translation,
        message.notes
      ].join(" "));
      return {
        m: message,
        date: String(message.date || ""),
        time: String(message.time || ""),
        group: String(message.group || ""),
        type: typeKey(message.type),
        conf: String(message.confidence || ""),
        layer: String(message.layer || ""),
        translated: Boolean(message.translation),
        cyrillic: hasCyrillic(transcript),
        noTranscript: !transcript,
        hay: hay,
        callHay: fold(String(message.callsign || "") + " " + String(message.group || "")),
        tokens: fold(transcript).split(" ").filter(Boolean)
      };
    });

    var byId = {};
    entries.forEach(function (entry) { byId[entry.m.id] = entry; });

    function matchesFacets(entry, state, except) {
      if (except !== "era" && state.era && entry.group !== state.era) return false;
      if (except !== "type" && state.type && entry.type !== typeKey(state.type)) return false;
      if (except !== "conf" && state.conf && entry.conf !== state.conf) return false;
      if (except !== "layer" && state.layer && entry.layer !== state.layer) return false;
      if (except !== "year" && state.year && entry.date.slice(0, 4) !== state.year) return false;
      if (state.from && entry.date < state.from) return false;
      if (state.to && entry.date > state.to) return false;
      if (state.cw) {
        var word = fold(state.cw);
        if (word.indexOf(" ") !== -1) {
          if (entry.hay.indexOf(word) === -1) return false;
        } else if (entry.tokens.indexOf(word) === -1) {
          return false;
        }
      }
      if (state.has && state.has.length) {
        for (var i = 0; i < state.has.length; i += 1) {
          var flag = state.has[i];
          if (flag === "translation" && !entry.translated) return false;
          if (flag === "cyrillic" && !entry.cyrillic) return false;
          if (flag === "none" && !entry.noTranscript) return false;
        }
      }
      return true;
    }

    function matchesTerm(entry, term) {
      var value = term.value;

      if (term.field === "callsign") {
        return fold(value) === "" || entry.callHay.indexOf(fold(value)) !== -1;
      }

      if (term.field === "era") {
        var wanted = compact(value);
        if (!wanted) return true;
        return compact(entry.group) === wanted;
      }

      if (term.field === "type") {
        var key = typeKey(value);
        return key ? entry.type === key : entry.hay.indexOf(fold(value)) !== -1;
      }

      if (term.field === "conf") {
        var conf = fold(value);
        return conf ? entry.conf === conf : true;
      }

      if (term.field === "layer") {
        var layer = layerKey(value);
        return layer ? entry.layer === layer : entry.hay.indexOf(fold(value)) !== -1;
      }

      if (term.field === "cw") {
        var word = fold(value);
        if (!word) return true;
        if (word.indexOf(" ") !== -1) return entry.hay.indexOf(word) !== -1;
        return entry.tokens.indexOf(word) !== -1;
      }

      if (term.field === "date" || term.field === "year") {
        var kind = term.field === "year" ? "year" : dateKind(value);
        if (!kind) return entry.hay.indexOf(fold(value)) !== -1;
        if (kind === "day") return entry.date === value;
        if (kind === "month") return entry.date.slice(0, 7) === value;
        return entry.date.slice(0, 4) === value;
      }

      var folded = fold(value);
      if (!folded) return true;
      if (term.phrase) return entry.hay.indexOf(folded) !== -1;

      var kindBare = dateKind(value);
      if (kindBare === "day") return entry.date === value;
      if (kindBare === "month") return entry.date.slice(0, 7) === value;
      if (kindBare === "year") return entry.date.slice(0, 4) === value;

      return entry.hay.indexOf(folded) !== -1;
    }

    function matchesTerms(entry, terms) {
      for (var i = 0; i < terms.length; i += 1) {
        if (!matchesTerm(entry, terms[i])) return false;
      }
      return true;
    }

    function compare(a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      if (a.time !== b.time) return (a.time || "") < (b.time || "") ? -1 : 1;
      if (a.m.id !== b.m.id) return a.m.id < b.m.id ? -1 : 1;
      return 0;
    }

    function sortRows(rows, sort) {
      if (sort === "oldest") return rows.sort(compare);
      if (sort === "era") {
        return rows.sort(function (a, b) {
          var ea = eraIndex(a.group);
          var eb = eraIndex(b.group);
          if (ea !== eb) return ea - eb;
          return compare(b, a);
        });
      }
      return rows.sort(function (a, b) { return compare(b, a); });
    }

    function countFacet(entriesList, state, terms, dimension, keyOf) {
      var counts = {};
      for (var i = 0; i < entriesList.length; i += 1) {
        var entry = entriesList[i];
        if (!matchesFacets(entry, state, dimension)) continue;
        if (!matchesTerms(entry, terms)) continue;
        var key = keyOf(entry);
        if (key === "") continue;
        counts[key] = (counts[key] || 0) + 1;
      }
      return counts;
    }

    function query(state) {
      var current = state || {};
      var terms = tokenize(current.q || "");
      var rows = [];

      for (var i = 0; i < entries.length; i += 1) {
        var entry = entries[i];
        if (!matchesFacets(entry, current, null)) continue;
        if (!matchesTerms(entry, terms)) continue;
        rows.push(entry);
      }

      var eraCounts = countFacet(entries, current, terms, "era", function (e) { return e.group; });
      var typeCounts = countFacet(entries, current, terms, "type", function (e) { return e.type; });
      var confCounts = countFacet(entries, current, terms, "conf", function (e) { return e.conf; });
      var yearCounts = countFacet(entries, current, terms, "year", function (e) { return e.date.slice(0, 4); });
      var layerCounts = countFacet(entries, current, terms, "layer", function (e) { return e.layer; });

      function total(counts) {
        return Object.keys(counts).reduce(function (sum, key) { return sum + counts[key]; }, 0);
      }

      var matched = sortRows(rows, current.sort);
      var firstDate = "";
      var lastDate = "";
      for (var d = 0; d < matched.length; d += 1) {
        var date = matched[d].date;
        if (!firstDate || date < firstDate) firstDate = date;
        if (!lastDate || date > lastDate) lastDate = date;
      }

      return {
        rows: matched.map(function (item) { return item.m; }),
        total: matched.length,
        first: firstDate,
        last: lastDate,
        facets: {
          era: eraCounts,
          type: typeCounts,
          conf: confCounts,
          year: yearCounts,
          layer: layerCounts,
          eraAll: total(eraCounts),
          typeAll: total(typeCounts),
          confAll: total(confCounts),
          yearAll: total(yearCounts),
          layerAll: total(layerCounts)
        }
      };
    }

    function find(id) {
      var entry = byId[UVB.UrlState ? UVB.UrlState.normalizeId(id) : id];
      return entry ? entry.m : null;
    }

    return {
      query: query,
      find: find,
      fold: fold,
      translit: translit,
      typeKey: typeKey,
      layerKey: layerKey,
      hasCyrillic: hasCyrillic,
      dateKind: dateKind,
      size: entries.length
    };
  }

  UVB.Search = {
    create: create,
    fold: fold,
    translit: translit,
    tokenize: tokenize,
    dateKind: dateKind,
    hasCyrillic: hasCyrillic
  };
})(window.UVB = window.UVB || {});
