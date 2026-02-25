# StockFlow – Retail Inventory Manager

A modern, full-stack web app for managing a retail store's inventory. Built with **Node.js**, **Express**, and **SQLite** — no cloud setup required. Just clone, install, and run.

## Features

- **Dashboard** – at-a-glance stats: total products, total inventory value, low-stock alerts, and category count
- **Browse products** – paginated table with product name, description, SKU badge, price, quantity, and status indicator
- **Add products** – modal form with auto-complete for existing categories
- **Edit products** – inline edit via the same modal, pre-filled with current data
- **Update quantity** – dedicated ± stepper modal for quick stock adjustments
- **Delete products** – confirmation dialog to prevent accidental deletions
- **Search & filter** – real-time search by name/SKU/description, plus category dropdown filter
- **Stock status badges** – In Stock / Low Stock (≤ 5) / Out of Stock, colour-coded
- **Pre-populated database** – 20 products across 11 categories seeded automatically on first run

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
![Dashboard](https://github.com/user-attachments/assets/d15ae674-b90d-4c6f-ae72-fae363488a3e)

### Products
![Products](https://github.com/user-attachments/assets/a80117fe-e177-4d75-8bd4-a48a2c9ef118)

### Add Product Modal
![Add Product](https://github.com/user-attachments/assets/956dfed9-0852-4cd8-9a78-6e9952cb4ef8)

### Update Quantity Modal
![Update Quantity](https://github.com/user-attachments/assets/f34a8ecb-8f51-433f-8078-27e26910be24)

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