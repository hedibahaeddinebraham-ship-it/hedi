import React, { useState } from 'react';
import { ShieldCheck, AlertTriangle, AlertOctagon, Wrench, ChevronRight, Activity } from 'lucide-react';

interface FleetAsset {
  id: string;
  name: string;
  category: string;
  healthIndex: number;
  status: 'Optimal' | 'Dégradé' | 'Critique';
  vibrationRms: number;
  temperature: number;
  rulHours: number;
  probScore: number; // 1 to 5
  sevScore: number; // 1 to 5
  recommendedAction: string;
}

const FLEET_ASSETS: FleetAsset[] = [
  {
    id: 'CNC-MTR-01',
    name: 'Moteur Broche CNC 5-Axes',
    category: 'Usinage précision',
    healthIndex: 48,
    status: 'Dégradé',
    vibrationRms: 5.8,
    temperature: 84.5,
    rulHours: 340,
    probScore: 4,
    sevScore: 4,
    recommendedAction: 'Remplacement roulement avant sous 8 jours (défaut BPFI).'
  },
  {
    id: 'COMP-AIR-02',
    name: 'Compresseur à vis n°2 (90 kW)',
    category: 'Fluides / Air comprimé',
    healthIndex: 76,
    status: 'Optimal',
    vibrationRms: 2.4,
    temperature: 71.0,
    rulHours: 1850,
    probScore: 2,
    sevScore: 3,
    recommendedAction: 'Surveillance de la dérive EnPI ISO 50001. Vidange huile programmée.'
  },
  {
    id: 'PMP-CHIM-03',
    name: 'Pompe centrifuge acide sulfurique',
    category: 'Chimie / Seveso',
    healthIndex: 22,
    status: 'Critique',
    vibrationRms: 7.4,
    temperature: 92.0,
    rulHours: 36,
    probScore: 5,
    sevScore: 5,
    recommendedAction: 'Arrêt immédiat requis pour réfection garniture et palier.'
  },
  {
    id: 'VENT-EXT-01',
    name: 'Ventilateur d’extraction four',
    category: 'Thermique / Aéraulique',
    healthIndex: 94,
    status: 'Optimal',
    vibrationRms: 1.6,
    temperature: 58.0,
    rulHours: 8200,
    probScore: 1,
    sevScore: 2,
    recommendedAction: 'Fonctionnement nominal. Prochaine visite dans 6 mois.'
  }
];

export const PHMFleetDashboard: React.FC = () => {
  const [selectedAsset, setSelectedAsset] = useState<FleetAsset>(FLEET_ASSETS[0]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Supervision PHM Multi-Équipements & Matrice de Risque
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Tableau de Bord Santé Équipements & Matrice de Criticité 5×5
          </h4>
        </div>
        <span className="text-xs font-mono px-2.5 py-1 rounded bg-slate-950 text-cyan-300 border border-slate-800">
          Fusion Multisource • ISO 13374
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fleet Asset Cards */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono text-slate-400 uppercase tracking-wider mb-2">
            Flotte d'actifs sous surveillance continue :
          </div>

          {FLEET_ASSETS.map((asset) => {
            const isSelected = selectedAsset.id === asset.id;
            return (
              <div
                key={asset.id}
                onClick={() => setSelectedAsset(asset)}
                className={`p-3.5 rounded-xl border cursor-pointer transition flex items-center justify-between ${
                  isSelected
                    ? 'bg-slate-850 border-cyan-400 ring-1 ring-cyan-400 shadow-md'
                    : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    asset.status === 'Optimal' ? 'bg-emerald-950 text-emerald-400' :
                    asset.status === 'Dégradé' ? 'bg-amber-950 text-amber-400' :
                    'bg-rose-950 text-rose-400 animate-pulse'
                  }`}>
                    {asset.status === 'Optimal' ? <ShieldCheck className="w-5 h-5" /> :
                     asset.status === 'Dégradé' ? <AlertTriangle className="w-5 h-5" /> :
                     <AlertOctagon className="w-5 h-5" />}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white">{asset.name}</span>
                      <span className="text-[10px] font-mono text-slate-400">({asset.id})</span>
                    </div>
                    <div className="flex items-center gap-3 text-xs font-mono text-slate-400 mt-1">
                      <span>HI : <strong className={asset.healthIndex > 70 ? 'text-emerald-400' : asset.healthIndex > 40 ? 'text-amber-400' : 'text-rose-400'}>{asset.healthIndex}%</strong></span>
                      <span>v_RMS : <strong className="text-white">{asset.vibrationRms} mm/s</strong></span>
                      <span>RUL : <strong className="text-cyan-300">{asset.rulHours}h</strong></span>
                    </div>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase ${
                    asset.status === 'Optimal' ? 'bg-emerald-900/60 text-emerald-300' :
                    asset.status === 'Dégradé' ? 'bg-amber-900/60 text-amber-300' :
                    'bg-rose-900/60 text-rose-300'
                  }`}>
                    {asset.status}
                  </span>
                  <ChevronRight className={`w-4 h-4 ml-2 inline-block transition ${isSelected ? 'text-cyan-400 translate-x-1' : 'text-slate-400'}`} />
                </div>
              </div>
            );
          })}
        </div>

        {/* 5x5 Criticality Matrix & Asset Detail */}
        <div className="lg:col-span-5 bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase">
                Matrice 5×5 : Probabilité × Gravité
              </span>
              <span className="text-[11px] font-mono text-slate-400">
                Criticité = {selectedAsset.probScore * selectedAsset.sevScore} / 25
              </span>
            </div>

            {/* 5x5 Grid Graphic */}
            <div className="mb-4">
              <div className="flex text-[10px] font-mono text-slate-400 mb-1 justify-between px-1">
                <span>GRAVITÉ →</span>
                <span>PROBABILITÉ ↑</span>
              </div>
              <div className="grid grid-cols-5 gap-1.5 p-2 bg-slate-900 rounded-lg border border-slate-800">
                {[5, 4, 3, 2, 1].map((pScore) => (
                  <React.Fragment key={pScore}>
                    {[1, 2, 3, 4, 5].map((gScore) => {
                      const riskScore = pScore * gScore;
                      const hasAsset = FLEET_ASSETS.filter(a => a.probScore === pScore && a.sevScore === gScore);
                      const isSelectedAsset = selectedAsset.probScore === pScore && selectedAsset.sevScore === gScore;

                      let cellColor = 'bg-emerald-950/40 text-emerald-500 border-emerald-900/50';
                      if (riskScore >= 15) {
                        cellColor = 'bg-rose-950/60 text-rose-400 border-rose-800';
                      } else if (riskScore >= 8) {
                        cellColor = 'bg-amber-950/50 text-amber-400 border-amber-800';
                      }

                      return (
                        <div
                          key={`${pScore}-${gScore}`}
                          className={`h-9 rounded border flex items-center justify-center font-mono text-xs relative transition ${cellColor} ${
                            isSelectedAsset ? 'ring-2 ring-cyan-400 shadow-md shadow-cyan-950' : ''
                          }`}
                        >
                          {hasAsset.length > 0 ? (
                            <span className="h-4 w-4 rounded-full bg-cyan-400 text-slate-950 font-bold flex items-center justify-center text-[10px] animate-pulse">
                              {hasAsset.length}
                            </span>
                          ) : (
                            <span className="opacity-20 text-[9px]">{riskScore}</span>
                          )}
                        </div>
                      );
                    })}
                  </React.Fragment>
                ))}
              </div>
            </div>

            {/* Selected Asset Action Card */}
            <div className="p-3 bg-slate-900 rounded-lg border border-slate-800 text-xs">
              <span className="text-[10px] font-mono uppercase text-slate-400 block mb-1 font-semibold">
                Action Prescrite pour {selectedAsset.name} :
              </span>
              <p className="text-white font-medium mb-2">
                {selectedAsset.recommendedAction}
              </p>
              <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pt-2 border-t border-slate-800">
                <span>Température : <strong className="text-white">{selectedAsset.temperature}°C</strong></span>
                <span>RUL : <strong className="text-cyan-300">{selectedAsset.rulHours}h</strong></span>
              </div>
            </div>
          </div>

          <div className="mt-3 pt-2 border-t border-slate-800 text-[10px] text-slate-400 font-mono flex justify-between">
            <span>Seuil d'alerte : IPR &gt; 12</span>
            <span className="text-cyan-400">GMAO API Connected</span>
          </div>
        </div>
      </div>
    </div>
  );
};
