require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.status(200).json({ success: true, message: 'Inventory API is running' });
});

// ---- Feature routes ---------------------------------------------------
app.use('/api/products', require('./routes/productRoutes'));

// TODO: TEAMMATE_ROUTE (Mate 2 - Suppliers): uncomment after adding models/Supplier.js + routes/supplierRoutes.js
// app.use('/api/suppliers', require('./routes/supplierRoutes'));

// TODO: TEAMMATE_ROUTE (Mate 3 - Movements): uncomment after adding models/Movement.js + routes/movementRoutes.js
// app.use('/api/movements', require('./routes/movementRoutes'));
// ------------------------------------------------------------------------

// Unknown /api route -> 404 JSON
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Central error handler (bad JSON body -> 400, anything else -> 500)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body contains invalid JSON' });
  }
  console.error(err);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;

connectDB().then(() => {
  app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
});
