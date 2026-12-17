import { useEffect, useRef, useState } from 'react';
import { AI_COMMAND_CONTENT, SITE_COPY } from '../data/content.js';

export function AICommandModal({ open, onClose, prefersReducedMotion }) {
  const dialogRef = useRef(null);
  const inputRef = useRef(null);
  const logRef = useRef(null);

  const [inputValue, setInputValue] = useState('');
  const [entries, setEntries] = useState(() => [
    { id: 'welcome', lines: AI_COMMAND_CONTENT.welcomeLines, isCommand: false }
  ]);
  const [typingEntry, setTypingEntry] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
      inputRef.current?.focus();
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
      const box = dialog.querySelector('[data-modal-box]');
      if (!box) return false;
      const r = box.getBoundingClientRect();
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

  useEffect(() => {
    if (!typingEntry) return undefined;
    const { id, fullText } = typingEntry;
    if (prefersReducedMotion) {
      setEntries((prev) => [...prev, { id, lines: fullText.split('\n'), isCommand: false }]);
      setTypingEntry(null);
      return undefined;
    }

    let cursor = 0;
    const timer = window.setInterval(() => {
      cursor = Math.min(fullText.length, cursor + 8);
      setTypingEntry((curr) => (curr ? { ...curr, visibleText: fullText.slice(0, cursor) } : null));
      if (cursor >= fullText.length) {
        window.clearInterval(timer);
        setEntries((prev) => [...prev, { id, lines: fullText.split('\n'), isCommand: false }]);
        setTypingEntry(null);
      }
    }, 16);

    return () => window.clearInterval(timer);
  }, [typingEntry?.id, prefersReducedMotion]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [entries, typingEntry?.visibleText]);

  const runCommand = (raw) => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;

    if (cmd === 'clear') {
      setTypingEntry(null);
      setEntries([{ id: `welcome-${Date.now()}`, lines: AI_COMMAND_CONTENT.welcomeLines, isCommand: false }]);
      setInputValue('');
      return;
    }

    const replyLines = AI_COMMAND_CONTENT.responses[cmd] || [
      `Unknown command "${cmd}".`,
      'Type "help" to list supported local diagnostic commands.'
    ];

    const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setEntries((prev) => [...prev, { id: `cmd-${stamp}`, lines: [`> ${cmd}`], isCommand: true }]);
    setTypingEntry({
      id: `res-${stamp}`,
      fullText: replyLines.join('\n'),
      visibleText: prefersReducedMotion ? replyLines.join('\n') : ''
    });
    setInputValue('');
  };

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby="ai-command-title"
      onClose={() => {
        if (dialogRef.current) dialogRef.current.returnValue = '';
        onClose();
      }}
      className="nerve-modal"
    >
      {open && (
        <div
          data-modal-box
          className="nerve-glass-strong flex max-h-[84svh] flex-col overflow-hidden rounded-2xl text-slate-100"
        >
          <header className="flex items-start justify-between gap-4 border-b border-slate-700/60 px-5 py-4">
            <div>
              <p className="font-mono-tech text-[11px] tracking-[0.16em] text-cyan-300 uppercase">Zone 04</p>
              <h1 id="ai-command-title" className="mt-0.5 text-lg font-semibold tracking-tight text-white">
                {AI_COMMAND_CONTENT.title}
              </h1>
              <p className="mt-1 text-xs text-slate-400">{AI_COMMAND_CONTENT.subtitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={SITE_COPY.closeLabel}
              className="min-h-9 cursor-pointer rounded-lg border border-slate-700/70 px-3 py-1.5 text-xs text-slate-300 transition-colors hover:border-slate-500 hover:bg-slate-800/70 hover:text-white"
            >
              Close
            </button>
          </header>

          <div className="flex flex-wrap gap-1.5 border-b border-slate-800/80 bg-slate-900/55 px-5 py-2.5">
            {AI_COMMAND_CONTENT.quickCommands.map((cmd) => (
              <button
                key={cmd}
                type="button"
                onClick={() => runCommand(cmd)}
                className="font-mono-tech min-h-8 cursor-pointer rounded-md border border-slate-700/70 bg-slate-800/70 px-2.5 py-1 text-xs text-cyan-200 transition-colors hover:border-cyan-300/60 hover:bg-slate-800"
              >
                {cmd}
              </button>
            ))}
          </div>

          <div
            ref={logRef}
            role="log"
            aria-live="polite"
            aria-label="Terminal output"
            tabIndex={0}
            className="font-mono-tech flex-1 space-y-2.5 overflow-y-auto bg-[#06090f]/80 p-5 text-xs leading-relaxed"
          >
            {entries.map((entry) => (
              <div key={entry.id} className={entry.isCommand ? 'text-cyan-300' : 'text-slate-200'}>
                {entry.lines.map((line, idx) => (
                  <div key={`${entry.id}-${idx}`} className="whitespace-pre-wrap">
                    {line}
                  </div>
                ))}
              </div>
            ))}
            {typingEntry && (
              <div className="whitespace-pre-wrap text-slate-200">{typingEntry.visibleText}</div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              runCommand(inputValue);
            }}
            className="flex items-center gap-2 border-t border-slate-700/60 bg-slate-950/75 px-4 py-3"
          >
            <label htmlFor="ai-command-input" className="sr-only">
              {AI_COMMAND_CONTENT.inputLabel}
            </label>
            <span aria-hidden="true" className="font-mono-tech text-sm text-cyan-300">
              &gt;
            </span>
            <input
              ref={inputRef}
              id="ai-command-input"
              type="text"
              autoFocus
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder={AI_COMMAND_CONTENT.inputPlaceholder}
              className="font-mono-tech min-h-10 flex-1 rounded-lg border border-slate-700/70 bg-slate-900/90 px-3 text-xs text-white placeholder:text-slate-500"
            />
            <button
              type="submit"
              className="font-mono-tech min-h-10 cursor-pointer rounded-lg border border-cyan-300/60 bg-cyan-400/18 px-4 text-xs font-medium text-cyan-100 transition-colors hover:bg-cyan-400/28"
            >
              {AI_COMMAND_CONTENT.submitLabel}
            </button>
          </form>
        </div>
      )}
    </dialog>
  );
}
