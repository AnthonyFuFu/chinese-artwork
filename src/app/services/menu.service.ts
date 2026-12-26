import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';
import { Router, NavigationEnd, Event } from '@angular/router';
import { filter } from 'rxjs/operators';
import { BreadcrumbItem, MenuItem } from '../common/models/item';

/** 不在側邊選單、但需要麵包屑的頁面 */
const ACCOUNT_PAGES: MenuItem[] = [
  { icon: 'login', label: '登入', link: '/login' },
  { icon: 'person_add', label: '註冊', link: '/register' },
  { icon: 'lock_reset', label: '忘記密碼', link: '/forgot-password' },
  { icon: 'person', label: '個人資料', link: '/profile' },
  { icon: 'settings', label: '設定', link: '/settings' },
  { icon: 'forum', label: '訊息', link: '/messages' },
  { icon: 'rate_review', label: '意見回報', link: '/feedback' },
];

@Injectable({
  providedIn: 'root'
})
export class MenuService {
  // 定義麵包屑數據流
  private breadcrumbsSubject = new BehaviorSubject<BreadcrumbItem[]>([]);
  public breadcrumbs$ = this.breadcrumbsSubject.asObservable();

  // 菜單項目定義 - 現在在服務中定義
  private _menuItems: MenuItem[] = [
    { 
      icon: 'menu_book', 
      label: '字典', 
      link: '/dictionary/character', 
      description: '挑字形、排集字格'
    },
    { 
      icon: 'apps', 
      label: '部首', 
      link: '/dictionary/radical', 
      description: '依部首找字'
    },
    { 
      icon: 'history_edu', 
      label: '詩詞', 
      link: '/dictionary/poetry', 
      description: '依朝代與作者選一首詩'
    },
    { 
      icon: 'auto_awesome_mosaic', 
      label: '春聯', 
      link: '/dictionary/couplet', 
      description: '找一副春聯，帶進春聯紙'
    },
    { 
      icon: 'calendar_month', 
      label: '雅稱', 
      link: '/dictionary/month-alias', 
      description: '月份、節氣與節日的別稱'
    },
    // { 
    //   icon: 'book', 
    //   label: '辭典', 
    //   link: '/dictionary', 
    //   description: '查閱辭典',
    //   submenu: [
    //     { label: '文字字典', link: '/dictionary/character' },
    //     { label: '部首索引', link: '/dictionary/radical' }
    //   ]
    // }
  ];

  // 提供一個 getter 方法讓組件可以獲取菜單項目
  get menuItems(): MenuItem[] {
    return this._menuItems;
  }

  constructor(private router: Router) {
    // 監聽路由變更來更新麵包屑
    this.router.events.pipe(
      filter((event: Event): event is NavigationEnd => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      this.updateBreadcrumbs(event.url);
    });
    // 初始化麵包屑
    this.updateBreadcrumbs(this.router.url);
  }
  // 更新麵包屑 - 不包含首頁
  private updateBreadcrumbs(url: string): void {
    const breadcrumbs: BreadcrumbItem[] = [];
    
    // 尋找匹配的主菜單項
    let matchedMainItem = null;
    let matchedSubItem = null;

    for (const item of [...this.menuItems, ...ACCOUNT_PAGES]) {
      // 檢查是否匹配主菜單
      if (url.startsWith(item.link) && item.link !== '/' && item.link !== '/index') {
        matchedMainItem = item;
        
        // 檢查子菜單
        if (item.submenu) {
          for (const subItem of item.submenu) {
            if (url.startsWith(subItem.link)) {
              matchedSubItem = subItem;
              break;
            }
          }
        }
        break;
      }
    }
    // 添加匹配的主菜單到麵包屑
    if (matchedMainItem) {
      breadcrumbs.push({
        label: matchedMainItem.label,
        link: matchedMainItem.link
      });
      // 如果有匹配的子菜單，也添加到麵包屑
      if (matchedSubItem) {
        breadcrumbs.push({
          label: matchedSubItem.label,
          link: matchedSubItem.link
        });
      }
    }

    this.breadcrumbsSubject.next(breadcrumbs);
  }
}