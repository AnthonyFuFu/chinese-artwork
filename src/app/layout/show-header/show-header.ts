import { BrandMark } from '../../components/brand-mark/brand-mark';
import { Component, HostListener, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { filter, map, startWith } from 'rxjs';
import { AccountService } from '../../services/account.service';
import { ChatService } from '../../services/chat.service';
import { ROUTE_URL } from '../../common/routes-url';

@Component({
  selector: 'app-show-header',
  standalone: true,
  imports: [BrandMark, RouterLink, RouterLinkActive, MatIconModule],
  templateUrl: './show-header.html',
  styleUrl: './show-header.css',
})
export class ShowHeader {
  private readonly router = inject(Router);
  readonly member = inject(AccountService).member;
  readonly unread = inject(ChatService).unread;

  /** 搜尋頁的關鍵字，讓搜尋框與網址一致；其他頁面為空 */
  readonly keyword = toSignal(
    this.router.events.pipe(
      filter((event) => event instanceof NavigationEnd),
      startWith(null),
      map(() => {
        const { firstChild: layout, queryParamMap } = this.router.routerState.snapshot.root;
        return layout?.firstChild?.routeConfig?.path === ROUTE_URL.SEARCH ? (queryParamMap.get('q') ?? '') : '';
      }),
    ),
    { initialValue: '' },
  );

  /** 行動版選單開關（純 UI 狀態） */
  readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update((open) => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  onSearch(event: Event, input: HTMLInputElement): void {
    event.preventDefault();
    const q = input.value.trim();
    if (!q) {
      input.focus();
      return;
    }
    input.blur(); // 收起手機鍵盤，露出結果
    this.closeMenu();
    this.router.navigate([`/${ROUTE_URL.SEARCH}`], { queryParams: { q } });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeMenu();
  }
}
