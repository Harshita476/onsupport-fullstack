// lib/pages.js
// Marketing/content page bodies. Pure functions: (data) => HTML string.
const { esc, money } = require('./render');

function homeBody(product, reviews) {
  const discount =
    product.compareAtInPaise > product.priceInPaise
      ? Math.round(
          ((product.compareAtInPaise - product.priceInPaise) / product.compareAtInPaise) * 100
        )
      : null;

  return `
  <section class="os-section os-hero" id="shop">
    <div class="os-wrap os-hero-grid">
      <div class="os-hero-copy">
        <div class="os-eyebrow">Vehicle Emergency Tool</div>
        <h1>Your Car's Emergency Tool — <em style="color:var(--os-red)">Always Within Reach</em></h1>
        <p>${esc(product.description)}</p>
        <div class="os-badge-row">
          <div class="os-badge">🛡️ <b>Supports up to 350 lbs*</b></div>
          <div class="os-badge">🔦 <b>Built-in flashlight</b></div>
          <div class="os-badge">🔨 <b>Glass-breaker tip</b></div>
        </div>
        <div class="os-price-row">
          <span class="os-price-now">${money(product.priceInPaise)}</span>
          ${
            discount
              ? `<span class="os-price-was">${money(product.compareAtInPaise)}</span><span class="os-price-off">${discount}% OFF</span>`
              : ''
          }
        </div>
        <form method="post" action="/cart/add">
          <input type="hidden" name="productId" value="${esc(product.id)}">
          <input type="hidden" name="variantId" value="default">
          <input type="hidden" name="qty" value="1">
          <div class="os-hero-ctas">
            <button type="submit" class="os-btn os-btn-primary" ${!product.available ? 'disabled' : ''}>
              ${product.available ? 'Add to Cart' : 'Sold Out'}
            </button>
            <a href="#demo" class="os-btn os-btn-outline">See How It Works</a>
          </div>
        </form>
        <div class="os-cod-note">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1E8E5A" stroke-width="2"><path d="M20 6L9 17l-5-5"/></svg>
          Cash on Delivery available · Ships in 24 hrs
        </div>
        <p style="font-size:11.5px; color:var(--os-steel-light); margin-top:14px;">*Insert your actual tested/rated load capacity in data/products.json.</p>
      </div>
      <div class="os-hero-img-wrap">
        <div class="os-hero-img-card"><img src="${esc(product.image)}" alt="${esc(product.title)}"></div>
      </div>
    </div>
  </section>

  <section class="os-section os-section-block os-problem">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center; color:var(--os-amber)">The Problem</div>
        <h2>Getting In and Out Shouldn't Be This Hard</h2>
        <p>And when something goes wrong on the road, the tools you need are rarely the ones within reach.</p>
      </div>
      <div class="os-problem-grid">
        <div class="os-problem-card"><div class="os-num">01</div><h3>Difficult entry &amp; exit</h3><p>Low seats and narrow door frames make climbing in and out a daily strain.</p></div>
        <div class="os-problem-card"><div class="os-num">02</div><h3>Elderly passengers</h3><p>Parents and grandparents often need extra support that the car itself doesn't offer.</p></div>
        <div class="os-problem-card"><div class="os-num">03</div><h3>No quick escape option</h3><p>In a crash or submersion, a jammed door or seatbelt costs precious seconds.</p></div>
        <div class="os-problem-card"><div class="os-num">04</div><h3>Nothing within reach</h3><p>Most emergency tools sit buried in a glovebox — not on the door where you need them.</p></div>
      </div>
    </div>
  </section>

  <section class="os-section os-section-block" id="benefits">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">Product Benefits</div>
        <h2>Built for Everyday Support and Emergency Moments</h2>
      </div>
      <div class="os-benefits-grid">
        <div class="os-benefit-card"><div class="os-benefit-icon">🤝</div><h3>Strong Support Handle</h3><p>An ergonomic grip that gives you real leverage getting in and out of any vehicle.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">⚡</div><h3>Emergency Escape Tool</h3><p>A spring-loaded glass-breaker tip and concealed seatbelt cutter, always on hand.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">📦</div><h3>Compact &amp; Portable</h3><p>Small enough to mount on the door striker or keep in a door pocket.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">🔧</div><h3>Easy to Install</h3><p>Slides onto the existing door striker bolt in seconds — no tools required.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">🛡️</div><h3>Durable Construction</h3><p>Reinforced ABS body and a hardened steel tip built to handle daily use.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">🚗</div><h3>Fits Most Vehicles</h3><p>Designed to fit standard door strikers across sedans, SUVs, and hatchbacks.</p></div>
      </div>
    </div>
  </section>

  <section class="os-section os-section-block" style="background:var(--os-paper-dim)">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">How It Works</div>
        <h2>Three Steps. Always Ready.</h2>
      </div>
      <div class="os-steps">
        <div class="os-step"><div class="os-step-num">1</div><h3>Mount it inside your vehicle</h3><p>Slide the handle onto the door striker — no drilling, no tools.</p></div>
        <div class="os-step"><div class="os-step-num">2</div><h3>Use it for everyday support</h3><p>Grip it to steady yourself getting in or out of the car.</p></div>
        <div class="os-step"><div class="os-step-num">3</div><h3>Use the emergency function</h3><p>In a critical moment, break glass or cut a seatbelt in seconds.</p></div>
      </div>
    </div>
  </section>

  <section class="os-section os-section-block os-demo" id="demo">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">Product Demonstration</div>
        <h2>Every Feature, Within One Handle</h2>
      </div>
      <div class="os-schematic" style="position:relative;">
        <img src="${esc(product.featuresImage)}" alt="${esc(product.title)} features">
        <div class="os-callout" style="top:6%; left:-6%;"><span class="os-dot"></span><span class="os-label">Glass-breaker tip</span></div>
        <div class="os-callout" style="top:2%; right:-2%;"><span class="os-dot"></span><span class="os-label">LED flashlight</span></div>
        <div class="os-callout" style="bottom:12%; left:-10%;"><span class="os-dot"></span><span class="os-label">Ergonomic support grip</span></div>
        <div class="os-callout" style="bottom:4%; right:0%;"><span class="os-dot"></span><span class="os-label">Seatbelt cutter</span></div>
      </div>
      <p class="os-demo-copy">Mounted on the door striker, ONSUPPORT stays exactly where you need it — for the daily grip and for the moment you hope never comes.</p>
    </div>
  </section>

  <section class="os-section os-section-block">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">Why Choose ONSUPPORT</div>
        <h2>ONSUPPORT vs. Ordinary Car Accessories</h2>
      </div>
      <table class="os-compare-table">
        <thead><tr><th>Feature</th><th class="os-us">ONSUPPORT</th><th>Ordinary Accessories</th></tr></thead>
        <tbody>
          <tr><td>Emergency functionality</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-cross">—</span></td></tr>
          <tr><td>Vehicle entry/exit support</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-check">✓</span></td></tr>
          <tr><td>Compact design</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-check">✓</span></td></tr>
          <tr><td>Tool-free installation</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-cross">—</span></td></tr>
          <tr><td>Durable build</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-cross">Varies</span></td></tr>
          <tr><td>Emergency readiness on the door</td><td class="os-us"><span class="os-check">✓</span></td><td><span class="os-cross">—</span></td></tr>
        </tbody>
      </table>
    </div>
  </section>

  <section class="os-section os-section-block" id="reviews">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">Social Proof</div>
        <h2>What Customers Are Saying</h2>
      </div>
      <div class="os-reviews-grid">
        ${reviews
          .map(
            (r) => `
          <div class="os-review-card">
            <div class="os-review-stars">${'★'.repeat(r.stars)}${'☆'.repeat(5 - r.stars)}</div>
            <p>${esc(r.quote)}</p>
            <div class="os-review-name"><span class="os-avatar">${esc((r.name || '?')[0])}</span> ${esc(r.name)}${r.location ? ', ' + esc(r.location) : ''}</div>
          </div>`
          )
          .join('')}
      </div>
    </div>
  </section>

  <section class="os-section os-section-block" style="background:var(--os-paper-dim)">
    <div class="os-wrap">
      <div class="os-section-head">
        <div class="os-eyebrow" style="justify-content:center">Real Use Case</div>
        <h2>Before ONSUPPORT. After ONSUPPORT.</h2>
      </div>
      <div class="os-ba-grid">
        <div class="os-ba-card"><span class="os-ba-tag os-before">Before</span><img src="${esc(product.beforeImage)}" alt="Before"></div>
        <div class="os-ba-card"><span class="os-ba-tag os-after">After</span><img src="${esc(product.afterImage)}" alt="After"></div>
      </div>
    </div>
  </section>

  <section class="os-section os-section-block os-safety">
    <div class="os-wrap">
      <div class="os-eyebrow" style="justify-content:center; color:var(--os-amber)">Be Prepared</div>
      <h2>Small Tool. Big Difference.</h2>
      <div class="os-divider"></div>
      <p>Keeping an emergency tool within reach can make a real difference in an unexpected moment — a jammed door, a stuck seatbelt, a low-light situation. ONSUPPORT stays exactly where you'd reach for it.</p>
    </div>
  </section>

  <section class="os-section os-section-block" id="faq-preview">
    <div class="os-wrap" style="max-width:760px">
      <div class="os-section-head"><div class="os-eyebrow" style="justify-content:center">FAQ</div><h2>Common Questions</h2></div>
      <p style="text-align:center; color:var(--os-steel)">See the full <a href="/faq" style="color:var(--os-red); font-weight:600;">FAQ page</a> for installation, fit, and delivery details.</p>
    </div>
  </section>

  <section class="os-section os-section-block os-final-cta">
    <div class="os-wrap">
      <h2>Be Prepared Before You Need It.</h2>
      <p>Keep an emergency vehicle tool within reach when every second matters.</p>
      <a href="#shop" class="os-btn os-btn-primary">Order Now</a>
      <div class="os-final-badges"><span>💵 COD AVAILABLE</span><span>🔄 7-DAY RETURNS</span><span>🚚 ALL-INDIA DELIVERY</span></div>
    </div>
  </section>

  <div class="os-section os-sticky-cta">
    <div>
      <div class="os-price-now">${money(product.priceInPaise)}</div>
      <div style="font-size:11px; color:var(--os-steel)">COD available</div>
    </div>
    <form method="post" action="/cart/add" style="margin:0;">
      <input type="hidden" name="productId" value="${esc(product.id)}">
      <input type="hidden" name="variantId" value="default">
      <input type="hidden" name="qty" value="1">
      <button type="submit" class="os-btn os-btn-primary" ${!product.available ? 'disabled' : ''}>Order Now</button>
    </form>
  </div>`;
}

function aboutBody() {
  return `
  <section class="os-section os-section-block">
    <div class="os-wrap" style="max-width:820px">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow">Our Story</div>
        <h2>Why We Built ONSUPPORT</h2>
      </div>
      <div style="font-size:15.5px; color:var(--os-steel); line-height:1.7;">
        <p>Edit this page in <code>lib/pages.js</code> (the <code>aboutBody</code> function) with your real brand story — why the product exists, who it's for, and what you stand behind.</p>
      </div>
      <div class="os-benefits-grid" style="grid-template-columns:repeat(3,1fr); margin-top:36px;">
        <div class="os-benefit-card"><div class="os-benefit-icon">🎯</div><h3>Our Mission</h3><p>Describe what your brand is committed to.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">🛡️</div><h3>Quality First</h3><p>Describe your approach to product quality and testing.</p></div>
        <div class="os-benefit-card"><div class="os-benefit-icon">🤝</div><h3>Customer Support</h3><p>Describe how customers can reach you and what to expect.</p></div>
      </div>
    </div>
  </section>`;
}

const FAQ_ITEMS = [
  { q: 'How does ONSUPPORT work?', a: 'It mounts onto your car\'s door striker and doubles as a support handle for entry/exit and an emergency tool with a glass-breaker tip and seatbelt cutter.' },
  { q: 'Which vehicles does it fit?', a: 'Designed to fit standard door strikers on most sedans, SUVs, and hatchbacks. Confirm your exact compatibility notes in lib/pages.js.' },
  { q: 'How is it installed?', a: 'It slides directly onto the existing door striker bolt — no drilling and no tools required.' },
  { q: 'How much weight can it support?', a: 'Insert your actual tested/rated load capacity here before publishing.' },
  { q: 'Is Cash on Delivery available?', a: 'Yes, COD is available across serviceable pin codes in India.' },
  { q: 'How long does delivery take?', a: 'Insert your actual dispatch and delivery timelines here.' },
  { q: 'What is the return policy?', a: 'See the Return Policy page — insert your actual return window and conditions there.' },
];

function faqBody() {
  return `
  <section class="os-section os-section-block" id="faq">
    <div class="os-wrap" style="max-width:760px">
      <div class="os-section-head"><div class="os-eyebrow" style="justify-content:center">FAQ</div><h2>Common Questions</h2></div>
      <div class="os-faq-list">
        ${FAQ_ITEMS.map(
          (item, i) => `
          <div class="os-faq-item ${i === 0 ? 'open' : ''}" data-os-faq-item>
            <div class="os-faq-q" data-os-faq-q>${esc(item.q)} <span class="os-plus">+</span></div>
            <div class="os-faq-a"><p>${esc(item.a)}</p></div>
          </div>`
        ).join('')}
      </div>
    </div>
  </section>`;
}

function contactBody(successMsg, errorMsg) {
  return `
  <section class="os-section os-section-block">
    <div class="os-wrap" style="max-width:640px">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow">Contact</div>
        <h2>Get in Touch</h2>
        <p>Questions about your order or the product? Send us a message and we'll get back to you.</p>
      </div>
      ${successMsg ? `<div class="os-alert os-alert-success">${esc(successMsg)}</div>` : ''}
      ${errorMsg ? `<div class="os-alert os-alert-error">${esc(errorMsg)}</div>` : ''}
      <form method="post" action="/contact">
        <div class="os-form-field"><label for="name">Name</label><input type="text" id="name" name="name" required></div>
        <div class="os-form-field"><label for="email">Email</label><input type="email" id="email" name="email" required></div>
        <div class="os-form-field"><label for="phone">Phone (optional)</label><input type="tel" id="phone" name="phone"></div>
        <div class="os-form-field"><label for="message">Message</label><textarea id="message" name="message" required></textarea></div>
        <button type="submit" class="os-btn os-btn-primary">Send Message</button>
      </form>
    </div>
  </section>`;
}

const POLICIES = {
  shipping: {
    title: 'Shipping Policy',
    body: 'Replace with your real shipping policy — dispatch timelines, serviceable pin codes, carrier(s) used, and any shipping charges. Edit lib/pages.js (POLICIES.shipping).',
  },
  returns: {
    title: 'Return &amp; Refund Policy',
    body: 'Replace with your real return policy — return window in days, condition requirements, refund timelines, and how COD refunds are handled. Edit lib/pages.js (POLICIES.returns).',
  },
  privacy: {
    title: 'Privacy Policy',
    body: 'Replace with your real privacy policy — what customer data you collect (name, address, phone, order history) and how it is stored and used. Edit lib/pages.js (POLICIES.privacy).',
  },
  terms: {
    title: 'Terms of Service',
    body: 'Replace with your real terms of service. Edit lib/pages.js (POLICIES.terms).',
  },
};

function policyBody(slug) {
  const policy = POLICIES[slug];
  if (!policy) return null;
  return `
  <section class="os-section os-section-block">
    <div class="os-wrap" style="max-width:760px">
      <div class="os-section-head" style="text-align:left; margin-left:0;">
        <div class="os-eyebrow">Legal</div>
        <h2>${policy.title}</h2>
      </div>
      <div style="font-size:14.5px; color:var(--os-steel); line-height:1.8;"><p>${policy.body}</p></div>
    </div>
  </section>`;
}

module.exports = { homeBody, aboutBody, faqBody, contactBody, policyBody, POLICIES };
