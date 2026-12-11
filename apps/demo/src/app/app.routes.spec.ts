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
