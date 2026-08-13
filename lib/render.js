// lib/render.js
// Tiny server-side HTML rendering — plain template literals, no view engine.

function esc(str) {
  if (str === undefined || str === null) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function money(paise) {
  // amounts are stored in paise (integer) to avoid floating point issues
  const rupees = paise / 100;
  return '₹' + rupees.toLocaleString('en-IN', { maximumFractionDigits: 0 });
}

function header(cartCount) {
  return `
  <div class="os-section os-announce">
    <div class="os-announce-track">
      <span>🚚 All-India Delivery</span><span>💵 Cash on Delivery Available</span><span>🔄 7-Day Easy Returns</span>
      <span>🚚 All-India Delivery</span><span>💵 Cash on Delivery Available</span><span>🔄 7-Day Easy Returns</span>
    </div>
  </div>
  <header class="os-section os-header">
    <div class="os-nav os-wrap">
      <a href="/" class="os-logo">ON<span>SUPPORT</span></a>
      <nav class="os-nav-links">
        <a href="/">Shop</a>
        <a href="/about">About</a>
        <a href="/faq">FAQ</a>
        <a href="/contact">Contact</a>
      </nav>
      <div class="os-nav-right">
        <a href="/cart" class="os-cart-icon" title="Cart">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 3h2l.4 2M7 13h10l3-8H5.4M7 13L5.4 5M7 13l-2 5h13"/><circle cx="9" cy="21" r="1"/><circle cx="18" cy="21" r="1"/></svg>
          <span class="os-cart-count">${cartCount || 0}</span>
        </a>
        <button class="os-hamburger" data-os-hamburger aria-label="Menu"><span></span><span></span><span></span></button>
      </div>
    </div>
    <div class="os-mobile-menu" data-os-mobile-menu>
      <a href="/">Shop</a><a href="/about">About</a><a href="/faq">FAQ</a><a href="/contact">Contact</a>
    </div>
  </header>`;
}

function footer() {
  return `
  <footer class="os-section os-footer" id="footer">
    <div class="os-wrap">
      <div class="os-footer-grid">
        <div>
          <div class="os-footer-logo">ONSUPPORT</div>
          <p style="max-width:240px; color:var(--os-steel-light)">Everyday support and emergency readiness, mounted right on your car door.</p>
        </div>
        <div>
          <h4>Shop</h4>
          <a href="/">Support Handle</a>
          <a href="/faq">FAQ</a>
        </div>
        <div>
          <h4>Support</h4>
          <a href="/contact">Contact Us</a>
          <a href="/policies/shipping">Shipping Policy</a>
          <a href="/policies/returns">Return Policy</a>
        </div>
        <div>
          <h4>Legal</h4>
          <a href="/policies/privacy">Privacy Policy</a>
          <a href="/policies/terms">Terms of Service</a>
        </div>
      </div>
      <div class="os-footer-bottom">
        <span>© ${new Date().getFullYear()} ONSUPPORT. All rights reserved.</span>
        <span>support@onsupport.example</span>
      </div>
    </div>
  </footer>
  <script src="/style.js" defer></script>`;
}

function layout({ title, body, cartCount = 0 }) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} — ONSUPPORT</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
</head>
<body>
${header(cartCount)}
${body}
${footer()}
</body>
</html>`;
}

function adminLayout({ title, body, active }) {
  const navItem = (href, label, key) =>
    `<a href="${href}" class="${active === key ? 'active' : ''}">${label}</a>`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} — ONSUPPORT Admin</title>
<link href="https://fonts.googleapis.com/css2?family=Oswald:wght@500;600;700&family=Inter:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/style.css">
</head>
<body style="background:var(--os-paper-dim)">
  <div class="os-admin-shell">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
      <div class="os-logo">ON<span>SUPPORT</span> <span style="font-size:12px; color:var(--os-steel); text-transform:none; font-family:'IBM Plex Mono',monospace;">/admin</span></div>
      <form method="post" action="/admin/logout" style="margin:0;"><button class="os-btn os-btn-outline" style="padding:8px 16px; font-size:12px;" type="submit">Log Out</button></form>
    </div>
    <div class="os-admin-nav">
      ${navItem('/admin', 'Dashboard', 'dashboard')}
      ${navItem('/admin/orders', 'Orders', 'orders')}
      ${navItem('/admin/product', 'Product', 'product')}
      ${navItem('/admin/messages', 'Messages', 'messages')}
    </div>
    ${body}
  </div>
</body>
</html>`;
}

module.exports = { esc, money, layout, adminLayout, header, footer };
