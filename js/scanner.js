document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('scannerForm');
  const output = document.getElementById('scannerResult');
  if (!form || !output) return;

  function evaluateLabel() {
    const brandName = document.getElementById('scanName').value.trim() || 'Custom Protein Tub';
    const price = Number(document.getElementById('scanPrice').value) || 0;
    const weight = Number(document.getElementById('scanWeight').value) || 1000;
    const scoop = Number(document.getElementById('scanScoop').value) || 30;
    const protein = Number(document.getElementById('scanProtein').value) || 0;
    const carbs = Number(document.getElementById('scanCarbs').value) || 0;
    const fat = Number(document.getElementById('scanFat').value) || 0;
    const addedSugar = Number(document.getElementById('scanSugar').value) || 0;
    const labTested = document.getElementById('scanLab').value === 'yes';
    const aminoDisclosed = document.getElementById('scanAmino').value === 'yes';

    const metrics = window.TrustScoreEngine.computeMetrics({
      name: brandName,
      price_inr: price,
      net_weight_g: weight,
      scoop_size_g: scoop,
      protein_per_scoop_g: protein,
      carbs_per_scoop_g: carbs,
      fat_per_scoop_g: fat,
      added_sugar_g: addedSugar,
      lab_tested: labTested,
      lab_partner: labTested ? 'User Verified COA' : '',
      heavy_metals_pass: labTested,
      amino_spiking_risk: aminoDisclosed ? 'Low' : 'Moderate'
    });

    const verdictColor =
      metrics.trustScore >= 85 ? 'var(--green)' : metrics.trustScore >= 70 ? 'var(--accent)' : 'var(--red)';

    output.innerHTML = `
      <span class="pill">Audit Complete • ${brandName}</span>
      <div class="stat-big" style="color:${verdictColor};">${metrics.trustScore} / 100 Trust Score</div>
      <div class="math-grid" style="margin:16px 0;">
        <div class="math-item">
          <span>True Protein %</span>
          <strong>${metrics.proteinPct}%</strong>
        </div>
        <div class="math-item">
          <span>Real Cost / g</span>
          <strong>₹${metrics.costPerGramProtein}</strong>
        </div>
        <div class="math-item">
          <span>Pure Protein / Tub</span>
          <strong>${metrics.totalProteinTub}g</strong>
        </div>
      </div>
      <h4 style="margin-bottom:8px;">Label Audit Breakdown</h4>
      <ul style="padding-left:18px;color:var(--muted);line-height:1.7;">
        ${metrics.auditNotes.map((n) => `<li>${n}</li>`).join('')}
      </ul>
    `;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    evaluateLabel();
  });

  evaluateLabel();
});
