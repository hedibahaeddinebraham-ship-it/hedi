import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Send, Sparkles, ShieldCheck } from 'lucide-react';
import { ask4H2MAI, type AILang, type AILevel, type AICitation } from '../utils/aiClient';

interface ChatTurn {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  provider?: string;
  citations?: AICitation[];
}

export const AIAssistant: React.FC = () => {
  const [input, setInput] = useState('');
  const [level, setLevel] = useState<AILevel>('ingenieur');
  const [lang, setLang] = useState<AILang>('fr');
  const [loading, setLoading] = useState(false);
  const [turns, setTurns] = useState<ChatTurn[]>([
    {
      id: 'init',
      role: 'assistant',
      text: 'Bienvenue dans l’espace **4H2M AI**. Posez vos questions scientifiques, normatives ou opérationnelles sur les 6 modules et les 4 études de cas.',
      provider: '4h2m-rag',
    },
  ]);

  const handleSend = async (qOverride?: string) => {
    const q = (qOverride ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setTurns(prev => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setLoading(true);
    const res = await ask4H2MAI(q, level, lang);
    setTurns(prev => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text: res.answer, provider: res.provider, citations: res.citations },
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
            <p className="text-xs text-slate-400">Ancré sur le corpus vérifié 4H2M (SKF 6312, TRS/TRG, ISO 50001, C-MAPSS)</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <select value={level} onChange={e => setLevel(e.target.value as AILevel)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200">
            <option value="debutant">Niveau : Débutant</option>
            <option value="etudiant">Niveau : Étudiant</option>
            <option value="ingenieur">Niveau : Ingénieur</option>
          </select>
          <select value={lang} onChange={e => setLang(e.target.value as AILang)} className="bg-slate-800 border border-slate-700 rounded-lg px-3 py-1.5 text-slate-200">
            <option value="fr">Français</option>
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>

      <div className="bg-slate-900/70 border border-slate-800 rounded-2xl p-5 min-h-[380px] flex flex-col gap-4">
        <div className="flex-1 space-y-3 overflow-y-auto max-h-[460px]">
          {turns.map(t => (
            <div
              key={t.id}
              className={`p-4 rounded-xl text-sm whitespace-pre-line ${
                t.role === 'user'
                  ? 'bg-cyan-950/50 border border-cyan-500/30 text-cyan-100 ml-10'
                  : 'bg-slate-800/70 border border-slate-700 text-slate-200 mr-10'
              }`}
            >
              <div>{t.text}</div>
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
            placeholder="Posez votre question (ex: Explique la différence TRS vs TRG, calcul BPFI SKF 6312, RMSE C-MAPSS)..."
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
          <span>Aucune clé API côté navigateur. Garde-fou anti-injection actif côté serveur FastAPI.</span>
          <Sparkles className="w-3.5 h-3.5 text-cyan-400 ml-auto" />
        </div>
      </div>
    </div>
  );
};
