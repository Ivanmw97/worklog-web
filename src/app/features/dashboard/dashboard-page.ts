import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import {
  filterEntries,
  latestDate,
  monthHours,
  projectColor,
  projectHours,
  sumHours,
  weekHours,
  weekStart,
} from '../../core/stats';
import { EmptyState } from '../../shared/empty-state';
import { PeriodFilter } from '../../shared/period-filter';
import { Select } from '../../shared/select';
import { WeeklyChart } from '../../shared/weekly-chart';

@Component({
  selector: 'app-dashboard-page',
  imports: [Select, PeriodFilter, EmptyState, RouterLink, WeeklyChart],
  template: `
    @let t = preferences.text();
    <div class="mx-auto flex max-w-5xl flex-col gap-5">
      @if (!store.entries().length) {
        <h1>{{ t.panel }}</h1>
        <app-empty-state />
      } @else {
        <div class="flex flex-wrap items-center justify-between gap-3">
          <h1>{{ t.panel }}</h1>
          <div class="flex flex-wrap items-center gap-2">
            <app-select [label]="t.project" [options]="projectOptions()" [(value)]="project" />
            <app-period-filter [(from)]="from" [(to)]="to" />
            <a routerLink="/" class="btn">{{ t.import }}</a>
          </div>
        </div>

        @if (!filtered().length) {
          <section class="card flex flex-col items-center gap-3 px-6 py-16 text-center">
            <p>{{ t.noResults }}</p>
            <button type="button" class="btn" (click)="clearFilters()">{{ t.clearFilters }}</button>
          </section>
        } @else {
          <section class="card flex flex-wrap gap-8 p-6">
            <div class="flex flex-[1_1_12rem] flex-col gap-5">
              <div>
                <p class="font-display text-6xl font-bold">{{ total().toFixed(2) }} h</p>
                <p class="text-mute">{{ t.total }}</p>
              </div>
              <dl class="flex gap-7">
                @for (card of cards(); track $index) {
                  <div class="flex flex-col-reverse">
                    <dt class="text-sm text-mute">{{ card.label }}</dt>
                    <dd class="text-xl font-semibold">
                      {{ card.hours === null ? '–' : card.hours.toFixed(2) + ' h' }}
                    </dd>
                  </div>
                }
              </dl>
              @for (item of breakdown(); track item.name) {
                <a class="block" [routerLink]="['/proyecto', item.name]">
                  <span class="flex justify-between gap-3">
                    <span class="font-semibold">{{ item.name }}</span>
                    <span>{{ item.hours.toFixed(2) }} h</span>
                  </span>
                  <span class="mt-2 block h-2 rounded bg-line">
                    <span
                      class="block h-2 rounded"
                      [style.width.%]="(item.hours / (total() || 1)) * 100"
                      [style.background]="item.color"
                    ></span>
                  </span>
                </a>
              }
            </div>
            <app-weekly-chart class="flex-[3_1_20rem] self-end" [entries]="filtered()" />
          </section>

          <section class="card overflow-x-auto px-6 py-4">
            <table class="w-full min-w-md text-left text-sm">
              <thead class="text-mute">
                <tr>
                  <th class="py-2 font-medium">{{ t.date }}</th>
                  <th class="font-medium">{{ t.project }}</th>
                  <th class="font-medium">{{ t.description }}</th>
                  <th class="text-right font-medium">{{ t.hours }}</th>
                </tr>
              </thead>
              <tbody>
                @for (entry of rows(); track $index) {
                  <tr class="border-t border-line align-top">
                    <td class="py-3 pr-3 whitespace-nowrap text-mute">{{ entry.date ?? '–' }}</td>
                    <td class="py-3 pr-3">
                      <a
                        class="font-semibold hover:underline"
                        [style.color]="color(entry.project)"
                        [routerLink]="['/proyecto', entry.project]"
                        >{{ entry.project }}</a
                      >
                    </td>
                    <td class="py-3 pr-3 wrap-break-word">{{ entry.description }}</td>
                    <td class="py-3 text-right font-semibold">{{ entry.hours.toFixed(2) }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </section>
        }

        <button
          type="button"
          class="btn-quiet self-start text-mute"
          [disabled]="!store.entries().length"
          (click)="remove()"
        >
          {{ t.delete }}
        </button>
      }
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
  protected readonly projectOptions = computed(() => [
    { value: '', label: this.preferences.text().allProjects },
    ...this.projects().map((name) => ({ value: name, label: name, color: this.color(name) })),
  ]);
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
    ];
  });
  protected readonly total = computed(() => sumHours(this.filtered()));
  protected readonly breakdown = computed(() =>
    projectHours(this.filtered(), this.store.entries()),
  );
  protected readonly rows = computed(() =>
    [...this.filtered()].sort((a, b) => (b.date ?? '').localeCompare(a.date ?? '')),
  );

  protected color(project: string): string {
    return projectColor(this.store.entries(), project);
  }

  protected clearFilters(): void {
    this.project.set('');
    this.from.set('');
    this.to.set('');
  }

  protected remove(): void {
    if (confirm(this.preferences.text().confirmDelete)) {
      this.store.clear();
    }
  }
}
