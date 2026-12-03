import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/header';

@Component({
  imports: [RouterOutlet, Header],
  selector: 'app-root',
  template: `
    <div class="flex min-h-screen flex-col md:flex-row print:block">
      <app-header />
      <main class="min-w-0 flex-1 p-4 md:p-8 print:p-0"><router-outlet /></main>
    </div>
  `,
})
export class App {}
