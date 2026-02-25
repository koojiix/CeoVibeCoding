const express = require('express');
const cors = require('cors');
const path = require('path');
const db = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// GET all products (with optional search)
app.get('/api/products', (req, res) => {
  const { search, category } = req.query;
  let query = 'SELECT * FROM products';
  const params = [];

  const conditions = [];
  if (search) {
    conditions.push('(name LIKE ? OR sku LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (category && category !== 'all') {
    conditions.push('category = ?');
    params.push(category);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY created_at DESC';

  const products = db.prepare(query).all(...params);
  res.json(products);
});

// GET single product
app.get('/api/products/:id', (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

// GET all categories
app.get('/api/categories', (req, res) => {
  const categories = db.prepare('SELECT DISTINCT category FROM products ORDER BY category').all();
  res.json(categories.map(c => c.category));
});

// GET dashboard stats
app.get('/api/stats', (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
  const totalValue = db.prepare('SELECT ROUND(SUM(price * quantity), 2) as value FROM products').get().value || 0;
  const lowStock = db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity <= 5').get().count;
  const outOfStock = db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity = 0').get().count;
  const totalCategories = db.prepare('SELECT COUNT(DISTINCT category) as count FROM products').get().count;

  res.json({ totalProducts, totalValue, lowStock, outOfStock, totalCategories });
});

// POST create product
app.post('/api/products', (req, res) => {
  const { name, category, sku, price, quantity, description } = req.body;

  if (!name || !category || !sku || price === undefined || price === null) {
    return res.status(400).json({ error: 'Name, category, SKU, and price are required' });
  }

  try {
    const result = db.prepare(`
      INSERT INTO products (name, category, sku, price, quantity, description)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(name, category, sku, parseFloat(price), parseInt(quantity) || 0, description || '');

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(result.lastInsertRowid);
    res.status(201).json(product);
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'A product with this SKU already exists' });
    }
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// PUT update product
app.put('/api/products/:id', (req, res) => {
  const { name, category, sku, price, quantity, description } = req.body;
  const { id } = req.params;

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  try {
    db.prepare(`
      UPDATE products
      SET name = ?, category = ?, sku = ?, price = ?, quantity = ?, description = ?
      WHERE id = ?
    `).run(
      name || existing.name,
      category || existing.category,
      sku || existing.sku,
      price !== undefined ? parseFloat(price) : existing.price,
      quantity !== undefined ? parseInt(quantity) : existing.quantity,
      description !== undefined ? description : existing.description,
      id
    );

    const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
    res.json(updated);
  } catch (err) {
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ error: 'A product with this SKU already exists' });
    }
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// PATCH update quantity only
app.patch('/api/products/:id/quantity', (req, res) => {
  const { quantity } = req.body;
  const { id } = req.params;

  if (quantity === undefined || quantity === null) {
    return res.status(400).json({ error: 'Quantity is required' });
  }
  if (parseInt(quantity) < 0) {
    return res.status(400).json({ error: 'Quantity cannot be negative' });
  }

  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  db.prepare('UPDATE products SET quantity = ? WHERE id = ?').run(parseInt(quantity), id);
  const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  res.json(updated);
});

// DELETE product
app.delete('/api/products/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found' });

  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.json({ message: 'Product deleted successfully' });
});

// Serve the frontend for all other routes
app.get('/{*path}', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Inventory Manager running at http://localhost:${PORT}`);
});

module.exports = app;
