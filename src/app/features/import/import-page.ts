import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CsvError, parseCsv } from '../../core/csv/parse-csv';
import { demoEntries } from '../../core/demo';
import { Entry } from '../../core/entry';
import { EntryStore } from '../../core/entry-store';
import { mergeEntries } from '../../core/merge';
import { Preferences } from '../../core/preferences';
import { sumHours } from '../../core/stats';

@Component({
  selector: 'app-import-page',
  template: `
    @let t = preferences.text();
    <div class="mx-auto flex max-w-3xl flex-col gap-4">
      <h1>{{ t.import }}</h1>
      @if (preview(); as file) {
        <section class="card flex flex-col gap-5 p-6">
          <h2 class="font-display text-2xl font-bold break-all">{{ file.name }}</h2>
          <dl class="grid grid-cols-2 gap-4 sm:grid-cols-4">
            @for (item of file.facts; track item.label) {
              <div class="flex flex-col-reverse">
                <dt class="text-sm text-mute">{{ t[item.label] }}</dt>
                <dd class="text-xl font-semibold">{{ item.value }}</dd>
              </div>
            }
          </dl>
          <p class="text-sm wrap-break-word">{{ file.projects }}</p>
          <div class="flex flex-wrap gap-2">
            @if (store.entries().length) {
              <button
                type="button"
                class="btn"
                [disabled]="!file.added"
                (click)="confirmImport('merge')"
              >
                {{ t.addNew }} ({{ file.added }})
              </button>
              <button type="button" class="control" (click)="confirmImport('replace')">
                {{ t.replace }}
              </button>
            } @else {
              <button type="button" class="btn" (click)="confirmImport('replace')">
                {{ t.import }}
              </button>
            }
            <button type="button" class="btn-quiet text-mute" (click)="pending.set(null)">
              {{ t.cancel }}
            </button>
          </div>
        </section>
      } @else {
        <section
          (dragover)="onDragOver($event)"
          (dragleave)="onDragLeave($event)"
          (drop)="onDrop($event)"
          [class.border-acc!]="dragging()"
          class="card flex flex-col items-center gap-5 border-2 border-dashed px-6 py-20 text-center"
        >
          <p class="font-display text-2xl font-bold">{{ dragging() ? t.dropNow : t.dropCsv }}</p>
          <input #input type="file" accept=".csv,text/csv" hidden (change)="onSelect(input)" />
          <div class="flex flex-wrap justify-center gap-2">
            <button type="button" class="btn" (click)="input.click()">{{ t.chooseFile }}</button>
            <button type="button" class="btn-quiet text-acc" (click)="loadDemo()">
              {{ t.loadDemo }}
            </button>
          </div>
          <p class="text-sm text-mute">{{ t.privacy }}</p>
        </section>
      }
      @if (error(); as failure) {
        <p role="alert" class="text-center text-sm text-red-500">
          {{ t[failure.key] }} {{ failure.row }}
        </p>
      }
    </div>
  `,
})
export class ImportPage {
  protected readonly preferences = inject(Preferences);
  protected readonly store = inject(EntryStore);
  private readonly router = inject(Router);

  protected readonly dragging = signal(false);
  protected readonly error = signal<{
    key: 'invalidRow' | 'readError' | 'notWorklog' | 'emptyCsv';
    row?: number;
  } | null>(null);
  protected readonly pending = signal<{ name: string; entries: Entry[] } | null>(null);
  protected readonly preview = computed(() => {
    const file = this.pending();
    if (!file) {
      return null;
    }
    const dates = file.entries.flatMap((entry) => entry.date ?? []).sort();
    const format = (date?: string) => date?.split('-').reverse().join('/') ?? '–';
    const current = this.store.entries();
    return {
      name: file.name,
      projects: [...new Set(file.entries.map((entry) => entry.project))].sort().join(', '),
      added: mergeEntries(current, file.entries).length - current.length,
      facts: [
        { label: 'entries', value: String(file.entries.length) },
        { label: 'hours', value: sumHours(file.entries).toFixed(2) },
        { label: 'from', value: format(dates[0]) },
        { label: 'to', value: format(dates.at(-1)) },
      ] as const,
    };
  });

  protected onSelect(input: HTMLInputElement): void {
    void this.load(input.files?.[0]);
    // Sin vaciarlo, elegir otra vez el mismo archivo no dispara el evento.
    input.value = '';
  }

  protected onDragOver(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(true);
  }

  // dragleave también salta al pasar sobre los hijos de la zona.
  protected onDragLeave(event: DragEvent): void {
    const zone = event.currentTarget as HTMLElement;
    if (!zone.contains(event.relatedTarget as Node | null)) {
      this.dragging.set(false);
    }
  }

  protected onDrop(event: DragEvent): void {
    event.preventDefault();
    this.dragging.set(false);
    void this.load(event.dataTransfer?.files[0]);
  }

  protected async confirmImport(mode: 'merge' | 'replace'): Promise<void> {
    const file = this.pending();
    if (!file) {
      return;
    }
    this.store.replace(
      mode === 'merge' ? mergeEntries(this.store.entries(), file.entries) : file.entries,
    );
    await this.router.navigateByUrl('/panel');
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
    this.pending.set(null);
    try {
      const entries = parseCsv(await file.text());
      if (entries.length) {
        this.pending.set({ name: file.name, entries });
      } else {
        this.error.set({ key: 'emptyCsv' });
      }
    } catch (error) {
      if (!(error instanceof CsvError)) {
        this.error.set({ key: 'readError' });
      } else if (error.row === 1) {
        this.error.set({ key: 'notWorklog' });
      } else {
        this.error.set({ key: 'invalidRow', row: error.row });
      }
    }
  }
}
