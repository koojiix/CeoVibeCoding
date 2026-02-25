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
    ['Dell XPS 15 Laptop', 'Laptops', 'LAP-001', 1799.99, 20, 'Intel Core i7-13700H, 16GB RAM, 512GB SSD, 15.6" OLED display'],
    ['Apple MacBook Pro 14"', 'Laptops', 'LAP-002', 1999.99, 15, 'Apple M3 Pro chip, 18GB RAM, 512GB SSD, Liquid Retina XDR'],
    ['Lenovo ThinkPad X1 Carbon', 'Laptops', 'LAP-003', 1549.99, 12, 'Intel Core i7, 16GB RAM, 1TB SSD, 14" IPS anti-glare display'],
    ['ASUS ROG Strix G16 Gaming Laptop', 'Laptops', 'LAP-004', 1349.99, 10, 'Intel Core i9, RTX 4070, 32GB RAM, 1TB SSD, 165Hz display'],
    ['HP EliteDesk 800 Desktop', 'Desktops', 'DSK-001', 1099.99, 8, 'Intel Core i7-12700, 16GB DDR5, 512GB SSD, Windows 11 Pro'],
    ['Apple Mac Mini M2', 'Desktops', 'DSK-002', 699.99, 18, 'Apple M2 chip, 8GB RAM, 256GB SSD, compact desktop powerhouse'],
    ['Samsung Odyssey 27" QHD Monitor', 'Monitors', 'MON-001', 449.99, 25, '27" QHD 1440p, 165Hz, 1ms, AMD FreeSync Premium curved monitor'],
    ['LG UltraWide 34" Monitor', 'Monitors', 'MON-002', 549.99, 14, '34" IPS UltraWide 3440x1440, HDR10, USB-C 65W charging'],
    ['Dell UltraSharp 27" 4K Monitor', 'Monitors', 'MON-003', 629.99, 11, '27" 4K IPS, USB-C hub, factory-calibrated colour accuracy'],
    ['Logitech MX Keys Keyboard', 'Peripherals', 'PER-001', 109.99, 50, 'Wireless illuminated keyboard, multi-device, USB-C charging'],
    ['Logitech MX Master 3S Mouse', 'Peripherals', 'PER-002', 99.99, 60, 'Ergonomic wireless mouse, 8K DPI, MagSpeed scroll wheel'],
    ['Keychron Q1 Mechanical Keyboard', 'Peripherals', 'PER-003', 169.99, 30, 'Compact 75% hot-swap mechanical keyboard, QMK compatible'],
    ['Nvidia RTX 4080 Super GPU', 'Components', 'CMP-001', 999.99, 7, '16GB GDDR6X, DLSS 3, ray tracing, PCIe 4.0 graphics card'],
    ['AMD Ryzen 9 7950X CPU', 'Components', 'CMP-002', 549.99, 13, '16-core 32-thread desktop processor, 4.5GHz base, AM5 socket'],
    ['Corsair Vengeance 32GB DDR5 RAM', 'Components', 'CMP-003', 119.99, 45, '32GB (2x16GB) DDR5-5600, CL36, Intel XMP 3.0 compatible'],
    ['Samsung 990 Pro 2TB NVMe SSD', 'Storage', 'STR-001', 179.99, 35, 'PCIe 4.0 NVMe M.2 SSD, 7450MB/s read, 6900MB/s write'],
    ['Seagate IronWolf 4TB HDD', 'Storage', 'STR-002', 89.99, 28, '3.5" SATA NAS hard drive, CMR, 180TB/year workload'],
    ['TP-Link Archer AXE75 Wi-Fi 6E Router', 'Networking', 'NET-001', 199.99, 16, 'Tri-band AXE5400, Wi-Fi 6E, 8 streams, OneMesh compatible'],
    ['Anker USB-C 12-in-1 Docking Station', 'Accessories', 'ACC-001', 129.99, 40, 'Dual 4K HDMI, 100W PD, USB-A/C, SD card, Ethernet hub'],
    ['Noctua NH-D15 CPU Cooler', 'Components', 'CMP-004', 99.99, 22, 'Dual-tower air cooler, 2x140mm fans, 250W TDP, universal socket'],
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
