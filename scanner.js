document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('scannerForm');
  const output = document.getElementById('scannerOutput');
  if (!form || !output) return;

  const ENRICHED_JSON_URL = './pmp_protein_scanner_seed_enriched.json';
  const CUSTOM_BARCODES_KEY = 'pmp_custom_barcodes_v1';
  let enrichedCache = null;

  function normalizeBarcode(value) {
    return String(value || '').replace(/\D/g, '');
  }

  function parseGrams(servingText, fallback = 30) {
    const match = String(servingText || '').match(/(\d+(?:\.\d+)?)\s*g/i);
    const val = match ? parseFloat(match[1]) : NaN;
    return Number.isFinite(val) && val > 0 ? val : fallback;
  }

  function round1(value) {
    return typeof value === 'number' && Number.isFinite(value)
      ? Math.round(value * 10) / 10
      : 0;
  }

  async function loadEnrichedProducts() {
    if (enrichedCache) return enrichedCache;
    try {
      const res = await fetch(ENRICHED_JSON_URL, { cache: 'no-store' });
      if (!res.ok) return [];
      const data = await res.json();
      enrichedCache = Array.isArray(data) ? data : (data.products || []);
      return enrichedCache;
    } catch (err) {
      console.warn('Failed to load enriched seed JSON:', err);
      return [];
    }
  }

  function getCustomBarcodeMap() {
    try {
      return JSON.parse(localStorage.getItem(CUSTOM_BARCODES_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function setValueIfExists(id, value) {
    const el = document.getElementById(id);
    if (el) el.value = value;
  }

  function setBarcodeStatus(message, isError = false) {
    const statusEl =
      document.getElementById('barcodeStatus') ||
      document.getElementById('scannerBarcodeStatus');
    if (statusEl) {
      statusEl.textContent = message;
      statusEl.style.color = isError ? 'var(--red, #f87171)' : 'var(--green, #4ade80)';
    }
  }

  function evaluateLabel(e) {
    if (e) e.preventDefault();

    const sample = {
      name: document.getElementById('scanName')?.value || 'Custom Supplement',
      price_inr: Number(document.getElementById('scanPrice')?.value) || 0,
      net_weight_g: Number(document.getElementById('scanWeight')?.value) || 1000,
      scoop_size_g: Number(document.getElementById('scanScoop')?.value) || 30,
      protein_per_scoop_g: Number(document.getElementById('scanProtein')?.value) || 0,
      carbs_per_scoop_g: Number(document.getElementById('scanCarbs')?.value) || 0,
      fat_per_scoop_g: Number(document.getElementById('scanFat')?.value) || 0,
      added_sugar_g: Number(document.getElementById('scanSugar')?.value) || 0,
      lab_tested: document.getElementById('scanLab')?.value === 'yes',
      lab_partner: 'User Declared',
      heavy_metals_pass: document.getElementById('scanLab')?.value === 'yes',
      amino_spiking_risk: document.getElementById('scanAmino')?.value || 'low'
    };

    const m = window.TrustScoreEngine.computeMetrics(sample);
    const verdictColor =
      m.trustScore >= 80 ? 'var(--green)' : m.trustScore >= 60 ? 'var(--amber)' : 'var(--red)';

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

  async function lookupAndApplyBarcode(rawCode) {
    const code = normalizeBarcode(rawCode);
    if (!code) {
      setBarcodeStatus('Enter or scan a valid barcode.', true);
      return null;
    }

    // 1. Check custom barcodes saved in localStorage
    const customMap = getCustomBarcodeMap();
    if (customMap[code]) {
      const customItem = customMap[code];
      setValueIfExists('scanName', customItem.name || `Product ${code}`);
      if (customItem.serving_size_g) setValueIfExists('scanScoop', customItem.serving_size_g);
      if (customItem.protein_g != null) setValueIfExists('scanProtein', customItem.protein_g);
      if (customItem.carbs_g != null) setValueIfExists('scanCarbs', customItem.carbs_g);
      if (customItem.fat_g != null) setValueIfExists('scanFat', customItem.fat_g);
      if (customItem.sugars_g != null) setValueIfExists('scanSugar', customItem.sugars_g);
      evaluateLabel();
      setBarcodeStatus(`Loaded custom barcode ${code}.`);
      return customItem;
    }

    // 2. Check enriched Open Food Facts JSON
    const items = await loadEnrichedProducts();
    const match = items.find((item) => {
      const itemCode = normalizeBarcode(item.barcode || item.ean || item.gtin || item.code);
      return itemCode && itemCode === code && item.off_status === 'matched' && item.macros_per_100g;
    });

    if (!match) {
      setBarcodeStatus(`Barcode ${code} not in database. Click Admin to add it.`, true);
      return null;
    }

    const currentScoop = Number(document.getElementById('scanScoop')?.value);
    const scoopGrams =
      Number.isFinite(currentScoop) && currentScoop > 0
        ? currentScoop
        : parseGrams(match.serving_size, 36);
    const factor = scoopGrams / 100;
    const m100 = match.macros_per_100g;

    setValueIfExists('scanName', match.name || match.brand || `Product ${code}`);
    setValueIfExists('scanScoop', scoopGrams);
    setValueIfExists('scanProtein', round1((m100.protein_g_100g || 0) * factor));
    setValueIfExists('scanCarbs', round1((m100.carbs_g_100g || 0) * factor));
    setValueIfExists('scanFat', round1((m100.fat_g_100g || 0) * factor));
    setValueIfExists('scanSugar', round1((m100.sugars_g_100g || 0) * factor));

    evaluateLabel();
    setBarcodeStatus(
      `Matched ${match.name || code} from Open Food Facts (${m100.protein_g_100g}g protein / 100g).`
    );
    return match;
  }

  // Expose helper for inline HTML barcode scanners or camera callbacks
  window.PMPScanner = {
    lookupAndApplyBarcode,
    loadEnrichedProducts
  };

  const barcodeInput =
    document.getElementById('barcodeInput') ||
    document.getElementById('scanBarcode');
  const checkBtn =
    document.getElementById('checkBarcodeBtn') ||
    document.getElementById('barcodeCheckBtn');

  if (checkBtn && barcodeInput) {
    checkBtn.addEventListener('click', () => lookupAndApplyBarcode(barcodeInput.value));
    barcodeInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        lookupAndApplyBarcode(barcodeInput.value);
      }
    });
  }

  form.addEventListener('submit', evaluateLabel);
  form.addEventListener('input', evaluateLabel);
  evaluateLabel();
});
