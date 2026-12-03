import { Component, inject } from '@angular/core';
import { Preferences } from '../../core/preferences';

@Component({
  selector: 'app-import-page',
  template: `
    @let t = preferences.text();
    <section class="mt-8 rounded-xl border-2 border-dashed border-zinc-300 p-12 text-center dark:border-zinc-700">
      <p class="mb-4 text-lg">{{ t.dropCsv }}</p>
      <button type="button" disabled class="rounded-md bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
        {{ t.chooseFile }}
      </button>
    </section>
    <p class="mt-3 text-center text-sm text-zinc-500">{{ t.privacy }}</p>
  `,
})
export class ImportPage {
  protected readonly preferences = inject(Preferences);
}
