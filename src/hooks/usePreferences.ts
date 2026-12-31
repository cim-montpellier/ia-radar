import { useCallback, useEffect, useState } from 'react';
import type { Language, ThemeMode, ViewMode } from '../types/project';

const THEME_KEY = 'ai-radar-theme';
const LANG_KEY = 'ai-radar-lang';
const VIEW_KEY = 'ai-radar-view';
const BOOKMARKS_KEY = 'ai-radar-bookmarks';

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function readBookmarks(): string[] {
  const raw = readStorage(BOOKMARKS_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

export function usePreferences() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    const stored = readStorage(THEME_KEY);
    return stored === 'light' || stored === 'dark' ? stored : 'dark';
  });

  const [language, setLanguage] = useState<Language>(() => {
    const stored = readStorage(LANG_KEY);
    return stored === 'en' || stored === 'fr' ? stored : 'fr';
  });

  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    const stored = readStorage(VIEW_KEY);
    return stored === 'list' || stored === 'grid' ? stored : 'grid';
  });

  const [bookmarkIds, setBookmarkIds] = useState<string[]>(() => readBookmarks());

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    writeStorage(THEME_KEY, theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    writeStorage(LANG_KEY, language);
  }, [language]);

  useEffect(() => {
    writeStorage(VIEW_KEY, viewMode);
  }, [viewMode]);

  useEffect(() => {
    writeStorage(BOOKMARKS_KEY, JSON.stringify(bookmarkIds));
  }, [bookmarkIds]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const toggleBookmark = useCallback((id: string) => {
    setBookmarkIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  return {
    theme,
    language,
    viewMode,
    bookmarkIds,
    setLanguage,
    setViewMode,
    setBookmarkIds,
    toggleTheme,
    toggleBookmark,
  };
}
