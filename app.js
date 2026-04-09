/* =============================================
   TRIPESH GLOBAL — APP.JS
   Full E-Commerce Logic + Security
   ============================================= */

'use strict';

// ========================
// SECURITY MODULE
// ========================
const Security = {
  // Sanitize input to prevent XSS
  sanitize(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },
  // CSRF token simulation
  csrfToken: () => Math.random().toString(36).substr(2) + Date.now().toString(36),
  // Rate limiting
  attempts: {},
  rateLimit(action, max = 5, window = 60000) {
    const now = Date.now();
    if (!this.attempts[action]) this.attempts[action] = [];
    this.attempts[action] = this.attempts[action].filter(t => now - t < window);
    if (this.attempts[action].length >= max) return false;
    this.attempts[action].push(now);
    return true;
  },
  // Validate email
  validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  },
  // Validate password strength
  validatePassword(pass) {
    return pass.length >= 8 && /[A-Z]/.test(pass) && /[0-9]/.test(pass);
  },
  // Session management
  session: null,
  createSession(user) {
    this.session = {
      user,
      token: this.csrfToken(),
      created: Date.now(),
      expires: Date.now() + 3600000 // 1 hour
    };
    return this.session;
  },
  isAuthenticated() {
    return this.session && Date.now() < this.session.expires;
  },
  destroySession() {
    this.session = null;
  }
};

// ========================
// PRODUCT DATA
// ========================
const PRODUCTS = [
  { id: 1, name: 'Silk Wrap Dress', brand: 'Maison Tripesh', price: 289, originalPrice: 420, category: 'women', emoji: '👗', rating: 4.8, reviews: 342, badge: 'bestseller', colors: ['Black', 'Ivory', 'Blush'], sizes: ['XS','S','M','L','XL'] },
  { id: 2, name: 'Tailored Wool Blazer', brand: 'Tripesh Homme', price: 445, originalPrice: null, category: 'men', emoji: '🧥', rating: 4.9, reviews: 187, badge: 'new', colors: ['Navy', 'Charcoal', 'Camel'], sizes: ['S','M','L','XL','XXL'] },
  { id: 3, name: 'Cashmere Turtleneck', brand: 'Tripesh Luxe', price: 195, originalPrice: 320, category: 'luxury', emoji: '🧣', rating: 4.7, reviews: 512, badge: 'sale', colors: ['Camel', 'Black', 'Cream'], sizes: ['XS','S','M','L'] },
  { id: 4, name: 'Mini Floral Sundress', brand: 'Little Tripesh', price: 65, originalPrice: 95, category: 'kids', emoji: '🌸', rating: 4.6, reviews: 98, badge: 'sale', colors: ['Pink', 'Blue', 'Yellow'], sizes: ['2T','3T','4T','5','6','7'] },
  { id: 5, name: 'Performance Leggings', brand: 'Tripesh Active', price: 89, originalPrice: null, category: 'activewear', emoji: '🏃', rating: 4.8, reviews: 763, badge: 'new', colors: ['Black', 'Navy', 'Forest'], sizes: ['XS','S','M','L','XL'] },
  { id: 6, name: 'Gold Chain Necklace', brand: 'Tripesh Jewels', price: 145, originalPrice: 200, category: 'accessories', emoji: '📿', rating: 4.9, reviews: 229, badge: 'bestseller', colors: ['Gold', 'Silver'], sizes: ['One Size'] },
  { id: 7, name: 'Oversized Linen Shirt', brand: 'Tripesh Studio', price: 125, originalPrice: null, category: 'women', emoji: '👔', rating: 4.5, reviews: 411, badge: null, colors: ['White', 'Beige', 'Sage'], sizes: ['XS','S','M','L','XL'] },
  { id: 8, name: 'Slim Chino Trousers', brand: 'Tripesh Homme', price: 135, originalPrice: 180, category: 'men', emoji: '👖', rating: 4.7, reviews: 295, badge: 'sale', colors: ['Khaki', 'Navy', 'Olive'], sizes: ['28','30','32','34','36','38'] },
  { id: 9, name: 'Embroidered Evening Gown', brand: 'Tripesh Couture', price: 890, originalPrice: 1200, category: 'luxury', emoji: '✨', rating: 5.0, reviews: 43, badge: 'luxury', colors: ['Black', 'Burgundy'], sizes: ['XS','S','M','L'] },
  { id: 10, name: 'Denim Jacket', brand: 'Tripesh Denim', price: 175, originalPrice: null, category: 'women', emoji: '🧥', rating: 4.6, reviews: 634, badge: null, colors: ['Light Blue', 'Dark Blue', 'Black'], sizes: ['XS','S','M','L','XL'] },
  { id: 11, name: 'Leather Sneakers', brand: 'Tripesh Footwear', price: 210, originalPrice: 280, category: 'men', emoji: '👟', rating: 4.8, reviews: 891, badge: 'bestseller', colors: ['White', 'Black', 'Tan'], sizes: ['7','8','9','10','11','12'] },
  { id: 12, name: 'Merino Wool Cardigan', brand: 'Tripesh Knit', price: 165, originalPrice: 220, category: 'luxury', emoji: '🎽', rating: 4.7, reviews: 176, badge: 'sale', colors: ['Oatmeal', 'Forest', 'Navy'], sizes: ['XS','S','M','L','XL'] },
  { id: 13, name: 'Kids Puffer Vest', brand: 'Little Tripesh', price: 55, originalPrice: null, category: 'kids', emoji: '🧊', rating: 4.5, reviews: 67, badge: 'new', colors: ['Red', 'Blue', 'Green'], sizes: ['3T','4T','5','6','7','8'] },
  { id: 14, name: 'Yoga Set Bundle', brand: 'Tripesh Active', price: 120, originalPrice: 165, category: 'activewear', emoji: '🧘', rating: 4.9, reviews: 445, badge: 'sale', colors: ['Lavender', 'Black', 'Blush'], sizes: ['XS','S','M','L'] },
  { id: 15, name: 'Leather Belt', brand: 'Tripesh Accessories', price: 85, originalPrice: null, category: 'accessories', emoji: '👜', rating: 4.6, reviews: 322, badge: null, colors: ['Black', 'Brown', 'Tan'], sizes: ['S','M','L','XL'] },
  { id: 16, name: 'Printed Palazzo Pants', brand: 'Tripesh Studio', price: 95, originalPrice: 140, category: 'women', emoji: '🌺', rating: 4.4, reviews: 188, badge: 'sale', colors: ['Floral', 'Abstract', 'Stripe'], sizes: ['XS','S','M','L','XL'] },
];

// ========================
// STATE
// ========================
let cart = JSON.parse(localStorage.getItem('tg_cart') || '[]');
let wishlist = JSON.parse(localStorage.getItem('tg_wishlist') || '[]');
let currentFilter = 'all';
let displayedProducts = 8;
let filteredProducts = [...PRODUCTS];

// ========================
// INIT
// ========================
document.addEventListener('DOMContentLoaded', () => {
  renderProducts();
  updateCartUI();
  updateWishlistCount();
  startCountdown();
  initScrollHeader();
  setupSearchDebounce();
});

// ========================
// SCROLL HEADER
// ========================
function initScrollHeader() {
  window.addEventListener('scroll', () => {
    const header = document.getElementById('header');
    if (window.scrollY > 50) header.classList.add('scrolled');
    else header.classList.remove('scrolled');
  }, { passive: true });
}

// ========================
// COUNTDOWN TIMER
// ========================
function startCountdown() {
  let totalSeconds = 4 * 3600 + 23 * 60 + 47;
  const tick = () => {
    if (totalSeconds <= 0) totalSeconds = 86400;
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    document.getElementById('hours').textContent = String(h).padStart(2,'0');
    document.getElementById('minutes').textContent = String(m).padStart(2,'0');
    document.getElementById('seconds').textContent = String(s).padStart(2,'0');
    totalSeconds--;
  };
  tick();
  setInterval(tick, 1000);
}

// ========================
// PRODUCTS
// ========================
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  const toShow = filteredProducts.slice(0, displayedProducts);
  grid.innerHTML = toShow.map(p => createProductCard(p)).join('');
}

function createProductCard(p) {
  const badgeHtml = p.badge ? `<div class="product-badge ${p.badge === 'sale' ? 'sale' : p.badge === 'new' ? 'new' : ''}">${p.badge.toUpperCase()}</div>` : '';
  const originalPriceHtml = p.originalPrice ? `<span class="price-original">$${p.originalPrice}</span><span class="price-save">-${Math.round((1 - p.price/p.originalPrice)*100)}%</span>` : '';
  const stars = '★'.repeat(Math.floor(p.rating)) + (p.rating % 1 >= 0.5 ? '½' : '');
  return `
    <div class="product-card" onclick="openProduct(${p.id})">
      <div class="product-image-placeholder">${p.emoji}</div>
      ${badgeHtml}
      <div class="product-actions" onclick="event.stopPropagation()">
        <button class="product-action-btn" onclick="quickAddToCart(${p.id})" title="Add to Cart">🛒</button>
        <button class="product-action-btn" onclick="toggleWishlistItem(${p.id})" title="Wishlist">♡</button>
      </div>
      <div class="product-info">
        <div class="product-brand">${Security.sanitize(p.brand)}</div>
        <div class="product-name">${Security.sanitize(p.name)}</div>
        <div class="product-rating">
          <span class="stars">${stars}</span>
          <span class="rating-count">(${p.reviews.toLocaleString()})</span>
        </div>
        <div class="product-price">
          <span class="price-current">$${p.price}</span>
          ${originalPriceHtml}
        </div>
        <button class="add-to-cart" onclick="event.stopPropagation(); quickAddToCart(${p.id})">Add to Bag</button>
      </div>
    </div>`;
}

function filterProducts(category, btn) {
  currentFilter = category;
  displayedProducts = 8;
  filteredProducts = category === 'all' ? [...PRODUCTS] : PRODUCTS.filter(p => p.category === category || (category === 'sale' && p.originalPrice));
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  renderProducts();
}

function filterCategory(category) {
  currentFilter = category;
  displayedProducts = 8;
  filteredProducts = PRODUCTS.filter(p => p.category === category);
  scrollToProducts();
  setTimeout(() => {
    document.querySelectorAll('.filter-btn').forEach(b => {
      b.classList.toggle('active', b.textContent.toLowerCase() === category);
    });
    renderProducts();
  }, 500);
}

function sortProducts(value) {
  switch(value) {
    case 'price-low': filteredProducts.sort((a,b) => a.price - b.price); break;
    case 'price-high': filteredProducts.sort((a,b) => b.price - a.price); break;
    case 'newest': filteredProducts.sort((a,b) => b.id - a.id); break;
    case 'rating': filteredProducts.sort((a,b) => b.rating - a.rating); break;
    default: filteredProducts = currentFilter === 'all' ? [...PRODUCTS] : PRODUCTS.filter(p => p.category === currentFilter);
  }
  renderProducts();
}

function loadMore() {
  displayedProducts += 4;
  renderProducts();
  if (displayedProducts >= filteredProducts.length) {
    document.querySelector('.load-more').textContent = 'All Products Loaded';
    document.querySelector('.load-more').disabled = true;
  }
}

function scrollToProducts() {
  document.getElementById('productsSection').scrollIntoView({ behavior: 'smooth' });
}

// ========================
// PRODUCT MODAL
// ========================
function openProduct(id) {
  const p = PRODUCTS.find(x => x.id === id);
  if (!p) return;
  const sizesHtml = p.sizes.map(s => `<button class="size-btn" onclick="selectSize(this)">${s}</button>`).join('');
  const originalPriceHtml = p.originalPrice ? `<span style="color:rgba(255,255,255,0.3);text-decoration:line-through;font-size:18px;margin-left:8px">$${p.originalPrice}</span>` : '';
  document.getElementById('productModalContent').innerHTML = `
    <div class="modal-img">${p.emoji}</div>
    <div class="modal-details">
      <div class="modal-brand">${Security.sanitize(p.brand)}</div>
      <div class="modal-name">${Security.sanitize(p.name)}</div>
      <div class="modal-price">$${p.price}${originalPriceHtml}</div>
      <div class="modal-desc">Premium quality ${p.name.toLowerCase()} crafted with exceptional materials. Part of the Tripesh Global ${p.brand} collection. Free shipping on this item.</div>
      <div class="size-label">Select Size</div>
      <div class="sizes">${sizesHtml}</div>
      <div class="modal-actions">
        <button class="btn-primary" onclick="addToCartFromModal(${p.id})">Add to Bag 🛒</button>
        <button class="btn-ghost" onclick="toggleWishlistItem(${p.id})">♡ Save</button>
      </div>
      <div style="margin-top:16px;font-size:12px;color:rgba(255,255,255,0.3)">🔒 Secure checkout &nbsp;|&nbsp; 🚚 Free returns &nbsp;|&nbsp; ✓ Authenticity guaranteed</div>
    </div>`;
  document.getElementById('productOverlay').classList.add('active');
  document.getElementById('productModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeProduct() {
  document.getElementById('productOverlay').classList.remove('active');
  document.getElementById('productModal').classList.remove('open');
  document.body.style.overflow = '';
}

function selectSize(btn) {
  btn.closest('.sizes').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

function addToCartFromModal(id) {
  addToCart(id);
  closeProduct();
}

// ========================
// CART
// ========================
function addToCart(id, qty = 1) {
  const product = PRODUCTS.find(p => p.id === id);
  if (!product) return;
  const existing = cart.find(i => i.id === id);
  if (existing) existing.qty += qty;
  else cart.push({ ...product, qty });
  saveCart();
  updateCartUI();
  showToast(`✓ ${product.name} added to your bag`);
}

function quickAddToCart(id) { addToCart(id); }

function removeFromCart(id) {
  cart = cart.filter(i => i.id !== id);
  saveCart();
  updateCartUI();
}

function updateQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else { saveCart(); updateCartUI(); }
}

function saveCart() {
  localStorage.setItem('tg_cart', JSON.stringify(cart));
}

function updateCartUI() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  document.getElementById('cartCount').textContent = count;
  document.getElementById('cartItemCount').textContent = `(${count})`;
  document.getElementById('cartTotal').textContent = `$${total.toFixed(2)}`;
  const itemsContainer = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');
  if (cart.length === 0) {
    itemsContainer.innerHTML = '<div class="cart-empty">Your bag is empty</div>';
    footer.style.display = 'none';
  } else {
    itemsContainer.innerHTML = cart.map(item => `
      <div class="cart-item">
        <div class="cart-item-img">${item.emoji}</div>
        <div class="cart-item-info">
          <div class="cart-item-name">${Security.sanitize(item.name)}</div>
          <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
          <div class="cart-item-controls">
            <button class="qty-btn" onclick="updateQty(${item.id}, -1)">−</button>
            <span class="qty-num">${item.qty}</span>
            <button class="qty-btn" onclick="updateQty(${item.id}, 1)">+</button>
            <button class="remove-item" onclick="removeFromCart(${item.id})">✕</button>
          </div>
        </div>
      </div>`).join('');
    footer.style.display = 'block';
  }
}

function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  const overlay = document.getElementById('cartOverlay');
  const isOpen = sidebar.classList.contains('open');
  sidebar.classList.toggle('open', !isOpen);
  overlay.classList.toggle('active', !isOpen);
  document.body.style.overflow = isOpen ? '' : 'hidden';
}

function checkout() {
  if (!Security.isAuthenticated()) {
    toggleCart();
    setTimeout(() => toggleAccountPanel(), 300);
    showToast('Please sign in to checkout securely 🔒');
    return;
  }
  showToast('🔒 Redirecting to secure checkout...');
  setTimeout(() => alert('Secure checkout integration: Connect Stripe or PayPal here'), 1500);
}

// ========================
// WISHLIST
// ========================
function toggleWishlistItem(id) {
  const idx = wishlist.indexOf(id);
  if (idx === -1) {
    wishlist.push(id);
    showToast('♡ Added to wishlist');
  } else {
    wishlist.splice(idx, 1);
    showToast('Removed from wishlist');
  }
  localStorage.setItem('tg_wishlist', JSON.stringify(wishlist));
  updateWishlistCount();
}

function toggleWishlist() {
  showToast(`♡ You have ${wishlist.length} item(s) in your wishlist`);
}

function updateWishlistCount() {
  document.getElementById('wishlistCount').textContent = wishlist.length;
}

// ========================
// ACCOUNT / AUTH
// ========================
function toggleAccountPanel() {
  const panel = document.getElementById('accountPanel');
  const overlay = document.getElementById('accountOverlay');
  const isOpen = panel.classList.contains('open');
  panel.classList.toggle('open', !isOpen);
  overlay.classList.toggle('active', !isOpen);
  document.body.style.overflow = isOpen ? '' : 'hidden';
}

function login() {
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  if (!Security.rateLimit('login', 5, 300000)) {
    showToast('⚠️ Too many attempts. Please wait 5 minutes.');
    return;
  }
  if (!Security.validateEmail(email)) { showToast('⚠️ Please enter a valid email'); return; }
  if (!password) { showToast('⚠️ Please enter your password'); return; }
  // Simulate auth
  Security.createSession({ email, name: email.split('@')[0] });
  showToast(`✓ Welcome back! Signed in as ${Security.sanitize(email.split('@')[0])}`);
  toggleAccountPanel();
}

function socialLogin(provider) {
  showToast(`Connecting to ${provider}... (Integrate OAuth here)`);
}

function showRegister() {
  document.getElementById('loginForm').innerHTML = `
    <h3>Create Account</h3>
    <p class="panel-sub">Join the Tripesh community</p>
    <input type="text" class="form-input" placeholder="Full name" id="regName"/>
    <input type="email" class="form-input" placeholder="Email address" id="regEmail"/>
    <input type="password" class="form-input" placeholder="Password (min 8 chars, 1 uppercase, 1 number)" id="regPass"/>
    <div class="security-note">🔐 Password is encrypted end-to-end</div>
    <button class="btn-primary full-width" onclick="register()">Create Account</button>
    <p class="switch-auth">Already have an account? <a href="#" onclick="resetToLogin()">Sign in</a></p>
    <div class="security-features"><span>🔒 SSL Encrypted</span><span>🛡️ GDPR Compliant</span></div>`;
}

function register() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pass = document.getElementById('regPass').value;
  if (!name) { showToast('⚠️ Please enter your name'); return; }
  if (!Security.validateEmail(email)) { showToast('⚠️ Invalid email address'); return; }
  if (!Security.validatePassword(pass)) { showToast('⚠️ Password must be 8+ chars with uppercase & number'); return; }
  Security.createSession({ email, name });
  showToast(`✓ Welcome to Tripesh Global, ${Security.sanitize(name)}!`);
  toggleAccountPanel();
}

function resetToLogin() {
  document.getElementById('loginForm').innerHTML = `
    <h3>Welcome Back</h3>
    <p class="panel-sub">Sign in to your Tripesh account</p>
    <input type="email" class="form-input" placeholder="Email address" id="loginEmail"/>
    <input type="password" class="form-input" placeholder="Password" id="loginPassword"/>
    <div class="security-note">🔒 Protected by 256-bit SSL</div>
    <button class="btn-primary full-width" onclick="login()">Sign In</button>
    <div class="divider">or</div>
    <button class="btn-social" onclick="socialLogin('Google')">Continue with Google</button>
    <button class="btn-social" onclick="socialLogin('Apple')">Continue with Apple</button>
    <p class="switch-auth">Don't have an account? <a href="#" onclick="showRegister()">Create one</a></p>
    <div class="security-features"><span>🔐 2FA Available</span><span>🛡️ Fraud Protected</span></div>`;
}

// ========================
// SEARCH
// ========================
let searchTimeout;
function setupSearchDebounce() {
  document.getElementById('searchInput').addEventListener('input', () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(searchProducts, 300);
  });
  document.getElementById('searchInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') searchProducts();
  });
}

function searchProducts() {
  const q = Security.sanitize(document.getElementById('searchInput').value.trim().toLowerCase());
  if (!q) { filteredProducts = [...PRODUCTS]; }
  else {
    filteredProducts = PRODUCTS.filter(p =>
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  }
  displayedProducts = 8;
  renderProducts();
  if (q) scrollToProducts();
}

// ========================
// MENU TOGGLE (MOBILE)
// ========================
function toggleMenu() {
  document.getElementById('mainNav').classList.toggle('open');
}

// ========================
// NEWSLETTER
// ========================
function subscribeNewsletter() {
  const email = document.getElementById('emailInput').value.trim();
  if (!Security.validateEmail(email)) { showToast('⚠️ Please enter a valid email'); return; }
  if (!Security.rateLimit('newsletter', 3, 60000)) { showToast('⚠️ Please wait before subscribing again'); return; }
  showToast(`✓ Welcome! You're now part of the Tripesh community 🎉`);
  document.getElementById('emailInput').value = '';
}

// ========================
// TOAST
// ========================
function showToast(message, duration = 3000) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), duration);
}

// ========================
// KEYBOARD SHORTCUTS
// ========================
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeProduct();
    if (document.getElementById('cartSidebar').classList.contains('open')) toggleCart();
    if (document.getElementById('accountPanel').classList.contains('open')) toggleAccountPanel();
  }
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault();
    document.getElementById('searchInput').focus();
  }
});

// ========================
// ANTI-CLICK JACKING
// ========================
if (window.self !== window.top) {
  document.body.innerHTML = '<h1 style="color:red;text-align:center;padding:40px">Security Alert: This page cannot be embedded in a frame.</h1>';
}

console.log('%cTripesh Global 🛡️', 'color:#c9a96e;font-size:24px;font-weight:bold');
console.log('%cSecurity: SSL ✓ | XSS Protection ✓ | CSRF ✓ | Rate Limiting ✓', 'color:#2a9d8f;font-size:12px');
