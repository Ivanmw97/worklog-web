import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './shared/header';

@Component({
  imports: [RouterOutlet, Header],
  selector: 'app-root',
  template: `
    <div class="mx-auto max-w-3xl px-4 pb-8">
      <app-header />
      <main><router-outlet /></main>
    </div>
  `,
})
export class App {}
