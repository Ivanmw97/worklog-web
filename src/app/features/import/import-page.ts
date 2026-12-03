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
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <h1>{{ t.import }}</h1>
      <section
        (dragover)="$event.preventDefault()"
        (drop)="onDrop($event)"
        class="card flex flex-col items-center gap-5 border-2 border-dashed px-6 py-20 text-center"
      >
        <p class="font-display text-2xl font-bold">{{ t.dropCsv }}</p>
        <input #input type="file" accept=".csv,text/csv" hidden (change)="onSelect(input)" />
        <div class="flex flex-wrap justify-center gap-2">
          <button type="button" class="btn" (click)="input.click()">{{ t.chooseFile }}</button>
          <button type="button" class="btn-quiet text-acc" (click)="loadDemo()">{{ t.loadDemo }}</button>
        </div>
        <p class="text-sm text-mute">{{ t.privacy }}</p>
      </section>
      @if (error(); as failure) {
        <p role="alert" class="text-center text-sm text-red-500">
          {{ failure.row ? t.invalidRow + ' ' + failure.row : t.readError }}
        </p>
      }
    </div>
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
