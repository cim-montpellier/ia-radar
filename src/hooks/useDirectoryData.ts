import { useEffect, useState } from 'react';
import type {
  DirectoryMeta,
  DirectoryStats,
  ProjectItem,
  SourceHealthItem,
} from '../types/project';

interface DirectoryDataState {
  projects: ProjectItem[];
  meta: DirectoryMeta | null;
  stats: DirectoryStats | null;
  sourcesHealth: SourceHealthItem[];
  loading: boolean;
  error: string | null;
}

async function fetchJson<T>(url: string, timeoutMs = 8000): Promise<T> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal, cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as T;
  } finally {
    window.clearTimeout(timer);
  }
}

export function useDirectoryData(): DirectoryDataState {
  const [state, setState] = useState<DirectoryDataState>({
    projects: [],
    meta: null,
    stats: null,
    sourcesHealth: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    async function load() {
      try {
        const [projects, meta, stats, sourcesHealth] = await Promise.all([
          fetchJson<ProjectItem[]>('./data/projects.json'),
          fetchJson<DirectoryMeta>('./data/meta.json').catch(() => null),
          fetchJson<DirectoryStats>('./data/stats.json').catch(() => null),
          fetchJson<SourceHealthItem[]>('./data/sources-health.json').catch(() => []),
        ]);
        if (!active) return;
        setState({
          projects: Array.isArray(projects) ? projects : [],
          meta,
          stats,
          sourcesHealth: Array.isArray(sourcesHealth) ? sourcesHealth : [],
          loading: false,
          error: null,
        });
      } catch (err) {
        if (!active) return;
        setState({
          projects: [],
          meta: null,
          stats: null,
          sourcesHealth: [],
          loading: false,
          error: err instanceof Error ? err.message : 'Unable to load directory data',
        });
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return state;
}
