/* ============================================================
   UNFILTERED TOAST — site data
   Edit this file to update shops, videos and contact details.
   No build step needed: save the file and refresh the browser.
   ============================================================ */

// TODO: add your Gmail here to enable the "Contact via Gmail" button.
// Example: const CONTACT_EMAIL = "unfilteredtoast@gmail.com";
const CONTACT_EMAIL = "";

const CHANNEL = {
  name: "UNFILTERED TOAST",
  tagline: "Madurai Street Food",
  channelId: "UC6Mm5TLZbplBDqpzHb-l0rA",
  channelUrl: "https://www.youtube.com/channel/UC6Mm5TLZbplBDqpzHb-l0rA",
  subscribeUrl:
    "https://www.youtube.com/channel/UC6Mm5TLZbplBDqpzHb-l0rA?sub_confirmation=1",
  motto: "I Cook, When i get Bored",
  profile:
    "I'm here to explore new places, discover hidden food spots, try famous street foods and, most importantly, enjoy every bite along the way! From small roadside shops to popular food destinations, I love discovering places that serve amazing food and have a story of their own. No fancy reviews, no scripted reactions — just real food, honest opinions and exciting food adventures!",
};

const CREW = [
  { name: "Hari Raja P", role: "Owner", detail: "B.E. ECE graduate · Madurai" },
  { name: "Aakash J J", role: "Crew", detail: "B.E. ECE graduate · Madurai" },
];

/* Shops — meal: "breakfast" | "lunch" | "dinner"
   type: "veg" | "nonveg" · ownerRating: 1–10 or null (not set yet)
   priceTier: "under50" | "50-100" | "100+" | null
     (null = price unknown: the shop shows under every price filter,
      so it never disappears by mistake)
   hours: { open: "19:00", close: "23:00", days: [1,2,3,4,5,6] } in
     24h Madurai time, days use JS numbering (0=Sun … 6=Sat);
     null = timing not listed (no Open-now badge is shown)
   coords: { lat, lng } for the food map, or null = "pin coming soon".
     Coordinates below are APPROXIMATE area pins — edit them in this
     file when you have each shop's exact Google Maps location.

   ⭐ OWNER RATINGS: Mayandi Mutton Stall 9/10 is Aakash's own rating.
   All other scores are STARTER scores set so no card looks empty —
   replace them with Aakash's real 1–10 ratings when ready. */
const SHOPS = [
  {
    id: "mayandi-mutton-stall",
    name: "Mayandi Mutton Stall",
    meal: "dinner",
    type: "nonveg",
    underrated: true,
    ownerRating: 9, // Aakash's own rating
    priceTier: "100+", // editable estimate (mutton spot)
    hours: null, // timing not listed — do not invent
    coords: { lat: 9.9252, lng: 78.1105 }, // approximate Madurai pin
    location: "Madurai, Tamil Nadu",
    timing: "",
    price: "",
    mustTry: "Mutton Nalli & Kari Dosa",
    description:
      "Crazy mutton nalli and kari dosa making — one of Madurai's most loved non-veg night spots.",
    videoId: "7wvk8medmbU",
  },
  {
    id: "south-masi-dosa-shop",
    name: "20-year-old dosa shop, South Masi Street",
    meal: "dinner",
    type: "veg",
    underrated: false,
    ownerRating: 9, // starter score — replace with Aakash's real rating
    priceTier: "under50",
    hours: { open: "19:00", close: "23:00", days: [1, 2, 3, 4, 5, 6] },
    coords: { lat: 9.9153, lng: 78.1183 }, // approx. South Masi St
    location: "South Masi Street, near Union Bank, Madurai",
    timing: "7 PM – 11 PM, Monday–Saturday",
    price: "Dosa varieties from ₹40",
    mustTry: "Paneer dosa, Mushroom (Kalan) dosa, Masala dosa",
    description:
      "A 20-year-old pure-veg night dosa shop serving 10+ varieties — Masala, Paneer, Mushroom (Kalan), Tomato, Rava, Onion Rava, Onion Ada, Onion Oothapam, Podi Dosa and Ven Pongal.",
    videoId: "MKejbVKccCw",
  },
  {
    id: "atho-shop-meenakshi-bazar",
    name: "Atho shop, Meenakshi Bazar",
    meal: "dinner",
    type: "nonveg",
    underrated: true,
    ownerRating: 8.5, // starter score — replace with Aakash's real rating
    priceTier: "50-100",
    hours: { open: "16:00", close: "22:00", days: [0, 1, 2, 3, 4, 5, 6] },
    coords: { lat: 9.9201, lng: 78.1212 }, // approx. Meenakshi Bazar
    location: "Meenakshi Bazar, Madurai",
    timing: "4:00 PM – 10:00 PM",
    price: "Atho ₹70 · Chicken Noodles ₹120 · Egg Bejo ₹20",
    mustTry: "Chicken Atho, Egg Bejo",
    description:
      "Trending Burmese food spot in Madurai — chicken atho, chicken noodles and egg bejo made fresh at the stall.",
    videoId: "LEfNb9Xoowo",
  },
  {
    id: "ganesan-fruit-salad",
    name: "Ganesan Fruit Salad",
    meal: "dinner",
    type: "veg",
    underrated: true,
    ownerRating: 8, // starter score — replace with Aakash's real rating
    priceTier: "under50", // editable estimate (fruit salad)
    hours: { open: "18:00", close: "22:00", days: [0, 1, 2, 3, 4, 5, 6] },
    coords: { lat: 9.9124, lng: 78.1248 }, // approximate Madurai pin
    location: "Madurai, Tamil Nadu",
    timing: "6 PM – 10 PM",
    price: "",
    mustTry: "Mixed Fruit Salad",
    description: "A simple, delicious mixed fruit salad spot — a sweet Madurai evening stop.",
    videoId: "509H-KylgR0",
  },
  {
    id: "new-janani-mess",
    name: "New Janani Mess",
    meal: "lunch",
    type: "nonveg",
    underrated: false,
    ownerRating: 8.5, // starter score — replace with Aakash's real rating
    priceTier: "50-100", // editable estimate (mess meal)
    hours: { open: "11:00", close: "23:59", days: [0, 1, 2, 3, 4, 5, 6] },
    coords: { lat: 9.9172, lng: 78.1224 }, // approx. East Avani Moola St
    location:
      "East Avani Moola Street, 249, Nellupetai Vengakadai Market, Madurai Main, Madurai, Tamil Nadu 625001",
    timing: "11:00 AM – 11:59 PM, Monday–Sunday",
    price: "",
    mustTry: "Kothu Parotta",
    description:
      "Madurai mess since 1998, featured for kothu parotta on the hot tawa and banana leaf meals.",
    videoId: "OyBjG6c-JL0",
  },
  {
    id: "hidden-tiffin-spot",
    name: "Hidden tiffin spot — ₹10 Idli, ₹30 Dosa",
    meal: "breakfast",
    type: "veg",
    underrated: true,
    ownerRating: 8.5, // starter score — replace with Aakash's real rating
    priceTier: "under50",
    hours: null, // timing not listed yet — do not invent
    coords: null, // exact location not listed yet: "pin coming soon"
    location: "",
    timing: "",
    price: "Idli ₹10 · Dosa ₹30",
    mustTry: "Idli, Dosa",
    description:
      "Madurai's hidden tiffin spot — soft idli for ₹10 and dosa for ₹30. Small price, big taste.",
    videoId: "LgxNwNu1z0w",
  },
];

/* Videos — newest first.
   moods: which "What's your mood?" filters the video appears in.
   Dates/views are a snapshot from 28 Dec 2026 — edit freely. */
const VIDEOS = [
  { title: "₹10 Idli, ₹30 Dosa! 😍 Madurai's Hidden Tiffin Spot", videoId: "LgxNwNu1z0w", isShort: true, views: 2615, date: "28 Dec 2026", moods: ["breakfast", "dinner"] },
  { title: "20 Years Old Dosa Shop near Meenakshi Amman Temple", videoId: "bs3DV2Bwzjo", isShort: true, views: 2027, date: "27 Dec 2026", moods: ["breakfast", "dinner"] },
  { title: "10+ Veg Dosa Varieties in Madurai", videoId: "C1G9MCmnYXA", isShort: true, views: 5483, date: "26 Dec 2026", moods: ["dinner"] },
  { title: "20-Years Old Dosa Shop in Madurai 🇮🇳 | 10+ Dosa Variety's | Pure Veg", videoId: "MKejbVKccCw", isShort: false, views: 3708, date: "24 Dec 2026", moods: ["dinner"] },
  { title: "An old man serving tiffins near Meenakshi Amman Temple", videoId: "atgyR6za6wg", isShort: true, views: 111343, date: "23 Dec 2026", moods: ["breakfast"] },
  { title: "Madurai Mutton Kari Dosa 😍 Uncut Making", videoId: "0H1jtDrRn4M", isShort: true, views: 1563, date: "22 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Delicious Mixed Fruit Salad 😍 | Madurai Salad Spot", videoId: "509H-KylgR0", isShort: true, views: 1396, date: "17 Dec 2026", moods: ["dinner"] },
  { title: "Flying Bun Poratta in Madurai 🤯 | Mayandi Mutton Stall", videoId: "eCa_1FzUK-c", isShort: true, views: 2840, date: "16 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Tempting Chicken Atho Making | Burmese Food", videoId: "fWgzRdMeXtc", isShort: true, views: 1459, date: "15 Dec 2026", moods: ["dinner"] },
  { title: "Madurai Kothu Poratta 🔥 | Janani Mess", videoId: "WKuAXFJfFoA", isShort: true, views: 2687, date: "14 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Trending Atho shop in Madurai | Burmese Foods | Chicken Atho & Egg Bhejo", videoId: "LEfNb9Xoowo", isShort: false, views: 2905, date: "13 Dec 2026", moods: ["dinner"] },
  { title: "Foreigner Making Kothu Parotta 🔥 | New Janani Mess Since 1998 🇮🇳", videoId: "OyBjG6c-JL0", isShort: false, views: 5024, date: "8 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Crazy Mutton Nalli & Kari Dosa | Madurai Mayandi Mutton Stall", videoId: "vcJU6GiI6JQ", isShort: true, views: 1815, date: "6 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Mutton Nalli & Kari Dosa | Mayandi Mutton Stall 🇮🇳 | Crazy Making | Madurai Food", videoId: "7wvk8medmbU", isShort: false, views: 10451, date: "5 Dec 2026", moods: ["lunch", "dinner"] },
  { title: "Madurai Famous KMS IYER Tiffin | Idly, Uttapam, Vada", videoId: "0wL9Gx2lTu4", isShort: true, views: 1693, date: "3 Dec 2026", moods: ["breakfast"] },
];
