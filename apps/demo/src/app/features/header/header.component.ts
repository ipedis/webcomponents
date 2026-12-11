import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import {
  ActivatedRoute,
  NavigationEnd,
  Router,
  RouterLink,
} from '@angular/router';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { filter } from 'rxjs/operators';
import { APP_CONFIG } from '../../core/config/app-config.providers';

/** Path of the page on the design system site, per language (route data). */
export type Backlink = Record<string, string>;

/** Used when the route declares no page for the language: the index. */
const DOCS_INDEX_PATH: Backlink = {
  fr: '/composants-web/',
  en: '/en/web-components/',
};

/** Links shown in the header of a demo page. */
export interface DemoLinks {
  /** Router link to the home page, in the active language. */
  home: string[];
  /** Documentation of the demo on the design system. */
  docsHref: string;
  /** Visible text of the documentation link (translation key). */
  docsKey: string;
}

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, TranslocoPipe],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  private readonly translocoService = inject(TranslocoService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly config = inject(APP_CONFIG);

  // A signal, so the OnPush view refreshes when a navigation updates it.
  // Null on the home page, which already links to the demos and the docs.
  readonly links = signal<DemoLinks | null>(null);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.links.set(this.resolveLinks()));
  }

  private resolveLinks(): DemoLinks | null {
    const deepest = this.getDeepestChild(this.route);
    if (this.isHomePage(deepest)) {
      return null;
    }

    const lang = this.activeLang;
    const backlink = deepest.snapshot.data['backlink'] as Backlink | undefined;
    const page = backlink?.[lang];
    return {
      home: ['/', lang],
      docsHref:
        this.config.designSystemUrl +
        (page ?? DOCS_INDEX_PATH[lang] ?? DOCS_INDEX_PATH['fr']),
      docsKey: page
        ? 'common.label.componentDocs'
        : 'common.label.webComponentsDocs',
    };
  }

  /** The empty child of `:lang`, as declared in app.routes.ts. */
  private isHomePage(route: ActivatedRoute): boolean {
    return (
      route.routeConfig?.path === '' &&
      route.parent?.routeConfig?.path === ':lang'
    );
  }

  get activeLang(): string {
    return this.translocoService.getActiveLang();
  }

  get nextLang(): string {
    return this.activeLang === 'fr' ? 'Anglais' : 'French';
  }

  toggleLang(): void {
    const newLang = this.activeLang === 'fr' ? 'en' : 'fr';
    const currentUrl = this.router.url;
    const newUrl = currentUrl.replace(/^\/(fr|en)/, `/${newLang}`);
    this.router.navigateByUrl(newUrl);
  }

  private getDeepestChild(route: ActivatedRoute): ActivatedRoute {
    while (route.firstChild) {
      route = route.firstChild;
    }
    return route;
  }
}
