// Data loader with embedded fallback so pages render even over file://
window.ProteinCatalog = (function () {
  const FALLBACK_DATA = [
  {
    "id": "as-it-is-whey-concentrate",
    "name": "AS-IT-IS Nutrition Pure Whey Protein Concentrate (Unflavored)",
    "brand": "AS-IT-IS Nutrition",
    "category": "Unflavored / Raw",
    "goal": [
      "Weight Gain",
      "Muscle Building",
      "General Fitness"
    ],
    "tier": "Budget",
    "price_inr": 1799,
    "net_weight_g": 1000,
    "scoop_size_g": 30,
    "protein_per_scoop_g": 24.0,
    "carbs_per_scoop_g": 2.5,
    "fat_per_scoop_g": 1.5,
    "calories_per_scoop": 120,
    "leucine_g": 2.5,
    "added_sugar_g": 0,
    "digestive_enzymes": false,
    "lab_tested": true,
    "lab_partner": "Eurofins / Trustified",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "None (Unflavored)",
    "amazon_url": "https://www.amazon.in/s?k=AS-IT-IS+Nutrition+Whey+Protein+Concentrate+1kg&tag=pickmyprote03-21",
    "notes": "Single-ingredient raw whey concentrate with zero fillers, gums, or sweeteners."
  },
  {
    "id": "muscleblaze-biozyme-performance",
    "name": "MuscleBlaze Biozyme Performance Whey (Rich Chocolate)",
    "brand": "MuscleBlaze",
    "category": "Whey Concentrate Blend",
    "goal": [
      "Weight Gain",
      "Muscle Building"
    ],
    "tier": "Mid-Range",
    "price_inr": 2499,
    "net_weight_g": 1000,
    "scoop_size_g": 36,
    "protein_per_scoop_g": 25.0,
    "carbs_per_scoop_g": 4.8,
    "fat_per_scoop_g": 1.8,
    "calories_per_scoop": 135,
    "leucine_g": 2.7,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Informed Choice / Labdoor",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Sucralose (INS 955)",
    "amazon_url": "https://www.amazon.in/s?k=MuscleBlaze+Biozyme+Performance+Whey+1kg&tag=pickmyprote03-21",
    "notes": "Enhanced absorption formula (EAF) tested for Indian digestion; slightly larger scoop size."
  },
  {
    "id": "the-whole-truth-whey-concentrate",
    "name": "The Whole Truth 100% Whey Protein Concentrate (Light Cocoa)",
    "brand": "The Whole Truth",
    "category": "Clean Label Whey",
    "goal": [
      "Lean Muscle",
      "General Fitness"
    ],
    "tier": "Premium",
    "price_inr": 2999,
    "net_weight_g": 1000,
    "scoop_size_g": 33,
    "protein_per_scoop_g": 24.0,
    "carbs_per_scoop_g": 4.2,
    "fat_per_scoop_g": 1.9,
    "calories_per_scoop": 130,
    "leucine_g": 2.6,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Eurofins",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Monk Fruit Extract",
    "amazon_url": "https://www.amazon.in/s?k=The+Whole+Truth+Whey+Protein+1kg&tag=pickmyprote03-21",
    "notes": "Zero artificial sweeteners, gums, or preservatives; sweetened only with monk fruit."
  },
  {
    "id": "naturaltein-whey-concentrate",
    "name": "Naturaltein Whey Protein Concentrate (Cafe Mocha)",
    "brand": "Naturaltein",
    "category": "Whey Concentrate",
    "goal": [
      "Lean Muscle",
      "General Fitness"
    ],
    "tier": "Mid-Range",
    "price_inr": 2399,
    "net_weight_g": 1000,
    "scoop_size_g": 30,
    "protein_per_scoop_g": 21.6,
    "carbs_per_scoop_g": 3.5,
    "fat_per_scoop_g": 1.7,
    "calories_per_scoop": 116,
    "leucine_g": 2.3,
    "added_sugar_g": 0,
    "digestive_enzymes": false,
    "lab_tested": true,
    "lab_partner": "Cologne List",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Stevia Glycosides",
    "amazon_url": "https://www.amazon.in/s?k=Naturaltein+Whey+Protein+Concentrate+1kg&tag=pickmyprote03-21",
    "notes": "Cologne List certified; uses natural stevia instead of sucralose or acesulfame-K."
  },
  {
    "id": "one-science-premium-whey",
    "name": "One Science Nutrition 100% Premium Whey Protein (Alphonso Mango)",
    "brand": "One Science Nutrition",
    "category": "Whey Blend (WPI + WPC)",
    "goal": [
      "Weight Gain",
      "Muscle Building"
    ],
    "tier": "Mid-Range",
    "price_inr": 2599,
    "net_weight_g": 1000,
    "scoop_size_g": 30,
    "protein_per_scoop_g": 25.0,
    "carbs_per_scoop_g": 1.7,
    "fat_per_scoop_g": 1.6,
    "calories_per_scoop": 117,
    "leucine_g": 2.7,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Batch COA",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Sucralose & Acesulfame-K",
    "amazon_url": "https://www.amazon.in/s?k=One+Science+Nutrition+Premium+Whey+Protein&tag=pickmyprote03-21",
    "notes": "83.3% protein density with grass-fed European whey isolate + concentrate blend."
  },
  {
    "id": "on-gold-standard-whey",
    "name": "Optimum Nutrition (ON) Gold Standard 100% Whey (Double Rich Chocolate)",
    "brand": "Optimum Nutrition",
    "category": "Whey Isolate Primary",
    "goal": [
      "Lean Muscle",
      "Weight Loss"
    ],
    "tier": "Premium",
    "price_inr": 3199,
    "net_weight_g": 907,
    "scoop_size_g": 30.4,
    "protein_per_scoop_g": 24.0,
    "carbs_per_scoop_g": 3.0,
    "fat_per_scoop_g": 1.0,
    "calories_per_scoop": 120,
    "leucine_g": 2.6,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Informed Choice",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Acesulfame Potassium / Cocoa",
    "amazon_url": "https://www.amazon.in/s?k=Optimum+Nutrition+Gold+Standard+Whey+2lbs&tag=pickmyprote03-21",
    "notes": "Note 907g (2 lbs) tub weight vs 1000g standard when calculating true cost per gram."
  },
  {
    "id": "avvatar-whey-protein",
    "name": "Avvatar Whey Protein (Malai Kulfi)",
    "brand": "Avvatar (Parag Milk Foods)",
    "category": "Whey Blend (WPC + WPI)",
    "goal": [
      "Weight Gain",
      "Muscle Building"
    ],
    "tier": "Mid-Range",
    "price_inr": 2549,
    "net_weight_g": 1000,
    "scoop_size_g": 35,
    "protein_per_scoop_g": 27.0,
    "carbs_per_scoop_g": 3.2,
    "fat_per_scoop_g": 1.8,
    "calories_per_scoop": 138,
    "leucine_g": 2.9,
    "added_sugar_g": 0,
    "digestive_enzymes": false,
    "lab_tested": true,
    "lab_partner": "Trustified",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Sucralose",
    "amazon_url": "https://www.amazon.in/s?k=Avvatar+Whey+Protein+1kg&tag=pickmyprote03-21",
    "notes": "100% vegetarian milk-sourced Indian whey processed within 24 hours of milking."
  },
  {
    "id": "nakpro-perform-whey",
    "name": "NAKPRO Perform Whey Protein Concentrate (Chocolate)",
    "brand": "NAKPRO",
    "category": "Whey Concentrate",
    "goal": [
      "Weight Gain",
      "General Fitness"
    ],
    "tier": "Budget",
    "price_inr": 1599,
    "net_weight_g": 1000,
    "scoop_size_g": 33,
    "protein_per_scoop_g": 24.0,
    "carbs_per_scoop_g": 4.9,
    "fat_per_scoop_g": 1.6,
    "calories_per_scoop": 130,
    "leucine_g": 2.4,
    "added_sugar_g": 0,
    "digestive_enzymes": false,
    "lab_tested": true,
    "lab_partner": "Trustified",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Sucralose",
    "amazon_url": "https://www.amazon.in/s?k=NAKPRO+Perform+Whey+Protein+1kg&tag=pickmyprote03-21",
    "notes": "One of India's lowest cost-per-gram verified flavored whey concentrates."
  },
  {
    "id": "cosmix-no-nonsense-plant",
    "name": "Cosmix No-Nonsense Plant Protein (Classic Chocolate)",
    "brand": "Cosmix",
    "category": "Plant Protein (Pea + Brown Rice)",
    "goal": [
      "Weight Loss",
      "General Fitness",
      "Dairy-Free"
    ],
    "tier": "Mid-Range",
    "price_inr": 2199,
    "net_weight_g": 1000,
    "scoop_size_g": 36,
    "protein_per_scoop_g": 24.0,
    "carbs_per_scoop_g": 5.4,
    "fat_per_scoop_g": 2.1,
    "calories_per_scoop": 136,
    "leucine_g": 2.1,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Eurofins / Trustified",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Monk Fruit & Organic Stevia",
    "amazon_url": "https://www.amazon.in/s?k=Cosmix+No+Nonsense+Plant+Protein+1kg&tag=pickmyprote03-21",
    "notes": "Gut-friendly fermented pea + brown rice isolate with ginger, fennel, and bromelain."
  },
  {
    "id": "muscleblaze-iso-zero",
    "name": "MuscleBlaze Biozyme Iso-Zero (Low Carb Chocolate)",
    "brand": "MuscleBlaze",
    "category": "100% Whey Isolate",
    "goal": [
      "Weight Loss",
      "Lean Muscle"
    ],
    "tier": "Premium",
    "price_inr": 3399,
    "net_weight_g": 1000,
    "scoop_size_g": 34,
    "protein_per_scoop_g": 27.0,
    "carbs_per_scoop_g": 1.2,
    "fat_per_scoop_g": 0.4,
    "calories_per_scoop": 116,
    "leucine_g": 2.9,
    "added_sugar_g": 0,
    "digestive_enzymes": true,
    "lab_tested": true,
    "lab_partner": "Informed Choice / Labdoor",
    "amino_spiking_risk": "Low",
    "heavy_metals_pass": true,
    "sweetener": "Sucralose",
    "amazon_url": "https://www.amazon.in/s?k=MuscleBlaze+Iso+Zero+1kg&tag=pickmyprote03-21",
    "notes": "79.4% pure isolate with near-zero lactose, carbs, and fat for strict calorie deficits."
  }
];

  async function loadAll() {
    let items = FALLBACK_DATA;
    try {
      const res = await fetch('data/proteins.json', { cache: 'no-store' });
      if (res.ok) {
        items = await res.json();
      }
    } catch (err) {
      // Fallback automatically used when opened locally without a server
    }

    return items.map((item) => {
      const metrics = window.TrustScoreEngine.computeMetrics(item);
      return Object.assign({}, item, { metrics });
    });
  }

  return { loadAll };
})();
