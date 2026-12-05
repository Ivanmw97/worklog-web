import { Component, computed, inject, model, signal } from '@angular/core';
import { Preset, presetPeriod } from '../core/period';
import { Preferences } from '../core/preferences';
import { Segmented } from './segmented';

const PRESETS: Preset[] = ['all', 'thisMonth', 'lastMonth'];

@Component({
  selector: 'app-period-filter',
  imports: [Segmented],
  host: { class: 'flex flex-wrap items-center gap-2' },
  template: `
    @let t = preferences.text();
    <app-segmented
      class="max-w-full"
      [label]="t.period"
      [options]="options()"
      [value]="selected()"
      (picked)="pick($event)"
    />
    @if (selected() === 'custom') {
      <label class="flex items-center gap-2">
        {{ t.from }}
        <input
          #fromInput
          type="date"
          class="control"
          [value]="from()"
          (change)="from.set(fromInput.value)"
        />
      </label>
      <label class="flex items-center gap-2">
        {{ t.to }}
        <input
          #toInput
          type="date"
          class="control"
          [value]="to()"
          (change)="to.set(toInput.value)"
        />
      </label>
    }
  `,
})
export class PeriodFilter {
  readonly from = model('');
  readonly to = model('');
  protected readonly preferences = inject(Preferences);
  private readonly custom = signal(false);

  protected readonly options = computed(() => {
    const text = this.preferences.text();
    return [...PRESETS, 'custom' as const].map((value) => ({ value, label: text[value] }));
  });
  protected readonly selected = computed(() => {
    const match = PRESETS.find((preset) => {
      const period = presetPeriod(preset, new Date());
      return period.from === this.from() && period.to === this.to();
    });
    return this.custom() || !match ? 'custom' : match;
  });

  protected pick(value: string): void {
    this.custom.set(value === 'custom');
    if (value !== 'custom') {
      const period = presetPeriod(value as Preset, new Date());
      this.from.set(period.from);
      this.to.set(period.to);
    }
  }
}
