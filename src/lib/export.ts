import { CATEGORY_LABELS } from '../data/i18n';
import type { Language, ProjectItem } from '../types/project';
import { safeExternalUrl } from './coverGenerator';
import { getActionCtaLabel } from './meta';

function csvCell(value: string | number | null | undefined): string {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  return `"${str.replace(/"/g, '""')}"`;
}

export function formatProjectsCsv(items: ProjectItem[], language: Language): string {
  const header = [
    'ID',
    'Title',
    'Creator',
    'Category',
    'Model',
    'Tier',
    'Score',
    'Metric',
    'URL',
    'Published',
  ].join(',');

  const rows = items.map((item) =>
    [
      csvCell(item.id),
      csvCell(item.title),
      csvCell(item.creator),
      csvCell(CATEGORY_LABELS[language][item.category] ?? item.category),
      csvCell(item.primaryModel),
      csvCell(item.tier),
      csvCell(item.score),
      csvCell(item.metric),
      csvCell(safeExternalUrl(item.url) ?? ''),
      csvCell(item.publishedAt),
    ].join(',')
  );

  return [header, ...rows].join('\n');
}

export function formatProjectMarkdown(project: ProjectItem, language: Language): string {
  const desc = language === 'fr' ? project.shortDescription : project.shortDescriptionEn;
  const cta = getActionCtaLabel(project, language);
  const safeUrl = safeExternalUrl(project.url) ?? project.url;
  const lines = [
    `### ${project.title}`,
    `- **Modèle** : ${project.primaryModel} · **Tier ${project.tier}** (${project.score}/100)`,
    `- **Métrique** : ${project.metric}`,
    `- **Créateur** : ${project.creator}`,
    `- **Résumé** : ${desc}`,
    `- **Lien** : [${cta}](${safeUrl})`,
  ];
  return lines.join('\n');
}

export function formatCompareMarkdown(items: ProjectItem[], language: Language): string {
  const header = `| Projet | Modèle | Tier / Score | Métrique | Lien |`;
  const sep = `| --- | --- | --- | --- | --- |`;
  const rows = items.map((item) => {
    const safeUrl = safeExternalUrl(item.url) ?? '';
    return `| ${item.title} | ${item.primaryModel} | ${item.tier} · ${item.score}/100 | ${item.metric} | [${getActionCtaLabel(item, language)}](${safeUrl}) |`;
  });
  return [header, sep, ...rows].join('\n');
}

export function triggerFileDownload(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export function parseImportedFavoritesJson(
  rawText: string,
  validIds: Set<string>
): string[] {
  const parsed: unknown = JSON.parse(rawText);
  if (!Array.isArray(parsed)) {
    throw new Error('JSON array expected');
  }
  const clean: string[] = [];
  for (const entry of parsed) {
    if (typeof entry === 'string' && validIds.has(entry) && !clean.includes(entry)) {
      clean.push(entry);
    }
  }
  return clean;
}
