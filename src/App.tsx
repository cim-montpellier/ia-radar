import { useCallback, useEffect, useMemo, useState } from 'react';
import { BentoHighlights } from './components/BentoHighlights';
import { CollectionsView } from './components/CollectionsView';
import { CommandPalette } from './components/CommandPalette';
import { CompareTray } from './components/CompareTray';
import { EmptyState } from './components/EmptyState';
import { FavoritesToolbar } from './components/FavoritesToolbar';
import { FilterBar } from './components/FilterBar';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PipelineView } from './components/PipelineView';
import { ProjectCard } from './components/ProjectCard';
import { ProjectDetailDrawer } from './components/ProjectDetailDrawer';
import { ProjectRow } from './components/ProjectRow';
import { ShortcutsModal } from './components/ShortcutsModal';
import { MODEL_ORDER, UI_COPY } from './data/i18n';
import { useDirectoryData } from './hooks/useDirectoryData';
import { useKeyboardShortcuts } from './hooks/useKeyboardShortcuts';
import { usePreferences } from './hooks/usePreferences';
import {
  DEFAULT_FILTERS,
  countByCategory,
  filterAndSortProjects,
  getTopBentoProjects,
  hasActiveFilters,
} from './lib/filters';
import { parseHashState, serializeHashState } from './lib/hashState';
import type { FilterState, ProjectItem, RouteView } from './types/project';

export default function App() {
  const initialHash = useMemo(() => parseHashState(window.location.hash), []);
  const [activeView, setActiveView] = useState<RouteView>(initialHash.view);
  const [filters, setFilters] = useState<FilterState>(initialHash.filters);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(initialHash.projectSlug);
  const [commandOpen, setCommandOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);

  const { projects, meta, stats, sourcesHealth, loading, error } = useDirectoryData();
  const {
    theme,
    language,
    viewMode,
    bookmarkIds,
    setLanguage,
    setViewMode,
    setBookmarkIds,
    toggleTheme,
    toggleBookmark,
  } = usePreferences();

  const copy = UI_COPY[language];
  const bookmarkSet = useMemo(() => new Set(bookmarkIds), [bookmarkIds]);
  const compareSet = useMemo(() => new Set(compareIds), [compareIds]);

  useEffect(() => {
    const nextHash = serializeHashState(activeView, filters, selectedSlug);
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
  }, [activeView, filters, selectedSlug]);

  useEffect(() => {
    function handleHashChange() {
      const parsed = parseHashState(window.location.hash);
      setActiveView(parsed.view);
      setFilters(parsed.filters);
      setSelectedSlug(parsed.projectSlug);
    }
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleOpenCommand = useCallback(() => setCommandOpen(true), []);
  const handleEscape = useCallback(() => {
    if (shortcutsOpen) setShortcutsOpen(false);
    else if (compareOpen) setCompareOpen(false);
    else if (commandOpen) setCommandOpen(false);
    else if (selectedSlug) setSelectedSlug(null);
  }, [shortcutsOpen, compareOpen, commandOpen, selectedSlug]);

  useKeyboardShortcuts({
    onOpenCommand: handleOpenCommand,
    onEscape: handleEscape,
    onGridView: useCallback(() => setViewMode('grid'), [setViewMode]),
    onListView: useCallback(() => setViewMode('list'), [setViewMode]),
    onToggleTheme: toggleTheme,
  });

  const categoryCounts = useMemo(() => countByCategory(projects), [projects]);
  const bentoItems = useMemo(() => getTopBentoProjects(projects), [projects]);
  const filteredProjects = useMemo(
    () =>
      filterAndSortProjects(projects, filters, {
        favoritesOnly: activeView === 'favorites',
        favoriteIds: bookmarkSet,
      }),
    [projects, filters, activeView, bookmarkSet]
  );

  const selectedProject = useMemo(
    () => projects.find((item) => item.slug === selectedSlug) ?? null,
    [projects, selectedSlug]
  );

  const comparedItems = useMemo(
    () => compareIds.map((id) => projects.find((p) => p.id === id)).filter((p): p is ProjectItem => Boolean(p)),
    [compareIds, projects]
  );

  const toggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((item) => item !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }, []);

  function updateFilters(patch: Partial<FilterState>) {
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleNavigate(view: RouteView) {
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  function handleApplyCollection(patch: Partial<FilterState>) {
    setFilters({ ...DEFAULT_FILTERS, ...patch });
    setActiveView('explore');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }

  const showCatalog = activeView === 'explore' || activeView === 'favorites';
  const showBento = activeView === 'explore' && !hasActiveFilters(filters) && !loading && !error;
  const modelsTracked = meta?.trackedModels ?? MODEL_ORDER.length - 1;

  return (
    <div className="flex min-h-screen flex-col bg-[var(--surface-canvas)] text-[var(--ink-primary)]">
      <Header
        activeView={activeView}
        language={language}
        favoriteCount={bookmarkIds.length}
        lastUpdatedAt={meta?.lastUpdatedAt}
        onNavigate={handleNavigate}
        onOpenSearch={() => setCommandOpen(true)}
      />

      <main className="flex-1 pb-20">
        {activeView === 'explore' && (
          <HeroSection
            language={language}
            theme={theme}
            viewMode={viewMode}
            totalCount={projects.length}
            modelsCount={modelsTracked}
            onToggleTheme={toggleTheme}
            onSetLanguage={setLanguage}
            onChangeViewMode={setViewMode}
          />
        )}

        {activeView === 'collections' && (
          <CollectionsView
            projects={projects}
            language={language}
            onApplyCollection={handleApplyCollection}
            onSelectProject={(project) => setSelectedSlug(project.slug)}
          />
        )}

        {activeView === 'pipeline' && (
          <PipelineView
            projects={projects}
            meta={meta}
            stats={stats}
            sourcesHealth={sourcesHealth}
            language={language}
          />
        )}

        {showCatalog && (
          <section className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
            {activeView === 'favorites' && (
              <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <h1 className="font-display text-3xl font-semibold tracking-tight text-[var(--ink-primary)]">
                    {copy.navFavorites}
                  </h1>
                  <p className="mt-1 text-sm text-[var(--ink-secondary)]">
                    {bookmarkIds.length} {copy.verifiedLabel}
                  </p>
                </div>
                <FavoritesToolbar
                  language={language}
                  bookmarkIds={bookmarkIds}
                  allProjects={projects}
                  filteredProjects={filteredProjects}
                  onImport={setBookmarkIds}
                />
              </div>
            )}

            <FilterBar
              filters={filters}
              language={language}
              categoryCounts={categoryCounts}
              resultCount={filteredProjects.length}
              onChange={updateFilters}
              onReset={() => setFilters(DEFAULT_FILTERS)}
            />

            {showBento && (
              <div className="mt-6">
                <BentoHighlights
                  items={bentoItems}
                  language={language}
                  onSelect={(project) => setSelectedSlug(project.slug)}
                />
              </div>
            )}

            <div className="mt-6">
              {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="h-80 animate-pulse rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]"
                    />
                  ))}
                </div>
              ) : error ? (
                <EmptyState
                  title={language === 'fr' ? 'Chargement impossible' : 'Unable to load radar'}
                  body={error}
                  actionLabel={language === 'fr' ? 'Recharger' : 'Reload'}
                  onAction={() => window.location.reload()}
                />
              ) : filteredProjects.length === 0 ? (
                <EmptyState
                  title={
                    activeView === 'favorites' && bookmarkIds.length === 0
                      ? copy.emptyFavoritesTitle
                      : copy.emptyFilterTitle
                  }
                  body={
                    activeView === 'favorites' && bookmarkIds.length === 0
                      ? copy.emptyFavoritesBody
                      : copy.emptyFilterBody
                  }
                  actionLabel={
                    activeView === 'favorites' && bookmarkIds.length === 0
                      ? copy.exploreAction
                      : copy.resetFilters
                  }
                  onAction={() => {
                    if (activeView === 'favorites' && bookmarkIds.length === 0) handleNavigate('explore');
                    else setFilters(DEFAULT_FILTERS);
                  }}
                />
              ) : viewMode === 'grid' ? (
                <div data-testid="project-grid" className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {filteredProjects.map((project) => (
                    <ProjectCard
                      key={project.id}
                      project={project}
                      language={language}
                      isBookmarked={bookmarkSet.has(project.id)}
                      isCompared={compareSet.has(project.id)}
                      compareDisabled={compareIds.length >= 3}
                      onSelect={(p) => setSelectedSlug(p.slug)}
                      onToggleBookmark={toggleBookmark}
                      onToggleCompare={toggleCompare}
                    />
                  ))}
                </div>
              ) : (
                <div
                  data-testid="project-list"
                  className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-panel)]"
                >
                  {filteredProjects.map((project) => (
                    <ProjectRow
                      key={project.id}
                      project={project}
                      language={language}
                      isBookmarked={bookmarkSet.has(project.id)}
                      isCompared={compareSet.has(project.id)}
                      compareDisabled={compareIds.length >= 3}
                      onSelect={(p) => setSelectedSlug(p.slug)}
                      onToggleBookmark={toggleBookmark}
                      onToggleCompare={toggleCompare}
                    />
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </main>

      <Footer
        language={language}
        onNavigate={handleNavigate}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <OfflineIndicator language={language} />

      <ShortcutsModal
        open={shortcutsOpen}
        language={language}
        onClose={() => setShortcutsOpen(false)}
      />

      <CompareTray
        items={comparedItems}
        language={language}
        open={compareOpen}
        onOpenModal={() => setCompareOpen(true)}
        onCloseModal={() => setCompareOpen(false)}
        onRemove={toggleCompare}
        onClear={() => {
          setCompareIds([]);
          setCompareOpen(false);
        }}
      />

      <CommandPalette
        open={commandOpen}
        projects={projects}
        language={language}
        onClose={() => setCommandOpen(false)}
        onSelect={(project) => setSelectedSlug(project.slug)}
      />

      <ProjectDetailDrawer
        project={selectedProject}
        allProjects={projects}
        language={language}
        isBookmarked={selectedProject ? bookmarkSet.has(selectedProject.id) : false}
        isCompared={selectedProject ? compareSet.has(selectedProject.id) : false}
        compareDisabled={compareIds.length >= 3}
        onClose={() => setSelectedSlug(null)}
        onSelect={(project) => setSelectedSlug(project.slug)}
        onToggleBookmark={toggleBookmark}
        onToggleCompare={toggleCompare}
      />
    </div>
  );
}
