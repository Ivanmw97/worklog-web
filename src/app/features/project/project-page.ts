import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import { sumHours } from '../../core/stats';
import { WeeklyChart } from '../../shared/weekly-chart';

@Component({
  selector: 'app-project-page',
  imports: [RouterLink, WeeklyChart],
  template: `
    @let t = preferences.text();
    <div class="mx-auto flex max-w-5xl flex-col gap-5">
      <a routerLink="/panel" class="text-sm text-acc">← {{ t.panel }}</a>
      @if (!entries().length) {
        <section class="card flex flex-col items-center gap-3 px-6 py-16 text-center">
          <p>{{ t.projectNotFound }}</p>
          <a routerLink="/panel" class="btn">{{ t.backToPanel }}</a>
        </section>
      } @else {
        <div>
          <h1>{{ name() }}</h1>
          <p class="text-mute">{{ t.total }}: {{ total().toFixed(2) }} h</p>
        </div>
        <section class="card p-6"><app-weekly-chart [entries]="entries()" /></section>
        <section class="card p-6">
          <h2 class="font-semibold">{{ t.commits }}</h2>
          <ul class="mt-2 list-disc pl-5 text-sm">
            @for (commit of commits(); track $index) {
              <li class="py-1 wrap-break-word">{{ commit }}</li>
            } @empty {
              <li>{{ t.noCommits }}</li>
            }
          </ul>
        </section>
      }
    </div>
  `,
})
export class ProjectPage {
  readonly name = input.required<string>();
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  protected readonly entries = computed(() =>
    this.store.entries().filter((entry) => entry.project === this.name()),
  );
  protected readonly total = computed(() => sumHours(this.entries()));
  protected readonly commits = computed(() => this.entries().flatMap((entry) => entry.commits));
}
