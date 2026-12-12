document.addEventListener('DOMContentLoaded', async () => {
  // Mobile menu toggle
  const menuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  const catalogGrid = document.getElementById('catalogGrid');
  if (!catalogGrid) return;

  const products = await window.ProteinCatalog.loadAll();

  const searchInput = document.getElementById('searchInput');
  const goalFilter = document.getElementById('goalFilter');
  const tierFilter = document.getElementById('tierFilter');
  const sortSelect = document.getElementById('sortSelect');
  const resultCount = document.getElementById('resultCount');

  function renderCards(list) {
    if (resultCount) {
      resultCount.textContent = `Showing ${list.length} verified Indian protein supplements`;
    }

    if (!list.length) {
      catalogGrid.innerHTML = `<div class="panel" style="grid-column: 1 / -1; text-align:center;">
        <h3>No matching supplements found</h3>
        <p style="color:var(--muted);">Try clearing your search or switching goal/budget filters.</p>
      </div>`;
      return;
    }

    catalogGrid.innerHTML = list.map((p) => {
      const m = p.metrics;
      const badgeClass = m.trustScore >= 85 ? 'trust-high' : 'trust-mid';
      return `
        <article class="card">
          <div>
            <div class="card-top">
              <span class="pill">${p.tier} • ${p.category}</span>
              <span class="trust-pill ${badgeClass}">Trust ${m.trustScore}/100</span>
            </div>
            <h3>${p.name}</h3>
            <div class="card-meta">${p.brand} • ${p.net_weight_g}g tub (${m.totalServings} scoops)</div>

            <div class="math-grid">
              <div class="math-item">
                <span>Protein %</span>
                <strong>${m.proteinPct}%</strong>
              </div>
              <div class="math-item">
                <span>Per Scoop</span>
                <strong>${p.protein_per_scoop_g}g / ${p.scoop_size_g}g</strong>
              </div>
              <div class="math-item">
                <span>Real Cost / g</span>
                <strong class="highlight">₹${m.costPerGramProtein}</strong>
              </div>
            </div>

            <p class="card-notes">${p.notes}</p>
          </div>

          <div class="card-footer">
            <div class="price-tag">₹${p.price_inr.toLocaleString('en-IN')} <small>(₹${m.costPer100gProtein}/100g protein)</small></div>
            <a class="btn btn-primary" href="${p.amazon_url}" target="_blank" rel="nofollow sponsored noopener">Check Price</a>
          </div>
        </article>
      `;
    }).join('');
  }

  function applyFilters() {
    const q = (searchInput?.value || '').trim().toLowerCase();
    const goal = goalFilter?.value || 'all';
    const tier = tierFilter?.value || 'all';
    const sortBy = sortSelect?.value || 'value';

    let filtered = products.filter((p) => {
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      const matchesGoal = goal === 'all' || (p.goal || []).includes(goal);
      const matchesTier = tier === 'all' || p.tier === tier;
      return matchesQuery && matchesGoal && matchesTier;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'value') return a.metrics.costPerGramProtein - b.metrics.costPerGramProtein;
      if (sortBy === 'purity') return b.metrics.proteinPct - a.metrics.proteinPct;
      if (sortBy === 'trust') return b.metrics.trustScore - a.metrics.trustScore;
      if (sortBy === 'price_asc') return a.price_inr - b.price_inr;
      return 0;
    });

    renderCards(filtered);
  }

  [searchInput, goalFilter, tierFilter, sortSelect].forEach((el) => {
    if (el) el.addEventListener('input', applyFilters);
  });

  applyFilters();
});
