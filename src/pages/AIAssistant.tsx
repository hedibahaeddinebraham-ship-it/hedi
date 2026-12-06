import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, Sparkles, ShieldCheck } from 'lucide-react';
import { ask4H2MAI, type AILang, type AILevel, type AICitation } from '../utils/aiClient';
import { readAIConfig, writeAIConfig } from '../utils/aiStorage';
import { MarkdownMathRenderer } from '../components/ai/MarkdownMathRenderer';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  provider?: string;
  citations?: AICitation[];
  followUps?: string[];
}

const WELCOME_TEXT =
  'Bienvenue dans **4H2M AI**, l’assistant du portfolio scientifique et industriel **4H2M — Maintenance 4.0 & Fiabilité**.\n\n' +
  'Je peux vous expliquer avec formules et sources internes :\n' +
  '- **Les 6 modules** : FMDS & Weibull (`/module-1`), Maintenance 4.0 & GMAO (`/module-2`), Lean/TPM/TRS (`/module-3`), Prédictif & FFT (`/module-4`), PHM (`/module-5`), ISO 50001 (`/module-6`).\n' +
  '- **Les 8 calculateurs** (`/calculateurs`) et **les 4 études de cas** (`/etudes-de-cas` : Cas 1–3 en simulations représentatives, Cas 4 sur données réelles NASA C-MAPSS).\n' +
  '- **Le glossaire FR/EN** (`/glossaire`) et **les normes vérifiées** (`/bibliographie`).';

export const AIAssistant: React.FC = () => {
  const initialCfg = readAIConfig();
  const [input, setInput] = useState('');
  const [level, setLevel] = useState<AILevel>(initialCfg.level);
  const [lang, setLang] = useState<AILang>(initialCfg.lang);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const handleConfigSync = (e: Event) => {
      const cfg = (e as CustomEvent<{ level: AILevel; lang: AILang }>).detail;
      if (cfg) {
        setLevel(cfg.level);
        setLang(cfg.lang);
      }
    };
    window.addEventListener('4h2m-ai-config-changed', handleConfigSync);
    return () => window.removeEventListener('4h2m-ai-config-changed', handleConfigSync);
  }, []);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'init',
      role: 'assistant',
      text: WELCOME_TEXT,
      provider: '4h2m-rag',
      followUps: [
        'Explique le calcul pas à pas du BPFI du SKF 6312',
        'Quelle est la différence entre TRS (63,47 %) et TRG (58,39 %) ?',
        'Quels sont les résultats du CBM sur NASA C-MAPSS ?',
        'Quelles sont toutes les pages du portfolio ?',
      ],
    },
  ]);

  const handleSend = async (qOverride?: string) => {
    const q = (qOverride ?? input).trim();
    if (!q || loading) return;
    setInput('');
    const history = turns.slice(-6).map(t => ({ role: t.role, text: t.text }));
    setTurns(prev => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);
    const res = await ask4H2MAI(q, level, lang, history);
    setTurns(prev => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        provider: res.provider,
        citations: res.citations,
        followUps: res.follow_ups,
      },
    ]);
    setLoading(false);
  };

  return (
    <div dir={lang === 'ar' ? 'rtl' : 'ltr'} className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="bg-slate-900/90 border border-cyan-500/30 rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-950 border border-cyan-500/40">
            <Bot className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-white">4H2M AI — Assistant Explicatif RAG</h1>
            <p className="text-xs text-slate-400">Ancré sur les 214 sections du corpus vérifié 4H2M (M1–M6, 8 calculateurs, 4 cas, normes)</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select
            aria-label="Niveau"
            value={level}
            onChange={e => {
              const v = e.target.value as AILevel;
              setLevel(v);
              writeAIConfig({ level: v });
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
          >
            <option value="debutant">Niveau : Débutant</option>
            <option value="technicien">Niveau : Technicien</option>
            <option value="ingenieur">Niveau : Ingénieur</option>
          </select>
          <select
            aria-label="Langue"
            value={lang}
            onChange={e => {
              const v = e.target.value as AILang;
              setLang(v);
              writeAIConfig({ lang: v });
            }}
            className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200"
          >
            <option value="fr">Français</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 min-h-[400px] flex flex-col gap-4">
        <div className="flex-1 space-y-3 overflow-y-auto max-h-[500px]">
          {turns.map(t => (
            <div
              key={t.id}
              className={`p-4 rounded-xl text-sm ${
                t.role === 'user'
                  ? 'bg-cyan-950/50 border border-cyan-500/30 text-cyan-100 ml-10'
                  : 'bg-slate-800/70 border border-slate-700 text-slate-200 mr-6'
              }`}
            >
              {t.role === 'assistant' ? <MarkdownMathRenderer content={t.text} /> : <div>{t.text}</div>}

              {t.citations && t.citations.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {t.citations.map(c => (
                    <Link
                      key={c.id}
                      to={c.route}
                      className="text-xs px-2.5 py-1 rounded-lg bg-cyan-950 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-900"
                    >
                      {c.title}
                    </Link>
                  ))}
                </div>
              )}

              {t.followUps && t.followUps.length > 0 && (
                <div className="mt-3 pt-2 border-t border-slate-700/60 flex flex-wrap gap-1.5">
                  {t.followUps.map(fq => (
                    <button
                      key={fq}
                      type="button"
                      onClick={() => handleSend(fq)}
                      className="text-xs px-2.5 py-1 rounded-lg bg-slate-900 text-slate-300 hover:text-cyan-300 border border-slate-700"
                    >
                      {fq}
                    </button>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <form
          onSubmit={e => {
            e.preventDefault();
            handleSend();
          }}
          className="flex gap-2 pt-3 border-t border-slate-800"
        >
          <input
            type="text"
            value={input}
            onChange={e => setInput(e.target.value)}
            placeholder="Posez votre question (ex: Explique TRS vs TRG, BPFI SKF 6312, RMSE C-MAPSS)..."
            className="flex-1 bg-slate-950 border border-slate-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-sm flex items-center gap-2 disabled:opacity-50"
          >
            <Send className="w-4 h-4" />
            <span>Envoyer</span>
          </button>
        </form>

        <div className="flex items-center gap-2 text-[11px] text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Aucune clé API côté navigateur. Garde-fou anti-injection et anti-hors-sujet actifs.</span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 ml-auto" />
        </div>
      </div>
    </div>
  );
};
