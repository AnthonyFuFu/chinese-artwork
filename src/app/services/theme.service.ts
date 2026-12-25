import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';

/** 可選的色調；id 對應 tokens.css 的 [data-theme]，light 沿用舊有的儲存值 */
export const TONES = [
  { id: 'light', name: '橘色調', pigment: '朱砂' },
  { id: 'white', name: '白色調', pigment: '素白' },
  { id: 'blue', name: '藍色調', pigment: '靛青' },
  { id: 'purple', name: '紫色調', pigment: '藤紫' },
  { id: 'pink', name: '粉色調', pigment: '桃粉' },
  { id: 'mineral', name: '石青石綠', pigment: '青綠山水' },
  { id: 'dark', name: '黑金色調', pigment: '墨金' },
] as const;

export type ToneId = (typeof TONES)[number]['id'];

const STORAGE_KEY = 'theme'; // index.html 的首次繪製腳本也使用這個 key

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly document = inject(DOCUMENT);
  private readonly _tone = signal<ToneId>('light');
  readonly tone = this._tone.asReadonly();

  constructor() {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const saved = localStorage.getItem(STORAGE_KEY);
    this.apply(TONES.find(({ id }) => id === saved)?.id ?? 'light');
  }

  setTone(tone: ToneId): void {
    this.apply(tone);
    localStorage.setItem(STORAGE_KEY, tone);
  }

  private apply(tone: ToneId): void {
    this._tone.set(tone);
    const { body, documentElement } = this.document;
    body.setAttribute('data-theme', tone);
    documentElement.classList.toggle('dark', tone === 'dark'); // Tailwind 的 dark 類

    // 手機瀏覽器網址列跟著換色
    const paper = getComputedStyle(body).getPropertyValue('--paper').trim();
    if (paper) {
      this.document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', paper));
    }
  }
}
