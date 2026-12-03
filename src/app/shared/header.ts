import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Preferences } from '../core/preferences';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  host: { class: 'block print:hidden' },
  template: `
    <header class="flex items-center justify-between border-b border-zinc-200 py-4 dark:border-zinc-800">
      <a routerLink="/" class="font-semibold">Worklog <span class="text-indigo-500">Web</span></a>
      <div class="flex gap-2">
        <button
          type="button"
          class="rounded-md px-3 py-1 text-sm uppercase hover:bg-indigo-500/10"
          [attr.aria-label]="preferences.text().language"
          (click)="preferences.toggleLanguage()"
        >
          {{ preferences.language() }}
        </button>
        <button
          type="button"
          class="rounded-md px-3 py-1 text-sm hover:bg-indigo-500/10"
          [attr.aria-label]="preferences.text().theme"
          (click)="preferences.toggleTheme()"
        >
          ◐
        </button>
      </div>
    </header>
    <nav class="flex gap-4 pt-3 text-sm">
      <a routerLink="/panel" routerLinkActive="text-indigo-500">{{ preferences.text().panel }}</a>
      <a routerLink="/informe" routerLinkActive="text-indigo-500">{{ preferences.text().report }}</a>
      <a routerLink="/ajustes" routerLinkActive="text-indigo-500">{{ preferences.text().settings }}</a>
    </nav>
  `,
})
export class Header {
  protected readonly preferences = inject(Preferences);
}
