import React from 'react';
import { FileDown } from 'lucide-react';
import reportMeta from '../../data/reportMeta.generated.json';

interface DownloadReportButtonProps {
  lang?: 'fr' | 'en';
  variant?: 'primary' | 'secondary' | 'footer';
  className?: string;
}

export const DownloadReportButton: React.FC<DownloadReportButtonProps> = ({
  lang = 'fr',
  variant = 'secondary',
  className = '',
}) => {
  const href = `${import.meta.env.BASE_URL}${reportMeta.publicPath}`;
  const label =
    lang === 'en'
      ? `Download report (PDF · ${reportMeta.sizeLabel})`
      : `Télécharger le rapport (PDF · ${reportMeta.sizeLabel})`;

  if (variant === 'footer') {
    return (
      <a
        href={href}
        download={reportMeta.fileName}
        className={`inline-flex items-center gap-1.5 hover:text-cyan-400 transition ${className}`}
      >
        <FileDown className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
        <span>{label}</span>
      </a>
    );
  }

  const baseClass =
    variant === 'primary'
      ? 'bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
      : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-cyan-500/40 font-bold';

  return (
    <a
      href={href}
      download={reportMeta.fileName}
      aria-label={label}
      className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 ${baseClass} ${className}`}
    >
      <FileDown className="w-4 h-4 shrink-0" />
      <span>{label}</span>
    </a>
  );
};
