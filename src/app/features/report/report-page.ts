import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';
import { filterEntries } from '../../core/stats';
import { ReportDocument } from './report-document';
import { buildReport } from './report-model';
import { ReportOptions, persistOptions, restoreOptions } from './report-options';

const MAX_LOGO_BYTES = 500_000;

@Component({
  selector: 'app-report-page',
  imports: [ReactiveFormsModule, ReportDocument],
  styles: `
    .field {
      display: grid;
      gap: 0.25rem;
    }
    .field input:not([type='color']),
    .field select,
    .field textarea {
      width: 100%;
      border: 1px solid #71717a80;
      border-radius: 0.375rem;
      padding: 0.4rem 0.6rem;
      background: transparent;
    }
    option {
      color: #18181b;
    }
  `,
  template: `
    @let t = preferences.text();
    <div class="mt-6 grid gap-3 text-sm sm:grid-cols-2 print:hidden">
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
          <input #fromInput type="date" (change)="from.set(fromInput.value)" />
        </label>
        <label class="field">
          {{ t.to }}
          <input #toInput type="date" (change)="to.set(toInput.value)" />
        </label>
      </div>
    </div>

    <form [formGroup]="form" class="mt-3 grid gap-3 text-sm print:hidden">
      <details open class="rounded-lg border border-zinc-500/30 p-3">
        <summary class="cursor-pointer font-semibold">{{ t.content }}</summary>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
          <label><input type="checkbox" formControlName="proforma" /> {{ t.proforma }}</label>
          <label><input type="checkbox" formControlName="showCommits" /> {{ t.showCommits }}</label>
          <label class="field">
            {{ t.detail }}
            <select formControlName="detail">
              <option value="entries">{{ t.byEntry }}</option>
              <option value="activities">{{ t.byActivity }}</option>
            </select>
          </label>
        </div>
      </details>
      <details class="rounded-lg border border-zinc-500/30 p-3">
        <summary class="cursor-pointer font-semibold">{{ t.clientAmounts }}</summary>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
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
      </details>
      <details class="rounded-lg border border-zinc-500/30 p-3">
        <summary class="cursor-pointer font-semibold">{{ t.appearance }}</summary>
        <div class="mt-3 grid gap-3 sm:grid-cols-2">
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
      </details>
    </form>

    <button
      type="button"
      class="mt-4 rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50 print:hidden"
      [disabled]="!report().lines.length"
      (click)="print()"
    >
      {{ t.print }}
    </button>

    <app-report-document
      class="mt-4 print:mt-0"
      [report]="report()"
      [options]="options()"
      [project]="project()"
      [period]="period()"
      [rate]="preferences.rate()"
    />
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
    const reader = new FileReader();
    reader.onload = () => this.form.controls.logo.setValue(String(reader.result));
    reader.readAsDataURL(file);
  }

  protected print(): void {
    window.print();
  }
}
