// store.js — shared "backend" simulation via localStorage.
// This is a frontend-only prototype: there is no real server, so this file
// plays the role of a database, keeping data consistent across pages
// (cart -> checkout -> rentals -> admin dashboard) within the same browser.

const STORE_KEYS = {
  USERS: 'rentease_users',
  CURRENT_USER: 'rentease_current_user',
  PRODUCT_OVERRIDES: 'rentease_product_overrides',
  CUSTOM_PRODUCTS: 'rentease_custom_products',
  ORDERS: 'rentease_orders',
  MAINTENANCE: 'rentease_maintenance',
  DISPUTES: 'rentease_disputes',
};

function readJSON(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}
function writeJSON(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

/* ---------------- USERS ---------------- */
function getUsers() {
  let users = readJSON(STORE_KEYS.USERS, null);
  if (!users) {
    users = [
      { id: 1, name: 'Ananya Rao', email: 'ananya@example.com', city: 'Pune', status: 'active' },
      { id: 2, name: 'Rohit Kulkarni', email: 'rohit@example.com', city: 'Nashik', status: 'active' },
      { id: 3, name: 'Sneha Patil', email: 'sneha@example.com', city: 'Mumbai', status: 'active' },
    ];
    writeJSON(STORE_KEYS.USERS, users);
  }
  return users;
}
function findUserByEmail(email) {
  return getUsers().find(u => u.email.toLowerCase() === String(email).toLowerCase());
}
function addUser(user) {
  const users = getUsers();
  user.id = users.length ? Math.max(...users.map(u => u.id)) + 1 : 1;
  user.status = 'active';
  users.push(user);
  writeJSON(STORE_KEYS.USERS, users);
  return user;
}
function toggleUserStatus(id) {
  const users = getUsers();
  const u = users.find(x => x.id === id);
  if (u) u.status = u.status === 'active' ? 'inactive' : 'active';
  writeJSON(STORE_KEYS.USERS, users);
}
function setCurrentUser(user) { writeJSON(STORE_KEYS.CURRENT_USER, user); }
function getCurrentUser() { return readJSON(STORE_KEYS.CURRENT_USER, null); }
function logoutUser() { localStorage.removeItem(STORE_KEYS.CURRENT_USER); }

/* ---------------- PRODUCTS (base catalog + admin edits) ---------------- */
function getProductOverrides() { return readJSON(STORE_KEYS.PRODUCT_OVERRIDES, {}); }
function setProductOverride(id, data) {
  const overrides = getProductOverrides();
  overrides[id] = { ...(overrides[id] || {}), ...data };
  writeJSON(STORE_KEYS.PRODUCT_OVERRIDES, overrides);
}
function getCustomProducts() { return readJSON(STORE_KEYS.CUSTOM_PRODUCTS, []); }
function addCustomProduct(p) {
  const list = getCustomProducts();
  p.id = 1000 + list.length + 1;
  p.custom = true;
  list.push(p);
  writeJSON(STORE_KEYS.CUSTOM_PRODUCTS, list);
  return p;
}
function deleteProduct(id) {
  // Custom products are removed outright; base catalog products are
  // soft-deleted (marked inactive) via an override so they disappear
  // from every listing without touching the original data file.
  const custom = getCustomProducts();
  if (custom.some(p => p.id === id)) {
    writeJSON(STORE_KEYS.CUSTOM_PRODUCTS, custom.filter(p => p.id !== id));
  } else {
    setProductOverride(id, { active: false });
  }
}

// Merged live catalog: base PRODUCTS (products.js) + custom additions,
// with admin overrides (price/deposit/tenure/units/active) applied.
function getAllProducts(includeInactive) {
  const overrides = getProductOverrides();
  const base = (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []).map(p => ({ ...p }));
  const custom = getCustomProducts();
  const merged = [...base, ...custom].map(p => {
    const o = overrides[p.id] || {};
    return {
      ...p,
      price: o.price !== undefined ? o.price : p.price,
      deposit: o.deposit !== undefined ? o.deposit : p.deposit,
      tenures: o.tenures !== undefined ? o.tenures : p.tenures,
      units: o.units !== undefined ? o.units : (p.units !== undefined ? p.units : 8),
      active: o.active !== undefined ? o.active : true,
    };
  });
  return includeInactive ? merged : merged.filter(p => p.active !== false);
}
function getProductById(id) {
  return getAllProducts(true).find(p => p.id === Number(id));
}

/* ---------------- ORDERS ---------------- */
function getOrders() { return readJSON(STORE_KEYS.ORDERS, []); }
function addOrder(order) {
  const orders = getOrders();
  order.id = 'ORD-' + (2300 + orders.length + 1);
  order.status = order.status || 'Processing';
  order.createdAt = new Date().toISOString();
  orders.push(order);
  writeJSON(STORE_KEYS.ORDERS, orders);
  // Reduce available units for each item ordered
  order.items.forEach(item => {
    const p = getProductById(item.productId);
    if (p) setProductOverride(item.productId, { units: Math.max(0, (p.units || 0) - 1) });
  });
  return order;
}
function updateOrderStatus(id, status) {
  const orders = getOrders();
  const o = orders.find(x => x.id === id);
  if (o) o.status = status;
  writeJSON(STORE_KEYS.ORDERS, orders);
}

/* ---------------- MAINTENANCE REQUESTS ---------------- */
function getMaintenanceRequests() { return readJSON(STORE_KEYS.MAINTENANCE, []); }
function addMaintenanceRequest(req) {
  const list = getMaintenanceRequests();
  req.id = 'MR-' + (140 + list.length + 1);
  req.status = 'Open';
  req.createdAt = new Date().toISOString();
  list.push(req);
  writeJSON(STORE_KEYS.MAINTENANCE, list);
  return req;
}
function resolveMaintenanceRequest(id) {
  const list = getMaintenanceRequests();
  const r = list.find(x => x.id === id);
  if (r) r.status = 'Resolved';
  writeJSON(STORE_KEYS.MAINTENANCE, list);
}

/* ---------------- DISPUTES / DAMAGE CLAIMS ---------------- */
function getDisputes() { return readJSON(STORE_KEYS.DISPUTES, []); }
function addDispute(d) {
  const list = getDisputes();
  d.id = 'DSP-' + (30 + list.length + 1);
  d.status = 'Open';
  d.createdAt = new Date().toISOString();
  list.push(d);
  writeJSON(STORE_KEYS.DISPUTES, list);
  return d;
}
function resolveDispute(id) {
  const list = getDisputes();
  const d = list.find(x => x.id === id);
  if (d) d.status = 'Resolved';
  writeJSON(STORE_KEYS.DISPUTES, list);
}

/* ---------------- small shared UI helper ---------------- */
function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}
