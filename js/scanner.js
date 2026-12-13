document.addEventListener('DOMContentLoaded', () => {
  const menuBtn = document.getElementById('mobileMenuBtn');
  const navLinks = document.getElementById('navLinks');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('open'));
  }

  const form = document.getElementById('scannerForm');
  const output = document.getElementById('scannerOutput') || document.getElementById('scannerResult');
  const barcodeInput = document.getElementById('barcodeInput');
  const barcodeBtn = document.getElementById('barcodeLookupBtn');
  const barcodeStatus = document.getElementById('barcodeStatus');
  if (!form || !output || !window.TrustScoreEngine) return;

  function evaluateLabel() {
    const brandName = document.getElementById('scanName')?.value.trim() || 'Custom Protein Tub';
    const price = Number(document.getElementById('scanPrice')?.value) || 0;
    const weight = Number(document.getElementById('scanWeight')?.value) || 1000;
    const scoop = Number(document.getElementById('scanScoop')?.value) || 30;
    const protein = Number(document.getElementById('scanProtein')?.value) || 0;
    const carbs = Number(document.getElementById('scanCarbs')?.value) || 0;
    const fat = Number(document.getElementById('scanFat')?.value) || 0;
    const addedSugar = Number(document.getElementById('scanSugar')?.value) || 0;
    const labVal = (document.getElementById('scanLab')?.value || '').toLowerCase();
    const labTested = labVal === 'yes' || labVal === 'true' || labVal.startsWith('yes');
    const aminoVal = (document.getElementById('scanAmino')?.value || '').toLowerCase();
    const aminoDisclosed = aminoVal === 'yes' || aminoVal === 'true' || aminoVal.startsWith('yes');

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
      lab_partner: labTested ? 'COA Provided' : '',
      heavy_metals_pass: labTested,
      amino_spiking_risk: aminoDisclosed ? 'Low' : 'Moderate'
    });

    const verdictColor =
      metrics.trustScore >= 85 ? 'var(--green)' : metrics.trustScore >= 70 ? 'var(--amber)' : 'var(--red)';

    output.innerHTML = `
      <div class="result-box">
        <span class="pill">Audit Complete • ${brandName}</span>
        <div class="score-ring" style="color:${verdictColor};">${metrics.trustScore} / 100</div>
        <div class="math-grid" style="margin:16px 0;">
          <div class="math-item">
            <span>Protein Density</span>
            <strong>${metrics.proteinPct}%</strong>
          </div>
          <div class="math-item">
            <span>Est. Cost / g</span>
            <strong>₹${metrics.costPerGramProtein}</strong>
          </div>
          <div class="math-item">
            <span>Protein / Tub</span>
            <strong>${metrics.totalProteinTub}g</strong>
          </div>
        </div>
        <h4 style="margin-bottom:8px;">Label Audit Notes</h4>
        <ul class="verdict-list">
          ${metrics.auditNotes.map((n) => `<li>${n}</li>`).join('')}
        </ul>
        <p style="color:var(--muted);font-size:0.8rem;margin-top:12px;">
          Barcode data (when used) is sourced from Open Food Facts under the Open Database License (ODbL).
        </p>
      </div>
    `;
  }

  async function lookupBarcode() {
    const code = (barcodeInput?.value || '').trim();
    if (!code) return;
    if (barcodeStatus) barcodeStatus.textContent = 'Looking up barcode on Open Food Facts...';

    try {
      const res = await fetch(`https://world.openfoodfacts.org/api/v2/product/${encodeURIComponent(code)}.json`);
      const data = await res.json();
      if (data.status !== 1 || !data.product) {
        if (barcodeStatus) barcodeStatus.textContent = 'Barcode not found on Open Food Facts. Enter values manually below.';
        return;
      }

      const p = data.product;
      const nutriments = p.nutriments || {};
      const servingG = parseFloat(p.serving_quantity) || 30;
      const protein100g = Number(nutriments.proteins_100g) || 0;
      const carbs100g = Number(nutriments.carbohydrates_100g) || 0;
      const fat100g = Number(nutriments.fat_100g) || 0;
      const sugars100g = Number(nutriments.sugars_100g) || 0;

      const nameEl = document.getElementById('scanName');
      const scoopEl = document.getElementById('scanScoop');
      const proteinEl = document.getElementById('scanProtein');
      const carbsEl = document.getElementById('scanCarbs');
      const fatEl = document.getElementById('scanFat');
      const sugarEl = document.getElementById('scanSugar');

      if (nameEl) nameEl.value = p.product_name || p.brands || code;
      if (scoopEl) scoopEl.value = servingG;
      if (proteinEl) proteinEl.value = ((protein100g * servingG) / 100).toFixed(1);
      if (carbsEl) carbsEl.value = ((carbs100g * servingG) / 100).toFixed(1);
      if (fatEl) fatEl.value = ((fat100g * servingG) / 100).toFixed(1);
      if (sugarEl) sugarEl.value = ((sugars100g * servingG) / 100).toFixed(1);

      if (barcodeStatus) {
        barcodeStatus.textContent = `Loaded "${p.product_name || code}" from Open Food Facts (ODbL).`;
      }
      evaluateLabel();
    } catch (err) {
      if (barcodeStatus) barcodeStatus.textContent = 'Could not reach Open Food Facts. Enter label values manually.';
    }
  }

  barcodeBtn?.addEventListener('click', lookupBarcode);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    evaluateLabel();
  });

  evaluateLabel();
});
