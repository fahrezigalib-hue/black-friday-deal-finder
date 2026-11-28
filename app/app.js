import { DEALS, CHECKED_LABEL } from './data.js';

const money = (n) => '$' + n.toFixed(2).replace(/\.00$/, '');
const pctOff = (d) => Math.round((1 - d.price / d.usual) * 100);
const saved = (d) => d.usual - d.price;

export function verdict(d) {
  const p = pctOff(d);
  if (p >= 50) return { key: 'true', label: 'True deal', note: `${p}% below the usual price — a genuine doorbuster-grade cut.` };
  if (p >= 30) return { key: 'strong', label: 'Strong deal', note: `${p}% off. Well past the token-sale range; this is real money back.` };
  if (p >= 15) return { key: 'fair', label: 'Fair deal', note: `${p}% off. A real reduction, worth taking if you wanted it anyway.` };
  return { key: 'mild', label: 'Mild cut', note: `Only ${p}% off — listed because this product almost never discounts at all.` };
}

const state = { q: '', category: 'All', store: 'All stores', minPct: 0, sort: 'pct' };

const $ = (id) => document.getElementById(id);
const grid = $('grid');

function cardHtml(d) {
  const v = verdict(d);
  return `<article class="card">
    <div class="card-top"><span class="store">${d.store}</span><span class="pct">−${pctOff(d)}%</span></div>
    <h3><a href="#/deal/${d.id}">${d.product}</a></h3>
    <p class="category">${d.category}</p>
    <p class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.usual)}</span></p>
    <p class="save">You save ${money(saved(d))}</p>
    <p class="verdict ${v.key}">${v.label} — ${v.note}</p>
    <p class="blurb">${d.blurb}</p>
    <p class="meta">Price read from ${d.source} · Checked ${d.checked}</p>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">See it at ${d.store}</a>
  </article>`;
}

function visibleDeals() {
  const q = state.q.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== 'All' && d.category !== state.category) return false;
    if (state.store !== 'All stores' && d.store !== state.store) return false;
    if (pctOff(d) < state.minPct) return false;
    if (q && !(d.product + ' ' + d.store + ' ' + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    'pct': (a, b) => pctOff(b) - pctOff(a),
    'save': (a, b) => saved(b) - saved(a),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
  }[state.sort];
  return list.sort(by);
}

function render() {
  const list = visibleDeals();
  grid.innerHTML = list.map(cardHtml).join('');
  $('empty').hidden = list.length > 0;
  $('result-count').textContent = list.length === DEALS.length
    ? `Showing all ${list.length} checked deals`
    : `Showing ${list.length} of ${DEALS.length} checked deals`;
}

function renderStats() {
  const totalSave = DEALS.reduce((s, d) => s + saved(d), 0);
  const avg = Math.round(DEALS.reduce((s, d) => s + pctOff(d), 0) / DEALS.length);
  const stores = new Set(DEALS.map((d) => d.store)).size;
  const trueDeals = DEALS.filter((d) => pctOff(d) >= 50).length;
  $('stats').innerHTML = [
    [DEALS.length, 'deals checked by hand'],
    [`${avg}%`, 'average discount'],
    [money(totalSave), 'total savings on the list'],
    [`${trueDeals}`, 'true deals (50%+ off)'],
    [stores, 'stores covered'],
  ].map(([b, s]) => `<div class="stat"><b>${b}</b><span>${s}</span></div>`).join('');
}

function renderChips() {
  const cats = ['All', ...new Set(DEALS.map((d) => d.category))];
  $('category-chips').innerHTML = cats.map((c) =>
    `<button class="chip" data-cat="${c}" aria-pressed="${state.category === c}">${c}</button>`).join('');
  $('category-chips').querySelectorAll('.chip').forEach((btn) => {
    btn.addEventListener('click', () => { state.category = btn.dataset.cat; renderChips(); render(); });
  });
}

function renderStores() {
  const stores = ['All stores', ...new Set(DEALS.map((d) => d.store))];
  $('store-filter').innerHTML = stores.map((s) => `<option>${s}</option>`).join('');
}

function applyParams() {
  // Shareable filtered views: ?q=, ?cat=, ?store=, ?min=, ?sort= set the opening state,
  // so a link can point at exactly "Audio, 50% off or more" and land on that list.
  const p = new URLSearchParams(location.search);
  if (p.get('q')) { state.q = p.get('q'); $('search').value = state.q; }
  if (p.get('cat') && DEALS.some((d) => d.category === p.get('cat'))) state.category = p.get('cat');
  if (p.get('store') && DEALS.some((d) => d.store === p.get('store'))) {
    state.store = p.get('store'); $('store-filter').value = state.store;
  }
  if (p.get('min')) { state.minPct = Number(p.get('min')) || 0; $('discount-filter').value = String(state.minPct); }
  if (p.get('sort')) { state.sort = p.get('sort'); $('sort-by').value = state.sort; }
}

function wire() {
  $('checked-stamp').textContent = CHECKED_LABEL + ' · Black Friday weekend';
  $('search').addEventListener('input', (e) => { state.q = e.target.value; render(); });
  $('store-filter').addEventListener('change', (e) => { state.store = e.target.value; render(); });
  $('discount-filter').addEventListener('change', (e) => { state.minPct = Number(e.target.value); render(); });
  $('sort-by').addEventListener('change', (e) => { state.sort = e.target.value; render(); });
}

function detailHtml(d) {
  const v = verdict(d);
  return `<a class="back" href="#/">← All deals</a>
  <article class="detail">
    <div class="card-top"><span class="store">${d.store}</span><span class="pct">−${pctOff(d)}%</span></div>
    <h1>${d.product}</h1>
    <p class="prices"><span class="now">${money(d.price)}</span><span class="was">${money(d.usual)}</span></p>
    <p class="verdict ${v.key}">${v.label} — ${v.note}</p>
    <p class="blurb">${d.blurb}</p>
    <div class="detail-grid">
      <div class="stat"><b>${money(saved(d))}</b><span>you save</span></div>
      <div class="stat"><b>${d.category}</b><span>category</span></div>
      <div class="stat"><b>${d.checked}</b><span>price checked</span></div>
      <div class="stat"><b>${d.source}</b><span>price read from</span></div>
    </div>
    <a class="store-link" href="${d.url}" target="_blank" rel="noopener">See it at ${d.store} — confirm the live price</a>
    <p class="meta">Sale prices move during Black Friday weekend. This price was checked on ${d.checked}
    against ${d.source}'s report of ${d.store}'s own sale price; the store page is the final word.</p>
  </article>`;
}

function route() {
  const m = location.hash.match(/^#\/deal\/([\w-]+)$/);
  const deal = m && DEALS.find((d) => d.id === m[1]);
  $('home-view').hidden = Boolean(deal);
  $('deal-view').hidden = !deal;
  if (deal) {
    $('deal-view').innerHTML = detailHtml(deal);
    window.scrollTo(0, 0);
  }
}

window.addEventListener('hashchange', route);

renderStats();
renderStores();
wire();
applyParams();
renderChips();
render();
route();
