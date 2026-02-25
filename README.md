# ByteStock – Computer Inventory Manager

A modern, full-stack inventory management web app targeted for a **computer retail company**. Built with **Node.js**, **Express**, and **SQLite** — no cloud setup required. Just clone, install, and run.

## Features

- **Dashboard** – at-a-glance stats: total products, total inventory value, low-stock alerts, and category count
- **Browse products** – table with product name, description, SKU badge, price, quantity, and status indicator
- **Add products** – modal form with auto-complete for existing categories
- **Edit products** – inline edit via the same modal, pre-filled with current data
- **Update quantity** – dedicated ± stepper modal for quick stock adjustments
- **Delete products** – confirmation dialog to prevent accidental deletions
- **Search & filter** – real-time search by name/SKU/description, plus category dropdown filter
- **Stock status badges** – In Stock / Low Stock (≤ 5) / Out of Stock, colour-coded
- **Pre-populated database** – 20 computer products across 8 categories seeded automatically on first run

### Product Categories
| Category | Examples |
|----------|---------|
| Laptops | Dell XPS 15, MacBook Pro, ThinkPad X1, ASUS ROG |
| Desktops | HP EliteDesk 800, Apple Mac Mini M2 |
| Monitors | Samsung Odyssey, LG UltraWide, Dell UltraSharp |
| Peripherals | Logitech MX Keys, MX Master 3S, Keychron Q1 |
| Components | Nvidia RTX 4080 Super, AMD Ryzen 9, Corsair DDR5, Noctua cooler |
| Storage | Samsung 990 Pro NVMe SSD, Seagate IronWolf HDD |
| Networking | TP-Link Wi-Fi 6E Router |
| Accessories | Anker USB-C Docking Station |

## Tech Stack

| Layer    | Technology |
|----------|------------|
| Backend  | Node.js + Express 5 |
| Database | SQLite via `better-sqlite3` |
| Frontend | Vanilla HTML / CSS / JavaScript |
| Font     | Inter (Google Fonts) |

## Getting Started

```bash
# Install dependencies
npm install

# Start the server (auto-seeds DB on first run)
npm start
```

Then open **http://localhost:3000** in your browser.

## Screenshots

### Dashboard
![Dashboard](https://github.com/user-attachments/assets/745833bf-3473-4134-88ee-32c81fbd73ff)

### Products
![Products](https://github.com/user-attachments/assets/29198a99-6641-42d4-910a-6d169853748a)

## Project Structure

```
├── server.js        # Express REST API
├── database.js      # SQLite setup + 20-product seed data
├── public/
│   ├── index.html   # Single-page app shell
│   ├── style.css    # Dark-mode design system
│   └── app.js       # Frontend logic (no framework)
└── package.json
```

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/products` | List all products (supports `?search=` and `?category=`) |
| GET | `/api/products/:id` | Get single product |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| PATCH | `/api/products/:id/quantity` | Update quantity only |
| DELETE | `/api/products/:id` | Delete product |
| GET | `/api/categories` | List distinct categories |
| GET | `/api/stats` | Dashboard statistics |