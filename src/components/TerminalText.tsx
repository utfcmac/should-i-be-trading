'use client';

interface TerminalTextProps {
  analysis: string;
  timestamp: number;
}

function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleString('en-US', {
    month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit',
    timeZoneName: 'short',
  });
}

export default function TerminalText({ analysis, timestamp }: TerminalTextProps) {
  // Split analysis into paragraphs for better readability
  const sentences = analysis.split('. ').filter(Boolean);

  return (
    <div className="bg-[#0d1117] border border-slate-800 rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-slate-800 bg-[#0a0e17]">
        <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider font-bold">
          {'>'} Terminal Analysis
          <span className="text-slate-600 ml-2 font-normal">AI-generated market assessment</span>
        </span>
        <span className="text-[9px] font-mono text-slate-600">
          Updated {formatTimestamp(timestamp)}
        </span>
      </div>
      <div className="px-4 py-3 font-mono text-[11px] leading-relaxed space-y-2">
        {sentences.map((sentence, i) => {
          const s = sentence.endsWith('.') ? sentence : sentence + '.';
          // First sentence is bold as the headline
          if (i === 0) {
            return (
              <p key={i} className="text-slate-200 font-bold">
                {s}
              </p>
            );
          }
          // Last sentence is italic as the suggested action
          if (i === sentences.length - 1) {
            return (
              <p key={i} className="text-slate-400 italic">
                {s}
              </p>
            );
          }
          return (
            <p key={i} className="text-slate-400">
              {s}
            </p>
          );
        })}
      </div>
    </div>
  );
}
