const API = '/api';

let allProducts = [];
let currentDeleteId = null;
let currentQtyId = null;
let editingId = null;

// ─── Utility ───────────────────────────────────────────────────────────────

function fmt(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(n);
}

function showToast(msg, type = 'success') {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.className = `toast toast--${type}`;
  toast.classList.remove('hidden');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => toast.classList.add('hidden'), 3000);
}

function getStatus(qty) {
  if (qty === 0) return ['Out of Stock', 'out-of-stock'];
  if (qty <= 5) return ['Low Stock', 'low-stock'];
  return ['In Stock', 'in-stock'];
}

// ─── API helpers ───────────────────────────────────────────────────────────

async function apiFetch(path, options = {}) {
  const res = await fetch(API + path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

// ─── Stats ─────────────────────────────────────────────────────────────────

async function loadStats() {
  const stats = await apiFetch('/stats');
  document.getElementById('statTotalProducts').textContent = stats.totalProducts;
  document.getElementById('statTotalValue').textContent = fmt(stats.totalValue);
  document.getElementById('statLowStock').textContent = stats.lowStock;
  document.getElementById('statCategories').textContent = stats.totalCategories;
}

// ─── Products ──────────────────────────────────────────────────────────────

async function loadProducts(search = '', category = 'all') {
  const params = new URLSearchParams();
  if (search) params.set('search', search);
  if (category !== 'all') params.set('category', category);
  const qs = params.toString();
  allProducts = await apiFetch('/products' + (qs ? '?' + qs : ''));
  renderProductsTable(allProducts);
}

function renderProductsTable(products) {
  const tbody = document.getElementById('productsTableBody');
  const empty = document.getElementById('emptyState');

  if (products.length === 0) {
    tbody.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }
  empty.classList.add('hidden');

  tbody.innerHTML = products.map(p => {
    const [statusLabel, statusClass] = getStatus(p.quantity);
    return `
      <tr>
        <td>
          <div class="product-cell">
            <span class="product-name">${escHtml(p.name)}</span>
            <span class="product-desc">${escHtml(p.description || '')}</span>
          </div>
        </td>
        <td>${escHtml(p.category)}</td>
        <td><span class="sku-badge">${escHtml(p.sku)}</span></td>
        <td>${fmt(p.price)}</td>
        <td>
          <div class="qty-display">
            <span class="qty-number">${p.quantity}</span>
            <button class="qty-edit-btn" data-id="${p.id}" data-name="${escHtml(p.name)}" data-qty="${p.quantity}">Edit</button>
          </div>
        </td>
        <td><span class="status-badge status-badge--${statusClass}">${statusLabel}</span></td>
        <td>
          <div class="actions-cell">
            <button class="btn-icon" title="Edit product" data-action="edit" data-id="${p.id}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
            <button class="btn-icon btn-icon--red" title="Delete product" data-action="delete" data-id="${p.id}" data-name="${escHtml(p.name)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function renderRecentTable(products) {
  const tbody = document.getElementById('recentProductsBody');
  const recent = products.slice(0, 8);
  tbody.innerHTML = recent.map(p => {
    const [statusLabel, statusClass] = getStatus(p.quantity);
    return `
      <tr>
        <td>
          <div class="product-cell">
            <span class="product-name">${escHtml(p.name)}</span>
          </div>
        </td>
        <td>${escHtml(p.category)}</td>
        <td><span class="sku-badge">${escHtml(p.sku)}</span></td>
        <td>${fmt(p.price)}</td>
        <td>${p.quantity}</td>
        <td><span class="status-badge status-badge--${statusClass}">${statusLabel}</span></td>
      </tr>`;
  }).join('');
}

function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// ─── Categories ────────────────────────────────────────────────────────────

async function loadCategories() {
  const cats = await apiFetch('/categories');
  const select = document.getElementById('categoryFilter');
  const datalist = document.getElementById('categoryList');

  // Update filter dropdown
  const existing = [...select.options].map(o => o.value);
  cats.forEach(c => {
    if (!existing.includes(c)) {
      const opt = new Option(c, c);
      select.add(opt);
    }
  });

  // Update datalist for form
  datalist.innerHTML = cats.map(c => `<option value="${escHtml(c)}">`).join('');
}

// ─── Navigation ────────────────────────────────────────────────────────────

async function showDashboard() {
  document.getElementById('dashboardView').classList.remove('hidden');
  document.getElementById('productsView').classList.add('hidden');
  document.getElementById('pageTitle').textContent = 'Dashboard';
  setActiveNav('dashboard');

  await loadStats();
  const products = await apiFetch('/products');
  renderRecentTable(products);
}

async function showProducts() {
  document.getElementById('dashboardView').classList.add('hidden');
  document.getElementById('productsView').classList.remove('hidden');
  document.getElementById('pageTitle').textContent = 'Products';
  setActiveNav('products');

  await loadCategories();
  await loadProducts(
    document.getElementById('searchInput').value,
    document.getElementById('categoryFilter').value
  );
}

function setActiveNav(view) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.view === view);
  });
}

// ─── Product Modal ─────────────────────────────────────────────────────────

function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Add Product';
  document.getElementById('submitBtn').textContent = 'Add Product';
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  document.getElementById('productModal').classList.remove('hidden');
}

async function openEditModal(id) {
  const product = allProducts.find(p => p.id === id) || await apiFetch(`/products/${id}`);
  editingId = id;

  document.getElementById('modalTitle').textContent = 'Edit Product';
  document.getElementById('submitBtn').textContent = 'Save Changes';
  document.getElementById('productId').value = id;
  document.getElementById('productName').value = product.name;
  document.getElementById('productSku').value = product.sku;
  document.getElementById('productCategory').value = product.category;
  document.getElementById('productPrice').value = product.price;
  document.getElementById('productQuantity').value = product.quantity;
  document.getElementById('productDescription').value = product.description || '';
  document.getElementById('productModal').classList.remove('hidden');
}

function closeProductModal() {
  document.getElementById('productModal').classList.add('hidden');
}

async function handleProductSubmit(e) {
  e.preventDefault();
  const payload = {
    name: document.getElementById('productName').value.trim(),
    sku: document.getElementById('productSku').value.trim(),
    category: document.getElementById('productCategory').value.trim(),
    price: parseFloat(document.getElementById('productPrice').value),
    quantity: parseInt(document.getElementById('productQuantity').value) || 0,
    description: document.getElementById('productDescription').value.trim(),
  };

  try {
    if (editingId) {
      await apiFetch(`/products/${editingId}`, { method: 'PUT', body: JSON.stringify(payload) });
      showToast('Product updated successfully');
    } else {
      await apiFetch('/products', { method: 'POST', body: JSON.stringify(payload) });
      showToast('Product added successfully');
    }
    closeProductModal();
    await refreshCurrentView();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Quantity Modal ─────────────────────────────────────────────────────────

function openQtyModal(id, name, qty) {
  currentQtyId = id;
  document.getElementById('qtyProductName').textContent = name;
  document.getElementById('qtyInput').value = qty;
  document.getElementById('quantityModal').classList.remove('hidden');
}

function closeQtyModal() {
  document.getElementById('quantityModal').classList.add('hidden');
  currentQtyId = null;
}

async function saveQuantity() {
  const qty = parseInt(document.getElementById('qtyInput').value);
  if (isNaN(qty) || qty < 0) {
    showToast('Please enter a valid quantity', 'error');
    return;
  }
  try {
    await apiFetch(`/products/${currentQtyId}/quantity`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity: qty }),
    });
    showToast('Quantity updated');
    closeQtyModal();
    await refreshCurrentView();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Delete Modal ───────────────────────────────────────────────────────────

function openDeleteModal(id, name) {
  currentDeleteId = id;
  document.getElementById('deleteProductName').textContent = name;
  document.getElementById('deleteModal').classList.remove('hidden');
}

function closeDeleteModal() {
  document.getElementById('deleteModal').classList.add('hidden');
  currentDeleteId = null;
}

async function confirmDelete() {
  try {
    await apiFetch(`/products/${currentDeleteId}`, { method: 'DELETE' });
    showToast('Product deleted');
    closeDeleteModal();
    await refreshCurrentView();
  } catch (err) {
    showToast(err.message, 'error');
  }
}

// ─── Refresh ────────────────────────────────────────────────────────────────

async function refreshCurrentView() {
  const isDashboard = !document.getElementById('dashboardView').classList.contains('hidden');
  if (isDashboard) {
    await showDashboard();
  } else {
    await loadCategories();
    await loadProducts(
      document.getElementById('searchInput').value,
      document.getElementById('categoryFilter').value
    );
  }
}

// ─── Event Listeners ────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  // Navigation
  document.querySelectorAll('.nav-item').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      if (el.dataset.view === 'dashboard') showDashboard();
      else if (el.dataset.view === 'products') showProducts();
      // Close mobile sidebar
      document.querySelector('.sidebar').classList.remove('open');
    });
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    document.querySelector('.sidebar').classList.toggle('open');
  });

  document.getElementById('viewAllBtn').addEventListener('click', () => showProducts());

  // Add product button
  document.getElementById('addProductBtn').addEventListener('click', () => {
    openAddModal();
    loadCategories(); // Ensure datalist is populated
  });

  // Product form submit
  document.getElementById('productForm').addEventListener('submit', handleProductSubmit);

  // Modal close buttons
  document.getElementById('modalClose').addEventListener('click', closeProductModal);
  document.getElementById('cancelBtn').addEventListener('click', closeProductModal);
  document.getElementById('quantityModalClose').addEventListener('click', closeQtyModal);
  document.getElementById('qtyCancel').addEventListener('click', closeQtyModal);
  document.getElementById('deleteModalClose').addEventListener('click', closeDeleteModal);
  document.getElementById('deleteCancelBtn').addEventListener('click', closeDeleteModal);

  // Qty modal controls
  document.getElementById('qtyIncrement').addEventListener('click', () => {
    document.getElementById('qtyInput').value = parseInt(document.getElementById('qtyInput').value || 0) + 1;
  });
  document.getElementById('qtyDecrement').addEventListener('click', () => {
    const v = parseInt(document.getElementById('qtyInput').value || 0);
    if (v > 0) document.getElementById('qtyInput').value = v - 1;
  });
  document.getElementById('qtySave').addEventListener('click', saveQuantity);

  // Delete confirm
  document.getElementById('deleteConfirmBtn').addEventListener('click', confirmDelete);

  // Close modals on overlay click
  ['productModal', 'quantityModal', 'deleteModal'].forEach(id => {
    document.getElementById(id).addEventListener('click', e => {
      if (e.target === e.currentTarget) {
        if (id === 'productModal') closeProductModal();
        else if (id === 'quantityModal') closeQtyModal();
        else closeDeleteModal();
      }
    });
  });

  // Search & filter (debounced)
  let searchTimeout;
  document.getElementById('searchInput').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => loadProducts(
      document.getElementById('searchInput').value,
      document.getElementById('categoryFilter').value
    ), 300);
  });

  document.getElementById('categoryFilter').addEventListener('change', () => {
    loadProducts(
      document.getElementById('searchInput').value,
      document.getElementById('categoryFilter').value
    );
  });

  // Table action delegation
  document.getElementById('productsTableBody').addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) return;
    if (btn.dataset.action === 'edit') openEditModal(parseInt(btn.dataset.id));
    if (btn.dataset.action === 'delete') openDeleteModal(parseInt(btn.dataset.id), btn.dataset.name);
  });

  // Qty edit buttons in table
  document.getElementById('productsTableBody').addEventListener('click', e => {
    const btn = e.target.closest('.qty-edit-btn');
    if (!btn) return;
    openQtyModal(parseInt(btn.dataset.id), btn.dataset.name, parseInt(btn.dataset.qty));
  });

  // Keyboard: Escape closes modals
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeProductModal();
      closeQtyModal();
      closeDeleteModal();
    }
  });

  // Load initial view
  showDashboard();
});
