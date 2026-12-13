# Suguna Beauty Salon — Product Lookbook & Private Inventory Ecosystem

**Location:** M.M.S Complex, Pudupattinam, Kalpakkam

This repository contains two completely decoupled applications sharing a **100% free Firebase Spark-plan (Cloud Firestore only)** backend—no Firebase Storage or paid Blaze plan required:

1. **`frontend-react/`** — Public Customer Product Showcase (React + Vite + Tailwind CSS + Framer Motion).
   - Strictly a luxury lookbook and external order-routing catalog.
   - Read-only connection to Firestore `products`.
   - Zero links, routes, emails, or references to the admin portal.
2. **`admin-streamlit/`** — Private Owner Inventory Portal (Python + Streamlit + `firebase-admin`).
   - Protected by `ADMIN_PASSWORD`.
   - Resizes (max width 900px) and compresses uploaded product photos under 200 KB with Pillow (`PIL`), storing them as `data:image/jpeg;base64,...` data URLs directly inside Firestore `products` documents.

---

## Folder Structure

```text
.
├── frontend-react/                  # Public customer showcase (Vite + React + Tailwind)
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── postcss.config.js
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── src/
│       ├── App.jsx
│       ├── index.css
│       ├── main.jsx
│       ├── components/
│       │   ├── CategoryFilter.jsx
│       │   ├── EmptyCollectionState.jsx
│       │   ├── Footer.jsx
│       │   ├── Header.jsx
│       │   ├── HeroShowcase.jsx
│       │   ├── ProductCard.jsx
│       │   ├── ProductGrid.jsx
│       │   └── ProductQuickViewDrawer.jsx
│       ├── hooks/
│       │   └── useProducts.js
│       ├── lib/
│       │   └── firebase.js
│       └── utils/
│           └── formatters.js
│
├── admin-streamlit/                 # Private owner dashboard (Python + Streamlit)
│   ├── .env.example
│   ├── .streamlit/
│   │   ├── config.toml
│   │   └── secrets.toml.example
│   ├── app.py
│   ├── firebase_service.py
│   └── requirements.txt
│
└── firebase/                        # Security rules for Cloud Firestore
    └── firestore.rules
```

---

## 1. Firebase Backend Setup (100% Free Spark Plan)

1. Create a project in the [Firebase Console](https://console.firebase.google.com/).
2. Enable **Cloud Firestore** (in Production mode). *(Do **not** enable Firebase Storage.)*
3. Apply the security rules from `firebase/firestore.rules`:
   - Grants public `read: if true` only on `products/{productId}` and `write: if false` for all client SDKs.
   - The Streamlit admin portal uses the **Firebase Admin SDK (`serviceAccountKey.json`)**, which authenticates with full administrative privileges and bypasses client rules safely on the server.
4. Register a **Web App** in Firebase Project Settings to get your `VITE_FIREBASE_*` keys for `frontend-react/`.
5. Go to **Project Settings -> Service Accounts -> Generate New Private Key** to download `serviceAccountKey.json` for `admin-streamlit/`.

---

## 2. Running the Customer Storefront (`frontend-react`)

```bash
cd frontend-react
cp .env.example .env
# Edit .env with your Firebase Web App credentials
npm install
npm run dev
```

For production builds:

```bash
npm run build
```

---

## 3. Running the Private Owner Portal (`admin-streamlit`)

```bash
cd admin-streamlit
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env
```

1. Place your downloaded `serviceAccountKey.json` inside `admin-streamlit/` (or point `FIREBASE_SERVICE_ACCOUNT_PATH` in `.env` to its path, or use `.streamlit/secrets.toml` based on `.streamlit/secrets.toml.example`).
2. Set a strong `ADMIN_PASSWORD` in `admin-streamlit/.env`.
3. Launch the private portal:

```bash
streamlit run app.py
```

---

## Firestore Document Schema (`products` collection)

Each document in `products` uses the following schema (managed automatically by `admin-streamlit`):

| Field | Type | Description |
| :--- | :--- | :--- |
| `name` | `string` | Product title |
| `brand` | `string` | Optional brand name |
| `category` | `string` | Category label (dynamically builds storefront filter tabs) |
| `price` | `number` | Price in INR (`₹`) |
| `volume` | `string` | Optional size / edition (e.g. `50 ml`) |
| `description` | `string` | Short editorial overview |
| `ingredients` | `string` | Optional key ingredients & composition |
| `usage` | `string` | Optional application & ritual instructions |
| `orderUrl` | `string` | External checkout or WhatsApp order URL (`https://...`) |
| `imageUrl` | `string` | Compressed Base64 JPEG data URL (`data:image/jpeg;base64,...`, under 200 KB) |
| `inStock` | `boolean` | Availability toggle (`true` / `false`) |
| `createdAt` | `timestamp` | Firestore server timestamp |
| `updatedAt` | `timestamp` | Firestore server timestamp |
