// lib/adminPages.js
const { esc, money } = require('./render');

function loginBody(error) {
  return `
  <div class="os-admin-login">
    <h2 style="font-family:'Oswald',sans-serif; text-transform:uppercase;">Admin Login</h2>
    ${error ? `<div class="os-alert os-alert-error">${esc(error)}</div>` : ''}
    <form method="post" action="/admin/login">
      <div class="os-form-field"><label for="password">Password</label><input type="password" id="password" name="password" required autofocus></div>
      <button type="submit" class="os-btn os-btn-primary" style="width:100%;">Log In</button>
    </form>
  </div>`;
}

const STATUSES = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function statusPill(status) {
  return `<span class="os-status-pill os-status-${esc(status)}">${esc(status)}</span>`;
}

function dashboardBody(orders, messages) {
  const total = orders.length;
  const pending = orders.filter((o) => o.status === 'pending').length;
  const revenue = orders
    .filter((o) => o.status !== 'cancelled')
    .reduce((sum, o) => sum + o.totalInPaise, 0);
  const recentOrders = orders.slice(-5).reverse();

  return `
  <div class="os-stat-cards">
    <div class="os-stat-card"><div class="os-stat-num">${total}</div><div class="os-stat-label">Total Orders</div></div>
    <div class="os-stat-card"><div class="os-stat-num">${pending}</div><div class="os-stat-label">Pending</div></div>
    <div class="os-stat-card"><div class="os-stat-num">${money(revenue)}</div><div class="os-stat-label">Revenue (non-cancelled)</div></div>
    <div class="os-stat-card"><div class="os-stat-num">${messages.length}</div><div class="os-stat-label">Contact Messages</div></div>
  </div>
  <h3 style="font-family:'Oswald',sans-serif; text-transform:uppercase; font-size:16px; margin-bottom:10px;">Recent Orders</h3>
  <table class="os-admin-table">
    <thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Placed</th></tr></thead>
    <tbody>
      ${
        recentOrders.length === 0
          ? '<tr><td colspan="5">No orders yet.</td></tr>'
          : recentOrders
              .map(
                (o) => `
        <tr>
          <td><a href="/admin/orders#${esc(o.id)}">#${esc(o.id.slice(0, 8).toUpperCase())}</a></td>
          <td>${esc(o.customer.name)}</td>
          <td>${money(o.totalInPaise)}</td>
          <td>${statusPill(o.status)}</td>
          <td>${new Date(o.createdAt).toLocaleString('en-IN')}</td>
        </tr>`
              )
              .join('')
      }
    </tbody>
  </table>`;
}

function ordersBody(orders) {
  const sorted = [...orders].reverse();
  return `
  <h3 style="font-family:'Oswald',sans-serif; text-transform:uppercase; font-size:16px; margin-bottom:10px;">All Orders</h3>
  <table class="os-admin-table">
    <thead><tr><th>Order</th><th>Customer</th><th>Items</th><th>Total</th><th>Payment</th><th>Status</th><th>Placed</th></tr></thead>
    <tbody>
      ${
        sorted.length === 0
          ? '<tr><td colspan="7">No orders yet.</td></tr>'
          : sorted
              .map(
                (o) => `
        <tr id="${esc(o.id)}">
          <td>#${esc(o.id.slice(0, 8).toUpperCase())}</td>
          <td>
            ${esc(o.customer.name)}<br>
            <span style="color:var(--os-steel); font-size:12px;">${esc(o.customer.phone)}</span><br>
            <span style="color:var(--os-steel); font-size:12px;">${esc(o.customer.address)}, ${esc(o.customer.city)}, ${esc(o.customer.state)} - ${esc(o.customer.pincode)}</span>
          </td>
          <td>${o.lines.map((l) => `${esc(l.title)} × ${l.qty}`).join('<br>')}</td>
          <td>${money(o.totalInPaise)}</td>
          <td>${esc(o.paymentMethod.toUpperCase())}</td>
          <td>
            <form method="post" action="/admin/orders/${esc(o.id)}/status" style="margin:0; display:flex; gap:6px; align-items:center;">
              <select name="status" class="os-status-select">
                ${STATUSES.map((s) => `<option value="${s}" ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}
              </select>
              <button type="submit" class="os-btn os-btn-outline" style="padding:6px 10px; font-size:11px;">Update</button>
            </form>
          </td>
          <td>${new Date(o.createdAt).toLocaleString('en-IN')}</td>
        </tr>`
              )
              .join('')
      }
    </tbody>
  </table>`;
}

function productBody(product, saved) {
  return `
  <h3 style="font-family:'Oswald',sans-serif; text-transform:uppercase; font-size:16px; margin-bottom:10px;">Edit Product</h3>
  ${saved ? '<div class="os-alert os-alert-success">Saved.</div>' : ''}
  <form method="post" action="/admin/product" style="max-width:520px; background:#fff; border:1px solid var(--os-line); border-radius:6px; padding:24px;">
    <div class="os-form-field"><label for="title">Title</label><input type="text" id="title" name="title" value="${esc(product.title)}" required></div>
    <div class="os-form-field"><label for="description">Description</label><textarea id="description" name="description">${esc(product.description)}</textarea></div>
    <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
      <div class="os-form-field"><label for="price">Price (₹)</label><input type="number" id="price" name="price" value="${product.priceInPaise / 100}" min="0" step="1" required></div>
      <div class="os-form-field"><label for="compareAt">Compare-at Price (₹)</label><input type="number" id="compareAt" name="compareAt" value="${product.compareAtInPaise / 100}" min="0" step="1"></div>
    </div>
    <div class="os-form-field"><label for="stock">Stock Quantity</label><input type="number" id="stock" name="stock" value="${product.stock}" min="0" step="1" required></div>
    <div class="os-form-field">
      <label><input type="checkbox" name="available" ${product.available ? 'checked' : ''} style="width:auto; margin-right:8px;"> Available for purchase</label>
    </div>
    <button type="submit" class="os-btn os-btn-primary">Save Changes</button>
  </form>`;
}

function messagesBody(messages) {
  const sorted = [...messages].reverse();
  return `
  <h3 style="font-family:'Oswald',sans-serif; text-transform:uppercase; font-size:16px; margin-bottom:10px;">Contact Messages</h3>
  <table class="os-admin-table">
    <thead><tr><th>From</th><th>Message</th><th>Received</th></tr></thead>
    <tbody>
      ${
        sorted.length === 0
          ? '<tr><td colspan="3">No messages yet.</td></tr>'
          : sorted
              .map(
                (m) => `
        <tr>
          <td>${esc(m.name)}<br><span style="color:var(--os-steel); font-size:12px;">${esc(m.email)}${m.phone ? ' · ' + esc(m.phone) : ''}</span></td>
          <td>${esc(m.message)}</td>
          <td>${new Date(m.createdAt).toLocaleString('en-IN')}</td>
        </tr>`
              )
              .join('')
      }
    </tbody>
  </table>`;
}

module.exports = { loginBody, dashboardBody, ordersBody, productBody, messagesBody, STATUSES };
