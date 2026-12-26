import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GridSettings, MemberItem, SealKind } from '../common/models/item';
import { ApiService } from './api.service';

const TOKEN_KEY = 'token';
const GRID_KEY = 'gridDefaults';

export const DEFAULT_GRID: GridSettings = {
  paper: 'grid',
  columns: 4,
  rows: 8,
  emptyRows: 4,
  guide: 'cross',
  centerLine: true,
  ratio: 1,
  signature: false,
  signatureLines: 1,
  signatureCenterLine: true,
  seals: true,
  couplet: 'triple',
  banner: 4,
  strips: 4,
};

/** 後端回傳的帳號；圖片是相對路徑，沒有時為 null */
type Profile = Omit<MemberItem, 'avatarUrl' | 'seals'> & { avatarUrl: string | null; seals: Record<SealKind, string | null> };

/** 可以給使用者看的失敗原因 */
export function reasonOf(error: unknown): string {
  if (error instanceof HttpErrorResponse && error.status > 0) return error.error?.message ?? '發生問題，請稍後再試';
  return '連不上伺服器，請稍後再試';
}

/** 登入中的帳號（會員或藝術家，存在後端）與偏好設定（存在這個瀏覽器） */
@Injectable({ providedIn: 'root' })
export class AccountService extends ApiService {
  private readonly http = inject(HttpClient);
  private readonly inBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly _member = signal<MemberItem | null>(null);
  /** 沒有登入時為 null */
  readonly member = this._member.asReadonly();
  /** 還在確認上次的登入是否有效 */
  readonly restoring = signal(false);

  private readonly _gridDefaults = signal(this.read(GRID_KEY, DEFAULT_GRID));
  /** 進入字典時集字格的初始設定 */
  readonly gridDefaults = this._gridDefaults.asReadonly();

  constructor() {
    super();
    // 預渲染的頁面一律是未登入的樣子，等畫面接手後才換成登入的帳號
    afterNextRender(() => {
      localStorage.removeItem('member'); // 登入功能推出前的示範資料
      if (this.token()) this.restore();
    });
  }

  async login(account: string, password: string): Promise<void> {
    const url = this.getBaseUrl('api/account/login');
    const { token, profile } = await firstValueFrom(this.http.post<{ token: string; profile: Profile }>(url, { account, password }));
    localStorage.setItem(TOKEN_KEY, token);
    this.show(profile);
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._member.set(null);
  }

  saveProfile(name: string, email: string): Promise<void> {
    return this.send('PUT', 'api/account', { name, email });
  }

  uploadImage(slot: SealKind | 'avatar', image: Blob): Promise<void> {
    const form = new FormData();
    form.append('file', image, image.type === 'image/png' ? 'image.png' : 'image.jpg');
    return this.send('PUT', `api/account/images/${slot}`, form);
  }

  removeImage(slot: SealKind | 'avatar'): Promise<void> {
    return this.send('DELETE', `api/account/images/${slot}`);
  }

  private async restore(): Promise<void> {
    this.restoring.set(true);
    // 連不上時保留 Token，下次再試；過期或換過密碼則在 send 裡登出
    await this.send('GET', 'api/account').catch(() => {});
    this.restoring.set(false);
  }

  private async send(method: string, endpoint: string, body?: unknown): Promise<void> {
    const token = this.token();
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const profile = await firstValueFrom(this.http.request<Profile>(method, this.getBaseUrl(endpoint), { body, headers }));
      if (this.token() === token) this.show(profile); // 等待期間可能已經登出
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401 && this.token() === token) this.logout();
      throw error;
    }
  }

  private show(profile: Profile): void {
    const url = (path: string | null) => this.imageUrl(path) ?? '';
    const { opening, corner, studio, name } = profile.seals;
    this._member.set({
      ...profile,
      avatarUrl: url(profile.avatarUrl),
      seals: { opening: url(opening), corner: url(corner), studio: url(studio), name: url(name) },
    });
  }

  private token(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  saveGridDefaults(grid: GridSettings): void {
    localStorage.setItem(GRID_KEY, JSON.stringify(grid));
    this._gridDefaults.set(grid);
  }

  private read<T extends object>(key: string, fallback: T): T {
    if (!this.inBrowser) return fallback;
    try {
      return { ...fallback, ...JSON.parse(localStorage.getItem(key) ?? '{}') };
    } catch {
      return fallback;
    }
  }
}
