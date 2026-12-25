/* ==========================================================================
   Crème & Crumb — Admin API & Local-Store Adapter
   Inspired by SecureVista's admin-api.js contract so swapping to a real
   backend later only requires switching API_MODE to "remote".
   ========================================================================== */

const API_MODE = "remote"; // Connects directly to multi-tenet-backend (same pattern as Secure-Vista)
const API_BASE = "http://localhost:8080";

const TOKEN_KEY = "cc_admin_token";
const PASS_KEY = "cc_admin_password";

const STORE_KEYS = {
  orders: "cc_store_orders_v1",
  menu: "cc_store_menu_v1",
  categories: "cc_store_categories_v1",
  business: "cc_store_business_v1",
  reviews: "cc_store_reviews_v1",
  subscribers: "cc_store_subscribers_v1"
};

const DEFAULT_SETTINGS = {
  catering: {
    enabled: true,
    badge: "Office & B2B Partners",
    title: "Corporate Catering & Wholesale",
    desc: "Curated pastry platters for studio breakfasts, custom logo cupcakes for product launches, and daily morning wholesale deliveries for boutique cafés & hotels.",
    ctaLabel: "Inquire for Catering / Wholesale",
    tastingBoxEnabled: true,
    tastingBoxPrice: 42,
    highlights: [
      { title: "Office Breakfast Platters", detail: "Starting at 12 guests ($135+) with chilled setup" },
      { title: "Branded Corporate Gifting", detail: "Custom ribbon colors, edible logos & nationwide drops" },
      { title: "Café & Hotel Wholesale", detail: "Fresh daily viennoiserie & signature cake slices" }
    ],
    inquiryTypes: [
      "Office / Corporate Catering",
      "Café / Hotel Wholesale",
      "Branded Corporate Gifting",
      "Private Party / Shower"
    ]
  },
  customCake: {
    enabled: true,
    leadTimeDays: 3,
    allowInscription: true,
    palettes: [
      { shortLabel: "Blush", name: "Blush Rose", hex: "#f4d8dc", enabled: true },
      { shortLabel: "Sage", name: "Pistachio Sage", hex: "#dce7dc", enabled: true },
      { shortLabel: "Butter", name: "Lemon Butter", hex: "#fbf0cc", enabled: true },
      { shortLabel: "Lilac", name: "Lavender Mist", hex: "#e8e0f2", enabled: true },
      { shortLabel: "Ivory", name: "Ivory Pearl", hex: "#f7efe8", enabled: true }
    ],
    sizes: [
      { name: '6" Classic', serves: "8–10 guests", tiers: 1, price: 78, enabled: true },
      { name: '8" Gathering', serves: "16–20 guests", tiers: 2, price: 118, enabled: true },
      { name: "Two-Tier", serves: "35–45 guests", tiers: 3, price: 235, enabled: true }
    ],
    flavors: [
      { label: "Strawberry Rose Champagne", value: "Strawberry Rose Champagne · Vanilla Bean Buttercream", enabled: true },
      { label: "Sicilian Pistachio & Raspberry", value: "Sicilian Pistachio · Tart Raspberry Compote", enabled: true },
      { label: "Honey Lemon Elderflower", value: "Honey Lemon Curd · Elderflower Cream", enabled: true },
      { label: "Earl Grey & Lavender Berry", value: "Earl Grey Chiffon · Lavender Blackberry", enabled: true },
      { label: "White Chocolate Praline", value: "Toasted Hazelnut · Ivory White Chocolate", enabled: true }
    ]
  },
  faqs: [
    {
      question: "Do you offer Gluten-Free, Vegan, or Nut-Free cakes?",
      answer: "Yes! Several signature cakes (including Honey Lemon Elderflower, Strawberry Rose Champagne, and Earl Grey Lavender) can be prepared gluten-free, nut-free, or 100% plant-based using organic oat cream and house-made fruit compotes. While we use dedicated prep zones for allergen orders, please note our kitchen does process wheat, dairy, eggs, and tree nuts."
    },
    {
      question: "How much advance notice is needed for custom or same-day cakes?",
      answer: "We bake a curated selection of 6\" signature cakes every morning for walk-in and same-day local pickup until sold out. For custom pastel palettes, inscriptions, or 8\" sizes, we recommend 48–72 hours' notice. Multi-tier wedding and bespoke event cakes should ideally be reserved 3–6 weeks in advance."
    },
    {
      question: "Do you offer local delivery and nationwide shipping?",
      answer: "We deliver chilled across the metro area via white-glove courier Tuesday through Sunday ($12 flat local delivery, complimentary studio pickup). Our Seasonal Tasting Boxes, macaron tins, and select holiday loaf cakes ship nationwide overnight in insulated pastel packaging."
    },
    {
      question: "How should I store and serve my buttercream cake?",
      answer: "Keep your cake refrigerated in its ribbon box until 45–60 minutes before slicing. Swiss meringue buttercream tastes silkier and lighter at cool room temperature, and fresh botanicals stay crisp and vibrant."
    },
    {
      question: "How do corporate catering and wholesale partnerships work?",
      answer: "We partner with creative studios, offices, hotels, and specialty coffee shops for recurring morning pastry drops and event platters. Use the Catering & Wholesale inquiry button above and our B2B coordinator will send a seasonal wholesale line sheet within one business day."
    }
  ],
  socials: [
    { id: "instagram", name: "Instagram", handle: "cremeandcrumb", enabled: true, builtIn: true },
    { id: "facebook", name: "Facebook", handle: "", enabled: false, builtIn: true },
    { id: "tiktok", name: "TikTok", handle: "", enabled: false, builtIn: true },
    { id: "snapchat", name: "Snapchat", handle: "", enabled: false, builtIn: true },
    { id: "x", name: "X (Twitter)", handle: "", enabled: false, builtIn: true }
  ],
  cakeBox: {
    homeDeliveryEnabled: true,
    homeDeliveryMessage: "For chilled local home delivery, give our bakery a quick call so we can confirm your address & courier time!",
    complimentaryEnabled: false,
    complimentaryText: "Complimentary handwritten gift card & 2 tasting macarons",
    discountEnabled: false,
    discountType: "buy_x_get_percent",
    discountLabel: "Buy 2+ Get 20% Off",
    discountValue: 20,
    minItems: 2,
    taxPercent: 0,
    subtitle: "Takeaway pickup & chilled delivery"
  }
};

const DEFAULT_CATEGORIES = [
  { id: 1, slug: "slices", label: "Cake Slices & Petit Gâteaux", sortOrder: 1 },
  { id: 2, slug: "pastries", label: "Morning Pastries", sortOrder: 2 },
  { id: 3, slug: "cupcakes", label: "Cupcakes & Macarons", sortOrder: 3 },
  { id: 4, slug: "seasonal", label: "Winter & Holiday", sortOrder: 4 },
  { id: 5, slug: "drinks", label: "Coffee & Botanical Teas", sortOrder: 5 }
];

// Clear any legacy local-preview cache/token when running in live backend mode
if (API_MODE === "remote") {
  try {
    const existingTok = localStorage.getItem(TOKEN_KEY);
    if (existingTok && existingTok.startsWith("local-atelier-session-")) {
      localStorage.removeItem(TOKEN_KEY);
    }
    Object.values(STORE_KEYS).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem("cc_admin_api_mode", "remote");
  } catch {
    // ignore storage errors
  }
}

const STUDIO_IMAGES = [
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856922/roer7l6fbdl18df8uylo.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856916/ntyi9gr9tdrxcqtzgavc.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856923/hviatsnwapxx2z8i8max.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856930/th8mcfs3qxs6iph4dtsf.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856925/jfzgatb9tu9wmgygf9ti.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
  "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg"
];

const DEFAULT_BUSINESS = {
  promoEnabled: true,
  promoText: "Winter & Holiday Pre-Orders Now Open — Same-day local courier & nationwide chilled shipping.",
  aboutSubtitle: "We believe a celebration cake should taste even better than it photographs—cloud-soft, gently sweet, and perfumed with real orchard fruit and botanicals.",
  phone: "(212) 555-0194",
  email: "hello@cremeandcrumb.com",
  instagram: "@cremeandcrumb",
  addressLine1: "214 Blossom Lane, Suite B",
  addressLine2: "Willowbrook District, NY 10012",
  weekdayHours: "Tue – Fri: 8:30 AM – 6:30 PM",
  weekendHours: "Sat – Sun: 9:00 AM – 7:00 PM",
  closedNote: "Mon: Private Event Prep",
  deliveryFee: 12,
  leadTimeHours: 48
};

const DEFAULT_MENU = [
  {
    id: "slice-strawberry",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Strawberry Rose Champagne",
    desc: "Three-layer vanilla chiffon, wild strawberry compote, and whipped mascarpone buttercream.",
    price: 10,
    wholePrice: 68,
    tags: ["GF", "NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
    stock: 4,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "floral",
    servings: "Serves 8–10",
    badgeText: "Bestseller",
    sizes: [
      { label: "Single Slice", price: 10 },
      { label: "Duo Box (2 Slices)", price: 19 },
      { label: '6" Whole Cake', price: 68 }
    ]
  },
  {
    id: "slice-pistachio",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Sicilian Pistachio & Raspberry",
    desc: "Roasted Bronte pistachio crumb, tart ruby raspberry jam, and crushed pistachio crown.",
    price: 11,
    wholePrice: 74,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856919/fg8fwhxdm6iyiqyb9taw.jpg",
    stock: 6,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "nutty",
    servings: "Serves 8–10",
    badgeText: "Chef's Pick",
    sizes: [
      { label: "Single Slice", price: 11 },
      { label: "Duo Box (2 Slices)", price: 21 },
      { label: '6" Whole Cake', price: 74 }
    ]
  },
  {
    id: "slice-lemon",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Honey Lemon Elderflower",
    desc: "Bright Amalfi lemon curd layered with elderflower sponge and wildflower honey cream.",
    price: 9,
    wholePrice: 64,
    tags: ["GF", "NF", "V"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
    stock: 8,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "floral",
    servings: "Serves 8–10",
    badgeText: "Bright & Zesty",
    sizes: [
      { label: "Single Slice", price: 9 },
      { label: "Duo Box (2 Slices)", price: 17 },
      { label: '6" Whole Cake', price: 64 }
    ]
  },
  {
    id: "slice-lavender",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Earl Grey & Lavender Berry",
    desc: "Steeped bergamot sponge, crushed blackberry preserves, and lilac vanilla bean frosting.",
    price: 10,
    wholePrice: 70,
    tags: ["NF", "V"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/zstxglih2wdxrg4qdbzz.jpg",
    stock: 3,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "floral",
    servings: "Serves 8–10",
    badgeText: "Seasonal",
    sizes: [
      { label: "Single Slice", price: 10 },
      { label: "Duo Box (2 Slices)", price: 19 },
      { label: '6" Whole Cake', price: 70 }
    ]
  },
  {
    id: "slice-chocolate",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "White Chocolate Praline",
    desc: "Individual glazed ivory ganache dome over crunchy hazelnut feuilletine and almond sponge.",
    price: 12,
    wholePrice: 76,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
    stock: 7,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "nutty",
    servings: "Serves 10–12",
    badgeText: "Indulgent",
    sizes: [
      { label: "Petit Gâteau", price: 12 },
      { label: "Duo Box (2)", price: 23 },
      { label: '6" Whole Cake', price: 76 }
    ]
  },
  {
    id: "slice-millefeuille",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Vanilla Bean Mille-Feuille",
    desc: "Caramelized inverted puff pastry layered to order with silky Tahitian vanilla diplomat cream.",
    price: 11,
    wholePrice: 40,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
    stock: 9,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Individual Pastry", price: 11 },
      { label: "Box of 2", price: 21 },
      { label: "Box of 4", price: 40 }
    ]
  },
  {
    id: "slice-blush-tier",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Rose Macaron Celebration",
    desc: "Signature blush vanilla buttercream tier crowned with garden roses, macarons, and gold leaf.",
    price: 14,
    wholePrice: 82,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856922/roer7l6fbdl18df8uylo.jpg",
    stock: 2,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Celebration Slice", price: 14 },
      { label: '6" Petite Cake', price: 82 },
      { label: "Two-Tier Showpiece", price: 235 }
    ]
  },
  {
    id: "slice-botanical",
    category: "slices",
    categoryLabel: "Cake Slices & Petit Gâteaux",
    name: "Pressed Flower Botanical",
    desc: "Palette-knife ivory & blush sponge adorned with hand-pressed organic edible blooms.",
    price: 13,
    wholePrice: 220,
    tags: ["GF", "NF", "V"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856921/imesy7vxphwq2j6zgrlh.jpg",
    stock: 2,
    available: true,
    featuredIn4x4: true,
    seasonalCake: true,
    seasonalType: "celebration",
    servings: "Serves 35–45",
    badgeText: "Three-Tier",
    sizes: [
      { label: "Tasting Slice", price: 13 },
      { label: '6" Celebration Cake', price: 86 },
      { label: "Three-Tier Centerpiece", price: 390 }
    ]
  },
  {
    id: "pastry-rose-croissant",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    name: "Pistachio Rose Croissant",
    desc: "Flaky cultured-butter croissant filled with pistachio frangipane and dried Damascus rose petals.",
    price: 7,
    tags: [],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856923/hviatsnwapxx2z8i8max.jpg",
    stock: 18,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Single Croissant", price: 7 },
      { label: "Box of 4", price: 26 },
      { label: "Morning Box of 6", price: 38 }
    ]
  },
  {
    id: "pastry-cardamom",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    name: "Cardamom & Berry Platter",
    desc: "Warm honey cardamom morning bun, flaky berry mascarpone danish, and caramelized kouign-amann.",
    price: 18,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856930/th8mcfs3qxs6iph4dtsf.jpg",
    stock: 10,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Trio Plate (3 pcs)", price: 18 },
      { label: "Sharing Box (6 pcs)", price: 35 },
      { label: "Office Platter (12 pcs)", price: 66 }
    ]
  },
  {
    id: "pastry-kouign",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    name: "Vanilla Bean Kouign-Amann",
    desc: "Crisp caramelized Breton pastry with a tender salted-butter crumb and vanilla sugar crust.",
    price: 6,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856929/wl9mbfenhxjqqcytgm9p.jpg",
    stock: 14,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "Single Pastry", price: 6 },
      { label: "Box of 4", price: 22 },
      { label: "Box of 6", price: 32 }
    ]
  },
  {
    id: "pastry-platter",
    category: "pastries",
    categoryLabel: "Morning Pastries",
    name: "Atelier Morning Pipe Box",
    desc: "Fresh-piped morning brioche & seasonal tartlets boxed in blush satin ribbon straight from the counter.",
    price: 36,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856916/ntyi9gr9tdrxcqtzgavc.jpg",
    stock: 5,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Box of 6", price: 36 },
      { label: "Box of 12", price: 68 }
    ]
  },
  {
    id: "cup-quartet",
    category: "cupcakes",
    categoryLabel: "Cupcakes & Macarons",
    name: "Pastel Cupcake Quartet",
    desc: "Four tall-piped cupcakes: Strawberry Rose, Lemon Elderflower, Pistachio, and Lilac Vanilla Bean.",
    price: 22,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
    stock: 12,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Quartet (4 Cupcakes)", price: 22 },
      { label: "Half Dozen (6)", price: 32 },
      { label: "Celebration Dozen (12)", price: 60 }
    ]
  },
  {
    id: "cup-macaron-6",
    category: "cupcakes",
    categoryLabel: "Cupcakes & Macarons",
    name: "Pastel Macaron Ribbon Box",
    desc: "Delicate almond meringue shells filled with rose lychee, pistachio, lavender, and salted honey.",
    price: 21,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
    stock: 15,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Box of 6", price: 21 },
      { label: "Ribbon Box of 12", price: 39 },
      { label: "Grand Gift Box of 24", price: 74 }
    ]
  },
  {
    id: "cup-mini-dozen",
    category: "cupcakes",
    categoryLabel: "Cupcakes & Macarons",
    name: "Mini Celebration Cupcakes",
    desc: "Bite-sized pastel swirls topped with organic edible chamomile blossoms and pearl sprinkles.",
    price: 32,
    tags: ["NF", "V"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856924/pyeetptuw2mrj31ksrf3.jpg",
    stock: 6,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "Dozen Minis (12)", price: 32 },
      { label: "Party Tray (24)", price: 60 }
    ]
  },
  {
    id: "cup-tartlet",
    category: "cupcakes",
    categoryLabel: "Cupcakes & Macarons",
    name: "Chamomile Lemon Tartlet",
    desc: "Crisp sweet shortcrust shell filled with tangy citrus curd and torched meringue peaks.",
    price: 9,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856918/fsvluxdb3xl2td0tf5uu.jpg",
    stock: 11,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "Individual Tartlet", price: 9 },
      { label: "Box of 4 Tartlets", price: 34 }
    ]
  },
  {
    id: "seas-yule-log",
    category: "seasonal",
    categoryLabel: "Winter & Holiday",
    name: "Ivory Velvet Winter Yule Log",
    desc: "Snowy white-chocolate chestnut mousse rolled in vanilla chiffon with sugared cranberries & rosemary.",
    price: 68,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856925/jfzgatb9tu9wmgygf9ti.jpg",
    stock: 3,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "Petite Log (6–8 guests)", price: 68 },
      { label: "Grand Table Log (12–16)", price: 96 }
    ]
  },
  {
    id: "seas-holiday-tin",
    category: "seasonal",
    categoryLabel: "Winter & Holiday",
    name: "Holiday Macaron & Cookie Tin",
    desc: "Ships nationwide! 18 spiced shortbreads, pistachio snowballs, and blush winter macarons.",
    price: 54,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856927/gflufubofdwd62b6ppeo.jpg",
    stock: 16,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "Keepsake Tin (18 pcs)", price: 54 },
      { label: "Grand Family Tin (36 pcs)", price: 98 }
    ]
  },
  {
    id: "seas-pear-cake",
    category: "seasonal",
    categoryLabel: "Winter & Holiday",
    name: "Spiced Pear Brown Butter",
    desc: "Poached Anjou pears, warm cardamom sponge, and whipped mascarpone buttercream.",
    price: 72,
    tags: ["NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856917/gaikto0vdjlsfgh8taeg.jpg",
    stock: 4,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: '6" Cake (8–10)', price: 72 },
      { label: '8" Gathering (16–20)', price: 108 }
    ]
  },
  {
    id: "seas-cranberry-tart",
    category: "seasonal",
    categoryLabel: "Winter & Holiday",
    name: "Ruby Cranberry Blossom Tart",
    desc: "Velvety cranberry curd in almond sablé crust crowned with candied blood orange.",
    price: 48,
    tags: ["GF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856920/zdrfijovko67qb6a0lks.jpg",
    stock: 0,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: '8" Tart (8–10)', price: 48 },
      { label: '10" Feast Tart (12–14)', price: 64 }
    ]
  },
  {
    id: "drink-rose-latte",
    category: "drinks",
    categoryLabel: "Coffee & Botanical Teas",
    name: "Rose Cardamom Oat Latte",
    desc: "Double-shot single-origin espresso with house-steeped damask rose syrup and creamy oat milk.",
    price: 7,
    tags: ["GF", "V", "NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
    stock: 30,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "12 oz Hot / Iced", price: 7 },
      { label: "16 oz Large", price: 8 },
      { label: "Carafe (Serves 4)", price: 24 }
    ]
  },
  {
    id: "drink-matcha",
    category: "drinks",
    categoryLabel: "Coffee & Botanical Teas",
    name: "Ceremonial Uji Matcha Cloud",
    desc: "Stone-milled first-harvest matcha whisked over milk with whipped Madagascar vanilla cold foam.",
    price: 7,
    tags: ["GF", "NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg",
    stock: 28,
    available: true,
    featuredIn4x4: true,
    sizes: [
      { label: "12 oz Iced Cloud", price: 7 },
      { label: "16 oz Large", price: 8 },
      { label: "Oat Milk Plant-Based", price: 8 }
    ]
  },
  {
    id: "drink-lavender",
    category: "drinks",
    categoryLabel: "Coffee & Botanical Teas",
    name: "Honey Lavender Cortado",
    desc: "Velvety espresso balanced with culinary lavender blossom infusion and wildflower honey.",
    price: 6,
    tags: ["GF", "NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856926/zy9pavgcvcslcwrx3ape.jpg",
    stock: 25,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "6 oz Classic Cortado", price: 6 },
      { label: "12 oz Latte Style", price: 7 }
    ]
  },
  {
    id: "drink-earl-grey",
    category: "drinks",
    categoryLabel: "Coffee & Botanical Teas",
    name: "Blue-Flower Earl Grey Tea",
    desc: "Loose-leaf bergamot black tea dotted with cornflower petals, served with lemon & honey.",
    price: 6,
    tags: ["GF", "V", "NF"],
    image: "https://res.cloudinary.com/do6v2ghbb/image/upload/v1797856928/hvzdv5a5egxeryl5on20.jpg",
    stock: 24,
    available: true,
    featuredIn4x4: false,
    sizes: [
      { label: "Pot for One", price: 6 },
      { label: "Tea Tin (50g Loose Leaf)", price: 18 }
    ]
  }
];

const DEFAULT_ORDERS = [
  {
    id: "CC-1005",
    type: "Cake Box",
    customerName: "Elena Morales",
    email: "elena.m@example.com",
    phone: "(212) 555-0148",
    eventDate: "2026-11-26",
    submittedAt: "2026-11-24T11:20:00Z",
    status: "pending",
    total: 143,
    items: [
      { name: "Strawberry Rose Champagne", sizeLabel: '8" Gathering (16–20)', qty: 1, price: 104 },
      { name: "Pastel Macaron Ribbon Box", sizeLabel: "Ribbon Box of 12", qty: 1, price: 39 }
    ],
    notes: "Please include blush satin ribbon & write 'Happy Bridal Shower!' on card."
  },
  {
    id: "CC-1004",
    type: "Custom Cake",
    customerName: "Clara Bennett",
    email: "clara.bennett@example.com",
    phone: "(917) 555-0182",
    eventDate: "2026-11-29",
    submittedAt: "2026-11-23T16:45:00Z",
    status: "baking",
    total: 235,
    items: [
      { name: "Two-Tier · Pistachio Sage Custom Cake", sizeLabel: "Sicilian Pistachio & Raspberry", qty: 1, price: 235 }
    ],
    notes: "Gluten-Free sponge · Extra pressed white chamomile blooms."
  },
  {
    id: "CC-1003",
    type: "Catering / B2B",
    customerName: "Studio Solis Events",
    email: "events@studiosolis.co",
    phone: "(646) 555-0199",
    eventDate: "2026-12-02",
    submittedAt: "2026-11-22T09:15:00Z",
    status: "pending",
    total: 420,
    items: [
      { name: "Corporate Catering · 45 guests", sizeLabel: "Morning Pastry & Slice Assortment", qty: 1, price: 420 }
    ],
    notes: "9:00 AM chilled delivery to SoHo showroom — include 8 vegan pastries."
  },
  {
    id: "CC-1002",
    type: "Cake Box",
    customerName: "Hannah & Leo",
    email: "hannah.k@example.com",
    phone: "(212) 555-0121",
    eventDate: "2026-11-21",
    submittedAt: "2026-11-19T14:10:00Z",
    status: "completed",
    total: 96,
    items: [
      { name: "Sicilian Pistachio & Raspberry", sizeLabel: '6" Classic (8–10)', qty: 1, price: 74 },
      { name: "Pastel Cupcake Quartet", sizeLabel: "Quartet (4 Cupcakes)", qty: 1, price: 22 }
    ],
    notes: "Studio pickup completed at 11:30 AM."
  },
  {
    id: "CC-1001",
    type: "Cake Box",
    customerName: "Sophia Reynolds",
    email: "sophia.r@example.com",
    phone: "(917) 555-0174",
    eventDate: "2026-11-18",
    submittedAt: "2026-11-12T10:30:00Z",
    status: "completed",
    total: 390,
    items: [
      { name: "Botanical Garden Tiered", sizeLabel: "Three-Tier (65–80)", qty: 1, price: 390 }
    ],
    notes: "Garden micro-wedding white-glove delivery."
  }
];

const DEFAULT_REVIEWS = [
  {
    id: 1,
    author: "Elena M.",
    occasion: 'Bridal Shower · 8" Gathering',
    rating: 5,
    quote: "The Strawberry Rose Champagne cake looked straight out of a magazine, and somehow tasted even dreamier. Not overly sweet—our guests asked for seconds.",
    approved: true
  },
  {
    id: 2,
    author: "Hannah & Leo",
    occasion: "Anniversary Brunch",
    rating: 5,
    quote: "That Sicilian Pistachio & Raspberry cake is pure magic. The pale sage buttercream matched our garden brunch effortlessly and arrived chilled in a ribbon box.",
    approved: true
  },
  {
    id: 3,
    author: "Sophia R.",
    occasion: "Garden Wedding · Three-Tier",
    rating: 5,
    quote: "Ordered the three-tier Botanical cake for our micro-wedding. Every pressed flower was placed with such care—it became the centerpiece of our photos.",
    approved: true
  },
  {
    id: 4,
    author: "Maya Chen",
    occasion: "Birthday Pickup · Lemon Elderflower",
    rating: 5,
    quote: "Ordered the Gluten-Free Honey Lemon Elderflower cake and nobody could believe it was GF. The matcha cloud latte at pickup was incredible too!",
    approved: false
  }
];

const DEFAULT_SUBSCRIBERS = [
  { email: "elena.m@example.com", joinedAt: "2026-11-14" },
  { email: "clara.bennett@example.com", joinedAt: "2026-11-18" },
  { email: "maya.chen@example.com", joinedAt: "2026-11-21" }
];

/* ── Auth Token Helpers ── */
function isJwtExpired(token) {
  if (!token || typeof token !== "string") return true;
  const parts = token.split(".");
  if (parts.length !== 3) return false; // non-JWT local token
  try {
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const payload = JSON.parse(atob(padded));
    if (typeof payload.exp === "number") {
      return payload.exp * 1000 <= Date.now();
    }
    return false;
  } catch {
    return true;
  }
}

function getToken() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  if (isJwtExpired(token)) {
    clearToken();
    return null;
  }
  return token;
}
function setToken(t) { localStorage.setItem(TOKEN_KEY, t); }
function clearToken() { localStorage.removeItem(TOKEN_KEY); }
function goToLogin() {
  clearToken();
  if (!location.pathname.endsWith("login.html")) {
    location.href = "login.html";
  }
}

/* ── Local Store Helpers ── */
function readStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (_) { /* ignore */ }
  const clone = JSON.parse(JSON.stringify(fallback));
  try { localStorage.setItem(key, JSON.stringify(clone)); } catch (_) {}
  return clone;
}

function writeStore(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
  return val;
}

function getCategoryLabel(cat) {
  const map = {
    slices: "Cake Slices & Petit Gâteaux",
    pastries: "Morning Pastries",
    cupcakes: "Cupcakes & Macarons",
    seasonal: "Winter & Holiday",
    drinks: "Coffee & Botanical Teas"
  };
  return map[cat] || "Daily Patisserie Menu";
}

/* ── Remote HTTP Helper (used when API_MODE === "remote") ── */
async function authedRequest(path, options = {}) {
  const token = getToken();
  if (!token) { goToLogin(); throw new Error("Not logged in"); }
  const res = await fetch(API_BASE + path, {
    ...options,
    headers: {
      ...(options.headers || {}),
      Authorization: "Bearer " + token
    }
  });
  if (res.status === 401) { goToLogin(); throw new Error("Session expired"); }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`;
    try { const b = await res.json(); if (b?.message) msg = b.message; } catch (_) {}
    throw new Error(msg);
  }
  return res.status === 204 ? null : res.json().catch(() => null);
}

/* ── Unified AdminApi ── */
const AdminApi = {
  STUDIO_IMAGES,
  getCategoryLabel,

  /* POST /auth/login */
  login: async (email, password) => {
    if (API_MODE === "remote") {
      const res = await fetch(API_BASE + "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      if (!res.ok) throw new Error(res.status === 401 ? "Incorrect email or password" : `Login failed (${res.status})`);
      return res.json();
    }
    const savedPass = localStorage.getItem(PASS_KEY) || "bakery123";
    if (email.toLowerCase() === "owner@cremeandcrumb.com" && password === savedPass) {
      return { token: "local-atelier-session-" + Date.now() };
    }
    throw new Error("Incorrect email or password. Use owner@cremeandcrumb.com / " + savedPass);
  },

  logout: () => clearToken(),

  /* POST /admin/account/password */
  changePassword: async (currentPassword, newPassword) => {
    if (API_MODE === "remote") {
      return authedRequest("/admin/account/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword })
      });
    }
    const savedPass = localStorage.getItem(PASS_KEY) || "bakery123";
    if (currentPassword !== savedPass) throw new Error("Current password is incorrect.");
    localStorage.setItem(PASS_KEY, newPassword);
    return { ok: true };
  },

  /* GET /admin/bakery/dashboard */
  getDashboardSummary: async () => {
    if (API_MODE === "remote") return authedRequest("/admin/bakery/dashboard");
    const orders = readStore(STORE_KEYS.orders, DEFAULT_ORDERS);
    const menu = readStore(STORE_KEYS.menu, DEFAULT_MENU);
    const reviews = readStore(STORE_KEYS.reviews, DEFAULT_REVIEWS);

    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const bakingOrders = orders.filter((o) => o.status === "baking").length;
    const completedOrders = orders.filter((o) => o.status === "completed").length;
    const totalRevenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
    const avgOrderValue = totalOrders ? totalRevenue / totalOrders : 0;
    const completionRate = totalOrders ? (completedOrders / totalOrders) * 100 : 0;
    const totalStockUnits = menu.reduce((s, i) => s + (Number(i.stock) || 0), 0);
    const lowStockCount = menu.filter((i) => i.available && Number(i.stock) <= 3).length;
    const activeMenuCount = menu.filter((i) => i.available).length;
    const seasonalCakeCount = menu.filter((i) => i.available && i.seasonalCake).length;
    const pendingReviewCount = reviews.filter((r) => !r.approved).length;

    const byType = { "Cake Box": 0, "Custom Cake": 0, "Catering / B2B": 0 };
    orders.forEach((o) => {
      byType[o.type] = (byType[o.type] || 0) + (Number(o.total) || 0);
    });

    return {
      totalOrders,
      pendingOrders,
      bakingOrders,
      completedOrders,
      totalRevenue,
      avgOrderValue,
      completionRate,
      totalStockUnits,
      lowStockCount,
      activeMenuCount,
      seasonalCakeCount,
      pendingReviewCount,
      revenueByType: byType,
      recentOrders: orders.slice(0, 6)
    };
  },

  /* GET /admin/bakery/orders */
  getOrders: async () => {
    if (API_MODE === "remote") return authedRequest("/admin/bakery/orders");
    return readStore(STORE_KEYS.orders, DEFAULT_ORDERS);
  },

  /* PUT /admin/bakery/orders/:id/status */
  updateOrderStatus: async (id, status) => {
    if (API_MODE === "remote") {
      return authedRequest(`/admin/bakery/orders/${id}/status`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status })
      });
    }
    const orders = readStore(STORE_KEYS.orders, DEFAULT_ORDERS);
    const target = orders.find((o) => String(o.id) === String(id));
    if (target) target.status = status;
    writeStore(STORE_KEYS.orders, orders);
    return target;
  },

  /* DELETE /admin/bakery/orders/:id */
  deleteOrder: async (id) => {
    if (API_MODE === "remote") return authedRequest(`/admin/bakery/orders/${id}`, { method: "DELETE" });
    const orders = readStore(STORE_KEYS.orders, DEFAULT_ORDERS).filter((o) => String(o.id) !== String(id));
    writeStore(STORE_KEYS.orders, orders);
    return null;
  },

  /* GET /admin/bakery/settings & PUT /admin/bakery/settings */
  DEFAULT_SETTINGS,
  getSettings: async () => {
    const parseOr = (raw, fallback) => {
      if (!raw) return JSON.parse(JSON.stringify(fallback));
      try { return JSON.parse(raw); } catch { return JSON.parse(JSON.stringify(fallback)); }
    };
    if (API_MODE === "remote") {
      try {
        const dto = await authedRequest("/admin/bakery/settings");
        return {
          catering: { ...DEFAULT_SETTINGS.catering, ...parseOr(dto?.cateringJson, DEFAULT_SETTINGS.catering) },
          customCake: { ...DEFAULT_SETTINGS.customCake, ...parseOr(dto?.customCakeJson, DEFAULT_SETTINGS.customCake) },
          faqs: parseOr(dto?.faqsJson, DEFAULT_SETTINGS.faqs),
          socials: parseOr(dto?.socialsJson, DEFAULT_SETTINGS.socials),
          cakeBox: { ...DEFAULT_SETTINGS.cakeBox, ...parseOr(dto?.cakeBoxJson, DEFAULT_SETTINGS.cakeBox) }
        };
      } catch (err) {
        console.warn("Could not load /admin/bakery/settings (restart backend if newly added):", err.message);
        return JSON.parse(JSON.stringify(DEFAULT_SETTINGS));
      }
    }
    return readStore("cc_store_settings_v1", DEFAULT_SETTINGS);
  },

  saveSettingsSection: async (sectionKey, sectionValue) => {
    const map = {
      catering: "cateringJson",
      customCake: "customCakeJson",
      faqs: "faqsJson",
      socials: "socialsJson",
      cakeBox: "cakeBoxJson"
    };
    const field = map[sectionKey];
    if (!field) throw new Error("Unknown settings section: " + sectionKey);
    if (API_MODE === "remote") {
      return authedRequest("/admin/bakery/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [field]: JSON.stringify(sectionValue) })
      });
    }
    const cur = readStore("cc_store_settings_v1", DEFAULT_SETTINGS);
    cur[sectionKey] = sectionValue;
    writeStore("cc_store_settings_v1", cur);
    return cur;
  },

  /* GET /admin/bakery/categories, POST /admin/bakery/categories, DELETE /admin/bakery/categories/:id */
  getCategories: async () => {
    if (API_MODE === "remote") {
      try {
        const list = await authedRequest("/admin/bakery/categories");
        if (Array.isArray(list) && list.length) return list;
      } catch (err) {
        console.warn("Could not fetch /admin/bakery/categories (restart backend if newly added):", err.message);
      }
      return DEFAULT_CATEGORIES;
    }
    return readStore(STORE_KEYS.categories, DEFAULT_CATEGORIES);
  },

  addCategory: async (label) => {
    const clean = String(label || "").trim();
    if (!clean) throw new Error("Category name is required.");
    if (API_MODE === "remote") {
      return authedRequest("/admin/bakery/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: clean })
      });
    }
    const cats = readStore(STORE_KEYS.categories, DEFAULT_CATEGORIES);
    const baseSlug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") || "category";
    let slug = baseSlug;
    let n = 2;
    while (cats.some((c) => c.slug === slug)) slug = `${baseSlug}-${n++}`;
    const created = { id: Date.now(), slug, label: clean, sortOrder: cats.length + 1 };
    cats.push(created);
    writeStore(STORE_KEYS.categories, cats);
    return created;
  },

  deleteCategory: async (id) => {
    if (API_MODE === "remote") {
      return authedRequest(`/admin/bakery/categories/${id}`, { method: "DELETE" });
    }
    const cats = readStore(STORE_KEYS.categories, DEFAULT_CATEGORIES);
    if (cats.length <= 1) throw new Error("Keep at least one category in the menu.");
    writeStore(STORE_KEYS.categories, cats.filter((c) => String(c.id) !== String(id)));
    return null;
  },

  /* GET /admin/bakery/menu */
  getMenuCatalog: async () => {
    if (API_MODE === "remote") return authedRequest("/admin/bakery/menu");
    return readStore(STORE_KEYS.menu, DEFAULT_MENU);
  },

  /* POST /admin/bakery/menu & PUT /admin/bakery/menu/:id */
  saveMenuItem: async (item) => {
    if (API_MODE === "remote") {
      const isEdit = Boolean(item.id);
      return authedRequest(isEdit ? `/admin/bakery/menu/${item.id}` : "/admin/bakery/menu", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      });
    }
    const menu = readStore(STORE_KEYS.menu, DEFAULT_MENU);
    const idx = menu.findIndex((m) => String(m.id) === String(item.id));
    if (idx >= 0) {
      menu[idx] = { ...menu[idx], ...item };
    } else {
      const newId = item.id || "item-" + Date.now();
      menu.unshift({ ...item, id: newId });
    }
    writeStore(STORE_KEYS.menu, menu);
    return item;
  },

  /* PUT /admin/bakery/menu/:id/stock */
  updateItemStock: async (id, deltaOrAbsolute, isAbsolute = false) => {
    if (API_MODE === "remote") {
      return authedRequest(`/admin/bakery/menu/${id}/stock`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: deltaOrAbsolute, isAbsolute })
      });
    }
    const menu = readStore(STORE_KEYS.menu, DEFAULT_MENU);
    const item = menu.find((m) => String(m.id) === String(id));
    if (item) {
      if (isAbsolute) {
        item.stock = deltaOrAbsolute == null ? null : Math.max(0, Number(deltaOrAbsolute));
      } else {
        const base = item.stock == null ? 0 : Number(item.stock);
        item.stock = Math.max(0, base + Number(deltaOrAbsolute));
      }
      writeStore(STORE_KEYS.menu, menu);
    }
    return item;
  },

  /* PUT /admin/bakery/menu/:id/availability */
  toggleItemAvailability: async (id, available) => {
    if (API_MODE === "remote") {
      return authedRequest(`/admin/bakery/menu/${id}/availability`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available })
      });
    }
    const menu = readStore(STORE_KEYS.menu, DEFAULT_MENU);
    const item = menu.find((m) => String(m.id) === String(id));
    if (item) {
      item.available = Boolean(available);
      writeStore(STORE_KEYS.menu, menu);
    }
    return item;
  },

  /* DELETE /admin/bakery/menu/:id */
  deleteMenuItem: async (id) => {
    if (API_MODE === "remote") return authedRequest(`/admin/bakery/menu/${id}`, { method: "DELETE" });
    const menu = readStore(STORE_KEYS.menu, DEFAULT_MENU).filter((m) => String(m.id) !== String(id));
    writeStore(STORE_KEYS.menu, menu);
    return null;
  },

  /* GET /admin/bakery/business & PUT /admin/bakery/business */
  getBusinessInfo: async () => {
    if (API_MODE === "remote") return authedRequest("/admin/bakery/business");
    return readStore(STORE_KEYS.business, DEFAULT_BUSINESS);
  },

  saveBusinessInfo: async (payload) => {
    if (API_MODE === "remote") {
      return authedRequest("/admin/bakery/business", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
    }
    return writeStore(STORE_KEYS.business, payload);
  },

  /* Reviews & Newsletter Subscribers (uses shared /admin/reviews + /admin/subscribers) */
  getReviews: async () => {
    if (API_MODE === "remote") {
      const rows = (await authedRequest("/admin/reviews")) || [];
      return rows.map((r) => ({
        id: r.id,
        author: r.reviewerName || r.author || "Guest",
        occasion: r.reviewerCity || r.occasion || "",
        rating: r.stars || r.rating || 5,
        quote: r.text || r.quote || "",
        approved: Boolean(r.approved)
      }));
    }
    return readStore(STORE_KEYS.reviews, DEFAULT_REVIEWS);
  },

  toggleReviewApproval: async (id, approved) => {
    if (API_MODE === "remote") {
      const action = approved ? "approve" : "unapprove";
      return authedRequest(`/admin/reviews/${id}/${action}`, { method: "POST" });
    }
    const list = readStore(STORE_KEYS.reviews, DEFAULT_REVIEWS);
    const r = list.find((x) => String(x.id) === String(id));
    if (r) r.approved = approved;
    writeStore(STORE_KEYS.reviews, list);
    return r;
  },

  deleteReview: async (id) => {
    if (API_MODE === "remote") return authedRequest(`/admin/reviews/${id}`, { method: "DELETE" });
    const list = readStore(STORE_KEYS.reviews, DEFAULT_REVIEWS).filter((x) => String(x.id) !== String(id));
    writeStore(STORE_KEYS.reviews, list);
    return null;
  },

  getSubscribers: async () => {
    if (API_MODE === "remote") return authedRequest("/admin/subscribers");
    return readStore(STORE_KEYS.subscribers, DEFAULT_SUBSCRIBERS);
  }
};
