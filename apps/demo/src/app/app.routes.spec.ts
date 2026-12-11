import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { appRoutes } from './app.routes';
import { DEFAULT_APP_CONFIG } from './core/config/app-config';
import { APP_CONFIG } from './core/config/app-config.providers';
import { HomeComponent } from './pages/home/home.component';

describe('language root route', () => {
  async function componentAt(url: string) {
    TestBed.configureTestingModule({
      imports: [
        TranslocoTestingModule.forRoot({
          langs: { fr: {}, en: {} },
          translocoConfig: { availableLangs: ['fr', 'en'], defaultLang: 'fr' },
        }),
      ],
      providers: [
        provideRouter(appRoutes),
        { provide: APP_CONFIG, useValue: DEFAULT_APP_CONFIG },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness.routeDebugElement?.componentInstance;
  }

  it.each(['/fr', '/en'])('shows the home page at %s', async (url) => {
    expect(await componentAt(url)).toBeInstanceOf(HomeComponent);
  });
});

describe('home route', () => {
  const home = appRoutes
    .find((route) => route.path === ':lang')
    ?.children?.find((route) => route.path === '');

  // The "Back" link and the documentation button lead to the same index.
  it.each(['fr', 'en'])(
    'links back to the %s index of the design system',
    (lang) => {
      const i18n = JSON.parse(
        readFileSync(
          join(__dirname, `../../public/assets/i18n/${lang}.json`),
          'utf8',
        ),
      );
      expect(home?.data?.['backlink'][lang]).toBe(
        i18n.pages.home.designSystemPath,
      );
    },
  );
});
