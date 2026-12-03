import { DOCUMENT, Service, computed, effect, inject, signal } from '@angular/core';
import { Language, translations } from './translations';

export type Theme = 'light' | 'dark' | 'system';

@Service()
export class Preferences {
  private readonly document = inject(DOCUMENT);

  readonly language = signal<Language>(read('language') === 'en' ? 'en' : 'es');
  readonly theme = signal<Theme>(restoreTheme());
  private readonly systemDark = signal(true);
  readonly dark = computed(() =>
    this.theme() === 'system' ? this.systemDark() : this.theme() === 'dark',
  );
  readonly rate = signal(Math.max(0, Number(read('rate')) || 0));
  readonly text = computed(() => translations[this.language()]);

  constructor() {
    const query = this.document.defaultView?.matchMedia?.('(prefers-color-scheme: dark)');
    if (query) {
      this.systemDark.set(query.matches);
      query.addEventListener('change', (event) => this.systemDark.set(event.matches));
    }
    effect(() => {
      const root = this.document.documentElement;
      root.lang = this.language();
      root.classList.toggle('dark', this.dark());
      root.style.colorScheme = this.dark() ? 'dark' : 'light';
      write('language', this.language());
      write('theme', this.theme());
      write('rate', String(this.rate()));
    });
  }

  toggleLanguage(): void {
    this.language.update((value) => (value === 'es' ? 'en' : 'es'));
  }

  toggleTheme(): void {
    this.theme.set(this.dark() ? 'light' : 'dark');
  }
}

function restoreTheme(): Theme {
  const saved = read('theme');
  return saved === 'light' || saved === 'system' ? saved : 'dark';
}

// El almacenamiento puede lanzar excepciones si el navegador lo bloquea.
function read(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
}
