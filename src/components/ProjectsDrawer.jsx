import { useEffect, useRef } from 'react';
import { PROJECTS_CONTENT, SITE_COPY } from '../data/content.js';

export function ProjectsDrawer({ open, onClose }) {
  const dialogRef = useRef(null);
  const closeBtnRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
      closeBtnRef.current?.focus();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Fallback light-dismiss for browsers without native dialog closedby="any"
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || 'closedBy' in HTMLDialogElement.prototype) return undefined;

    let pressedOutside = false;
    const isOutside = (e) => {
      const sheet = dialog.querySelector('[data-drawer-sheet]');
      if (!sheet) return false;
      const r = sheet.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };

    const onDown = (e) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e) => {
      if (pressedOutside && isOutside(e)) dialog.close();
      pressedOutside = false;
    };

    dialog.addEventListener('pointerdown', onDown);
    dialog.addEventListener('pointerup', onUp);
    return () => {
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="projects-drawer-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="fixed inset-0 m-0 h-full max-h-none w-full max-w-none border-0 bg-transparent p-0 text-slate-100 backdrop:bg-slate-950/55 backdrop:backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === dialogRef.current) onClose();
      }}
    >
      {open && (
        <div className="flex h-full w-full justify-end p-3 sm:p-5">
          <div
            data-drawer-sheet
            className="nerve-glass-strong nerve-drawer-in flex h-[calc(100svh-1.5rem)] w-full max-w-md flex-col overflow-hidden rounded-2xl sm:h-[calc(100svh-2.5rem)]"
          >
            <header className="flex items-start justify-between gap-4 border-b border-slate-700/60 px-5 py-4">
              <div>
                <p className="font-mono-tech text-[11px] tracking-[0.16em] text-cyan-300 uppercase">Zone 03</p>
                <h1 id="projects-drawer-title" className="mt-0.5 text-lg font-semibold tracking-tight text-white">
                  {PROJECTS_CONTENT.title}
                </h1>
                <p className="mt-1 text-xs text-slate-400">{PROJECTS_CONTENT.subtitle}</p>
              </div>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={onClose}
                aria-label={SITE_COPY.closeLabel}
                className="min-h-9 cursor-pointer rounded-lg border border-slate-700/70 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-800/70 hover:text-white"
              >
                Close
              </button>
            </header>

            <div className="border-b border-slate-800/80 bg-slate-900/50 px-5 py-2.5">
              <p className="font-mono-tech text-[11px] text-amber-200/90">{PROJECTS_CONTENT.notice}</p>
            </div>

            <ul className="flex-1 space-y-3 overflow-y-auto p-5">
              {PROJECTS_CONTENT.cards.map((card) => (
                <li
                  key={card.id}
                  className="rounded-xl border border-slate-700/55 bg-slate-900/65 p-4 transition-colors hover:border-cyan-300/40"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono-tech text-[11px] tracking-wider text-cyan-300 uppercase">
                      {card.slotLabel}
                    </span>
                    <span className="rounded-md border border-slate-700/80 bg-slate-800/80 px-2 py-0.5 text-[11px] text-slate-300">
                      {card.category}
                    </span>
                  </div>
                  <h2 className="mt-2 text-sm font-semibold text-white">{card.title}</h2>
                  <p className="mt-1 text-xs leading-relaxed text-slate-300">{card.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {card.tags.map((tag) => (
                      <span
                        key={tag}
                        className="font-mono-tech rounded border border-slate-700/70 px-2 py-0.5 text-[10px] text-slate-400"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </dialog>
  );
}
