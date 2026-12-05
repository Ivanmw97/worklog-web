import { Component, input, output } from '@angular/core';

export interface Segment {
  value: string;
  label: string;
}

@Component({
  selector: 'app-segmented',
  host: { class: 'card flex flex-wrap gap-1 p-1', role: 'group', '[attr.aria-label]': 'label()' },
  template: `
    @for (option of options(); track option.value) {
      <button
        type="button"
        class="btn-quiet flex-1 px-2 whitespace-nowrap"
        [class.bg-acc]="option.value === value()"
        [class.text-onacc]="option.value === value()"
        [attr.aria-pressed]="option.value === value()"
        (click)="picked.emit(option.value)"
      >
        {{ option.label }}
      </button>
    }
  `,
})
export class Segmented {
  readonly options = input.required<Segment[]>();
  readonly value = input.required<string>();
  readonly label = input.required<string>();
  readonly picked = output<string>();
}
