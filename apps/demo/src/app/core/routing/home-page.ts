import { ActivatedRoute } from '@angular/router';

/** Route of the page being displayed, at the end of the child chain. */
export function deepestChild(route: ActivatedRoute): ActivatedRoute {
  while (route.firstChild) {
    route = route.firstChild;
  }
  return route;
}

/** The home page: the empty child of `:lang`, as declared in app.routes.ts. */
export function isHomePage(route: ActivatedRoute): boolean {
  const page = deepestChild(route);
  return (
    page.routeConfig?.path === '' && page.parent?.routeConfig?.path === ':lang'
  );
}
