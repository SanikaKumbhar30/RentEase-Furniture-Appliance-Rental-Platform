// cart.js — shared cart utilities used across all pages
// Cart is persisted in localStorage under the key "rentease_cart"
// so it stays intact as the user moves between pages.

function getCart() {
  try {
    const raw = localStorage.getItem("rentease_cart");
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

function saveCart(cart) {
  try {
    localStorage.setItem("rentease_cart", JSON.stringify(cart));
  } catch (e) {
    console.error("Could not save cart", e);
  }
  updateCartBadge();
}

function addToCart(productId, tenure, deliveryDate, deliveryLocation) {
  // Prefer the live, admin-editable catalog (store.js) so price/availability
  // changes made in the admin dashboard are reflected; fall back to the
  // static PRODUCTS list if store.js hasn't loaded on this page.
  const product = (typeof getProductById === "function")
    ? getProductById(productId)
    : PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  if (product.units !== undefined && product.units <= 0) {
    showToast(product.name + " is currently out of stock.");
    return;
  }
  const cart = getCart();
  cart.push({
    cartId: Date.now() + Math.random(),
    id: product.id,
    name: product.name,
    icon: product.icon,
    price: product.price,
    deposit: product.deposit,
    tenure: tenure || product.tenures[0],
    deliveryDate: deliveryDate || "",
    deliveryLocation: deliveryLocation || "",
  });
  saveCart(cart);
  showToast(product.name + " added to cart!");
}

function removeFromCart(cartId) {
  const cart = getCart().filter((item) => item.cartId != cartId);
  saveCart(cart);
}

function clearCart() {
  saveCart([]);
}

function cartTotal() {
  return getCart().reduce((sum, item) => sum + item.price, 0);
}

function updateCartBadge() {
  const badge = document.getElementById("cartCount");
  if (badge) badge.textContent = getCart().length;
}

function showToast(message) {
  let toast = document.getElementById("globalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "globalToast";
    toast.className = "position-fixed bottom-0 start-50 translate-middle-x mb-4 px-4 py-2 rounded-pill text-white";
    toast.style.background = "#1e2a5e";
    toast.style.zIndex = "2000";
    toast.style.display = "none";
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.style.display = "block";
  clearTimeout(window._toastTimer);
  window._toastTimer = setTimeout(() => {
    toast.style.display = "none";
  }, 2200);
}

document.addEventListener("DOMContentLoaded", updateCartBadge);
