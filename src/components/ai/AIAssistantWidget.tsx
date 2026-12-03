import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, X, Send, Sparkles, Copy, Check, ExternalLink } from 'lucide-react';
import { ask4H2MAI, type AILang, type AILevel, type AICitation } from '../../utils/aiClient';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: AICitation[];
}

const SUGGESTIONS = [
  'Fréquences SKF 6312 à 1480 tr/min ?',
  'Différence TRS 63.47% vs TRG 58.39% ?',
  'Plan d’action air comprimé ISO 50001 ?',
  'Résultats CBM sur NASA C-MAPSS ?',
];

export const AIAssistantWidget: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [level, setLevel] = useState<AILevel>('etudiant');
  const [lang, setLang] = useState<AILang>('fr');
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Bonjour ! Je suis 4H2M AI. Posez une question sur la fiabilité, le TRS, ISO 50001, les roulements SKF 6312 ou C-MAPSS.',
    },
  ]);
  const navigate = useNavigate();

  const sendMessage = async (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q || loading) return;
    setInput('');
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    const res = await ask4H2MAI(q, level, lang);
    setMessages(prev => [
      ...prev,
      { id: `a-${Date.now()}`, role: 'assistant', text: res.answer, citations: res.citations },
    ]);
    setLoading(false);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(prev => !prev)}
        aria-label="Ouvrir 4H2M AI"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-xl border border-cyan-400/50 transition"
      >
        <Bot className="w-4 h-4" />
        <span>4H2M AI</span>
      </button>

      {open && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-20 right-5 z-50 w-[360px] max-w-[calc(100vw-24px)] h-[520px] bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
        >
          <div className="p-3 border-b border-slate-800 flex items-center justify-between bg-slate-950/80">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-extrabold text-white">4H2M AI — Assistant Scientifique</span>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate('/ai-assistant');
                }}
                title="Ouvrir en pleine page"
                className="p-1 text-slate-400 hover:text-cyan-400"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => setOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 border-b border-slate-800 flex gap-2 text-[11px] bg-slate-950/40">
            <select
              value={level}
              onChange={e => setLevel(e.target.value as AILevel)}
              className="bg-slate-800 text-slate-200 rounded px-2 py-1 border border-slate-700"
            >
              <option value="debutant">Niveau : Débutant</option>
              <option value="etudiant">Niveau : Étudiant</option>
              <option value="ingenieur">Niveau : Ingénieur</option>
            </select>
            <select
              value={lang}
              onChange={e => setLang(e.target.value as AILang)}
              className="bg-slate-800 text-slate-200 rounded px-2 py-1 border border-slate-700"
            >
              <option value="fr">FR</option>
              <option value="en">EN</option>
              <option value="ar">AR</option>
            </select>
          </div>

          <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
            {messages.map(m => (
              <div
                key={m.id}
                className={`p-2.5 rounded-xl whitespace-pre-line ${
                  m.role === 'user'
                    ? 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-100 ml-6'
                    : 'bg-slate-800/70 border border-slate-700/60 text-slate-200 mr-4'
                }`}
              >
                <div>{m.text}</div>
                {m.role === 'assistant' && (
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    {m.citations?.map(c => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          navigate(c.route);
                          setOpen(false);
                        }}
                        className="px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] hover:bg-cyan-900"
                      >
                        {c.title}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => copyText(m.id, m.text)}
                      className="ml-auto text-slate-400 hover:text-white"
                      title="Copier"
                    >
                      {copiedId === m.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="px-3 pb-2 flex flex-wrap gap-1">
            {SUGGESTIONS.map(s => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-700"
              >
                {s}
              </button>
            ))}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault();
              sendMessage();
            }}
            className="p-2.5 border-t border-slate-800 flex gap-2 bg-slate-950/60"
          >
            <input
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Question sur 4H2M..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              type="submit"
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};
