import { X } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language } from '../types/project';

interface ShortcutsModalProps {
  open: boolean;
  language: Language;
  onClose: () => void;
}

export function ShortcutsModal({ open, language, onClose }: ShortcutsModalProps) {
  if (!open) return null;
  const copy = UI_COPY[language];
  const rows =
    language === 'fr'
      ? [
          ['⌘K / Ctrl+K', 'Ouvrir la palette rapide'],
          ['/', 'Lancer la recherche'],
          ['g', 'Passer en vue Grille'],
          ['l', 'Passer en vue Liste'],
          ['t', 'Basculer thème Sombre / Clair'],
          ['Esc', 'Fermer modale ou fiche projet'],
        ]
      : [
          ['⌘K / Ctrl+K', 'Open command palette'],
          ['/', 'Focus search palette'],
          ['g', 'Switch to Grid view'],
          ['l', 'Switch to List view'],
          ['t', 'Toggle Dark / Light theme'],
          ['Esc', 'Close modal or detail drawer'],
        ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="shortcuts-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-sm rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <h2 id="shortcuts-title" className="font-display text-base font-semibold text-[var(--ink-primary)]">
            {copy.shortcutsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.detailClose}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <dl className="mt-3 space-y-2 text-xs">
          {rows.map(([key, desc]) => (
            <div key={key} className="flex items-center justify-between gap-4">
              <dt className="text-[var(--ink-secondary)]">{desc}</dt>
              <dd>
                <kbd className="rounded border border-[var(--border-subtle)] bg-[var(--surface-elevated)] px-2 py-0.5 font-mono text-[11px] text-[var(--ink-primary)]">
                  {key}
                </kbd>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
