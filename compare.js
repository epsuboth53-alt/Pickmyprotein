document.addEventListener('DOMContentLoaded', async () => {
  const tableBody = document.getElementById('compareTableBody');
  const selectA = document.getElementById('compareA');
  const selectB = document.getElementById('compareB');
  const headToHead = document.getElementById('headToHeadResult');
  if (!tableBody) return;

  const products = await window.ProteinCatalog.loadAll();

  // Populate dropdowns
  if (selectA && selectB) {
    const options = products
      .map((p) => `<option value="${p.id}">${p.brand} — ${p.name}</option>`)
      .join('');
    selectA.innerHTML = options;
    selectB.innerHTML = options;
    if (products.length > 1) selectB.selectedIndex = 1;

    function renderHeadToHead() {
      const a = products.find((p) => p.id === selectA.value) || products[0];
      const b = products.find((p) => p.id === selectB.value) || products[1];
      const winnerValue = a.metrics.costPerGramProtein <= b.metrics.costPerGramProtein ? a : b;
      const winnerPurity = a.metrics.proteinPct >= b.metrics.proteinPct ? a : b;

      headToHead.innerHTML = `
        <div class="tool-grid">
          <div class="result-box">
            <span class="pill">${a.brand}</span>
            <h3 style="margin:8px 0;">${a.name}</h3>
            <p><strong>Protein Density:</strong> ${a.metrics.proteinPct}% (${a.protein_per_scoop_g}g per ${a.scoop_size_g}g scoop)</p>
            <p><strong>Real Cost per Gram Protein:</strong> ₹${a.metrics.costPerGramProtein}</p>
            <p><strong>Total Pure Protein in Tub:</strong> ${a.metrics.totalProteinTub}g</p>
            <p><strong>Trust Score:</strong> ${a.metrics.trustScore}/100 (${a.lab_partner})</p>
            <a class="btn btn-primary" href="${a.amazon_url}" target="_blank" rel="nofollow sponsored noopener">View on Amazon</a>
          </div>
          <div class="result-box">
            <span class="pill">${b.brand}</span>
            <h3 style="margin:8px 0;">${b.name}</h3>
            <p><strong>Protein Density:</strong> ${b.metrics.proteinPct}% (${b.protein_per_scoop_g}g per ${b.scoop_size_g}g scoop)</p>
            <p><strong>Real Cost per Gram Protein:</strong> ₹${b.metrics.costPerGramProtein}</p>
            <p><strong>Total Pure Protein in Tub:</strong> ${b.metrics.totalProteinTub}g</p>
            <p><strong>Trust Score:</strong> ${b.metrics.trustScore}/100 (${b.lab_partner})</p>
            <a class="btn btn-primary" href="${b.amazon_url}" target="_blank" rel="nofollow sponsored noopener">View on Amazon</a>
          </div>
        </div>
        <div class="disclosure" style="margin-top:16px;">
          <strong>Label Math Verdict:</strong> <strong>${winnerValue.brand}</strong> wins on cost efficiency (₹${winnerValue.metrics.costPerGramProtein}/g protein), while <strong>${winnerPurity.brand}</strong> delivers higher protein concentration (${winnerPurity.metrics.proteinPct}%).
        </div>
      `;
    }

    selectA.addEventListener('change', renderHeadToHead);
    selectB.addEventListener('change', renderHeadToHead);
    renderHeadToHead();
  }

  // Full ranked comparison table sorted by cost per gram of protein
  const sorted = [...products].sort((a, b) => a.metrics.costPerGramProtein - b.metrics.costPerGramProtein);
  tableBody.innerHTML = sorted
    .map(
      (p, idx) => `
      <tr>
        <td><strong>#${idx + 1}</strong></td>
        <td>
          <strong>${p.name}</strong><br>
          <span style="color:var(--muted);font-size:0.82rem;">${p.category} • ${p.sweetener}</span>
        </td>
        <td>₹${p.price_inr.toLocaleString('en-IN')} <small style="color:var(--muted);">(${p.net_weight_g}g)</small></td>
        <td>${p.protein_per_scoop_g}g / ${p.scoop_size_g}g</td>
        <td><strong>${p.metrics.proteinPct}%</strong></td>
        <td><strong style="color:var(--green);">₹${p.metrics.costPerGramProtein}</strong></td>
        <td>${p.metrics.trustScore}/100</td>
        <td><a class="btn btn-secondary" style="padding:6px 12px;font-size:0.84rem;" href="${p.amazon_url}" target="_blank" rel="nofollow sponsored noopener">Amazon</a></td>
      </tr>
    `
    )
    .join('');
});
