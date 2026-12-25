import { isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { GridSettings, MemberItem } from '../common/models/item';

const MEMBER_KEY = 'member';
const GRID_KEY = 'gridDefaults';

const DEFAULT_MEMBER: MemberItem = {
  displayName: '李小明',
  fullName: '李小明',
  email: 'xiaoming.li@example.com',
  avatarUrl: '',
};

export const DEFAULT_GRID: GridSettings = {
  paper: 'grid',
  columns: 4,
  rows: 8,
  emptyRows: 4,
  guide: 'cross',
  centerLine: true,
  ratio: 1,
  couplet: 'triple',
  banner: 4,
  strips: 4,
};

/** 個人資料與偏好設定；目前存在瀏覽器（localStorage），之後改由 API 提供 */
@Injectable({ providedIn: 'root' })
export class AccountService {
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _member = signal(this.read(MEMBER_KEY, DEFAULT_MEMBER));
  readonly member = this._member.asReadonly();

  private readonly _gridDefaults = signal(this.read(GRID_KEY, DEFAULT_GRID));
  /** 進入字典時集字格的初始設定 */
  readonly gridDefaults = this._gridDefaults.asReadonly();

  /** 儲存空間不足等原因失敗時會拋出例外，且不更新畫面上的資料 */
  saveMember(member: MemberItem): void {
    localStorage.setItem(MEMBER_KEY, JSON.stringify(member));
    this._member.set(member);
  }

  saveGridDefaults(grid: GridSettings): void {
    localStorage.setItem(GRID_KEY, JSON.stringify(grid));
    this._gridDefaults.set(grid);
  }

  private read<T extends object>(key: string, fallback: T): T {
    if (!this.isBrowser) return fallback;
    try {
      return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return fallback;
    }
  }
}
