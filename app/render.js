// DealHound rendering: filtering, sorting, deal cards and the detail page.
// All money math is computed from the sale and usual prices in deals.js, so
// the discount shown always matches the two prices.

const VERDICT_LABEL = {
  lowest: 'Lowest yet',
  strong: 'Strong deal',
  good: 'Good saving',
  modest: 'Modest saving',
};

function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

function savedAmount(deal) {
  return deal.usual - deal.sale;
}

function esc(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function dealCard(deal) {
  const pct = discountPct(deal);
  return `<article class="card">
    <h2><a href="#/deal/${deal.id}">${esc(deal.name)}</a></h2>
    <div class="meta">
      <span class="chip store">${esc(deal.store)}</span>
      <span class="chip">${esc(deal.category)}</span>
    </div>
    <div class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">${pct}% off · save ${money(savedAmount(deal))}</span>
    </div>
    <span class="verdict ${deal.verdict}">${VERDICT_LABEL[deal.verdict]}</span>
    <p class="note">${esc(deal.note)}</p>
    <p class="checked">Checked ${esc(deal.checked)} · ${esc(deal.source)}</p>
    <a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a>
  </article>`;
}

function dealDetail(deal) {
  const pct = discountPct(deal);
  return `<article class="detail">
    <a class="back" href="#/">&larr; All deals</a>
    <h2>${esc(deal.name)}</h2>
    <div class="meta">
      <span class="chip store">${esc(deal.store)}</span>
      <span class="chip">${esc(deal.category)}</span>
      <span class="verdict ${deal.verdict}">${VERDICT_LABEL[deal.verdict]}</span>
    </div>
    <div class="price-row">
      <span class="sale">${money(deal.sale)}</span>
      <span class="usual">${money(deal.usual)}</span>
      <span class="save">${pct}% off · save ${money(savedAmount(deal))}</span>
    </div>
    <p class="note">${esc(deal.note)}</p>
    <p class="checked">Price checked ${esc(deal.checked)} at ${esc(deal.source)}.
    Prices move fast on Black Friday — confirm the price on the store page before you buy.</p>
    <p><a class="buy" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &rarr;</a></p>
  </article>`;
}

function filterDeals(list, f) {
  const q = f.q.trim().toLowerCase();
  let out = list.filter((d) => {
    if (f.cat !== 'All' && d.category !== f.cat) return false;
    if (f.store !== 'All' && d.store !== f.store) return false;
    if (discountPct(d) < f.minoff) return false;
    if (q && !(d.name + ' ' + d.category + ' ' + d.store).toLowerCase().includes(q)) return false;
    return true;
  });
  if (f.sort === 'save') out.sort((a, b) => savedAmount(b) - savedAmount(a));
  else if (f.sort === 'pct') out.sort((a, b) => discountPct(b) - discountPct(a));
  else if (f.sort === 'price') out.sort((a, b) => a.sale - b.sale);
  else if (f.sort === 'name') out.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

function renderHero(list) {
  const best = list.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a), list[0]);
  const pct = discountPct(best);
  document.getElementById('hero').innerHTML = `
    <div class="hero-card">
      <span class="hero-tag">Deal of the day</span>
      <h2><a href="#/deal/${best.id}">${esc(best.name)}</a></h2>
      <div class="price-row">
        <span class="sale">${money(best.sale)}</span>
        <span class="usual">${money(best.usual)}</span>
        <span class="save">${pct}% off · save ${money(savedAmount(best))}</span>
      </div>
      <span class="verdict ${best.verdict}">${VERDICT_LABEL[best.verdict]}</span>
      <p class="note">${esc(best.note)}</p>
      <p class="checked">Checked ${esc(best.checked)} · ${esc(best.source)}</p>
      <a class="buy" href="${esc(best.url)}" target="_blank" rel="noopener">View at ${esc(best.store)} &rarr;</a>
    </div>`;
}

function renderStats(list) {
  const stores = new Set(list.map((d) => d.store)).size;
  const best = list.reduce((a, b) => (savedAmount(b) > savedAmount(a) ? b : a), list[0]);
  const el = document.getElementById('stats');
  el.innerHTML = `
    <div class="stat"><b>${list.length}</b><span>deals checked</span></div>
    <div class="stat"><b>${stores}</b><span>stores</span></div>
    <div class="stat"><b>${money(savedAmount(best))}</b><span>biggest saving</span></div>
    <div class="stat"><b>${discountPct(list.reduce((a, b) => (discountPct(b) > discountPct(a) ? b : a), list[0]))}%</b><span>deepest discount</span></div>`;
}

function renderList(list, filters) {
  const shown = filterDeals(list, filters);
  document.getElementById('count').textContent =
    shown.length === list.length
      ? `Showing all ${list.length} deals.`
      : `Showing ${shown.length} of ${list.length} deals.`;
  document.getElementById('view').innerHTML = shown.length
    ? `<div class="grid">${shown.map(dealCard).join('')}</div>`
    : `<div class="empty"><p>No deals match those filters. Try clearing the search or lowering the discount.</p></div>`;
}

function renderDetail(list, id) {
  const deal = list.find((d) => d.id === id);
  document.getElementById('count').textContent = '';
  document.getElementById('view').innerHTML = deal
    ? dealDetail(deal)
    : `<div class="empty"><p>That deal is not here. <a href="#/">Back to all deals</a>.</p></div>`;
}
