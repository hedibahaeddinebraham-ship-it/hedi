import React from 'react';
import { Link } from 'react-router-dom';
import { Activity, ShieldCheck } from 'lucide-react';
import { DownloadReportButton } from '../common/DownloadReportButton';

export const Footer: React.FC = () => {
  return (
    <footer className="w-full bg-slate-950 border-t border-slate-800/80 text-slate-400 text-xs">
      {/* Top Banner with Standards Icons */}
      <div className="border-b border-slate-800/60 py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 font-mono text-[11px]">
        <div className="flex items-center gap-2 text-slate-300">
          <ShieldCheck className="w-4 h-4 text-cyan-400" />
          <span className="font-semibold text-white">CONFORMITÉ NORMATIVE SCIENTIFIQUE :</span>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-slate-400">
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">ISO 50001:2018</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">ISO 20816-1/3</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">ISO 13374 (MIMOSA)</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">NF EN 13306</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">IEC 60812 (AMDEC)</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">IEC 62443 (Cyber)</span>
          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-cyan-300">SAE JA1011 (RCM)</span>
        </div>
      </div>

      {/* Main Content Columns */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Column 1: Project Identity */}
        <div>
          <div className="flex items-center gap-2 mb-3">
            <div className="p-1.5 rounded-md bg-cyan-950 text-cyan-400 border border-cyan-800">
              <Activity className="w-4 h-4" />
            </div>
            <span className="font-extrabold text-white text-sm tracking-wider font-mono">
              4H2M — MAINTENANCE 4.0
            </span>
          </div>
          <p className="text-slate-400 text-xs leading-relaxed mb-3">
            Portfolio numérique scientifique, technique et interactif consacré à l'étude approfondie des six grands axes de la maintenance moderne : fiabilité, IIoT, Lean TPM, maintenance prédictive, PHM et efficacité énergétique.
          </p>
          <div className="text-[10px] font-mono text-slate-400">
            Dernière mise à jour : <span className="text-cyan-400">Octobre 2026</span>
          </div>
        </div>

        {/* Column 2: The 6 Modules */}
        <div>
          <h4 className="text-white font-bold text-xs font-mono uppercase tracking-wider mb-3">
            Les Six Modules de Recherche
          </h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/module-1" className="hover:text-cyan-400 transition">
                M1 — Concepts de base & Fiabilité (FMDS)
              </Link>
            </li>
            <li>
              <Link to="/module-2" className="hover:text-cyan-400 transition">
                M2 — Maintenance 4.0 & GMAO 4.0 (IIoT)
              </Link>
            </li>
            <li>
              <Link to="/module-3" className="hover:text-cyan-400 transition">
                M3 — Lean Maintenance : TPM, RCM, 5S
              </Link>
            </li>
            <li>
              <Link to="/module-4" className="hover:text-cyan-400 transition">
                M4 — Maintenance Prédictive & FFT
              </Link>
            </li>
            <li>
              <Link to="/module-5" className="hover:text-cyan-400 transition">
                M5 — Prognostics & Health Management (PHM)
              </Link>
            </li>
            <li>
              <Link to="/module-6" className="hover:text-cyan-400 transition">
                M6 — Management Énergétique ISO 50001
              </Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Case Studies & Tools */}
        <div>
          <h4 className="text-white font-bold text-xs font-mono uppercase tracking-wider mb-3">
            Outils & Études de Cas
          </h4>
          <ul className="space-y-1.5 text-xs">
            <li>
              <Link to="/etudes-de-cas#case-motor-55kw" className="hover:text-cyan-400 transition">
                Cas 1 : Moto-ventilateur 55 kW (BPFI)
              </Link>
            </li>
            <li>
              <Link to="/etudes-de-cas#case-oee-line" className="hover:text-cyan-400 transition">
                Cas 2 : Ligne automatisée TRS & Pareto
              </Link>
            </li>
            <li>
              <Link to="/etudes-de-cas#case-energy-iso50001" className="hover:text-cyan-400 transition">
                Cas 3 : Centrale air comprimé ISO 50001
              </Link>
            </li>
            <li>
              <Link to="/calculateurs" className="hover:text-cyan-400 transition text-cyan-300">
                Simulateurs & Calculateurs Interactifs
              </Link>
            </li>
            <li>
              <Link to="/glossaire" className="hover:text-cyan-400 transition">
                Glossaire Technique Bilingue FR / EN
              </Link>
            </li>
            <li>
              <Link to="/bibliographie" className="hover:text-cyan-400 transition">
                Sources Scientifiques & DOIs
              </Link>
            </li>
            <li>
              <Link to="/createurs" className="hover:text-cyan-400 transition">
                Créateurs
              </Link>
            </li>
            <li>
              <DownloadReportButton variant="footer" />
            </li>
            <li>
              <button
                type="button"
                onClick={() => window.dispatchEvent(new CustomEvent('open-4h2m-welcome'))}
                className="hover:text-cyan-400 transition text-left"
              >
                Revoir l'introduction
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Multidisciplinary Team */}
        <div>
          <h4 className="text-white font-bold text-xs font-mono uppercase tracking-wider mb-3">
            Équipe de Conception du Projet
          </h4>
          <ul className="space-y-1.5 text-[11px] text-slate-400 font-mono">
            <li>• Ingénieur expert en fiabilité & maintenance prédictive</li>
            <li>• Chercheur Industrie 4.0, GMAO & IA</li>
            <li>• Auditeur en management énergétique ISO 50001</li>
            <li>• Développeur Full-Stack Senior (React / TypeScript)</li>
            <li>• Designer UI/UX spécialisé en interfaces scientifiques</li>
          </ul>
        </div>
      </div>

      {/* Scientific disclaimer bar */}
      <div className="border-t border-slate-900 py-4 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-[10px] font-mono text-slate-400 text-center sm:text-left">
        <div>
          © 2026 Portfolio Scientifique — Maintenance Industrielle 4.0. Tous droits réservés.
        </div>
        <div className="text-slate-400">
          Avertissement : Les données simulées et modèles mathématiques sont explicitement documentés comme outils pédagogiques et d'ingénierie.
        </div>
      </div>
    </footer>
  );
};
