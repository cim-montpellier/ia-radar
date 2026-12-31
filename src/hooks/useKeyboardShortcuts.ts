import { useEffect } from 'react';

interface ShortcutHandlers {
  onOpenCommand: () => void;
  onEscape: () => void;
  onGridView?: () => void;
  onListView?: () => void;
  onToggleTheme?: () => void;
}

export function useKeyboardShortcuts({
  onOpenCommand,
  onEscape,
  onGridView,
  onListView,
  onToggleTheme,
}: ShortcutHandlers): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        onOpenCommand();
        return;
      }

      if (event.key === 'Escape') {
        onEscape();
        return;
      }

      if (isEditable || event.metaKey || event.ctrlKey || event.altKey) return;

      const key = event.key.toLowerCase();
      if (key === '/') {
        event.preventDefault();
        onOpenCommand();
      } else if (key === 'g' && onGridView) {
        onGridView();
      } else if (key === 'l' && onListView) {
        onListView();
      } else if (key === 't' && onToggleTheme) {
        onToggleTheme();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onOpenCommand, onEscape, onGridView, onListView, onToggleTheme]);
}
