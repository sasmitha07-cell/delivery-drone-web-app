// ─── Cart Management ─────────────────────────────────────────────────────────
const CART_KEY = "drone-cart-v1";

function getCart() {
  try {
    const data = localStorage.getItem(CART_KEY);
    return data ? JSON.parse(data) : { items: [], orderId: null };
  } catch (e) {
    return { items: [], orderId: null };
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartUI();
}

function addToCart(product, qty = 1) {
  const cart = getCart();
  const existing = cart.items.find((i) => i.id === product.id);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.items.push({ ...product, qty });
  }
  saveCart(cart);
}

function removeFromCart(productId) {
  const cart = getCart();
  cart.items = cart.items.filter((i) => i.id !== productId);
  saveCart(cart);
}

// ─── Cart UI ──────────────────────────────────────────────────────────────────
function updateCartUI() {
  const cart = getCart();
  const count = cart.items.reduce((s, i) => s + i.qty, 0);
  const countBadge = document.getElementById("cart-count");
  if (countBadge) {
    if (count > 0) {
      countBadge.textContent = count;
      countBadge.style.display = "flex";
    } else {
      countBadge.style.display = "none";
    }
  }
}

// ─── User nav UI ──────────────────────────────────────────────────────────────
function updateUserUI() {
  // Use the api.js helpers if available, fall back to legacy localStorage keys
  const loggedIn = (typeof isLoggedIn === 'function' ? isLoggedIn() : null)
    ?? (localStorage.getItem('is_logged_in') === 'true');

  const userObj = (typeof getCurrentUser === 'function' ? getCurrentUser() : null);
  const userName = userObj?.firstName
    || localStorage.getItem('user_name')
    || 'User';

  const userNavLink = document.getElementById("user-nav-link");
  const nav = document.querySelector('nav');

  if (!userNavLink || !nav) return;

  // Remove stale dashboard link
  const existingDash = document.getElementById('dash-nav-link');
  if (existingDash) existingDash.remove();

  if (loggedIn) {
    // Insert Dashboard link before the user icon
    const dashLink = document.createElement('a');
    dashLink.id = 'dash-nav-link';
    dashLink.href = 'dashboard.html';
    dashLink.className = 'flex items-center gap-1 hover-opacity-80';
    dashLink.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round">
        <rect width="7" height="9" x="3" y="3" rx="1"/>
        <rect width="7" height="5" x="14" y="3" rx="1"/>
        <rect width="7" height="5" x="3" y="16" rx="1"/>
        <rect width="7" height="9" x="14" y="12" rx="1"/>
      </svg>
      <span class="hidden-mobile">Dashboard</span>`;
    nav.insertBefore(dashLink, userNavLink);

    userNavLink.href = 'profile.html';
    userNavLink.innerHTML = `
      <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(userName)}&background=random"
           style="width:2rem;height:2rem;border-radius:9999px;border:2px solid var(--accent);"
           alt="${userName}">`;
    userNavLink.onclick = null;
  } else {
    userNavLink.href = 'login.html';
    userNavLink.innerHTML = `
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
           fill="none" stroke="currentColor" stroke-width="2"
           stroke-linecap="round" stroke-linejoin="round">
        <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/>
        <circle cx="12" cy="7" r="4"/>
      </svg>
      <span class="hidden-mobile" id="user-nav-text">Login</span>`;
    userNavLink.onclick = null;
  }
}

// ─── Toast ────────────────────────────────────────────────────────────────────
function showToast(message, type = "success") {
  // Inject styles once
  if (!document.getElementById('sk-toast-styles')) {
    const s = document.createElement('style');
    s.id = 'sk-toast-styles';
    s.textContent = `
      .sk-toast {
        position: fixed; bottom: 20px; right: 20px;
        padding: 12px 24px; border-radius: 8px;
        color: white; font-weight: 500; font-size: 0.9rem;
        z-index: 9999; box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        animation: sk-in 0.3s ease-out forwards;
        max-width: 360px;
      }
      .sk-toast-success { background: var(--success, #22c55e); }
      .sk-toast-error   { background: var(--destructive, #ef4444); }
      @keyframes sk-in  { from { transform: translateY(100%); opacity: 0; } to { transform: translateY(0); opacity: 1; } }
      @keyframes sk-out { from { transform: translateY(0); opacity: 1; } to { transform: translateY(100%); opacity: 0; } }
    `;
    document.head.appendChild(s);
  }

  const toast = document.createElement('div');
  toast.className = `sk-toast sk-toast-${type}`;
  toast.textContent = message;
  document.body.appendChild(toast);

  setTimeout(() => {
    toast.style.animation = 'sk-out 0.3s ease-in forwards';
    setTimeout(() => toast.remove(), 320);
  }, 3000);
}

// ─── Init ─────────────────────────────────────────────────────────────────────
document.addEventListener("DOMContentLoaded", () => {
  updateCartUI();
  updateUserUI();
});
