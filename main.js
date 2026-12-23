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
header.classList.toggle("is-stuck", menuOpen || window.scrollY > 8);
};
onScroll();
window.addEventListener("scroll", onScroll, { passive: true });
}
var toolbar = document.querySelector(".menu-toolbar");
if (header) {
var setScrollPad = function () {
var pad = header.offsetHeight + (toolbar && window.innerWidth < 900 ? toolbar.offsetHeight : 0) + 16;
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
if (S.menuOpen) burger.setAttribute("aria-label", open ? S.menuClose : S.menuOpen);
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
if (e.key === "Escape" && menuOpen) { setMenu(false); burger.focus(); }
});
}
var revealables = document.querySelectorAll(".reveal-img, .art");
if (revealables.length) {
if (!("IntersectionObserver" in window)) {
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
var lightbox = document.querySelector(".lightbox");
var shots = Array.prototype.slice.call(document.querySelectorAll(".gallery [data-full]"));
if (lightbox && shots.length) {
var lbImg = lightbox.querySelector("img");
var lbCap = lightbox.querySelector(".lightbox__cap");
var current = 0;
var show = function (index) {
var step = index < current ? -1 : 1;
while (!shots[(index + shots.length) % shots.length].offsetParent) index += step;
current = (index + shots.length) % shots.length;
var cap = shots[current].parentElement.querySelector("figcaption").textContent;
lbImg.src = shots[current].dataset.full;
lbImg.alt = cap;
lbCap.textContent = cap;
};
var close = function () {
lightbox.classList.remove("is-open");
lightbox.setAttribute("aria-hidden", "true");
document.body.style.overflow = "";
shots[current].focus();
};
shots.forEach(function (btn, i) {
btn.addEventListener("click", function () {
show(i);
lightbox.classList.add("is-open");
lightbox.setAttribute("aria-hidden", "false");
document.body.style.overflow = "hidden";
lightbox.querySelector(".lightbox__close").focus();
});
});
lightbox.addEventListener("click", function (e) {
if (e.target.closest(".lightbox__next")) show(current + 1);
else if (e.target.closest(".lightbox__prev")) show(current - 1);
else if (e.target !== lbImg) close();
});
document.addEventListener("keydown", function (e) {
if (!lightbox.classList.contains("is-open")) return;
if (e.key === "Escape") close();
if (e.key === "ArrowRight") show(current + 1);
if (e.key === "ArrowLeft") show(current - 1);
if (e.key === "Tab") {
var b = Array.prototype.slice.call(lightbox.querySelectorAll("button"));
var at = b.indexOf(document.activeElement);
e.preventDefault();
b[(at + (e.shiftKey ? -1 : 1) + b.length) % b.length].focus();
}
});
}
if (window.ResizeObserver) {
var fit = new ResizeObserver(function (entries) {
var tight = entries.map(function (e) {
var r = document.createRange();
r.selectNodeContents(e.target);
var rects = r.getClientRects();
return rects.length > 0 && e.target.getBoundingClientRect().right - rects[rects.length - 1].right < 38;
});
entries.forEach(function (e, i) { e.target.classList.toggle("is-tight", tight[i]); });
});
document.querySelectorAll(".leader").forEach(function (el) { fit.observe(el); });
}
var catToggles = document.querySelectorAll(".menu-cat__toggle");
var isNarrow = function () { return window.matchMedia("(max-width: 899px)").matches; };
if (catToggles.length) {
var setCat = function (btn, open) {
btn.setAttribute("aria-expanded", String(open));
btn.disabled = !isNarrow();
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
var openFor = function (id) {
var el = id && document.getElementById(id);
var cat = el && el.closest(".menu-cat");
if (cat) setCat(cat.querySelector(".menu-cat__toggle"), true);
return el;
};
document.querySelectorAll(".cat-nav a").forEach(function (a) {
a.addEventListener("click", function () { openFor(a.getAttribute("href").slice(1)); });
});
var jump = document.getElementById("menu-jump");
if (jump) {
jump.addEventListener("change", function () {
var el = openFor(jump.value);
if (el) el.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
});
}
if (location.hash) {
var target = openFor(location.hash.slice(1));
if (target && isNarrow()) {
if (target.id !== catToggles[0].closest(".menu-cat").id && target.closest(".menu-cat")) setCat(catToggles[0], false);
requestAnimationFrame(function () { target.scrollIntoView({ behavior: "auto", block: "start" }); });
}
}
}
var isoDay = function (d) {
var p = function (n) { return (n < 10 ? "0" : "") + n; };
return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
};
var budapest = function () { return new Date(new Date().toLocaleString("en-US", { timeZone: "Europe/Budapest" })); };
var todayIso = isoDay(budapest());
document.querySelectorAll("[data-from][data-until]").forEach(function (el) {
el.hidden = todayIso < el.dataset.from || todayIso > el.dataset.until;
});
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
var special = [];
try { special = JSON.parse(badge.dataset.special || "[]"); } catch (e) { special = []; }
var hoursOn = function (date) {
var iso = isoDay(date);
for (var s = 0; s < special.length; s++) {
if (iso >= special[s].from && iso <= (special[s].to || special[s].from)) {
return special[s].hours ? special[s].hours.split("-") : null;
}
}
return hours[date.getDay()];
};
var now = budapest();
var today = hoursOn(now);
var nowMin = now.getHours() * 60 + now.getMinutes();
var txt = badge.querySelector(".open-badge__txt");
if (today && nowMin >= mins(today[0]) && nowMin < mins(today[1])) {
badge.classList.add("is-open");
txt.textContent = fill(S.open, { o: fmt(today[0]), t: fmt(today[1]) });
} else {
badge.classList.add("is-closed");
var next = null;
for (var k = 0; k < 7; k++) {
var d = (now.getDay() + k) % 7;
var h = hoursOn(new Date(now.getFullYear(), now.getMonth(), now.getDate() + k));
if (!h) continue;
if (k === 0 && nowMin < mins(h[0])) { next = [S.today, h[0]]; break; }
if (k > 0) { next = [k === 1 ? S.tomorrow : S.days[d], h[0]]; break; }
}
txt.textContent = next ? fill(S.closed, { w: next[0], t: fmt(next[1]) }) : S.closedPlain;
}
badge.classList.add("is-ready");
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
if (canHover) {
document.querySelectorAll("[data-goto]").forEach(function (a) { a.setAttribute("href", a.dataset.goto); });
}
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
var box = document.querySelector(".map");
var frame = document.createElement("iframe");
frame.src = mapLoader.dataset.mapSrc;
frame.title = mapLoader.dataset.mapTitle;
frame.referrerPolicy = "no-referrer-when-downgrade";
frame.allowFullscreen = true;
box.appendChild(frame);
box.hidden = false;
mapLoader.parentElement.hidden = true;
box.tabIndex = -1;
box.focus({ preventScroll: true });
box.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
});
}
var catLinks = document.querySelectorAll(".cat-nav a");
if (catLinks.length && "IntersectionObserver" in window) {
var linkFor = {};
catLinks.forEach(function (a) { linkFor[a.getAttribute("href").slice(1)] = a; });
var jumpSel = document.getElementById("menu-jump");
var setCurrent = function (id) {
catLinks.forEach(function (a) { a.removeAttribute("aria-current"); });
if (linkFor[id]) linkFor[id].setAttribute("aria-current", "true");
var nav = document.querySelector(".cat-nav");
if (linkFor[id] && nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: linkFor[id].offsetLeft - 20, behavior: reduced ? "auto" : "smooth" });
if (jumpSel && document.activeElement !== jumpSel && jumpSel.querySelector('option[value="' + id + '"]')) jumpSel.value = id;
};
var spy = new IntersectionObserver(
function (entries) {
entries.forEach(function (entry) {
if (entry.isIntersecting) setCurrent(entry.target.id);
});
},
{ rootMargin: "-140px 0px -70% 0px" }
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
search.addEventListener("focus", function () {
if (window.innerWidth >= 900) return;
var top = document.querySelector(".menu-layout").getBoundingClientRect().top + window.scrollY - header.offsetHeight;
if (window.scrollY < top) window.scrollTo({ top: top, behavior: "auto" });
});
aBoxes.forEach(function (b) { b.addEventListener("change", run); });
var q0 = new URLSearchParams(location.search).get("q");
if (q0) { search.value = q0; run(); }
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
})();