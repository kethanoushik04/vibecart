const express = require('express');
const auth = require('../middleware/auth');
const CartItem = require('../models/CartItem');
const Product = require('../models/Product');
const Order = require('../models/Order');

const router = express.Router();


router.post('/', auth, async (req, res, next) => {
  try {
    let { cartItems, name, email } = req.body;

    if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
      const stored = await CartItem.find({ user: req.user._id }).populate('product').lean();
      cartItems = stored.map(i => ({ productId: i.product._id.toString(), qty: i.qty }));
    }

    const productIds = cartItems.map(ci => ci.productId);
    const products = await Product.find({ _id: { $in: productIds } }).lean();
    const productMap = new Map(products.map(p => [p._id.toString(), p]));

    const itemsDetailed = cartItems.map(ci => {
      const prod = productMap.get(ci.productId);
      if (!prod) throw new Error('Product not found during checkout: ' + ci.productId);
      return {
        product: prod._id,
        qty: Number(ci.qty),
        priceAtPurchase: prod.price,
        name: prod.name
      };
    });

    const total = itemsDetailed.reduce((acc, it) => acc + (it.priceAtPurchase * it.qty), 0);

    const order = new Order({
      user: req.user._id,
      items: itemsDetailed.map(it => ({ product: it.product, qty: it.qty, priceAtPurchase: it.priceAtPurchase })),
      total,
      name: name || req.user.name,
      email: email || req.user.email
    });
    await order.save();

    await CartItem.deleteMany({ user: req.user._id });

    const receipt = {
      orderId: order._id,
      total,
      items: itemsDetailed.map(it => ({ name: it.name, qty: it.qty, price: it.priceAtPurchase })),
      timestamp: order.createdAt
    };

    res.json({ receipt });
  } catch (err) { next(err); }
});

module.exports = router;
  