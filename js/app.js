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
              <span class="pill">${p.tier} •${p.category}</span>
              <span class="trust-pill ${badgeClass}">Trust ${m.trustScore}/100</span>
            </div>
            <h3>${p.name}</h3>
            <div class="card-meta">${p.brand} • ${p.net_weight_g}g tub (${m.totalServings} scoops)</div>
