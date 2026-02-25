const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = path.join(__dirname, 'inventory.db');

const db = new Database(DB_PATH);

// Create products table
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    price REAL NOT NULL,
    quantity INTEGER NOT NULL DEFAULT 0,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

// Create trigger to auto-update updated_at
db.exec(`
  CREATE TRIGGER IF NOT EXISTS update_products_timestamp
  AFTER UPDATE ON products
  BEGIN
    UPDATE products SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
  END
`);

// Pre-populate with 20 products if table is empty
const count = db.prepare('SELECT COUNT(*) as count FROM products').get();
if (count.count === 0) {
  const insert = db.prepare(`
    INSERT INTO products (name, category, sku, price, quantity, description)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  const products = [
    ['Apple iPhone 15 Pro', 'Electronics', 'ELEC-001', 999.99, 25, 'Latest iPhone with titanium design and A17 Pro chip'],
    ['Samsung 65" QLED TV', 'Electronics', 'ELEC-002', 1299.99, 10, '4K QLED Smart TV with Quantum HDR'],
    ['Sony WH-1000XM5 Headphones', 'Electronics', 'ELEC-003', 349.99, 40, 'Industry-leading noise cancelling wireless headphones'],
    ['Nike Air Max 270', 'Footwear', 'FOOT-001', 150.00, 60, 'Comfortable lifestyle shoes with Air Max cushioning'],
    ['Adidas Ultraboost 23', 'Footwear', 'FOOT-002', 180.00, 45, 'High-performance running shoes with Boost midsole'],
    ["Levi's 501 Original Jeans", 'Clothing', 'CLTH-001', 69.99, 120, 'Classic straight fit jeans in blue denim'],
    ['North Face Puffer Jacket', 'Clothing', 'CLTH-002', 229.99, 35, 'Warm and lightweight insulated winter jacket'],
    ['Dyson V15 Vacuum Cleaner', 'Home Appliances', 'HOME-001', 749.99, 15, 'Cordless vacuum with laser dust detection'],
    ['Instant Pot Duo 7-in-1', 'Kitchen', 'KTCH-001', 89.99, 50, 'Multi-use pressure cooker, slow cooker, rice cooker and more'],
    ['KitchenAid Stand Mixer', 'Kitchen', 'KTCH-002', 449.99, 20, 'Professional 5qt stand mixer with tilt-head design'],
    ['Yoga Mat Premium', 'Sports & Fitness', 'SPRT-001', 49.99, 80, 'Non-slip 6mm thick yoga mat with carrying strap'],
    ['Adjustable Dumbbell Set', 'Sports & Fitness', 'SPRT-002', 299.99, 18, 'Space-saving adjustable dumbbells 5-50lbs each'],
    ['The Psychology of Money', 'Books', 'BOOK-001', 18.99, 150, 'Timeless lessons on wealth, greed, and happiness by Morgan Housel'],
    ['Atomic Habits', 'Books', 'BOOK-002', 16.99, 200, 'An easy way to build good habits and break bad ones by James Clear'],
    ['LEGO Technic Ferrari', 'Toys & Games', 'TOYS-001', 189.99, 22, 'Detailed LEGO Technic model of Ferrari 488 GTE'],
    ['Organic Green Tea (100 bags)', 'Food & Beverage', 'FOOD-001', 12.99, 300, 'Premium organic green tea bags, naturally caffeinated'],
    ['Premium Coffee Beans 1kg', 'Food & Beverage', 'FOOD-002', 24.99, 180, 'Single-origin Arabica coffee beans, medium roast'],
    ['L\'Oreal Serum Vitamin C', 'Beauty & Personal Care', 'BTUY-001', 32.99, 90, 'Brightening face serum with 12% pure Vitamin C'],
    ['Moleskine Classic Notebook', 'Stationery', 'STAT-001', 22.99, 110, 'Hard cover ruled notebook, A5 size, 240 pages'],
    ['Anker 65W USB-C Charger', 'Electronics', 'ELEC-004', 35.99, 75, 'Compact fast charger with GaN technology, 3-port USB-C/A'],
  ];

  const insertMany = db.transaction((items) => {
    for (const item of items) {
      insert.run(...item);
    }
  });

  insertMany(products);
  console.log('Database seeded with 20 products.');
}

module.exports = db;
