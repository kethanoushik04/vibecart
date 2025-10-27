const express = require('express');
const Product = require('../models/Product');

const router = express.Router();

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const products = await Product.find().lean();
    res.json(products);
  } catch (err) { next(err); }
});

module.exports = router;
