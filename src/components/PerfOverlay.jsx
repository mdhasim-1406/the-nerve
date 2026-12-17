import { useState } from 'react';
import { SITE_COPY } from '../data/content.js';

export function PerfOverlay({ stats, composerEnabled }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed top-4 right-4 z-30 flex flex-col items-end gap-2">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="nerve-perf-panel"
        onClick={() => setOpen((prev) => !prev)}
        className={`nerve-glass font-mono-tech min-h-9 cursor-pointer rounded-lg px-3 py-1.5 text-xs tracking-wider uppercase transition-colors ${
          open ? 'border-cyan-300/60 text-cyan-200' : 'text-slate-300 hover:text-white'
        }`}
      >
        {SITE_COPY.perfLabel}
      </button>

      {open && (
        <section
          id="nerve-perf-panel"
          aria-label="Renderer performance telemetry"
          className="nerve-glass-strong font-mono-tech w-56 rounded-xl p-3 text-xs text-slate-200"
        >
          <dl className="grid grid-cols-2 gap-x-3 gap-y-1.5">
            <dt className="text-slate-400">FPS</dt>
            <dd className="text-right text-cyan-200">{stats.fps}</dd>

            <dt className="text-slate-400">Draw calls</dt>
            <dd className="text-right">{stats.calls}</dd>

            <dt className="text-slate-400">Triangles</dt>
            <dd className="text-right">{stats.triangles.toLocaleString()}</dd>

            <dt className="text-slate-400">Geometries</dt>
            <dd className="text-right">{stats.geometries}</dd>

            <dt className="text-slate-400">Textures</dt>
            <dd className="text-right">{stats.textures}</dd>

            <dt className="text-slate-400">Composer</dt>
            <dd className="text-right">{composerEnabled ? 'On' : 'Off'}</dd>
          </dl>
        </section>
      )}
    </div>
  );
}
