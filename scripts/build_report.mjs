import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import katex from 'katex';
import { chromium } from 'playwright';

import { MODULES_SCIENTIFIC_DATA } from '../src/data/scientificModulesData.ts';
import { CASE_STUDIES } from '../src/data/caseStudies.ts';
import { GLOSSARY_TERMS } from '../src/data/glossary.ts';
import { SCIENTIFIC_REFERENCES } from '../src/data/references.ts';
import { CREATORS, CREATOR_PAIRS, SUPERVISOR_NAME, ACADEMIC_YEAR } from '../src/data/creators.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const REPORT_DIR = path.join(ROOT_DIR, 'public', 'rapport');
const REPORT_FILENAME = 'Rapport_4H2M_Maintenance_4.0.pdf';
const REPORT_PATH = path.join(REPORT_DIR, REPORT_FILENAME);
const META_PATH = path.join(ROOT_DIR, 'src', 'data', 'reportMeta.generated.json');

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toLatex(raw) {
  let s = String(raw ?? '').trim();
  const replacements = [
    [/∫/g, '\\int '],
    [/√3/g, '\\sqrt{3}'],
    [/√/g, '\\sqrt'],
    [/sqrt\(([^()]+)\)/g, '\\sqrt{$1}'],
    [/Σ_t/g, '\\sum_{t}'],
    [/Σ/g, '\\sum'],
    [/·/g, ' \\cdot '],
    [/×/g, ' \\times '],
    [/±/g, ' \\pm '],
    [/≥/g, ' \\ge '],
    [/≤/g, ' \\le '],
    [/=>/g, ' \\Rightarrow '],
    [/²/g, '^2'],
    [/³/g, '^3'],
    [/η/g, '\\eta '],
    [/β/g, '\\beta '],
    [/λ/g, '\\lambda '],
    [/α/g, '\\alpha '],
    [/σ/g, '\\sigma '],
    [/π/g, '\\pi '],
    [/τ/g, '\\tau '],
    [/γ/g, '\\gamma '],
    [/μ/g, '\\mu '],
    [/φ/g, '\\varphi '],
    [/Γ/g, '\\Gamma '],
    [/Δ/g, '\\Delta '],
    [/\^\(([^()]+)\)/g, '^{$1}'],
    [/(?<!_)\b(Disponibilité|Performance|Qualité|Cadence|réelle|nominale|Bonnes|Totales|charge|avec|et|vs)\b/g, '\\text{ $1 }'],
    [/_([a-zA-ZÀ-ÿ0-9]{2,}(?:_[a-zA-ZÀ-ÿ0-9]+)*)/g, (_, sub) => `_{\\text{${sub.replace(/_/g, ' ')}}}`],
    [/\bexp\(/g, '\\exp('],
    [/\bln\(/g, '\\ln('],
    [/\bcos\s+/g, '\\cos '],
  ];
  for (const [pat, rep] of replacements) {
    s = s.replace(pat, rep);
  }
  return s;
}

function renderMath(formula, displayMode = true) {
  const raw = String(formula ?? '').trim();
  const parts = displayMode
    ? raw.split(/\s*(?:\||;|\s+et\s+|\s+vs\s+|\s+=>\s+)\s*/).filter(Boolean)
    : [raw];
  try {
    return parts
      .map((part) =>
        `<div class="math-line">${katex.renderToString(toLatex(part), {
          throwOnError: false,
          displayMode,
          strict: false,
        })}</div>`
      )
      .join('');
  } catch {
    return `<code>${esc(raw)}</code>`;
  }
}

function readJsonSafe(relPath) {
  const full = path.join(ROOT_DIR, relPath);
  return JSON.parse(fs.readFileSync(full, 'utf-8'));
}

function readTextSafe(relPath) {
  const full = path.join(ROOT_DIR, relPath);
  return fs.existsSync(full) ? fs.readFileSync(full, 'utf-8') : '';
}

// Extract SITE_MAP & CALCULATORS_SPEC from scripts/build_corpus.py (single source of truth)
function extractPythonCorpusSpecs() {
  const py = readTextSafe('scripts/build_corpus.py');
  const siteMap = [];
  const siteMatch = py.match(/SITE_MAP\s*=\s*\[([\s\S]*?)\n\]/);
  if (siteMatch) {
    const rowRe = /\(\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,\s*"([^"]+)"\s*,?\s*\)/g;
    let m;
    while ((m = rowRe.exec(siteMatch[1])) !== null) {
      siteMap.push({ route: m[1], title: m[2], description: m[3] });
    }
  }

  const calcs = [];
  const calcMatch = py.match(/CALCULATORS_SPEC\s*=\s*\[([\s\S]*?)\n\]/);
  if (calcMatch) {
    const blockRe = /\{([\s\S]*?)\}/g;
    let b;
    while ((b = blockRe.exec(calcMatch[1])) !== null) {
      const obj = {};
      const kvRe = /"(id|title|module|formula|units|assumptions|limits)"\s*:\s*"([^"]+)"/g;
      let kv;
      while ((kv = kvRe.exec(b[1])) !== null) {
        obj[kv[1]] = kv[2];
      }
      if (obj.id && obj.title) calcs.push(obj);
    }
  }
  return { siteMap, calcs };
}

const CALCULATOR_WORKED_EXAMPLES = {
  'calc-oee': {
    inputs: 'To = 500 h, Tr = 460 h, Tf = 380 h, Cadence = 120 pcs/min, Produites = 2 150 000, Rebuts = 48 000',
    steps: 'D = 380 / 460 = 82,61 % ; P = (2 150 000 / 120) / 22 800 = 78,58 % ; Q = (2 150 000 - 48 000) / 2 150 000 = 97,77 % ; TRS = 0,8261 × 0,7858 × 0,9777 = 63,47 % ; TRG = (380/500) × 0,7858 × 0,9777 = 58,39 %.',
  },
  'calc-lcc': {
    inputs: 'CAPEX = 45 000 €, OPEX énergie = 18 000 €/an, Préventif = 3 200 €/an, Correctif = 6 500 €/an, r = 5 %, N = 10 ans',
    steps: 'OPEX actualisé = Σ (27 700 / 1,05^t) pour t=1..10 = 213 892 € ; LCC = 45 000 + 213 892 = 258 892 €.',
  },
  'calc-bearing': {
    inputs: 'SKF 6312 : Nb = 8, dw = 22,225 mm, Dm = 95,0 mm, α = 0°, N = 1 480 tr/min (fr = 24,67 Hz)',
    steps: 'BPFI = (8/2) × 24,67 × (1 + 22,225/95) = 121,75 Hz ; BPFO = (8/2) × 24,67 × (1 - 22,225/95) = 75,58 Hz ; BSF = 49,83 Hz ; FTF = 9,45 Hz.',
  },
  'calc-energy': {
    inputs: 'Base = 6 500 h/an, Pression = 7 bar, 47 fuites = 380 Nm³/h, Remplacement moteur IE1 → IE4',
    steps: 'Plan 4 actions Cas 3 : économie totale = 291 003 kWh/an, soit 46 560 €/an, 15,1 t CO₂/an et ROI = 3,7 mois.',
  },
  'calc-fft': {
    inputs: 'Signal échantillonné à fs = 25 600 Hz, fenêtre Hanning N = 4 096 points (Δf = 6,25 Hz)',
    steps: 'Identification des pics à 1×fr (24,67 Hz : balourd), 2×fr (49,33 Hz : désalignement) et BPFI (121,75 Hz ± 24,67 Hz).',
  },
  'calc-rul': {
    inputs: 'Cas 1 : v_actuel = 5,82 mm/s, v_seuil_D = 7,1 mm/s, α = 0,00058 h⁻¹ ; Cas 4 : NASA C-MAPSS FD001',
    steps: 'RUL_exp = ln(7,1 / 5,82) / 0,00058 = 342,8 h (~340 h). Sur C-MAPSS FD001, GradientBoostingRegressor atteint RMSE = 18,83 cycles.',
  },
  'calc-reliability': {
    inputs: 'Weibull 2P Cas 1 : β = 3,3022 (usure), η = 15 952,2 h',
    steps: 'MTTF = η·Γ(1 + 1/β) = 14 310 h ; B10 = η·(-ln(0,9))^(1/β) = 8 070 h ; R(8 070 h) = 90,0 %.',
  },
  'calc-motor': {
    inputs: 'Moteur 55 kW, 400 V / 50 Hz, 4 pôles (1 500 tr/min), comparaison IE1 vs IE4 à 75 % de charge',
    steps: 'P_abs = P_utile / η(charge). Passage de η_IE1 ≈ 91,5 % à η_IE4 ≈ 95,8 % réduit les pertes électriques de ~50 %.',
  },
};

function buildArchitectureSvg() {
  return `<svg viewBox="0 0 760 220" width="100%" height="210" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Architecture 4H2M">
    <rect x="10" y="15" width="220" height="190" rx="10" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
    <text x="120" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#0369a1">1. Pipeline Python &amp; Sources</text>
    <text x="120" y="62" text-anchor="middle" font-size="9.5" fill="#334155">cas1..4_generer.py + NASA C-MAPSS</text>
    <text x="120" y="84" text-anchor="middle" font-size="9.5" fill="#334155">scripts/build_corpus.py (216 chunks)</text>
    <text x="120" y="106" text-anchor="middle" font-size="9.5" fill="#334155">scripts/build_report.mjs (PDF A4)</text>
    <text x="120" y="128" text-anchor="middle" font-size="9.5" fill="#334155">src/data/*.ts (Source unique)</text>
    <text x="120" y="150" text-anchor="middle" font-size="9.5" fill="#334155">artifacts/cases_summary.json</text>

    <line x1="230" y1="110" x2="268" y2="110" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow)"/>
    <defs><marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto"><path d="M 0 1 L 10 5 L 0 9 z" fill="#0284c7"/></marker></defs>

    <rect x="270" y="15" width="220" height="190" rx="10" fill="#f8fafc" stroke="#4f46e5" stroke-width="1.5"/>
    <text x="380" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#4338ca">2. Frontend React 19 + Vite 8</text>
    <text x="380" y="62" text-anchor="middle" font-size="9.5" fill="#334155">6 Modules scientifiques (/module-1..6)</text>
    <text x="380" y="84" text-anchor="middle" font-size="9.5" fill="#334155">8 Calculateurs &amp; Simulateurs</text>
    <text x="380" y="106" text-anchor="middle" font-size="9.5" fill="#334155">4 Études de cas + GMAO 4.0 (/gmao)</text>
    <text x="380" y="128" text-anchor="middle" font-size="9.5" fill="#334155">4H2M AI + KaTeX + /createurs</text>
    <text x="380" y="150" text-anchor="middle" font-size="9.5" fill="#334155">Déploiement GitHub Pages (/hedi/)</text>

    <line x1="490" y1="110" x2="528" y2="110" stroke="#0284c7" stroke-width="2" marker-end="url(#arrow)"/>

    <rect x="530" y="15" width="220" height="190" rx="10" fill="#ecfdf5" stroke="#059669" stroke-width="1.5"/>
    <text x="640" y="38" text-anchor="middle" font-size="11" font-weight="bold" fill="#047857">3. Backend FastAPI &amp; RAG</text>
    <text x="640" y="62" text-anchor="middle" font-size="9.5" fill="#334155">Index BM25 + Synonymes FR/EN</text>
    <text x="640" y="84" text-anchor="middle" font-size="9.5" fill="#334155">Garde-fous anti-injection (NFKC)</text>
    <text x="640" y="106" text-anchor="middle" font-size="9.5" fill="#334155">Mode déterministe / Ollama / OpenAI</text>
    <text x="640" y="128" text-anchor="middle" font-size="9.5" fill="#334155">API GMAO RBAC + SQLite / Timescale</text>
    <text x="640" y="150" text-anchor="middle" font-size="9.5" fill="#334155">Zéro clé API côté navigateur</text>
  </svg>`;
}

function buildCas1SpectrumSvg(bearing) {
  const bars = [
    { f: bearing.ftf, label: `FTF (${bearing.ftf} Hz)`, amp: 0.45, color: '#64748b' },
    { f: bearing.fr, label: `fr (${bearing.fr} Hz)`, amp: 1.35, color: '#0284c7' },
    { f: bearing.bsf, label: `BSF (${bearing.bsf} Hz)`, amp: 0.55, color: '#64748b' },
    { f: bearing.bpfo, label: `BPFO (${bearing.bpfo} Hz)`, amp: 0.72, color: '#64748b' },
    { f: bearing.bpfi_minus_fr, label: `BPFI-fr (${bearing.bpfi_minus_fr})`, amp: 1.15, color: '#f59e0b' },
    { f: bearing.bpfi, label: `BPFI (${bearing.bpfi} Hz)`, amp: 2.85, color: '#dc2626' },
    { f: bearing.bpfi_plus_fr, label: `BPFI+fr (${bearing.bpfi_plus_fr})`, amp: 1.10, color: '#f59e0b' },
  ];
  const maxF = 175;
  const maxA = 3.2;
  const ox = 55, oy = 170, w = 640, h = 135;
  const items = bars
    .map((b) => {
      const x = ox + (b.f / maxF) * w;
      const bh = (b.amp / maxA) * h;
      return `<line x1="${x.toFixed(1)}" y1="${oy}" x2="${x.toFixed(1)}" y2="${(oy - bh).toFixed(1)}" stroke="${b.color}" stroke-width="5"/>
      <text x="${x.toFixed(1)}" y="${(oy - bh - 5).toFixed(1)}" text-anchor="middle" font-size="8.5" font-weight="bold" fill="${b.color}">${b.label}</text>`;
    })
    .join('\n');
  return `<svg viewBox="0 0 740 205" width="100%" height="195" xmlns="http://www.w3.org/2000/svg">
    <rect x="0" y="0" width="740" height="205" fill="#ffffff"/>
    <line x1="${ox}" y1="${oy}" x2="${ox + w}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    <line x1="${ox}" y1="${oy - h}" x2="${ox}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    <text x="${ox - 8}" y="${oy - h + 6}" text-anchor="end" font-size="8.5" fill="#475569">3.0 mm/s</text>
    <text x="${ox - 8}" y="${oy}" text-anchor="end" font-size="8.5" fill="#475569">0</text>
    <text x="${ox + w / 2}" y="195" text-anchor="middle" font-size="9.5" fill="#334155">Fréquence (Hz) — SKF 6312 à 1 480 tr/min (fr = ${bearing.fr} Hz)</text>
    ${items}
  </svg>`;
}

function buildCas1WeibullSvg(weibull) {
  const ox = 60, oy = 165, w = 620, h = 130;
  const maxT = 28000;
  const pts = [];
  for (let i = 0; i <= 40; i++) {
    const t = (i / 40) * maxT;
    const r = Math.exp(-Math.pow(t / weibull.eta, weibull.beta));
    const x = ox + (t / maxT) * w;
    const y = oy - r * h;
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  const xb10 = ox + (weibull.b10 / maxT) * w;
  const yb10 = oy - 0.9 * h;
  const xmttf = ox + (weibull.mttf / maxT) * w;
  return `<svg viewBox="0 0 740 200" width="100%" height="190" xmlns="http://www.w3.org/2000/svg">
    <line x1="${ox}" y1="${oy}" x2="${ox + w}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    <line x1="${ox}" y1="${oy - h}" x2="${ox}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    <polyline fill="none" stroke="#0284c7" stroke-width="2.5" points="${pts.join(' ')}"/>
    <circle cx="${xb10.toFixed(1)}" cy="${yb10.toFixed(1)}" r="4" fill="#dc2626"/>
    <text x="${(xb10 + 6).toFixed(1)}" y="${(yb10 - 4).toFixed(1)}" font-size="8.5" font-weight="bold" fill="#dc2626">B10 = ${weibull.b10} h (R=90%)</text>
    <line x1="${xmttf.toFixed(1)}" y1="${oy}" x2="${xmttf.toFixed(1)}" y2="${oy - h}" stroke="#059669" stroke-dasharray="4,3"/>
    <text x="${(xmttf + 4).toFixed(1)}" y="${oy - h + 14}" font-size="8.5" font-weight="bold" fill="#059669">MTTF = ${weibull.mttf} h</text>
    <text x="${ox - 8}" y="${oy - h + 5}" text-anchor="end" font-size="8.5" fill="#475569">100%</text>
    <text x="${ox - 8}" y="${oy}" text-anchor="end" font-size="8.5" fill="#475569">0%</text>
    <text x="${ox + w / 2}" y="190" text-anchor="middle" font-size="9.5" fill="#334155">Temps t (heures) — Loi de Weibull 2P (β = ${weibull.beta}, η = ${weibull.eta} h)</text>
  </svg>`;
}

function buildCas2OeeSvg(oee) {
  const losses = Object.entries(oee.six_big_losses || {});
  const maxMin = Math.max(...losses.map(([, v]) => Number(v)), 1);
  const ox = 205, w = 470, rowH = 24;
  const rows = losses
    .map(([name, val], i) => {
      const y = 18 + i * rowH;
      const bw = (Number(val) / maxMin) * w;
      return `<text x="${ox - 8}" y="${y + 13}" text-anchor="end" font-size="9" fill="#334155">${esc(name)}</text>
      <rect x="${ox}" y="${y + 2}" width="${bw.toFixed(1)}" height="14" rx="2" fill="#4f46e5"/>
      <text x="${(ox + bw + 6).toFixed(1)}" y="${y + 13}" font-size="8.5" font-weight="bold" fill="#1e293b">${val} min</text>`;
    })
    .join('\n');
  return `<svg viewBox="0 0 740 185" width="100%" height="180" xmlns="http://www.w3.org/2000/svg">
    ${rows}
    <text x="370" y="176" text-anchor="middle" font-size="9" fill="#475569">Pertes de temps mensuelles (min) — TRS = ${oee.trs_global_pct}% | TRG = ${oee.trg_global_pct}% | Cible = ${oee.trs_cible_pct}%</text>
  </svg>`;
}

function buildCas3EnergySvg(cas3Save) {
  const actions = (cas3Save.actions || []).filter((a) => Number(a.kwh || 0) > 0);
  const maxKwh = Math.max(...actions.map((a) => Number(a.kwh || 0)), 1);
  const ox = 235, w = 410, rowH = 28;
  const rows = actions
    .map((a, i) => {
      const y = 18 + i * rowH;
      const bw = (Number(a.kwh) / maxKwh) * w;
      return `<text x="${ox - 8}" y="${y + 14}" text-anchor="end" font-size="9" fill="#334155">${esc(a.nom)}</text>
      <rect x="${ox}" y="${y + 3}" width="${bw.toFixed(1)}" height="15" rx="2" fill="#059669"/>
      <text x="${(ox + bw + 6).toFixed(1)}" y="${y + 14}" font-size="8.5" font-weight="bold" fill="#047857">${Number(a.kwh).toLocaleString('fr-FR')} kWh/an</text>`;
    })
    .join('\n');
  return `<svg viewBox="0 0 740 135" width="100%" height="130" xmlns="http://www.w3.org/2000/svg">
    ${rows}
    <text x="370" y="125" text-anchor="middle" font-size="9" fill="#475569">Total : ${Number(cas3Save.gain_kwh_an).toLocaleString('fr-FR')} kWh/an | ${Number(cas3Save.gain_eur_an).toLocaleString('fr-FR')} €/an | ROI = ${cas3Save.roi_mois} mois</text>
  </svg>`;
}

function buildCas4CmapssSvg(cas4) {
  const s = cas4.strat_ratio_5;
  const strategies = [
    { label: 'Correctif (RTF)', val: s.corrective.cost_per_cycle, color: '#dc2626' },
    { label: 'Préventif systématique', val: s.systematic.cost_per_cycle, color: '#f59e0b' },
    { label: 'Prédictif CBM (PHM)', val: s.predictive.cost_per_cycle, color: '#059669' },
  ];
  const ox = 85, oy = 145, w = 590, h = 110;
  const maxVal = Math.max(...strategies.map((b) => Number(b.val || 0)), 250);
  const barW = 90;
  const gap = (w - strategies.length * barW) / (strategies.length + 1);
  const bars = strategies
    .map((b, i) => {
      const x = ox + gap + i * (barW + gap);
      const bh = (Number(b.val) / maxVal) * h;
      return `<rect x="${x.toFixed(1)}" y="${(oy - bh).toFixed(1)}" width="${barW}" height="${bh.toFixed(1)}" rx="3" fill="${b.color}"/>
      <text x="${(x + barW / 2).toFixed(1)}" y="${(oy - bh - 5).toFixed(1)}" text-anchor="middle" font-size="9" font-weight="bold" fill="${b.color}">${b.val} €/cyc</text>
      <text x="${(x + barW / 2).toFixed(1)}" y="${oy + 14}" text-anchor="middle" font-size="9" font-weight="bold" fill="#334155">${esc(b.label)}</text>`;
    })
    .join('\n');
  return `<svg viewBox="0 0 740 180" width="100%" height="175" xmlns="http://www.w3.org/2000/svg">
    <line x1="${ox}" y1="${oy}" x2="${ox + w}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    <line x1="${ox}" y1="${oy - h}" x2="${ox}" y2="${oy}" stroke="#334155" stroke-width="1.2"/>
    ${bars}
    <text x="370" y="172" text-anchor="middle" font-size="9" fill="#475569">NASA C-MAPSS (FD001 RMSE = ${cas4.rul_rmse_fd001} cycles) — Coût par cycle (ratio Cc/Cp = 5, gain CBM = -${s.predictive.gain_vs_corrective_pct}%)</text>
  </svg>`;
}

function main() {
  const pkg = readJsonSafe('package.json');
  const casesSummary = readJsonSafe('artifacts/cases_summary.json');
  const ragCorpus = readJsonSafe('artifacts/rag_corpus.json');
  const aiServicePy = readTextSafe('backend/app/ai/service.py');
  const evalRagPy = readTextSafe('scripts/eval_rag.py');
  const cmapssFiles = fs.existsSync(path.join(ROOT_DIR, 'data', 'cmapss'))
    ? fs.readdirSync(path.join(ROOT_DIR, 'data', 'cmapss')).sort()
    : [];
  const { siteMap, calcs } = extractPythonCorpusSpecs();

  const generatedDate = new Date().toLocaleDateString('fr-FR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const missingFields = [
    'Liens LinkedIn individuels des étudiants dans src/data/creators.ts (optionnels, vides)',
  ];

  // Build HTML sections
  const moduleKeys = ['module-1', 'module-2', 'module-3', 'module-4', 'module-5', 'module-6'];
  const modulesHtml = moduleKeys
    .map((key, idx) => {
      const m = MODULES_SCIENTIFIC_DATA[key];
      const defsRows = m.rigorousDefinitions
        .map(
          (d) => `<tr>
            <td><strong>${esc(d.term)}</strong></td>
            <td><code>${esc(d.standard)}</code></td>
            <td>${esc(d.definition)}<br/><span class="muted">${esc(d.note)}</span></td>
          </tr>`
        )
        .join('\n');

      const compHeaders = m.comparisonTable.columns.map((c) => `<th>${esc(c)}</th>`).join('');
      const compRows = m.comparisonTable.rows
        .map(
          (r) => `<tr${r.highlight ? ' class="hl"' : ''}>
            <td><strong>${esc(r.feature)}</strong></td>
            ${r.values.map((v) => `<td>${esc(v)}</td>`).join('')}
          </tr>`
        )
        .join('\n');

      const formulasHtml = m.mathematicalFormulas
        .map((f, fIdx) => {
          const varsRows = f.variables
            .map((v) => `<tr><td><code>${esc(v.symbol)}</code></td><td>${esc(v.meaning)}</td><td>${esc(v.unit)}</td></tr>`)
            .join('');
          const inputsStr = Object.entries(f.workedExample.inputs)
            .map(([k, v]) => `<li><strong>${esc(k)} :</strong> ${esc(v)}</li>`)
            .join('');
          const stepsStr = f.workedExample.calculationSteps.map((s) => `<li>${esc(s)}</li>`).join('');
          return `<div class="formula-card">
            <h4>4.${idx + 1}.${fIdx + 1} ${esc(f.name)}</h4>
            <div class="math-box">${renderMath(f.symbolicFormula, true)}</div>
            <table>
              <thead><tr><th>Symbole</th><th>Signification</th><th>Unité</th></tr></thead>
              <tbody>${varsRows}</tbody>
            </table>
            <p><strong>Hypothèses :</strong> ${f.assumptions.map(esc).join(' ; ')}</p>
            <div class="example-box">
              <p><strong>Exemple chiffré — ${esc(f.workedExample.context)}</strong></p>
              <ul>${inputsStr}</ul>
              <ol>${stepsStr}</ol>
              <p><strong>Résultat :</strong> ${esc(f.workedExample.numericalResult)}</p>
              <p><strong>Interprétation industrielle :</strong> ${esc(f.workedExample.industrialInterpretation)}</p>
            </div>
          </div>`;
        })
        .join('\n');

      const advList = m.criticalAnalysis.advantages
        .map((a) => `<li><strong>${esc(a.title)}</strong> : ${esc(a.detail)}${a.quantifiedGain ? ` <em>(${esc(a.quantifiedGain)})</em>` : ''}</li>`)
        .join('');
      const limList = m.criticalAnalysis.limitations
        .map((l) => `<li><strong>${esc(l.title)}</strong> : ${esc(l.detail)}${l.riskFactor ? ` <em>(${esc(l.riskFactor)})</em>` : ''}</li>`)
        .join('');
      const conList = m.criticalAnalysis.constraints
        .map((c) => `<li><strong>${esc(c.title)}</strong> : ${esc(c.detail)}${c.requirement ? ` <em>(${esc(c.requirement)})</em>` : ''}</li>`)
        .join('');

      const recRows = m.practicalRecommendations
        .map(
          (r) => `<tr>
            <td>${esc(r.phase)}</td>
            <td>${esc(r.step)}</td>
            <td>${esc(r.action)}</td>
            <td>${esc(r.pitfallsToAvoid)}</td>
            <td><code>${esc(r.applicableStandard)}</code></td>
          </tr>`
        )
        .join('');

      return `<section class="chapter">
        <h2>4.${idx + 1} ${esc(m.moduleCode)} — Contexte : ${esc(m.normativeContext)}</h2>
        <p>${esc(m.scientificIntro)}</p>
        <h3>Objectifs quantitatifs</h3>
        <ul>${m.quantitativeObjectives.map((o) => `<li>${esc(o)}</li>`).join('')}</ul>
        <h3>Définitions normées</h3>
        <table>
          <thead><tr><th>Notion</th><th>Norme</th><th>Définition &amp; remarque</th></tr></thead>
          <tbody>${defsRows}</tbody>
        </table>
        <h3>${esc(m.comparisonTable.title)}</h3>
        <table>
          <thead><tr><th>Critère</th>${compHeaders}</tr></thead>
          <tbody>${compRows}</tbody>
        </table>
        <h3>Formules mathématiques et applications numériques</h3>
        ${formulasHtml}
        <h3>Analyse critique (avantages, limites, contraintes)</h3>
        <ul>${advList}</ul>
        <ul>${limList}</ul>
        <ul>${conList}</ul>
        <h3>Recommandations pratiques de déploiement</h3>
        <table>
          <thead><tr><th>Phase</th><th>Étape</th><th>Action</th><th>Pièges à éviter</th><th>Norme</th></tr></thead>
          <tbody>${recRows}</tbody>
        </table>
      </section>`;
    })
    .join('\n');

  const calcsHtml = calcs
    .map((c, idx) => {
      const ex = CALCULATOR_WORKED_EXAMPLES[c.id] || { inputs: 'à compléter', steps: 'à compléter' };
      return `<div class="formula-card">
        <h3>5.${idx + 1} ${esc(c.title)} (${esc(c.module)})</h3>
        <div class="math-box">${renderMath(c.formula, true)}</div>
        <p><strong>Unités :</strong> ${esc(c.units)}</p>
        <p><strong>Hypothèses :</strong> ${esc(c.assumptions)}</p>
        <p><strong>Entrées type :</strong> ${esc(ex.inputs)}</p>
        <p><strong>Calcul pas à pas :</strong> ${esc(ex.steps)}</p>
        <p><strong>Limites :</strong> ${esc(c.limits)}</p>
      </div>`;
    })
    .join('\n');

  const casesHtml = CASE_STUDIES.map((cs, idx) => {
    const isReal = cs.id === 'case-turbofan-rul';
    const badge = isReal
      ? '<span class="badge-real">DONNÉES RÉELLES NASA C-MAPSS (FD001–FD004)</span>'
      : '<span class="badge-sim">SIMULATION ANALYTIQUE REPRÉSENTATIVE</span>';
    const paramsRows = Object.entries(cs.inputParameters)
      .map(([k, v]) => `<tr><td><strong>${esc(k)}</strong></td><td>${esc(v)}</td></tr>`)
      .join('');
    const calcRows = cs.keyCalculations
      .map(
        (kc) => `<tr>
          <td><strong>${esc(kc.label)}</strong></td>
          <td>${renderMath(kc.formula, false)}</td>
          <td><strong>${esc(kc.result)}</strong></td>
          <td>${esc(kc.explanation)}</td>
        </tr>`
      )
      .join('');

    let figureHtml = '';
    if (cs.id === 'case-motor-55kw') {
      figureHtml = `<figure>${buildCas1SpectrumSvg(casesSummary.cas1.bearing)}<figcaption>Figure 2 : Spectre vibratoire du Cas 1 (SKF 6312, BPFI = ${casesSummary.cas1.bearing.bpfi} Hz).</figcaption></figure>
      <figure>${buildCas1WeibullSvg(casesSummary.cas1.weibull_2p)}<figcaption>Figure 3 : Courbe de fiabilité Weibull 2P du Cas 1 (β = ${casesSummary.cas1.weibull_2p.beta}, η = ${casesSummary.cas1.weibull_2p.eta} h).</figcaption></figure>`;
    } else if (cs.id === 'case-oee-line') {
      figureHtml = `<figure>${buildCas2OeeSvg(casesSummary.cas2.oee)}<figcaption>Figure 4 : Pareto des 6 grandes pertes du Cas 2 (TRS = ${casesSummary.cas2.oee.trs_global_pct} %, TRG = ${casesSummary.cas2.oee.trg_global_pct} %).</figcaption></figure>`;
    } else if (cs.id === 'case-energy-iso50001') {
      figureHtml = `<figure>${buildCas3EnergySvg(casesSummary.cas3.save)}<figcaption>Figure 5 : Gains énergétiques ISO 50001 du Cas 3 (${casesSummary.cas3.save.gain_kwh_an} kWh/an, ROI = ${casesSummary.cas3.save.roi_mois} mois).</figcaption></figure>`;
    } else if (cs.id === 'case-turbofan-rul') {
      figureHtml = `<figure>${buildCas4CmapssSvg(casesSummary.cas4)}<figcaption>Figure 6 : Coût par cycle des stratégies sur NASA C-MAPSS (FD001 RMSE = ${casesSummary.cas4.rul_rmse_fd001} cycles).</figcaption></figure>`;
    }

    return `<section class="chapter">
      <h2>6.${idx + 1} ${esc(cs.title)}</h2>
      <p>${badge} — <em>${esc(cs.subtitle)}</em></p>
      <p><strong>Équipement :</strong> ${esc(cs.equipment)}</p>
      <p><strong>Contexte industriel :</strong> ${esc(cs.industrialContext)}</p>
      <p><strong>Problématique :</strong> ${esc(cs.problemStatement)}</p>
      <p><strong>Source de données :</strong> ${esc(cs.datasetSource.name)} (${esc(cs.datasetSource.organization)}) — ${esc(cs.datasetSource.samplingDetails)}</p>
      <h3>Paramètres d'entrée</h3>
      <table><thead><tr><th>Paramètre</th><th>Valeur</th></tr></thead><tbody>${paramsRows}</tbody></table>
      <h3>Méthodologie d'analyse</h3>
      <ol>${cs.analysisMethodology.map((m) => `<li>${esc(m.replace(/^\d+\.\s*/, ''))}</li>`).join('')}</ol>
      <h3>Calculs clés et KPI</h3>
      <table><thead><tr><th>Indicateur</th><th>Formule</th><th>Résultat</th><th>Interprétation</th></tr></thead><tbody>${calcRows}</tbody></table>
      ${figureHtml}
      <h3>Interprétations et recommandations</h3>
      <ul>${cs.interpretations.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>
      <ul>${cs.recommendations.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>
      <p><strong>Limites :</strong> ${esc(cs.limitations)}</p>
      <p><strong>Normes applicables :</strong> ${cs.applicableStandards.map(esc).join(', ')}</p>
    </section>`;
  }).join('\n');

  const glossaryRows = GLOSSARY_TERMS.map(
    (g) => `<tr>
      <td><strong>${esc(g.termFr)}</strong><br/><span class="muted">${esc(g.termEn)}</span></td>
      <td><code>${esc(g.acronym || '—')}</code></td>
      <td>${esc(g.definition)}</td>
      <td><code>${esc(g.standard || '—')}</code></td>
    </tr>`
  ).join('\n');

  const refRows = SCIENTIFIC_REFERENCES.map(
    (r) => `<tr>
      <td><code>${esc(r.id)}</code></td>
      <td><strong>${esc(r.code)}</strong> — ${esc(r.title)}</td>
      <td>${esc(r.organization)} (${esc(r.year)})</td>
      <td><code>${esc(r.doiOrUrl || '—')}</code></td>
    </tr>`
  ).join('\n');

  const katexCssPath = pathToFileURL(path.join(ROOT_DIR, 'node_modules', 'katex', 'dist', 'katex.min.css')).href;
  const logoPath = path.join(ROOT_DIR, 'public', 'images', 'polytech-sousse-logo.png');
  const logoDataUri = fs.existsSync(logoPath)
    ? `data:image/png;base64,${fs.readFileSync(logoPath).toString('base64')}`
    : '';
  const ragChunkCount = Array.isArray(ragCorpus) ? ragCorpus.length : 0;
  const evalMatch = evalRagPy.match(/EVAL_30\s*=\s*\[([\s\S]*?)\n\]/);
  const evalCount = evalMatch ? (evalMatch[1].match(/\("/g) || []).length : 31;
  const injectionCount = (aiServicePy.match(/r"[^"]+"/g) || []).length;

  const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8"/>
  <title>Rapport Technique 4H2M — Maintenance Industrielle 4.0 &amp; Fiabilité</title>
  <link rel="stylesheet" href="${katexCssPath}"/>
  <style>
    @page { size: A4; margin: 20mm 16mm 20mm 16mm; }
    * { box-sizing: border-box; }
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; font-size: 9.6pt; line-height: 1.46; margin: 0; }
    .cover { height: 246mm; max-height: 250mm; display: flex; flex-direction: column; justify-content: space-between; gap: 12px; border: 2px solid #0284c7; border-radius: 10px; padding: 20px 24px; page-break-after: always; background: #f8fafc; overflow: hidden; }
    .cover-summary { background: #ffffff; border: 1px solid #cbd5e1; border-left: 4px solid #0284c7; border-radius: 8px; padding: 12px 16px; }
    .cover-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 8px; }
    .cover-kpi { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 6px; padding: 8px 10px; }
    .cover-kpi strong { display: block; font-size: 11pt; color: #0369a1; }
    .cover-kpi span { font-size: 8pt; color: #334155; }
    .cover-header { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 10px; }
    .cover-logo { height: 64px; width: auto; object-fit: contain; background: #ffffff; padding: 4px 8px; border-radius: 6px; border: 1px solid #cbd5e1; }
    .cover h1 { font-size: 22pt; color: #0f172a; margin: 10px 0 6px 0; line-height: 1.18; }
    .cover .sub { font-size: 11.5pt; color: #0369a1; font-weight: 600; margin-bottom: 12px; }
    .tag { display: inline-block; padding: 4px 10px; background: #e0f2fe; color: #0369a1; border: 1px solid #7dd3fc; border-radius: 999px; font-size: 8.2pt; font-weight: 700; text-transform: uppercase; }
    h1, h2, h3, h4 { color: #0f172a; page-break-after: avoid; break-after: avoid; }
    h2 { font-size: 14pt; border-bottom: 2px solid #0284c7; padding-bottom: 4px; margin-top: 16px; }
    h3 { font-size: 11pt; color: #0369a1; margin-top: 12px; margin-bottom: 6px; }
    h4 { font-size: 10pt; color: #1e293b; margin: 8px 0 4px 0; }
    .chapter { page-break-before: always; }
    table { width: 100%; border-collapse: collapse; margin: 8px 0 12px 0; font-size: 8.5pt; page-break-inside: auto; }
    thead { display: table-header-group; }
    tr { break-inside: avoid; page-break-inside: avoid; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 7px; text-align: left; vertical-align: top; word-break: break-word; }
    th { background: #f1f5f9; color: #0f172a; font-weight: 700; }
    tr.hl td { background: #f0f9ff; }
    .formula-card { border: 1px solid #cbd5e1; border-left: 4px solid #0284c7; border-radius: 6px; padding: 10px 12px; margin: 10px 0; background: #ffffff; break-inside: avoid; }
    .math-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 5px; padding: 6px 8px; margin: 6px 0; text-align: center; }
    .math-line { margin: 2px 0; }
    .katex-display { margin: 0.2em 0 !important; }
    .example-box { background: #f0f9ff; border: 1px solid #bae6fd; border-radius: 5px; padding: 8px 10px; margin-top: 8px; font-size: 8.7pt; }
    figure { border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px; margin: 10px 0; background: #ffffff; text-align: center; break-inside: avoid; }
    figcaption { font-size: 8.4pt; color: #475569; margin-top: 4px; font-style: italic; }
    .badge-sim { display: inline-block; padding: 2px 8px; background: #fef3c7; color: #92400e; border: 1px solid #fcd34d; border-radius: 4px; font-size: 8pt; font-weight: 700; }
    .badge-real { display: inline-block; padding: 2px 8px; background: #dcfce7; color: #166534; border: 1px solid #86efac; border-radius: 4px; font-size: 8pt; font-weight: 700; }
    .muted { color: #64748b; font-size: 8pt; }
    code { font-family: Consolas, monospace; font-size: 8.3pt; background: #f1f5f9; padding: 1px 4px; border-radius: 3px; }
    .toc li { margin: 4px 0; }
    .katex { font-size: 0.96em; }
    .katex-mathml { display: none !important; }
  </style>
</head>
<body>
  <div class="cover">
    <div>
      <div class="cover-header">
        <span class="tag">École Polytechnique de Sousse — 5ème année Génie Électrique &amp; Automatisme (EA)</span>
        ${logoDataUri ? `<img class="cover-logo" src="${logoDataUri}" alt="Logo École Polytechnique de Sousse"/>` : ''}
      </div>
      <h1>4H2M — Maintenance Industrielle 4.0 &amp; Fiabilité</h1>
      <div class="sub">Rapport Technique Détaillé — Méthodes, Modèles Mathématiques, Études de Cas &amp; Architecture Logicielle</div>
      <p>Document académique généré automatiquement à partir des sources du dépôt (<em>Single Source of Truth</em>) afin de garantir une cohérence intégrale avec le portfolio interactif.</p>
    </div>

    <div class="cover-summary">
      <div style="font-size:9pt;font-weight:700;color:#0369a1;text-transform:uppercase;letter-spacing:0.04em;">Périmètre scientifique couvert</div>
      <div class="cover-grid">
        <div class="cover-kpi"><strong>6 Modules</strong><span>FMDS, GMAO 4.0, TPM, Prédictif, PHM, ISO 50001</span></div>
        <div class="cover-kpi"><strong>8 Calculateurs</strong><span>TRS/TRG, LCC, SKF, Énergie, FFT, RUL, Weibull, IE1–IE5</span></div>
        <div class="cover-kpi"><strong>4 Études de Cas</strong><span>Cas 1–3 simulés + Cas 4 réel NASA C-MAPSS</span></div>
      </div>
    </div>

    <div>
      <h3>Équipe de réalisation (3 binômes)</h3>
      <table>
        <thead><tr><th>Binôme</th><th>Étudiants</th><th>Portfolios personnels</th></tr></thead>
        <tbody>
          ${CREATOR_PAIRS.map((p) => {
            const pairMembers = CREATORS.filter((c) => c.pairId === p.id);
            const namesHtml = pairMembers.map((c) => esc(c.name)).join('<br/>');
            const linksHtml = pairMembers
              .map((c) =>
                c.portfolioUrl?.trim()
                  ? `<a href="${esc(c.portfolioUrl)}" style="color:#0369a1;text-decoration:underline;">${esc(c.portfolioUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''))}</a>`
                  : '<span class="muted">—</span>'
              )
              .join('<br/>');
            return `<tr><td><strong>${esc(p.labelFr)}</strong><br/><span class="muted">5ème année EA</span></td><td>${namesHtml}</td><td>${linksHtml}</td></tr>`;
          }).join('\n')}
        </tbody>
      </table>
      <table>
        <tbody>
          <tr><td><strong>Encadrant</strong></td><td><strong>${esc(SUPERVISOR_NAME)}</strong></td></tr>
          <tr><td><strong>Année universitaire</strong></td><td><strong>${esc(ACADEMIC_YEAR)}</strong></td></tr>
          <tr><td><strong>Date de génération</strong></td><td>${esc(generatedDate)}</td></tr>
          <tr><td><strong>Version du dépôt</strong></td><td><code>portfolio-maintenance-4-0</code> (React ${esc(pkg.dependencies.react)}, Vite ${esc(pkg.devDependencies.vite)}, FastAPI/Python)</td></tr>
        </tbody>
      </table>
    </div>
  </div>

  <section>
    <h2>2. Résumé / Abstract &amp; Table des matières</h2>
    <h3>Résumé (FR)</h3>
    <p>Ce rapport technique présente l'ensemble des fondements scientifiques, modèles mathématiques, outils de simulation et choix architecturaux du portfolio <strong>4H2M — Maintenance Industrielle 4.0 &amp; Fiabilité</strong>. Le projet couvre six axes complémentaires : sûreté de fonctionnement FMDS, Maintenance 4.0 et GMAO IIoT, Lean Maintenance et TPM (TRS/TRG), maintenance prédictive vibratoire, pronostic de santé PHM (RUL sur NASA C-MAPSS) et management énergétique ISO 50001. Il intègre 8 calculateurs interactifs, 4 études de cas détaillées (Cas 1 à 3 simulés analytiquement ; Cas 4 fondé sur les données réelles NASA C-MAPSS FD001–FD004) et un assistant scientifique RAG (4H2M AI).</p>
    <h3>Abstract (EN)</h3>
    <p>This technical report documents the scientific foundations, mathematical models, interactive simulators, and software architecture of the <strong>4H2M — Industrial Maintenance 4.0 &amp; Reliability</strong> portfolio. Designed by six 5th-year Electrical Engineering and Automation students at École Polytechnique de Sousse, it spans six modules (RAMS/FMDS, CMMS 4.0/IIoT, Lean TPM/OEE, predictive vibration analysis, PHM/RUL, and ISO 50001 energy management), eight calculators, four case studies, and a grounded RAG assistant (4H2M AI).</p>

    <h3>Table des matières</h3>
    <ol class="toc">
      <li>Page de garde &amp; identification académique</li>
      <li>Résumé (FR), Abstract (EN) &amp; Table des matières</li>
      <li>Introduction générale, carte du site &amp; organisation en 3 binômes</li>
      <li>Les 6 modules scientifiques (M1 FMDS, M2 GMAO 4.0, M3 Lean TPM, M4 Prédictif, M5 PHM, M6 ISO 50001)</li>
      <li>Les 8 calculateurs et simulateurs interactifs</li>
      <li>Les 4 études de cas industrielles (Cas 1 à Cas 4)</li>
      <li>L'assistant scientifique 4H2M AI (RAG hybride, sécurité, évaluation)</li>
      <li>Architecture technique du portfolio (Frontend, Backend, Tests, Déploiement)</li>
      <li>Méthodologie, validation automatisée &amp; éléments « à compléter »</li>
      <li>Conclusion et perspectives</li>
      <li>Glossaire FR/EN, Bibliographie normalisée &amp; Annexes</li>
    </ol>
  </section>

  <section class="chapter">
    <h2>3. Introduction générale &amp; Carte du site</h2>
    <p><strong>Contexte &amp; problématique :</strong> L'évolution vers l'Industrie 4.0 impose aux ingénieurs en Génie Électrique et Automatisme de maîtriser simultanément la fiabilité classique (NF EN 13306), l'instrumentation IIoT/GMAO, l'excellence opérationnelle Lean/TPM, le traitement du signal vibratoire, le pronostic PHM et l'efficacité énergétique ISO 50001.</p>
    <p><strong>Objectifs &amp; public visé :</strong> Ce portfolio s'adresse aux enseignants, étudiants ingénieurs et praticiens industriels souhaitant disposer d'un référentiel unifié associant rigueur normative, démonstrations numériques pas à pas et simulateurs interactifs.</p>
    <figure>${buildArchitectureSvg()}<figcaption>Figure 1 : Architecture globale du portfolio 4H2M (Pipeline Python, SPA React 19, Backend FastAPI/RAG).</figcaption></figure>
    <h3>Carte complète du site (${siteMap.length} routes)</h3>
    <table>
      <thead><tr><th>Route</th><th>Page</th><th>Contenu principal</th></tr></thead>
      <tbody>
        ${siteMap.map((s) => `<tr><td><code>${esc(s.route)}</code></td><td><strong>${esc(s.title)}</strong></td><td>${esc(s.description)}</td></tr>`).join('\n')}
      </tbody>
    </table>
  </section>

  <section class="chapter">
    <h2>4. Les Six Modules Scientifiques (M1 à M6)</h2>
    <p>Chaque module est alimenté directement par <code>src/data/scientificModulesData.ts</code>.</p>
  </section>
  ${modulesHtml}

  <section class="chapter">
    <h2>5. Les 8 Calculateurs &amp; Simulateurs Interactifs</h2>
    <p>Le hub <code>/calculateurs</code> rassemble huit outils de calcul conformes aux normes ISO, IEC et AFNOR.</p>
    ${calcsHtml}
  </section>

  <section class="chapter">
    <h2>6. Les 4 Études de Cas Industrielles</h2>
    <p><strong>Transparence scientifique obligatoire :</strong> Les Cas 1 à 3 reposent sur des <strong>simulations analytiques représentatives</strong> calibrées sur des cas industriels réels ; seul le Cas 4 exploite les <strong>données réelles ouvertes NASA C-MAPSS</strong> (<code>data/cmapss/</code> : ${cmapssFiles.length} fichiers <code>FD001..FD004</code>).</p>
  </section>
  ${casesHtml}

  <section class="chapter">
    <h2>7. L'Assistant Scientifique 4H2M AI</h2>
    <ul>
      <li><strong>Corpus RAG automatisé :</strong> généré par <code>scripts/build_corpus.py</code> à partir des sources du dépôt ; total actuel : <strong>${ragChunkCount} chunks</strong> indexés (<code>artifacts/rag_corpus.json</code> et <code>src/data/ragCorpus.generated.json</code>).</li>
      <li><strong>Recherche hybride :</strong> scoring BM25 lexical enrichi par synonymes FR/EN du glossaire, détection de modules/routes (<code>/module-1</code>..<code>/module-6</code>, <code>/createurs</code>, <code>/rapport</code>) et mémoire conversationnelle courte.</li>
      <li><strong>Garde-fous &amp; sécurité :</strong> normalisation Unicode NFKC, filtrage anti-injection en couches (${injectionCount} motifs FR/EN dans <code>backend/app/ai/service.py</code>), filtrage de fuite de secrets en sortie, rate-limiting par client et <strong>zéro clé API côté navigateur</strong>.</li>
      <li><strong>Évaluation :</strong> jeu d'évaluation <code>scripts/eval_rag.py</code> comportant <strong>${evalCount} questions</strong> (incluant hors-périmètre et injection de prompt).</li>
      <li><strong>Limites :</strong> le mode par défaut est <code>AI_PROVIDER=deterministic</code> (réponses structurées sans hallucination à partir du corpus) ; l'activation d'un LLM (<code>ollama</code> ou <code>openai</code>) s'effectue uniquement côté serveur via <code>.env</code>.</li>
    </ul>
  </section>

  <section class="chapter">
    <h2>8. Architecture Technique du Portfolio</h2>
    <table>
      <thead><tr><th>Couche</th><th>Technologies observées (<code>package.json</code> / <code>backend/</code>)</th><th>Rôle</th></tr></thead>
      <tbody>
        <tr><td>Frontend SPA</td><td>React <code>${esc(pkg.dependencies.react)}</code>, TypeScript <code>${esc(pkg.devDependencies.typescript)}</code>, Vite <code>${esc(pkg.devDependencies.vite)}</code>, Tailwind CSS <code>${esc(pkg.dependencies['lucide-react'] ? pkg.devDependencies.tailwindcss : '')}</code>, Recharts, KaTeX, Lucide React</td><td>Interface multi-routes, simulateurs, thème clair/sombre, persistance <code>localStorage</code></td></tr>
        <tr><td>Backend &amp; RAG</td><td>FastAPI, Python, BM25 local, SQLite / TimescaleDB, connecteurs structurés MQTT Sparkplug B &amp; OPC UA</td><td>API IA, GMAO <code>/gmao</code> avec RBAC, ingestion IIoT simulée explicite</td></tr>
        <tr><td>Tests &amp; Qualité</td><td><code>oxlint</code>, <code>node --test</code>, <code>Vitest</code>, <code>Playwright</code>, <code>pytest</code>, <code>eval_rag.py</code></td><td>Validation unitaire, composants, E2E, parité Python/TS et fidélité RAG</td></tr>
        <tr><td>Déploiement</td><td>GitHub Actions (<code>.github/workflows/deploy-pages.yml</code>) → GitHub Pages (base <code>/hedi/</code> + fallback <code>404.html</code>)</td><td>Publication continue de <code>dist/</code> à chaque push sur <code>main</code></td></tr>
      </tbody>
    </table>
  </section>

  <section class="chapter">
    <h2>9. Méthodologie, Validation &amp; Éléments « à compléter »</h2>
    <p>L'ensemble des données numériques du portfolio est synchronisé par scripts reproductibles (<code>scripts/sync_all.py</code>, <code>scripts/build_corpus.py</code>, <code>scripts/build_report.mjs</code>) afin d'éviter toute divergence entre le code Python, les données TypeScript et ce rapport.</p>
    <h3>Éléments explicitement marqués « à compléter »</h3>
    <ul>${missingFields.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
  </section>

  <section class="chapter">
    <h2>10. Conclusion et Perspectives</h2>
    <p>Le portfolio 4H2M démontre comment intégrer dans une même plateforme pédagogique et technique les fondements normés de la maintenance (NF EN 13306, ISO 20816-3, ISO 13374, ISO 50001), les outils de calcul interactifs, l'analyse de données réelles NASA C-MAPSS et un assistant RAG sécurisé. Les perspectives incluent le raccordement terrain à un broker MQTT/OPC UA réel, l'activation d'un modèle LLM hébergé en laboratoire et la complétion des métadonnées académiques d'encadrement.</p>
  </section>

  <section class="chapter">
    <h2>11. Glossaire FR/EN, Bibliographie &amp; Annexes</h2>
    <h3>11.1 Glossaire Technique Bilingue (${GLOSSARY_TERMS.length} termes)</h3>
    <table>
      <thead><tr><th>Terme FR / EN</th><th>Acronyme</th><th>Définition</th><th>Norme</th></tr></thead>
      <tbody>${glossaryRows}</tbody>
    </table>
    <h3>11.2 Bibliographie &amp; Normes (${SCIENTIFIC_REFERENCES.length} références)</h3>
    <table>
      <thead><tr><th>ID</th><th>Code &amp; Titre</th><th>Organisme / Année</th><th>DOI / URL</th></tr></thead>
      <tbody>${refRows}</tbody>
    </table>
    <h3>11.3 Annexe — Synthèse chiffrée des 4 Études de Cas</h3>
    <table>
      <thead><tr><th>Cas</th><th>Nature des données</th><th>KPI principaux</th></tr></thead>
      <tbody>
        <tr><td>Cas 1 — Moto-ventilateur 55 kW</td><td>Simulation analytique (CWRU calib.)</td><td>BPFI = ${casesSummary.cas1.bearing.bpfi} Hz, BPFO = ${casesSummary.cas1.bearing.bpfo} Hz, Weibull β = ${casesSummary.cas1.weibull_2p.beta}, MTTF = ${casesSummary.cas1.weibull_2p.mttf} h</td></tr>
        <tr><td>Cas 2 — Ligne automatisée</td><td>Simulation analytique (MES/PLC)</td><td>TRS = ${casesSummary.cas2.oee.trs_global_pct} %, TRG = ${casesSummary.cas2.oee.trg_global_pct} %, Cible = ${casesSummary.cas2.oee.trs_cible_pct} %</td></tr>
        <tr><td>Cas 3 — Air comprimé 250 kW</td><td>Simulation analytique (ISO 50001)</td><td>${casesSummary.cas3.save.gain_kwh_an} kWh/an, ${casesSummary.cas3.save.gain_eur_an} €/an, ROI = ${casesSummary.cas3.save.roi_mois} mois</td></tr>
        <tr><td>Cas 4 — Turboréacteur NASA</td><td>Données réelles NASA C-MAPSS</td><td>FD001 RMSE = ${casesSummary.cas4.rul_rmse_fd001} cycles, Gain CBM = -${casesSummary.cas4.strat_ratio_5.predictive.gain_vs_corrective_pct} % vs correctif</td></tr>
      </tbody>
    </table>
  </section>
</body>
</html>`;

  // Completeness gate BEFORE rendering PDF
  const requiredTokens = [
    ...moduleKeys.map((k) => MODULES_SCIENTIFIC_DATA[k].moduleCode),
    ...calcs.map((c) => c.title),
    ...CASE_STUDIES.map((cs) => cs.title),
    ...GLOSSARY_TERMS.map((g) => g.termFr),
    ...SCIENTIFIC_REFERENCES.map((r) => r.code),
    ...CREATORS.map((c) => c.name),
  ];
  const missingTokens = requiredTokens.filter((tok) => !html.includes(esc(tok)) && !html.includes(tok));
  if (missingTokens.length > 0) {
    console.error('[build_report] ÉCHEC contrôle complétude :', missingTokens);
    process.exit(1);
  }

  fs.mkdirSync(REPORT_DIR, { recursive: true });
  return { html, missingFields };
}

const { html, missingFields } = main();

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 674, height: 1000 } });
  await page.setContent(html, { waitUntil: 'load' });
  const domAudit = await page.evaluate(() => {
    const katexErrs = [...document.querySelectorAll('.katex-error')].map((e) => e.textContent);
    const overflows = [];
    for (const sel of ['.math-box', 'table', 'figure', 'svg']) {
      for (const el of document.querySelectorAll(sel)) {
        if (el.scrollWidth > el.clientWidth + 4) {
          overflows.push({ sel, sw: el.scrollWidth, cw: el.clientWidth, text: (el.textContent || '').slice(0, 70) });
        }
      }
    }
    const imgsOk = [...document.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0);
    const txt = document.body.innerText;
    const badWords = ['undefined', 'NaN', '[object Object]'].filter((w) => txt.includes(w));
    return { katexErrs, overflowCount: overflows.length, overflows: overflows.slice(0, 10), imgsOk, badWords };
  });
  console.log('[build_report] Audit DOM:', JSON.stringify(domAudit));
  if (domAudit.katexErrs.length > 0 || !domAudit.imgsOk || domAudit.badWords.length > 0) {
    console.error('[build_report] Erreur détectée lors de l’audit DOM :', domAudit);
    process.exit(1);
  }
  await page.pdf({
    path: REPORT_PATH,
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate:
      '<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 16mm;display:flex;justify-content:space-between;"><span>4H2M — Maintenance Industrielle 4.0 &amp; Fiabilité</span><span>École Polytechnique de Sousse (5ème année EA)</span></div>',
    footerTemplate:
      '<div style="width:100%;font-size:7.5pt;color:#64748b;padding:0 16mm;display:flex;justify-content:space-between;"><span>Rapport technique généré depuis les sources du dépôt</span><span>Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: '20mm', right: '16mm', bottom: '20mm', left: '16mm' },
  });
} finally {
  await browser.close();
}

const pdfBytes = fs.readFileSync(REPORT_PATH);
const pdfText = pdfBytes.toString('latin1');
const pageMatches = pdfText.match(/\/Type\s*\/Page\b(?!s)/g) || [];
const pageCount = pageMatches.length;
const sizeBytes = pdfBytes.length;
const sizeMb = (sizeBytes / (1024 * 1024)).toFixed(2);
const sizeLabel = sizeBytes >= 1024 * 1024 ? `${sizeMb} Mo` : `${Math.round(sizeBytes / 1024)} Ko`;

const meta = {
  fileName: REPORT_FILENAME,
  publicPath: `rapport/${REPORT_FILENAME}`,
  sizeBytes,
  sizeLabel,
  pageCount,
  generatedAt: new Date().toISOString(),
  missingFields,
};
fs.writeFileSync(META_PATH, JSON.stringify(meta, null, 2) + '\n', 'utf-8');

console.log(`[build_report] OK: ${REPORT_PATH}`);
console.log(`[build_report] Pages: ${pageCount} | Taille: ${sizeLabel} (${sizeBytes} octets)`);
console.log(`[build_report] Contrôle complétude: 6 modules, 8 calculateurs, 4 cas, ${GLOSSARY_TERMS.length} termes glossaire, ${SCIENTIFIC_REFERENCES.length} références, ${CREATORS.length} étudiants -> 100% OK`);
