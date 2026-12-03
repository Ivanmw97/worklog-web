import { Component, computed, inject, signal } from '@angular/core';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import { filterEntries, sumHours } from '../../core/stats';

@Component({
  selector: 'app-report-page',
  template: `
    @let t = preferences.text();
    <div class="mt-6 flex flex-wrap gap-2 print:hidden">
      <select
        #projectSelect
        [attr.aria-label]="t.project"
        class="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950"
        (change)="project.set(projectSelect.value)"
      >
        <option value="">{{ t.allProjects }}</option>
        @for (name of projects(); track name) {
          <option [value]="name">{{ name }}</option>
        }
      </select>
      <label class="flex items-center gap-2 text-sm">
        {{ t.from }}
        <input #fromInput type="date" (change)="from.set(fromInput.value)" />
      </label>
      <label class="flex items-center gap-2 text-sm">
        {{ t.to }}
        <input #toInput type="date" (change)="to.set(toInput.value)" />
      </label>
    </div>
    <h1 class="mt-6 text-2xl font-semibold">{{ t.report }}</h1>
    <p class="text-sm text-zinc-500">{{ project() || t.allProjects }} {{ from() }} – {{ to() }}</p>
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
        @for (entry of entries(); track $index) {
          <tr class="border-t border-zinc-200 align-top dark:border-zinc-800">
            <td class="py-2 pr-2 whitespace-nowrap">{{ entry.date ?? '–' }}</td>
            <td class="pr-2">{{ entry.project }}</td>
            <td class="pr-2 break-words">{{ entry.description }}</td>
            <td class="text-right">{{ entry.hours.toFixed(2) }}</td>
          </tr>
        }
      </tbody>
    </table>
    <p class="mt-4 text-right font-semibold">{{ t.total }}: {{ total().toFixed(2) }} h</p>
    @if (preferences.rate()) {
      <p class="text-right">{{ t.amount }}: {{ (total() * preferences.rate()).toFixed(2) }} €</p>
    }
    <button
      type="button"
      class="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50 print:hidden"
      [disabled]="!entries().length"
      (click)="print()"
    >
      {{ t.print }}
    </button>
  `,
})
export class ReportPage {
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  protected readonly project = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly projects = computed(() =>
    [...new Set(this.store.entries().map((entry) => entry.project))].sort(),
  );
  protected readonly entries = computed(() =>
    filterEntries(this.store.entries(), {
      project: this.project(),
      from: this.from(),
      to: this.to(),
    }),
  );
  protected readonly total = computed(() => sumHours(this.entries()));

  protected print(): void {
    window.print();
  }
}
