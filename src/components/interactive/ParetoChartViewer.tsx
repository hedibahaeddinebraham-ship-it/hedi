import React, { useMemo } from 'react';
import { ComposedChart, Bar, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, ReferenceLine, Cell } from 'recharts';
import { AlertCircle, FileSpreadsheet } from 'lucide-react';

interface ParetoItem {
  cause: string;
  shortCause: string;
  hours: number;
  subsystem: string;
}

const INITIAL_PARETO_DATA: ParetoItem[] = [
  { cause: 'Bourrage vireur de caisses / alimentation', shortCause: 'Bourrage vireur', hours: 18.5, subsystem: 'Mécanique entrée' },
  { cause: 'Encrassement des cellules optiques et cellules photoélectriques', shortCause: 'Cellules encrassées', hours: 12.0, subsystem: 'Capteurs / Contrôle' },
  { cause: 'Rupture ou glissement courroie crantée', shortCause: 'Courroie crantée', hours: 7.2, subsystem: 'Transmission' },
  { cause: 'Fuite raccord pneumatique et chute de pression vérin', shortCause: 'Fuite vérin pneu', hours: 2.4, subsystem: 'Pneumatique' },
  { cause: 'Échauffement palier réducteur sortie moteur', shortCause: 'Palier réducteur', hours: 1.2, subsystem: 'Entraînement' },
  { cause: 'Dérive sonde température groupe encollage', shortCause: 'Sonde colle', hours: 0.7, subsystem: 'Thermique' },
];

export const ParetoChartViewer: React.FC = () => {
  const totalHours = useMemo(() => {
    return INITIAL_PARETO_DATA.reduce((acc, curr) => acc + curr.hours, 0);
  }, []);

  const chartData = useMemo(() => {
    return INITIAL_PARETO_DATA.map((item, idx) => {
      const cumulative = INITIAL_PARETO_DATA.slice(0, idx + 1).reduce((acc, d) => acc + d.hours, 0);
      const cumPercent = (cumulative / totalHours) * 100;
      return {
        ...item,
        percent: +((item.hours / totalHours) * 100).toFixed(1),
        cumulativePercent: +cumPercent.toFixed(1),
      };
    });
  }, [totalHours]);

  // Export to CSV
  const exportCSV = () => {
    const headers = ['Rang', 'Cause de Panne', 'Sous-systeme', 'Heures d arret', 'Pourcentage', 'Cumul %'];
    const rows = chartData.map((d, i) => [
      i + 1,
      `"${d.cause}"`,
      `"${d.subsystem}"`,
      d.hours,
      `${d.percent}%`,
      `${d.cumulativePercent}%`
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(';'), ...rows.map(r => r.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'pareto_pannes_ligne.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="rounded-xl bg-slate-900/90 border border-slate-800 p-5 md:p-6 shadow-xl">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3 mb-5">
        <div>
          <span className="text-xs font-mono uppercase text-cyan-400 font-semibold tracking-wider">
            Règle des 80 / 20 — Loi de Pareto & Courbe de Lorenz
          </span>
          <h4 className="text-lg font-bold text-white mt-0.5">
            Diagramme de Pareto Interactif des Causes d'Arrêt (42h mensuelles)
          </h4>
        </div>
        <button
          onClick={exportCSV}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
        >
          <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
          <span>Exporter CSV</span>
        </button>
      </div>

      {/* Recharts Composed Chart */}
      <div className="h-72 w-full bg-slate-950 rounded-xl p-3 border border-slate-800 mb-5">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 15, right: 30, left: 0, bottom: 25 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis
              dataKey="shortCause"
              stroke="#64748b"
              fontSize={10}
              interval={0}
              angle={-15}
              textAnchor="end"
            />
            <YAxis
              yAxisId="left"
              stroke="#64748b"
              fontSize={11}
              label={{ value: 'Heures d’arrêt', angle: -90, position: 'insideLeft', fill: '#94a3b8', fontSize: 11 }}
            />
            <YAxis
              yAxisId="right"
              orientation="right"
              domain={[0, 100]}
              stroke="#f59e0b"
              fontSize={11}
              tickFormatter={(v) => `${v}%`}
            />
            <Tooltip
              contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
              formatter={(value: any, name: any) => [
                name === 'cumulativePercent' ? `${value} %` : `${value} h`,
                name === 'cumulativePercent' ? 'Cumulatif (Lorenz)' : 'Durée d’arrêt'
              ]}
              labelFormatter={(label) => `Cause : ${label}`}
            />
            <ReferenceLine yAxisId="right" y={80} stroke="#f43f5e" strokeDasharray="4 4" label={{ value: 'Seuil 80%', fill: '#f43f5e', fontSize: 10, position: 'right' }} />
            <Bar yAxisId="left" dataKey="hours" name="Heures" radius={[4, 4, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.cumulativePercent <= 80 || index < 2 ? '#06b6d4' : '#334155'}
                />
              ))}
            </Bar>
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="cumulativePercent"
              name="cumulativePercent"
              stroke="#f59e0b"
              strokeWidth={2.5}
              dot={{ r: 4, fill: '#f59e0b' }}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Structured Pareto Table */}
      <div className="overflow-x-auto bg-slate-950 rounded-xl border border-slate-800">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-900 text-slate-400 font-mono uppercase text-[10px] border-b border-slate-800">
            <tr>
              <th className="py-2.5 px-3">Rang</th>
              <th className="py-2.5 px-3">Mode de Défaillance</th>
              <th className="py-2.5 px-3">Sous-système</th>
              <th className="py-2.5 px-3 text-right">Durée</th>
              <th className="py-2.5 px-3 text-right">Part relative</th>
              <th className="py-2.5 px-3 text-right">Cumul (Lorenz)</th>
              <th className="py-2.5 px-3 text-center">Zone 80/20</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-850">
            {chartData.map((row, i) => (
              <tr key={i} className="hover:bg-slate-900/60 text-slate-300">
                <td className="py-2.5 px-3 font-mono font-bold text-cyan-400">#{i + 1}</td>
                <td className="py-2.5 px-3 font-medium text-white">{row.cause}</td>
                <td className="py-2.5 px-3 text-slate-400 font-mono">{row.subsystem}</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-cyan-300">{row.hours} h</td>
                <td className="py-2.5 px-3 text-right font-mono text-slate-300">{row.percent} %</td>
                <td className="py-2.5 px-3 text-right font-mono font-bold text-amber-400">{row.cumulativePercent} %</td>
                <td className="py-2.5 px-3 text-center">
                  {row.cumulativePercent <= 80 || i < 2 ? (
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-800">
                      CRITIQUE (80%)
                    </span>
                  ) : (
                    <span className="text-[10px] px-2 py-0.5 rounded font-mono text-slate-400 bg-slate-800">
                      Secondaire
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 p-3 bg-slate-950/60 rounded-lg border border-slate-800 text-xs text-slate-300 flex items-start gap-2.5">
        <AlertCircle className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
        <div>
          <strong className="text-white">Interprétation industrielle :</strong> Les deux premières causes (bourrage vireur et cellules encrassées) totalisent à elles seules 30.5 heures d'arrêt, soit <strong>72.6%</strong> du temps total d'indisponibilité. Résoudre prioritairement ces deux causes racines via la maintenance autonome 5S et le standard de guidage mécanique permettra de récupérer plus de 30 heures de production utiles par mois.
        </div>
      </div>
    </div>
  );
};
