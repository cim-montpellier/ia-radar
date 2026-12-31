import { UI_COPY } from '../data/i18n';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import type { Language } from '../types/project';

export function OfflineIndicator({ language }: { language: Language }) {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-medium text-white shadow-lg"
    >
      <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
      <span>{UI_COPY[language].offlineMessage}</span>
    </div>
  );
}
