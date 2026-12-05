import { Component, computed, inject, input } from '@angular/core';
import { Entry } from '../core/entry';
import { Preferences } from '../core/preferences';
import { EntryStore } from '../core/entry-store';
import { projectHours, weekStart, weeklySeries } from '../core/stats';

@Component({
  selector: 'app-weekly-chart',
  host: { class: 'block min-w-0' },
  template: `
    <h2 class="sr-only">{{ preferences.text().weeklyHours }}</h2>
    <ol class="flex h-64 items-stretch gap-2">
      @for (week of series(); track week.start) {
        <li
          class="flex min-w-0 flex-1 flex-col items-center justify-end gap-2 text-xs"
          [title]="week.start"
        >
          <span class="font-semibold">{{ week.hours ? week.hours.toFixed(1) : '' }}</span>
          <div
            class="flex w-full max-w-14 flex-col-reverse overflow-hidden rounded-t-lg"
            [style.height.%]="(week.hours / peak()) * 78"
          >
            @for (part of week.parts; track part.name) {
              <div [style.flex-grow]="part.hours" [style.background]="part.color"></div>
            }
          </div>
          <span class="text-mute">{{ week.start.slice(8) }}/{{ week.start.slice(5, 7) }}</span>
        </li>
      }
    </ol>
  `,
})
export class WeeklyChart {
  readonly entries = input.required<Entry[]>();
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  protected readonly series = computed(() =>
    weeklySeries(this.entries()).map((week) => ({
      ...week,
      parts: projectHours(
        this.entries().filter((entry) => entry.date && weekStart(entry.date) === week.start),
        this.store.entries(),
      ),
    })),
  );
  protected readonly peak = computed(() => Math.max(1, ...this.series().map((week) => week.hours)));
}
