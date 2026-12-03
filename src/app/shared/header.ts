import { Component, inject } from '@angular/core';
import { Preferences } from '../core/preferences';

@Component({
  selector: 'app-header',
  template: `
    <header class="flex items-center justify-between border-b border-zinc-200 py-4 dark:border-zinc-800">
      <span class="font-semibold">Worklog <span class="text-indigo-500">Web</span></span>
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
  `,
})
export class Header {
  protected readonly preferences = inject(Preferences);
}
