import { Component, ElementRef, PLATFORM_ID, inject, viewChild } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { KEEP_SCROLL } from '../../common/constant';
import { ShowHeader } from './../show-header/show-header';
import { ShowFooter } from '../show-footer/show-footer';

@Component({
  selector: 'app-show',
  standalone: true,
  imports: [ShowHeader, RouterOutlet, ShowFooter],
  templateUrl: './show.html',
  styleUrl: './show.css',
})
export class Show {
  private readonly scroller = viewChild.required<ElementRef<HTMLElement>>('scroller');

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;

    // 展示頁共用同一個捲動容器，換頁時需自行回到頂端
    const router = inject(Router);
    router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        filter(() => router.currentNavigation()?.extras.info !== KEEP_SCROLL),
        takeUntilDestroyed(),
      )
      .subscribe(() => this.scroller().nativeElement.scrollTo({ top: 0, behavior: 'instant' }));
  }
}
