/* UNFILTERED TOAST — app logic (plain JavaScript, no build step)
   Data lives in js/data.js. Ratings, feedback and newsletter
   sign-ups are saved in this browser's localStorage. */

"use strict";

/* ---------- helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  }[c]));
const fmtViews = (n) =>
  n >= 100000 ? (n / 100000).toFixed(1).replace(/\.0$/, "") + "L views"
  : n >= 1000 ? (n / 1000).toFixed(1).replace(/\.0$/, "") + "K views"
  : n + " views";

/* Original YouTube thumbnails only — HD first, safe fallback. */
const thumbHD = (id) => `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`;
const thumbFallback = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
const videoUrl = (v) =>
  v.isShort ? `https://www.youtube.com/shorts/${v.videoId}`
            : `https://www.youtube.com/watch?v=${v.videoId}`;
const mapsUrl = (place) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

const store = {
  get(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; }
    catch { return fallback; }
  },
  set(key, value) { localStorage.setItem(key, JSON.stringify(value)); },
};

let toastTimer;
function toast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 3200);
}

/* ---------- state ---------- */
const state = { page: "home", mood: "all", vtype: "all", veg: "all",
                price: "all", underratedPrice: "all" };
const PRICE_TIERS = [
  { id: "all", label: "All prices" },
  { id: "under50", label: "Under ₹50" },
  { id: "50-100", label: "₹50–100" },
  { id: "100+", label: "₹100+" },
];
/* Unknown price (priceTier: null) shows under every filter. */
const priceMatch = (shop, tier) =>
  tier === "all" || !shop.priceTier || shop.priceTier === tier;
const MOODS = [
  { id: "all", label: "🍽️ All" },
  { id: "breakfast", label: "🌅 Breakfast" },
  { id: "lunch", label: "☀️ Lunch" },
  { id: "dinner", label: "🌙 Dinner" },
];
const moodCount = (mood) =>
  mood === "all" ? VIDEOS.length : VIDEOS.filter((v) => v.moods.includes(mood)).length;

/* ---------- open now (Asia/Kolkata) ---------- */
function maduraiNow() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kolkata", weekday: "short",
    hour: "2-digit", minute: "2-digit", hour12: false,
  }).formatToParts(new Date());
  const get = (t) => parts.find((x) => x.type === t)?.value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { day, mins: Number(get("hour")) * 60 + Number(get("minute")) };
}
const toMins = (hhmm) => { const [h, m] = hhmm.split(":").map(Number); return h * 60 + m; };
const fmtTime = (hhmm) => {
  let [h, m] = hhmm.split(":").map(Number);
  const ap = h >= 12 ? "PM" : "AM"; h = h % 12 || 12;
  return m ? `${h}:${String(m).padStart(2, "0")} ${ap}` : `${h} ${ap}`;
};
function openBadge(shop) {
  if (!shop.hours) return ""; // timing not listed — show nothing, never invent
  const { open, close, days } = shop.hours;
  const now = maduraiNow();
  if (days.includes(now.day) && now.mins >= toMins(open) && now.mins < toMins(close))
    return `<span class="tag open">🟢 Open now · till ${fmtTime(close)}</span>`;
  for (let add = 0; add < 8; add++) {
    const d = (now.day + add) % 7;
    if (!days.includes(d)) continue;
    if (add === 0 && now.mins >= toMins(open)) continue; // already closed today
    const when = add === 0 ? "" : add === 1 ? "tomorrow "
      : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d] + " ";
    return `<span class="tag closed">🕐 Opens ${when}${fmtTime(open)}</span>`;
  }
  return "";
}

/* ---------- share menu ---------- */
function shareHTML(title, url) {
  const t = esc(title), u = esc(url);
  return `<span class="share-wrap">
    <button type="button" class="btn btn-outline btn-share" data-share-toggle aria-haspopup="true">↗ Share</button>
    <span class="share-menu" hidden>
      <button type="button" data-share="whatsapp" data-share-title="${t}" data-share-url="${u}">💬 WhatsApp</button>
      <button type="button" data-share="instagram" data-share-title="${t}" data-share-url="${u}">📸 Instagram (copy caption)</button>
      <button type="button" data-share="copy" data-share-title="${t}" data-share-url="${u}">🔗 Copy link</button>
    </span>
  </span>`;
}
async function copyText(text, okMsg) {
  try { await navigator.clipboard.writeText(text); }
  catch {
    const ta = document.createElement("textarea");
    ta.value = text; document.body.appendChild(ta);
    ta.select(); document.execCommand("copy"); ta.remove();
  }
  toast(okMsg);
}
function handleShare(btn) {
  const { share, shareTitle, shareUrl } = btn.dataset;
  const text = `${shareTitle} — UNFILTERED TOAST, Madurai street food`;
  if (share === "whatsapp")
    window.open(`https://wa.me/?text=${encodeURIComponent(text + "\n" + shareUrl)}`, "_blank", "noopener");
  else if (share === "instagram")
    copyText(`${text}\n${shareUrl}\n#MaduraiFood #StreetFood #UnfilteredToast`,
             "Caption copied — paste it in Instagram 📸");
  else copyText(shareUrl, "Link copied 🔗");
  btn.closest(".share-menu").hidden = true;
}

/* ---------- cards ---------- */
function ratingHTML(shop) {
  const mine = store.get("ut-ratings", {})[shop.id];
  const buttons = Array.from({ length: 10 }, (_, i) => i + 1)
    .map((n) => `<button type="button" class="rate-btn${mine === n ? " is-picked" : ""}"
        data-rate="${shop.id}:${n}" aria-label="Rate ${n} out of 10">${n}</button>`)
    .join("");
  const owner = shop.ownerRating
    ? `Crew rating: <strong>${shop.ownerRating}/10</strong>`
    : "Crew rating: coming soon";
  const yours = mine ? ` · Your rating: <strong>${mine}/10</strong>` : "";
  return `<div class="rating-box">
      <span class="rate-label">⭐ Rate this spot (1–10)</span>
      <div class="rate-row">${buttons}</div>
      <p class="rate-summary">${owner}${yours}</p>
    </div>`;
}

function shopCard(shop) {
  const mealLabel = { breakfast: "🌅 Breakfast", lunch: "☀️ Lunch", dinner: "🌙 Dinner" }[shop.meal];
  return `<article class="card tilt">
    <a class="thumb" href="https://www.youtube.com/watch?v=${shop.videoId}" target="_blank" rel="noopener">
      <img src="${thumbHD(shop.videoId)}" onerror="this.onerror=null;this.src='${thumbFallback(shop.videoId)}'"
           alt="${esc(shop.name)} — original video thumbnail" loading="lazy" />
      <span class="play">▶</span>
    </a>
    <div class="card-body">
      <div class="tags">
        <span class="tag">${mealLabel}</span>
        <span class="tag ${shop.type}">${shop.type === "veg" ? "🟢 Veg" : "🔴 Non-veg"}</span>
        ${shop.underrated ? '<span class="tag gold">◆ Underrated gem</span>' : ""}
        ${shop.ownerRating ? `<span class="tag gold">⭐ ${shop.ownerRating}/10</span>` : ""}
        ${openBadge(shop)}
      </div>
      <h3>${esc(shop.name)}</h3>
      ${shop.mustTry ? `<p class="meta">🍽️ Must try: <strong>${esc(shop.mustTry)}</strong></p>` : ""}
      ${shop.location ? `<p class="meta">📍 ${esc(shop.location)}</p>`
                       : `<p class="meta">📍 Location pin coming soon</p>`}
      ${shop.timing ? `<p class="meta">🕐 ${esc(shop.timing)}</p>` : ""}
      ${shop.price ? `<p class="meta">💸 ${esc(shop.price)}</p>` : ""}
      <div class="card-actions">
        <button type="button" class="btn btn-primary" data-shop="${shop.id}">View spot</button>
        ${shop.location ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">📍 Location</a>` : ""}
        ${shareHTML(shop.name, `https://www.youtube.com/watch?v=${shop.videoId}`)}
      </div>
      ${ratingHTML(shop)}
    </div>
  </article>`;
}

function videoCard(v) {
  return `<article class="card tilt">
    <a class="thumb" href="${videoUrl(v)}" target="_blank" rel="noopener">
      <img src="${thumbHD(v.videoId)}" onerror="this.onerror=null;this.src='${thumbFallback(v.videoId)}'"
           alt="${esc(v.title)} — original thumbnail" loading="lazy" />
      <span class="play">▶</span>
    </a>
    <div class="card-body">
      <div class="tags"><span class="tag">${v.isShort ? "⚡ Short" : "🎬 Video"}</span></div>
      <h3><a href="${videoUrl(v)}" target="_blank" rel="noopener">${esc(v.title)}</a></h3>
      <p class="meta">${fmtViews(v.views)} · ${esc(v.date)}</p>
      <div class="card-actions">${shareHTML(v.title, videoUrl(v))}</div>
    </div>
  </article>`;
}

/* ---------- featured spots slider (home) ---------- */
let featuredIndex = 0;
let featuredTimer = null;
let featuredPaused = false;

function featuredSlide(shop) {
  const mealLabel = { breakfast: "Breakfast", lunch: "Lunch", dinner: "Dinner" }[shop.meal];
  const timing = (shop.timing || "")
    .replace("Monday–Sunday", "Mon – Sun")
    .replace("Monday–Saturday", "Mon – Sat");
  const badge = openBadge(shop).replace("🟢 ", "● ").replace("🕐 ", "● ");
  return `<article class="featured-slide" data-featured-slide="${shop.id}"
      aria-label="${esc(shop.name)} — tap to view spot">
    <img src="${thumbHD(shop.videoId)}"
         onerror="this.onerror=null;this.src='${thumbFallback(shop.videoId)}'"
         alt="${esc(shop.name)} — original video thumbnail" loading="lazy" draggable="false" />
    <div class="featured-shade"></div>
    ${shop.ownerRating ? `<div class="featured-rating">
        <strong>${shop.ownerRating}<small>/10</small></strong><span>MY RATING</span></div>` : ""}
    <div class="featured-content">
      <div class="tags featured-tags">
        <span class="tag meal">${mealLabel}</span>
        <span class="tag type ${shop.type}">${shop.type === "veg" ? "Veg spot" : "Non-veg spot"}</span>
        ${badge}
      </div>
      <h3>${esc(shop.name)}</h3>
      ${shop.mustTry ? `<p class="featured-must"><span>Must try:</span> ${esc(shop.mustTry)}</p>` : ""}
      ${shop.description ? `<p class="featured-desc">${esc(shop.description)}</p>` : ""}
      ${shop.location ? `<p class="featured-meta">📍 ${esc(shop.location)}</p>`
                       : `<p class="featured-meta">📍 Location pin coming soon</p>`}
      ${timing ? `<p class="featured-meta">🕐 ${esc(timing)}</p>` : ""}
      ${shop.price ? `<p class="featured-meta">💸 ${esc(shop.price)}</p>` : ""}
      <div class="card-actions featured-actions">
        <button type="button" class="btn btn-primary" data-shop="${shop.id}">View spot</button>
        ${shop.location ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">📍 Directions</a>` : ""}
        ${shareHTML(shop.name, `https://www.youtube.com/watch?v=${shop.videoId}`)}
      </div>
    </div>
  </article>`;
}

function showFeatured(index) {
  const total = SHOPS.length;
  featuredIndex = ((index % total) + total) % total;
  const track = $("#featuredTrack");
  if (track) track.style.transform = `translateX(-${featuredIndex * 100}%)`;
  const counter = $("#featuredCounter");
  if (counter)
    counter.textContent =
      `${String(featuredIndex + 1).padStart(2, "0")} / ${String(total).padStart(2, "0")}`;
  $$("#featuredProgress button").forEach((b, i) =>
    b.classList.toggle("is-active", i === featuredIndex));
}
function startFeaturedAuto() {
  stopFeaturedAuto();
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  featuredTimer = setInterval(() => {
    if (!featuredPaused && state.page === "home" && !document.hidden &&
        !$("#shopDialog").open)
      showFeatured(featuredIndex + 1);
  }, 5000);
}
function stopFeaturedAuto() {
  if (featuredTimer) clearInterval(featuredTimer);
  featuredTimer = null;
}
function renderFeatured() {
  renderInto("#featuredTrack", SHOPS.map(featuredSlide).join(""));
  renderInto("#featuredProgress", SHOPS.map((s, i) =>
    `<button type="button" data-featured-go="${i}" aria-label="Go to ${esc(s.name)}"></button>`).join(""));
  showFeatured(featuredIndex);
}
function initFeatured() {
  renderFeatured();
  const slider = $("#featuredSlider");
  if (!slider) return;
  $("#featuredPrev").addEventListener("click", () => { showFeatured(featuredIndex - 1); startFeaturedAuto(); });
  $("#featuredNext").addEventListener("click", () => { showFeatured(featuredIndex + 1); startFeaturedAuto(); });
  slider.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { showFeatured(featuredIndex - 1); startFeaturedAuto(); }
    if (e.key === "ArrowRight") { showFeatured(featuredIndex + 1); startFeaturedAuto(); }
  });
  ["pointerenter", "focusin", "touchstart"].forEach((ev) =>
    slider.addEventListener(ev, () => { featuredPaused = true; }, { passive: true }));
  ["pointerleave", "focusout", "touchend"].forEach((ev) =>
    slider.addEventListener(ev, () => { featuredPaused = false; }, { passive: true }));

  /* swipe / drag */
  let startX = null, dragged = false;
  slider.addEventListener("pointerdown", (e) => { startX = e.clientX; dragged = false; });
  slider.addEventListener("pointermove", (e) => {
    if (startX !== null && Math.abs(e.clientX - startX) > 12) dragged = true;
  });
  slider.addEventListener("pointerup", (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 48) {
      showFeatured(featuredIndex + (dx < 0 ? 1 : -1));
      startFeaturedAuto();
    }
  });
  slider.addEventListener("click", (e) => {
    if (dragged) { dragged = false; return; } // a swipe is not a tap
    if (e.target.closest("button, a, .share-wrap")) return;
    const slide = e.target.closest("[data-featured-slide]");
    if (slide) openShop(slide.dataset.featuredSlide);
  });
  startFeaturedAuto();
}

function renderInto(sel, html) {
  const el = $(sel);
  if (el) el.innerHTML = html;
  bindTilt();
}

/* ---------- navigation ---------- */
function showPage(page) {
  state.page = page;
  $$(".page").forEach((p) => p.classList.toggle("is-active", p.id === `page-${page}`));
  $$(".nav-tab").forEach((t) => t.classList.toggle("is-active", t.dataset.nav === page));
  window.scrollTo({ top: 0, behavior: "smooth" });
  if (page === "home" && foodMap) setTimeout(() => foodMap.invalidateSize(), 60);
  observeReveals();
}
function gotoMood(mood) {
  state.mood = mood;
  state.veg = "all";
  $$("#vegPills .pill").forEach((p) => p.classList.toggle("is-active", p.dataset.veg === "all"));
  renderActivity();
  showPage("activity");
}

/* ---------- activity ---------- */
function renderMoodPills() {
  renderInto("#moodPills", MOODS.map((m) =>
    `<button type="button" class="pill${state.mood === m.id ? " is-active" : ""}" data-mood="${m.id}">
       ${m.label}<span class="count">${moodCount(m.id)}</span></button>`).join(""));
}
function renderPricePills(sel, current, attr) {
  renderInto(sel, PRICE_TIERS.map((t) =>
    `<button type="button" class="pill${current === t.id ? " is-active" : ""}" data-${attr}="${t.id}">${t.label}</button>`).join(""));
}
function renderUnderrated() {
  renderPricePills("#underratedPricePills", state.underratedPrice, "uprice");
  const shops = SHOPS.filter((s) => s.underrated && priceMatch(s, state.underratedPrice));
  renderInto("#underratedShops", shops.map(shopCard).join(""));
  $("#underratedEmpty").hidden = shops.length > 0;
}
function renderActivity() {
  renderMoodPills();
  renderPricePills("#pricePills", state.price, "price");
  const moodLabel = MOODS.find((m) => m.id === state.mood)?.label.replace(/^\S+\s/, "") || "All";

  const shops = SHOPS.filter((s) =>
    (state.mood === "all" || s.meal === state.mood) &&
    (state.veg === "all" || s.type === state.veg) &&
    priceMatch(s, state.price));
  $("#moodSpotsTitle").textContent =
    state.mood === "all" ? "All spots" : `${moodLabel} spots`;
  renderInto("#moodShops", shops.map(shopCard).join(""));
  $("#moodShopsEmpty").hidden = shops.length > 0;

  const videos = VIDEOS.filter((v) =>
    (state.mood === "all" || v.moods.includes(state.mood)) &&
    (state.vtype === "all" || (state.vtype === "short") === v.isShort));
  $("#moodVideosTitle").textContent =
    `${state.mood === "all" ? "All" : moodLabel} uploads (${videos.length})`;
  renderInto("#activityVideos", videos.map(videoCard).join(""));
  $("#activityEmpty").hidden = videos.length > 0;
}

/* ---------- shop dialog ---------- */
function openShop(id) {
  const shop = SHOPS.find((s) => s.id === id);
  if (!shop) return;
  $("#dialogContent").innerHTML = `
    <img class="hero-img" src="${thumbHD(shop.videoId)}"
         onerror="this.onerror=null;this.src='${thumbFallback(shop.videoId)}'"
         alt="${esc(shop.name)} — original video thumbnail" />
    <div class="dialog-body">
      <div class="tags">
        <span class="tag">${esc(shop.meal)}</span>
        <span class="tag ${shop.type}">${shop.type === "veg" ? "🟢 Veg" : "🔴 Non-veg"}</span>
        ${shop.underrated ? '<span class="tag gold">◆ Underrated gem</span>' : ""}
        ${shop.ownerRating ? `<span class="tag gold">⭐ ${shop.ownerRating}/10</span>` : ""}
        ${openBadge(shop)}
      </div>
      <h2>${esc(shop.name)}</h2>
      ${shop.description ? `<p>${esc(shop.description)}</p>` : ""}
      ${shop.mustTry ? `<p class="meta">🍽️ Must try: <strong>${esc(shop.mustTry)}</strong></p>` : ""}
      ${shop.location ? `<p class="meta">📍 ${esc(shop.location)}</p>`
                       : `<p class="meta">📍 Location pin coming soon</p>`}
      ${shop.timing ? `<p class="meta">🕐 ${esc(shop.timing)}</p>` : ""}
      ${shop.price ? `<p class="meta">💸 ${esc(shop.price)}</p>` : ""}
      <div class="card-actions">
        <a class="btn btn-primary" href="https://www.youtube.com/watch?v=${shop.videoId}" target="_blank" rel="noopener">▶ Watch video</a>
        ${shop.location ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">📍 Directions</a>` : ""}
        ${shareHTML(shop.name, `https://www.youtube.com/watch?v=${shop.videoId}`)}
      </div>
      ${ratingHTML(shop)}
    </div>`;
  $("#shopDialog").showModal();
}

/* ---------- Madurai food map (Leaflet + OpenStreetMap) ---------- */
let foodMap = null;
const mapMarkers = {};
function renderMapList() {
  let pin = 0;
  renderInto("#mapList", SHOPS.map((shop) => {
    const hasPin = Boolean(shop.coords);
    if (hasPin) pin += 1;
    const directions = shop.location
      ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">🧭 Directions</a>` : "";
    return `<li class="map-item${hasPin ? "" : " no-pin"}" ${hasPin ? `data-map-shop="${shop.id}"` : ""}>
      <span class="pin-no">${hasPin ? pin : "…"}</span><h3>${esc(shop.name)}</h3>
      <p class="meta">${shop.location ? "📍 " + esc(shop.location) : "📍 Pin coming soon — exact location to be added"}
        ${shop.ownerRating ? ` · ⭐ ${shop.ownerRating}/10` : ""}</p>
      <p class="meta">${openBadge(shop)}</p>
      <div class="card-actions">
        <button type="button" class="btn btn-primary" data-shop="${shop.id}">View spot</button>
        ${directions}
      </div>
    </li>`;
  }).join(""));
}
function initMap() {
  renderMapList(); // list always works, even if the map CDN/tiles fail
  const el = $("#foodMap");
  if (!window.L) {
    el.innerHTML = `<p class="empty-note" style="margin:16px">🗺️ Map couldn't load (offline?) — use the spot list and Directions links beside it.</p>`;
    return;
  }
  try {
    foodMap = L.map(el, { scrollWheelZoom: false }).setView([9.9185, 78.1185], 14);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    }).addTo(foodMap);
    let pin = 0;
    SHOPS.filter((s) => s.coords).forEach((shop) => {
      pin += 1;
      const icon = L.divIcon({ className: "map-pin-icon", html: String(pin),
                               iconSize: [30, 30], iconAnchor: [15, 15] });
      mapMarkers[shop.id] = L.marker([shop.coords.lat, shop.coords.lng], { icon })
        .addTo(foodMap)
        .bindPopup(`<strong>${esc(shop.name)}</strong><br>${esc(shop.mustTry || "")}` +
          (shop.ownerRating ? `<br>⭐ ${shop.ownerRating}/10` : ""));
    });
    $("#mapNote").textContent = "Pins are approximate area locations — tap Directions for the exact route.";
  } catch {
    el.innerHTML = `<p class="empty-note" style="margin:16px">🗺️ Map couldn't load — use the spot list and Directions links beside it.</p>`;
  }
}
function focusMapShop(id) {
  $$(".map-item").forEach((li) =>
    li.classList.toggle("is-active", li.dataset.mapShop === id));
  const shop = SHOPS.find((s) => s.id === id);
  if (foodMap && shop?.coords) {
    foodMap.flyTo([shop.coords.lat, shop.coords.lng], 16);
    mapMarkers[id]?.openPopup();
  }
}

/* ---------- effects ---------- */
function bindTilt() {
  if (window.matchMedia("(hover: none)").matches) return;
  $$(".card.tilt:not([data-tilt-bound])").forEach((card) => {
    card.dataset.tiltBound = "1";
    card.addEventListener("pointermove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform =
        `perspective(800px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-4px)`;
    });
    card.addEventListener("pointerleave", () => { card.style.transform = ""; });
  });
}
const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((e) => e.isIntersecting && e.target.classList.add("in")),
  { threshold: 0.12 });
function observeReveals() { $$(".reveal:not(.in)").forEach((el) => revealObserver.observe(el)); }

/* ---------- feedback ---------- */
function renderFeedback() {
  const items = store.get("ut-feedback", []);
  renderInto("#feedbackList", items.length
    ? items.slice().reverse().map((f) =>
        `<div class="feedback-item"><strong>${esc(f.name)}</strong>
           <small>· ${esc(f.when)}</small><p>${esc(f.message)}</p></div>`).join("")
    : `<p class="empty-note">No feedback yet in this browser — be the first!</p>`);
}

/* ---------- init ---------- */
function init() {
  $("#subscribeBtn").href = CHANNEL.subscribeUrl;
  $("#footerSubscribe").href = CHANNEL.subscribeUrl;
  $("#footerChannel").href = CHANNEL.channelUrl;
  $("#year").textContent = new Date().getFullYear();
  $("#activityBadge").textContent = VIDEOS.length;
  $("#underratedBadge").textContent = SHOPS.filter((s) => s.underrated).length;

  $("#welcomeText").textContent =
    `Hidden Madurai spots, small shops with big stories. ${CHANNEL.profile}`;
  $("#profileText").textContent = `“${CHANNEL.motto}” — ${CHANNEL.profile}`;

  const totalViews = VIDEOS.reduce((sum, v) => sum + v.views, 0);
  renderInto("#statsStrip", `
    <div class="stat"><strong>${VIDEOS.length}</strong><span>uploads & counting</span></div>
    <div class="stat"><strong>${SHOPS.length}</strong><span>spots pinned</span></div>
    <div class="stat"><strong>${fmtViews(totalViews).replace(" views", "")}</strong><span>total views</span></div>
    <div class="stat"><strong>1–10</strong><span>honest ratings</span></div>`);

  const dishes = ["PANEER DOSA", "MUSHROOM KALAN DOSA", "KOTHU PAROTTA", "CHICKEN ATHO",
    "MUTTON NALLI", "KARI DOSA", "₹10 IDLI", "FRUIT SALAD", "EGG BEJO", "VEN PONGAL"];
  const marquee = dishes.map((d) => `&nbsp;✦&nbsp; ${d}`).join("");
  $("#marqueeTrack").innerHTML = `<span>${marquee}</span><span>${marquee}</span>`;

  renderInto("#heroFan", VIDEOS.slice(0, 4).map((v) =>
    `<img src="${thumbHD(v.videoId)}" onerror="this.onerror=null;this.src='${thumbFallback(v.videoId)}'" alt="" />`).join(""));

  initFeatured();
  renderInto("#latestVideos", VIDEOS.slice(0, 6).map(videoCard).join(""));
  renderUnderrated();
  initMap();
  renderActivity();
  renderFeedback();

  renderInto("#crewGrid", CREW.map((c) => `
    <article class="crew-card">
      <div class="avatar">${esc(c.name.split(" ").map((w) => w[0]).slice(0, 2).join(""))}</div>
      <p class="role">${esc(c.role.toUpperCase())}</p>
      <h3>${esc(c.name)}</h3>
      <p class="meta">${esc(c.detail)}</p>
    </article>`).join(""));

  $("#contactArea").innerHTML = CONTACT_EMAIL
    ? `<a class="btn btn-primary" href="mailto:${esc(CONTACT_EMAIL)}?subject=${encodeURIComponent("Hello UNFILTERED TOAST")}">✉️ Contact via Gmail</a>
       <span class="meta"> ${esc(CONTACT_EMAIL)}</span>`
    : `<span class="empty-note" style="display:inline-block">✉️ Contact email coming soon — set <code>CONTACT_EMAIL</code> in <code>js/data.js</code> to enable the Gmail button.</span>`;

  /* events (delegated, so re-rendered cards keep working) */
  document.addEventListener("click", (e) => {
    const shareBtn = e.target.closest("[data-share]");
    if (shareBtn) { handleShare(shareBtn); return; }
    const shareToggle = e.target.closest("[data-share-toggle]");
    if (shareToggle) {
      const menu = shareToggle.parentElement.querySelector(".share-menu");
      const wasHidden = menu.hidden;
      $$(".share-menu").forEach((m) => { m.hidden = true; });
      menu.hidden = !wasHidden;
      return;
    }
    if (!e.target.closest(".share-wrap"))
      $$(".share-menu").forEach((m) => { m.hidden = true; });
    const price = e.target.closest("[data-price]");
    if (price) { state.price = price.dataset.price; renderActivity(); return; }
    const uprice = e.target.closest("[data-uprice]");
    if (uprice) { state.underratedPrice = uprice.dataset.uprice; renderUnderrated(); return; }
    const goSlide = e.target.closest("[data-featured-go]");
    if (goSlide) { showFeatured(Number(goSlide.dataset.featuredGo)); startFeaturedAuto(); return; }
    const mapItem = e.target.closest("[data-map-shop]");
    if (mapItem && !e.target.closest("button, a")) { focusMapShop(mapItem.dataset.mapShop); return; }
    const nav = e.target.closest("[data-nav]");
    if (nav) { e.preventDefault(); showPage(nav.dataset.nav); return; }
    const mood = e.target.closest("[data-goto-mood]");
    if (mood) { gotoMood(mood.dataset.gotoMood); return; }
    const moodPill = e.target.closest("[data-mood]");
    if (moodPill) { state.mood = moodPill.dataset.mood; renderActivity(); return; }
    const vtype = e.target.closest("[data-vtype]");
    if (vtype) {
      state.vtype = vtype.dataset.vtype;
      $$("#typePills .pill").forEach((p) => p.classList.toggle("is-active", p === vtype));
      renderActivity(); return;
    }
    const veg = e.target.closest("[data-veg]");
    if (veg) {
      state.veg = veg.dataset.veg;
      $$("#vegPills .pill").forEach((p) => p.classList.toggle("is-active", p === veg));
      renderActivity(); return;
    }
    const shopBtn = e.target.closest("[data-shop]");
    if (shopBtn) { openShop(shopBtn.dataset.shop); return; }
    const rate = e.target.closest("[data-rate]");
    if (rate) {
      const [id, n] = rate.dataset.rate.split(":");
      const ratings = store.get("ut-ratings", {});
      ratings[id] = Number(n);
      store.set("ut-ratings", ratings);
      toast(`Thanks! You rated this spot ${n}/10 ⭐`);
      renderFeatured();
      renderUnderrated();
      renderActivity();
      if ($("#shopDialog").open) openShop(id);
    }
  });

  $("#whereTonightBtn").addEventListener("click", () => gotoMood("dinner"));
  $("#dialogClose").addEventListener("click", () => $("#shopDialog").close());
  $("#shopDialog").addEventListener("click", (e) => {
    if (e.target === e.currentTarget) e.currentTarget.close();
  });

  $("#feedbackForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const items = store.get("ut-feedback", []);
    items.push({
      name: $("#fbName").value.trim(),
      message: $("#fbMessage").value.trim(),
      when: new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    });
    store.set("ut-feedback", items);
    e.target.reset();
    $("#feedbackNote").textContent = "Thanks! Your feedback is saved in this browser. 🙏";
    toast("Feedback saved 💬");
    renderFeedback();
  });

  $("#newsletterForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const email = $("#newsletterEmail").value.trim();
    const subs = store.get("ut-newsletter", []);
    if (!subs.includes(email)) subs.push(email);
    store.set("ut-newsletter", subs);
    e.target.reset();
    $("#newsletterNote").textContent = "You're in! Welcome to the Toast Letter 🍞";
    toast("Subscribed to the Toast Letter 🍞");
  });

  const topBtn = $("#backToTop");
  window.addEventListener("scroll", () =>
    topBtn.classList.toggle("show", window.scrollY > 600), { passive: true });
  topBtn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

  observeReveals();
}

document.addEventListener("DOMContentLoaded", init);
