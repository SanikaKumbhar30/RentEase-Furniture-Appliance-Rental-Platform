// auth.js — drives the navbar based on login state (store.js required first).
// Logged-out: Login button + Cart.
// Logged-in user: My Rentals link shown, name dropdown (My Rentals, Logout) + Cart.
// Logged-in admin: Admin Dashboard link shown, name dropdown (Admin Dashboard, Logout), Cart hidden.

function renderAuthState() {
  const user = typeof getCurrentUser === "function" ? getCurrentUser() : null;
  const authArea = document.getElementById("authArea");
  const navAdmin = document.getElementById("navAdmin");
  const navMyRentals = document.getElementById("navMyRentals");
  if (!authArea) return;

  const cartHtml =
    '<a href="cart.html" id="navCartLink" class="btn btn-accent btn-sm rounded-pill px-3 position-relative">' +
    "Cart" +
    '<span id="cartCount" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">0</span>' +
    "</a>";

  if (user) {
    const isAdmin = user.role === "admin";
    if (navAdmin) navAdmin.classList.toggle("d-none", !isAdmin);
    if (navMyRentals) navMyRentals.classList.toggle("d-none", isAdmin);

    authArea.innerHTML =
      '<div class="dropdown">' +
      '<button class="btn btn-outline-light-custom btn-sm rounded-pill px-3 dropdown-toggle" type="button" data-bs-toggle="dropdown" aria-expanded="false">' +
      (isAdmin ? "🛡️ " : "👤 ") + escapeHtml(user.name.split(" ")[0]) +
      "</button>" +
      '<ul class="dropdown-menu dropdown-menu-end">' +
      (isAdmin
        ? '<li><a class="dropdown-item" href="dashboard.html">Admin Dashboard</a></li>'
        : '<li><a class="dropdown-item" href="rentals.html">My Rentals</a></li>') +
      '<li><hr class="dropdown-divider"></li>' +
      '<li><a class="dropdown-item text-danger" href="#" onclick="doLogout(); return false;">Logout</a></li>' +
      "</ul>" +
      "</div>" +
      (isAdmin ? "" : cartHtml);
  } else {
    if (navAdmin) navAdmin.classList.add("d-none");
    if (navMyRentals) navMyRentals.classList.add("d-none");
    authArea.innerHTML =
      '<a href="login.html" class="btn btn-outline-light-custom btn-sm rounded-pill px-3">Login</a>' +
      cartHtml;
  }

  if (typeof updateCartBadge === "function") updateCartBadge();
}

function doLogout() {
  logoutUser();
  window.location.href = "index.html";
}

// Redirects to login.html if nobody is logged in (used on protected pages).
// Returns the current user object if present.
function requireLogin(roleNeeded) {
  const user = getCurrentUser();
  if (!user || (roleNeeded && user.role !== roleNeeded)) {
    window.location.href = "login.html";
    return null;
  }
  return user;
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", renderAuthState);
