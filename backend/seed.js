require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const Product = require('./models/Product');

// A realistic mix: healthy stock, low stock, and out-of-stock items.
const products = [
  { sku: 'MSE-WL-001', name: 'Wireless Mouse', category: 'Electronics', price: 799, quantity: 45, reorderLevel: 10, unit: 'pcs' },
  { sku: 'KBD-MX-002', name: 'Mechanical Keyboard', category: 'Electronics', price: 3499, quantity: 8, reorderLevel: 10, unit: 'pcs' },
  { sku: 'HUB-UC-003', name: 'USB-C Hub 7-in-1', category: 'Electronics', price: 1899, quantity: 0, reorderLevel: 8, unit: 'pcs' },
  { sku: 'MON-24-004', name: '24-inch LED Monitor', category: 'Electronics', price: 9499, quantity: 12, reorderLevel: 5, unit: 'pcs' },
  { sku: 'PPR-A4-005', name: 'A4 Copier Paper (500 sheets)', category: 'Stationery', price: 349, quantity: 120, reorderLevel: 40, unit: 'ream' },
  { sku: 'PEN-GL-006', name: 'Gel Pens, Pack of 10', category: 'Stationery', price: 120, quantity: 15, reorderLevel: 25, unit: 'pack' },
  { sku: 'NTB-SP-007', name: 'Spiral Notebook', category: 'Stationery', price: 85, quantity: 200, reorderLevel: 50, unit: 'pcs' },
  { sku: 'CHR-ER-008', name: 'Ergonomic Office Chair', category: 'Furniture', price: 8999, quantity: 6, reorderLevel: 5, unit: 'pcs' },
  { sku: 'DSK-ST-009', name: 'Standing Desk', category: 'Furniture', price: 15999, quantity: 3, reorderLevel: 4, unit: 'pcs' },
  { sku: 'SAN-HD-010', name: 'Hand Sanitizer 500 ml', category: 'Cleaning', price: 210, quantity: 0, reorderLevel: 20, unit: 'bottle' },
];

const seed = async () => {
  await connectDB();
  try {
    await Product.deleteMany({});
    const created = await Product.insertMany(products);
    console.log(`Seeded ${created.length} products`);
  } catch (err) {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

seed();
