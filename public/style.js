// public/style.js
// Deliberately minimal. Cart and checkout use plain HTML form submissions
// that hit the server and reload the page — there is NO client-side price
// calculation anywhere in this site. Every total shown is rendered fresh
// by the server from data/carts.json + data/products.json on every request,
// which is what makes a "total mismatch" class of bug structurally
// impossible here (there's only ever one source of truth: the server).
(function () {
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-os-hamburger]')) {
      document.querySelectorAll('[data-os-mobile-menu]').forEach(function (m) {
        m.classList.toggle('open');
      });
    }
    var q = e.target.closest('[data-os-faq-q]');
    if (q) {
      var item = q.closest('[data-os-faq-item]');
      var wasOpen = item.classList.contains('open');
      item.parentElement.querySelectorAll('[data-os-faq-item]').forEach(function (i) {
        i.classList.remove('open');
      });
      if (!wasOpen) item.classList.add('open');
    }
  });
})();
