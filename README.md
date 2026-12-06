
# Stockroom — Inventory Management System

Stockroom is a full-stack Inventory Management System developed using the MERN stack as part of the Web Technology Lab Mini Project (Experiments 9 & 10).

It helps manage products, monitor stock levels, maintain supplier information, and track inventory movements. The dashboard provides stock statistics, category-wise analytics, and a reorder queue to identify products that need restocking.

---

## Features

### Dashboard
- View total products and overall inventory value.
- Monitor low-stock and out-of-stock items.
- Visualize category-wise stock using interactive Recharts charts.
- View products that need restocking through the reorder queue.
- Export and print the reorder list.

### Inventory Management
- Add, view, update, and delete products.
- Maintain product name, SKU, category, price, quantity, and reorder level.
- Search products by name or SKU.
- Filter products by category and stock status.
- Sort inventory using different columns.
- Adjust stock using inline +1 and -1 buttons.
- Export inventory data as CSV.

### Suppliers
- Maintain supplier information.
- Manage supplier-related inventory details.

### Stock Movements
- Track stock-in and stock-out operations.
- Maintain records of inventory changes.

### Additional Features
- Light and dark mode.
- Responsive user interface.
- Product form validation.
- Warehouse-themed dashboard design.
- Print-friendly restock sheet.

---

## Tech Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend UI |
| Vite | Frontend development server |
| React Router | Page navigation |
| Axios | API communication |
| Tailwind CSS v4 | Styling |
| Recharts | Inventory charts |
| Lucide React | Icons |
| Node.js | Backend runtime |
| Express.js | REST API |
| MongoDB Atlas | Database |
| Mongoose | MongoDB object modeling |

---

## Project Structure

```text
inventory-mern/
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   └── productRoutes.js
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── seed.js
│   └── server.js
│
├── frontend/
│   ├── public/
│   │   └── images/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   │   ├── Dashboard/
│   │   │   └── Inventory/
│   │   ├── services/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
│
├── .gitignore
└── README.md
```

---

## Prerequisites

Before running the project, make sure you have:

- Node.js installed
- npm installed
- MongoDB Atlas account or a local MongoDB instance
- Git

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone <your-repository-url>
cd inventory-mern
```

### 2. Configure MongoDB

Create a `.env` file inside the `backend/` folder.

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

Replace the connection string with your MongoDB Atlas URI.

Make sure your IP address is allowed under MongoDB Atlas Network Access.

### 3. Install Backend Dependencies

```bash
cd backend
npm install
```

### 4. Start the Backend

```bash
npm run dev
```

The backend runs at:

http://localhost:5000

### 5. Install Frontend Dependencies

Open another terminal from the project root:

```bash
cd frontend
npm install
```

### 6. Start the Frontend

```bash
npm run dev
```

Open the local URL provided by Vite, usually:

http://localhost:5173

---

## Database Setup

The project uses MongoDB Atlas to store inventory data.

A seed script is provided to insert sample products into the database.

To populate the database, run:

```bash
cd backend
npm run seed
```

This inserts 10 sample products for testing and demonstration.

---

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check backend status |
| GET | `/api/products` | Fetch all products |
| GET | `/api/products/:id` | Fetch a product by ID |
| POST | `/api/products` | Add a new product |
| PUT | `/api/products/:id` | Update product details or stock |
| DELETE | `/api/products/:id` | Delete a product |
| GET | `/api/products/stats` | Fetch inventory statistics |

---

## Validation

- SKU must be unique.
- Stock quantity must be a non-negative whole number.
- Product price must be non-negative.
- Invalid product data is rejected by the backend.
- Forms provide validation before submitting data.

---

## Team Development

The project was divided into separate feature modules so that team members could work on different parts of the application.

The main modules include:

- Product and inventory management
- Supplier management
- Stock movement tracking

This modular structure helped keep the code organized and made integration easier.

---

## Future Improvements

- User authentication and role-based access.
- Barcode scanning for products.
- Automatic low-stock notifications.
- Supplier purchase order management.
- Detailed inventory reports.

---

## Contributors

Developed as a team project for the Web Technology Lab.

---

## License

This project was developed for academic purposes.
