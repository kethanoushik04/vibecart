const Product = require("../models/Product");

const MOCK_PRODUCTS = [
  { name: "Vibe T-Shirt", price: 299 },
  { name: "Vibe Sneakers", price: 1999 },
  { name: "Vibe Hoodie", price: 799 },
  { name: "Vibe Cap", price: 249 },
  { name: "Vibe Backpack", price: 1299 },
  { name: "Vibe Earbuds", price: 1499 },
  { name: "Vibe Mug", price: 199 },
];

async function seedProductsIfEmpty() {
  const count = await Product.countDocuments();
  if (count === 0) {
    console.log("Seeding products...");
    await Product.insertMany(MOCK_PRODUCTS);
    console.log("Products seeded.");
  } else {
    console.log(`Products already present: ${count}`);
  }
}

module.exports = { seedProductsIfEmpty };
