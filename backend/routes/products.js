const express = require('express');
const router  = express.Router();

// Static product catalog (can be moved to MongoDB later)
const products = [
  {
    id: 'headphones', name: 'AeroSound Pro Wireless Headphones', brand: 'AeroSound',
    price: 4999, mrp: 8999, rating: 4.5, reviews: 1284,
    image: 'assets/p-headphones.jpg', category: 'Electronics', weightKg: 0.3,
    description: 'Premium over-ear headphones with active noise cancellation and 40-hour battery life.',
    inStock: true,
  },
  {
    id: 'watch', name: 'PulseFit Smart Watch Series 7', brand: 'PulseFit',
    price: 7499, mrp: 12999, rating: 4.4, reviews: 892,
    image: 'assets/p-watch.jpg', category: 'Electronics', weightKg: 0.1,
    description: 'Track health, fitness and notifications with always-on AMOLED display.',
    inStock: true,
  },
  {
    id: 'phone', name: 'Nova X1 5G Smartphone 128GB', brand: 'Nova',
    price: 24999, mrp: 32999, rating: 4.6, reviews: 3120,
    image: 'assets/p-phone.jpg', category: 'Electronics', weightKg: 0.25,
    description: '6.7-inch OLED, triple camera, 5000mAh battery, ultra-fast 5G.',
    inStock: true,
  },
  {
    id: 'shoes', name: 'StrideMax Running Shoes', brand: 'StrideMax',
    price: 2499, mrp: 4999, rating: 4.3, reviews: 540,
    image: 'assets/p-shoes.jpg', category: 'Fashion', weightKg: 0.6,
    description: 'Lightweight cushioned running shoes built for daily comfort.',
    inStock: true,
  },
  {
    id: 'backpack', name: 'UrbanCarry Laptop Backpack 25L', brand: 'UrbanCarry',
    price: 1799, mrp: 2999, rating: 4.5, reviews: 410,
    image: 'assets/p-backpack.jpg', category: 'Fashion', weightKg: 0.9,
    description: 'Water-resistant backpack with padded laptop sleeve and USB charging port.',
    inStock: true,
  },
  {
    id: 'sunglasses', name: 'SkyView Aviator Sunglasses', brand: 'SkyView',
    price: 1299, mrp: 2499, rating: 4.2, reviews: 220,
    image: 'assets/p-sunglasses.jpg', category: 'Fashion', weightKg: 0.05,
    description: 'UV400 polarized lenses with classic gold frame.',
    inStock: true,
  },
  {
    id: 'speaker', name: 'BoomBox Portable Bluetooth Speaker', brand: 'BoomBox',
    price: 2199, mrp: 3499, rating: 4.4, reviews: 670,
    image: 'assets/p-speaker.jpg', category: 'Electronics', weightKg: 0.5,
    description: 'Rich bass, IPX7 waterproof, 20-hour playtime.',
    inStock: true,
  },
  {
    id: 'coffee', name: 'BrewArt Espresso Coffee Maker', brand: 'BrewArt',
    price: 8999, mrp: 13999, rating: 4.6, reviews: 312,
    image: 'assets/p-coffee.jpg', category: 'Home', weightKg: 4.2,
    description: '15-bar pump espresso machine with steam wand for cafe-quality coffee.',
    inStock: true,
  },
];

// GET /api/products
router.get('/', (req, res) => {
  const { category, q } = req.query;
  let result = [...products];
  if (category) result = result.filter(p => p.category.toLowerCase() === category.toLowerCase());
  if (q) {
    const query = q.toLowerCase();
    result = result.filter(p =>
      p.name.toLowerCase().includes(query) ||
      p.brand.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query)
    );
  }
  res.json(result);
});

// GET /api/products/:id
router.get('/:id', (req, res) => {
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

module.exports = router;
