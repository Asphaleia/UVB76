/* UVB.Format — numbers, dates, domains and evidence labels. */
(function (UVB) {
  "use strict";

  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function num(value) {
    if (value === null || value === undefined || value === "") return "";
    var number = Number(value);
    if (!isFinite(number)) return String(value);
    return String(Math.round(number)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }

  function parse(iso) {
    if (!iso) return null;
    var match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso));
    if (!match) return null;
    return { year: Number(match[1]), month: Number(match[2]) - 1, day: Number(match[3]) };
  }

  function month(index, short) {
    var list = short ? MONTHS_SHORT : MONTHS;
    return list[((Number(index) % 12) + 12) % 12];
  }

  function dateLong(iso) {
    var value = parse(iso);
    if (!value) return iso || "";
    return value.day + " " + MONTHS[value.month] + " " + value.year;
  }

  function dateShort(iso) {
    var value = parse(iso);
    if (!value) return iso || "";
    return pad2(value.day) + " " + MONTHS_SHORT[value.month] + " " + value.year;
  }

  function domain(url) {
    var value = String(url || "").trim();
    if (!value) return "";
    var match = /^[a-z]+:\/\/([^/]+)/i.exec(value);
    var host = match ? match[1] : value.split("/")[0];
    return host.toLowerCase().replace(/^www\./, "");
  }

  function confidence(value) {
    var key = String(value || "").toLowerCase();
    if (key === "confirmed") return { label: "Confirmed", cls: "ev--confirmed" };
    if (key === "reported") return { label: "Reported", cls: "ev--reported" };
    if (key === "unverified") return { label: "Unverified", cls: "ev--unverified" };
    return { label: "Unreported", cls: "ev--unverified" };
  }

  function truncate(text, limit) {
    var value = String(text || "").replace(/\s+/g, " ").trim();
    var max = limit || 120;
    if (value.length <= max) return value;
    return value.slice(0, max).replace(/\s+\S*$/, "") + " …";
  }

  UVB.Format = {
    num: num,
    month: month,
    dateLong: dateLong,
    dateShort: dateShort,
    pad2: pad2,
    domain: domain,
    confidence: confidence,
    truncate: truncate
  };
})(window.UVB = window.UVB || {});
