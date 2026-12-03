export const defaultOptions = {
  proforma: true,
  detail: 'entries' as 'entries' | 'activities',
  showCommits: false,
  issuer: '',
  client: '',
  taxName: 'IGIC',
  taxPercent: 0,
  template: 'simple' as 'simple' | 'classic',
  color: '#3c38a0',
  showIssueDate: true,
  showRate: true,
  showAmounts: true,
  footnote: '',
  logo: '',
};

export type ReportOptions = typeof defaultOptions;

const KEY = 'report-options';

export function restoreOptions(): ReportOptions {
  try {
    return { ...defaultOptions, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') };
  } catch {
    return { ...defaultOptions };
  }
}

export function persistOptions(options: ReportOptions): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(options));
  } catch {
    return;
  }
}
