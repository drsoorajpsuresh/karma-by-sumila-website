// Mobile menu
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('nav');
toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open');
  toggle.setAttribute('aria-expanded', 'false');
}));

// Shop: search, category, size, colour, price, stock and sorting
const grid = document.getElementById('product-grid');
const cards = [...grid.querySelectorAll('.product')];
const $ = id => document.getElementById(id);
const state = { cat: 'all', colours: new Set() };

function applyShop() {
  const q = $('q').value.trim().toLowerCase();
  const size = $('f-size').value;
  const price = $('f-price').value;
  const stockOnly = $('f-stock').checked;
  const sort = $('f-sort').value;
  let [lo, hi] = [0, Infinity];
  if (price) { [lo, hi] = price.split('-').map(Number); }

  const visible = cards.filter(c => {
    const name = c.dataset.name.toLowerCase();
    if (q && !name.includes(q) && !c.dataset.cat.includes(q)) return false;
    if (state.cat !== 'all' && c.dataset.cat !== state.cat) return false;
    if (size && !c.dataset.sizes.split(',').includes(size)) return false;
    const p = Number(c.dataset.price);
    if (price && (p === 0 || p < lo || p > hi)) return false;
    if (stockOnly && c.dataset.stock === 'out') return false;
    // Match on the piece's main colour (first listed). Accent colours such as gold
    // trim do not pull a piece into other colour results.
    if (state.colours.size && !state.colours.has(c.dataset.colours.split(',')[0])) return false;
    return true;
  });

  const by = {
    'price-asc': (a, b) => a.dataset.price - b.dataset.price,
    'price-desc': (a, b) => b.dataset.price - a.dataset.price,
    'newest': (a, b) => b.dataset.added - a.dataset.added,
    'name': (a, b) => a.dataset.name.localeCompare(b.dataset.name)
  }[sort];
  visible.sort(by);

  cards.forEach(c => c.hidden = true);
  visible.forEach(c => { c.hidden = false; grid.appendChild(c); });
  $('count').textContent = `Showing ${visible.length} of ${cards.length} pieces`;
  $('empty').hidden = visible.length > 0;
}

document.querySelectorAll('.cat-chip').forEach(btn => btn.addEventListener('click', () => {
  state.cat = btn.dataset.cat;
  document.querySelectorAll('.cat-chip').forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
  applyShop();
}));

document.querySelectorAll('.swatch').forEach(btn => btn.addEventListener('click', () => {
  const c = btn.dataset.colour;
  state.colours.has(c) ? state.colours.delete(c) : state.colours.add(c);
  btn.setAttribute('aria-pressed', String(state.colours.has(c)));
  applyShop();
}));

['q', 'f-size', 'f-price', 'f-sort', 'f-stock'].forEach(id =>
  $(id).addEventListener(id === 'q' ? 'input' : 'change', applyShop));

function clearAll() {
  $('q').value = '';
  $('f-size').value = '';
  $('f-price').value = '';
  $('f-sort').value = 'newest';
  $('f-stock').checked = false;
  state.cat = 'all';
  state.colours.clear();
  document.querySelectorAll('.cat-chip').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.cat === 'all')));
  document.querySelectorAll('.swatch').forEach(b => b.setAttribute('aria-pressed', 'false'));
  applyShop();
}
$('clear').addEventListener('click', clearAll);
$('clear2').addEventListener('click', clearAll);
applyShop();

// Size selector (product detail)
const sizeButtons = document.querySelectorAll('#sizes button:not([disabled])');
sizeButtons.forEach(b => b.addEventListener('click', () => {
  sizeButtons.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
}));

// Enquiry form: client-side checks only. Not connected to a backend yet.
const form = document.getElementById('enquiry');
const phonePattern = /^\+?\d{10,13}$/;
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = form.name.value.trim();
  const phone = form.phone.value.replace(/\s+/g, '');
  const garment = form.garment.value;

  $('e-name').textContent = name ? '' : 'Enter your name.';
  $('e-phone').textContent = phonePattern.test(phone) ? '' : 'Enter a valid mobile number.';
  $('e-garment').textContent = garment ? '' : 'Choose a garment.';

  const ok = !!name && phonePattern.test(phone) && !!garment;
  const success = $('ok');
  if (!ok) {
    success.style.display = 'none';
    const first = !name ? form.name : !phonePattern.test(phone) ? form.phone : form.garment;
    first.focus();
    return;
  }
  success.textContent = 'Thank you. This form is not connected yet, so please send these details to the studio on WhatsApp.';
  success.style.display = 'block';
  form.reset();
});
