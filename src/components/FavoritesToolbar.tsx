import { Download, FileSpreadsheet, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { UI_COPY } from '../data/i18n';
import {
  formatProjectsCsv,
  parseImportedFavoritesJson,
  triggerFileDownload,
} from '../lib/export';
import type { Language, ProjectItem } from '../types/project';

interface FavoritesToolbarProps {
  language: Language;
  bookmarkIds: string[];
  allProjects: ProjectItem[];
  filteredProjects: ProjectItem[];
  onImport: (ids: string[]) => void;
}

export function FavoritesToolbar({
  language,
  bookmarkIds,
  allProjects,
  filteredProjects,
  onImport,
}: FavoritesToolbarProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [status, setStatus] = useState<string | null>(null);
  const copy = UI_COPY[language];

  function handleExportJson() {
    triggerFileDownload(
      JSON.stringify(bookmarkIds, null, 2),
      'ai-creations-radar-favoris.json',
      'application/json'
    );
  }

  function handleExportCsv() {
    triggerFileDownload(
      formatProjectsCsv(filteredProjects, language),
      'ai-creations-radar-export.csv',
      'text/csv;charset=utf-8'
    );
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validIds = new Set(allProjects.map((p) => p.id));
      const imported = parseImportedFavoritesJson(text, validIds);
      const merged = Array.from(new Set([...bookmarkIds, ...imported]));
      onImport(merged);
      setStatus(`${copy.importSuccess} (${imported.length})`);
    } catch {
      setStatus(copy.importError);
    } finally {
      event.target.value = '';
      window.setTimeout(() => setStatus(null), 2500);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={handleExportJson}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
      >
        <Download className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.exportJson}</span>
      </button>

      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
      >
        <Upload className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.importJson}</span>
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={handleFileChange}
      />

      <button
        type="button"
        onClick={handleExportCsv}
        className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-primary)] hover:border-[var(--border-strong)] whitespace-nowrap"
      >
        <FileSpreadsheet className="h-3.5 w-3.5" aria-hidden="true" />
        <span>{copy.exportCsv}</span>
      </button>

      {status && (
        <span role="status" className="text-xs font-medium text-emerald-500">
          {status}
        </span>
      )}
    </div>
  );
}
