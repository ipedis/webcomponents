import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Route, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { APP_CONFIG } from '../../core/config/app-config.providers';

export interface DemoLink {
  path: string;
  titleKey: string;
}

/** Folder of the demo previews, one `<path>.webp` per demo link. */
export const PREVIEWS_FOLDER = 'assets/images/previews';

/** Demos shown in the hero, as the product screenshots of ipedis.com. */
export const HERO_PREVIEWS = ['login-email', 'tab-panel', 'simple-toggle'];

/**
 * One link per demo page, read from the `:lang` children of the router
 * config so the list never drifts from the routes. French aliases share the
 * title of their English route and are left out, so every link text is unique.
 * Routes flagged `hideOnHome` show the same page as other routes.
 */
export function demoLinks(routes: Route[]): DemoLink[] {
  const pages = routes.find((route) => route.path === ':lang')?.children ?? [];
  const seen = new Set<string>();
  const links: DemoLink[] = [];
  for (const { path, data } of pages) {
    const titleKey = data?.['title'] as string | undefined;
    if (!path || !titleKey || data?.['hideOnHome'] || seen.has(titleKey)) {
      continue;
    }
    seen.add(titleKey);
    links.push({ path, titleKey });
  }
  return links;
}

/**
 * Name of a demo on its card: "Démo Infobulle | A11Y Design System" becomes
 * "Infobulle", "Accessible Tooltip Demo | A11Y Design System" becomes
 * "Accessible Tooltip".
 */
/**
 * Splits a title around the words to highlight, so the whole title stays one
 * translation. A title without these words is left whole.
 */
export function highlight(
  title: string,
  mark: string,
): { before: string; mark: string; after: string } {
  const start = title.indexOf(mark);
  if (!mark || start < 0) {
    return { before: title, mark: '', after: '' };
  }
  return {
    before: title.slice(0, start),
    mark,
    after: title.slice(start + mark.length),
  };
}

export function pageName(title: string): string {
  return title
    .split('|')[0]
    .trim()
    .replace(/^démo\s+|\s+demo$/i, '');
}

// Home page of the demos: a short presentation, a link to the design system
// and the list of demos, each with a preview captured by
// tools/capture-demo-previews.mjs.
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  protected readonly links = demoLinks(inject(Router).config);
  protected readonly designSystemUrl = inject(APP_CONFIG).designSystemUrl;
  protected readonly pageName = pageName;
  protected readonly highlight = highlight;
  protected readonly previewsFolder = PREVIEWS_FOLDER;
  // Shown in the hero, as decoration.
  protected readonly heroPreviews = HERO_PREVIEWS;
}
