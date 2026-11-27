// DealHound boot: fills the filter menus, wires the toolbar, routes hashes.
// Routes: #/ is the deal list, #/deal/<id> is one deal's page.

function unique(values) {
  return [...new Set(values)].sort();
}

function fillSelect(id, values) {
  const el = document.getElementById(id);
  el.innerHTML = '<option value="All">All</option>' +
    values.map((v) => `<option value="${v}">${v}</option>`).join('');
}

function readFilters() {
  return {
    q: document.getElementById('q').value,
    cat: document.getElementById('cat').value,
    store: document.getElementById('store').value,
    minoff: Number(document.getElementById('minoff').value),
    sort: document.getElementById('sort').value,
  };
}

function route() {
  const hash = location.hash || '#/';
  const match = hash.match(/^#\/deal\/([\w-]+)$/);
  const toolbar = document.querySelector('.toolbar');
  const stats = document.getElementById('stats');
  const intro = document.querySelector('.intro');
  const hero = document.getElementById('hero');
  if (match) {
    toolbar.style.display = 'none';
    stats.style.display = 'none';
    intro.style.display = 'none';
    hero.style.display = 'none';
    renderDetail(DEALS, match[1]);
    window.scrollTo(0, 0);
  } else {
    toolbar.style.display = '';
    stats.style.display = '';
    intro.style.display = '';
    hero.style.display = '';
    renderList(DEALS, readFilters());
  }
}

function init() {
  fillSelect('cat', unique(DEALS.map((d) => d.category)));
  fillSelect('store', unique(DEALS.map((d) => d.store)));
  renderHero(DEALS);
  renderStats(DEALS);
  ['q', 'cat', 'store', 'minoff', 'sort'].forEach((id) => {
    document.getElementById(id).addEventListener('input', () => renderList(DEALS, readFilters()));
  });
  window.addEventListener('hashchange', route);
  route();
}

document.addEventListener('DOMContentLoaded', init);
