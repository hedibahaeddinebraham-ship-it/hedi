import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, Bot, Compass, X, ShieldCheck, Users } from 'lucide-react';

export const FIRST_VISIT_KEY = '4h2m_first_visit_seen';

function readFirstVisitSeen(): boolean {
  try {
    return window.localStorage.getItem(FIRST_VISIT_KEY) === '1';
  } catch {
    return false;
  }
}

function writeFirstVisitSeen(seen: boolean): void {
  try {
    if (seen) {
      window.localStorage.setItem(FIRST_VISIT_KEY, '1');
    } else {
      window.localStorage.removeItem(FIRST_VISIT_KEY);
    }
  } catch {
    // Stockage local indisponible
  }
}

const COPY = {
  fr: {
    title: 'Bienvenue sur 4H2M — Maintenance 4.0',
    desc: 'Portfolio scientifique et industriel dédié à la fiabilité, la GMAO, le TPM, la maintenance prédictive/PHM et le management énergétique ISO 50001.',
    itemsTitle: 'Ce que vous trouverez ici :',
    items: [
      '6 modules scientifiques structurés (/module-1 à /module-6)',
      '8 simulateurs & calculateurs interactifs avec formules normées',
      '4 études de cas approfondies, glossaire FR/EN, sources et normes',
    ],
    aiTitle: 'Assistant 4H2M AI intégré',
    aiDesc: '« Posez-moi vos questions sur n’importe quelle section » — formules pas à pas, comparatifs et citations cliquables.',
    transparency: 'Transparence : les Cas 1 à 3 utilisent des simulations représentatives ; seul le Cas 4 exploite les données réelles NASA C-MAPSS.',
    teamLine: 'Réalisé par des étudiants de 5ème année EA, École Polytechnique de Sousse',
    teamLink: 'Découvrir les créateurs',
    startTour: 'Démarrer la visite',
    explore: 'Explorer le site',
    dontShow: 'Ne plus afficher',
  },
  en: {
    title: 'Welcome to 4H2M — Maintenance 4.0',
    desc: 'Scientific and industrial portfolio covering reliability engineering, CMMS, TPM, predictive maintenance/PHM, and ISO 50001 energy management.',
    itemsTitle: 'What is inside:',
    items: [
      '6 structured scientific modules (/module-1 to /module-6)',
      '8 interactive simulators & calculators with standardized formulas',
      '4 documented case studies, FR/EN glossary, references & standards',
    ],
    aiTitle: 'Built-in 4H2M AI Assistant',
    aiDesc: '“Ask me anything about any section” — step-by-step calculations, comparisons, and clickable internal sources.',
    transparency: 'Transparency: Cases 1–3 rely on representative simulations; Case 4 uses real NASA C-MAPSS data.',
    teamLine: 'Created by 5th-year EA students, École Polytechnique de Sousse',
    teamLink: 'Meet the team',
    startTour: 'Start the tour',
    explore: 'Explore the site',
    dontShow: 'Do not show again',
  },
};

export const FirstVisitModal: React.FC = () => {
  const [open, setOpen] = useState<boolean>(() => !readFirstVisitSeen());
  const [dontShowAgain, setDontShowAgain] = useState<boolean>(true);
  const [lang, setLang] = useState<'fr' | 'en'>(() =>
    typeof document !== 'undefined' && document.documentElement.lang?.startsWith('en') ? 'en' : 'fr'
  );
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleReopen = () => setOpen(true);
    window.addEventListener('open-4h2m-welcome', handleReopen);
    return () => window.removeEventListener('open-4h2m-welcome', handleReopen);
  }, []);

  useEffect(() => {
    if (!open) return;
    const container = dialogRef.current;
    const focusables = container?.querySelectorAll<HTMLElement>(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    focusables?.[0]?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (dontShowAgain) writeFirstVisitSeen(true);
        setOpen(false);
        return;
      }
      if (e.key === 'Tab' && focusables && focusables.length > 0) {
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, dontShowAgain]);

  if (!open) return null;

  const t = COPY[lang];

  const closeModal = (openAssistant: boolean) => {
    if (dontShowAgain) {
      writeFirstVisitSeen(true);
    }
    setOpen(false);
    if (openAssistant) {
      window.dispatchEvent(new CustomEvent('open-4h2m-ai'));
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="welcome-modal-title"
    >
      <div
        ref={dialogRef}
        className="w-full max-w-lg bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl p-6 space-y-4 text-slate-200"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-950 border border-cyan-500/40">
              <Sparkles className="w-5 h-5 text-cyan-400" />
            </div>
            <h2 id="welcome-modal-title" className="text-lg font-black text-white">
              {t.title}
            </h2>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setLang(prev => (prev === 'fr' ? 'en' : 'fr'))}
              className="px-2 py-1 rounded bg-slate-800 border border-slate-700 text-[11px] font-mono text-cyan-300 hover:bg-slate-700"
            >
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <button
              type="button"
              onClick={() => closeModal(false)}
              aria-label="Fermer la fenêtre d'accueil"
              className="p-1 rounded-lg text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed">{t.desc}</p>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-1.5 text-xs">
          <div className="font-bold text-cyan-400">{t.itemsTitle}</div>
          <ul className="list-disc pl-4 space-y-1 text-slate-300">
            {t.items.map(item => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="p-3 rounded-xl bg-cyan-950/30 border border-cyan-500/30 flex items-start gap-2.5 text-xs">
          <Bot className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-bold text-white">{t.aiTitle}</div>
            <div className="text-slate-300">{t.aiDesc}</div>
          </div>
        </div>

        <div className="flex items-start gap-2 text-[11px] text-amber-300">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{t.transparency}</span>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-300 bg-slate-950/60 border border-slate-800 rounded-xl px-3 py-2">
          <span className="flex items-center gap-1.5">
            <Users className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
            <span>{t.teamLine}</span>
          </span>
          <Link
            to="/createurs"
            onClick={() => closeModal(false)}
            className="text-cyan-400 hover:text-cyan-300 font-semibold underline underline-offset-2"
          >
            {t.teamLink}
          </Link>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-400 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={dontShowAgain}
            onChange={e => setDontShowAgain(e.target.checked)}
            className="rounded border-slate-600 accent-cyan-500"
          />
          <span>{t.dontShow}</span>
        </label>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => closeModal(true)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs flex items-center justify-center gap-1.5"
          >
            <Bot className="w-4 h-4" />
            <span>{t.startTour}</span>
          </button>
          <button
            type="button"
            onClick={() => closeModal(false)}
            className="flex-1 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-1.5 border border-slate-700"
          >
            <Compass className="w-4 h-4" />
            <span>{t.explore}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
