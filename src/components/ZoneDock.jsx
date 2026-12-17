import { ZONES } from '../data/content.js';

export function ZoneDock({ activeZone, onSelectZone, buttonRefs }) {
  return (
    <nav
      aria-label="Studio zones"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex justify-center px-3 sm:bottom-5 sm:px-6"
    >
      <ul className="nerve-glass pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1 rounded-2xl p-1.5 sm:gap-1.5">
        {ZONES.map((zone) => {
          const isActive = activeZone === zone.id;
          return (
            <li key={zone.id}>
              <button
                ref={(el) => {
                  if (buttonRefs?.current) {
                    buttonRefs.current[zone.id] = el;
                  }
                }}
                type="button"
                aria-label={zone.label}
                aria-current={isActive ? 'true' : undefined}
                onClick={() => onSelectZone(zone.id)}
                className={`min-h-10 cursor-pointer rounded-xl px-3.5 py-2 text-xs font-medium tracking-wide transition-colors sm:text-[13px] ${
                  isActive
                    ? 'border border-cyan-300/60 bg-cyan-400/18 text-cyan-100 shadow-[0_0_20px_rgba(76,244,255,0.16)]'
                    : 'border border-transparent text-slate-300 hover:border-slate-600/50 hover:bg-slate-800/60 hover:text-white'
                }`}
              >
                {zone.shortLabel}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
