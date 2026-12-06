import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Activity, 
  ChevronDown, 
  Search, 
  Bookmark, 
  Menu, 
  X, 
  Cpu, 
  Layers, 
  Compass, 
  Sliders, 
  HeartPulse, 
  Zap,
  Users
} from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { useFavorites } from '../../context/FavoritesContext';

interface NavbarProps {
  onOpenSearch: () => void;
  onOpenFavorites: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSearch, onOpenFavorites }) => {
  const [modulesDropdownOpen, setModulesDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const { favorites } = useFavorites();

  const MODULES_MENU = [
    { num: '01', title: 'Concepts & Fiabilité (FMDS, MTBF, AMDEC)', path: '/module-1', icon: <Cpu className="w-4 h-4 text-cyan-400" /> },
    { num: '02', title: 'Maintenance 4.0 & GMAO (IIoT, SCADA, Cloud)', path: '/module-2', icon: <Layers className="w-4 h-4 text-blue-400" /> },
    { num: '03', title: 'Lean Maintenance & TPM (TRS, RCM, 5S)', path: '/module-3', icon: <Compass className="w-4 h-4 text-indigo-400" /> },
    { num: '04', title: 'Maintenance Prédictive (Vibrations, FFT, MCSA)', path: '/module-4', icon: <Sliders className="w-4 h-4 text-amber-400" /> },
    { num: '05', title: 'PHM & Santé (Health Index, RUL, IA)', path: '/module-5', icon: <HeartPulse className="w-4 h-4 text-teal-400" /> },
    { num: '06', title: 'Management Énergétique ISO 50001 & Moteurs', path: '/module-6', icon: <Zap className="w-4 h-4 text-emerald-400" /> },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-slate-950/85 border-b border-cyan-500/20 text-slate-100 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo */}
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="p-2 rounded-lg bg-cyan-950/80 border border-cyan-500/40 text-cyan-400 group-hover:border-cyan-400 transition shadow-sm shadow-cyan-950">
            <Activity className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-black px-1.5 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                4H2M
              </span>
              <span className="font-extrabold text-base tracking-wider text-white group-hover:text-cyan-300 transition">
                MAINTENANCE <span className="text-cyan-400">4.0</span>
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" title="Système Opérationnel" />
            </div>
            <span className="text-[10px] font-mono text-slate-400 block -mt-0.5 tracking-tight">
              PORTFOLIO SCIENTIFIQUE & INDUSTRIEL
            </span>
          </div>
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden lg:flex items-center gap-1 text-xs font-medium">
          <Link
            to="/"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Accueil
          </Link>

          {/* Modules Dropdown */}
          <div className="relative">
            <button
              onClick={() => setModulesDropdownOpen(!modulesDropdownOpen)}
              onMouseEnter={() => setModulesDropdownOpen(true)}
              className={`flex items-center gap-1 px-3 py-1.5 rounded-lg transition ${
                location.pathname.startsWith('/module')
                  ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60'
                  : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
              }`}
            >
              <span>Les Six Modules</span>
              <ChevronDown className="w-3.5 h-3.5 text-cyan-400" />
            </button>

            {modulesDropdownOpen && (
              <div
                onMouseLeave={() => setModulesDropdownOpen(false)}
                className="absolute left-0 mt-1 w-80 rounded-xl bg-slate-900 border border-slate-700/80 p-2 shadow-2xl z-50 backdrop-blur-md animate-fadeIn"
              >
                <div className="text-[10px] font-mono text-cyan-400 uppercase px-3 py-1 font-bold border-b border-slate-800 mb-1">
                  Axes d'Étude Approfondie
                </div>
                {MODULES_MENU.map((m) => (
                  <Link
                    key={m.num}
                    to={m.path}
                    onClick={() => setModulesDropdownOpen(false)}
                    className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-slate-800/80 text-slate-200 transition group"
                  >
                    <span className="p-1.5 rounded-md bg-slate-950 border border-slate-800 shrink-0">
                      {m.icon}
                    </span>
                    <div className="overflow-hidden">
                      <span className="text-[10px] font-mono text-cyan-400 font-bold block">
                        MODULE {m.num}
                      </span>
                      <span className="text-xs font-medium text-slate-200 group-hover:text-cyan-300 transition truncate block">
                        {m.title}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <Link
            to="/calculateurs"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/calculateurs') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Simulateurs
          </Link>

          <Link
            to="/etudes-de-cas"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/etudes-de-cas') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Études de Cas
          </Link>

          <Link
            to="/gmao"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/gmao') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            GMAO 4.0
          </Link>

          <Link
            to="/ai-assistant"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/ai-assistant') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            4H2M AI
          </Link>

          <Link
            to="/glossaire"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/glossaire') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Glossaire FR/EN
          </Link>

          <Link
            to="/bibliographie"
            className={`px-3 py-1.5 rounded-lg transition ${
              isActive('/bibliographie') ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-700/60' : 'text-slate-300 hover:text-white hover:bg-slate-800/60'
            }`}
          >
            Sources & Normes
          </Link>
        </nav>

        {/* Right Tools Bar */}
        <div className="flex items-center gap-2">
          {/* Quick Search Button */}
          <button
            onClick={onOpenSearch}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700/80 text-xs transition"
            title="Recherche globale (Ctrl+K)"
          >
            <Search className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">Recherche</span>
            <kbd className="hidden md:inline text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800">
              Ctrl+K
            </kbd>
          </button>

          {/* Favorites Button */}
          <button
            onClick={onOpenFavorites}
            className="relative p-2 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border border-slate-700/80 transition"
            title="Consulter les favoris"
          >
            <Bookmark className="w-4 h-4" />
            {favorites.length > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-cyan-500 text-slate-950 text-[10px] font-bold font-mono">
                {favorites.length}
              </span>
            )}
          </button>

          {/* Creators / Team Button */}
          <Link
            to="/createurs"
            aria-label="Les créateurs / The team"
            title="Les créateurs / The team"
            className={`p-2 rounded-lg border transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${
              isActive('/createurs')
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/60'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-cyan-400 border-slate-700/80'
            }`}
          >
            <Users className="w-4 h-4" />
          </Link>

          {/* Theme Toggle Button */}
          <ThemeToggle />

          {/* Mobile Menu Hamburger */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg bg-slate-900 text-slate-300 hover:text-white border border-slate-800"
            aria-label="Ouvrir le menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-800 bg-slate-950/95 p-4 space-y-2 animate-fadeIn">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
          >
            Accueil
          </Link>
          <div className="pt-2 pb-1 border-t border-slate-800 text-[11px] font-mono text-cyan-400 uppercase font-bold">
            Les Six Modules
          </div>
          {MODULES_MENU.map((m) => (
            <Link
              key={m.num}
              to={m.path}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs text-slate-300 hover:bg-slate-800"
            >
              <span className="font-mono text-cyan-400 font-bold">M{m.num}</span>
              <span>{m.title}</span>
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-800 space-y-1">
            <Link
              to="/calculateurs"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
            >
              Simulateurs & Calculateurs
            </Link>
            <Link
              to="/etudes-de-cas"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
            >
              Études de Cas Industrielles
            </Link>
            <Link
              to="/glossaire"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
            >
              Glossaire Technique Bilingue
            </Link>
            <Link
              to="/bibliographie"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800"
            >
              Sources & Bibliographie
            </Link>
            <Link
              to="/createurs"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-200 hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <Users className="w-4 h-4 text-cyan-400" />
              <span>Les créateurs / The team</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
