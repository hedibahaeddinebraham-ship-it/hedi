import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bot, X, Send, Sparkles, Copy, Check, ExternalLink } from 'lucide-react';
import { ask4H2MAI, type AILang, type AILevel, type AICitation } from '../../utils/aiClient';
import { readAIConfig, writeAIConfig } from '../../utils/aiStorage';
import { MarkdownMathRenderer } from './MarkdownMathRenderer';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  citations?: AICitation[];
  followUps?: string[];
}

const INITIAL_SUGGESTIONS = [
  'Fréquences SKF 6312 à 1480 tr/min ?',
  'Différence TRS 63,47 % vs TRG 58,39 % ?',
  'Plan d’action air comprimé ISO 50001 ?',
  'Résultats CBM sur NASA C-MAPSS ?',
];

export const AIAssistantWidget: React.FC = () => {
  const initialCfg = readAIConfig();
  const [open, setOpen] = useState<boolean>(initialCfg.widgetOpen);
  const [input, setInput] = useState('');
  const [level, setLevel] = useState<AILevel>(initialCfg.level);
  const [lang, setLang] = useState<AILang>(initialCfg.lang);
  const [loading, setLoading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text:
        'Bonjour ! Je suis **4H2M AI**. Je peux vous expliquer les **6 modules** (`/module-1` à `/module-6`), les **8 calculateurs**, les **4 études de cas** (SKF 6312, TRS/TRG, Air comprimé, NASA C-MAPSS) et le glossaire FR/EN.',
      followUps: INITIAL_SUGGESTIONS,
    },
  ]);
  const navigate = useNavigate();

  useEffect(() => {
    const handleOpen = () => {
      setOpen(true);
      writeAIConfig({ widgetOpen: true });
    };
    const handleConfigSync = (e: Event) => {
      const cfg = (e as CustomEvent<{ level: AILevel; lang: AILang }>).detail;
      if (cfg) {
        setLevel(cfg.level);
        setLang(cfg.lang);
      }
    };
    window.addEventListener('open-4h2m-ai', handleOpen);
    window.addEventListener('4h2m-ai-config-changed', handleConfigSync);
    return () => {
      window.removeEventListener('open-4h2m-ai', handleOpen);
      window.removeEventListener('4h2m-ai-config-changed', handleConfigSync);
    };
  }, []);

  const updateOpen = (nextOpen: boolean) => {
    setOpen(nextOpen);
    writeAIConfig({ widgetOpen: nextOpen });
  };

  const updateLevel = (nextLevel: AILevel) => {
    setLevel(nextLevel);
    writeAIConfig({ level: nextLevel });
  };

  const updateLang = (nextLang: AILang) => {
    setLang(nextLang);
    writeAIConfig({ lang: nextLang });
  };

  const sendMessage = async (textToSend?: string) => {
    const q = (textToSend ?? input).trim();
    if (!q || loading) return;
    setInput('');
    const history = messages.slice(-6).map(m => ({ role: m.role, text: m.text }));
    const userMsg: Message = { id: `u-${Date.now()}`, role: 'user', text: q };
    setMessages(prev => [...prev, userMsg]);
    setLoading(true);
    const res = await ask4H2MAI(q, level, lang, history);
    setMessages(prev => [
      ...prev,
      {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: res.answer,
        citations: res.citations,
        followUps: res.follow_ups,
      },
    ]);
    setLoading(false);
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const latestFollowUps =
    [...messages].reverse().find(m => m.role === 'assistant' && m.followUps && m.followUps.length > 0)?.followUps ||
    INITIAL_SUGGESTIONS;

  return (
    <>
      <button
        type="button"
        onClick={() => updateOpen(!open)}
        aria-label="Ouvrir 4H2M AI"
        className="fixed bottom-5 right-5 z-40 flex items-center gap-2 px-4 py-3 rounded-full bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs shadow-xl border border-cyan-400/50 transition"
      >
        <Bot className="w-4 h-4" />
        <span>4H2M AI</span>
      </button>

      {open && (
        <div
          dir={lang === 'ar' ? 'rtl' : 'ltr'}
          className="fixed bottom-20 right-5 z-50 w-[380px] max-w-[calc(100vw-24px)] h-[540px] bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl flex flex-col overflow-hidden"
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
                  updateOpen(false);
                  navigate('/ai-assistant');
                }}
                title="Ouvrir en pleine page"
                className="p-1 text-slate-400 hover:text-cyan-400"
              >
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button type="button" onClick={() => updateOpen(false)} aria-label="Fermer 4H2M AI" className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="px-3 py-2 border-b border-slate-800 flex gap-2 text-[11px] bg-slate-950/40">
            <select
              aria-label="Niveau d'explication"
              value={level}
              onChange={e => updateLevel(e.target.value as AILevel)}
              className="bg-slate-800 text-slate-200 rounded px-2 py-1 border border-slate-700"
            >
              <option value="debutant">Niveau : Débutant</option>
              <option value="technicien">Niveau : Technicien</option>
              <option value="ingenieur">Niveau : Ingénieur</option>
            </select>
            <select
              aria-label="Langue"
              value={lang}
              onChange={e => updateLang(e.target.value as AILang)}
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
                className={`p-2.5 rounded-xl ${
                  m.role === 'user'
                    ? 'bg-cyan-950/60 border border-cyan-500/30 text-cyan-100 ml-6'
                    : 'bg-slate-800/70 border border-slate-700/60 text-slate-200 mr-2'
                }`}
              >
                {m.role === 'assistant' ? (
                  <MarkdownMathRenderer content={m.text} onNavigate={() => setOpen(false)} />
                ) : (
                  <div>{m.text}</div>
                )}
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
            {latestFollowUps.slice(0, 4).map(s => (
              <button
                key={s}
                type="button"
                onClick={() => sendMessage(s)}
                className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-300 hover:text-cyan-300 border border-slate-700 text-left"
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
