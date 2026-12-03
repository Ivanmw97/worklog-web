import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import {
  filterEntries,
  latestDate,
  monthHours,
  sumHours,
  weekHours,
  weekStart,
  weeklySeries,
} from '../../core/stats';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink],
  template: `
    @let t = preferences.text();
    <div class="mt-6 flex flex-wrap gap-2">
      <select
        #projectSelect
        [attr.aria-label]="t.project"
        class="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
        (change)="project.set(projectSelect.value)"
      >
        <option value="">{{ t.allProjects }}</option>
        @for (name of projects(); track name) {
          <option [value]="name" [selected]="name === project()">{{ name }}</option>
        }
      </select>
      <label class="flex items-center gap-2 text-sm">
        {{ t.from }}
        <input
          #fromInput
          type="date"
          class="rounded-md border border-zinc-300 bg-transparent px-2 py-2 dark:border-zinc-700"
          (change)="from.set(fromInput.value)"
        />
      </label>
      <label class="flex items-center gap-2 text-sm">
        {{ t.to }}
        <input
          #toInput
          type="date"
          class="rounded-md border border-zinc-300 bg-transparent px-2 py-2 dark:border-zinc-700"
          (change)="to.set(toInput.value)"
        />
      </label>
    </div>
    <dl class="mt-4 grid grid-cols-3 gap-2 text-center">
      @for (card of cards(); track $index) {
        <div class="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
          <dt class="text-sm text-zinc-500">{{ card.label }}</dt>
          <dd class="text-2xl font-semibold">{{ card.hours === null ? '–' : card.hours.toFixed(2) }}</dd>
        </div>
      }
    </dl>
    <section class="mt-4 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 class="text-sm text-zinc-500">{{ t.weeklyHours }}</h2>
      <ol class="mt-3 flex h-32 gap-2">
        @for (week of series(); track week.start) {
          <li class="flex flex-1 flex-col items-center justify-end gap-1 text-xs" [title]="week.start">
            <span>{{ week.hours ? week.hours.toFixed(1) : '' }}</span>
            <div class="w-full rounded-t bg-indigo-500" [style.height.%]="(week.hours / peak()) * 70"></div>
            <span class="text-zinc-500">{{ week.start.slice(8) }}/{{ week.start.slice(5, 7) }}</span>
          </li>
        }
      </ol>
    </section>
    <table class="mt-4 w-full text-left text-sm">
      <thead class="text-zinc-500">
        <tr>
          <th class="py-2">{{ t.date }}</th>
          <th>{{ t.project }}</th>
          <th>{{ t.description }}</th>
          <th class="text-right">{{ t.hours }}</th>
        </tr>
      </thead>
      <tbody>
        @for (entry of filtered(); track $index) {
          <tr class="border-t border-zinc-200 align-top dark:border-zinc-800">
            <td class="py-2 pr-2 whitespace-nowrap">{{ entry.date ?? '–' }}</td>
            <td class="pr-2">{{ entry.project }}</td>
            <td class="pr-2 break-words">{{ entry.description }}</td>
            <td class="text-right">{{ entry.hours.toFixed(2) }}</td>
          </tr>
        }
      </tbody>
    </table>
    <div class="mt-6 flex gap-2">
      <a routerLink="/" class="rounded-md bg-indigo-600 px-4 py-2 text-white">{{ t.import }}</a>
      <button
        type="button"
        class="rounded-md px-4 py-2 disabled:opacity-50"
        [disabled]="!store.entries().length"
        (click)="remove()"
      >{{ t.delete }}</button>
    </div>
  `,
})
export class DashboardPage {
  protected readonly preferences = inject(Preferences);
  protected readonly store = inject(EntryStore);

  protected readonly project = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');

  protected readonly projects = computed(() =>
    [...new Set(this.store.entries().map((entry) => entry.project))].sort(),
  );
  protected readonly filtered = computed(() =>
    filterEntries(this.store.entries(), {
      project: this.project(),
      from: this.from(),
      to: this.to(),
    }),
  );
  protected readonly cards = computed(() => {
    const entries = this.filtered();
    const latest = latestDate(entries);
    const text = this.preferences.text();
    return [
      { label: text.week, hours: latest ? weekHours(entries, weekStart(latest)) : null },
      { label: text.month, hours: latest ? monthHours(entries, latest) : null },
      { label: text.total, hours: sumHours(entries) },
    ];
  });
  protected readonly series = computed(() => weeklySeries(this.filtered()));
  protected readonly peak = computed(() => Math.max(1, ...this.series().map((week) => week.hours)));

  protected remove(): void {
    if (confirm(this.preferences.text().confirmDelete)) {
      this.store.clear();
    }
  }
}
