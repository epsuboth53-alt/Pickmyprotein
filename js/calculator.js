document.addEventListener('DOMContentLoaded', async () => {
  const form = document.getElementById('calcForm');
  const resultEl = document.getElementById('calcResult');
  const recEl = document.getElementById('calcRecommendations');
  if (!form || !resultEl) return;

  const products = await window.ProteinCatalog.loadAll();

  function calculate() {
    const weightKg = Number(document.getElementById('calcWeight').value) || 65;
    const goal = document.getElementById('calcGoal').value;
    const activity = document.getElementById('calcActivity').value;
    const dietProtein = Number(document.getElementById('calcDiet').value) || 50;

    let multiplier = 1.6;
    if (goal === 'Weight Gain') multiplier = 1.8;
    if (goal === 'Muscle Building') multiplier = 2.0;
    if (goal === 'Weight Loss') multiplier = 2.1;
    if (activity === 'sedentary') multiplier -= 0.2;
    if (activity === 'athlete') multiplier += 0.2;

    const dailyTarget = Math.round(weightKg * multiplier);
    const gap = Math.max(0, dailyTarget - dietProtein);
    const scoopsNeeded = (gap / 24).toFixed(1);

    resultEl.innerHTML = `
      <span class="pill">Personalized Daily Target</span>
      <div class="stat-big">${dailyTarget}g protein / day</div>
      <p style="color:var(--muted);margin-bottom:14px;">
        Based on <strong>${weightKg} kg</strong> body weight and <strong>${goal}</strong> (${multiplier.toFixed(1)}g/kg).
      </p>
      <div class="math-grid">
        <div class="math-item">
          <span>Whole Food Intake</span>
          <strong>${dietProtein}g</strong>
        </div>
        <div class="math-item">
          <span>Daily Supplement Gap</span>
          <strong class="highlight">${gap}g</strong>
        </div>
        <div class="math-item">
          <span>Scoops Needed</span>
          <strong>${scoopsNeeded} scoops</strong>
        </div>
      </div>
    `;

    const matches = products
      .filter((p) => (p.goal || []).includes(goal))
      .sort((a, b) => a.metrics.costPerGramProtein - b.metrics.costPerGramProtein)
      .slice(0, 3);

    if (recEl) {
      recEl.innerHTML = matches
        .map(
          (p) => `
          <article class="card">
            <div>
              <div class="card-top">
                <span class="pill">${p.tier}</span>
                <span class="trust-pill trust-high">Trust ${p.metrics.trustScore}/100</span>
              </div>
              <h3>${p.name}</h3>
              <p class="card-notes">${p.metrics.proteinPct}% protein density • ₹${p.metrics.costPerGramProtein}/g real protein</p>
            </div>
            <div class="card-footer">
              <div class="price-tag">₹${p.price_inr.toLocaleString('en-IN')}</div>
              <a class="btn btn-primary" href="${p.amazon_url}" target="_blank" rel="nofollow sponsored noopener">Buy on Amazon</a>
            </div>
          </article>
        `
        )
        .join('');
    }
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    calculate();
  });

  calculate();
});
