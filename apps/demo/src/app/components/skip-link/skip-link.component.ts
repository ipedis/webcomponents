import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
} from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { filter } from 'rxjs/operators';
import { isHomePage } from '../../core/routing/home-page';

@Component({
  selector: 'app-skip-link',
  templateUrl: './skip-link.component.html',
  imports: [TranslocoPipe],
  standalone: true,
  styleUrls: ['./skip-link.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SkipLinkComponent {
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  // The header has a menu (the demo links) on every page but the home page.
  readonly hasMenu = signal(false);

  constructor() {
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => this.hasMenu.set(!isHomePage(this.route)));
  }

  public skipToTargetId(event: Event, targetId: string): void {
    event.stopPropagation();
    event.preventDefault();

    // The targets have tabindex="-1", so they can take the focus.
    const elementToFocus = document.getElementById(targetId);
    elementToFocus?.focus();
  }
}
