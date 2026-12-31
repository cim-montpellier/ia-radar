interface EmptyStateProps {
  title: string;
  body: string;
  actionLabel: string;
  onAction: () => void;
}

export function EmptyState({ title, body, actionLabel, onAction }: EmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-panel)]/50 px-6 py-16 text-center">
      <h3 className="font-display text-lg font-semibold text-[var(--ink-primary)]">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-[var(--ink-secondary)]">{body}</p>
      <button
        type="button"
        onClick={onAction}
        className="mt-5 inline-flex h-9 items-center rounded-lg bg-[var(--ink-primary)] px-4 text-xs font-medium text-[var(--surface-canvas)] transition-opacity hover:opacity-90"
      >
        {actionLabel}
      </button>
    </div>
  );
}
