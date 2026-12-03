import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { EntryStore } from '../../core/entry-store';
import { Preferences, Theme } from '../../core/preferences';
import { Language } from '../../core/translations';

@Component({
  selector: 'app-settings-page',
  imports: [ReactiveFormsModule],
  template: `
    @let t = preferences.text();
    <h1 class="mt-6 text-2xl font-semibold">{{ t.settings }}</h1>
    <div class="mt-4 grid max-w-xs gap-4">
      <label class="grid gap-1">
        {{ t.languageLabel }}
        <select #lang class="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950" (change)="setLanguage(lang.value)">
          <option value="es" [selected]="preferences.language() === 'es'">Español</option>
          <option value="en" [selected]="preferences.language() === 'en'">English</option>
        </select>
      </label>
      <label class="grid gap-1">
        {{ t.themeLabel }}
        <select #theme class="rounded-md border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-950" (change)="setTheme(theme.value)">
          <option value="dark" [selected]="preferences.theme() === 'dark'">{{ t.dark }}</option>
          <option value="light" [selected]="preferences.theme() === 'light'">{{ t.light }}</option>
        </select>
      </label>
      <label class="grid gap-1">
        {{ t.rateLabel }}
        <input type="number" min="0" step="0.01" [formControl]="rate" class="rounded-md border border-zinc-300 bg-transparent px-3 py-2 dark:border-zinc-700" />
      </label>
      <button type="button" class="justify-self-start rounded-md px-4 py-2 text-red-500 disabled:opacity-50" [disabled]="!store.entries().length" (click)="remove()">
        {{ t.delete }}
      </button>
    </div>
  `,
})
export class SettingsPage {
  protected readonly preferences = inject(Preferences);
  protected readonly store = inject(EntryStore);
  protected readonly rate = new FormControl(this.preferences.rate(), Validators.min(0));

  constructor() {
    this.rate.valueChanges.pipe(takeUntilDestroyed()).subscribe((value) => {
      if (this.rate.valid) {
        this.preferences.rate.set(value ?? 0);
      }
    });
  }

  protected setLanguage(value: string): void {
    this.preferences.language.set(value as Language);
  }

  protected setTheme(value: string): void {
    this.preferences.theme.set(value as Theme);
  }

  protected remove(): void {
    if (confirm(this.preferences.text().confirmDelete)) {
      this.store.clear();
    }
  }
}
