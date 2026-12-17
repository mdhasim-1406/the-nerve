import { MAKER_LAB_CONTENT, SITE_COPY, WORKSTATION_CONTENT } from '../data/content.js';

export function ZoneInfoPanel({ zoneId, onClose }) {
  if (zoneId !== 'Workstation' && zoneId !== 'MakerLab') return null;

  const isWorkstation = zoneId === 'Workstation';
  const content = isWorkstation ? WORKSTATION_CONTENT : MAKER_LAB_CONTENT;
  const zoneTag = isWorkstation ? 'Zone 05' : 'Zone 06';

  return (
    <aside
      aria-labelledby="zone-info-title"
      className="nerve-glass-strong nerve-panel-in fixed top-16 left-4 z-20 max-h-[calc(100svh-9.5rem)] w-[calc(100vw-2rem)] max-w-md overflow-y-auto rounded-2xl p-5 text-slate-100 sm:top-20 sm:left-6"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-mono-tech text-[11px] tracking-[0.16em] text-cyan-300 uppercase">{zoneTag}</p>
          <h2 id="zone-info-title" className="mt-0.5 text-base font-semibold tracking-tight text-white">
            {content.title}
          </h2>
          <p className="mt-1 text-xs text-slate-400">{content.subtitle}</p>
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

      {isWorkstation ? (
        <div className="mt-4 space-y-3 border-t border-slate-700/50 pt-4">
          {content.sections.map((section) => (
            <section key={section.heading} className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-medium tracking-wider text-cyan-200 uppercase">
                {section.heading}
              </h3>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-300">
                {section.items.map((item) => (
                  <li key={item} className="flex gap-2">
                    <span aria-hidden="true" className="text-cyan-300">
                      -
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-4 space-y-3 border-t border-slate-700/50 pt-4">
          {content.items.map((entry) => (
            <section key={entry.label} className="rounded-xl border border-slate-700/50 bg-slate-900/60 p-3.5">
              <h3 className="text-xs font-medium tracking-wider text-amber-200 uppercase">
                {entry.label}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{entry.detail}</p>
            </section>
          ))}
        </div>
      )}
    </aside>
  );
}
