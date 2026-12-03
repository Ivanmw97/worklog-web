import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import { MAX_LOGO_BYTES, readAsDataUrl } from '../../core/logo';
import { filterEntries } from '../../core/stats';
import { EmptyState } from '../../shared/empty-state';
import { ReportDocument } from './report-document';
import { buildReport, formatHours } from './report-model';
import { ReportOptions, persistOptions, restoreOptions } from '../../core/report-options';

@Component({
  selector: 'app-report-page',
  imports: [ReactiveFormsModule, ReportDocument, EmptyState],
  host: { class: 'block' },
  styles: `
    .field {
      display: grid;
      gap: 0.35rem;
    }
    .field input:not([type='color']),
    .field select,
    .field textarea {
      width: 100%;
      min-height: 2.75rem;
      border: 1px solid var(--line);
      border-radius: 0.5rem;
      padding: 0.4rem 0.75rem;
      background: var(--card);
    }
  `,
  template: `
    @let t = preferences.text();
    @if (!projects().length) {
      <div class="mx-auto flex max-w-3xl flex-col gap-4">
        <h1>{{ t.report }}</h1>
        <app-empty-state />
      </div>
    } @else {
    <div class="flex flex-col gap-8 xl:flex-row xl:items-start print:block">
      <section class="flex flex-col gap-4 text-sm xl:w-80 xl:shrink-0 print:hidden">
        <h1>{{ t.report }}</h1>
        <div class="card flex gap-1 p-1">
          @for (kind of [true, false]; track kind) {
            <button type="button" class="btn-quiet flex-1" [class.bg-acc]="options().proforma === kind" [class.text-onacc]="options().proforma === kind" [attr.aria-pressed]="options().proforma === kind" (click)="form.controls.proforma.setValue(kind)">
              {{ kind ? t.proforma : t.workReport }}
            </button>
          }
        </div>
        <label class="field">
          {{ t.project }}
          <select #projectSelect (change)="selected.set(projectSelect.value)">
            @for (name of projects(); track name) {
              <option [value]="name" [selected]="name === project()">{{ name }}</option>
            }
          </select>
        </label>
        <div class="grid grid-cols-2 gap-2">
          <label class="field">
            {{ t.from }}
            <input #fromInput type="date" [value]="from()" (change)="from.set(fromInput.value)" />
          </label>
          <label class="field">
            {{ t.to }}
            <input #toInput type="date" [value]="to()" (change)="to.set(toInput.value)" />
          </label>
        </div>
        <div class="flex flex-wrap gap-1 border-b border-line">
          @for (item of tabs; track item) {
            <button type="button" class="min-h-11 px-2" [class.text-acc]="tab() === item" [class.font-semibold]="tab() === item" [attr.aria-pressed]="tab() === item" (click)="tab.set(item)">
              {{ t[item] }}
            </button>
          }
        </div>
        <form [formGroup]="form">
          @if (tab() === 'content') {
        <div class="grid gap-4">
          <label><input type="checkbox" formControlName="showCommits" /> {{ t.showCommits }}</label>
          <label class="field">
            {{ t.detail }}
            <select formControlName="detail">
              <option value="entries">{{ t.byEntry }}</option>
              <option value="activities">{{ t.byActivity }}</option>
            </select>
          </label>
        </div>
          }
          @if (tab() === 'clientAmounts') {
        <div class="grid gap-4">
          <label class="field">{{ t.sender }} <textarea rows="3" formControlName="issuer"></textarea></label>
          <label class="field">{{ t.client }} <textarea rows="3" formControlName="client"></textarea></label>
          <label class="field">
            {{ t.rateLabel }}
            <input #rateInput type="number" min="0" step="0.01" [value]="preferences.rate()" (input)="setRate(rateInput.valueAsNumber)" />
          </label>
          <div class="grid grid-cols-2 gap-2">
            <label class="field">{{ t.taxName }} <input formControlName="taxName" /></label>
            <label class="field">% <input type="number" min="0" step="0.01" formControlName="taxPercent" /></label>
          </div>
        </div>
          }
          @if (tab() === 'appearance') {
        <div class="grid gap-4">
          <label class="field">
            {{ t.template }}
            <select formControlName="template">
              <option value="simple">{{ t.simple }}</option>
              <option value="classic">{{ t.classic }}</option>
            </select>
          </label>
          <label class="field">{{ t.color }} <input type="color" formControlName="color" /></label>
          <label><input type="checkbox" formControlName="showIssueDate" /> {{ t.showIssueDate }}</label>
          <label><input type="checkbox" formControlName="showRate" /> {{ t.showRate }}</label>
          <label><input type="checkbox" formControlName="showAmounts" /> {{ t.showAmounts }}</label>
          <label class="field">{{ t.footnote }} <textarea rows="2" formControlName="footnote"></textarea></label>
          <label class="field">Logo <input #logoInput type="file" accept="image/png,image/jpeg" (change)="setLogo(logoInput)" /></label>
          @if (options().logo) {
            <button type="button" class="justify-self-start text-red-500" (click)="form.controls.logo.setValue('')">
              {{ t.removeLogo }}
            </button>
          }
          @if (logoTooBig()) {
            <p role="alert" class="text-red-500">{{ t.logoTooBig }}</p>
          }
        </div>
          }
        </form>
        <p class="text-lg font-semibold">{{ summary() }}</p>
        <button type="button" class="btn" [disabled]="!report().lines.length" (click)="print()">{{ t.print }}</button>
      </section>
      <div class="min-w-0 flex-1 overflow-x-auto print:overflow-visible">
        @if (report().lines.length) {
          <app-report-document class="mx-auto max-w-2xl" [report]="report()" [options]="options()" [project]="project()" [period]="period()" [rate]="preferences.rate()" />
        } @else {
          <section class="card flex flex-col items-center gap-3 px-6 py-16 text-center print:hidden">
            <p>{{ t.noResults }}</p>
            <button type="button" class="btn" (click)="clearDates()">{{ t.clearFilters }}</button>
          </section>
        }
      </div>
    </div>
    }
  `,
})
export class ReportPage {
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  protected readonly form = inject(FormBuilder).nonNullable.group(restoreOptions());
  protected readonly selected = signal('');
  protected readonly from = signal('');
  protected readonly to = signal('');
  protected readonly logoTooBig = signal(false);
  protected readonly tabs = ['content', 'clientAmounts', 'appearance'] as const;
  protected readonly tab = signal<'content' | 'clientAmounts' | 'appearance'>('content');

  private readonly changes = toSignal(this.form.valueChanges);
  protected readonly options = computed<ReportOptions>(() => {
    this.changes();
    return this.form.getRawValue();
  });

  protected readonly projects = computed(() =>
    [...new Set(this.store.entries().map((entry) => entry.project))].sort(),
  );
  // Una proforma es de un solo proyecto, como en Worklog.
  protected readonly project = computed(() =>
    this.projects().includes(this.selected()) ? this.selected() : (this.projects()[0] ?? ''),
  );
  private readonly entries = computed(() =>
    filterEntries(this.store.entries(), {
      project: this.project(),
      from: this.from(),
      to: this.to(),
    }),
  );
  protected readonly report = computed(() =>
    buildReport(this.entries(), this.options().detail, this.preferences.rate(), this.options().taxPercent || 0),
  );
  protected readonly period = computed(() => {
    const dates = this.entries().flatMap((entry) => entry.date ?? []).sort();
    const format = (date?: string) => (date ? date.split('-').reverse().join('/') : '…');
    return `${format(this.from() || dates[0])} – ${format(this.to() || dates.at(-1))}`;
  });

  protected readonly summary = computed(() => {
    const { hours, total } = this.report();
    return total === null ? formatHours(hours) : `${formatHours(hours)} · ${total.toFixed(2)} €`;
  });

  constructor() {
    this.form.valueChanges
      .pipe(takeUntilDestroyed())
      .subscribe(() => persistOptions(this.form.getRawValue()));
  }

  protected setRate(value: number): void {
    this.preferences.rate.set(value > 0 ? value : 0);
  }

  protected setLogo(input: HTMLInputElement): void {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    this.logoTooBig.set(file.size > MAX_LOGO_BYTES);
    if (this.logoTooBig()) {
      return;
    }
    void readAsDataUrl(file).then((logo) => this.form.controls.logo.setValue(logo));
  }

  protected clearDates(): void {
    this.from.set('');
    this.to.set('');
  }

  protected print(): void {
    window.print();
  }
}
