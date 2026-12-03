import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Filter,
  ExternalLink,
  Tag,
  AlertCircle,
  ChevronDown,
  ChevronRight,
  Layers,
  FileText,
  Globe
} from 'lucide-react';
import { SCIENTIFIC_REFERENCES } from '../data/references';

type RefType = 'Tous' | 'Norme internationale' | 'Publication à comité de lecture' | 'Rapport institutionnel / NIST' | 'Guide technique';

const TYPE_COLORS: Record<string, string> = {
  'Norme internationale': 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
  'Publication à comité de lecture': 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30',
  'Rapport institutionnel / NIST': 'text-amber-400 bg-amber-950/40 border-amber-500/30',
  'Guide technique': 'text-blue-400 bg-blue-950/40 border-blue-500/30',
};
const getTypeColor = (type: string) => TYPE_COLORS[type] || 'text-slate-400 bg-slate-800/40 border-slate-600/30';

const MODULE_COLORS: Record<string, string> = {
  'Module 1': 'text-cyan-400 bg-cyan-950/40 border-cyan-500/30',
  'Module 2': 'text-blue-400 bg-blue-950/40 border-blue-500/30',
  'Module 3': 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30',
  'Module 4': 'text-amber-400 bg-amber-950/40 border-amber-500/30',
  'Module 5': 'text-teal-400 bg-teal-950/40 border-teal-500/30',
  'Module 6': 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30',
};

export const Bibliographie: React.FC = () => {
  const { hash } = useLocation();
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState<RefType>('Tous');
  const [selectedModule, setSelectedModule] = useState<string>('Tous');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lastHash, setLastHash] = useState<string>('');

  const targetId = hash.replace(/^#/, '');
  if (hash !== lastHash) {
    setLastHash(hash);
    if (targetId && SCIENTIFIC_REFERENCES.some(r => r.id === targetId)) {
      setSelectedType('Tous');
      setSelectedModule('Tous');
      setSearch('');
      setExpandedId(targetId);
    }
  }

  useEffect(() => {
    if (!targetId || !SCIENTIFIC_REFERENCES.some(r => r.id === targetId)) return;
    const timer = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => clearTimeout(timer);
  }, [targetId]);

  const TYPES: RefType[] = ['Tous', 'Norme internationale', 'Publication à comité de lecture', 'Rapport institutionnel / NIST', 'Guide technique'];
  const MODULES = ['Tous', 'Module 1', 'Module 2', 'Module 3', 'Module 4', 'Module 5', 'Module 6'];

  const filtered = useMemo(() => {
    return SCIENTIFIC_REFERENCES.filter(ref => {
      const matchType = selectedType === 'Tous' || ref.type === selectedType;
      const matchModule = selectedModule === 'Tous' || ref.modules.includes(selectedModule);
      const q = search.toLowerCase();
      const matchSearch = !q ||
        ref.title.toLowerCase().includes(q) ||
        ref.authors.toLowerCase().includes(q) ||
        ref.citationShort.toLowerCase().includes(q) ||
        ref.keyTakeaways.toLowerCase().includes(q) ||
        String(ref.year).includes(q);
      return matchType && matchModule && matchSearch;
    });
  }, [search, selectedType, selectedModule]);

  const stats = useMemo(() => ({
    normes: SCIENTIFIC_REFERENCES.filter(r => r.type === 'Norme internationale').length,
    articles: SCIENTIFIC_REFERENCES.filter(r => r.type === 'Publication à comité de lecture').length,
    guides: SCIENTIFIC_REFERENCES.filter(r => r.type === 'Guide technique').length,
    rapports: SCIENTIFIC_REFERENCES.filter(r => r.type === 'Rapport institutionnel / NIST').length,
    verified: SCIENTIFIC_REFERENCES.filter(r => r.verified).length,
  }), []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-slate-900/90 via-cyan-950/20 to-slate-900/90 rounded-2xl border border-cyan-500/20 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-cyan-950/80 border border-cyan-500/40">
              <BookOpen className="w-6 h-6 text-cyan-400" />
            </div>
            <span className="text-xs font-bold text-cyan-400 tracking-[0.2em] uppercase">Références Scientifiques & Normatives</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Sources & <span className="text-cyan-400">Bibliographie</span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            {SCIENTIFIC_REFERENCES.length} références normatives et scientifiques vérifiées, classées par type et module. 
            Standards ISO, IEC, AFNOR, articles IEEE et ouvrages de référence avec DOI et URLs officielles.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
            {[
              { label: 'Normes', value: stats.normes, color: 'text-emerald-400', bg: 'bg-emerald-950/40 border-emerald-500/20' },
              { label: 'Articles', value: stats.articles, color: 'text-cyan-400', bg: 'bg-cyan-950/40 border-cyan-500/20' },
              { label: 'Guides', value: stats.guides, color: 'text-blue-400', bg: 'bg-blue-950/40 border-blue-500/20' },
              { label: 'Rapports', value: stats.rapports, color: 'text-amber-400', bg: 'bg-amber-950/40 border-amber-500/20' },
              { label: 'Vérifiées', value: stats.verified, color: 'text-teal-400', bg: 'bg-teal-950/40 border-teal-500/20' },
            ].map(stat => (
              <div key={stat.label} className={`p-3 rounded-xl border text-center ${stat.bg}`}>
                <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
                <div className="text-xs text-slate-400 mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher par titre, auteur, citation courte, mot-clé…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/60 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-cyan-500/60 focus:ring-1 focus:ring-cyan-500/30 transition"
          />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          <span className="text-xs text-slate-500">Type :</span>
          {TYPES.map(t => (
            <button
              key={t}
              onClick={() => setSelectedType(t)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                selectedType === t
                  ? t === 'Tous' ? 'bg-cyan-950/60 border-cyan-500/50 text-cyan-300' : getTypeColor(t)
                  : 'bg-slate-900 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {t}
            </button>
          ))}
          <div className="w-px h-4 bg-slate-700 mx-1" />
          <span className="text-xs text-slate-500">Module :</span>
          {MODULES.map(m => (
            <button
              key={m}
              onClick={() => setSelectedModule(m)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition ${
                selectedModule === m
                  ? m === 'Tous' ? 'bg-slate-800 border-slate-600 text-slate-200' : `${MODULE_COLORS[m]} border-opacity-60`
                  : 'bg-slate-900 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Results */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Tag className="w-3.5 h-3.5" />
        <span>{filtered.length} référence{filtered.length !== 1 ? 's' : ''} {search ? 'trouvée' : 'affichée'}{filtered.length !== 1 ? 's' : ''}</span>
        {(search || selectedType !== 'Tous' || selectedModule !== 'Tous') && (
          <button
            onClick={() => { setSearch(''); setSelectedType('Tous'); setSelectedModule('Tous'); }}
            className="text-cyan-400 hover:text-cyan-300 underline ml-1"
          >Réinitialiser les filtres</button>
        )}
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
          <AlertCircle className="w-8 h-8" />
          <p>Aucune référence ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((ref, i) => {
            const isExpanded = expandedId === ref.id;
            return (
              <div
                key={ref.id}
                id={ref.id}
                className={`rounded-xl border transition-all overflow-hidden ${
                  isExpanded ? 'border-slate-600 bg-slate-900/80' : 'border-slate-700/50 bg-slate-900/50 hover:border-slate-600 hover:bg-slate-900/70'
                }`}
              >
                <button
                  className="w-full text-left p-4 flex items-start gap-4"
                  onClick={() => setExpandedId(isExpanded ? null : ref.id)}
                >
                  <div className="flex-shrink-0 text-slate-500 text-sm font-mono w-6 text-right mt-0.5">
                    {(i + 1).toString().padStart(2, '0')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getTypeColor(ref.type)}`}>
                        {ref.type}
                      </span>
                      {ref.verified && (
                        <span className="text-[10px] text-emerald-400 flex items-center gap-0.5">
                          ✓ Vérifiée
                        </span>
                      )}
                      {ref.modules.map(m => (
                        <span key={m} className={`text-[10px] px-1.5 py-0.5 rounded border ${MODULE_COLORS[m] || 'text-slate-400 border-slate-600'}`}>
                          {m}
                        </span>
                      ))}
                    </div>
                    <div className="text-sm font-bold text-white leading-snug mb-0.5">{ref.title}</div>
                    <div className="text-xs text-slate-400">{ref.authors} — <span className="text-slate-300">{ref.year}</span></div>
                    {!isExpanded && ref.keyTakeaways && (
                      <div className="text-xs text-slate-500 mt-1 line-clamp-1">{ref.keyTakeaways}</div>
                    )}
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2">
                    {ref.doiOrUrl && (
                      <a
                        href={ref.doiOrUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-800 transition"
                        title="Ouvrir la source"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {isExpanded
                      ? <ChevronDown className="w-4 h-4 text-slate-400" />
                      : <ChevronRight className="w-4 h-4 text-slate-500" />
                    }
                  </div>
                </button>

                {isExpanded && (
                  <div className="px-4 pb-5 pt-1 ml-10 space-y-3 border-t border-slate-800">
                    {ref.keyTakeaways && (
                      <div>
                        <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Points clés</div>
                        <p className="text-xs text-slate-300 leading-relaxed">{ref.keyTakeaways}</p>
                      </div>
                    )}
                    <div className="flex flex-wrap items-center gap-4 text-xs">
                      <div>
                        <span className="text-slate-500">Éditeur / Journal : </span>
                        <span className="text-slate-200">{ref.publisherOrJournal}</span>
                      </div>
                      {ref.doiOrUrl && (
                        <a
                          href={ref.doiOrUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-1 text-cyan-400 hover:text-cyan-300 transition"
                        >
                          <Globe className="w-3 h-3" />
                          {ref.doiOrUrl.startsWith('https://doi.org') ? `DOI: ${ref.doiOrUrl.replace('https://doi.org/', '')}` : 'Accès en ligne'}
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      )}
                      <div className="font-mono text-slate-400">
                        <span className="text-slate-500">Citation : </span>
                        <span className="text-slate-200">{ref.citationShort}</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* CTA */}
      <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-700/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-bold text-white text-sm flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" /> Note bibliographique
          </div>
          <div className="text-xs text-slate-400 mt-1 max-w-xl">
            Toutes les références sont vérifiées et correspondent à des publications réelles. Les DOI redirigent vers les éditeurs officiels. 
            Cette bibliographie suit les recommandations de citation IEEE et APA.
          </div>
        </div>
        <div className="flex gap-2">
          <Link to="/glossaire" className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-cyan-500/30 text-cyan-400 text-xs font-semibold hover:bg-cyan-950/30 transition">
            <BookOpen className="w-3.5 h-3.5" /> Glossaire
          </Link>
          <Link to="/etudes-de-cas" className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-cyan-600/20 border border-cyan-500/40 text-cyan-300 text-xs font-semibold hover:bg-cyan-600/30 transition">
            <Layers className="w-3.5 h-3.5" /> Études de Cas
          </Link>
        </div>
      </div>
    </div>
  );
};
