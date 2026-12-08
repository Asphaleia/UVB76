/* UVB.UrlState — the archive's whole state lives in the query string.
   Canonical order: q era type conf year from to layer has cw sort page id.
   Defaults are omitted.  Invalid values are dropped, never thrown. */
(function (UVB) {
  "use strict";

  var ORDER = ["q", "era", "type", "conf", "year", "from", "to", "layer", "has", "cw", "sort", "page", "id"];

  var ERAS = ["UZB-76", "MDZhB", "ZhUOZ", "ANVF", "NZhTI", "other", "unknown"];
  var TYPES = ["voice", "test", "command", "call-check", "phone-call"];
  var CONFS = ["confirmed", "reported", "unverified"];
  var LAYERS = ["priyom", "supplemental", "recent"];
  var HAS = ["translation", "cyrillic", "none"];
  var SORTS = ["newest", "oldest", "era"];

  var DEFAULTS = {
    q: "",
    era: "",
    type: "",
    conf: "",
    year: "",
    from: "",
    to: "",
    layer: "",
    has: [],
    cw: "",
    sort: "newest",
    page: 1,
    id: ""
  };

  function defaults() {
    return {
      q: "",
      era: "",
      type: "",
      conf: "",
      year: "",
      from: "",
      to: "",
      layer: "",
      has: [],
      cw: "",
      sort: "newest",
      page: 1,
      id: ""
    };
  }

  function pick(value, allowed) {
    return allowed.indexOf(value) === -1 ? "" : value;
  }

  function clean(value) {
    return String(value == null ? "" : value).replace(/\s+/g, " ").trim();
  }

  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    var parts = value.split("-");
    var month = Number(parts[1]);
    var day = Number(parts[2]);
    if (month < 1 || month > 12 || day < 1 || day > 31) return false;
    var probe = new Date(Date.UTC(Number(parts[0]), month - 1, day));
    return probe.getUTCFullYear() === Number(parts[0]) &&
      probe.getUTCMonth() === month - 1 &&
      probe.getUTCDate() === day;
  }

  function normalizeId(value) {
    var match = /^uvb-(\d{1,4})$/i.exec(clean(value));
    if (!match) return "";
    var digits = String(Number(match[1]));
    while (digits.length < 4) digits = "0" + digits;
    return "UVB-" + digits;
  }

  /** Parse a query string into a complete state object. */
  function parse(search) {
    var params = new URLSearchParams(String(search || "").replace(/^\?/, ""));
    var state = defaults();

    state.q = clean(params.get("q")).slice(0, 200);
    state.era = pick(params.get("era") || "", ERAS);
    state.type = pick(params.get("type") || "", TYPES);
    state.conf = pick(params.get("conf") || "", CONFS);
    state.layer = pick(params.get("layer") || "", LAYERS);
    state.cw = clean(params.get("cw")).slice(0, 80);

    var year = clean(params.get("year"));
    if (/^\d{4}$/.test(year)) {
      var y = Number(year);
      if (y >= 1997 && y <= 2026) state.year = year;
    }

    var from = clean(params.get("from"));
    var to = clean(params.get("to"));
    if (validDate(from)) state.from = from;
    if (validDate(to)) state.to = to;
    if (state.from && state.to && state.from > state.to) {
      var swap = state.from;
      state.from = state.to;
      state.to = swap;
    }

    var ym = clean(params.get("ym"));
    if (/^\d{4}-(0[1-9]|1[0-2])$/.test(ym)) {
      var ymYear = Number(ym.slice(0, 4));
      var ymMonth = Number(ym.slice(5, 7));
      var ymLast = new Date(Date.UTC(ymYear, ymMonth, 0)).getUTCDate();
      state.from = ym + "-01";
      state.to = ym + "-" + (ymLast < 10 ? "0" : "") + ymLast;
    }

    var has = clean(params.get("has"));
    if (has) {
      state.has = has.split(",").map(function (part) { return clean(part); }).filter(function (part, index, list) {
        return HAS.indexOf(part) !== -1 && list.indexOf(part) === index;
      });
    }

    state.sort = pick(params.get("sort") || "", SORTS) || "newest";

    var page = parseInt(params.get("page"), 10);
    state.page = isFinite(page) && page > 0 ? page : 1;

    state.id = normalizeId(params.get("id"));

    return state;
  }

  /** Serialize state to a canonical query string (no leading "?"). */
  function serialize(state) {
    var value = state || {};
    var pairs = [];

    ORDER.forEach(function (key) {
      if (key === "has") {
        var list = (value.has || []).filter(function (part) { return HAS.indexOf(part) !== -1; });
        if (list.length) pairs.push("has=" + list.map(encodeURIComponent).join(","));
        return;
      }
      if (key === "page") {
        var page = parseInt(value.page, 10);
        if (isFinite(page) && page > 1) pairs.push("page=" + page);
        return;
      }
      if (key === "sort") {
        if (value.sort && value.sort !== "newest" && SORTS.indexOf(value.sort) !== -1) {
          pairs.push("sort=" + encodeURIComponent(value.sort));
        }
        return;
      }
      var raw = value[key];
      if (raw === null || raw === undefined || raw === "") return;
      pairs.push(key + "=" + encodeURIComponent(String(raw)));
    });

    return pairs.join("&");
  }

  /** Absolute or relative href for a state, usable from file:// and Pages. */
  function href(state) {
    var query = serialize(state);
    var path = location.pathname;
    if (location.protocol === "file:" && !/\/[^/]*\.[a-z0-9]+$/i.test(path)) path += "index.html";
    return query ? path + "?" + query : path;
  }

  /** Write state to history.  Never throws on file:// or in old browsers. */
  function write(state, options) {
    var opts = options || {};
    var query = serialize(state);
    var hash = opts.hash != null ? opts.hash : (opts.keepHash ? location.hash : "");
    var url = location.pathname + (query ? "?" + query : "") + hash;
    try {
      if (opts.replace) history.replaceState(opts.historyState || null, "", url);
      else history.pushState(opts.historyState || null, "", url);
      return true;
    } catch (error) {
      /* file:// in some browsers refuses history writes; state stays in memory. */
      return false;
    }
  }

  /** #UVB-0001 and #uvb-1 both resolve to UVB-0001. */
  function readHash(hash) {
    var value = String(hash == null ? location.hash : hash).replace(/^#/, "");
    if (!value) return "";
    return normalizeId(value);
  }

  function isDefault(state) {
    return serialize(state) === "";
  }

  function same(a, b) {
    return serialize(a) === serialize(b);
  }

  UVB.UrlState = {
    DEFAULTS: DEFAULTS,
    ORDER: ORDER,
    ERAS: ERAS,
    TYPES: TYPES,
    CONFS: CONFS,
    LAYERS: LAYERS,
    HAS: HAS,
    SORTS: SORTS,
    defaults: defaults,
    parse: parse,
    serialize: serialize,
    href: href,
    write: write,
    readHash: readHash,
    isDefault: isDefault,
    same: same,
    normalizeId: normalizeId
  };
})(window.UVB = window.UVB || {});
