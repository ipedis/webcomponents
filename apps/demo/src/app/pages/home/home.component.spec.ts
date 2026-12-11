import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Route } from '@angular/router';
import { appRoutes } from '../../app.routes';
import {
  PREVIEWS_FOLDER,
  demoLinks,
  highlight,
  pageName,
} from './home.component';

describe('demoLinks', () => {
  const page = (path: string, title?: string): Route => ({
    path,
    data: title ? { title } : undefined,
  });

  it('lists the demo pages of the language routes', () => {
    const routes: Route[] = [
      { path: '', redirectTo: 'fr' },
      {
        path: ':lang',
        children: [
          page('', 'pages.home.title'),
          page('tooltip', 'pages.tooltip.title'),
          page('infobulle', 'pages.tooltip.title'),
          page('dropdown', 'pages.dropdown.title'),
          page('untitled'),
          {
            path: 'toggle',
            data: { title: 'pages.toggle.title', hideOnHome: true },
          },
        ],
      },
    ];

    expect(demoLinks(routes)).toEqual([
      { path: 'tooltip', titleKey: 'pages.tooltip.title' },
      { path: 'dropdown', titleKey: 'pages.dropdown.title' },
    ]);
  });

  it('returns nothing without language routes', () => {
    expect(demoLinks([page('not-found')])).toEqual([]);
  });

  // Previews are captured by tools/capture-demo-previews.mjs.
  it.each(demoLinks(appRoutes).map((link) => link.path))(
    'has a preview for %s',
    (path) => {
      const file = join(__dirname, '../../..', PREVIEWS_FOLDER, `${path}.webp`);
      expect(existsSync(file)).toBe(true);
    },
  );
});

describe('pageName', () => {
  it.each([
    ['Démo Infobulle | A11Y Design System ', 'Infobulle'],
    ['Accessible Tooltip Demo | A11Y Design System', 'Accessible Tooltip'],
    ['Dropdown Demo  | A11Y Design System', 'Dropdown'],
    ['Démonstration', 'Démonstration'],
  ])('turns %j into %j', (title, name) => {
    expect(pageName(title)).toBe(name);
  });
});

describe('highlight', () => {
  it('splits the title around the highlighted words', () => {
    expect(highlight('Composants web accessibles', 'accessibles')).toEqual({
      before: 'Composants web ',
      mark: 'accessibles',
      after: '',
    });
    expect(highlight('Accessible web components', 'Accessible')).toEqual({
      before: '',
      mark: 'Accessible',
      after: ' web components',
    });
  });

  it('keeps the title whole when the words are missing', () => {
    expect(highlight('Accessible web components', 'accessibles')).toEqual({
      before: 'Accessible web components',
      mark: '',
      after: '',
    });
  });
});
