import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Users, GraduationCap, ArrowLeft, ExternalLink } from 'lucide-react';
import { CREATORS, CREATOR_PAIRS, CREATORS_COPY, SUPERVISOR_NAME, ACADEMIC_YEAR } from '../data/creators';
import { DownloadReportButton } from '../components/common/DownloadReportButton';

const ACCENT_STYLES: Record<'cyan' | 'indigo' | 'emerald', { border: string; badge: string; avatar: string }> = {
  cyan: {
    border: 'border-cyan-500/30',
    badge: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40',
    avatar: 'bg-cyan-950 text-cyan-300 border-cyan-500/40',
  },
  indigo: {
    border: 'border-indigo-500/30',
    badge: 'bg-indigo-500/15 text-indigo-300 border-indigo-500/40',
    avatar: 'bg-indigo-950 text-indigo-300 border-indigo-500/40',
  },
  emerald: {
    border: 'border-emerald-500/30',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40',
    avatar: 'bg-emerald-950 text-emerald-300 border-emerald-500/40',
  },
};

export const Createurs: React.FC = () => {
  const [lang, setLang] = useState<'fr' | 'en'>(() =>
    typeof document !== 'undefined' && document.documentElement.lang?.startsWith('en') ? 'en' : 'fr'
  );
  const t = CREATORS_COPY[lang];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 motion-safe:animate-fadeIn">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/70 border border-cyan-500/40 text-cyan-300 text-xs font-mono">
            <Users className="w-3.5 h-3.5" />
            <span>{t.badge}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DownloadReportButton lang={lang} variant="secondary" className="!py-1 !px-3 normal-case tracking-normal" />
            <button
              type="button"
              onClick={() => setLang(prev => (prev === 'fr' ? 'en' : 'fr'))}
              className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono text-cyan-300 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 transition"
              aria-label="Changer la langue FR / EN"
            >
              {lang === 'fr' ? 'EN' : 'FR'}
            </button>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-900 border border-slate-700 text-xs text-slate-300 hover:text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.backHome}</span>
            </Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <img
            src={`${import.meta.env.BASE_URL}images/polytech-sousse-logo.png`}
            alt="Logo École Polytechnique de Sousse"
            className="h-14 w-auto rounded-lg bg-white p-1.5 border border-slate-700/60 shadow-sm shrink-0"
          />
          <div>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              {t.title}
            </h1>
            <p className="text-xs font-mono text-cyan-400 mt-1">
              {t.supervisorLabel} : {SUPERVISOR_NAME} · {t.academicYearLabel} : {ACADEMIC_YEAR}
            </p>
          </div>
        </div>

        <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-3xl">
          {t.intro}
        </p>
      </div>

      {/* 3 Binômes -> 6 Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {CREATOR_PAIRS.map((pair) => {
          const styles = ACCENT_STYLES[pair.accent];
          const members = CREATORS.filter(m => m.pairId === pair.id);
          return (
            <div
              key={pair.id}
              className={`rounded-2xl bg-slate-900/70 border ${styles.border} p-5 space-y-4 shadow-lg`}
            >
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold border ${styles.badge}`}>
                  {lang === 'fr' ? pair.labelFr : pair.labelEn}
                </span>
                <GraduationCap className="w-4 h-4 text-slate-400" />
              </div>

              <div className="space-y-3">
                {members.map((member) => {
                  const portfolioUrl = member.portfolioUrl?.trim();
                  const linkedinUrl = member.linkedin?.trim();
                  return (
                    <article
                      key={member.id}
                      className="rounded-xl bg-slate-950/60 border border-slate-800 p-4 flex items-center gap-3.5 hover:border-cyan-500/40 transition-colors"
                    >
                      <div
                        className={`w-11 h-11 rounded-xl border flex items-center justify-center font-mono font-black text-sm shrink-0 ${styles.avatar}`}
                        aria-hidden="true"
                      >
                        {member.initials}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-bold text-white truncate">
                          {member.name}
                        </h2>
                        <p className="text-xs text-slate-400 mt-0.5">
                          {t.role}
                        </p>
                        {(portfolioUrl || linkedinUrl) ? (
                          <div className="flex flex-wrap items-center gap-3 mt-1.5">
                            {portfolioUrl ? (
                              <a
                                href={portfolioUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 underline underline-offset-2"
                              >
                                <span>{t.portfolioLabel}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : null}
                            {linkedinUrl ? (
                              <a
                                href={linkedinUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 text-[11px] text-slate-300 hover:text-cyan-300"
                              >
                                <span>{t.linkedinLabel}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : null}
                          </div>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-2xl bg-slate-900/50 border border-slate-800 p-5 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono font-bold text-cyan-400 uppercase">{t.supervisorLabel} :</span>{' '}
          <span className="font-semibold text-white">{SUPERVISOR_NAME}</span>
        </div>
        <div>
          <span className="font-mono font-bold text-cyan-400 uppercase">{t.academicYearLabel} :</span>{' '}
          <span className="font-semibold text-white">{ACADEMIC_YEAR}</span>
        </div>
      </div>
    </section>
  );
};
