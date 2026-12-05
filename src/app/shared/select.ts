import { OverlayModule } from '@angular/cdk/overlay';
import { Combobox, ComboboxPopup, ComboboxWidget } from '@angular/aria/combobox';
import { Listbox, Option } from '@angular/aria/listbox';
import { Component, computed, input, model, signal } from '@angular/core';

export interface SelectOption {
  value: string;
  label: string;
  color?: string;
}

@Component({
  selector: 'app-select',
  imports: [Combobox, ComboboxPopup, ComboboxWidget, Listbox, Option, OverlayModule],
  host: { class: 'block' },
  template: `
    <button
      type="button"
      ngCombobox
      #combobox="ngCombobox"
      [(expanded)]="open"
      [preserveContent]="true"
      [attr.aria-label]="label()"
      class="control flex w-full min-w-60 items-center gap-2 text-left"
    >
      @if (current()?.color; as color) {
        <span class="size-2.5 shrink-0 rounded-full" [style.background]="color"></span>
      }
      <span class="flex-1 truncate">{{ current()?.label }}</span>
      <span aria-hidden="true" class="text-mute">▾</span>
    </button>
    <ng-template
      [cdkConnectedOverlay]="{ origin: combobox.element, usePopover: 'inline', matchWidth: true }"
      [cdkConnectedOverlayOpen]="open()"
    >
      <ng-template ngComboboxPopup [combobox]="combobox">
        <div
          #listbox="ngListbox"
          ngListbox
          ngComboboxWidget
          [tabindex]="-1"
          focusMode="activedescendant"
          selectionMode="explicit"
          [value]="[value()]"
          (valueChange)="pick($event)"
          [activeDescendant]="listbox.activeDescendant()"
          (click)="open.set(false)"
          (keydown.enter)="open.set(false)"
          (keydown.space)="open.set(false)"
          class="card mt-1 max-h-72 w-full overflow-y-auto p-1 shadow-xl"
        >
          @for (option of options(); track option.value) {
            <div
              ngOption
              [value]="option.value"
              [label]="option.label"
              class="group flex min-h-11 cursor-pointer items-center gap-2 rounded-lg px-3 hover:bg-line data-[active=true]:bg-line"
            >
              @if (option.color) {
                <span
                  class="size-2.5 shrink-0 rounded-full"
                  [style.background]="option.color"
                ></span>
              }
              <span class="flex-1 truncate">{{ option.label }}</span>
              <span aria-hidden="true" class="invisible text-acc group-aria-selected:visible"
                >✓</span
              >
            </div>
          }
        </div>
      </ng-template>
    </ng-template>
  `,
})
export class Select {
  readonly options = input.required<SelectOption[]>();
  readonly label = input.required<string>();
  readonly value = model('');
  protected readonly open = signal(false);
  protected readonly current = computed(() =>
    this.options().find((option) => option.value === this.value()),
  );

  protected pick(values: string[]): void {
    if (values.length) {
      this.value.set(values[0]);
    }
  }
}
