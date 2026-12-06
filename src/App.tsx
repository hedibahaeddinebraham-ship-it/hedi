import React, { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { ReadingProgress } from './components/common/ReadingProgress';
import { GlobalSearchModal } from './components/common/GlobalSearchModal';
import { FavoritesDrawer } from './components/common/FavoritesDrawer';
import { AIAssistantWidget } from './components/ai/AIAssistantWidget';
import { FirstVisitModal } from './components/common/FirstVisitModal';

// Lazy load pages for better performance
const Home = lazy(() => import('./pages/Home').then(m => ({ default: m.Home })));
const Module1Basics = lazy(() => import('./pages/Module1Basics').then(m => ({ default: m.Module1Basics })));
const Module2Industry40 = lazy(() => import('./pages/Module2Industry40').then(m => ({ default: m.Module2Industry40 })));
const Module3LeanTPM = lazy(() => import('./pages/Module3LeanTPM').then(m => ({ default: m.Module3LeanTPM })));
const Module4Predictive = lazy(() => import('./pages/Module4Predictive').then(m => ({ default: m.Module4Predictive })));
const Module5PHM = lazy(() => import('./pages/Module5PHM').then(m => ({ default: m.Module5PHM })));
const Module6Energy = lazy(() => import('./pages/Module6Energy').then(m => ({ default: m.Module6Energy })));
const Calculateurs = lazy(() => import('./pages/Calculateurs').then(m => ({ default: m.Calculateurs })));
const Glossaire = lazy(() => import('./pages/Glossaire').then(m => ({ default: m.Glossaire })));
const EtudesDeCas = lazy(() => import('./pages/EtudesDeCas').then(m => ({ default: m.EtudesDeCas })));
const Bibliographie = lazy(() => import('./pages/Bibliographie').then(m => ({ default: m.Bibliographie })));
const AIAssistant = lazy(() => import('./pages/AIAssistant').then(m => ({ default: m.AIAssistant })));
const CMMS = lazy(() => import('./pages/CMMS').then(m => ({ default: m.CMMS })));
const Createurs = lazy(() => import('./pages/Createurs').then(m => ({ default: m.Createurs })));

const LoadingFallback: React.FC = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="flex flex-col items-center gap-4">
      <div className="w-12 h-12 rounded-full border-2 border-cyan-500/30 border-t-cyan-400 animate-spin" />
      <p className="text-slate-400 text-sm font-medium tracking-wider">Chargement du module…</p>
    </div>
  </div>
);

const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [searchOpen, setSearchOpen] = useState(false);
  const [favoritesOpen, setFavoritesOpen] = useState(false);

  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, []);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-300">
      <ReadingProgress />
      <Navbar onOpenSearch={() => setSearchOpen(true)} onOpenFavorites={() => setFavoritesOpen(true)} />
      <main className="bg-grid-pattern min-h-screen">
        <Suspense fallback={<LoadingFallback />}>
          {children}
        </Suspense>
      </main>
      <Footer />
      <GlobalSearchModal isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
      <FavoritesDrawer isOpen={favoritesOpen} onClose={() => setFavoritesOpen(false)} />
      <FirstVisitModal />
      <AIAssistantWidget />
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <FavoritesProvider>
        <BrowserRouter basename={import.meta.env.BASE_URL}>
          <Layout>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/module-1" element={<Module1Basics />} />
              <Route path="/module-2" element={<Module2Industry40 />} />
              <Route path="/module-3" element={<Module3LeanTPM />} />
              <Route path="/module-4" element={<Module4Predictive />} />
              <Route path="/module-5" element={<Module5PHM />} />
              <Route path="/module-6" element={<Module6Energy />} />
              <Route path="/calculateurs" element={<Calculateurs />} />
              <Route path="/etudes-de-cas" element={<EtudesDeCas />} />
              <Route path="/glossaire" element={<Glossaire />} />
              <Route path="/bibliographie" element={<Bibliographie />} />
              <Route path="/ai-assistant" element={<AIAssistant />} />
              <Route path="/gmao" element={<CMMS />} />
              <Route path="/createurs" element={<Createurs />} />
              <Route path="*" element={
                <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4 text-center px-4">
                  <span className="text-8xl font-black text-slate-700">404</span>
                  <h2 className="text-2xl font-bold text-cyan-400">Page non trouvée</h2>
                  <p className="text-slate-400">Ce module n'existe pas ou a été déplacé.</p>
                  <a href="/" className="mt-4 px-6 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg font-semibold transition">Retour à l'accueil</a>
                </div>
              } />
            </Routes>
          </Layout>
        </BrowserRouter>
      </FavoritesProvider>
    </ThemeProvider>
  );
}

export default App;
