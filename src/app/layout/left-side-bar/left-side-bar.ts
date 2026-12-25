import { BrandMark } from '../../components/brand-mark/brand-mark';
import { Component, OnInit, OnDestroy, PLATFORM_ID, Inject, signal } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';
import { User } from '../../components/user/user';
import { MenuService } from '../../services/menu.service'; // 導入服務
import { MatIconModule } from '@angular/material/icon';

@Component({
	selector: 'app-left-side-bar',
	standalone: true,
	imports: [BrandMark, CommonModule, RouterModule, User, MatIconModule],
	templateUrl: './left-side-bar.html',
	styleUrl: './left-side-bar.css'
})
export class LeftSideBar implements OnInit, OnDestroy {
  readonly isCollapsed = signal(false);
  private mediaQueryList: MediaQueryList | null = null;
  private isBrowser: boolean;
  // 添加子菜單狀態管理
  expandedSubmenus: { [key: number]: boolean } = {};

  // 從服務中獲取菜單項目
  get menuItems() {
    return this.menuService.menuItems;
  }

  constructor(@Inject(PLATFORM_ID) platformId: Object, private menuService: MenuService) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (!this.isBrowser) return;

    this.isCollapsed.set(localStorage.getItem('sidebarCollapsed') === 'true');

    this.mediaQueryList = window.matchMedia('(max-width: 768px)');
    this.checkScreenSize(this.mediaQueryList);
    this.mediaQueryList.addEventListener('change', this.checkScreenSize);
  }

  ngOnDestroy(): void {
    this.mediaQueryList?.removeEventListener('change', this.checkScreenSize);
  }

  // 使用箭頭函數，確保移除監聽時是同一個參考
  private checkScreenSize = (e: MediaQueryList | MediaQueryListEvent): void => {
    if (e.matches) {
      this.isCollapsed.set(true);
    }
  };

  toggleSidebar(): void {
    this.isCollapsed.update((collapsed) => !collapsed);
    localStorage.setItem('sidebarCollapsed', String(this.isCollapsed()));
  }

  toggleSubmenu(index: number, event: Event): void {
    event.preventDefault();
    event.stopPropagation();
    this.expandedSubmenus[index] = !this.expandedSubmenus[index];
  }
}