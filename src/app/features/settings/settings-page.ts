import { Component, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import packageJson from '../../../../package.json';
import { createBackup, parseBackup } from '../../core/backup';
import { EntryStore } from '../../core/entry-store';
import { MAX_LOGO_BYTES, readAsDataUrl } from '../../core/logo';
import { Preferences, Theme } from '../../core/preferences';
import {
  ReportOptions,
  defaultOptions,
  persistOptions,
  restoreOptions,
} from '../../core/report-options';
import { Language } from '../../core/translations';
import { Segmented } from '../../shared/segmented';

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule, Segmented],
  template: `
    @let t = preferences.text();
    <div class="mx-auto flex max-w-2xl flex-col gap-5">
      <h1>{{ t.settings }}</h1>

      <section class="card grid gap-4 p-6">
        <h2 class="font-display text-xl font-semibold">{{ t.general }}</h2>
        <div class="grid gap-1">
          {{ t.languageLabel }}
          <app-segmented
            [label]="t.languageLabel"
            [options]="[
              { value: 'es', label: 'Español' },
              { value: 'en', label: 'English' },
            ]"
            [value]="preferences.language()"
            (picked)="setLanguage($event)"
          />
        </div>
        <div class="grid gap-1">
          {{ t.themeLabel }}
          <app-segmented
            [label]="t.themeLabel"
            [options]="[
              { value: 'system', label: t.system },
              { value: 'dark', label: t.dark },
              { value: 'light', label: t.light },
            ]"
            [value]="preferences.theme()"
            (picked)="setTheme($event)"
          />
        </div>
        <label class="grid gap-1">
          {{ t.rateLabel }}
          <input type="number" min="0" step="0.01" [formControl]="rate" class="control" />
        </label>
      </section>

      <form [formGroup]="billing" class="card grid gap-4 p-6">
        <h2 class="font-display text-xl font-semibold">{{ t.billing }}</h2>
        <label class="grid gap-1">
          {{ t.sender }}
          <textarea rows="3" formControlName="issuer" class="control py-2"></textarea>
        </label>
        <div class="grid grid-cols-2 gap-3">
          <label class="grid gap-1">
            {{ t.taxName }}
            <input formControlName="taxName" class="control min-w-0" />
          </label>
          <label class="grid gap-1">
            %
            <input
              type="number"
              min="0"
              step="0.01"
              formControlName="taxPercent"
              class="control min-w-0"
            />
          </label>
        </div>
        <label class="grid gap-1">
          Logo
          <input #logo type="file" accept="image/png,image/jpeg" (change)="setLogo(logo)" />
        </label>
        @if (hasLogo()) {
          <button
            type="button"
            class="btn-quiet justify-self-start text-red-500"
            (click)="removeLogo()"
          >
            {{ t.removeLogo }}
          </button>
        }
      </form>

      <section class="card grid gap-4 p-6">
        <h2 class="font-display text-xl font-semibold">{{ t.yourData }}</h2>
        <p class="text-sm text-mute">{{ t.backupHint }}</p>
        <input
          #backup
          type="file"
          accept=".json,application/json"
          hidden
          (change)="restore(backup)"
        />
        <div class="flex flex-wrap gap-2">
          <button type="button" class="btn" (click)="download()">{{ t.exportBackup }}</button>
          <button type="button" class="control" (click)="backup.click()">
            {{ t.restoreBackup }}
          </button>
          <button type="button" class="btn-quiet text-red-500" (click)="removeAll()">
            {{ t.deleteAll }}
          </button>
        </div>
        @if (message(); as key) {
          <p role="status" class="text-sm">{{ t[key] }}</p>
        }
      </section>

      <section class="card grid gap-2 p-6">
        <h2 class="font-display text-xl font-semibold">{{ t.about }}</h2>
        <p>Worklog Web {{ version }}</p>
        <a
          class="text-acc"
          href="https://github.com/Ivanmw97/worklog-web"
          target="_blank"
          rel="noopener"
          >GitHub</a
        >
        <a
          class="text-acc"
          href="https://github.com/Ivanmw97/worklog-mac"
          target="_blank"
          rel="noopener"
          >{{ t.macApp }}</a
        >
      </section>
    </div>
  `,
})
export class SettingsPage {
  protected readonly preferences = inject(Preferences);
  private readonly store = inject(EntryStore);
  protected readonly version = packageJson.version;
  protected readonly rate = new FormControl(this.preferences.rate(), Validators.min(0));
  protected readonly billing = inject(FormBuilder).nonNullable.group(pickBilling(restoreOptions()));
  protected readonly hasLogo = signal(!!this.billing.controls.logo.value);
  protected readonly message = signal<'logoTooBig' | 'invalidBackup' | 'restored' | null>(null);

  constructor() {
    this.rate.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (this.rate.valid) {
        this.preferences.rate.set(value ?? 0);
      }
    });
    this.billing.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
      this.hasLogo.set(!!this.billing.controls.logo.value);
      persistOptions({ ...restoreOptions(), ...this.billing.getRawValue() });
    });
  }

  protected setLanguage(value: string): void {
    this.preferences.language.set(value as Language);
  }

  protected setTheme(value: string): void {
    this.preferences.theme.set(value as Theme);
  }

  protected async setLogo(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    if (file.size > MAX_LOGO_BYTES) {
      this.message.set('logoTooBig');
      return;
    }
    this.message.set(null);
    this.billing.controls.logo.setValue(await readAsDataUrl(file));
  }

  protected removeLogo(): void {
    this.billing.controls.logo.setValue('');
  }

  protected download(): void {
    const json = createBackup(this.store.entries(), this.preferences.rate(), restoreOptions());
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'worklog-web-backup.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  protected async restore(input: HTMLInputElement): Promise<void> {
    const file = input.files?.[0];
    input.value = '';
    if (!file) {
      return;
    }
    try {
      const data = parseBackup(await file.text());
      if (!confirm(this.preferences.text().confirmRestore)) {
        return;
      }
      this.store.replace(data.entries);
      this.apply(data.rate, data.options);
      this.message.set('restored');
    } catch {
      this.message.set('invalidBackup');
    }
  }

  protected removeAll(): void {
    if (!confirm(this.preferences.text().confirmDeleteAll)) {
      return;
    }
    this.store.clear();
    this.apply(0, defaultOptions);
    this.message.set(null);
  }

  // El formulario guarda sobre lo persistido, así que las opciones se escriben antes.
  private apply(rate: number, options: ReportOptions): void {
    persistOptions(options);
    this.rate.setValue(rate);
    this.billing.setValue(pickBilling(options));
  }
}

function pickBilling({ issuer, taxName, taxPercent, logo }: ReportOptions) {
  return { issuer, taxName, taxPercent, logo };
}
