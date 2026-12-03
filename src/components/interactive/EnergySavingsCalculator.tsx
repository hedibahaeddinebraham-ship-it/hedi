import React, { useState, useMemo } from 'react';
import { Calculator, Zap, Wind, DollarSign, Leaf, RotateCcw, TrendingUp } from 'lucide-react';

export const EnergySavingsCalculator: React.FC = () => {
  const [calculatorMode, setCalculatorMode] = useState<'motor' | 'compressed_air'>('compressed_air');

  // Motor inputs
  const [motorPowerKw, setMotorPowerKw] = useState<number>(55);
  const [motorHoursYear, setMotorHoursYear] = useState<number>(6000); // 6000h
  const [motorLoadPercent, setMotorLoadPercent] = useState<number>(80); // 80%
  const [currentMotorEta, setCurrentMotorEta] = useState<number>(91.5); // IE1
  const [newMotorEta, setNewMotorEta] = useState<number>(96.0); // IE4
  const [motorReplacementCapex, setMotorReplacementCapex] = useState<number>(5200); // €

  // Air compressor inputs (Case 3 defaults)
  const [compressorPowerKw, setCompressorPowerKw] = useState<number>(250);
  const [compressorHoursYear, setCompressorHoursYear] = useState<number>(7500);
  const [initialLeakRatePercent, setInitialLeakRatePercent] = useState<number>(31); // 31%
  const [targetLeakRatePercent, setTargetLeakRatePercent] = useState<number>(8); // 8% post repair
  const [pressureDeltaBar, setPressureDeltaBar] = useState<number>(1.4); // 8.2 -> 6.8 bar
  const [airAuditCapex, setAirAuditCapex] = useState<number>(14200); // €

  // General economic factors
  const [electricityCostPerKwh, setElectricityCostPerKwh] = useState<number>(0.16); // 0.16 €/kWh
  const [co2FactorGPerKwh, setCo2FactorGPerKwh] = useState<number>(52); // 52 g CO2/kWh (French mix)

  // Motor calculations
  const motorResults = useMemo(() => {
    const pShaft = motorPowerKw * (motorLoadPercent / 100);
    const pElecInitial = pShaft / (currentMotorEta / 100);
    const pElecNew = pShaft / (newMotorEta / 100);
    const deltaKw = Math.max(pElecInitial - pElecNew, 0);

    const kwhSavedYear = deltaKw * motorHoursYear;
    const eurosSavedYear = kwhSavedYear * electricityCostPerKwh;
    const co2TonnesAvoidedYear = (kwhSavedYear * (co2FactorGPerKwh / 1000)) / 1000;
    const paybackMonths = eurosSavedYear > 0 ? (motorReplacementCapex / eurosSavedYear) * 12 : 0;

    return {
      kwhSavedYear: Math.round(kwhSavedYear),
      eurosSavedYear: Math.round(eurosSavedYear),
      co2TonnesAvoidedYear: +co2TonnesAvoidedYear.toFixed(2),
      paybackMonths: +paybackMonths.toFixed(1)
    };
  }, [motorPowerKw, motorHoursYear, motorLoadPercent, currentMotorEta, newMotorEta, electricityCostPerKwh, co2FactorGPerKwh, motorReplacementCapex]);

  // Compressed air calculations
  const airResults = useMemo(() => {
    // Annual baseline consumption
    const totalKwhYear = compressorPowerKw * compressorHoursYear * 0.75; // 75% average load

    // 1. Leak reduction savings
    const deltaLeakRate = Math.max(initialLeakRatePercent - targetLeakRatePercent, 0) / 100;
    const leakKwhSaved = totalKwhYear * deltaLeakRate * 0.70; // 70% of leak reduction translates into electrical savings

    // 2. Pressure reduction savings: ~7% per bar reduced
    const pressureSavingsRatio = (pressureDeltaBar * 0.07);
    const pressureKwhSaved = (totalKwhYear - leakKwhSaved) * pressureSavingsRatio;

    const totalKwhSaved = leakKwhSaved + pressureKwhSaved;
    const totalEurosSaved = totalKwhSaved * electricityCostPerKwh;
    const co2TonnesAvoidedYear = (totalKwhSaved * (co2FactorGPerKwh / 1000)) / 1000;
    const paybackMonths = totalEurosSaved > 0 ? (airAuditCapex / totalEurosSaved) * 12 : 0;

    return {
      totalKwhSaved: Math.round(totalKwhSaved),
      totalEurosSaved: Math.round(totalEurosSaved),
      leakEurosSaved: Math.round(leakKwhSaved * electricityCostPerKwh),
      pressureEurosSaved: Math.round(pressureKwhSaved * electricityCostPerKwh),
      co2TonnesAvoidedYear: +co2TonnesAvoidedYear.toFixed(2),
      paybackMonths: +paybackMonths.toFixed(1)
    };
  }, [compressorPowerKw, compressorHoursYear, initialLeakRatePercent, targetLeakRatePercent, pressureDeltaBar, electricityCostPerKwh, co2FactorGPerKwh, airAuditCapex]);

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Économie Circulaire & Calculateur de Rentabilité ISO 50001
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Calculateur d’Économies d’Énergie, Coût Évité & Décarbonation CO₂
          </h4>
        </div>

        {/* Mode Selector */}
        <div className="flex rounded-lg bg-slate-950 p-1 border border-slate-800">
          <button
            onClick={() => setCalculatorMode('compressed_air')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
              calculatorMode === 'compressed_air'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Wind className="w-3.5 h-3.5" />
            <span>Air Comprimé (Cas 3)</span>
          </button>
          <button
            onClick={() => setCalculatorMode('motor')}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md text-xs font-medium transition ${
              calculatorMode === 'motor'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Moteur Électrique IE4</span>
          </button>
        </div>
      </div>

      {/* Main KPI Highlights */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Énergie Économisée</span>
          <span className="text-2xl font-extrabold font-mono text-cyan-400 mt-1 block">
            {(calculatorMode === 'compressed_air' ? airResults.totalKwhSaved : motorResults.kwhSavedYear).toLocaleString('fr-FR')}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">kWh électriques / an</span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-emerald-500/40 text-center shadow-lg shadow-emerald-950/20">
          <span className="text-[10px] font-mono uppercase text-emerald-400 block font-bold">Économie Financière</span>
          <span className="text-2xl font-extrabold font-mono text-emerald-300 mt-1 block">
            {(calculatorMode === 'compressed_air' ? airResults.totalEurosSaved : motorResults.eurosSavedYear).toLocaleString('fr-FR')} €
          </span>
          <span className="text-[10px] text-emerald-300 font-mono">Facture évitée / an</span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">CO₂ Évité (Bilan RSE)</span>
          <span className="text-2xl font-extrabold font-mono text-teal-400 mt-1 block">
            {calculatorMode === 'compressed_air' ? airResults.co2TonnesAvoidedYear : motorResults.co2TonnesAvoidedYear}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">tonnes CO₂ / an</span>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 text-center">
          <span className="text-[10px] font-mono uppercase text-slate-400 block font-semibold">Temps de Retour (ROI)</span>
          <span className="text-2xl font-extrabold font-mono text-amber-400 mt-1 block">
            {calculatorMode === 'compressed_air' ? airResults.paybackMonths : motorResults.paybackMonths}
          </span>
          <span className="text-[10px] text-slate-400 font-mono">mois d’exploitation</span>
        </div>
      </div>

      {/* Inputs Form */}
      {calculatorMode === 'compressed_air' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Puissance compresseur (kW)
            </label>
            <input
              type="number"
              value={compressorPowerKw}
              onChange={(e) => setCompressorPowerKw(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Taux de fuite initial → cible (%)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                value={initialLeakRatePercent}
                onChange={(e) => setInitialLeakRatePercent(Number(e.target.value))}
                className="w-1/2 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-rose-300 font-mono font-bold text-xs"
              />
              <span className="text-slate-400 self-center">→</span>
              <input
                type="number"
                value={targetLeakRatePercent}
                onChange={(e) => setTargetLeakRatePercent(Number(e.target.value))}
                className="w-1/2 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-emerald-300 font-mono font-bold text-xs"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Abaissement de pression (bars)
            </label>
            <input
              type="number"
              step="0.1"
              value={pressureDeltaBar}
              onChange={(e) => setPressureDeltaBar(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-cyan-300 font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
            />
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Investissement réparation (€)
            </label>
            <input
              type="number"
              value={airAuditCapex}
              onChange={(e) => setAirAuditCapex(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-amber-300 font-mono font-bold text-sm focus:border-cyan-500 focus:outline-none"
            />
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Puissance moteur (kW)
            </label>
            <input
              type="number"
              value={motorPowerKw}
              onChange={(e) => setMotorPowerKw(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-white font-mono font-bold text-sm"
            />
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Rendement actuel → cible (%)
            </label>
            <div className="flex gap-2">
              <input
                type="number"
                step="0.1"
                value={currentMotorEta}
                onChange={(e) => setCurrentMotorEta(Number(e.target.value))}
                className="w-1/2 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 font-mono font-bold text-xs"
              />
              <span className="text-slate-400 self-center">→</span>
              <input
                type="number"
                step="0.1"
                value={newMotorEta}
                onChange={(e) => setNewMotorEta(Number(e.target.value))}
                className="w-1/2 bg-slate-900 border border-slate-800 rounded px-2 py-1 text-emerald-300 font-mono font-bold text-xs"
              />
            </div>
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Heures de fonctionnement / an
            </label>
            <input
              type="number"
              value={motorHoursYear}
              onChange={(e) => setMotorHoursYear(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-cyan-300 font-mono font-bold text-sm"
            />
          </div>

          <div className="p-3 rounded-lg bg-slate-950 border border-slate-800">
            <label className="text-[10px] font-mono uppercase text-slate-400 block mb-1">
              Prix d'achat moteur IE4 (€)
            </label>
            <input
              type="number"
              value={motorReplacementCapex}
              onChange={(e) => setMotorReplacementCapex(Number(e.target.value))}
              className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-amber-300 font-mono font-bold text-sm"
            />
          </div>
        </div>
      )}

      {/* Global Economic Settings Bar */}
      <div className="p-3 rounded-lg bg-slate-950/70 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
        <div className="flex items-center gap-3">
          <span className="text-slate-400">Coût électricité :</span>
          <input
            type="number"
            step="0.01"
            value={electricityCostPerKwh}
            onChange={(e) => setElectricityCostPerKwh(Number(e.target.value))}
            className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-white font-bold"
          />
          <span className="text-slate-400">€ / kWh</span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-slate-400">Facteur d'émission CO₂ :</span>
          <input
            type="number"
            value={co2FactorGPerKwh}
            onChange={(e) => setCo2FactorGPerKwh(Number(e.target.value))}
            className="w-20 bg-slate-900 border border-slate-800 rounded px-2 py-0.5 text-white font-bold"
          />
          <span className="text-slate-400">g CO₂ / kWh</span>
        </div>
      </div>
    </div>
  );
};
