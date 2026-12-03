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
    <a routerLink="/panel" class="mt-6 inline-block text-sm text-indigo-500">← {{ t.panel }}</a>
    <h1 class="mt-2 text-2xl font-semibold">{{ name() }}</h1>
    <p class="text-zinc-500">{{ t.total }}: {{ total().toFixed(2) }} h</p>
    <app-weekly-chart class="mt-4" [entries]="entries()" />
    <h2 class="mt-6 font-semibold">{{ t.commits }}</h2>
    <ul class="mt-2 list-disc pl-5 text-sm">
      @for (commit of commits(); track $index) {
        <li class="break-words">{{ commit }}</li>
      } @empty {
        <li>{{ t.noCommits }}</li>
      }
    </ul>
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
