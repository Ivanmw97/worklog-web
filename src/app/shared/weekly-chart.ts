import { Component, computed, inject, input } from '@angular/core';
import { Entry } from '../core/entry';
import { Preferences } from '../core/preferences';
import { weeklySeries } from '../core/stats';

@Component({
  selector: 'app-weekly-chart',
  host: { class: 'block rounded-lg border border-zinc-200 p-4 dark:border-zinc-800' },
  template: `
    <h2 class="text-sm text-zinc-500">{{ preferences.text().weeklyHours }}</h2>
    <ol class="mt-3 flex h-32 gap-2">
      @for (week of series(); track week.start) {
        <li class="flex flex-1 flex-col items-center justify-end gap-1 text-xs" [title]="week.start">
          <span>{{ week.hours ? week.hours.toFixed(1) : '' }}</span>
          <div class="w-full rounded-t bg-indigo-500" [style.height.%]="(week.hours / peak()) * 70"></div>
          <span class="text-zinc-500">{{ week.start.slice(8) }}/{{ week.start.slice(5, 7) }}</span>
        </li>
      }
    </ol>
  `,
})
export class WeeklyChart {
  readonly entries = input.required<Entry[]>();
  protected readonly preferences = inject(Preferences);
  protected readonly series = computed(() => weeklySeries(this.entries()));
  protected readonly peak = computed(() => Math.max(1, ...this.series().map((week) => week.hours)));
}
