// Liens du site. Laisser "" tant que le lien n'existe pas.
// discord  : vide = bouton caché.
// youtube  : vide = le lecteur utilise trailer.mp4. Sinon, l'adresse de la vidéo YouTube.
// download : vide = bouton désactivé « Bientôt ». Sinon, vrai lien, et la question « Où le télécharger ? » disparaît.
const LINKS = { discord: "https://discord.gg/X7NYfQdmn", youtube: "https://youtu.be/hBiDLVZHlAs", download: "" };

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const calm = matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Langues ---------- */
const HTML_LANG = { fr: "fr", en: "en", es: "es", pt: "pt-BR", it: "it", ru: "ru", ja: "ja", zh: "zh-Hans" };
const texts = $$("[data-t]");
const read = (el) => (el.dataset.a ? el.getAttribute(el.dataset.a) : el.innerHTML);
// L'anglais est celui de la page : il n'est écrit qu'une fois.
I18N.en = Object.fromEntries(texts.map((el) => [el.dataset.t, read(el)]));

function store(value) {
  try {
    if (value) localStorage.setItem("lang", value);
    return localStorage.getItem("lang");
  } catch { return null; }
}
function pickLang() {
  const asked = [new URLSearchParams(location.search).get("lang"), store(), ...(navigator.languages || [navigator.language])];
  return asked.map((l) => (l || "").toLowerCase().split("-")[0]).find((l) => Object.hasOwn(HTML_LANG, l)) || "en";
}
function setLang(lang) {
  document.documentElement.lang = HTML_LANG[lang];
  for (const el of texts) {
    const text = I18N[lang][el.dataset.t] ?? I18N.en[el.dataset.t];
    if (el.dataset.a) el.setAttribute(el.dataset.a, text);
    else el.innerHTML = text;
  }
  for (const a of $$("[data-lang]")) {
    if (a.dataset.lang === lang) { a.setAttribute("aria-current", "true"); $("#lang-now").textContent = a.textContent; }
    else a.removeAttribute("aria-current");
  }
  const extra = { ja: "Noto+Serif+JP:wght@900&family=Noto+Sans+JP:wght@400;600", zh: "Noto+Serif+SC:wght@900&family=Noto+Sans+SC:wght@400;600" }[lang];
  if (extra && !$(`#font-${lang}`)) {
    const link = Object.assign(document.createElement("link"), { id: `font-${lang}`, rel: "stylesheet", href: `https://fonts.googleapis.com/css2?family=${extra}&display=swap` });
    document.head.append(link);
  }
}
setLang(pickLang());

const langMenu = $("#lang");
for (const a of $$("[data-lang]")) a.addEventListener("click", (e) => {
  e.preventDefault();
  const lang = a.dataset.lang;
  store(lang);
  setLang(lang);
  const url = new URL(location.href);
  url.searchParams.set("lang", lang);
  try { history.replaceState(null, "", url); } catch { /* page ouverte depuis le disque */ }
  langMenu.open = false;
  langMenu.firstElementChild.focus();
  layout();
});
document.addEventListener("click", (e) => { if (!langMenu.contains(e.target)) langMenu.open = false; });
langMenu.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { langMenu.open = false; langMenu.firstElementChild.focus(); }
});

/* ---------- Liens ---------- */
const discord = $("[data-link=discord]");
if (LINKS.discord) { discord.href = LINKS.discord; discord.hidden = false; }
const download = $("[data-link=download]");
if (LINKS.download) {
  download.href = LINKS.download;
  download.removeAttribute("aria-disabled");
  download.querySelector("em").remove();
  $("#faq-download").remove();
}

/* ---------- Trailer ---------- */
const player = $("#player");
const loop = $("#loop");
const youtubeId = LINKS.youtube.match(/(?:v=|youtu\.be\/|embed\/|shorts\/)([\w-]{11})/)?.[1];
let loopPaused = false;
$("#play").addEventListener("click", (e) => {
  if (!player.showModal) return;
  e.preventDefault();
  let media;
  if (youtubeId) {
    media = document.createElement("iframe");
    media.src = `https://www.youtube-nocookie.com/embed/${youtubeId}?autoplay=1&rel=0`;
    media.allow = "autoplay; fullscreen; encrypted-media";
    media.referrerPolicy = "strict-origin-when-cross-origin";
    media.allowFullscreen = true;
    media.title = player.getAttribute("aria-label");
  } else {
    media = document.createElement("video");
    Object.assign(media, { src: "trailer.mp4?v=2", poster: "img/miniature.jpg?v=2", controls: true, autoplay: true, playsInline: true });
  }
  $("#screen").replaceChildren(media);
  loop.pause();
  player.showModal();
});
$("#close").addEventListener("click", () => player.close());
player.addEventListener("click", (e) => { if (e.target === player || e.target.id === "screen") player.close(); });
player.addEventListener("close", () => {
  $("#screen").replaceChildren();
  if (!loopPaused && loop.src) loop.play().catch(() => {});
});

/* ---------- Vidéo de fond : facultative, l'image reste dessous ---------- */
const motion = $("#motion");
if (!calm.matches && !navigator.connection?.saveData) {
  loop.addEventListener("playing", () => { loop.classList.add("on"); motion.hidden = false; });
  loop.src = loop.dataset.src;
  loop.play().catch(() => {});
  motion.addEventListener("click", () => {
    loopPaused = !loopPaused;
    motion.classList.toggle("paused", loopPaused);
    if (loopPaused) loop.pause(); else loop.play().catch(() => {});
  });
  new IntersectionObserver(([entry]) => {
    if (loopPaused || player.open) return;
    if (entry.isIntersecting) loop.play().catch(() => {}); else loop.pause();
  }).observe($(".hero"));
}

/* ---------- Défilement : en-tête et galerie ---------- */
const bar = $("#bar");
const places = $("#places");
const track = $("#track");
const reel = $("#reel");
const gauge = $("#gauge");
const wide = matchMedia("(min-width: 900px) and (min-height: 560px) and (pointer: fine)");
let travel = 0;
function layout() {
  const pinned = wide.matches && !calm.matches;
  places.classList.toggle("pinned", pinned);
  reel.style.transform = "";
  track.tabIndex = pinned ? -1 : 0;
  travel = pinned ? reel.scrollWidth - innerWidth : 0;
  places.style.height = pinned ? `${travel + innerHeight}px` : "";
  onScroll();
}
function onScroll() {
  bar.classList.toggle("solid", scrollY > 40);
  let p;
  if (travel) {
    p = Math.min(1, Math.max(0, -places.getBoundingClientRect().top / travel));
    reel.style.transform = `translate3d(${-p * travel}px,0,0)`;
  } else {
    p = track.scrollLeft / Math.max(1, track.scrollWidth - track.clientWidth);
  }
  gauge.style.transform = `scaleX(${p})`;
  places.style.setProperty("--p", p);
}
let queued = false;
const queue = () => {
  if (queued) return;
  queued = true;
  requestAnimationFrame(() => { queued = false; onScroll(); });
};
addEventListener("scroll", queue, { passive: true });
track.addEventListener("scroll", queue, { passive: true });
addEventListener("resize", layout);
addEventListener("load", layout);
document.fonts?.ready.then(layout);
wide.addEventListener("change", layout);
calm.addEventListener("change", layout);
layout();

/* ---------- La troupe ---------- */
const cast = [...$("#cast").children];
function openCast(li) {
  for (const other of cast) {
    other.classList.toggle("open", other === li);
    other.querySelector("button").setAttribute("aria-expanded", String(other === li));
  }
}
for (const li of cast) {
  li.addEventListener("click", () => openCast(li));
  li.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") openCast(li); });
  li.querySelector("button").addEventListener("focus", () => openCast(li));
}

/* ---------- 2D / 3D ---------- */
const curtain = $("#curtain");
const slider = $("#slider");
slider.addEventListener("input", () => curtain.style.setProperty("--x", `${slider.value}%`));
for (const tab of $$("[data-place]")) tab.addEventListener("click", () => {
  for (const other of $$("[data-place]")) other.setAttribute("aria-pressed", String(other === tab));
  for (const pair of $$("[data-pair]")) pair.hidden = pair.dataset.pair !== tab.dataset.place;
});

/* ---------- Lueur qui suit la souris ---------- */
if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) {
  const glow = $("#glow");
  let x = 0, y = 0, tx = 0, ty = 0, running = false;
  const step = () => {
    x += (tx - x) * 0.12;
    y += (ty - y) * 0.12;
    glow.style.transform = `translate3d(${x}px,${y}px,0)`;
    document.documentElement.style.setProperty("--mx", (x / innerWidth - 0.5).toFixed(3));
    running = Math.abs(tx - x) + Math.abs(ty - y) > 0.5;
    if (running) requestAnimationFrame(step);
  };
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    glow.classList.add("on");
    if (!running) { running = true; requestAnimationFrame(step); }
  }, { passive: true });
}
