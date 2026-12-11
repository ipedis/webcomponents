import { APP_BASE_HREF } from '@angular/common';
import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslocoService, TranslocoTestingModule } from '@jsverse/transloco';
import { DEFAULT_APP_CONFIG } from '../../core/config/app-config';
import { APP_CONFIG } from '../../core/config/app-config.providers';
import { HeaderComponent } from './header.component';

@Component({ selector: 'app-dummy', template: '' })
class DummyComponent {}

const DESIGN_SYSTEM_URL = 'https://staging-design.example.com';

describe('HeaderComponent demo links', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  function setUp(lang = 'fr'): void {
    TestBed.configureTestingModule({
      imports: [
        HeaderComponent,
        TranslocoTestingModule.forRoot({
          langs: { fr: {}, en: {} },
          translocoConfig: { availableLangs: ['fr', 'en'], defaultLang: 'fr' },
        }),
      ],
      providers: [
        provideRouter([
          { path: 'not-found', component: DummyComponent },
          {
            path: ':lang/tooltip',
            component: DummyComponent,
            data: {
              backlink: {
                fr: '/composants-web/infobulle/',
                en: '/en/web-components/tooltip/',
              },
            },
          },
          {
            path: ':lang/fr-only',
            component: DummyComponent,
            data: { backlink: { fr: '/composants-web/' } },
          },
          { path: ':lang/no-backlink', component: DummyComponent },
          {
            path: ':lang/index-backlink',
            component: DummyComponent,
            data: {
              backlink: { fr: '/composants-web/', en: '/en/web-components/' },
            },
          },
          {
            path: ':lang',
            children: [{ path: '', component: DummyComponent }],
          },
        ]),
        { provide: APP_BASE_HREF, useValue: '/webcomponents/' },
        {
          provide: APP_CONFIG,
          useValue: {
            ...DEFAULT_APP_CONFIG,
            designSystemUrl: DESIGN_SYSTEM_URL,
          },
        },
      ],
    });
    TestBed.inject(TranslocoService).setActiveLang(lang);
    fixture = TestBed.createComponent(HeaderComponent);
  }

  /** Navigates, then reads the links as rendered (the view is OnPush). */
  async function navigateTo(url: string): Promise<HTMLAnchorElement[]> {
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    return Array.from(fixture.nativeElement.querySelectorAll('.demo-links a'));
  }

  /** Target of the documentation link after navigating to `url`. */
  async function backLinkAfterNavigatingTo(url: string): Promise<string> {
    const links = await navigateTo(url);
    return links[1]?.getAttribute('href') ?? '';
  }

  it('points to the French page of the design system', async () => {
    setUp();
    expect(await backLinkAfterNavigatingTo('/fr/tooltip')).toBe(
      `${DESIGN_SYSTEM_URL}/composants-web/infobulle/`,
    );
  });

  it('points to the English page of the design system', async () => {
    setUp('en');
    expect(await backLinkAfterNavigatingTo('/en/tooltip')).toBe(
      `${DESIGN_SYSTEM_URL}/en/web-components/tooltip/`,
    );
  });

  it('falls back to the web components index without backlink', async () => {
    setUp();
    expect(await backLinkAfterNavigatingTo('/fr/no-backlink')).toBe(
      `${DESIGN_SYSTEM_URL}/composants-web/`,
    );
  });

  it('falls back to the index of the language without its backlink', async () => {
    setUp('en');
    expect(await backLinkAfterNavigatingTo('/en/fr-only')).toBe(
      `${DESIGN_SYSTEM_URL}/en/web-components/`,
    );
  });

  it('updates the rendered link on each navigation', async () => {
    setUp();
    await backLinkAfterNavigatingTo('/fr/tooltip');
    expect(await backLinkAfterNavigatingTo('/fr/no-backlink')).toBe(
      `${DESIGN_SYSTEM_URL}/composants-web/`,
    );
  });

  it('links a demo page to the home page in its language', async () => {
    setUp('en');
    const [home] = await navigateTo('/en/tooltip');
    expect(home.getAttribute('href')).toBe('/webcomponents/en');
  });

  it('names the documentation link after what it opens', async () => {
    setUp();
    const [, page] = await navigateTo('/fr/tooltip');
    expect(page.textContent?.trim()).toBe('common.label.componentDocs');
    const [, index] = await navigateTo('/fr/no-backlink');
    expect(index.textContent?.trim()).toBe('common.label.webComponentsDocs');
    const [, declaredIndex] = await navigateTo('/fr/index-backlink');
    expect(declaredIndex.textContent?.trim()).toBe(
      'common.label.webComponentsDocs',
    );
  });

  it('shows no demo links on the home page', async () => {
    setUp();
    expect(await navigateTo('/fr')).toHaveLength(0);
  });
});
