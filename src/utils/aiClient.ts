export type AILevel = 'debutant' | 'etudiant' | 'ingenieur';
export type AILang = 'fr' | 'en' | 'ar';

export interface AICitation {
  id: string;
  title: string;
  route: string;
}

export interface AIChatResponse {
  answer: string;
  provider: string;
  citations: AICitation[];
  blocked: boolean;
}

const LOCAL_FALLBACK_KB: Array<{ keywords: string[]; title: string; route: string; summary: string }> = [
  {
    keywords: ['bpfi', 'bpfo', 'bsf', 'ftf', 'skf', '6312', 'roulement', 'bearing', 'vibration'],
    title: 'Cas 1 : Moto-ventilateur 55 kW & Roulement SKF 6312',
    route: '/etudes-de-cas#case-motor-55kw',
    summary:
      'SKF 6312 (Nb=8, dw=22.225 mm, Dm=95.0 mm, 1480 tr/min) : BPFI = 121.75 Hz, BPFO = 75.58 Hz, BSF = 49.83 Hz, FTF = 9.45 Hz. Zone C alerte ISO 20816-3.',
  },
  {
    keywords: ['trs', 'trg', 'oee', 'nfe', '60-182', 'disponibilite', 'performance', 'qualite'],
    title: 'Cas 2 : Ligne de conditionnement — TRS vs TRG (AFNOR NF E60-182)',
    route: '/etudes-de-cas#case-oee-line',
    summary:
      'Temps d’ouverture 500 h, requis 460 h, fonctionnement 380 h -> TRS officiel = 63.47 % (D=82.61 %, P=78.57 %, Q=97.8 %), TRG = 58.39 %. Cible = 82.9 % (+19.4 pts).',
  },
  {
    keywords: ['50001', '50006', 'air', 'fuite', 'compresseur', 'energie', 'enpi', 'roi'],
    title: 'Cas 3 : Centrale d’air comprimé 250 kW (ISO 50001)',
    route: '/etudes-de-cas#case-energy-iso50001',
    summary:
      '47 fuites = 380 Nm³/h (31.67 % sur 6 500 h). Plan 4 actions : 291 003 kWh/an économisés, 46 560 €/an, 15.1 t CO₂/an, ROI = 3.7 mois.',
  },
  {
    keywords: ['cmapss', 'c-mapss', 'rul', 'phm', 'cbm', 'weibull', 'turboreacteur', 'fd001'],
    title: 'Cas 4 : Turboréacteur NASA C-MAPSS (FD001..FD004)',
    route: '/etudes-de-cas#case-turbofan-phm',
    summary:
      'Weibull β = 4.41 (MTTF = 205 cycles). GradientBoostingRegressor RMSE = 18.83 cycles sur FD001. Gain CBM = -80.0 % vs correctif au ratio 5:1.',
  },
  {
    keywords: ['calculateur', 'simulateur', 'fft', 'lcc', 'mtbf', 'mttr'],
    title: 'Hub des 8 Calculateurs & Simulateurs Interactifs',
    route: '/calculateurs',
    summary: 'Accédez aux calculateurs MTBF/MTTR, Weibull, TRS/TRG, FFT, SKF BPFI/BPFO, RUL, ISO 50001 et LCC.',
  },
];

export async function ask4H2MAI(
  message: string,
  level: AILevel,
  lang: AILang
): Promise<AIChatResponse> {
  const apiBase = import.meta.env.VITE_API_BASE_URL || '';
  try {
    const resp = await fetch(`${apiBase}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, level, lang }),
    });
    if (resp.ok) {
      return (await resp.json()) as AIChatResponse;
    }
  } catch {
    // Fallback local déterministe si le serveur FastAPI n'est pas démarré
  }

  const q = message.toLowerCase();
  const matches = LOCAL_FALLBACK_KB.filter(item => item.keywords.some(k => q.includes(k)));
  const selected = matches.length > 0 ? matches.slice(0, 3) : LOCAL_FALLBACK_KB.slice(0, 2);
  const top = selected[0];
  const prefix =
    lang === 'en'
      ? `4H2M AI (${level} · offline RAG):`
      : lang === 'ar'
        ? `مساعد 4H2M AI (${level} · وضع محلي):`
        : `4H2M AI (niveau ${level} · RAG local) :`;

  return {
    answer: `${prefix}\n\n${top.title}\n${top.summary}`,
    provider: 'frontend-offline-rag',
    citations: selected.map((s, idx) => ({ id: `local-${idx}`, title: s.title, route: s.route })),
    blocked: false,
  };
}
