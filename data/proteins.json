// Deterministic Label Math & Trust Score Engine
window.TrustScoreEngine = (function () {
  function computeMetrics(product) {
    const scoop = Number(product.scoop_size_g) || 30;
    const protein = Number(product.protein_per_scoop_g) || 0;
    const carbs = Number(product.carbs_per_scoop_g) || 0;
    const fat = Number(product.fat_per_scoop_g) || 0;
    const netWeight = Number(product.net_weight_g) || 1000;
    const price = Number(product.price_inr) || 0;

    const proteinPct = scoop > 0 ? (protein / scoop) * 100 : 0;
    const totalServings = scoop > 0 ? netWeight / scoop : 0;
    const totalProteinTub = totalServings * protein;
    const costPerGramProtein = totalProteinTub > 0 ? price / totalProteinTub : 0;
    const costPer100gProtein = costPerGramProtein * 100;

    // Macro accounting sanity check (Protein + Carbs + Fat should not exceed scoop weight)
    const macroSum = protein + carbs + fat;
    const macroRealistic = macroSum <= scoop * 1.02;

    // Trust Score calculation (0 - 100)
    let score = 50;
    const notes = [];

    if (product.lab_tested) {
      score += 20;
      notes.push(`Third-party lab verified (${product.lab_partner || 'Independent Lab'}).`);
    } else {
      notes.push('No independent third-party lab report verified.');
    }

    if (product.heavy_metals_pass) {
      score += 10;
      notes.push('Passed heavy metal & contaminant screening.');
    }

    if ((product.amino_spiking_risk || '').toLowerCase() === 'low') {
      score += 10;
      notes.push('Full amino acid profile disclosed; low amino-spiking risk.');
    } else {
      score -= 10;
      notes.push('Missing amino acid breakdown; check for free-form glycine/taurine.');
    }

    if (proteinPct >= 75) {
      score += 7;
      notes.push(`High protein concentration (${proteinPct.toFixed(1)}% per scoop).`);
    } else if (proteinPct >= 68) {
      score += 4;
      notes.push(`Solid protein concentration (${proteinPct.toFixed(1)}% per scoop).`);
    } else {
      score -= 5;
      notes.push(`Lower protein density (${proteinPct.toFixed(1)}%) — higher filler/carb share.`);
    }

    if (Number(product.added_sugar_g || 0) === 0) {
      score += 3;
      notes.push('Zero added table sugar.');
    } else {
      score -= 5;
      notes.push(`Contains ${product.added_sugar_g}g added sugar per scoop.`);
    }

    if (!macroRealistic) {
      score -= 15;
      notes.push('Warning: Declared macros exceed scoop weight.');
    }

    score = Math.max(0, Math.min(100, Math.round(score)));

    return {
      proteinPct: Number(proteinPct.toFixed(1)),
      totalServings: Number(totalServings.toFixed(1)),
      totalProteinTub: Math.round(totalProteinTub),
      costPerGramProtein: Number(costPerGramProtein.toFixed(2)),
      costPer100gProtein: Math.round(costPer100gProtein),
      macroSum: Number(macroSum.toFixed(1)),
      macroRealistic,
      trustScore: score,
      auditNotes: notes
    };
  }

  return { computeMetrics };
})();
