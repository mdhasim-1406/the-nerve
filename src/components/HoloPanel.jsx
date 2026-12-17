import { HOLO_CORE_CONTENT, SITE_COPY } from '../data/content.js';

export function HoloPanel({ wireframeEnabled, onToggleWireframe, holoSpeed, onChangeSpeed, onClose }) {
  return (
    <aside
      aria-labelledby="holo-panel-title"
      className="nerve-glass-strong nerve-panel-in fixed top-16 left-4 z-20 max-h-[calc(100svh-9.5rem)] w-[calc(100vw-2rem)] max-w-sm overflow-y-auto rounded-2xl p-5 text-slate-100 sm:top-20 sm:left-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-cyan-300 uppercase">Zone 02</p>
          <h2 id="holo-panel-title" className="mt-0.5 text-base font-semibold tracking-tight text-white">
            {HOLO_CORE_CONTENT.title}
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={SITE_COPY.closeLabel}
          className="min-h-8 min-w-8 cursor-pointer rounded-lg border border-slate-700/70 px-2.5 py-1 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-800/70 hover:text-white"
        >
          Close
        </button>
      </div>

      <div className="mt-4 space-y-4 border-t border-slate-700/50 pt-4">
        <div className="flex items-center justify-between gap-3">
          <label htmlFor="holo-wireframe-toggle" className="text-sm text-slate-200">
            {HOLO_CORE_CONTENT.wireframeLabel}
          </label>
          <input
            id="holo-wireframe-toggle"
            type="checkbox"
            checked={wireframeEnabled}
            onChange={(e) => onToggleWireframe(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-cyan-300"
          />
        </div>

        <div>
          <div className="flex items-center justify-between text-sm">
            <label htmlFor="holo-spin-speed" className="text-slate-200">
              {HOLO_CORE_CONTENT.speedLabel}
            </label>
            <span className="font-mono-tech text-xs text-cyan-200">{holoSpeed.toFixed(2)}</span>
          </div>
          <input
            id="holo-spin-speed"
            type="range"
            min="0"
            max="0.6"
            step="0.01"
            value={holoSpeed}
            onChange={(e) => onChangeSpeed(Number(e.target.value))}
            className="mt-2 h-2 w-full cursor-pointer accent-cyan-300"
          />
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-700/50 bg-slate-900/60 p-3.5">
        <h3 className="text-xs font-medium tracking-wider text-cyan-200 uppercase">
          {HOLO_CORE_CONTENT.noteTitle}
        </h3>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{HOLO_CORE_CONTENT.noteBody}</p>
      </div>
    </aside>
  );
}
