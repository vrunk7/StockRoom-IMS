Save this as `README.md` in your root project folder (alongside `backend/` and `frontend/`):

```markdown
# Stockroom — Inventory Management System (MERN Stack)

**Stockroom** is a full-stack Inventory Management System built with **MongoDB, Express.js, React.js, and Node.js** for the Web Technology Lab Mini Project (Experiments 9 & 10). It provides real-time stock tracking, automated low-stock alerts, category analytics, and modular support for supplier management and stock movement logging.

---

## Features

- **Analytics Dashboard:** Live KPI cards (Total Products, Inventory Value, Low Stock, Out of Stock), interactive Recharts bar chart (Units vs. Value toggle), and a prioritized **Reorder Queue** with `+10` quick restock.
- **Inventory Catalog CRUD:** Create, read, update, and delete products with client- and server-side validation (unique SKU enforcement, whole-number quantities, non-negative prices).
- **Quick Stock Controls:** Inline `+1` / `-1` stock stepper, multi-column sorting, live search by name/SKU, and category/status filtering.
- **Export & Print Ready:** One-click CSV export for inventory and reorder lists, plus a print-optimized Restock Sheet (`@media print` forces light mode on paper).
- **Light & Dark Mode:** Theme toggle persisted in `localStorage` using CSS custom properties.
- **Modular Team Architecture:** Vertical feature-slice structure with clean plug-in points in `server.js` and `App.jsx` for Suppliers (`/api/suppliers`) and Stock Movements (`/api/movements`).

---

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Axios, Tailwind CSS v4, Recharts, Lucide React
- **Backend:** Node.js, Express.js, CORS, Dotenv
- **Database:** MongoDB Atlas with Mongoose ODM (Schemas, Virtuals, Aggregation Pipelines)

---

## Project Structure

```text
inventory-mern/
├── backend/
│   ├── config/
│   │   └── db.js               # MongoDB Atlas connection
│   ├── models/
│   │   └── Product.js          # Mongoose Product schema + virtual status
│   ├── routes/
│   │   └── productRoutes.js    # REST CRUD + /stats aggregation endpoint
│   ├── .env.example            # Environment variable template
│   ├── package.json
│   ├── seed.js                 # Populates 10 sample products
│   └── server.js               # Express entry point & middleware
├── frontend/
│   ├── public/images/          # Warehouse banner & empty-state illustrations
│   ├── src/
│   │   ├── components/         # StatCard, StatusBadge, ProductTable, ProductFormModal, Toast
│   │   ├── pages/
│   │   │   ├── Dashboard/      # DashboardPage.jsx
│   │   │   └── Inventory/      # InventoryPage.jsx
│   │   ├── services/api.js     # Shared Axios instance (/api proxy)
│   │   ├── utils/              # stock.js, csv.js
│   │   ├── App.jsx             # Navbar, theme toggle & routes
│   │   └── index.css           # Stockroom theme tokens, dark mode & print CSS
│   ├── package.json
│   └── vite.config.js          # Vite dev proxy (/api -> http://localhost:5000)
└── README.md

```

---

## Prerequisites

* **Node.js** v18+ and **npm** v9+
* **MongoDB Atlas** cluster (or local MongoDB instance)

---

## Installation & Running Locally

### 1. Configure Backend Environment

Inside `backend/`, create a `.env` file (copy from `.env.example`) and add your MongoDB URI:

```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/inventory_db?retryWrites=true&w=majority

```

> **Note:** Ensure your IP address (`0.0.0.0/0` for development) is allowlisted under **Network Access** in MongoDB Atlas.

### 2. Install & Start the Backend

```bash
cd backend
npm install
npm run seed    # Optional: inserts 10 sample products into MongoDB
npm run dev     # Starts Express API on http://localhost:5000

```

### 3. Install & Start the Frontend

Open a second terminal:

```bash
cd frontend
npm install
npm run dev     # Starts Vite React app on http://localhost:5173

```

Open **http://localhost:5173** in your browser.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API server health check |
| `GET` | `/api/products` | Fetch all products (sorted newest first) |
| `GET` | `/api/products/stats` | Aggregated KPIs, category totals, and reorder queue |
| `GET` | `/api/products/:id` | Fetch a single product by ID |
| `POST` | `/api/products` | Create a new product |
| `PUT` | `/api/products/:id` | Update product details or adjust stock quantity |
| `DELETE` | `/api/products/:id` | Delete a product |
| `ALL` | `/api/suppliers` | Supplier directory & quick restock (Module 2) |
| `ALL` | `/api/movements` | Stock-In / Stock-Out audit log (Module 3) |

---

## Team Contributions

| Member | Module | Files Owned |
| --- | --- | --- |
| **Varun K** | Core Shell, Inventory CRUD & Analytics Dashboard | `server.js`, `Product.js`, `productRoutes.js`, `DashboardPage.jsx`, `InventoryPage.jsx`, shared components |
| **---** | Suppliers Directory & Quick Restock | `Supplier.js`, `supplierRoutes.js`, `SuppliersPage.jsx` |
| **---** | Stock-In / Stock-Out Audit Log | `Movement.js`, `movementRoutes.js`, `MovementsPage.jsx` |

```

```
