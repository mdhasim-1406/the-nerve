import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { SITE_COPY } from '../data/content.js';

export function LoadingOverlay({ firstFrameRendered, assetErrorsCount }) {
  const { active, progress, item } = useProgress();
  const [dismissed, setDismissed] = useState(false);

  const clamped = Math.min(100, Math.max(0, Math.round(progress || (firstFrameRendered ? 100 : 12))));
  const readyToHide = firstFrameRendered && (!active || assetErrorsCount > 0);

  useEffect(() => {
    if (!readyToHide || dismissed) return undefined;
    const timer = window.setTimeout(() => setDismissed(true), 240);
    return () => window.clearTimeout(timer);
  }, [readyToHide, dismissed]);

  if (dismissed) return null;

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#070a10] px-6 transition-opacity duration-300 ${
        readyToHide ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      aria-hidden={readyToHide}
    >
      <div className="w-full max-w-md border border-slate-700/50 bg-slate-950/90 p-6 shadow-2xl">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="nerve-loading-title" className="text-sm font-medium tracking-[0.18em] text-slate-100 uppercase">
            {SITE_COPY.loadingTitle}
          </h2>
          <span className="font-mono-tech text-xs text-cyan-300">{clamped}%</span>
        </div>

        <p className="mt-1.5 text-xs text-slate-400">{SITE_COPY.loadingSubtitle}</p>

        <div
          role="progressbar"
          aria-labelledby="nerve-loading-title"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={clamped}
          className="mt-4 h-1.5 w-full overflow-hidden bg-slate-800/90"
        >
          <div
            className="h-full bg-cyan-300 transition-[width] duration-150"
            style={{ width: `${clamped}%` }}
          />
        </div>

        <p className="font-mono-tech mt-3 truncate text-[11px] text-slate-500">
          {item ? `Asset: ${item}` : 'Preparing WebGL pipeline'}
        </p>
      </div>
    </div>
  );
}
