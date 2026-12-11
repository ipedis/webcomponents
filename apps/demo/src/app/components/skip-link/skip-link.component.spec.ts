import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { TranslocoTestingModule } from '@jsverse/transloco';
import { SkipLinkComponent } from './skip-link.component';

@Component({ selector: 'app-dummy', template: '' })
class DummyComponent {}

describe('SkipLinkComponent', () => {
  async function linksAt(url: string): Promise<string[]> {
    TestBed.configureTestingModule({
      imports: [
        SkipLinkComponent,
        TranslocoTestingModule.forRoot({ langs: { fr: {} } }),
      ],
      providers: [
        provideRouter([
          {
            path: ':lang',
            children: [
              { path: '', component: DummyComponent },
              { path: 'accordion', component: DummyComponent },
            ],
          },
        ]),
      ],
    });
    const fixture = TestBed.createComponent(SkipLinkComponent);
    await TestBed.inject(Router).navigateByUrl(url);
    fixture.detectChanges();
    return Array.from(
      fixture.nativeElement.querySelectorAll('a') as NodeListOf<HTMLElement>,
    ).map((link) => link.getAttribute('href') ?? '');
  }

  it('skips to the demo links and to the content on a demo page', async () => {
    expect(await linksAt('/fr/accordion')).toEqual([
      '#demo-links',
      '#mainContent',
    ]);
  });

  it('only skips to the content on the home page, which has no menu', async () => {
    expect(await linksAt('/fr')).toEqual(['#mainContent']);
  });
});
