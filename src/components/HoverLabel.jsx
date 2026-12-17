import { ZONE_MAP } from '../data/content.js';

export function HoverLabel({ hoveredZone, pointerPos }) {
  if (!hoveredZone) return null;
  const zone = ZONE_MAP[hoveredZone];
  if (!zone) return null;

  return (
    <div
      aria-hidden="true"
      className="nerve-glass pointer-events-none fixed top-0 left-0 z-20 rounded-lg px-2.5 py-1.5 text-xs text-slate-100"
      style={{
        transform: `translate3d(${Math.round(pointerPos.x + 14)}px, ${Math.round(pointerPos.y - 12)}px, 0)`
      }}
    >
      <div className="font-medium text-cyan-200">{zone.label}</div>
      <div className="text-[10px] tracking-wide text-slate-400">Click to inspect</div>
    </div>
  );
}
