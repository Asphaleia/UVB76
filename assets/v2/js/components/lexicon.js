/* UVB.Lexicon — the 2,181-word code-word index.
   Classic script. Folds Latin and Cyrillic, renders 100 rows per page,
   and opens a record-linked drawer for each word. */
(function (UVB) {
  "use strict";

  var DOM = UVB.DOM;
  var Format = UVB.Format;
  var PAGE_SIZE = 100;

  var CYR_GOST = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "j", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya"
  };

  var CYR_SIMPLE = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "i", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "h", "ц": "c", "ч": "ch", "ш": "sh", "щ": "sh",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "u", "я": "a"
  };

  var CYR_COMMON = {
    "а": "a", "б": "b", "в": "v", "г": "g", "д": "d", "е": "e", "ё": "e",
    "ж": "zh", "з": "z", "и": "i", "й": "y", "к": "k", "л": "l", "м": "m",
    "н": "n", "о": "o", "п": "p", "р": "r", "с": "s", "т": "t", "у": "u",
    "ф": "f", "х": "kh", "ц": "ts", "ч": "ch", "ш": "sh", "щ": "shch",
    "ъ": "", "ы": "y", "ь": "", "э": "e", "ю": "yu", "я": "ya"
  };

  function deaccent(value) {
    var text = String(value === null || value === undefined ? "" : value);
    /* Only normalise case and the two Cyrillic letters with variant forms.
       NFD would decompose й into и plus a combining mark and lose the
       distinction the transliteration tables rely on. */
    return text.toLowerCase().replace(/ё/g, "е");
  }

  function translit(value, map) {
    var text = deaccent(value);
    var out = "";
    for (var i = 0; i < text.length; i += 1) {
      var character = text.charAt(i);
      out += Object.prototype.hasOwnProperty.call(map, character) ? map[character] : character;
    }
    return out;
  }

  function normalizeLatin(value) {
    return value
      .replace(/shch/g, "sh")
      .replace(/kh/g, "h")
      .replace(/ts/g, "c")
      .replace(/ye/g, "e")
      .replace(/yo/g, "e")
      .replace(/yu/g, "u")
      .replace(/ya/g, "a")
      .replace(/j/g, "i");
  }

  function foldKeys(value) {
    var text = deaccent(value);
    var found = Object.create(null);

    function add(candidate) {
      var key = String(candidate === null || candidate === undefined ? "" : candidate)
        .replace(/\s+/g, " ")
        .trim();
      if (key) found[key] = true;
    }

    add(text);
    add(translit(text, CYR_GOST));
    add(normalizeLatin(translit(text, CYR_SIMPLE)));
    add(translit(text, CYR_COMMON));
    return Object.keys(found);
  }

  function slug(value) {
    var text = deaccent(value)
      .replace(/[^a-z0-9\u0400-\u04ff]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return text || "word";
  }

  function scriptLabel(script) {
    var key = String(script || "").toLowerCase();
    if (key === "latin") return "Latin";
    if (key === "cyrillic") return "Cyrillic";
    if (key === "mixed") return "Mixed";
    return "—";
  }

  function hasCyrillic(value) {
    return /[\u0400-\u04ff]/.test(String(value || ""));
  }

  function sortEntries(list, mode) {
    var copy = list.slice();
    if (mode === "az") {
      copy.sort(function (a, b) {
        if (a.lower < b.lower) return -1;
        if (a.lower > b.lower) return 1;
        return 0;
      });
      return copy;
    }
    if (mode === "recent") {
      copy.sort(function (a, b) {
        if (a.last !== b.last) return a.last < b.last ? 1 : -1;
        if (a.count !== b.count) return b.count - a.count;
        return a.lower < b.lower ? -1 : 1;
      });
      return copy;
    }
    copy.sort(function (a, b) {
      if (a.count !== b.count) return b.count - a.count;
      return a.lower < b.lower ? -1 : 1;
    });
    return copy;
  }

  function parseQuery(value) {
    var text = String(value || "");
    var tokens = [];
    var pattern = /"([^"]*)"|(\S+)/g;
    var match = pattern.exec(text);

    while (match) {
      var raw = match[1] !== undefined ? match[1] : match[2];
      var phrase = match[1] !== undefined;
      raw = raw.replace(/^cw:/i, "").replace(/^[,;:.]+|[,;:.]+$/g, "");
      if (raw) {
        var keys = foldKeys(raw);
        if (keys.length) tokens.push({ phrase: phrase, keys: keys });
      }
      match = pattern.exec(text);
    }

    return tokens;
  }

  function entryMatches(entry, tokens) {
    if (!tokens.length) return true;
    return tokens.every(function (token) {
      if (token.phrase) {
        return token.keys.some(function (key) {
          return entry.phraseKeys.some(function (candidate) {
            return candidate.indexOf(key) !== -1;
          }) || entry.exampleKeys.some(function (candidate) {
            return candidate.indexOf(key) !== -1;
          });
        });
      }
      return token.keys.some(function (key) {
        return entry.keys.some(function (candidate) {
          return candidate.indexOf(key) !== -1;
        });
      });
    });
  }

  function decodeHash(hash) {
    var value = String(hash || "").replace(/^#/, "");
    if (!value) return "";
    try {
      return decodeURIComponent(value);
    } catch (error) {
      return value;
    }
  }

  function Lexicon(root) {
    this.root = root;
    this.input = root.querySelector("[data-lexicon-input]");
    this.sortSelect = root.querySelector("[data-lexicon-sort]");
    this.index = root.querySelector("[data-lexicon-index]");
    this.count = root.querySelector("[data-lexicon-count]");
    this.range = root.querySelector("[data-lexicon-range]");
    this.rows = root.querySelector("[data-lexicon-rows]");
    this.pager = root.querySelector("[data-lexicon-pager]");
    this.empty = root.querySelector("[data-lexicon-empty]");
    this.fallback = root.querySelector("[data-lexicon-fallback]");
    this.drawer = document.querySelector("[data-lexicon-drawer]");
    this.panel = this.drawer ? this.drawer.querySelector("[data-lexicon-panel]") : null;
    this.drawerBody = this.drawer ? this.drawer.querySelector("[data-lexicon-drawer-body]") : null;
    this.drawerKicker = this.drawer ? this.drawer.querySelector("[data-lexicon-drawer-kicker]") : null;
    this.inertNodes = [
      root,
      document.querySelector(".rx"),
      document.querySelector(".masthead"),
      document.querySelector(".footer")
    ].filter(function (node) { return !!node; });

    this.entries = [];
    this.byWord = Object.create(null);
    this.bySlug = Object.create(null);
    this.letterCounts = Object.create(null);
    this.state = { q: "", sort: "used", page: 1, letter: "", word: "" };
    this.messages = UVB.data && UVB.data.messages ? UVB.data.messages : null;
    this.messageIndex = null;
    this.messagePromise = null;
    this.drawerEntry = null;
    this.isOpen = false;
    this.lastFocus = null;
    this.searchTimer = null;
    this.closeTimer = null;

    this.readData();
    if (this.messages) this.buildMessageIndex();
    this.bind();
    this.state = this.stateFromUrl();
    this.syncControls();
    this.buildIndex();
    this.render();

    if (this.state.word) {
      var entry = this.byWord[this.state.word.toLowerCase()];
      if (entry) {
        this.openWord(entry, { write: false });
        this.writeUrl(false);
      }
    }
  }

  Lexicon.prototype.readData = function () {
    var raw = (UVB.data && UVB.data.codeWords) || [];
    var self = this;
    var usedSlugs = Object.create(null);

    this.entries = raw.map(function (row, index) {
      var word = String(row.word || "").trim();
      var variants = (row.variants || []).filter(function (value) {
        return value !== null && value !== undefined && String(value).trim() !== "";
      }).map(function (value) {
        return String(value).trim();
      });
      if (variants.indexOf(word) === -1) variants.unshift(word);

      var keys = Object.create(null);
      [word].concat(variants).forEach(function (variant) {
        foldKeys(variant).forEach(function (key) { keys[key] = true; });
      });

      var baseSlug = slug(word);
      var unique = baseSlug;
      var suffix = 2;
      while (usedSlugs[unique]) {
        unique = baseSlug + "-" + suffix;
        suffix += 1;
      }
      usedSlugs[unique] = true;

      return {
        word: word,
        lower: word.toLowerCase(),
        script: row.script || "",
        scriptLabel: scriptLabel(row.script),
        count: Number(row.count) || 0,
        first: row.first || "",
        last: row.last || "",
        variants: variants,
        example: row.example || "",
        url: row.url || "",
        keys: Object.keys(keys),
        phraseKeys: foldKeys([word].concat(variants).join(" ")),
        exampleKeys: foldKeys(row.example || ""),
        initial: word.charAt(0).toUpperCase(),
        slug: unique,
        order: index
      };
    });

    this.entries.forEach(function (entry) {
      if (!self.byWord[entry.lower]) self.byWord[entry.lower] = entry;
      self.bySlug[entry.slug] = entry;
      self.letterCounts[entry.initial] = (self.letterCounts[entry.initial] || 0) + 1;
    });
  };

  Lexicon.prototype.stateFromUrl = function () {
    var params = new URLSearchParams(window.location.search);
    var sort = params.get("sort");
    if (["used", "az", "recent"].indexOf(sort) === -1) sort = "used";
    var page = parseInt(params.get("page"), 10);
    if (!isFinite(page) || page < 1) page = 1;

    var word = params.get("word") || "";
    var entry = word ? this.byWord[word.toLowerCase()] : null;

    if (!entry && window.location.hash) {
      var hashed = this.bySlug[decodeHash(window.location.hash).toLowerCase()];
      if (hashed) entry = hashed;
    }

    var letter = params.get("letter") || "";
    letter = letter.toUpperCase();
    if (letter && !/^[A-Z\u0410-\u042f\u0401]$/.test(letter)) letter = "";

    return {
      q: params.get("q") || "",
      sort: sort,
      page: page,
      letter: letter,
      word: entry ? entry.word : ""
    };
  };

  Lexicon.prototype.syncControls = function () {
    if (this.input) this.input.value = this.state.q;
    if (this.sortSelect) this.sortSelect.value = this.state.sort;
    this.syncLetters();
  };

  Lexicon.prototype.syncLetters = function () {
    if (!this.index) return;
    var selected = this.state.letter;
    DOM.$$("[data-letter]", this.index).forEach(function (button) {
      button.setAttribute("aria-pressed", button.getAttribute("data-letter") === selected ? "true" : "false");
    });
  };

  Lexicon.prototype.buildIndex = function () {
    if (!this.index) return;
    var self = this;
    DOM.$$("[data-letter]", this.index).forEach(function (button) {
      var letter = button.getAttribute("data-letter");
      var count = self.letterCounts[letter] || 0;
      if (count) {
        button.disabled = false;
        button.setAttribute("aria-label", letter + ", " + Format.num(count) + " words");
        button.title = Format.num(count) + " words";
      } else {
        button.disabled = true;
        button.setAttribute("aria-label", letter + ", no words");
        button.title = "No words begin with " + letter;
      }
    });
  };

  Lexicon.prototype.filtered = function () {
    var tokens = parseQuery(this.state.q);
    var letter = this.state.letter;
    var list = this.entries.filter(function (entry) {
      if (letter && entry.initial !== letter) return false;
      return entryMatches(entry, tokens);
    });
    return sortEntries(list, this.state.sort);
  };

  Lexicon.prototype.countLine = function () {
    var single = this.entries.filter(function (entry) { return entry.count === 1; }).length;
    return Format.num(this.entries.length) + " words · " + Format.num(single) + " appear in a single message";
  };

  Lexicon.prototype.render = function () {
    var list = this.filtered();
    var total = list.length;
    var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
    if (this.state.page > pages) this.state.page = pages;
    if (this.state.page < 1) this.state.page = 1;

    var start = (this.state.page - 1) * PAGE_SIZE;
    var visible = list.slice(start, start + PAGE_SIZE);

    if (this.count) this.count.textContent = this.countLine();
    this.renderRows(visible);
    this.renderRange(total, start);
    this.renderPager(total, pages);
    this.renderEmpty(total);
    this.applySelected();

    this.root.classList.add("is-ready");
    if (this.fallback) this.fallback.hidden = true;
  };

  Lexicon.prototype.renderRows = function (visible) {
    if (!this.rows) return;
    DOM.clear(this.rows);
    var fragment = DOM.frag();

    visible.forEach(function (entry) {
      var row = DOM.el("tr", { className: "lexicon-row", dataset: { word: entry.word } });
      row.id = entry.slug;

      var wordCell = DOM.el("th", { scope: "row" });
      var button = DOM.el("button", {
        type: "button",
        className: "lexicon-word",
        dataset: { word: entry.word }
      }, entry.word);
      if (hasCyrillic(entry.word)) button.setAttribute("lang", "ru");
      wordCell.appendChild(button);

      var others = entry.variants.filter(function (variant) { return variant !== entry.word; });
      if (others.length) {
        var variantText = others.slice(0, 2).join(" · ");
        if (others.length > 2) variantText += " +" + (others.length - 2);
        wordCell.appendChild(DOM.el("span", { className: "cell-sub lexicon-variants", title: "Variant spellings" }, variantText));
      }

      var scriptCell = DOM.el("td", { dataset: { col: "script" } },
        DOM.el("span", { className: "lexicon-script lexicon-script--" + String(entry.script || "unknown").toLowerCase() }, entry.scriptLabel));

      var usesCell = DOM.el("td", { className: "lexicon-num", dataset: { col: "uses" } }, Format.num(entry.count));
      var firstCell = DOM.el("td", { className: "lexicon-date", dataset: { col: "first" } }, Format.dateShort(entry.first));
      var lastCell = DOM.el("td", { className: "lexicon-date", dataset: { col: "last" } }, Format.dateShort(entry.last));
      var exampleCell = DOM.el("td", { className: "lexicon-example-cell", dataset: { col: "example" }, title: entry.example }, entry.example);

      row.appendChild(wordCell);
      row.appendChild(scriptCell);
      row.appendChild(usesCell);
      row.appendChild(firstCell);
      row.appendChild(lastCell);
      row.appendChild(exampleCell);
      fragment.appendChild(row);
    });

    this.rows.appendChild(fragment);
  };

  Lexicon.prototype.renderRange = function (total, start) {
    if (!this.range) return;
    if (!total) {
      this.range.textContent = "";
      return;
    }
    var end = Math.min(start + PAGE_SIZE, total);
    var prefix = "";
    if (this.state.letter) prefix += this.state.letter + " · ";
    if (this.state.q) prefix += "“" + this.state.q + "” · ";
    this.range.textContent = prefix + Format.num(start + 1) + "–" + Format.num(end) + " of " + Format.num(total);
  };

  Lexicon.prototype.renderPager = function (total, pages) {
    if (!this.pager) return;
    DOM.clear(this.pager);
    if (!total || pages <= 1) {
      this.pager.hidden = true;
      return;
    }
    this.pager.hidden = false;
    var self = this;

    var previous = DOM.el("button", {
      type: "button",
      className: "lexicon__pagebtn",
      dataset: { page: "prev" }
    }, "← Previous");
    previous.disabled = this.state.page <= 1;

    var info = DOM.el("p", { className: "lexicon__pageinfo" },
      "Page " + Format.num(this.state.page) + " of " + Format.num(pages));

    var next = DOM.el("button", {
      type: "button",
      className: "lexicon__pagebtn",
      dataset: { page: "next" }
    }, "Next →");
    next.disabled = this.state.page >= pages;

    previous.addEventListener("click", function () { self.goPage(-1); });
    next.addEventListener("click", function () { self.goPage(1); });

    this.pager.appendChild(previous);
    this.pager.appendChild(info);
    this.pager.appendChild(next);
  };

  Lexicon.prototype.renderEmpty = function (total) {
    if (!this.empty) return;
    DOM.clear(this.empty);
    if (total) {
      this.empty.hidden = true;
      return;
    }
    this.empty.hidden = false;
    var self = this;

    var message;
    if (this.state.q && this.state.letter) {
      message = "No word beginning with “" + this.state.letter + "” matches “" + this.state.q + "”.";
    } else if (this.state.q) {
      message = "No word matches “" + this.state.q + "”.";
    } else if (this.state.letter) {
      message = "No words begin with “" + this.state.letter + "”.";
    } else {
      message = "No words match these filters.";
    }

    this.empty.appendChild(DOM.el("p", { className: "lexicon__empty-title" }, message));
    this.empty.appendChild(DOM.el("p", { className: "lexicon__empty-note" },
      "Two thirds of the lexicon occurs once, so a short search can easily miss. Try a variant spelling, a Cyrillic form, or a quoted phrase."));

    var suggestions = DOM.el("p", { className: "lexicon__empty-try" }, "Try ");
    [{ label: "птичка", value: "птичка" }, { label: "BROMAL", value: "BROMAL" }, { label: "“open microphone”", value: "\"open microphone\"" }].forEach(function (item, index) {
      if (index) suggestions.appendChild(document.createTextNode(" · "));
      var button = DOM.el("button", { type: "button", className: "lexicon__suggestion" }, item.label);
      button.addEventListener("click", function () { self.setQuery(item.value, true); });
      suggestions.appendChild(button);
    });
    this.empty.appendChild(suggestions);

    var clear = DOM.el("button", { type: "button", className: "btn lexicon__clear" }, "Clear search and filters");
    clear.addEventListener("click", function () { self.clearFilters(); });
    this.empty.appendChild(clear);
  };

  Lexicon.prototype.applySelected = function () {
    if (!this.rows) return;
    var word = this.state.word ? this.state.word.toLowerCase() : "";
    DOM.$$(".lexicon-row", this.rows).forEach(function (row) {
      if (word && row.getAttribute("data-word").toLowerCase() === word) {
        row.classList.add("is-selected");
      } else {
        row.classList.remove("is-selected");
      }
    });
  };

  Lexicon.prototype.goPage = function (delta) {
    var list = this.filtered();
    var pages = Math.max(1, Math.ceil(list.length / PAGE_SIZE));
    var next = Math.min(Math.max(1, this.state.page + delta), pages);
    if (next === this.state.page) return;
    this.state.page = next;
    this.render();
    this.writeUrl(true);
    var selector = delta > 0 ? "[data-page=\"next\"]" : "[data-page=\"prev\"]";
    var button = this.pager ? this.pager.querySelector(selector) : null;
    if (button && !button.disabled) button.focus();
    if (this.root && this.root.scrollIntoView) this.root.scrollIntoView({ block: "start" });
  };

  Lexicon.prototype.setQuery = function (value, push) {
    if (this.searchTimer) {
      window.clearTimeout(this.searchTimer);
      this.searchTimer = null;
    }
    this.state.q = String(value || "");
    this.state.page = 1;
    if (this.input) this.input.value = this.state.q;
    this.closeDrawer(false, { restore: false });
    this.render();
    this.writeUrl(push === true);
  };

  Lexicon.prototype.clearFilters = function () {
    this.state.q = "";
    this.state.letter = "";
    this.state.page = 1;
    if (this.input) this.input.value = "";
    this.syncLetters();
    this.closeDrawer(false, { restore: false });
    this.render();
    this.writeUrl(true);
  };

  Lexicon.prototype.writeUrl = function (push) {
    var params = [];
    if (this.state.q) params.push("q=" + encodeURIComponent(this.state.q));
    if (this.state.sort && this.state.sort !== "used") params.push("sort=" + encodeURIComponent(this.state.sort));
    if (this.state.page > 1) params.push("page=" + String(this.state.page));
    if (this.state.letter) params.push("letter=" + encodeURIComponent(this.state.letter));
    if (this.state.word) params.push("word=" + encodeURIComponent(this.state.word));

    var url = window.location.pathname + (params.length ? "?" + params.join("&") : "");
    if (this.state.word) url += "#" + encodeURIComponent(slug(this.state.word));

    if (url === window.location.pathname + window.location.search + window.location.hash) return;
    try {
      if (push) window.history.pushState({ lexicon: true }, "", url);
      else window.history.replaceState({ lexicon: true }, "", url);
    } catch (error) {
      /* file:// and older browsers can refuse history writes. */
    }
  };

  Lexicon.prototype.openWord = function (value, options) {
    options = options || {};
    var entry = typeof value === "string" ? this.byWord[String(value).toLowerCase()] : value;
    if (!entry) return;

    var list = this.filtered();
    var index = list.indexOf(entry);

    if (index === -1) {
      this.state.q = "";
      this.state.letter = "";
      if (this.input) this.input.value = "";
      this.syncLetters();
      list = this.filtered();
      index = list.indexOf(entry);
    }

    if (index !== -1) this.state.page = Math.floor(index / PAGE_SIZE) + 1;
    this.state.word = entry.word;
    this.drawerEntry = entry;

    if (options.trigger) this.lastFocus = options.trigger;
    else if (!this.isOpen) this.lastFocus = document.activeElement;

    this.render();
    if (this.rows) {
      var renderedButtons = this.rows.querySelectorAll(".lexicon-word");
      for (var b = 0; b < renderedButtons.length; b += 1) {
        if (renderedButtons[b].getAttribute("data-word") === entry.word) {
          this.lastFocus = renderedButtons[b];
          break;
        }
      }
    }
    this.fillDrawer(entry);
    this.showDrawer();
    if (options.write !== false) this.writeUrl(true);

    if (index !== -1) {
      var row = document.getElementById(entry.slug);
      if (row && row.scrollIntoView) row.scrollIntoView({ block: "center" });
    }
  };

  Lexicon.prototype.showDrawer = function () {
    if (!this.drawer || !this.panel) return;
    if (this.closeTimer) {
      window.clearTimeout(this.closeTimer);
      this.closeTimer = null;
    }
    this.drawer.hidden = false;
    this.isOpen = true;
    document.documentElement.classList.add("lexicon-lock");
    this.inertNodes.forEach(function (node) { node.setAttribute("inert", ""); });

    var panel = this.panel;
    void panel.offsetWidth;
    this.drawer.classList.add("is-open");

    var title = this.drawerBody ? this.drawerBody.querySelector("#lexicon-drawer-title") : null;
    if (title && title.focus) title.focus({ preventScroll: true });
    else if (panel.focus) panel.focus({ preventScroll: true });
  };

  Lexicon.prototype.closeDrawer = function (write, options) {
    options = options || {};
    if (!this.drawer) return;
    if (!this.isOpen && !this.state.word) return;

    this.drawer.classList.remove("is-open");
    this.isOpen = false;
    this.state.word = "";
    this.applySelected();

    var drawer = this.drawer;
    if (this.closeTimer) window.clearTimeout(this.closeTimer);
    this.closeTimer = window.setTimeout(function () {
      if (!drawer.classList.contains("is-open")) drawer.hidden = true;
    }, 180);
    document.documentElement.classList.remove("lexicon-lock");
    this.inertNodes.forEach(function (node) { node.removeAttribute("inert"); });

    if (write !== false) this.writeUrl(true);

    if (options.restore !== false) {
      if (this.lastFocus && this.lastFocus.isConnected && this.lastFocus !== document.body) {
        this.lastFocus.focus({ preventScroll: true });
      } else if (this.input) {
        this.input.focus({ preventScroll: true });
      }
    }
  };

  Lexicon.prototype.recordUrl = function (id) {
    var base = document.body.getAttribute("data-base") || "";
    var prefix = window.location.protocol === "file:" ? "archive/index.html" : "archive/";
    return base + prefix + "?id=" + encodeURIComponent(id);
  };

  Lexicon.prototype.codeWordUrl = function (word) {
    var base = document.body.getAttribute("data-base") || "";
    var prefix = window.location.protocol === "file:" ? "archive/index.html" : "archive/";
    return base + prefix + "?cw=" + encodeURIComponent(word);
  };

  Lexicon.prototype.fillDrawer = function (entry) {
    if (!this.drawerBody) return;
    DOM.clear(this.drawerBody);
    this.drawerBody.scrollTop = 0;
    var self = this;

    if (this.drawerKicker) {
      this.drawerKicker.textContent = entry.scriptLabel + " · " + Format.num(entry.count) + (entry.count === 1 ? " use" : " uses");
    }

    var title = DOM.el("h2", { className: "lexicon-drawer__word", id: "lexicon-drawer-title", tabindex: "-1" }, entry.word);
    if (hasCyrillic(entry.word)) title.setAttribute("lang", "ru");
    this.drawerBody.appendChild(title);

    var sub = DOM.el("p", { className: "lexicon-drawer__sub" },
      entry.scriptLabel + " · first " + Format.dateShort(entry.first) + " · last " + Format.dateShort(entry.last));
    this.drawerBody.appendChild(sub);

    var facts = DOM.el("dl", { className: "lexicon-facts" });
    [
      ["Script", entry.scriptLabel],
      ["Uses", Format.num(entry.count) + (entry.count === 1 ? " occurrence" : " occurrences")],
      ["First", Format.dateLong(entry.first)],
      ["Last", Format.dateLong(entry.last)]
    ].forEach(function (pair) {
      var group = DOM.el("div", { className: "lexicon-facts__row" });
      group.appendChild(DOM.el("dt", null, pair[0]));
      group.appendChild(DOM.el("dd", null, pair[1]));
      facts.appendChild(group);
    });
    this.drawerBody.appendChild(facts);

    var variantsSection = DOM.el("section", { className: "lexicon-drawer__section" });
    variantsSection.appendChild(DOM.el("h3", { className: "lexicon-drawer__label" }, "Variant spellings"));
    var others = entry.variants.filter(function (variant) { return variant !== entry.word; });
    if (others.length) {
      var variantList = DOM.el("p", { className: "lexicon-variants-list" });
      others.forEach(function (variant, index) {
        if (index) variantList.appendChild(document.createTextNode(" · "));
        var button = DOM.el("button", { type: "button", className: "lexicon-variant", dataset: { variant: variant } }, variant);
        if (hasCyrillic(variant)) button.setAttribute("lang", "ru");
        button.addEventListener("click", function () { self.setQuery(variant, true); });
        variantList.appendChild(button);
      });
      variantsSection.appendChild(variantList);
    } else {
      variantsSection.appendChild(DOM.el("p", { className: "lexicon-drawer__quiet" }, "No variant spellings are recorded for this word."));
    }
    this.drawerBody.appendChild(variantsSection);

    var examplesSection = DOM.el("section", { className: "lexicon-drawer__section" });
    examplesSection.appendChild(DOM.el("h3", { className: "lexicon-drawer__label" }, "Examples from the archive"));
    var examplesHost = DOM.el("ol", { className: "lexicon-examples", dataset: { drawerExamples: "" } });
    examplesSection.appendChild(examplesHost);
    this.drawerBody.appendChild(examplesSection);

    var actions = DOM.el("div", { className: "lexicon-drawer__actions" });
    var allUses = DOM.el("a", { className: "text-link", href: this.codeWordUrl(entry.word) }, "Search every use in the archive ");
    allUses.appendChild(DOM.el("span", { className: "arrow", "aria-hidden": "true" }, "→"));
    actions.appendChild(allUses);

    var permalink = DOM.el("a", { className: "text-link text-link--quiet lexicon-permalink", href: this.buildPermalink(entry.word) }, "Permalink to this word");
    actions.appendChild(permalink);

    if (entry.url) {
      var source = DOM.el("p", { className: "lexicon-source" });
      source.appendChild(DOM.el("span", { className: "label label--inline" }, "Source"));
      var sourceLink = DOM.el("a", { href: entry.url, target: "_blank", rel: "noopener" }, Format.domain(entry.url) + " ");
      sourceLink.appendChild(DOM.el("span", { "aria-hidden": "true" }, "↗"));
      source.appendChild(sourceLink);
      actions.appendChild(source);
    }
    this.drawerBody.appendChild(actions);

    if (this.messages) {
      this.renderExamples(entry);
    } else {
      this.renderExamples(entry, this.fallbackExamples(entry), { pending: true });
      this.loadMessages().then(function (messages) {
        if (self.drawerEntry !== entry || !self.isOpen) return;
        if (messages) self.renderExamples(entry);
        else self.renderExamples(entry, self.fallbackExamples(entry), { pending: false });
      });
    }
  };

  Lexicon.prototype.buildPermalink = function (word) {
    var params = [];
    if (this.state.q) params.push("q=" + encodeURIComponent(this.state.q));
    if (this.state.sort && this.state.sort !== "used") params.push("sort=" + encodeURIComponent(this.state.sort));
    if (this.state.page > 1) params.push("page=" + String(this.state.page));
    if (this.state.letter) params.push("letter=" + encodeURIComponent(this.state.letter));
    params.push("word=" + encodeURIComponent(word));
    return window.location.pathname + "?" + params.join("&") + "#" + encodeURIComponent(slug(word));
  };

  Lexicon.prototype.fallbackExamples = function (entry) {
    if (!entry.example) return [];
    return [{ id: "", date: entry.first, transcript: entry.example, fallback: true }];
  };

  Lexicon.prototype.renderExamples = function (entry, forced, options) {
    options = options || {};
    var host = this.drawerBody ? this.drawerBody.querySelector("[data-drawer-examples]") : null;
    if (!host) return;
    DOM.clear(host);
    DOM.$$(".lexicon-example__note", host.parentNode).forEach(function (node) {
      if (node.parentNode === host.parentNode) node.parentNode.removeChild(node);
    });

    var result;
    if (forced) result = { items: forced, total: forced.length, fallback: true };
    else if (this.messageIndex) result = this.findExamples(entry, 5);
    else result = { items: [], total: 0 };

    if (!forced && !result.items.length && entry.example) {
      result = { items: this.fallbackExamples(entry), total: 1, fallback: true };
    }

    if (!result.items.length) {
      host.appendChild(DOM.el("li", { className: "lexicon-example lexicon-example--empty" },
        "No example transcript is recorded for this word."));
      return;
    }

    result.items.forEach(function (record) {
      var item = DOM.el("li", { className: "lexicon-example" });
      var meta = DOM.el("p", { className: "lexicon-example__meta" });
      meta.appendChild(DOM.el("time", { datetime: record.date }, Format.dateShort(record.date)));
      meta.appendChild(document.createTextNode(" · "));
      if (record.id) {
        var link = DOM.el("a", { className: "lexicon-example__id", href: this.recordUrl(record.id) }, record.id);
        link.setAttribute("aria-label", "Record " + record.id);
        meta.appendChild(link);
      } else {
        meta.appendChild(DOM.el("span", { className: "lexicon-example__id" }, record.fallback ? "source example" : "record not matched"));
      }
      item.appendChild(meta);

      var text = DOM.el("p", { className: "lexicon-example__text" }, record.transcript || "");
      if (hasCyrillic(record.transcript)) text.setAttribute("lang", "ru");
      item.appendChild(text);
      host.appendChild(item);
    }, this);

    var note = "";
    if (options.pending) note = "Loading the first five record links…";
    else if (result.fallback) note = "The source gives this example; no archived message matched it exactly.";
    else if (result.total > result.items.length) note = "Showing the first five of " + Format.num(result.total) + " messages that contain this word.";
    else if (result.total) note = Format.num(result.total) + (result.total === 1 ? " message contains" : " messages contain") + " this word.";

    if (note) host.parentNode.appendChild(DOM.el("p", { className: "lexicon-example__note" }, note));
  };

  Lexicon.prototype.buildMessageIndex = function () {
    if (this.messageIndex || !this.messages) return;
    var index = Object.create(null);

    this.messages.forEach(function (message) {
      var tokens = String(message.transcript || "").match(/[A-Za-z0-9\u0400-\u04ff]+/g) || [];
      var seen = Object.create(null);
      tokens.forEach(function (token) {
        foldKeys(token).forEach(function (key) {
          if (seen[key]) return;
          seen[key] = true;
          if (!index[key]) index[key] = [];
          index[key].push(message);
        });
      });
    });

    this.messageIndex = index;
  };

  Lexicon.prototype.loadMessages = function () {
    var self = this;
    if (this.messages) {
      this.buildMessageIndex();
      return Promise.resolve(this.messages);
    }
    if (this.messagePromise) return this.messagePromise;

    var src = this.root.getAttribute("data-messages");
    if (!src) return Promise.resolve(null);

    this.messagePromise = new Promise(function (resolve) {
      var script = document.createElement("script");
      script.src = src;
      script.async = true;
      script.onload = function () {
        resolve((UVB.data && UVB.data.messages) || null);
      };
      script.onerror = function () {
        resolve(null);
      };
      document.head.appendChild(script);
    }).then(function (messages) {
      self.messages = messages;
      if (messages) self.buildMessageIndex();
      return messages;
    });

    return this.messagePromise;
  };

  Lexicon.prototype.findExamples = function (entry, limit) {
    if (!this.messageIndex) return { items: [], total: 0 };
    var index = this.messageIndex;
    var seen = Object.create(null);
    var found = [];

    entry.keys.forEach(function (key) {
      var bucket = index[key];
      if (!bucket) return;
      bucket.forEach(function (message) {
        if (seen[message.id]) return;
        seen[message.id] = true;
        found.push(message);
      });
    });

    found.sort(function (a, b) {
      if (a.date !== b.date) return a.date < b.date ? -1 : 1;
      return a.id < b.id ? -1 : 1;
    });

    return { items: found.slice(0, limit || 5), total: found.length };
  };

  Lexicon.prototype.bind = function () {
    var self = this;

    if (this.input) {
      this.input.addEventListener("input", function () {
        if (self.searchTimer) window.clearTimeout(self.searchTimer);
        self.searchTimer = window.setTimeout(function () {
          self.setQuery(self.input.value, false);
        }, 140);
      });

      this.input.addEventListener("search", function () {
        self.setQuery(self.input.value, false);
      });

      this.input.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && self.input.value) {
          event.preventDefault();
          self.setQuery("", false);
          return;
        }
        if (event.key === "ArrowDown") {
          var first = self.rows ? self.rows.querySelector(".lexicon-word") : null;
          if (first) {
            event.preventDefault();
            first.focus();
          }
        }
      });
    }

    var form = this.root.querySelector("[data-lexicon-form]");
    if (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        self.setQuery(self.input ? self.input.value : "", true);
      });
    }

    if (this.sortSelect) {
      this.sortSelect.addEventListener("change", function () {
        self.state.sort = self.sortSelect.value;
        self.state.page = 1;
        self.closeDrawer(false, { restore: false });
        self.render();
        self.writeUrl(true);
      });
    }

    if (this.index) {
      this.index.addEventListener("click", function (event) {
        var button = event.target.closest("[data-letter]");
        if (!button || button.disabled) return;
        var letter = button.getAttribute("data-letter");
        self.state.letter = self.state.letter === letter ? "" : letter;
        self.state.page = 1;
        self.syncLetters();
        self.closeDrawer(false, { restore: false });
        self.render();
        self.writeUrl(true);
      });
    }

    if (this.rows) {
      this.rows.addEventListener("click", function (event) {
        var row = event.target.closest(".lexicon-row");
        if (!row) return;
        var trigger = row.querySelector(".lexicon-word");
        self.openWord(row.getAttribute("data-word"), { trigger: trigger || null });
      });

      this.rows.addEventListener("keydown", function (event) {
        var button = event.target.closest(".lexicon-word");
        if (!button) return;
        var buttons = DOM.$$(".lexicon-word", self.rows);
        var position = buttons.indexOf(button);
        if (event.key === "Enter" || event.key === " " || event.key === "Spacebar") {
          event.preventDefault();
          self.openWord(button.getAttribute("data-word"), { trigger: button });
        } else if (event.key === "ArrowDown") {
          event.preventDefault();
          if (position < buttons.length - 1) buttons[position + 1].focus();
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (position > 0) buttons[position - 1].focus();
          else if (self.input) self.input.focus();
        } else if (event.key === "Home") {
          event.preventDefault();
          if (buttons.length) buttons[0].focus();
        } else if (event.key === "End") {
          event.preventDefault();
          if (buttons.length) buttons[buttons.length - 1].focus();
        }
      });
    }

    if (this.drawer) {
      this.drawer.addEventListener("click", function (event) {
        if (event.target.closest("[data-lexicon-close]")) {
          event.preventDefault();
          self.closeDrawer(true);
        }
      });

      this.drawer.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
          event.preventDefault();
          self.closeDrawer(true);
          return;
        }
        if (event.key !== "Tab" || !self.panel) return;

        var focusable = DOM.$$("a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])", self.panel)
          .filter(function (node) { return node.offsetParent !== null; });
        if (!focusable.length) {
          event.preventDefault();
          self.panel.focus();
          return;
        }

        var position = focusable.indexOf(document.activeElement);
        if (event.shiftKey && position <= 0) {
          event.preventDefault();
          focusable[focusable.length - 1].focus();
        } else if (!event.shiftKey && position === focusable.length - 1) {
          event.preventDefault();
          focusable[0].focus();
        }
      });
    }

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !self.isOpen) return;
      if (event.target.closest && event.target.closest("[data-lexicon-drawer]")) return;
      event.preventDefault();
      self.closeDrawer(true);
    });

    window.addEventListener("popstate", function () {
      self.state = self.stateFromUrl();
      self.syncControls();
      if (self.state.word) {
        var entry = self.byWord[self.state.word.toLowerCase()];
        if (entry) {
          self.openWord(entry, { write: false });
          return;
        }
      }
      self.closeDrawer(false, { restore: false });
      self.render();
    });

    window.addEventListener("hashchange", function () {
      if (self.isOpen) return;
      var entry = self.bySlug[decodeHash(window.location.hash).toLowerCase()];
      if (entry) self.openWord(entry, { write: false });
    });
  };

  UVB.Lexicon = {
    init: function (root) {
      if (!root || root.getAttribute("data-lexicon-ready") === "true") return null;
      if (!UVB.data || !UVB.data.codeWords || !UVB.data.codeWords.length) return null;
      root.setAttribute("data-lexicon-ready", "true");
      var instance = new Lexicon(root);
      UVB.lexicon = instance;
      return instance;
    },
    foldKeys: foldKeys,
    fold: function (value) { return foldKeys(value)[0] || ""; },
    slug: slug
  };
})(window.UVB = window.UVB || {});
