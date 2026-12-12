document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('scannerForm');
  const output = document.getElementById('scannerOutput');
  if (!form || !output) return;

  function evaluateLabel(e) {
    if (e) e.preventDefault();

    const sample = {
      name: document.getElementById('scanName').value || 'Custom Supplement',
      price_inr: Number(document.getElementById('scanPrice').value) || 0,
      net_weight_g: Number(document.getElementById('scanWeight').value) || 1000,
      scoop_size_g: Number(document.getElementById('scanScoop').value) || 30,
      protein_per_scoop_g: Number(document.getElementById('scanProtein').value) || 0,
      carbs_per_scoop_g: Number(document.getElementById('scanCarbs').value) || 0,
      fat_per_scoop_g: Number(document.getElementById('scanFat').value) || 0,
      added_sugar_g: Number(document.getElementById('scanSugar').value) || 0,
      lab_tested: document.getElementById('scanLab').value === 'yes',
      lab_partner: 'User Declared',
      heavy_metals_pass: document.getElementById('scanLab').value === 'yes',
      amino_spiking_risk: document.getElementById('scanAmino').value
    };

    const m = window.TrustScoreEngine.computeMetrics(sample);
    const verdictColor = m.trustScore >= 80 ? 'var(--green)' : m.trustScore >= 60 ? 'var(--amber)' : 'var(--red)';

    output.innerHTML = `
      <span class="pill">Label Audit Result</span>
      <div class="score-ring" style="color:${verdictColor};">${m.trustScore} / 100</div>
      <p style="margin:0 0 14px;color:var(--muted);">Real Label Math for <strong>${sample.name}</strong></p>

      <div class="math-grid">
        <div class="math-item">
          <span>Protein Purity</span>
          <strong>${m.proteinPct}%</strong>
        </div>
        <div class="math-item">
          <span>True Cost / g</span>
          <strong class="highlight">₹${m.costPerGramProtein}</strong>
        </div>
        <div class="math-item">
          <span>Pure Protein / Tub</span>
          <strong>${m.totalProteinTub}g</strong>
        </div>
      </div>

      <ul class="verdict-list">
        ${m.auditNotes.map((n) => `<li>${n}</li>`).join('')}
      </ul>
    `;
  }

  form.addEventListener('submit', evaluateLabel);
  form.addEventListener('input', evaluateLabel);
  evaluateLabel();
});
