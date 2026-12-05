import { Component, computed, inject, input } from '@angular/core';
import { Preferences } from '../../core/preferences';
import { Report, formatHours } from './report-model';
import { ReportOptions } from '../../core/report-options';

@Component({
  selector: 'app-report-document',
  host: {
    class:
      'block rounded-sm bg-white p-8 text-sm text-zinc-900 shadow-lg [print-color-adjust:exact] print:p-0 print:shadow-none',
  },
  template: `
    @let t = preferences.text();
    @let o = options();
    @let r = report();
    <div class="flex justify-between gap-4">
      <div>
        <h1 class="text-2xl font-bold">{{ o.proforma ? t.proforma : t.workReport }}</h1>
        @if (o.proforma) {
          @if (o.template === 'classic') {
            <p
              class="mt-1 inline-block border px-2 text-xs font-bold uppercase"
              [style.border-color]="o.color"
            >
              {{ t.notInvoice }}
            </p>
          } @else {
            <p class="font-bold">{{ t.disclaimer }}</p>
          }
        }
        @if (o.showIssueDate) {
          <p class="text-zinc-500">{{ t.issued }}: {{ day(today) }}</p>
        }
      </div>
      @if (o.logo) {
        <img [src]="o.logo" alt="" class="max-h-14 max-w-36 self-start object-contain" />
      }
    </div>

    <div class="mt-6 grid grid-cols-2 gap-6 whitespace-pre-line">
      <div>
        @if (o.issuer) {
          <p class="text-xs font-bold text-zinc-500">{{ t.sender }}</p>
          <p>{{ o.issuer }}</p>
        }
      </div>
      <div>
        @if (o.client) {
          <p class="text-xs font-bold text-zinc-500">{{ t.client }}</p>
          <p>{{ o.client }}</p>
        }
      </div>
    </div>

    <p class="mt-6 font-bold">{{ t.project }}: {{ project() }}</p>
    <p>{{ t.period }}: {{ period() }}</p>

    <table class="mt-6 w-full text-left">
      <thead>
        <tr
          class="border-b-2"
          [style.border-color]="o.color"
          [style.background-color]="o.template === 'classic' ? o.color + '14' : null"
        >
          <th class="py-1">{{ t.date }}</th>
          <th>{{ t.description }}</th>
          <th class="text-right">{{ t.hours }}</th>
          @if (showAmounts()) {
            <th class="text-right">{{ t.amount }}</th>
          }
        </tr>
      </thead>
      <tbody>
        @for (line of r.lines; track $index) {
          <tr class="break-inside-avoid border-b border-zinc-200 align-top">
            <td class="py-2 pr-3 whitespace-nowrap">{{ line.date ? day(line.date) : '' }}</td>
            <td class="py-2 wrap-break-word">
              {{ line.description }}
              @if (o.showCommits) {
                @for (commit of line.commits; track $index) {
                  <div class="text-xs text-zinc-500">• {{ commit }}</div>
                }
              }
            </td>
            <td class="py-2 pl-3 text-right whitespace-nowrap">{{ hours(line.hours) }}</td>
            @if (showAmounts()) {
              <td class="py-2 pl-3 text-right whitespace-nowrap">{{ money(line.amount) }}</td>
            }
          </tr>
        }
      </tbody>
    </table>

    <dl class="mt-4 ml-auto grid w-fit break-inside-avoid grid-cols-2 gap-x-8 text-right">
      <dt>{{ t.totalHours }}</dt>
      <dd>{{ hours(r.hours) }}</dd>
      @if (r.subtotal !== null) {
        @if (o.showRate) {
          <dt>{{ t.rate }}</dt>
          <dd>{{ money(rate()) }}</dd>
        }
        <dt>{{ t.subtotal }}</dt>
        <dd>{{ money(r.subtotal) }}</dd>
        @if (r.tax !== null) {
          <dt>{{ o.taxName }} ({{ o.taxPercent }} %)</dt>
          <dd>{{ money(r.tax) }}</dd>
        }
        <dt class="text-lg font-bold" [style.color]="o.template === 'classic' ? o.color : null">
          {{ t.total }}
        </dt>
        <dd class="text-lg font-bold">{{ money(r.total) }}</dd>
      }
    </dl>

    @if (o.footnote) {
      <p class="mt-8 text-xs whitespace-pre-line text-zinc-500">{{ o.footnote }}</p>
    }
  `,
})
export class ReportDocument {
  readonly report = input.required<Report>();
  readonly options = input.required<ReportOptions>();
  readonly project = input.required<string>();
  readonly period = input.required<string>();
  readonly rate = input.required<number>();

  protected readonly preferences = inject(Preferences);
  protected readonly today = new Date().toLocaleDateString('en-CA');
  protected readonly hours = formatHours;
  protected readonly showAmounts = computed(
    () => this.options().showAmounts && this.report().subtotal !== null,
  );

  protected day(date: string): string {
    return date.split('-').reverse().join('/');
  }

  protected money(value: number | null): string {
    if (value === null) {
      return '';
    }
    const locale = this.preferences.language() === 'es' ? 'es-ES' : 'en-GB';
    return new Intl.NumberFormat(locale, { style: 'currency', currency: 'EUR' }).format(value);
  }
}
