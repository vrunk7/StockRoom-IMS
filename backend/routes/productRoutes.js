const express = require('express');
const mongoose = require('mongoose');
const Product = require('../models/Product');

const router = express.Router();

// Only these fields may be written from a request body.
const FIELDS = ['sku', 'name', 'category', 'price', 'quantity', 'reorderLevel', 'unit'];
const pickFields = (body = {}) =>
  FIELDS.reduce((acc, key) => {
    if (body[key] !== undefined) acc[key] = body[key];
    return acc;
  }, {});

// Turns Mongoose / MongoDB errors into structured JSON with the right status code.
const handleError = (res, err) => {
  if (err.name === 'ValidationError') {
    const errors = {};
    Object.values(err.errors).forEach((e) => {
      errors[e.path] = e.message;
    });
    return res.status(400).json({ success: false, message: Object.values(errors)[0], errors });
  }
  if (err.code === 11000) {
    const sku = err.keyValue && err.keyValue.sku;
    return res.status(400).json({
      success: false,
      message: `SKU "${sku}" already exists`,
      errors: { sku: 'This SKU is already in use' },
    });
  }
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid value for "${err.path}"` });
  }
  console.error(err);
  return res.status(500).json({ success: false, message: 'Internal server error' });
};

// Rejects malformed ids with 400 before they reach the database.
const validateId = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ success: false, message: 'Invalid product id' });
  }
  next();
};

// GET /api/products/stats  -> dashboard KPIs, category totals, reorder queue
// NOTE: must be declared BEFORE "/:id" or "stats" would be treated as an id.
router.get('/stats', async (req, res) => {
  try {
    const [totals] = await Product.aggregate([
      {
        $group: {
          _id: null,
          totalProducts: { $sum: 1 },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
          lowStock: {
            $sum: {
              $cond: [
                { $and: [{ $gt: ['$quantity', 0] }, { $lte: ['$quantity', '$reorderLevel'] }] },
                1,
                0,
              ],
            },
          },
          outOfStock: { $sum: { $cond: [{ $eq: ['$quantity', 0] }, 1, 0] } },
        },
      },
    ]);

    const categories = await Product.aggregate([
      {
        $group: {
          _id: '$category',
          productCount: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        },
      },
      { $project: { _id: 0, category: '$_id', productCount: 1, totalQuantity: 1, totalValue: 1 } },
      { $sort: { category: 1 } },
    ]);

    // Items at or below their reorder level (includes out-of-stock), most urgent first.
    const reorderQueue = await Product.find({ $expr: { $lte: ['$quantity', '$reorderLevel'] } }).sort({
      quantity: 1,
      name: 1,
    });

    res.status(200).json({
      success: true,
      data: {
        totalProducts: totals ? totals.totalProducts : 0,
        totalValue: totals ? totals.totalValue : 0,
        lowStock: totals ? totals.lowStock : 0,
        outOfStock: totals ? totals.outOfStock : 0,
        categories,
        reorderQueue,
      },
    });
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/products  -> all products, newest first
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: products.length, data: products });
  } catch (err) {
    handleError(res, err);
  }
});

// GET /api/products/:id
router.get('/:id', validateId, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, data: product });
  } catch (err) {
    handleError(res, err);
  }
});

// POST /api/products
router.post('/', async (req, res) => {
  try {
    const product = await Product.create(pickFields(req.body));
    res.status(201).json({ success: true, message: 'Product created', data: product });
  } catch (err) {
    handleError(res, err);
  }
});

// PUT /api/products/:id  (partial updates allowed, e.g. { quantity: 30 })
router.put('/:id', validateId, async (req, res) => {
  try {
    const updates = pickFields(req.body);
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ success: false, message: 'No valid fields to update' });
    }
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { new: true, runValidators: true }
    );
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, message: 'Product updated', data: product });
  } catch (err) {
    handleError(res, err);
  }
});

// DELETE /api/products/:id
router.delete('/:id', validateId, async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.status(200).json({ success: true, message: 'Product deleted', data: product });
  } catch (err) {
    handleError(res, err);
  }
});

module.exports = router;
