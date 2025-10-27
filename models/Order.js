const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    qty: { type: Number, required: true },
    priceAtPurchase: { type: Number, required: true }
  }],
  total: { type: Number, required: true },
  name: { type: String }, // checkout fields
  email: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Order', OrderSchema);
