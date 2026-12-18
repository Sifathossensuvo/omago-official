<div align="center">

<img src="./assets/banner.svg" alt="Omago - hand-picked deals store" width="100%"/>

<br/>

### Hand-picked deals. Honest prices. One tap to the partner store.

<p>
  <a href="#-features"><b>Features</b></a> &nbsp;·&nbsp;
  <a href="#-how-it-works"><b>How it works</b></a> &nbsp;·&nbsp;
  <a href="#-quick-start"><b>Quick start</b></a> &nbsp;·&nbsp;
  <a href="#-admin-panel"><b>Admin</b></a> &nbsp;·&nbsp;
  <a href="#-deployment"><b>Deploy</b></a> &nbsp;·&nbsp;
  <a href="#-roadmap"><b>Roadmap</b></a>
</p>

<p>
  <img src="https://img.shields.io/badge/React-18-20232a?style=for-the-badge&logo=react&logoColor=61dafb" alt="React"/>
  <img src="https://img.shields.io/badge/Vite-5-646cff?style=for-the-badge&logo=vite&logoColor=white" alt="Vite"/>
  <img src="https://img.shields.io/badge/Tailwind-3-0f172a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8" alt="Tailwind CSS"/>
  <img src="https://img.shields.io/badge/Node.js-18+-2d3748?style=for-the-badge&logo=nodedotjs&logoColor=6cc24a" alt="Node.js"/>
  <img src="https://img.shields.io/badge/Express-4-000000?style=for-the-badge&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/MongoDB-Atlas-0b3d2e?style=for-the-badge&logo=mongodb&logoColor=47a248" alt="MongoDB"/>
</p>

<p>
  <img src="https://img.shields.io/badge/Bilingual-বাংলা%20%2F%20English-2db57f?style=flat-square" alt="Bilingual"/>
  <img src="https://img.shields.io/badge/Responsive-320px%20to%204K-fdc040?style=flat-square&labelColor=243846" alt="Responsive"/>
  <img src="https://img.shields.io/badge/Dark%20mode-ready-243846?style=flat-square" alt="Dark mode"/>
  <img src="https://img.shields.io/badge/Made%20in-Bangladesh-006a4e?style=flat-square" alt="Made in Bangladesh"/>
</p>

</div>

<img src="./assets/divider.svg" alt="" width="100%"/>

## ✨ What is Omago?

**Omago** (ও মা গো!) is a fast, beautiful deals store for Bangladesh. Visitors browse a clean, bilingual catalogue of hand-picked products, and one tap on **Buy Now** takes them straight to the partner store where they complete the purchase. There is no cart, no stock and no delivery to manage, so the whole business runs from a single **admin panel** and **ad income**.

> **The idea in one line:** curate great products, send happy shoppers to trusted stores, and earn from ads while they browse, without ever annoying them.

<br/>

## 🚀 Features

<table>
<tr>
<td width="50%" valign="top">

### 🛍️ Storefront
- Hero slider, side banners and promo rows, all managed from admin
- Category sidebar, "Shop by categories" dropdown and category cards
- **Flash deals** with a live countdown
- New, Featured and Bestseller carousels with swipe and arrows
- **Deal of the week** with category tabs
- Search, category and price filters, sorting and pagination
- Product pages: gallery, discount, specs, related and recently viewed
- Wishlist saved in the browser
- Newsletter sign-up, customer reviews and brand strip
- **Bangla / English** switch and **dark mode**

</td>
<td width="50%" valign="top">

### 🧰 Admin panel
- Secure login (JWT, bcrypt, rate-limited)
- Dashboard: views, **Buy Now clicks**, click rate, top products
- Products: add, edit, hide, delete, bulk delete, flash deals, badges
- Categories with icons or images
- Banners with **5 placements** and highlight words
- Homepage content: About, Newsletter, Reviews
- Subscribers list with one-click CSV export
- Brand colours, logo, contact info, SEO and social links

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 💰 Ads that respect visitors
- **6 ad spots** you switch on or off from admin
- Paste any network's banner code (for example Adsterra)
- Every ad lives in a **sandboxed iframe** with a **reserved height**, so the page never jumps
- Ads load only when scrolled near, which keeps pages quick
- No pop-ups, no pop-unders, no full-screen takeovers
- Master switch to hide every ad instantly

</td>
<td width="50%" valign="top">

### ⚡ Built to be solid
- Mobile-first layout, checked from 320 px phones to wide desktops
- Skeleton loaders, friendly empty and error states
- Click-safe Buy Now (opens the partner tab without popup-blocker trouble)
- `helmet`, CORS allow-list, request rate limits, input validation
- Buy Now links stay on the server until clicked
- Clean URLs, page titles and meta descriptions

</td>
</tr>
</table>

<br/>

## 🧭 How it works

<img src="./assets/architecture.svg" alt="Omago architecture diagram" width="100%"/>

| Step | What happens |
|:--:|---|
| **1** | A visitor opens the storefront (React, hosted as a static site). |
| **2** | The storefront asks the REST API for products, banners and settings. |
| **3** | The API reads and writes MongoDB Atlas. |
| **4** | Tapping **Buy Now** counts the click, then opens the partner store link you saved. |
| **5** | Ads load lazily inside sandboxed frames and never touch your page. |
| **6** | You manage everything from `/admin`. |

<br/>

## 🧱 Tech stack

| Layer | Tools |
|---|---|
| **Frontend** | React 18, Vite 5, React Router 6, Tailwind CSS 3, Lucide icons |
| **Backend** | Node.js 18+, Express 4, Mongoose 8 |
| **Database** | MongoDB Atlas (free M0 is enough to start) |
| **Security** | JWT, bcryptjs, helmet, express-rate-limit, CORS allow-list |
| **Typography** | Quicksand + Hind Siliguri (Bangla) |
| **Hosting** | Static host for `client/` (Netlify, Vercel, Cloudflare Pages) and Render for `server/` |

<br/>

## ⚡ Quick start

**You need:** Node.js 18+, a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, and a terminal.

```bash
# 1. get the code
git clone https://github.com/<your-username>/omago.git
cd omago
```

### Backend

```bash
cd server
cp .env.example .env        # then fill in the values below
npm install
npm run seed                # optional: demo products, banners and categories
npm start                   # API on http://localhost:5000
```

| Variable | Meaning |
|---|---|
| `MONGO_URI` | Your Atlas connection string |
| `JWT_SECRET` | A long random text (30+ characters) |
| `CLIENT_URL` | Frontend address, for example `http://localhost:5173` |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | First admin account, created automatically on first start |

### Frontend

```bash
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:5000
npm install
npm run dev                 # store on http://localhost:5173
```

Open **http://localhost:5173** for the store and **http://localhost:5173/admin** for the admin panel.

> `npm run seed -- --reset` wipes products, categories and banners and re-creates the demo data. Never run it on a store with real products.

<br/>

## 🎛️ Admin panel

<details>
<summary><b>Banner placements</b> (click to open)</summary>

<br/>

| Placement | Where it appears | Suggested image size |
|---|---|---|
| **Hero** | Big slider at the top of the home page | 1700 × 1020 |
| **Side** | Two small banners next to the slider | 600 × 500 |
| **Trio** | Row of three image banners under the categories | 1040 × 700 |
| **Duo** | Row of two wide banners after Featured products | 900 × 600 |
| **Trio 2** | Second row of three banners lower on the page | 1040 × 700 |

Put `*stars*` around words in a banner title to highlight them, for example `Fresh *Organic* Fruits`.

</details>

<details>
<summary><b>Ad spots</b> (click to open)</summary>

<br/>

| Spot | Where it appears | Typical height |
|---|---|---|
| Home page: middle | Between Featured products and the wide banners | 90 |
| Home page: bottom | Before the brand strip | 90 |
| Shop page: inside list | Repeats between rows of products | 90 |
| Product page: below Buy Now | Next to the product details | 250 |
| Product page: bottom | Before related products | 90 |
| Footer: top | Above the footer on every page | 90 |

Open **Settings & Ads → Ads**, switch the master toggle on, enable a spot, set its height, paste your network's code and save.

</details>

<details>
<summary><b>API at a glance</b> (click to open)</summary>

<br/>

| Method | Route | Purpose |
|---|---|---|
| `GET` | `/api/public/home` | Banners, categories and product rows for the home page |
| `GET` | `/api/public/products` | Search, filter, sort and paginate |
| `GET` | `/api/public/products/:slug` | One product (the Buy Now link is not included) |
| `POST` | `/api/public/products/:slug/click` | Counts the click and returns the partner link |
| `POST` | `/api/public/subscribe` | Newsletter sign-up |
| `POST` | `/api/auth/login` | Admin login |
| `*` | `/api/admin/...` | Products, categories, banners, settings, subscribers (token required) |

</details>

<br/>

## 🗂️ Project structure

```text
omago/
├── client/                      # React storefront + admin UI
│   └── src/
│       ├── admin/               # dashboard, products, banners, settings, subscribers
│       ├── components/          # header, footer, product card, carousels, ad slot
│       ├── context/             # language, theme, wishlist, brand colours
│       ├── lib/                 # API client, helpers, translations
│       └── pages/               # home, shop, product, wishlist, static pages
└── server/                      # Express API
    ├── models/                  # Product, Category, Banner, Setting, Subscriber, User
    ├── routes/                  # public, auth, admin
    ├── middleware/              # JWT guard
    ├── index.js                 # app entry
    └── seed.js                  # demo data
```

<br/>

## 🌍 Deployment

| Part | Where | Key settings |
|---|---|---|
| **Database** | MongoDB Atlas | Allow `0.0.0.0/0` in Network Access (Render has no fixed IP) |
| **API** | [Render](https://render.com) web service | Root `server` · Build `npm install` · Start `npm start` · add the env variables |
| **Storefront** | Netlify, Vercel or Cloudflare Pages | Root `client` · Build `npm run build` · Output `dist` · env `VITE_API_URL` |

After the storefront is live, set `CLIENT_URL` on the API to the storefront address (no trailing slash).

<details>
<summary><b>Good to know before going live</b></summary>

<br/>

- Free Render services sleep after 15 minutes without visitors, so the first request can take 30 to 50 seconds. All free services in one Render account share a monthly hour allowance.
- Check your static host's terms before running ads or affiliate links on a free plan.
- Product images are links (for example from ImgBB or Cloudinary), not uploads.
- If you earn affiliate commissions, keep the partner notice in the footer. Most programs require it.
- Never click your own ads and never buy traffic. Ad networks ban for it.

</details>

<br/>

## 🗺️ Roadmap

- [x] Bilingual storefront with dark mode
- [x] Admin panel with analytics, banners and homepage content
- [x] Ad spots with sandboxed, fixed-height frames
- [x] Newsletter sign-ups with CSV export
- [ ] Blog / news section for search traffic
- [ ] Image uploads (Cloudinary)
- [ ] Bulk product import from CSV
- [ ] Per-product click charts in the dashboard
- [ ] Optional price-drop alerts by email

<br/>

<details>
<summary><b>🇧🇩 বাংলায় সংক্ষেপে</b></summary>

<br/>

**ও মা গো!** একটি বাংলাদেশ-কেন্দ্রিক ডিল স্টোর। এখানে বাছাই করা পণ্য সাজানো থাকে, আর **Buy Now** চাপলে ক্রেতা সরাসরি পার্টনার স্টোরে চলে যায় যেখানে কেনাকাটা সম্পন্ন হয়।

- অ্যাডমিন প্যানেল থেকে পণ্য, ক্যাটাগরি, ব্যানার, বিজ্ঞাপন আর হোমপেজের লেখা সব নিয়ন্ত্রণ করা যায়।
- বিজ্ঞাপন নির্দিষ্ট উচ্চতার নিরাপদ ফ্রেমে চলে, তাই পেজ লাফায় না, আর কোনো পপআপ নেই।
- সাইট বাংলা ও ইংরেজি দুই ভাষায় চলে, আছে ডার্ক মোড, আর ফোন থেকে ডেস্কটপ সব স্ক্রিনে ঠিকঠাক দেখায়।
- চালানোর ধাপ ওপরের **Quick start** অংশে দেওয়া আছে।

</details>

<br/>

<img src="./assets/wave.svg" alt="ও মা গো! Made with care in Bangladesh" width="100%"/>

<div align="center">
<sub>© Omago. All rights reserved.</sub>
</div>
