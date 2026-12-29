# 🍞 UNFILTERED TOAST

**Madurai tastes better unfiltered.** Real food. Honest opinions. Madurai first —
hidden tiffin spots, night dosa stalls & 1–10 ratings.

Official website of the [UNFILTERED TOAST YouTube channel](https://www.youtube.com/channel/UC6Mm5TLZbplBDqpzHb-l0rA):
Madurai street-food spots with locations, timings, must-try dishes and honest
1–10 ratings. *"I Cook, When i get Bored."*

> **Note:** This is a clean standalone replica of the live UNFILTERED TOAST site,
> rebuilt in plain HTML/CSS/JavaScript so it can be opened in VS Code, pushed to
> GitHub and hosted anywhere (e.g. GitHub Pages). It is not the internal source
> of the hosted Muse space.

## ✨ Features

- **Home** — hero with floating original video thumbnails, dish marquee,
  "Vanakkam, welcome to the family" intro, channel stats, a big
  **Featured spots slider** (all 6 spots, auto-advancing with arrows,
  swipe, progress segments and a 01 / 06 counter — each slide shows the
  original HD thumbnail, MY RATING badge, meal/veg/open-now pills,
  must-try dish, location and timing; tap a slide for the spot popup),
  latest uploads, our culture, and the Toast Letter email signup.
- **Activity** — every upload in one feed with a **"What's your mood?"** filter
  (All / 🌅 Breakfast / ☀️ Lunch / 🌙 Dinner), an All / Videos / Shorts
  toggle, and a **💸 price filter** (Under ₹50 / ₹50–100 / ₹100+) for spots.
  Picking a mood shows that meal's spots (with 🟢 veg / 🔴 non-veg filter) —
  including the ₹10 idli / ₹30 dosa **breakfast tiffin spot** — and its videos.
- **🗺️ Madurai food map** (home page) — spots pinned around the Meenakshi
  Temple side of Madurai with numbered pins synced to a spot list and a
  **Directions** link per spot (Leaflet + OpenStreetMap via CDN; if the
  map can't load, the list + Directions links still work). The breakfast
  tiffin spot shows "pin coming soon" until its exact location is added.
- **Share buttons** on every spot and video — WhatsApp, Instagram
  (copies a ready caption, since Instagram has no web share URL) and
  copy-link.
- **Live "Open now / Opens 7 PM" badges** in Madurai (Asia/Kolkata) time,
  computed from each shop's timings. Shops with no listed timing show no
  badge — timings are never guessed.
- **Owner 1–10 rating on every shop card** and in the detail popup.
- **Underrated shops** — hidden Madurai gems that deserve a bigger queue,
  with the same 💸 price filter.
- **Shop cards & detail popup** — original YouTube thumbnail (HD), must-try
  dish, location with Google Maps link, timing, price, watch-video link and a
  **1–10 rating** control.
- **Feedback** form and **Toast Letter** signup.
- **About / Profile** — meet the crew, channel profile summary, contact via
  Gmail, downloadable logo & banner (flat UT monogram branding).
- **"Where to eat tonight?"** button jumps straight to Activity with the
  Dinner mood preselected.
- Medium food-coloured theme (toasted sand, cocoa, tomato-chilli, turmeric,
  banana leaf), pill buttons, big headlines, mono labels, scroll-reveal and
  3D-tilt cards. Fully responsive, no build step.

## 🛠 Tech stack

- HTML5, CSS3, vanilla JavaScript (ES6+) — **no frameworks, no build step**
- Google Fonts (Archivo, Inter, JetBrains Mono)
- Original YouTube thumbnails via `i.ytimg.com` (HD `maxresdefault`, with
  `hqdefault` fallback) — no AI images in video/shop sections
- [Leaflet](https://leafletjs.com) + OpenStreetMap tiles via CDN for the
  food map (needs internet; graceful list fallback if it fails)
- `localStorage` for ratings, feedback and newsletter sign-ups (see below)

## 📁 Folder structure

```
unfiltered-toast/
├── index.html          # Page structure (Home / Activity / Underrated / Feedback / About)
├── css/
│   └── styles.css      # Food-coloured theme, layout, animations
├── js/
│   ├── data.js         # ✏️ EDIT ME: shops, videos, crew, contact email
│   └── app.js          # Rendering, filters, ratings, forms
├── logo.svg            # UT monogram logo (vector, used in header/favicon)
├── logo.png            # Channel logo (800×800, YouTube profile)
├── banner.svg          # Designer banner (vector, shown on About page)
├── banner.jpg          # Channel banner (2560×1440, YouTube upload)
├── README.md
├── LICENSE
└── .gitignore
```

## ▶️ Run it in VS Code

1. Unzip `unfiltered-toast-vscode.zip` (if you received it as a zip).
2. Open VS Code → **File → Open Folder…** → select the `unfiltered-toast` folder.
3. Run it either way:
   - **Live Server (easiest):** install the *Live Server* extension
     (by Ritwick Dey) from the Extensions panel, then right-click
     `index.html` → **Open with Live Server**. It opens at
     `http://127.0.0.1:5500` and auto-reloads when you save.
   - **Python:** open the VS Code terminal (`` Ctrl+` ``) and run
     ```bash
     python3 -m http.server 5173
     ```
     then open <http://localhost:5173> in your browser.

> Opening `index.html` directly by double-clicking also works, but a local
> server is recommended so everything behaves exactly like the hosted site.

## 🚀 Push it to GitHub

1. On [github.com](https://github.com), create a **new empty repository** named
   `unfiltered-toast` — do **not** tick "Add a README file" (this project
   already has one).
2. In the VS Code terminal, inside the `unfiltered-toast` folder, run:

   ```bash
   git init
   git add .
   git commit -m "Initial commit: UNFILTERED TOAST website"
   git branch -M main
   git remote add origin https://github.com/Aakashjjj1/unfiltered-toast.git
   git push -u origin main
   ```

   Replace `Aakashjjj1` / `unfiltered-toast` with your GitHub username and
   repo name if they differ. GitHub may ask you to sign in the first time —
   follow the browser prompt (or use a personal access token as the password).

3. Future changes: edit files, then
   ```bash
   git add .
   git commit -m "Describe your change"
   git push
   ```

   For example, to publish this update (food map, share buttons,
   open-now badges, price filter, breakfast spot) to your existing repo:

   ```bash
   git add .
   git commit -m "Add food map, share buttons, open-now badges and price filter"
   git push
   ```

## 🌐 Deploy free with GitHub Pages

1. Push the repo (steps above).
2. On GitHub, open the repo → **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a branch**.
4. Branch: **`main`**, folder: **`/ (root)`** → **Save**.
5. After a minute your site is live at
   `https://Aakashjjj1.github.io/unfiltered-toast/`
   (replace with your username/repo).

## ✏️ Editing content

Everything editable lives in **`js/data.js`** — save and refresh, no build:

- **Contact email:** set `CONTACT_EMAIL = "you@gmail.com";` at the top to
  enable the "Contact via Gmail" button on the About page (it is empty by
  default, and the button area shows a friendly placeholder until set).
- **Add a shop:** copy any object in `SHOPS` and change the fields —
  `meal` is `"breakfast" | "lunch" | "dinner"`, `type` is `"veg" | "nonveg"`,
  `ownerRating` is `1–10` or `null`, and `videoId` is the YouTube video ID
  (the part after `watch?v=` or `shorts/`). The HD thumbnail is fetched
  automatically from the original video.
- **Owner ratings:** Mayandi Mutton Stall **9/10 is Aakash's own rating**.
  The other scores in `js/data.js` are **starter scores** (set so no card
  looks empty) — replace each `ownerRating` with Aakash's real rating.
- **Map pins:** each shop's `coords: { lat, lng }` in `js/data.js` places
  its numbered pin. Current pins are **approximate area locations** —
  right-click the exact spot in Google Maps, copy the coordinates, and
  paste them in. Set `coords: null` for "pin coming soon" (the breakfast
  tiffin spot is waiting for its exact location).
- **Price tiers:** `priceTier` is `"under50" | "50-100" | "100+"`, used by
  the price filter. Set it to `null` if the price is unknown — the shop
  then shows under **every** price filter instead of disappearing.
- **Open-now badges:** `hours: { open: "19:00", close: "23:00", days: [1,2,3,4,5,6] }`
  (24h Madurai time; days use JS numbering, 0 = Sunday … 6 = Saturday).
  Set `hours: null` when timing isn't known — no badge is shown.
- **Add a video:** copy any object in `VIDEOS` (newest first), set `isShort`,
  `views`, `date`, and `moods` (which mood filters it appears in).
- **Crew / channel text:** edit `CREW` and `CHANNEL`.

## 💾 About ratings, feedback & newsletter (localStorage vs database)

On the live hosted site these features are saved in a database. In this
standalone version they are saved in the visitor's browser via
`localStorage` (`ut-ratings`, `ut-feedback`, `ut-newsletter`), so:

- Ratings/feedback/sign-ups work instantly with zero setup, but are stored
  **per browser** — other visitors won't see them, and clearing browser data
  removes them.
- To make them shared/public later, connect a free backend and swap the
  `store.get/set` calls in `js/app.js` for API calls. Good options:
  [Supabase](https://supabase.com), [Firebase](https://firebase.google.com)
  (Firestore), or a small serverless function (Cloudflare Workers / Vercel).
  The form handlers in `app.js` are the only places that need to change.

## 👥 Credits

- **Hari Raja P** — Owner
- **Aakash J J** — Crew

B.E. ECE graduates from **Madurai, Tamil Nadu** 🇮🇳

## 📄 License

MIT — see [LICENSE](LICENSE). Video thumbnails and channel branding belong to
UNFILTERED TOAST.
