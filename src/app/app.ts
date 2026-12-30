import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Component, Injector, PLATFORM_ID, afterNextRender, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { ErrorNotice } from './services/app-error-handler';
import { ThemeService } from './services/theme.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly errorNotice = inject(ErrorNotice);
  private readonly document = inject(DOCUMENT);

  constructor() {
    inject(ThemeService); // 啟動時套用儲存的色調
    if (isPlatformBrowser(inject(PLATFORM_ID))) this.focusHeadingAfterNavigation();
  }

  focusMain(): void {
    this.focus(this.document.querySelector<HTMLElement>('main'));
  }

  reload(): void {
    this.document.location.reload();
  }

  /** 換頁後把焦點移到新頁面的標題，螢幕閱讀器才知道已經換頁 */
  private focusHeadingAfterNavigation(): void {
    const injector = inject(Injector);
    let current: string | undefined;
    inject(Router)
      .events.pipe(filter((event) => event instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(({ urlAfterRedirects }) => {
        const previous = current;
        current = urlAfterRedirects.split(/[?#]/)[0];
        // 第一次開啟由瀏覽器處理；只改篩選條件不算換頁
        if (previous === undefined || previous === current) return;
        afterNextRender(() => this.focus(this.document.querySelector<HTMLElement>('main h1') ?? this.document.querySelector<HTMLElement>('main')), { injector });
      });
  }

  private focus(target: HTMLElement | null): void {
    target?.setAttribute('tabindex', '-1');
    target?.focus({ preventScroll: true });
  }
}
