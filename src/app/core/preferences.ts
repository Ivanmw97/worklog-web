import { DOCUMENT, Service, computed, effect, inject, signal } from '@angular/core';
import { Language, translations } from './translations';

export type Theme = 'light' | 'dark';

@Service()
export class Preferences {
  private readonly document = inject(DOCUMENT);

  readonly language = signal<Language>(read('language') === 'en' ? 'en' : 'es');
  readonly theme = signal<Theme>(read('theme') === 'light' ? 'light' : 'dark');
  readonly rate = signal(Math.max(0, Number(read('rate')) || 0));
  readonly text = computed(() => translations[this.language()]);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      root.lang = this.language();
      root.classList.toggle('dark', this.theme() === 'dark');
      root.style.colorScheme = this.theme();
      write('language', this.language());
      write('theme', this.theme());
      write('rate', String(this.rate()));
    });
  }

  toggleLanguage(): void {
    this.language.update((value) => (value === 'es' ? 'en' : 'es'));
  }

  toggleTheme(): void {
    this.theme.update((value) => (value === 'dark' ? 'light' : 'dark'));
  }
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
