import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CsvError, parseCsv } from '../../core/csv/parse-csv';
import { demoEntries } from '../../core/demo';
import { EntryStore } from '../../core/entry-store';
import { Preferences } from '../../core/preferences';

@Component({
  selector: 'app-import-page',
  template: `
    @let t = preferences.text();
    <section
      (dragover)="$event.preventDefault()"
      (drop)="onDrop($event)"
      class="mt-8 rounded-xl border-2 border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
      <p class="mb-4 text-lg">{{ t.dropCsv }}</p>
      <input #input type="file" accept=".csv,text/csv" hidden (change)="onSelect(input)" />
      <button type="button" class="rounded-md bg-indigo-600 px-4 py-2 text-white" (click)="input.click()">
        {{ t.chooseFile }}
      </button>
      <button type="button" class="ml-2 rounded-md px-4 py-2 text-indigo-500" (click)="loadDemo()">
        {{ t.loadDemo }}
      </button>
    </section>
    @if (error(); as failure) {
      <p role="alert" class="mt-3 text-center text-sm text-red-500">
        {{ failure.row ? t.invalidRow + ' ' + failure.row : t.readError }}
      </p>
    }
    <p class="mt-3 text-center text-sm text-zinc-500">{{ t.privacy }}</p>
  `,
})
export class ImportPage {
  protected readonly preferences = inject(Preferences);
  protected readonly error = signal<{ row: number | null } | null>(null);
  private readonly store = inject(EntryStore);
  private readonly router = inject(Router);

  protected onSelect(input: HTMLInputElement): void {
    void this.load(input.files?.[0]);
    // Sin vaciarlo, elegir otra vez el mismo archivo no dispara el evento.
    input.value = '';
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    void this.load(event.dataTransfer?.files[0]);
  }

  protected async loadDemo(): Promise<void> {
    if (this.store.entries().length && !confirm(this.preferences.text().confirmDemo)) {
      return;
    }
    this.store.replace(demoEntries);
    await this.router.navigateByUrl('/panel');
  }

  private async load(file: File | undefined): Promise<void> {
    if (!file) {
      return;
    }
    this.error.set(null);
    try {
      this.store.replace(parseCsv(await file.text()));
      await this.router.navigateByUrl('/panel');
    } catch (error) {
      this.error.set({ row: error instanceof CsvError ? error.row : null });
    }
  }
}
