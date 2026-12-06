import React from 'react';
import { Link } from 'react-router-dom';
import katex from 'katex';
import 'katex/dist/katex.min.css';

interface Props {
  content: string;
  onNavigate?: () => void;
}

function renderInline(text: string, onNavigate?: () => void): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  // Match $$...$$, $...$, [label](route), **bold**, `code`
  const pattern = /(\$\$[^$]+\$\$|\$[^$\n]+\$|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(text.slice(lastIdx, match.index));
    }
    const tok = match[0];
    if (tok.startsWith('$$') && tok.endsWith('$$')) {
      const html = katex.renderToString(tok.slice(2, -2).trim(), { displayMode: true, throwOnError: false });
      tokens.push(<span key={`k-${key++}`} className="block my-2 overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />);
    } else if (tok.startsWith('$') && tok.endsWith('$')) {
      const html = katex.renderToString(tok.slice(1, -1).trim(), { displayMode: false, throwOnError: false });
      tokens.push(<span key={`k-${key++}`} className="inline-block align-middle" dangerouslySetInnerHTML={{ __html: html }} />);
    } else if (tok.startsWith('[') && tok.includes('](')) {
      const m = tok.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (m) {
        const [, label, href] = m;
        if (href.startsWith('/')) {
          tokens.push(
            <Link
              key={`l-${key++}`}
              to={href}
              onClick={onNavigate}
              className="text-cyan-400 hover:text-cyan-300 underline font-semibold"
            >
              {label}
            </Link>
          );
        } else {
          tokens.push(
            <a key={`a-${key++}`} href={href} target="_blank" rel="noreferrer" className="text-cyan-400 underline">
              {label}
            </a>
          );
        }
      }
    } else if (tok.startsWith('**') && tok.endsWith('**')) {
      tokens.push(
        <strong key={`b-${key++}`} className="font-bold text-white">
          {tok.slice(2, -2)}
        </strong>
      );
    } else if (tok.startsWith('`') && tok.endsWith('`')) {
      tokens.push(
        <code key={`c-${key++}`} className="px-1 py-0.5 rounded bg-slate-950/80 text-cyan-300 font-mono text-[11px]">
          {tok.slice(1, -1)}
        </code>
      );
    }
    lastIdx = pattern.lastIndex;
  }

  if (lastIdx < text.length) {
    tokens.push(text.slice(lastIdx));
  }
  return tokens;
}

export const MarkdownMathRenderer: React.FC<Props> = ({ content, onNavigate }) => {
  const lines = content.split('\n');
  const blocks: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trimEnd();

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].trim().startsWith('|')) {
      const tableLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        tableLines.push(lines[i].trim());
        i++;
      }
      const parseRow = (r: string) =>
        r
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map(cell => cell.trim());
      const headers = parseRow(tableLines[0]);
      const bodyRows = tableLines.slice(2).map(parseRow);
      blocks.push(
        <div key={`tbl-${i}`} className="overflow-x-auto my-2 rounded-lg border border-slate-700/60">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/80 border-b border-slate-700">
                {headers.map((h, hi) => (
                  <th key={hi} className="px-2.5 py-1.5 font-bold text-cyan-300">
                    {renderInline(h, onNavigate)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {bodyRows.map((row, ri) => (
                <tr key={ri} className="border-b border-slate-800/60 last:border-none">
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-2.5 py-1.5">
                      {renderInline(cell, onNavigate)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (line.startsWith('#### ')) {
      blocks.push(
        <h4 key={`h4-${i}`} className="text-xs font-extrabold text-cyan-300 mt-2.5 mb-1">
          {renderInline(line.slice(5), onNavigate)}
        </h4>
      );
    } else if (line.startsWith('### ')) {
      blocks.push(
        <h3 key={`h3-${i}`} className="text-sm font-extrabold text-cyan-400 mt-2 mb-1">
          {renderInline(line.slice(4), onNavigate)}
        </h3>
      );
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote key={`bq-${i}`} className="border-l-2 border-cyan-500/60 pl-2.5 py-0.5 my-1.5 text-slate-300 italic text-xs">
          {renderInline(line.slice(2), onNavigate)}
        </blockquote>
      );
    } else if (line.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trimEnd().startsWith('- ')) {
        items.push(lines[i].trimEnd().slice(2));
        i++;
      }
      blocks.push(
        <ul key={`ul-${i}`} className="list-disc pl-4 space-y-1 my-1">
          {items.map((it, idx) => (
            <li key={idx}>{renderInline(it, onNavigate)}</li>
          ))}
        </ul>
      );
      continue;
    } else if (line.trim() !== '') {
      blocks.push(
        <p key={`p-${i}`} className="my-1 leading-relaxed">
          {renderInline(line, onNavigate)}
        </p>
      );
    }
    i++;
  }

  return <div className="space-y-0.5 break-words">{blocks}</div>;
};
