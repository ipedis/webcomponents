import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Route, Router, RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { APP_CONFIG } from '../../core/config/app-config.providers';

export interface DemoLink {
  path: string;
  titleKey: string;
}

/**
 * One link per demo page, read from the `:lang` children of the router
 * config so the list never drifts from the routes. French aliases share the
 * title of their English route and are left out, so every link text is unique.
 */
export function demoLinks(routes: Route[]): DemoLink[] {
  const pages = routes.find((route) => route.path === ':lang')?.children ?? [];
  const seen = new Set<string>();
  const links: DemoLink[] = [];
  for (const { path, data } of pages) {
    const titleKey = data?.['title'] as string | undefined;
    if (!path || !titleKey || seen.has(titleKey)) {
      continue;
    }
    seen.add(titleKey);
    links.push({ path, titleKey });
  }
  return links;
}

/** "Démo Infobulle | A11Y Design System" becomes "Démo Infobulle". */
function pageName(title: string): string {
  return title.split('|')[0].trim();
}

// Home page of the demos: a short presentation, a link to the design system
// and the list of demos. Some pages share a translated title ("toggle" and
// "simple-toggle"), so each link also shows its path to keep every link text
// unique.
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
}
