# 🚁 SkyKart — AI Drone Delivery Web App

Full-stack Node.js + Express + MongoDB app. CSS applies correctly. No stale cache issues.

---

## 🐛 Bugs Fixed in This Version

| # | Problem | Fix |
|---|---------|-----|
| 1 | CSS not applying without theme change | Service worker was caching old CSS. Rewrote `sw.js` to always fetch fresh. Added `no-cache` headers on Express static server. |
| 2 | CSS stale after edits | Added cache-busting `?v=2` to all `<link rel="stylesheet">` tags across all HTML pages |
| 3 | `api.js` missing on `index.html` | Added `<script src="api.js">` before `app.js` so auth/cart functions work on homepage |
| 4 | CORS too restrictive | Changed to `origin: '*'` in development mode |

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ → https://nodejs.org
- **MongoDB** running locally OR a free [MongoDB Atlas](https://cloud.mongodb.com) cluster

### 1. Install backend dependencies

```bash
cd backend
npm install
```

### 2. Configure MongoDB in `.env`

The `.env` file is already in `backend/`. Edit it:

```env
# Local MongoDB (if installed locally)
MONGODB_URI=mongodb://localhost:27017/skykart

# OR MongoDB Atlas (recommended — free tier)
MONGODB_URI=mongodb+srv://myuser:mypassword@cluster0.xxxxx.mongodb.net/skykart?retryWrites=true&w=majority
```

### 3. Start the server

```bash
cd backend
npm run dev      # development (auto-restarts on file changes)
# OR
npm start        # production
```

### 4. Open the app

Visit **http://localhost:5000** — CSS will load correctly every time.

---

## 🌐 MongoDB Atlas Setup (Free — No Credit Card)

1. Go to https://cloud.mongodb.com → Create free account
2. Create a **Free M0 cluster** (takes ~2 minutes)
3. **Database Access** → Add a user (username + password)
4. **Network Access** → Add IP `0.0.0.0/0` (allow all)
5. Click **Connect** → **Drivers** → Copy connection string
6. Paste into `.env` as `MONGODB_URI`, replace `<password>` with your actual password

---

## 📁 Project Structure

```
skykart-complete/
├── backend/
│   ├── config/db.js          ← MongoDB connection
│   ├── middleware/auth.js     ← JWT verify middleware
│   ├── models/
│   │   ├── User.js            ← bcrypt password hashing
│   │   ├── Order.js           ← Orders with tracking events
│   │   └── Parcel.js          ← Drone parcel bookings
│   ├── routes/
│   │   ├── auth.js            ← Register / Login / Profile
│   │   ├── orders.js          ← Place, track, cancel orders
│   │   ├── parcels.js         ← Book & track parcels
│   │   ├── products.js        ← Product catalog (static)
│   │   └── admin.js           ← Admin dashboard stats
│   ├── server.js              ← Express app (serves frontend too)
│   ├── .env                   ← Your MongoDB URI goes here
│   └── package.json
│
└── frontend/
    ├── index.html             ← Homepage + product grid
    ├── login.html             ← JWT login
    ├── signup.html            ← Register
    ├── cart.html              ← Cart + checkout → MongoDB order
    ├── track.html             ← Live order tracking
    ├── send.html              ← Book a drone parcel
    ├── dashboard.html         ← User orders + history
    ├── profile.html           ← Edit profile via API
    ├── product.html           ← Product detail page
    ├── api.js                 ← API client (JWT + all endpoints)
    ├── app.js                 ← Cart state + UI helpers
    ├── products.js            ← Static product data
    ├── send.js                ← Parcel booking logic
    ├── track.js               ← Tracking logic
    ├── sw.js                  ← Service worker (pass-through, no cache)
    └── style.css              ← Full design system (CSS variables)
```

---

## 🔐 Auth Flow

1. User registers/logs in → server returns a **JWT token**
2. Token stored in `localStorage` as `skykart_token`
3. All authenticated API calls: `Authorization: Bearer <token>`
4. Tokens expire after **30 days**

---

## 🛠 API Endpoints

### Auth
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | — | Create account |
| POST | `/api/auth/login` | — | Login → JWT |
| GET | `/api/auth/me` | ✅ | Get profile |
| PUT | `/api/auth/me` | ✅ | Update profile |
| PUT | `/api/auth/change-password` | ✅ | Change password |

### Orders
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/orders` | ✅ | Place order (logged in) |
| POST | `/api/orders/guest` | — | Place order (guest) |
| GET | `/api/orders` | ✅ | My orders |
| GET | `/api/orders/:orderId` | — | Track any order |
| DELETE | `/api/orders/:orderId` | ✅ | Cancel order |

### Parcels
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/parcels` | — | Book a parcel |
| GET | `/api/parcels` | ✅ | My parcels |
| GET | `/api/parcels/:parcelId` | — | Track parcel |

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products` | All products (`?category=Electronics`, `?q=phone`) |
| GET | `/api/products/:id` | Single product |

---

## 🚁 Drone Simulation

When an order is placed, the backend auto-simulates delivery:

| Time | Status |
|------|--------|
| 5s | `confirmed` — Warehouse picking |
| 15s | `dispatched` — Drone launched |
| 30s | `in_flight` — Airborne |
| 90s | `delivered` — Done! |

The track page polls every 15s to show live status.

---

## 🌐 Deploy to Render (Free)

1. Push project to GitHub
2. Create a **Web Service** on https://render.com
3. Build command: `cd backend && npm install`
4. Start command: `cd backend && npm start`
5. Add environment variables from `.env`
6. MongoDB: use Atlas free tier URI
