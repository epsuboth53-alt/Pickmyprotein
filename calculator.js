document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('calcForm');
  const output = document.getElementById('calcOutput');
  if (!form || !output) return;

  const products = await window.ProteinCatalog.loadAll();

  function calculateIntake(e) {
    if (e) e.preventDefault();

    const weightKg = Number(document.getElementById('calcWeight').value) || 65;
    const goal = document.getElementById('calcGoal').value;
    const activity = document.getElementById('calcActivity').value;
    const foodProtein = Number(document.getElementById('calcFoodProtein').value) || 55;

    let multiplier = 1.6;
    if (goal === 'muscle_gain') multiplier = activity === 'high' ? 2.0 : 1.8;
    if (goal === 'fat_loss') multiplier = activity === 'high' ? 2.2 : 1.9;
    if (goal === 'general') multiplier = activity === 'high' ? 1.5 : 1.2;

    const dailyTarget = Math.round(weightKg * multiplier);
    const proteinGap = Math.max(0, dailyTarget - foodProtein);
    const scoopsNeeded = Number((proteinGap / 24).toFixed(1));

    const recommended = [...products]
      .filter((p) => {
        if (goal === 'fat_loss') return p.metrics.proteinPct >= 75;
        if (goal === 'muscle_gain') return p.protein_per_scoop_g >= 24;
        return true;
      })
      .sort((a, b) => a.metrics.costPerGramProtein - b.metrics.costPerGramProtein)
      .slice(0, 2);

    output.innerHTML = `
      <span class="pill">Daily Protein Target</span>
      <div class="score-ring">${dailyTarget}g / day</div>
      <p style="margin:0 0 14px;color:var(--muted);">Based on <strong>${weightKg} kg</strong> body weight (${multiplier}g/kg target).</p>

      <div class="math-grid">
        <div class="math-item">
          <span>From Whole Food</span>
          <strong>${foodProtein}g</strong>
        </div>
        <div class="math-item">
          <span>Supplement Gap</span>
          <strong class="highlight">${proteinGap}g</strong>
        </div>
        <div class="math-item">
          <span>Whey Scoops</span>
          <strong>${scoopsNeeded} / day</strong>
        </div>
      </div>

      <h4 style="margin:16px 0 8px;">Top Value Matches for Your Gap:</h4>
      <ul class="verdict-list">
        ${recommended
          .map(
            (r) =>
              `<li><strong>${r.name}</strong> — ₹${r.metrics.costPerGramProtein}/g protein (<a href="${r.amazon_url}" target="_blank" rel="nofollow sponsored noopener" style="color:var(--accent);text-decoration:underline;">Check Amazon Price</a>)</li>`
          )
          .join('')}
      </ul>
    `;
  }

  form.addEventListener('submit', calculateIntake);
  form.addEventListener('input', calculateIntake);
  calculateIntake();
});
