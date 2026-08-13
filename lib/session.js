// lib/session.js
// Cookie-based session id (no external deps). The cart itself lives in
// data/carts.json keyed by this session id, so carts survive server restarts.

const crypto = require('crypto');
const db = require('./db');

const COOKIE_NAME = 'os_session';

function parseCookies(req) {
  const header = req.headers.cookie;
  const out = {};
  if (!header) return out;
  header.split(';').forEach((pair) => {
    const idx = pair.indexOf('=');
    if (idx === -1) return;
    const key = pair.slice(0, idx).trim();
    const val = decodeURIComponent(pair.slice(idx + 1).trim());
    out[key] = val;
  });
  return out;
}

function getOrCreateSessionId(req, res) {
  const cookies = parseCookies(req);
  let sid = cookies[COOKIE_NAME];
  if (!sid) {
    sid = crypto.randomUUID();
    res.setHeader(
      'Set-Cookie',
      `${COOKIE_NAME}=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${60 * 60 * 24 * 30}`
    );
  }
  return sid;
}

function getCart(sessionId) {
  const carts = db.readTable('carts');
  const cart = carts.find((c) => c.sessionId === sessionId);
  return cart ? cart.items : [];
}

async function saveCart(sessionId, items) {
  const carts = db.readTable('carts');
  const idx = carts.findIndex((c) => c.sessionId === sessionId);
  if (idx === -1) {
    carts.push({ sessionId, items });
  } else {
    carts[idx].items = items;
  }
  await db.writeTable('carts', carts);
}

async function addToCart(sessionId, productId, variantId, qty) {
  const items = getCart(sessionId);
  const existing = items.find((i) => i.productId === productId && i.variantId === variantId);
  if (existing) {
    existing.qty += qty;
  } else {
    items.push({ productId, variantId, qty });
  }
  await saveCart(sessionId, items);
  return items;
}

async function updateCartLine(sessionId, productId, variantId, qty) {
  let items = getCart(sessionId);
  if (qty <= 0) {
    items = items.filter((i) => !(i.productId === productId && i.variantId === variantId));
  } else {
    const existing = items.find((i) => i.productId === productId && i.variantId === variantId);
    if (existing) existing.qty = qty;
  }
  await saveCart(sessionId, items);
  return items;
}

async function clearCart(sessionId) {
  await saveCart(sessionId, []);
}

module.exports = {
  parseCookies,
  getOrCreateSessionId,
  getCart,
  saveCart,
  addToCart,
  updateCartLine,
  clearCart,
};
