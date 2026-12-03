import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';

@Component({
  selector: 'app-dashboard-page',
  imports: [RouterLink],
  template: `
    @let t = preferences.text();
    <div class="mt-6 flex gap-2">
      <select disabled class="rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700">
        <option>{{ t.project }}</option>
      </select>
      <select disabled class="rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700">
        <option>{{ t.dates }}</option>
      </select>
    </div>
    <dl class="mt-4 grid grid-cols-3 gap-2 text-center">
      @for (label of [t.week, t.month, t.total]; track $index) {
        <div class="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
          <dt class="text-sm text-zinc-500">{{ label }}</dt>
          <dd class="text-2xl font-semibold">–</dd>
        </div>
      }
    </dl>
    <section class="mt-4 h-40 rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
      <h2 class="text-sm text-zinc-500">{{ t.weeklyHours }}</h2>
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
        @for (entry of store.entries(); track $index) {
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

  protected remove(): void {
    if (confirm(this.preferences.text().confirmDelete)) {
      this.store.clear();
    }
  }
}
