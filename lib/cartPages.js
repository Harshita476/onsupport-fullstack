// lib/cartPages.js
const { esc, money } = require('./render');

function lineItemsWithDetails(cartItems, products) {
  return cartItems
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) || product.variants[0];
      const lineTotal = product.priceInPaise * item.qty;
      return { product, variant, qty: item.qty, lineTotal };
    })
    .filter(Boolean);
}

function cartTotal(lines) {
  return lines.reduce((sum, l) => sum + l.lineTotal, 0);
}

function cartBody(cartItems, products) {
  const lines = lineItemsWithDetails(cartItems, products);

  if (lines.length === 0) {
    return `
    <section class="os-section os-section-block">
      <div class="os-wrap">
        <div class="os-empty-cart">
          <p>Your cart is empty.</p>
          <a href="/" class="os-btn os-btn-primary" style="margin-top:20px;">Continue Shopping</a>
        </div>
      </div>
    </section>`;
  }

  const total = cartTotal(lines);

  return `
  <section class="os-section os-section-block">
    <div class="os-wrap">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow">Your Cart</div>
        <h2>Review Your Order</h2>
      </div>
      <div style="display:grid; grid-template-columns:1fr; gap:36px;">
        <table class="os-cart-table">
          <thead><tr><th>Product</th><th>Quantity</th><th>Total</th><th></th></tr></thead>
          <tbody>
            ${lines
              .map(
                (l) => `
              <tr class="os-cart-row">
                <td>
                  <div class="os-cart-item">
                    <img src="${esc(l.product.image)}" alt="${esc(l.product.title)}">
                    <div>
                      <div class="os-cart-item-title">${esc(l.product.title)}</div>
                      ${l.variant.title !== 'Default' ? `<div class="os-cart-item-variant">${esc(l.variant.title)}</div>` : ''}
                    </div>
                  </div>
                </td>
                <td>
                  <form method="post" action="/cart/update" style="display:flex; gap:8px; align-items:center; margin:0;">
                    <input type="hidden" name="productId" value="${esc(l.product.id)}">
                    <input type="hidden" name="variantId" value="${esc(l.variant.id)}">
                    <input type="number" min="0" name="qty" value="${l.qty}" class="os-cart-qty-input">
                    <button type="submit" class="os-btn os-btn-outline" style="padding:8px 12px; font-size:11px;">Update</button>
                  </form>
                </td>
                <td>${money(l.lineTotal)}</td>
                <td>
                  <form method="post" action="/cart/remove" style="margin:0;">
                    <input type="hidden" name="productId" value="${esc(l.product.id)}">
                    <input type="hidden" name="variantId" value="${esc(l.variant.id)}">
                    <button type="submit" class="os-cart-remove" style="background:none; border:none; cursor:pointer;">Remove</button>
                  </form>
                </td>
              </tr>`
              )
              .join('')}
          </tbody>
        </table>

        <div class="os-cart-summary">
          <div class="os-cart-summary-row"><span>Subtotal</span><span>${money(total)}</span></div>
          <div class="os-cart-summary-row"><span>Shipping</span><span>Free</span></div>
          <div class="os-cart-summary-total"><span>Total</span><span>${money(total)}</span></div>
          <a href="/checkout" class="os-btn os-btn-primary" style="width:100%; display:flex;">Proceed to Checkout</a>
          <div class="os-cod-note" style="margin-top:14px; justify-content:center;">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1E8E5A" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
            Cash on Delivery available at checkout
          </div>
        </div>
      </div>
    </div>
  </section>`;
}

function checkoutBody(cartItems, products, errors) {
  const lines = lineItemsWithDetails(cartItems, products);
  if (lines.length === 0) {
    return `<section class="os-section os-section-block"><div class="os-wrap"><div class="os-empty-cart"><p>Your cart is empty.</p><a href="/" class="os-btn os-btn-primary" style="margin-top:20px;">Continue Shopping</a></div></div></section>`;
  }
  const total = cartTotal(lines);

  return `
  <section class="os-section os-section-block">
    <div class="os-wrap">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow">Checkout</div>
        <h2>Delivery Details</h2>
      </div>
      ${
        errors && errors.length
          ? `<div class="os-alert os-alert-error">${errors.map(esc).join('<br>')}</div>`
          : ''
      }
      <div style="display:grid; grid-template-columns:1.3fr 1fr; gap:40px; align-items:start;">
        <form method="post" action="/checkout">
          <div class="os-form-field"><label for="name">Full Name</label><input type="text" id="name" name="name" required></div>
          <div class="os-form-field"><label for="phone">Phone Number</label><input type="tel" id="phone" name="phone" required></div>
          <div class="os-form-field"><label for="address">Address</label><textarea id="address" name="address" required></textarea></div>
          <div style="display:grid; grid-template-columns:1fr 1fr; gap:16px;">
            <div class="os-form-field"><label for="city">City</label><input type="text" id="city" name="city" required></div>
            <div class="os-form-field"><label for="state">State</label><input type="text" id="state" name="state" required></div>
          </div>
          <div class="os-form-field" style="max-width:200px;"><label for="pincode">Pin Code</label><input type="text" id="pincode" name="pincode" required pattern="[0-9]{6}" title="6-digit pin code"></div>

          <div class="os-form-field">
            <label>Payment Method</label>
            <div style="display:flex; gap:16px; margin-top:6px;">
              <label style="display:flex; align-items:center; gap:8px; font-weight:400; text-transform:none; font-family:'Inter',sans-serif; font-size:14px;">
                <input type="radio" name="paymentMethod" value="cod" checked style="width:auto;"> Cash on Delivery
              </label>
              <label style="display:flex; align-items:center; gap:8px; font-weight:400; text-transform:none; font-family:'Inter',sans-serif; font-size:14px; opacity:0.5;">
                <input type="radio" name="paymentMethod" value="prepaid" disabled style="width:auto;"> Prepaid (connect a payment gateway to enable)
              </label>
            </div>
          </div>

          <button type="submit" class="os-btn os-btn-primary" style="width:100%; margin-top:10px;">Place Order — Pay on Delivery</button>
        </form>

        <div class="os-cart-summary" style="margin-left:0;">
          ${lines
            .map(
              (l) => `<div class="os-cart-summary-row"><span>${esc(l.product.title)} × ${l.qty}</span><span>${money(l.lineTotal)}</span></div>`
            )
            .join('')}
          <div class="os-cart-summary-total"><span>Total</span><span>${money(total)}</span></div>
          <p style="font-size:12px; color:var(--os-steel);">This total is generated by the server from your cart at the moment you view this page — the same total is recorded on the order, so it can never drift between cart and checkout.</p>
        </div>
      </div>
    </div>
  </section>`;
}

function orderConfirmationBody(order) {
  return `
  <section class="os-section os-section-block">
    <div class="os-wrap" style="max-width:640px">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow" style="color:#1E8E5A;">Order Confirmed</div>
        <h2>Thank You, ${esc(order.customer.name)}</h2>
        <p>Your order <b>#${esc(order.id.slice(0, 8).toUpperCase())}</b> has been placed and will be paid for on delivery.</p>
      </div>
      <div class="os-cart-summary" style="margin:0; max-width:none;">
        ${order.lines
          .map(
            (l) => `<div class="os-cart-summary-row"><span>${esc(l.title)} × ${l.qty}</span><span>${money(l.lineTotal)}</span></div>`
          )
          .join('')}
        <div class="os-cart-summary-total"><span>Total (Pay on Delivery)</span><span>${money(order.totalInPaise)}</span></div>
      </div>
      <div style="margin-top:24px; font-size:14px; color:var(--os-steel); line-height:1.7;">
        <b>Delivery to:</b><br>
        ${esc(order.customer.address)}<br>
        ${esc(order.customer.city)}, ${esc(order.customer.state)} — ${esc(order.customer.pincode)}<br>
        ${esc(order.customer.phone)}
      </div>
      <a href="/" class="os-btn os-btn-outline" style="margin-top:30px;">Continue Shopping</a>
    </div>
  </section>`;
}

module.exports = { cartBody, checkoutBody, orderConfirmationBody, lineItemsWithDetails, cartTotal };
