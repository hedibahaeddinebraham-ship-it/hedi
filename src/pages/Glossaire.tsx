import React, { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Search,
  Filter,
  ChevronRight,
  ArrowUpRight,
  Tag,
  AlertCircle
} from 'lucide-react';
import { GLOSSARY_TERMS } from '../data/glossary';

const CATEGORIES = ['Tous', ...Array.from(new Set(GLOSSARY_TERMS.map(t => t.category))).sort()];

const CATEGORY_COLORS: Record<string, string> = {
  'Fiabilité': 'text-cyan-400 bg-cyan-950/50 border-cyan-500/30',
  'Industrie 4.0': 'text-blue-400 bg-blue-950/50 border-blue-500/30',
  'Lean Maintenance': 'text-indigo-400 bg-indigo-950/50 border-indigo-500/30',
  'Prédictif & Signal': 'text-amber-400 bg-amber-950/50 border-amber-500/30',
  'PHM': 'text-teal-400 bg-teal-950/50 border-teal-500/30',
  'Énergie ISO 50001': 'text-emerald-400 bg-emerald-950/50 border-emerald-500/30',
};

const getCatColor = (cat: string) => CATEGORY_COLORS[cat] || 'text-slate-400 bg-slate-800/50 border-slate-600/30';

export const Glossaire: React.FC = () => {
  const { hash } = useLocation();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [lastHash, setLastHash] = useState<string>('');

  const targetId = hash.replace(/^#/, '');
  if (hash !== lastHash) {
    setLastHash(hash);
    if (targetId && GLOSSARY_TERMS.some(t => t.id === targetId)) {
      setSelectedCategory('Tous');
      setSearch('');
      setExpandedId(targetId);
    }
  }

  useEffect(() => {
    if (!targetId || !GLOSSARY_TERMS.some(t => t.id === targetId)) return;
    const timer = setTimeout(() => {
      document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => clearTimeout(timer);
  }, [targetId]);

  const filtered = useMemo(() => {
    return GLOSSARY_TERMS.filter(term => {
      const matchCat = selectedCategory === 'Tous' || term.category === selectedCategory;
      const q = search.toLowerCase();
      const matchSearch = !q || 
        term.acronym?.toLowerCase().includes(q) ||
        term.termFr.toLowerCase().includes(q) ||
        term.termEn.toLowerCase().includes(q) ||
        term.definition.toLowerCase().includes(q) ||
        term.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [search, selectedCategory]);

  const grouped = useMemo(() => {
    const groups: Record<string, typeof GLOSSARY_TERMS> = {};
    filtered.forEach(t => {
      if (!groups[t.category]) groups[t.category] = [];
      groups[t.category].push(t);
    });
    return groups;
  }, [filtered]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="relative bg-gradient-to-br from-slate-900/90 via-purple-950/20 to-slate-900/90 rounded-2xl border border-purple-500/20 p-8 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-30 rounded-2xl" />
        <div className="relative">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2.5 rounded-xl bg-purple-950/80 border border-purple-500/40">
              <BookOpen className="w-6 h-6 text-purple-400" />
            </div>
            <span className="text-xs font-bold text-purple-400 tracking-[0.2em] uppercase">Référentiel Terminologique</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white mb-2">
            Glossaire Technique <span className="text-purple-400">FR / EN</span>
          </h1>
          <p className="text-slate-400 max-w-2xl text-sm leading-relaxed">
            {GLOSSARY_TERMS.length} termes techniques bilingues couvrant la fiabilité (FMDS), la maintenance 4.0, le lean, 
            le prédictif, le PHM et le management énergétique. Définitions normatives avec références standardisées.
          </p>
          <div className="flex flex-wrap gap-3 mt-4">
            {Object.entries(CATEGORY_COLORS).map(([cat, color]) => (
              <span key={cat} className={`px-2.5 py-1 text-[11px] font-semibold rounded-full border ${color}`}>{cat}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Rechercher un terme, un acronyme, une définition…"
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/60 text-slate-200 text-sm placeholder-slate-500 focus:outline-none focus:border-purple-500/60 focus:ring-1 focus:ring-purple-500/30 transition"
          />
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <Filter className="w-4 h-4 text-slate-400 flex-shrink-0" />
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                selectedCategory === cat
                  ? cat === 'Tous'
                    ? 'bg-purple-950/60 border-purple-500/50 text-purple-300'
                    : getCatColor(cat)
                  : 'bg-slate-900 border-slate-700/50 text-slate-400 hover:text-slate-200 hover:border-slate-600'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results count */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Tag className="w-3.5 h-3.5" />
        <span>{filtered.length} terme{filtered.length !== 1 ? 's' : ''} {search ? 'trouvé' : 'affiché'}{filtered.length !== 1 ? 's' : ''}</span>
        {search && (
          <button onClick={() => setSearch('')} className="text-purple-400 hover:text-purple-300 underline ml-1">Effacer</button>
        )}
      </div>

      {/* Glossary — Grouped by Category */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-slate-500 gap-3">
          <AlertCircle className="w-8 h-8" />
          <p>Aucun terme ne correspond à votre recherche.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([category, terms]) => (
            <section key={category}>
              <div className="flex items-center gap-3 mb-4">
                <span className={`px-3 py-1 text-xs font-bold rounded-full border ${getCatColor(category)}`}>
                  {category}
                </span>
                <span className="text-xs text-slate-500">{terms.length} terme{terms.length !== 1 ? 's' : ''}</span>
                <div className="flex-1 h-px bg-slate-800" />
              </div>
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {terms.map(term => {
                  const isExpanded = expandedId === term.id;
                  const catColor = getCatColor(term.category);
                  return (
                    <div
                      key={term.id}
                      id={term.id}
                      className={`rounded-xl border transition-all overflow-hidden cursor-pointer ${
                        isExpanded
                          ? `${catColor.split(' ').slice(1).join(' ')} border-opacity-60`
                          : 'bg-slate-900/60 border-slate-700/50 hover:border-slate-600 hover:bg-slate-800/50'
                      }`}
                      onClick={() => setExpandedId(isExpanded ? null : term.id)}
                    >
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1 min-w-0">
                            {term.acronym && (
                              <div className={`font-black text-lg ${catColor.split(' ')[0]} leading-none mb-1`}>
                                {term.acronym}
                              </div>
                            )}
                            <div className="text-sm font-semibold text-white leading-tight">{term.termFr}</div>
                            <div className="text-xs text-slate-400 italic mt-0.5">{term.termEn}</div>
                          </div>
                          <ChevronRight className={`w-4 h-4 flex-shrink-0 text-slate-500 transition-transform mt-1 ${isExpanded ? 'rotate-90' : ''}`} />
                        </div>

                        {!isExpanded && (
                          <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">{term.definition}</p>
                        )}
                      </div>

                      {isExpanded && (
                        <div className="px-4 pb-4 space-y-3 border-t border-slate-700/40 pt-3">
                          <p className="text-xs text-slate-300 leading-relaxed">{term.definition}</p>
                          {term.formula && (
                            <div className="font-mono text-xs text-cyan-300 bg-slate-950/80 px-3 py-2 rounded-lg border border-cyan-900/40">
                              {term.formula}
                            </div>
                          )}
                          {term.standardReference && (
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                              <BookOpen className="w-3 h-3 flex-shrink-0" />
                              <span>Référence : <span className="text-slate-200 font-medium">{term.standardReference}</span></span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Footer CTA */}
      <div className="p-6 rounded-xl bg-slate-900/50 border border-slate-700/40 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="font-bold text-white text-sm">Approfondir les concepts</div>
          <div className="text-xs text-slate-400 mt-0.5">Explorez les modules pour le contexte scientifique complet et les simulateurs associés.</div>
        </div>
        <div className="flex gap-2">
          <Link to="/bibliographie" className="flex items-center gap-1.5 px-4 py-2 rounded-lg border border-purple-500/30 text-purple-400 text-xs font-semibold hover:bg-purple-950/30 transition">
            <BookOpen className="w-3.5 h-3.5" /> Sources & Normes
          </Link>
          <Link to="/calculateurs" className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-purple-600/20 border border-purple-500/40 text-purple-300 text-xs font-semibold hover:bg-purple-600/30 transition">
            Simulateurs <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    </div>
  );
};
