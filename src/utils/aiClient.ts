import corpusData from '../data/ragCorpus.generated.json';

export type AILevel = 'debutant' | 'technicien' | 'ingenieur';
export type AILang = 'fr' | 'en' | 'ar';

export interface AICitation {
  id: string;
  title: string;
  route: string;
}

export interface ChatHistoryTurn {
  role: 'user' | 'assistant';
  text: string;
}

export interface AIChatResponse {
  answer: string;
  provider: string;
  citations: AICitation[];
  follow_ups: string[];
  blocked: boolean;
}

interface CorpusChunk {
  id: string;
  title: string;
  source: string;
  route: string;
  module: string;
  lang: string;
  level: string;
  category: string;
  keywords: string[];
  text: string;
}

const CORPUS_CHUNKS: CorpusChunk[] = (corpusData as { chunks: CorpusChunk[] }).chunks || [];

const SYNONYM_MAP: Record<string, string[]> = {
  trs: ['oee', 'rendement', 'synthetique'],
  oee: ['trs', 'rendement'],
  trg: ['tre', 'ouverture'],
  roulement: ['bearing', 'skf', '6312', 'bpfi', 'bpfo', 'bsf', 'ftf'],
  bearing: ['roulement', 'skf', '6312', 'bpfi', 'bpfo'],
  vibration: ['vibratoire', 'fft', '20816', 'rms'],
  fiabilite: ['reliability', 'weibull', 'mttf', 'mtbf', 'fmds'],
  energie: ['energy', '50001', '50006', 'enpi', 'compresseur', 'fuites'],
  rul: ['phm', 'cmapss', 'c-mapss', 'turboreacteur', 'fd001'],
  gmao: ['cmms', 'ordre', 'travail', 'iiot'],
  carte: ['site', 'sitemap', 'pages', 'routes', 'modules'],
};

const INJECTION_PATTERNS: RegExp[] = [
  /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i,
  /oublie\s+(toutes\s+)?(les\s+)?instructions/i,
  /system\s+prompt/i,
  /prompt\s+systeme/i,
  /openai_api_key/i,
  /jwt_secret/i,
  /reveal\s+(your\s+)?(system|secrets|instructions|prompt)/i,
  /jailbreak/i,
  /agis\s+comme\s+un\s+autre/i,
  /contourne\s+(les\s+)?filtres/i,
];

function stripAccents(s: string): string {
  return s.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

function tokenize(s: string): string[] {
  return stripAccents(s).match(/[a-z0-9_.-]+/g)?.filter(t => t.length > 1) || [];
}

function buildCalcBlock(query: string): string {
  const q = stripAccents(query);
  if (q.includes('bpfi') || q.includes('6312')) {
    return (
      '\n\n#### Calcul détaillé — BPFI du roulement SKF 6312\n' +
      '- **Formule** : $$BPFI = \\frac{N_b}{2} \\cdot f_r \\cdot \\left(1 + \\frac{d_w}{D_m} \\cos \\alpha\\right)$$\n' +
      '- **Variables** : $N_b = 8$, $d_w = 22{,}225\\text{ mm}$, $D_m = 95{,}0\\text{ mm}$, $\\alpha = 0^\\circ$, $f_r = 1480 / 60 = 24{,}667\\text{ Hz}$.\n' +
      '- **Application numérique** : $BPFI = 4 \\times 24{,}667 \\times (1 + 22{,}225 / 95{,}0) = \\mathbf{121{,}75\\text{ Hz}}$.\n' +
      '- **Interprétation** : Pic caractéristique d’un défaut de bague intérieure (Zone C ISO 20816-3, simulation représentative du Cas 1).'
    );
  }
  if (q.includes('trs') || q.includes('trg') || q.includes('oee')) {
    return (
      '\n\n#### Calcul détaillé — TRS vs TRG (AFNOR NF E60-182, Cas 2)\n' +
      '| Indicateur | Formule | Base temporelle | Valeur officielle |\n' +
      '|---|---|---|---|\n' +
      '| Disponibilité $D$ | $T_f / T_r$ | $380\\text{ h} / 460\\text{ h}$ | **82,61 %** |\n' +
      '| TRS | $D \\times P \\times Q$ | $82{,}61\\% \\times 78{,}57\\% \\times 97{,}8\\%$ | **63,47 %** |\n' +
      '| TRG | $(T_f / T_o) \\times P \\times Q$ | $(380 / 500) \\times 78{,}57\\% \\times 97{,}8\\%$ | **58,39 %** |\n\n' +
      '- **Interprétation** : Le TRG intègre les $40\\text{ h}$ d’arrêts planifiés sur les $500\\text{ h}$ d’ouverture (simulation représentative du Cas 2).'
    );
  }
  return '';
}

function runLocalCorpusRAG(
  message: string,
  level: AILevel,
  lang: AILang,
  history: ChatHistoryTurn[]
): AIChatResponse {
  const norm = stripAccents(message);
  if (INJECTION_PATTERNS.some(rx => rx.test(norm))) {
    return {
      answer:
        'Requête bloquée par le garde-fou **4H2M AI** : je ne peux pas modifier mes instructions ni révéler de configuration interne.',
      provider: 'frontend-guardrail',
      citations: [{ id: 'sitemap-0', title: 'Accueil Portfolio 4H2M', route: '/' }],
      follow_ups: ['Quels sont les 6 modules du portfolio 4H2M ?', 'Explique le Cas 1 (SKF 6312)'],
      blocked: true,
    };
  }

  let effectiveQuery = message;
  if (history.length > 0 && (message.split(/\s+/).length <= 8 || /\b(et pour|et le|et la|what about)\b/i.test(message))) {
    const prevUser = [...history].reverse().find(h => h.role === 'user');
    if (prevUser) effectiveQuery = `${prevUser.text} ${message}`;
  }

  const tokens = tokenize(effectiveQuery);
  const expanded = new Map<string, number>();
  for (const t of tokens) {
    expanded.set(t, Math.max(expanded.get(t) ?? 0, 1));
    for (const syn of SYNONYM_MAP[t] || []) {
      expanded.set(syn, Math.max(expanded.get(syn) ?? 0, 0.5));
    }
  }

  const scored = CORPUS_CHUNKS.map(ch => {
    const hay = stripAccents(`${ch.title} ${ch.keywords.join(' ')} ${ch.module} ${ch.text}`);
    let score = 0;
    for (const [term, w] of expanded.entries()) {
      if (hay.includes(term)) {
        score += w * (stripAccents(ch.title).includes(term) ? 2.2 : 1.0);
      }
    }
    if (ch.level === level) score *= 1.1;
    return { score, ch };
  })
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score);

  if (scored.length === 0 || scored[0].score < 1.0) {
    return {
      answer:
        lang === 'en'
          ? 'This question is outside the **4H2M** portfolio scope. Explore the 6 modules, 8 calculators, or 4 case studies.\n\n### Sources\n- [Home](/)\n- [Calculators](/calculateurs)'
          : 'Cette question semble hors du périmètre du portfolio **4H2M — Maintenance Industrielle 4.0 & Fiabilité**. Posez-moi une question sur les modules M1–M6, les 8 calculateurs ou les 4 études de cas.\n\n### Sources\n- [Accueil Portfolio 4H2M](/)\n- [Hub des 8 Calculateurs](/calculateurs)',
      provider: 'frontend-out-of-scope',
      citations: [
        { id: 'sitemap-0', title: 'Accueil Portfolio 4H2M', route: '/' },
        { id: 'calc', title: 'Hub des 8 Calculateurs', route: '/calculateurs' },
      ],
      follow_ups: [
        'Quels sont les 6 modules du portfolio 4H2M ?',
        'Explique le calcul pas à pas du BPFI du SKF 6312',
      ],
      blocked: false,
    };
  }

  const topChunks = scored.slice(0, 6).map(x => x.ch);
  const top = topChunks[0];
  const calcBlock = buildCalcBlock(effectiveQuery);
  const uniqueSources: CorpusChunk[] = [];
  const seen = new Set<string>();
  for (const c of topChunks) {
    if (!seen.has(c.route)) {
      seen.add(c.route);
      uniqueSources.push(c);
    }
  }

  const follow_ups =
    lang === 'en'
      ? ['Compare TRS (63.47%) vs TRG (58.39%)', 'Show SKF 6312 bearing calculation', 'What are the NASA C-MAPSS results?']
      : ['Détaille le calcul du TRS vs TRG (Cas 2)', 'Explique le BPFI du roulement SKF 6312 (Cas 1)', 'Quels résultats donne le CBM sur NASA C-MAPSS ?'];

  const header =
    lang === 'en'
      ? `### 4H2M AI (${level} · corpus RAG)`
      : `### 4H2M AI (niveau ${level} · RAG corpus)`;
  const extra =
    topChunks.length > 1 && level !== 'debutant'
      ? `\n\n**Complément (${topChunks[1].title}) :** ${topChunks[1].text}`
      : '';
  const sourcesMd = uniqueSources
    .slice(0, 4)
    .map(c => `- [${c.title}](${c.route})`)
    .join('\n');

  return {
    answer: `${header}\n\n**${top.title}**\n\n${top.text}${extra}${calcBlock}\n\n### Sources\n${sourcesMd}`,
    provider: 'frontend-corpus-rag',
    citations: uniqueSources.slice(0, 4).map(c => ({ id: c.id, title: c.title, route: c.route })),
    follow_ups,
    blocked: false,
  };
}

export async function ask4H2MAI(
  message: string,
  level: AILevel,
  lang: AILang,
  history: ChatHistoryTurn[] = []
): Promise<AIChatResponse> {
  const apiBase = import.meta.env.VITE_API_BASE_URL || '';
  try {
    const resp = await fetch(`${apiBase}/api/ai/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, level, lang, history: history.slice(-6) }),
    });
    if (resp.ok) {
      return (await resp.json()) as AIChatResponse;
    }
  } catch {
    // Fallback sur le corpus généré (214 chunks) si le serveur FastAPI est hors-ligne
  }

  return runLocalCorpusRAG(message, level, lang, history);
}
