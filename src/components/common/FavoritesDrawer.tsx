import React from 'react';
import { X, Bookmark, Trash2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../../context/FavoritesContext';

export const FavoritesDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const { favorites, removeFavorite } = useFavorites();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const handleNavigate = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end animate-fadeIn">
      <div className="w-full max-w-sm bg-slate-900 border-l border-slate-800 h-full p-5 shadow-2xl flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
            <div className="flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                Favoris & Fiches Enregistrées
              </h4>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* List */}
          <div className="space-y-2 overflow-y-auto max-h-[75vh]">
            {favorites.length === 0 ? (
              <div className="py-12 text-center text-slate-400 text-xs font-mono">
                <Bookmark className="w-8 h-8 text-slate-700 mx-auto mb-2 opacity-50" />
                <p>Aucun favori enregistré pour le moment.</p>
                <p className="text-[10px] text-slate-400 mt-1">
                  Cliquez sur l'icône signet dans les fiches techniques pour les retrouver ici.
                </p>
              </div>
            ) : (
              favorites.map((fav) => (
                <div
                  key={fav.id}
                  className="p-3 rounded-lg bg-slate-950 border border-slate-800 hover:border-cyan-500/40 transition flex items-center justify-between group"
                >
                  <div
                    onClick={() => handleNavigate(fav.path)}
                    className="cursor-pointer overflow-hidden grow pr-2"
                  >
                    <span className="text-[10px] font-mono text-cyan-400 block uppercase">
                      {fav.category}
                    </span>
                    <span className="text-xs font-bold text-white group-hover:text-cyan-300 transition truncate block">
                      {fav.title}
                    </span>
                  </div>

                  <button
                    onClick={() => removeFavorite(fav.id)}
                    className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition shrink-0"
                    title="Supprimer du favori"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex justify-between">
          <span>Stockage local (LocalStorage)</span>
          <span>{favorites.length} élément(s)</span>
        </div>
      </div>
    </div>
  );
};
