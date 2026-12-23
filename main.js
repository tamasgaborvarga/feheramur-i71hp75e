(function () {
"use strict";
var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
var S = {
open: "Most nyitva · {t}-ig",
closed: "Most zárva · nyitás {w} {t}-kor",
closedPlain: "Most zárva",
today: "ma",
tomorrow: "holnap",
days: ["vasárnap", "hétfőn", "kedden", "szerdán", "csütörtökön", "pénteken", "szombaton"],
toast: "Telefonszám másolva: {n}",
results: "{n} találat",
filterActive: "{n} allergén kiszűrve"
};
try {
if (document.body.dataset.strings) {
var parsed = JSON.parse(document.body.dataset.strings);
for (var k in parsed) S[k] = parsed[k];
}
} catch (e) {  }
var fill = function (tpl, values) {
return String(tpl).replace(/\{(\w)\}/g, function (m, key) {
return values[key] !== undefined ? values[key] : m;
});
};
var header = document.querySelector(".header");
var menuOpen = false;
if (header) {
var onScroll = function () {
header.classList.toggle("is-stuck", menuOpen || window.scrollY > 24);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
}
var toolbar = document.querySelector(".menu-toolbar");
if (header) {
var setScrollPad = function () {
var pad = header.offsetHeight + (toolbar ? toolbar.offsetHeight : 0) + 14;
document.documentElement.style.scrollPaddingTop = pad + "px";
};
setScrollPad();
window.addEventListener("resize", setScrollPad, { passive: true });
}
var burger = document.querySelector(".burger");
var mobileMenu = document.querySelector(".mobile-menu");
if (burger && mobileMenu) {
var setMenu = function (open) {
burger.setAttribute("aria-expanded", String(open));
mobileMenu.classList.toggle("is-open", open);
menuOpen = open;
if (header) onScroll();
document.body.style.overflow = open ? "hidden" : "";
};
burger.addEventListener("click", function () {
setMenu(burger.getAttribute("aria-expanded") !== "true");
});
mobileMenu.addEventListener("click", function (e) {
if (e.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape") setMenu(false);
});
}
var langBtn = document.querySelector(".lang__btn");
var langMenu = document.querySelector(".lang__menu");
if (langBtn && langMenu) {
var setLang = function (open) {
langBtn.setAttribute("aria-expanded", String(open));
langMenu.hidden = !open;
};
langBtn.addEventListener("click", function (e) {
e.stopPropagation();
setLang(langBtn.getAttribute("aria-expanded") !== "true");
});
document.addEventListener("click", function (e) {
if (!e.target.closest(".lang--drop")) setLang(false);
});
document.addEventListener("keydown", function (e) {
if (e.key === "Escape" && langBtn.getAttribute("aria-expanded") === "true") {
setLang(false);
langBtn.focus();
}
});
langMenu.addEventListener("keydown", function (e) {
if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
var links = Array.prototype.slice.call(langMenu.querySelectorAll("a"));
var i = links.indexOf(document.activeElement);
e.preventDefault();
links[(i + (e.key === "ArrowDown" ? 1 : links.length - 1) + links.length) % links.length].focus();
});
langBtn.addEventListener("keydown", function (e) {
if (e.key === "ArrowDown") {
e.preventDefault();
setLang(true);
langMenu.querySelector("a").focus();
}
});
}
var revealables = document.querySelectorAll(".reveal");
var seen = [];
revealables.forEach(function (el) {
if (el.dataset.delay) return;
var p = el.parentElement;
var idx = seen.indexOf(p);
if (idx === -1) { seen.push(p); p.__n = 0; }
el.style.setProperty("--i", Math.min(p.__n++, 4));
});
if (revealables.length) {
if (reduced || !("IntersectionObserver" in window)) {
revealables.forEach(function (el) { el.classList.add("is-in"); });
} else {
var io = new IntersectionObserver(
function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) {
entry.target.classList.add("is-in");
io.unobserve(entry.target);
}
});
},
{ rootMargin: "0px 0px -12% 0px", threshold: 0.05 }
);
revealables.forEach(function (el) { io.observe(el); });
}
}
var filterButtons = document.querySelectorAll(".filter-btn");
var galleryItems = document.querySelectorAll(".masonry__item");
var lightboxItems = document.querySelectorAll(".masonry__item--btn");
if (filterButtons.length && galleryItems.length) {
filterButtons.forEach(function (btn) {
btn.addEventListener("click", function () {
var key = btn.dataset.filter;
filterButtons.forEach(function (b) {
b.setAttribute("aria-pressed", String(b === btn));
});
galleryItems.forEach(function (item) {
item.hidden = key !== "all" && item.dataset.cat !== key;
});
});
});
}
var mPills = document.querySelectorAll("[data-mfilter]");
var mBlocks = document.querySelectorAll("[data-mcat]");
var mStatus = document.getElementById("m-status");
if (mPills.length && mBlocks.length) {
var showCat = function (id, announce) {
var pill = null;
mPills.forEach(function (p) {
var on = p.dataset.mfilter === id;
p.setAttribute("aria-pressed", String(on));
if (on) pill = p;
});
mBlocks.forEach(function (b) {
var show = b.dataset.mcat === id;
b.hidden = !show;
b.classList.remove("is-switched");
if (show && announce && !reduced) { void b.offsetWidth; b.classList.add("is-switched"); }
});
if (pill) {
var bar = pill.parentElement;
if (bar.scrollWidth > bar.clientWidth) {
bar.scrollTo({
left: pill.offsetLeft - bar.clientWidth / 2 + pill.offsetWidth / 2,
behavior: reduced ? "auto" : "smooth"
});
}
if (announce && mStatus) {
mStatus.textContent = fill(mStatus.dataset.tpl, { c: pill.textContent, n: pill.dataset.count });
}
}
};
var narrow = window.matchMedia("(max-width: 899px)").matches;
var opener = (!narrow && document.querySelector("[data-mfilter][data-default]")) || mPills[0];
showCat(opener.dataset.mfilter, false);
if (narrow) opener.parentElement.scrollLeft = 0;
mPills.forEach(function (p) {
p.addEventListener("click", function () { showCat(p.dataset.mfilter, true); });
});
document.querySelectorAll("[data-show]").forEach(function (a) {
a.addEventListener("click", function () { showCat(a.dataset.show, true); });
});
}
var lightbox = document.querySelector(".lightbox");
if (lightbox && lightboxItems.length) {
var lbImg = lightbox.querySelector("img");
var lbCap = lightbox.querySelector(".lightbox__cap");
var current = 0;
var visible = function () {
return Array.prototype.filter.call(lightboxItems, function (i) { return !i.hidden; });
};
var show = function (index) {
var list = visible();
if (!list.length) return;
current = (index + list.length) % list.length;
var item = list[current];
var img = item.querySelector("img");
lbImg.src = img.getAttribute("src");
lbImg.alt = img.getAttribute("alt");
lbCap.textContent = item.dataset.caption || "";
};
var open = function (index) {
show(index);
lightbox.classList.add("is-open");
lightbox.setAttribute("aria-hidden", "false");
document.body.style.overflow = "hidden";
lightbox.querySelector(".lightbox__close").focus();
};
var close = function () {
lightbox.classList.remove("is-open");
lightbox.setAttribute("aria-hidden", "true");
document.body.style.overflow = "";
};
lightboxItems.forEach(function (item) {
item.addEventListener("click", function () {
open(visible().indexOf(item));
});
});
lightbox.addEventListener("click", function (e) {
if (e.target === lightbox) close();
if (e.target.closest(".lightbox__close")) close();
if (e.target.closest(".lightbox__next")) show(current + 1);
if (e.target.closest(".lightbox__prev")) show(current - 1);
});
document.addEventListener("keydown", function (e) {
if (!lightbox.classList.contains("is-open")) return;
if (e.key === "Escape") close();
if (e.key === "ArrowRight") show(current + 1);
if (e.key === "ArrowLeft") show(current - 1);
});
}
var catToggles = document.querySelectorAll(".menu-cat__toggle");
var isNarrow = function () { return window.matchMedia("(max-width: 899px)").matches; };
if (catToggles.length) {
var setCat = function (btn, open) {
btn.setAttribute("aria-expanded", String(open));
var body = document.getElementById(btn.getAttribute("aria-controls"));
if (body) body.hidden = !open;
};
var collapseAll = function () {
catToggles.forEach(function (btn, i) { setCat(btn, !isNarrow() || i === 0); });
};
collapseAll();
catToggles.forEach(function (btn) {
btn.addEventListener("click", function () {
if (!isNarrow()) return;
setCat(btn, btn.getAttribute("aria-expanded") !== "true");
});
});
var wasNarrow = isNarrow();
window.addEventListener("resize", function () {
var narrow = isNarrow();
if (narrow === wasNarrow) return;
wasNarrow = narrow;
collapseAll();
});
document.querySelectorAll('.cat-nav a').forEach(function (a) {
a.addEventListener("click", function () {
var id = a.getAttribute("href").slice(1);
var btn = document.querySelector('[aria-controls="body-' + id + '"]');
if (btn) setCat(btn, true);
});
});
if (location.hash) {
var target = document.querySelector('[aria-controls="body-' + location.hash.slice(1) + '"]');
if (target) setCat(target, true);
}
}
var DAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
var parseHours = function (list) {
var byDay = {};
list.forEach(function (row) {
var parts = row.split(" ");
var days = parts[0];
var times = parts[1].split("-");
var range;
if (days.indexOf("-") !== -1) {
var ends = days.split("-");
var from = DAYS.indexOf(ends[0]);
var to = DAYS.indexOf(ends[1]);
range = [];
for (var i = from; ; i = (i + 1) % 7) {
range.push(i);
if (i === to) break;
}
} else {
range = [DAYS.indexOf(days)];
}
range.forEach(function (d) { byDay[d] = times; });
});
return byDay;
};
var mins = function (hhmm) {
var p = hhmm.split(":");
return parseInt(p[0], 10) * 60 + parseInt(p[1], 10);
};
var fmt = function (hhmm) { return hhmm; };
var badges = document.querySelectorAll(".open-badge");
if (badges.length) {
badges.forEach(function (badge) {
var hours;
try {
hours = parseHours(JSON.parse(badge.dataset.hours));
} catch (e) {
return;
}
var now = new Date();
var today = hours[now.getDay()];
var nowMin = now.getHours() * 60 + now.getMinutes();
var txt = badge.querySelector(".open-badge__txt");
if (today && nowMin >= mins(today[0]) && nowMin < mins(today[1])) {
badge.classList.add("is-open");
txt.textContent = fill(S.open, { t: fmt(today[1]) });
} else {
badge.classList.add("is-closed");
var next = null;
for (var k = 0; k < 7; k++) {
var d = (now.getDay() + k) % 7;
var h = hours[d];
if (!h) continue;
if (k === 0 && nowMin < mins(h[0])) { next = [S.today, h[0]]; break; }
if (k > 0) { next = [k === 1 ? S.tomorrow : S.days[d], h[0]]; break; }
}
txt.textContent = next ? fill(S.closed, { w: next[0], t: fmt(next[1]) }) : S.closedPlain;
}
badge.hidden = false;
});
}
var toast = null;
var showToast = function (message) {
if (!message) return;
if (!toast) {
toast = document.createElement("div");
toast.className = "toast";
toast.setAttribute("role", "status");
document.body.appendChild(toast);
}
toast.textContent = message;
toast.classList.add("is-visible");
clearTimeout(toast.dataset.timer);
toast.dataset.timer = setTimeout(function () {
toast.classList.remove("is-visible");
}, 2600);
};
var canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
var phoneLinks = document.querySelectorAll("[data-phone]");
if (canHover && phoneLinks.length) {
phoneLinks.forEach(function (link) {
link.addEventListener("click", function (e) {
var number = link.dataset.phone;
if (!navigator.clipboard) return;
e.preventDefault();
navigator.clipboard.writeText(number).then(
function () { showToast(fill(S.toast, { n: number })); },
function () { showToast(number); }
);
});
});
}
var mapLoader = document.querySelector(".map__load");
if (mapLoader) {
mapLoader.addEventListener("click", function () {
var wrap = mapLoader.closest(".map");
var frame = document.createElement("iframe");
frame.src = mapLoader.dataset.mapSrc;
frame.title = "A Fehér Amúr Halászcsárda a térképen";
frame.loading = "lazy";
frame.referrerPolicy = "no-referrer-when-downgrade";
frame.allowFullscreen = true;
wrap.appendChild(frame);
wrap.classList.add("map--loaded");
wrap.classList.remove("map--pending");
});
}
var catLinks = document.querySelectorAll(".cat-nav a");
if (catLinks.length && "IntersectionObserver" in window) {
var linkFor = {};
catLinks.forEach(function (a) { linkFor[a.getAttribute("href").slice(1)] = a; });
var navEl = catLinks[0].parentElement;
var touchedAt = 0;
["touchstart", "pointerdown", "wheel"].forEach(function (ev) {
navEl.addEventListener(ev, function () { touchedAt = Date.now(); }, { passive: true });
});
var setCurrent = function (id) {
catLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
if (linkFor[id]) {
linkFor[id].setAttribute("aria-current", "true");
if (Date.now() - touchedAt < 1500) return;
var nav = linkFor[id].parentElement;
var left = linkFor[id].offsetLeft - nav.clientWidth / 2 + linkFor[id].offsetWidth / 2;
nav.scrollTo({ left: left, behavior: reduced ? "auto" : "smooth" });
}
};
var spy = new IntersectionObserver(
function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) setCurrent(entry.target.id);
});
},
{ rootMargin: "-160px 0px -70% 0px" }
);
document.querySelectorAll(".menu-cat").forEach(function (s) { spy.observe(s); });
}
var search = document.querySelector("#menu-search");
if (search) {
var dishes = document.querySelectorAll("[data-dish]");
var cats = document.querySelectorAll(".menu-cat");
var groups = document.querySelectorAll(".drink-group");
var empty = document.querySelector(".no-results");
var clearBtn = document.querySelector(".search__clear");
var count = document.querySelector(".search-count");
var aBoxes = document.querySelectorAll("[data-allergen]");
var aState = document.querySelector(".afilter__state");
var aClear = document.querySelector(".afilter__clear");
var blocked = function () {
var out = [];
aBoxes.forEach(function (b) { if (b.checked) out.push(b.dataset.allergen); });
return out;
};
var norm = function (s) {
return s
.toLowerCase()
.normalize("NFD")
.replace(/[̀-ͯ]/g, "");
};
var run = function () {
var q = norm(search.value.trim());
var block = blocked();
var active = !!q || block.length > 0;
var hits = 0;
dishes.forEach(function (d) {
var listed = (d.dataset.a || "").split(",");
var allowed = !block.length || !block.some(function (n) { return listed.indexOf(n) !== -1; });
var match = allowed && (!q || norm(d.dataset.dish).indexOf(q) !== -1);
d.hidden = !match;
if (match) hits++;
});
groups.forEach(function (g) {
g.hidden = !g.querySelector("[data-dish]:not([hidden])");
});
cats.forEach(function (c) {
var hasHit = !!c.querySelector("[data-dish]:not([hidden])");
c.hidden = !hasHit;
var btn = c.querySelector(".menu-cat__toggle");
if (btn && active) {
btn.setAttribute("aria-expanded", "true");
var body = document.getElementById(btn.getAttribute("aria-controls"));
if (body) body.hidden = false;
}
});
if (empty) empty.hidden = hits > 0;
if (clearBtn) clearBtn.hidden = !q;
if (count) {
count.hidden = !active;
count.textContent = fill(S.results, { n: hits });
}
if (aState) {
aState.hidden = !block.length;
aState.textContent = fill(S.filterActive, { n: block.length });
}
};
search.addEventListener("input", run);
aBoxes.forEach(function (b) { b.addEventListener("change", run); });
if (aClear) {
aClear.addEventListener("click", function () {
aBoxes.forEach(function (b) { b.checked = false; });
run();
});
}
if (clearBtn) {
clearBtn.addEventListener("click", function () {
search.value = "";
run();
search.focus();
});
}
}
var bookform = document.querySelector(".bookform");
if (bookform) {
var BF = {};
try { BF = JSON.parse(bookform.dataset.strings); } catch (e) { BF = {}; }
var bfHours = {};
try { bfHours = parseHours(JSON.parse(bookform.dataset.hours)); } catch (e) { bfHours = {}; }
var bfError = bookform.querySelector(".bookform__error");
var bfDate = bookform.querySelector("#bf-date");
var bfTime = bookform.querySelector("#bf-time");
var pageLang = document.documentElement.lang || "hu";
var pad = function (n) { return (n < 10 ? "0" : "") + n; };
var today = new Date();
var todayISO = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
if (bfDate) bfDate.min = todayISO;
var showError = function (message) {
if (!bfError) return;
bfError.textContent = message || "";
bfError.hidden = !message;
};
var hoursFor = function (isoDate) {
var parts = isoDate.split("-");
var d = new Date(+parts[0], +parts[1] - 1, +parts[2]);
return { day: d, hours: bfHours[d.getDay()] || null };
};
var syncTimeBounds = function () {
if (!bfDate || !bfTime || !bfDate.value) return;
var h = hoursFor(bfDate.value).hours;
if (h) {
bfTime.min = h[0];
bfTime.max = h[1];
} else {
bfTime.removeAttribute("min");
bfTime.removeAttribute("max");
}
};
if (bfDate) bfDate.addEventListener("change", function () { syncTimeBounds(); showError(""); });
if (bfTime) bfTime.addEventListener("change", function () { showError(""); });
var validate = function () {
var date = bfDate ? bfDate.value : "";
var time = bfTime ? bfTime.value : "";
if (!date || !time) return true;
if (date < todayISO) { showError(BF.past); return false; }
var info = hoursFor(date);
if (!info.hours) { showError(BF.closedDay); return false; }
var t = mins(time);
if (t < mins(info.hours[0]) || t > mins(info.hours[1])) {
showError(fill(BF.outside, { h: fmt(info.hours[0]) + " – " + fmt(info.hours[1]) }));
return false;
}
showError("");
return true;
};
var localDate = function (isoDate, opts) {
var info = hoursFor(isoDate);
try {
return info.day.toLocaleDateString(pageLang, opts);
} catch (e) {
return isoDate;
}
};
var readable = function (isoDate) {
return localDate(isoDate, {
year: "numeric", month: "long", day: "numeric", weekday: "long"
});
};
var shortDate = function (isoDate) {
return localDate(isoDate, { year: "numeric", month: "2-digit", day: "2-digit" });
};
var compose = function () {
var get = function (name) {
var el = bookform.querySelector('[name="' + name + '"]');
return el ? el.value.trim() : "";
};
var date = get("date");
var time = get("time");
var guests = get("guests");
var when = readable(date) + ", " + time;
var L = BF.body || {};
var lines = [
L.name + ": " + get("name"),
L.phone + ": " + get("phone"),
L.when + ": " + when,
L.guests + ": " + fill(BF.guestsUnit, { n: guests })
];
var note = get("note");
if (note) lines.push(L.note + ": " + note);
return {
subject: fill(BF.subject, { d: shortDate(date) + " " + time, g: guests }),
body: lines.join("\n")
};
};
bookform.addEventListener("submit", function (e) {
e.preventDefault();
if (!validate() || !bookform.reportValidity()) return;
var m = compose();
window.location.href =
"mailto:" + bookform.dataset.mail +
"?subject=" + encodeURIComponent(m.subject) +
"&body=" + encodeURIComponent(m.body);
});
var copyBtn = bookform.querySelector(".bookform__copy");
if (copyBtn && !navigator.clipboard) copyBtn.hidden = true;
if (copyBtn && navigator.clipboard) {
copyBtn.addEventListener("click", function () {
if (!validate() || !bookform.reportValidity()) return;
var m = compose();
var text = m.subject + "\n\n" + m.body;
navigator.clipboard.writeText(text).then(function () { showToast(BF.copied); });
});
}
}
})();