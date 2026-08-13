// server.js
// Zero-dependency Node.js backend for ONSUPPORT.
// Run with:  node server.js
// Config via environment variables (see .env.example): PORT, ADMIN_PASSWORD.

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { URL } = require('url');

const db = require('./lib/db');
const session = require('./lib/session');
const auth = require('./lib/auth');
const { layout, adminLayout, money } = require('./lib/render');
const pages = require('./lib/pages');
const cartPages = require('./lib/cartPages');
const adminPages = require('./lib/adminPages');
const { parseFormBody } = require('./lib/body');

const PORT = process.env.PORT || 3000;

// ---------- static file serving ----------
const PUBLIC_DIR = path.join(__dirname, 'public');
const MIME = {
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function serveStatic(req, res, pathname) {
  const safePath = path.normalize(pathname).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);
  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('Forbidden');
    return true;
  }
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) return false;
  const ext = path.extname(filePath);
  const mime = MIME[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'public, max-age=3600' });
  fs.createReadStream(filePath).pipe(res);
  return true;
}

// ---------- helpers ----------
function sendHtml(res, status, html) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function redirect(res, location) {
  res.writeHead(302, { Location: location });
  res.end();
}

function getProducts() {
  return db.readTable('products');
}

function getProduct(id) {
  return getProducts().find((p) => p.id === id);
}

function cartItemCount(items) {
  return items.reduce((sum, i) => sum + i.qty, 0);
}

// ---------- route handlers ----------
async function handleHome(req, res, sid) {
  const products = getProducts();
  const product = products[0];
  const reviews = db.readTable('reviews');
  const cartCount = cartItemCount(session.getCart(sid));
  sendHtml(res, 200, layout({ title: 'Home', body: pages.homeBody(product, reviews), cartCount }));
}

async function handleAbout(req, res, sid) {
  const cartCount = cartItemCount(session.getCart(sid));
  sendHtml(res, 200, layout({ title: 'About', body: pages.aboutBody(), cartCount }));
}

async function handleFaq(req, res, sid) {
  const cartCount = cartItemCount(session.getCart(sid));
  sendHtml(res, 200, layout({ title: 'FAQ', body: pages.faqBody(), cartCount }));
}

async function handleContactGet(req, res, sid, query) {
  const cartCount = cartItemCount(session.getCart(sid));
  const success = query.get('sent') ? 'Thanks — we\'ve received your message and will reply soon.' : null;
  sendHtml(res, 200, layout({ title: 'Contact', body: pages.contactBody(success, null), cartCount }));
}

async function handleContactPost(req, res, sid) {
  const form = await parseFormBody(req);
  const name = (form.name || '').trim();
  const email = (form.email || '').trim();
  const phone = (form.phone || '').trim();
  const message = (form.message || '').trim();

  if (!name || !email || !message) {
    const cartCount = cartItemCount(session.getCart(sid));
    return sendHtml(
      res,
      400,
      layout({ title: 'Contact', body: pages.contactBody(null, 'Please fill in your name, email, and message.'), cartCount })
    );
  }

  await db.insert('messages', {
    id: crypto.randomUUID(),
    name,
    email,
    phone,
    message,
    createdAt: new Date().toISOString(),
  });

  redirect(res, '/contact?sent=1');
}

async function handlePolicy(req, res, sid, slug) {
  const body = pages.policyBody(slug);
  if (!body) return false;
  const cartCount = cartItemCount(session.getCart(sid));
  sendHtml(res, 200, layout({ title: pages.POLICIES[slug].title, body, cartCount }));
  return true;
}

async function handleCartGet(req, res, sid) {
  const items = session.getCart(sid);
  const products = getProducts();
  const cartCount = cartItemCount(items);
  sendHtml(res, 200, layout({ title: 'Cart', body: cartPages.cartBody(items, products), cartCount }));
}

async function handleCartAdd(req, res, sid) {
  const form = await parseFormBody(req);
  const productId = form.productId;
  const variantId = form.variantId || 'default';
  const qty = Math.max(1, parseInt(form.qty, 10) || 1);
  const product = getProduct(productId);
  if (product && product.available) {
    await session.addToCart(sid, productId, variantId, qty);
  }
  redirect(res, '/cart');
}

async function handleCartUpdate(req, res, sid) {
  const form = await parseFormBody(req);
  const qty = Math.max(0, parseInt(form.qty, 10) || 0);
  await session.updateCartLine(sid, form.productId, form.variantId || 'default', qty);
  redirect(res, '/cart');
}

async function handleCartRemove(req, res, sid) {
  const form = await parseFormBody(req);
  await session.updateCartLine(sid, form.productId, form.variantId || 'default', 0);
  redirect(res, '/cart');
}

async function handleCheckoutGet(req, res, sid) {
  const items = session.getCart(sid);
  const products = getProducts();
  const cartCount = cartItemCount(items);
  sendHtml(res, 200, layout({ title: 'Checkout', body: cartPages.checkoutBody(items, products, null), cartCount }));
}

async function handleCheckoutPost(req, res, sid) {
  const form = await parseFormBody(req);
  const items = session.getCart(sid);
  const products = getProducts();
  const lines = cartPages.lineItemsWithDetails(items, products);

  if (lines.length === 0) {
    return redirect(res, '/cart');
  }

  const errors = [];
  ['name', 'phone', 'address', 'city', 'state', 'pincode'].forEach((f) => {
    if (!form[f] || !String(form[f]).trim()) errors.push(`${f} is required.`);
  });
  if (form.pincode && !/^[0-9]{6}$/.test(form.pincode)) errors.push('Pin code must be 6 digits.');

  if (errors.length) {
    const cartCount = cartItemCount(items);
    return sendHtml(
      res,
      400,
      layout({ title: 'Checkout', body: cartPages.checkoutBody(items, products, errors), cartCount })
    );
  }

  // The order total is computed here, server-side, from the same product
  // data the checkout page just displayed — never from a client-submitted
  // price. This is what makes a cart/checkout total mismatch structurally
  // impossible: there is exactly one place totals are calculated.
  const total = cartPages.cartTotal(lines);

  const order = {
    id: crypto.randomUUID(),
    status: 'pending',
    paymentMethod: 'cod',
    totalInPaise: total,
    lines: lines.map((l) => ({
      productId: l.product.id,
      title: l.product.title,
      variantTitle: l.variant.title,
      qty: l.qty,
      lineTotal: l.lineTotal,
    })),
    customer: {
      name: String(form.name).trim(),
      phone: String(form.phone).trim(),
      address: String(form.address).trim(),
      city: String(form.city).trim(),
      state: String(form.state).trim(),
      pincode: String(form.pincode).trim(),
    },
    createdAt: new Date().toISOString(),
  };

  await db.insert('orders', order);
  await session.clearCart(sid);

  redirect(res, `/order/${order.id}`);
}

async function handleOrderConfirmation(req, res, sid, orderId) {
  const order = db.findById('orders', orderId);
  if (!order) return false;
  const cartCount = cartItemCount(session.getCart(sid));
  sendHtml(res, 200, layout({ title: 'Order Confirmed', body: cartPages.orderConfirmationBody(order), cartCount }));
  return true;
}

// ---------- admin ----------
function requireAdmin(req, res) {
  if (!auth.isAuthed(req)) {
    redirect(res, '/admin/login');
    return false;
  }
  return true;
}

async function handleAdminLoginGet(req, res, query) {
  const error = query.get('error') ? 'Incorrect password.' : null;
  sendHtml(res, 200, adminLoginPage(error));
}

function adminLoginPage(error) {
  return `<!DOCTYPE html><html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Admin Login — ONSUPPORT</title>
  <link href="https://fonts.googleapis.com/css2?family=Oswald:wght@600;700&family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css"></head>
  <body style="background:var(--os-graphite);">${adminPages.loginBody(error)}</body></html>`;
}

async function handleAdminLoginPost(req, res) {
  const form = await parseFormBody(req);
  const token = auth.login(form.password || '');
  if (!token) return redirect(res, '/admin/login?error=1');
  res.setHeader('Set-Cookie', `${auth.ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 8}`);
  redirect(res, '/admin');
}

async function handleAdminLogout(req, res) {
  const cookies = session.parseCookies(req);
  auth.logout(cookies[auth.ADMIN_COOKIE]);
  res.setHeader('Set-Cookie', `${auth.ADMIN_COOKIE}=; Path=/; HttpOnly; Max-Age=0`);
  redirect(res, '/admin/login');
}

async function handleAdminDashboard(req, res) {
  if (!requireAdmin(req, res)) return;
  const orders = db.readTable('orders');
  const messages = db.readTable('messages');
  sendHtml(res, 200, adminLayout({ title: 'Dashboard', active: 'dashboard', body: adminPages.dashboardBody(orders, messages) }));
}

async function handleAdminOrders(req, res) {
  if (!requireAdmin(req, res)) return;
  const orders = db.readTable('orders');
  sendHtml(res, 200, adminLayout({ title: 'Orders', active: 'orders', body: adminPages.ordersBody(orders) }));
}

async function handleAdminOrderStatus(req, res, orderId) {
  if (!requireAdmin(req, res)) return;
  const form = await parseFormBody(req);
  if (adminPages.STATUSES.includes(form.status)) {
    await db.update('orders', orderId, { status: form.status });
  }
  redirect(res, '/admin/orders');
}

async function handleAdminProductGet(req, res, saved) {
  if (!requireAdmin(req, res)) return;
  const product = getProducts()[0];
  sendHtml(res, 200, adminLayout({ title: 'Product', active: 'product', body: adminPages.productBody(product, saved) }));
}

async function handleAdminProductPost(req, res) {
  if (!requireAdmin(req, res)) return;
  const form = await parseFormBody(req);
  const products = getProducts();
  const product = products[0];
  const patch = {
    title: String(form.title || product.title).trim(),
    description: String(form.description || product.description).trim(),
    priceInPaise: Math.round(parseFloat(form.price) * 100) || product.priceInPaise,
    compareAtInPaise: Math.round(parseFloat(form.compareAt) * 100) || 0,
    stock: Math.max(0, parseInt(form.stock, 10) || 0),
    available: !!form.available,
  };
  const idx = products.findIndex((p) => p.id === product.id);
  products[idx] = Object.assign({}, products[idx], patch);
  await db.writeTable('products', products);
  redirect(res, '/admin/product?saved=1');
}

async function handleAdminMessages(req, res) {
  if (!requireAdmin(req, res)) return;
  const messages = db.readTable('messages');
  sendHtml(res, 200, adminLayout({ title: 'Messages', active: 'messages', body: adminPages.messagesBody(messages) }));
}

// ---------- router ----------
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const pathname = url.pathname;
    const method = req.method;

    // static files first
    if (method === 'GET' && (pathname.startsWith('/images/') || pathname === '/style.css' || pathname === '/style.js')) {
      if (serveStatic(req, res, pathname)) return;
    }

    const sid = session.getOrCreateSessionId(req, res);

    // storefront
    if (method === 'GET' && pathname === '/') return handleHome(req, res, sid);
    if (method === 'GET' && pathname === '/about') return handleAbout(req, res, sid);
    if (method === 'GET' && pathname === '/faq') return handleFaq(req, res, sid);
    if (method === 'GET' && pathname === '/contact') return handleContactGet(req, res, sid, url.searchParams);
    if (method === 'POST' && pathname === '/contact') return handleContactPost(req, res, sid);

    const policyMatch = pathname.match(/^\/policies\/([a-z]+)$/);
    if (method === 'GET' && policyMatch) {
      const handled = await handlePolicy(req, res, sid, policyMatch[1]);
      if (handled) return;
    }

    if (method === 'GET' && pathname === '/cart') return handleCartGet(req, res, sid);
    if (method === 'POST' && pathname === '/cart/add') return handleCartAdd(req, res, sid);
    if (method === 'POST' && pathname === '/cart/update') return handleCartUpdate(req, res, sid);
    if (method === 'POST' && pathname === '/cart/remove') return handleCartRemove(req, res, sid);

    if (method === 'GET' && pathname === '/checkout') return handleCheckoutGet(req, res, sid);
    if (method === 'POST' && pathname === '/checkout') return handleCheckoutPost(req, res, sid);

    const orderMatch = pathname.match(/^\/order\/([a-f0-9-]+)$/);
    if (method === 'GET' && orderMatch) {
      const handled = await handleOrderConfirmation(req, res, sid, orderMatch[1]);
      if (handled) return;
    }

    // admin
    if (method === 'GET' && pathname === '/admin/login') return handleAdminLoginGet(req, res, url.searchParams);
    if (method === 'POST' && pathname === '/admin/login') return handleAdminLoginPost(req, res);
    if (method === 'POST' && pathname === '/admin/logout') return handleAdminLogout(req, res);
    if (method === 'GET' && pathname === '/admin') return handleAdminDashboard(req, res);
    if (method === 'GET' && pathname === '/admin/orders') return handleAdminOrders(req, res);

    const orderStatusMatch = pathname.match(/^\/admin\/orders\/([a-f0-9-]+)\/status$/);
    if (method === 'POST' && orderStatusMatch) return handleAdminOrderStatus(req, res, orderStatusMatch[1]);

    if (method === 'GET' && pathname === '/admin/product') return handleAdminProductGet(req, res, !!url.searchParams.get('saved'));
    if (method === 'POST' && pathname === '/admin/product') return handleAdminProductPost(req, res);
    if (method === 'GET' && pathname === '/admin/messages') return handleAdminMessages(req, res);

    // 404
    sendHtml(res, 404, layout({ title: 'Not Found', body: `<section class="os-section os-section-block"><div class="os-wrap" style="text-align:center;"><h2>404 — Page Not Found</h2><p style="margin-top:12px;"><a href="/" style="color:var(--os-red); font-weight:600;">Return home</a></p></div></section>`, cartCount: 0 }));
  } catch (err) {
    console.error(err);
    res.writeHead(500, { 'Content-Type': 'text/plain' });
    res.end('Internal Server Error: ' + err.message);
  }
});

server.listen(PORT, () => {
  console.log(`ONSUPPORT server running at http://localhost:${PORT}`);
  console.log(`Admin panel:            http://localhost:${PORT}/admin`);
  console.log(`Admin password:         ${auth.getAdminPassword()} (set ADMIN_PASSWORD env var to change)`);
});
