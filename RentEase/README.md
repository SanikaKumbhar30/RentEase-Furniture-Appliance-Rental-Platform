# RentEase — Furniture & Appliance Rental Platform (Frontend)

A multipage frontend prototype built with plain **HTML5, CSS3, JavaScript**, and **Bootstrap 5**
(via CDN) — no build tools, no npm install required. Just open `index.html` in a browser.

This version implements the full PRD feature list as a **frontend-only simulation**: there's no
real server, but `js/store.js` plays the role of a lightweight database using the browser's
`localStorage`, so login, catalog edits, orders, maintenance requests, and disputes all persist
and stay in sync across pages within the same browser.

## Tech Stack
- HTML5, CSS3, JavaScript (vanilla, no frameworks)
- Bootstrap 5.3 (via CDN link — no local install needed)

## Pages
| File                    | Description |
|--------------------------|--------------|
| `index.html`             | Home — hero, trust strip, shop-by-category, featured products, how it works, testimonials |
| `products.html`          | Full catalog with Furniture / Appliances filter, in-stock badges, `?cat=` deep links |
| `product-detail.html`    | Product detail (`?id=`) — tenure, delivery date & location, live stock check |
| `cart.html`              | Cart — view items with delivery details, remove, clear, proceed to checkout |
| `checkout.html`          | Order summary, contact details, payment summary, places a real (simulated) order |
| `login.html`             | Renter / Admin login (role-based, demo auth via `store.js`) |
| `register.html`          | Renter registration — creates an account and logs the user in |
| `rentals.html`           | Login-gated — active rentals from real orders, maintenance requests, rental history |
| `dashboard.html`         | Admin-only — KPIs, inventory CRUD, orders & delivery/pickup status, maintenance queue, disputes, user management, service areas |

## Shared files
- `css/style.css` — custom theme layered on top of Bootstrap (indigo + coral brand colors, Poppins/Inter fonts)
- `js/products.js` — the base product catalog data (12 sample items)
- `js/store.js` — the "backend": users, live catalog (base + admin edits/additions), orders,
  maintenance requests, disputes — all persisted to `localStorage`
- `js/cart.js` — cart logic (localStorage key `rentease_cart`) plus the shared toast helper
- `js/auth.js` — drives the navbar based on login state and shows the right choices
  (My Rentals vs. Admin Dashboard) once a user logs in

## Login for testing
- **Renter:** any name/email on the Renter tab of `login.html` — creates an account on the fly if new
- **Admin:** Admin tab, any email containing `admin` (e.g. `admin@rentease.com`), any password

## How to Run
No installation needed:
1. Unzip the folder.
2. Double-click `index.html` to open it in your browser.
3. Navigate using the navbar — every link goes to a real, separate `.html` page.

(For the smoothest experience, you can also serve it with any static server, e.g.
`npx serve .` or the VS Code "Live Server" extension — but it isn't required.)

## What's real vs. simulated
- **Real (client-side) logic:** catalog filtering/search, cart, checkout math, order placement,
  stock decrementing, admin inventory CRUD, order status updates, maintenance request lifecycle,
  disputes lifecycle, user activation toggle, role-based navigation.
- **Simulated (no real backend):** there's no server, database, or payment gateway. Everything
  above lives in your browser's `localStorage`, so data is per-browser and resets if you clear
  site data. Swap `js/store.js`'s functions for real API calls when a backend is ready — the
  function names/shapes are written to make that swap straightforward.

## Project Structure
```
rentease-bootstrap/
├── index.html
├── products.html
├── product-detail.html
├── cart.html
├── checkout.html
├── login.html
├── register.html
├── rentals.html
├── dashboard.html
├── css/
│   └── style.css
├── js/
│   ├── products.js
│   ├── store.js
│   ├── cart.js
│   └── auth.js
└── README.md
```
