import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, PLATFORM_ID, afterNextRender, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { GridSettings, MemberItem, SealKind } from '../common/models/item';
import { ApiData, ApiService } from './api.service';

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

/** 註冊表單；除了地址都是必填 */
export interface Registration {
  account: string;
  password: string;
  name: string;
  gender: string;
  phone: string;
  email: string;
  /** yyyy-MM-dd */
  birthday: string;
  address: string;
}

/** 已經註冊、還沒驗證信箱的帳號 */
export interface PendingAccount {
  account: string;
  password: string;
  email: string;
}

/** 目前開放的註冊方式 */
export interface AccountOptions {
  email: boolean;
  google: boolean;
}

interface Session {
  token: string;
  profile: Profile;
}

/** 等 Google 回來時要用的資料；只留在這個分頁 */
const GOOGLE_KEY = 'google';

const base64Url = (bytes: Uint8Array) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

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
    this.keep(await this.post<Session>('login', { account, password }));
  }

  /** 目前開放的註冊方式；連不上時當作都沒開放。要在元件建立時呼叫。 */
  loadOptions(): ApiData<AccountOptions> {
    return this.load<AccountOptions>(() => 'api/account/options', { email: false, google: false });
  }

  /** 註冊後要驗證信箱才能登入；回傳驗證信寄到的信箱 */
  async register(form: Registration): Promise<string> {
    return (await this.post<{ email: string }>('register', form)).email;
  }

  /** 驗證碼正確就開通並登入 */
  async verify({ account, password }: PendingAccount, code: string): Promise<void> {
    this.keep(await this.post<Session>('verify', { account, password, code }));
  }

  async resendCode({ account, password }: PendingAccount): Promise<void> {
    await this.post('verify/resend', { account, password });
  }

  /** 忘記密碼：把驗證碼寄到註冊時的信箱 */
  async forgotPassword(email: string): Promise<void> {
    await this.post('password/forgot', { email });
  }

  /** 驗證碼正確就換成新密碼並登入 */
  async resetPassword(email: string, code: string, password: string): Promise<void> {
    this.keep(await this.post<Session>('password/reset', { email, code, password }));
  }

  /** 前往 Google；完成後會回到註冊頁，網址帶著 ticket */
  async goToGoogle(back?: string): Promise<void> {
    const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
    const challenge = base64Url(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier))));
    sessionStorage.setItem(GOOGLE_KEY, JSON.stringify({ verifier, back }));
    location.assign(this.getBaseUrl(`api/account/google/start?client=web&challenge=${challenge}`));
  }

  /** 去 Google 之前所在的網址 */
  googleBack(): string | undefined {
    return this.googleSession().back;
  }

  /** 註冊過就登入並回傳 null；還沒註冊時回傳 Google 的姓名與信箱 */
  async signInWithGoogle(ticket: string): Promise<{ email: string; name: string | null } | null> {
    const result = await this.post<Session | { email: string; name: string | null }>('google', { ticket, verifier: this.googleSession().verifier });
    if (!('token' in result)) return result;
    this.keep(result);
    return null;
  }

  async registerWithGoogle(ticket: string, form: Registration): Promise<void> {
    this.keep(await this.post<Session>('google/register', { ...form, ticket, verifier: this.googleSession().verifier }));
  }

  private googleSession(): { verifier: string; back?: string } {
    return JSON.parse(sessionStorage.getItem(GOOGLE_KEY) ?? '{"verifier":"-"}');
  }

  private post<T>(endpoint: string, body: unknown): Promise<T> {
    return firstValueFrom(this.http.post<T>(this.getBaseUrl(`api/account/${endpoint}`), body));
  }

  private keep({ token, profile }: Session): void {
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
    const profile = await this.request<Profile>(method, endpoint, body);
    if (this.token() === token) this.show(profile); // 等待期間可能已經登出
  }

  /** 以目前的登入呼叫 API；登入已經失效時會登出。沒有登入時以訪客身分呼叫 */
  async request<T>(method: string, endpoint: string, body?: unknown): Promise<T> {
    const token = this.token();
    try {
      const headers: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
      return await firstValueFrom(this.http.request<T>(method, this.getBaseUrl(endpoint), { body, headers }));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === 401 && this.token() === token) this.logout();
      throw error;
    }
  }

  /** 後端的圖片路徑補上網域；沒有圖片時為空字串 */
  fullUrl(path: string | null): string {
    return this.imageUrl(path) ?? '';
  }

  private show(profile: Profile): void {
    const url = (path: string | null) => this.fullUrl(path);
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
