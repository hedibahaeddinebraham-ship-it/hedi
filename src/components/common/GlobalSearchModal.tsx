import React, { useState, useEffect } from 'react';
import { Search, X, BookOpen, Calculator, Layers, FileText, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GLOSSARY_TERMS } from '../../data/glossary';
import { CASE_STUDIES } from '../../data/caseStudies';
import { SCIENTIFIC_REFERENCES } from '../../data/references';

interface SearchItem {
  id: string;
  title: string;
  category: 'Module' | 'Simulateur' | 'Étude de cas' | 'Glossaire' | 'Source';
  snippet: string;
  path: string;
}

const STATIC_SEARCH_ITEMS: SearchItem[] = [
  { id: 'm1', title: 'Module 1 : Concepts de base sur la maintenance', category: 'Module', snippet: 'AFNOR NF EN 13306, FMDS, AMDEC, MTBF, MTTR, Disponibilité intrinsèque et LCC', path: '/module-1' },
  { id: 'm2', title: 'Module 2 : Maintenance 4.0 et GMAO 4.0', category: 'Module', snippet: 'IIoT, Capteurs intelligents, SCADA, Edge, Cloud, Jumeaux numériques, Cybersécurité IEC 62443', path: '/module-2' },
  { id: 'm3', title: 'Module 3 : Lean Maintenance — TPM, RCM, Lean Six Sigma et 5S', category: 'Module', snippet: '8 piliers TPM, TRS/OEE, SAE JA1011 RCM, DMAIC, Pareto 80/20, Ishikawa 6M et 5S', path: '/module-3' },
  { id: 'm4', title: 'Module 4 : Concepts de la maintenance prédictive', category: 'Module', snippet: 'Vibrations ISO 20816, FFT, Kurtosis, MCSA, thermographie, fréquences BPFO/BPFI', path: '/module-4' },
  { id: 'm5', title: 'Module 5 : PHM — Prognostics and Health Management', category: 'Module', snippet: 'ISO 13374, Health Index HI(t), RUL stochastique, modèles IA et matrice de criticité', path: '/module-5' },
  { id: 'm6', title: 'Module 6 : Management énergétique et norme ISO 50001', category: 'Module', snippet: 'Cycle PDCA, UES/SEU, EnPI/SER, rendement moteur IE1-IE4, compresseur d’air, fuites', path: '/module-6' },
  { id: 'calc-hub', title: 'Hub Simulateurs & Calculateurs Interactifs', category: 'Simulateur', snippet: 'Tous les calculateurs : MTBF/MTTR, TRS/OEE, FFT, BPFO/BPFI, RUL, ISO 50001, LCC', path: '/calculateurs' },
  { id: 'cases-hub', title: 'Études de Cas Industrielles', category: 'Étude de cas', snippet: 'Moteur 55 kW, Ligne de conditionnement TRS, Centrale air comprimé 250 kW', path: '/etudes-de-cas' },
  { id: 'biblio', title: 'Bibliographie & Normes Scientifiques', category: 'Source', snippet: 'Normes officielles ISO, CEI, AFNOR, NIST et articles avec DOI vérifiables', path: '/bibliographie' },
  { id: 'glossary', title: 'Glossaire Technique Bilingue Français - Anglais', category: 'Glossaire', snippet: 'Plus de 50 acronymes et définitions normatives avec formules mathématiques', path: '/glossaire' },
];

export const GlobalSearchModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        // open or close
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Filter items
  const cleanQ = query.trim().toLowerCase();

  const results: SearchItem[] = [];

  if (cleanQ.length > 1) {
    // Search in static modules & tools
    STATIC_SEARCH_ITEMS.forEach(item => {
      if (item.title.toLowerCase().includes(cleanQ) || item.snippet.toLowerCase().includes(cleanQ)) {
        results.push(item);
      }
    });

    // Search in glossary
    GLOSSARY_TERMS.forEach(g => {
      if (
        g.termFr.toLowerCase().includes(cleanQ) ||
        g.termEn.toLowerCase().includes(cleanQ) ||
        g.acronym?.toLowerCase().includes(cleanQ) ||
        g.definition.toLowerCase().includes(cleanQ)
      ) {
        results.push({
          id: `gloss-${g.id}`,
          title: `${g.acronym ? `[${g.acronym}] ` : ''}${g.termFr} (${g.termEn})`,
          category: 'Glossaire',
          snippet: g.definition.slice(0, 100) + '...',
          path: `/glossaire#${g.id}`
        });
      }
    });

    // Search in case studies
    CASE_STUDIES.forEach(c => {
      if (c.title.toLowerCase().includes(cleanQ) || c.equipment.toLowerCase().includes(cleanQ) || c.problemStatement.toLowerCase().includes(cleanQ)) {
        results.push({
          id: `case-${c.id}`,
          title: c.title,
          category: 'Étude de cas',
          snippet: c.problemStatement.slice(0, 100) + '...',
          path: `/etudes-de-cas#${c.id}`
        });
      }
    });

    // Search in references
    SCIENTIFIC_REFERENCES.forEach(r => {
      if (r.title.toLowerCase().includes(cleanQ) || r.authors.toLowerCase().includes(cleanQ) || r.citationShort.toLowerCase().includes(cleanQ)) {
        results.push({
          id: `ref-${r.id}`,
          title: `${r.citationShort} — ${r.title}`,
          category: 'Source',
          snippet: r.keyTakeaways.slice(0, 100) + '...',
          path: `/bibliographie#${r.id}`
        });
      }
    });
  }

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-start justify-center pt-20 px-4 animate-fadeIn">
      <div className="w-full max-w-2xl bg-slate-900 border border-cyan-500/40 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[75vh]">
        {/* Search Input Bar */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950/60">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            placeholder="Rechercher une notion, formule, capteur, norme (ex: MTBF, FFT, BPFI, ISO 50001, TRS)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent border-none text-white text-sm focus:outline-none placeholder:text-slate-500 font-sans"
          />
          <button
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Results List */}
        <div className="p-3 overflow-y-auto space-y-1 divide-y divide-slate-800/40">
          {cleanQ.length <= 1 ? (
            <div className="p-6 text-center text-slate-400 text-xs font-mono">
              <span>Tapez au moins 2 caractères pour explorer les 6 modules, indicateurs et sources scientifiques.</span>
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {['MTBF', 'TRS / OEE', 'Vibration RMS', 'BPFI', 'ISO 50001', 'AMDEC', 'PHM'].map(tag => (
                  <button
                    key={tag}
                    onClick={() => setQuery(tag)}
                    className="px-2 py-1 rounded bg-slate-800 text-cyan-300 text-[11px] font-mono hover:bg-slate-700"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-xs font-mono">
              Aucun résultat scientifique ne correspond à "{query}".
            </div>
          ) : (
            results.slice(0, 15).map((item) => (
              <div
                key={item.id}
                onClick={() => handleSelect(item.path)}
                className="p-3 rounded-lg hover:bg-slate-800/70 cursor-pointer transition flex items-center justify-between gap-3 group"
              >
                <div className="overflow-hidden">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[10px] font-mono uppercase px-1.5 py-0.2 rounded font-bold bg-cyan-950 text-cyan-300 border border-cyan-800/60">
                      {item.category}
                    </span>
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition truncate">
                      {item.title}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400 line-clamp-1">
                    {item.snippet}
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition shrink-0" />
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        <div className="p-3 bg-slate-950 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex justify-between items-center">
          <span>{results.length} résultat(s) trouvé(s)</span>
          <span>Échap pour fermer</span>
        </div>
      </div>
    </div>
  );
};
