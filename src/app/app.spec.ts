import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { Preferences } from './core/preferences';

describe('App', () => {
  beforeEach(() => TestBed.configureTestingModule({ providers: [provideRouter([])] }));

  it('shows the product name', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Worklog Web');
  });

  it('toggles language and theme', () => {
    const preferences = TestBed.inject(Preferences);
    const language = preferences.language();
    const theme = preferences.theme();

    preferences.toggleLanguage();
    preferences.toggleTheme();

    expect(preferences.language()).not.toBe(language);
    expect(preferences.theme()).not.toBe(theme);
  });
});
