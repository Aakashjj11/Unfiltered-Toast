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
const state = { page: "home", mood: "all", vtype: "all", veg: "all" };
const MOODS = [
  { id: "all", label: "🍽️ All" },
  { id: "breakfast", label: "🌅 Breakfast" },
  { id: "lunch", label: "☀️ Lunch" },
  { id: "dinner", label: "🌙 Dinner" },
];
const moodCount = (mood) =>
  mood === "all" ? VIDEOS.length : VIDEOS.filter((v) => v.moods.includes(mood)).length;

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
      </div>
      <h3>${esc(shop.name)}</h3>
      ${shop.mustTry ? `<p class="meta">🍽️ Must try: <strong>${esc(shop.mustTry)}</strong></p>` : ""}
      ${shop.location ? `<p class="meta">📍 ${esc(shop.location)}</p>` : ""}
      ${shop.timing ? `<p class="meta">🕐 ${esc(shop.timing)}</p>` : ""}
      ${shop.price ? `<p class="meta">💸 ${esc(shop.price)}</p>` : ""}
      <div class="card-actions">
        <button type="button" class="btn btn-primary" data-shop="${shop.id}">View spot</button>
        ${shop.location ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">📍 Location</a>` : ""}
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
    </div>
  </article>`;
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
function renderActivity() {
  renderMoodPills();
  const moodLabel = MOODS.find((m) => m.id === state.mood)?.label.replace(/^\S+\s/, "") || "All";

  const shops = SHOPS.filter((s) =>
    (state.mood === "all" || s.meal === state.mood) &&
    (state.veg === "all" || s.type === state.veg));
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
      </div>
      <h2>${esc(shop.name)}</h2>
      ${shop.description ? `<p>${esc(shop.description)}</p>` : ""}
      ${shop.mustTry ? `<p class="meta">🍽️ Must try: <strong>${esc(shop.mustTry)}</strong></p>` : ""}
      ${shop.location ? `<p class="meta">📍 ${esc(shop.location)}</p>` : ""}
      ${shop.timing ? `<p class="meta">🕐 ${esc(shop.timing)}</p>` : ""}
      ${shop.price ? `<p class="meta">💸 ${esc(shop.price)}</p>` : ""}
      <div class="card-actions">
        <a class="btn btn-primary" href="https://www.youtube.com/watch?v=${shop.videoId}" target="_blank" rel="noopener">▶ Watch video</a>
        ${shop.location ? `<a class="btn btn-outline" href="${mapsUrl(shop.name + ", " + shop.location)}" target="_blank" rel="noopener">📍 Shop location</a>` : ""}
      </div>
      ${ratingHTML(shop)}
    </div>`;
  $("#shopDialog").showModal();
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

  renderInto("#featuredShops", SHOPS.slice(0, 3).map(shopCard).join(""));
  renderInto("#latestVideos", VIDEOS.slice(0, 6).map(videoCard).join(""));
  renderInto("#underratedShops", SHOPS.filter((s) => s.underrated).map(shopCard).join(""));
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
      renderInto("#featuredShops", SHOPS.slice(0, 3).map(shopCard).join(""));
      renderInto("#underratedShops", SHOPS.filter((s) => s.underrated).map(shopCard).join(""));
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
