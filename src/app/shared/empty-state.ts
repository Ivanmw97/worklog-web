import { Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { demoEntries } from '../core/demo';
import { EntryStore } from '../core/entry-store';
import { Preferences } from '../core/preferences';

@Component({
  selector: 'app-empty-state',
  imports: [RouterLink],
  host: { class: 'card flex flex-col items-center gap-4 px-6 py-20 text-center' },
  template: `
    @let t = preferences.text();
    <p class="font-display text-2xl font-bold">{{ t.noData }}</p>
    <p class="text-mute">{{ t.noDataHint }}</p>
    <div class="flex flex-wrap justify-center gap-2">
      <a routerLink="/" class="btn">{{ t.importCsv }}</a>
      <button type="button" class="btn-quiet text-acc" (click)="demo()">{{ t.loadDemo }}</button>
    </div>
  `,
})
export class EmptyState {
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  private readonly router = inject(Router);

  protected demo(): void {
    this.store.replace(demoEntries);
    void this.router.navigateByUrl('/panel');
  }
}
