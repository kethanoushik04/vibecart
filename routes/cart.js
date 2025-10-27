const express = require('express');
const auth = require('../middleware/auth');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');

const router = express.Router();

// GET /api/cart -> cart + totals (protected)
router.get('/', auth, async (req, res, next) => {
  try {
    const items = await CartItem.find({ user: req.user._id }).populate('product').lean();
    const total = items.reduce((acc, it) => acc + (it.product.price * it.qty), 0);
    res.json({ items, total });
  } catch (err) { next(err); }
});

// POST /api/cart -> add { productId, qty }
router.post('/', auth, async (req, res, next) => {
  try {
    const { productId, qty = 1 } = req.body;
    if (!productId) return res.status(400).json({ error: 'productId required' });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // if the same product exists in cart, increment qty
    let item = await CartItem.findOne({ user: req.user._id, product: productId });
    if (item) {
      item.qty = item.qty + Number(qty);
      await item.save();
    } else {
      item = new CartItem({ user: req.user._id, product: productId, qty: Number(qty) });
      await item.save();
    }
    const populated = await item.populate('product');
    res.status(201).json(populated);
  } catch (err) { next(err); }
});

// DELETE /api/cart/:id -> remove cart item (protected)
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const item = await CartItem.findOneAndDelete({ _id: id, user: req.user._id });
    if (!item) return res.status(404).json({ error: 'Cart item not found' });
    res.json({ success: true });
  } catch (err) { next(err); }
});

// PATCH /api/cart/:id -> update qty (optional)
router.patch('/:id', auth, async (req, res, next) => {
  try {
    const id = req.params.id;
    const { qty } = req.body;
    if (typeof qty !== 'number') return res.status(400).json({ error: 'qty must be a number' });
    const item = await CartItem.findOne({ _id: id, user: req.user._id });
    if (!item) return res.status(404).json({ error: 'Cart item not found' });
    if (qty <= 0) {
      await item.remove();
      return res.json({ removed: true });
    }
    item.qty = qty;
    await item.save();
    const popped = await item.populate('product');
    res.json(popped);
  } catch (err) { next(err); }
});

module.exports = router;
