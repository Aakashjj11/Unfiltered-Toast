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
  "Vanakkam, welcome to the family" intro, channel stats, featured spots,
  latest uploads, our culture, and the Toast Letter email signup.
- **Activity** — every upload in one feed with a **"What's your mood?"** filter
  (All / 🌅 Breakfast / ☀️ Lunch / 🌙 Dinner) plus an All / Videos / Shorts
  toggle. Picking a mood shows that meal's spots (with 🟢 veg / 🔴 non-veg
  filter) and its videos.
- **Underrated shops** — hidden Madurai gems that deserve a bigger queue.
- **Shop cards & detail popup** — original YouTube thumbnail (HD), must-try
  dish, location with Google Maps link, timing, price, watch-video link and a
  **1–10 rating** control.
- **Feedback** form and **Toast Letter** signup.
- **About / Profile** — meet the crew, channel profile summary, contact via
  Gmail, downloadable logo & banner.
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
├── assets/
│   ├── logo.png        # Channel logo (800×800)
│   └── banner.jpg      # Channel banner (2560×1440)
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
