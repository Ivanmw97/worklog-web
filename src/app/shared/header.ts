import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { Preferences } from '../core/preferences';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  host: { class: 'block shrink-0 md:w-56 print:hidden' },
  template: `
    <div
      class="flex h-full flex-col gap-4 border-b border-line p-4 md:sticky md:top-0 md:h-screen md:border-r md:border-b-0 md:py-7"
    >
      <a routerLink="/" class="px-3 font-display text-xl font-bold">Worklog Web</a>
      <nav class="flex flex-wrap gap-1 md:flex-col">
        @for (item of items(); track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-acc! text-onacc! font-semibold"
            [routerLinkActiveOptions]="{ exact: true }"
            class="flex min-h-11 items-center rounded-lg px-3 text-mute"
          >
            {{ item.label }}
          </a>
        }
      </nav>
      <div class="flex gap-2 md:mt-auto">
        <button
          type="button"
          class="control uppercase"
          [attr.aria-label]="preferences.text().language"
          (click)="preferences.toggleLanguage()"
        >
          {{ preferences.language() }}
        </button>
        <button
          type="button"
          class="control"
          [attr.aria-label]="preferences.text().theme"
          (click)="preferences.toggleTheme()"
        >
          ◐
        </button>
      </div>
    </div>
  `,
})
export class Header {
  protected readonly preferences = inject(Preferences);
  protected readonly items = computed(() => {
    const text = this.preferences.text();
    return [
      { path: '/panel', label: text.panel },
      { path: '/informe', label: text.report },
      { path: '/', label: text.import },
      { path: '/ajustes', label: text.settings },
    ];
  });
}
