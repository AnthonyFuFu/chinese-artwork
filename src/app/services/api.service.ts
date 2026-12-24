import { isPlatformBrowser } from '@angular/common';
import { httpResource } from '@angular/common/http';
import { Injectable, PLATFORM_ID, Signal, computed, inject } from '@angular/core';
import { environment } from '../../environments/environment';

/** 一筆 API 查詢的結果與狀態 */
export interface ApiData<T> {
  value: Signal<T>;
  loading: Signal<boolean>;
  failed: Signal<boolean>;
  reload: () => void;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  protected baseUrl = environment.baseUrl;
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected getBaseUrl(endpoint: string): string {
    return `${this.baseUrl}/${endpoint}`;
  }

  /**
   * 以 GET 取得資料，endpoint 改變時自動重新查詢；回傳 null 代表不需要查詢。
   * 只在瀏覽器執行：預渲染的頁面停在「載入中」，建置時不依賴後端，也不會把舊資料固定在 HTML 裡。
   */
  protected load<T>(endpoint: () => string | null, initial: T): ApiData<T> {
    const resource = httpResource<T>(() => {
      const path = this.isBrowser ? endpoint() : null;
      return path === null ? undefined : this.getBaseUrl(path);
    });
    return {
      value: computed(() => (resource.hasValue() ? resource.value() : initial)),
      loading: computed(() => !this.isBrowser || resource.isLoading()),
      failed: computed(() => !!resource.error()),
      reload: () => resource.reload(),
    };
  }

  /** 後端回傳的圖片路徑（/upload/...）補上網域 */
  protected imageUrl(path: string | null | undefined): string | undefined {
    return path ? `${this.baseUrl}${path}` : undefined;
  }
}
