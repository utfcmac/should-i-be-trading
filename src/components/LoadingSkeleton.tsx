'use client';

function Pulse({ className = '' }: { className?: string }) {
  return <div className={`animate-pulse bg-slate-800 rounded ${className}`} />;
}

export default function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-[#0a0e17] text-white">
      {/* Ticker bar skeleton */}
      <div className="bg-[#0d1117] border-b border-slate-800 px-4 py-3">
        <div className="flex gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Pulse key={i} className="h-4 w-24" />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6 space-y-6">
        {/* Hero skeleton */}
        <div className="bg-[#0d1117] border border-slate-800 rounded-lg p-8">
          <div className="flex flex-col items-center gap-4">
            <Pulse className="h-3 w-40" />
            <Pulse className="h-14 w-48" />
            <div className="flex gap-8 mt-4">
              <Pulse className="h-36 w-36 rounded-full" />
              <Pulse className="h-28 w-28 rounded-full" />
            </div>
          </div>
        </div>

        {/* Grid skeleton */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="bg-[#0d1117] border border-slate-800 rounded-lg p-4 space-y-3">
              <Pulse className="h-4 w-24" />
              <Pulse className="h-3 w-full" />
              <Pulse className="h-3 w-3/4" />
              <Pulse className="h-3 w-5/6" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
