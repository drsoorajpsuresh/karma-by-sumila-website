// Product detail view, cart and WhatsApp order summary
(function () {
  const KEY = 'karma-cart';
  const WA = 'https://wa.me/message/ROW4NJNG4JRDK1';
  const STOCK = { in: 'In stock', low: 'Only a few left', out: 'Out of stock' };
  const $ = id => document.getElementById(id);
  const fmt = n => '₹' + Number(n).toLocaleString('en-IN');
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { cart = []; }
  const saveCart = () => {
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* storage blocked */ }
    renderCount();
  };
  const renderCount = () => {
    $('cart-count').textContent = cart.reduce((a, i) => a + i.qty, 0);
  };

  // ---------- Product detail ----------
  let cur = null, qty = 1, size = null;

  function openPdp(card) {
    const img = card.querySelector('img.art');
    if (!img) return;
    const sizes = (card.dataset.sizes || '').split(',').map(s => s.trim()).filter(Boolean);
    const images = card.dataset.images
      ? card.dataset.images.split('|').map(s => s.trim()).filter(Boolean)
      : [img.getAttribute('src')];
    const meta = card.querySelector('.meta');
    cur = {
      name: card.dataset.name,
      price: Number(card.dataset.price),
      sizes: sizes,
      colours: card.dataset.colours || '',
      stock: card.dataset.stock || 'in',
      meta: meta ? meta.textContent : '',
      images: images
    };
    qty = 1;
    size = sizes.length === 1 ? sizes[0] : null;
    buildPdp();
    $('pdp').showModal();
  }

  function buildPdp() {
    const body = $('pdp-body');
    body.textContent = '';
    const layout = el('div', 'pdp-layout');

    // Gallery
    const gallery = el('div', 'pdp-gallery');
    const main = el('img', 'pdp-main');
    main.src = cur.images[0];
    main.alt = cur.name;
    const thumbs = el('div', 'pdp-thumbs');
    cur.images.forEach((src, i) => {
      const b = el('button', 'pdp-thumb');
      b.type = 'button';
      b.setAttribute('aria-label', 'Photo ' + (i + 1) + ' of ' + cur.images.length);
      if (i === 0) b.setAttribute('aria-current', 'true');
      const t = el('img');
      t.src = src;
      t.alt = '';
      t.loading = 'lazy';
      b.append(t);
      b.addEventListener('click', () => {
        main.src = src;
        thumbs.querySelectorAll('.pdp-thumb').forEach(x => x.removeAttribute('aria-current'));
        b.setAttribute('aria-current', 'true');
      });
      thumbs.append(b);
    });
    gallery.append(thumbs, main);

    // Info column
    const info = el('div', 'pdp-info');
    info.append(el('h2', 'pdp-title', cur.name));
    if (cur.meta) info.append(el('p', 'pdp-meta', cur.meta));
    info.append(el('p', 'pdp-price', fmt(cur.price)));
    info.append(el('p', 'pdp-stock', STOCK[cur.stock] || 'In stock'));

    const sizeBox = el('div', 'pdp-block');
    sizeBox.id = 'pdp-size';
    info.append(sizeBox);

    if (cur.colours) {
      info.append(el('p', 'pdp-colour', 'Colour: ' + cur.colours.split(',').map(s => s.trim()).join(', ')));
    }

    const qtyBox = el('div', 'pdp-block');
    qtyBox.append(el('span', 'pdp-label', 'Quantity'));
    const stepper = el('div', 'qty');
    stepper.id = 'pdp-qty';
    qtyBox.append(stepper);
    info.append(qtyBox);

    const msg = el('p', 'pdp-msg');
    msg.id = 'pdp-msg';
    msg.setAttribute('role', 'status');
    info.append(msg);

    const actions = el('div', 'pdp-actions');
    const add = el('button', 'btn', 'Add to cart');
    add.type = 'button';
    add.id = 'pdp-add';
    add.disabled = cur.stock === 'out';
    add.addEventListener('click', addToCart);
    const enquire = el('a', 'wa-link', 'Ask about this piece on WhatsApp');
    enquire.href = WA;
    enquire.rel = 'noopener';
    enquire.target = '_blank';
    actions.append(add, enquire);
    info.append(actions);
    info.append(el('p', 'pincode', 'Delivery timelines and payment are confirmed by the studio after you order.'));

    layout.append(gallery, info);
    body.append(layout);
    renderOptions();
  }

  function renderOptions() {
    // Size buttons
    const sizeBox = $('pdp-size');
    sizeBox.textContent = '';
    if (cur.sizes.length > 1) {
      sizeBox.append(el('span', 'pdp-label', 'Size'));
      const row = el('div', 'sizes');
      cur.sizes.forEach(s => {
        const b = el('button', null, s);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(size === s));
        b.addEventListener('click', () => { size = s; renderOptions(); });
        row.append(b);
      });
      sizeBox.append(row);
    } else if (cur.sizes.length === 1) {
      sizeBox.append(el('p', 'pdp-colour', 'Size: ' + (cur.sizes[0] === 'Free' ? 'Free size' : cur.sizes[0])));
    }

    // Quantity stepper
    const stepper = $('pdp-qty');
    stepper.textContent = '';
    const minus = el('button', null, '−');
    minus.type = 'button';
    minus.setAttribute('aria-label', 'Decrease quantity');
    minus.addEventListener('click', () => { if (qty > 1) { qty--; renderOptions(); } });
    const count = el('span', null, String(qty));
    count.setAttribute('aria-live', 'polite');
    const plus = el('button', null, '+');
    plus.type = 'button';
    plus.setAttribute('aria-label', 'Increase quantity');
    plus.addEventListener('click', () => { if (qty < 10) { qty++; renderOptions(); } });
    stepper.append(minus, count, plus);
  }

  function addToCart() {
    const msg = $('pdp-msg');
    if (cur.sizes.length > 1 && !size) {
      msg.textContent = 'Please choose a size first.';
      return;
    }
    const key = cur.name + '|' + (size || '');
    const existing = cart.find(i => i.key === key);
    if (existing) {
      existing.qty = Math.min(10, existing.qty + qty);
    } else {
      cart.push({ key: key, name: cur.name, size: size || '', price: cur.price, qty: qty, img: cur.images[0] });
    }
    saveCart();
    msg.textContent = 'Added to your cart.';
  }

  // ---------- Cart ----------
  function renderCart() {
    const list = $('cart-list');
    list.textContent = '';
    if (!cart.length) list.append(el('li', 'cart-empty', 'Your cart is empty.'));
    cart.forEach((it, idx) => {
      const li = el('li', 'cart-row');
      const img = el('img');
      img.src = it.img;
      img.alt = '';
      const info = el('div');
      info.append(el('p', 'cart-name', it.name));
      if (it.size && it.size !== 'Free') info.append(el('p', 'cart-sub', 'Size: ' + it.size));
      info.append(el('p', 'cart-sub', fmt(it.price) + ' each'));
      const side = el('div', 'cart-side');
      const stepper = el('div', 'qty');
      const minus = el('button', null, '−');
      minus.type = 'button';
      minus.setAttribute('aria-label', 'Decrease quantity');
      minus.addEventListener('click', () => { if (it.qty > 1) { it.qty--; saveCart(); renderCart(); } });
      const plus = el('button', null, '+');
      plus.type = 'button';
      plus.setAttribute('aria-label', 'Increase quantity');
      plus.addEventListener('click', () => { if (it.qty < 10) { it.qty++; saveCart(); renderCart(); } });
      stepper.append(minus, el('span', null, String(it.qty)), plus);
      const remove = el('button', 'cart-remove', 'Remove');
      remove.type = 'button';
      remove.addEventListener('click', () => { cart.splice(idx, 1); saveCart(); renderCart(); });
      side.append(stepper, el('p', 'cart-line', fmt(it.price * it.qty)), remove);
      li.append(img, info, side);
      list.append(li);
    });
    const total = cart.reduce((a, i) => a + i.price * i.qty, 0);
    $('cart-total').textContent = fmt(total);
    $('cart-checkout').disabled = !cart.length;
    $('cart-msg').textContent = 'Payment and delivery are confirmed by the studio after you send your order.';
  }

  function orderText() {
    const lines = cart.map(i =>
      i.qty + ' x ' + i.name + (i.size && i.size !== 'Free' ? ' (size ' + i.size + ')' : '') + ' = ' + fmt(i.price * i.qty)
    );
    const total = cart.reduce((a, i) => a + i.price * i.qty, 0);
    return 'Hello Karma by Sumila, I would like to order:\n' + lines.join('\n') + '\nTotal: ' + fmt(total) +
      '\nPlease confirm availability, delivery and payment.';
  }

  $('cart-checkout').addEventListener('click', async () => {
    const text = orderText();
    let copied = false;
    try { await navigator.clipboard.writeText(text); copied = true; } catch (e) { copied = false; }
    $('cart-msg').textContent = copied
      ? 'Your order summary is copied. Paste it into the WhatsApp chat that opens.'
      : 'Copy this summary and paste it into WhatsApp: ' + text;
    window.open(WA, '_blank', 'noopener');
  });

  $('cart-open').addEventListener('click', () => { renderCart(); $('cart').showModal(); });

  // ---------- Wiring ----------
  document.querySelectorAll('[data-close]').forEach(b =>
    b.addEventListener('click', () => b.closest('dialog').close())
  );

  const grid = document.getElementById('product-grid');
  if (grid) {
    grid.querySelectorAll('.product .art').forEach(img => {
      if (img.tagName !== 'IMG') return;
      img.setAttribute('role', 'button');
      img.setAttribute('tabindex', '0');
      img.setAttribute('aria-label', 'View details: ' + img.closest('.product').dataset.name);
    });
    grid.addEventListener('click', e => {
      const img = e.target.closest('.product .art');
      if (img && img.tagName === 'IMG') openPdp(img.closest('.product'));
    });
    grid.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const img = e.target.closest('.product .art');
      if (img && img.tagName === 'IMG') { e.preventDefault(); openPdp(img.closest('.product')); }
    });
  }

  renderCount();
})();
