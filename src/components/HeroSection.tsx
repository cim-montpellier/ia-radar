import { LayoutGrid, List, Moon, Sun } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import type { Language, ThemeMode, ViewMode } from '../types/project';

interface HeroSectionProps {
  language: Language;
  theme: ThemeMode;
  viewMode: ViewMode;
  totalCount: number;
  modelsCount: number;
  onToggleTheme: () => void;
  onSetLanguage: (lang: Language) => void;
  onChangeViewMode: (mode: ViewMode) => void;
}

export function HeroSection({
  language,
  theme,
  viewMode,
  totalCount,
  modelsCount,
  onToggleTheme,
  onSetLanguage,
  onChangeViewMode,
}: HeroSectionProps) {
  const copy = UI_COPY[language];

  return (
    <section className="relative overflow-hidden border-b border-[var(--border-subtle)]">
      <div
        className="pointer-events-none absolute inset-0 editorial-grid-bg opacity-40 [mask-image:linear-gradient(to_bottom,black_15%,transparent_100%)]"
        aria-hidden="true"
      />
      <div className="relative mx-auto max-w-6xl px-4 pb-5 pt-6 sm:px-6 sm:pb-6 sm:pt-8">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs text-[var(--ink-muted)] tabular-nums">
              <span>{copy.radarPrefix}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{totalCount} {copy.verifiedLabel}</span>
              <span aria-hidden="true" className="mx-2">·</span>
              <span>{modelsCount} {copy.modelsTrackedLabel}</span>
            </p>
            <h1 className="text-[clamp(1.75rem,3.3vw,2.6rem)] font-semibold leading-[1.08] tracking-tight text-[var(--ink-primary)]">
              {copy.heroTitle}
            </h1>
            <p className="max-w-2xl text-sm sm:text-[15px] leading-relaxed text-[var(--ink-secondary)] [text-wrap:pretty]">
              {copy.heroSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div
              role="group"
              aria-label={language === 'fr' ? 'Mode d’affichage' : 'Display layout'}
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'grid'
                    ? 'bg-[var(--surface-elevated)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.viewGrid}</span>
              </button>
              <button
                type="button"
                onClick={() => onChangeViewMode('list')}
                aria-pressed={viewMode === 'list'}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  viewMode === 'list'
                    ? 'bg-[var(--surface-elevated)] text-[var(--ink-primary)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                <List className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{copy.viewList}</span>
              </button>
            </div>

            <div
              role="group"
              aria-label={language === 'fr' ? 'Langue' : 'Language'}
              className="inline-flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] p-0.5 text-xs font-medium"
            >
              <button
                type="button"
                onClick={() => onSetLanguage('fr')}
                aria-pressed={language === 'fr'}
                className={`h-8 rounded-md px-2.5 transition-colors whitespace-nowrap ${
                  language === 'fr'
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-canvas)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => onSetLanguage('en')}
                aria-pressed={language === 'en'}
                className={`h-8 rounded-md px-2.5 transition-colors whitespace-nowrap ${
                  language === 'en'
                    ? 'bg-[var(--ink-primary)] text-[var(--surface-canvas)]'
                    : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
                }`}
              >
                EN
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-panel)] px-3 text-xs font-medium text-[var(--ink-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink-primary)] whitespace-nowrap shrink-0"
              aria-label={theme === 'dark' ? copy.themeToLight : copy.themeToDark}
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{theme === 'dark' ? copy.themeToLight : copy.themeToDark}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
