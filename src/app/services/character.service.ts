import { Injectable, Signal, computed, signal } from '@angular/core';
import { CharacterItem, FontItem, FontSelection, GridSettings, RadicalItem, WritingPart } from '../common/models/item';
import { ApiData, ApiService } from './api.service';

/** 取出文字中的漢字，保留順序與重複；標點、空白與其他文字略過 */
export function splitHan(text: string): string[] {
  return text.match(/\p{Script=Han}/gu) ?? [];
}

@Injectable({
  providedIn: 'root'
})
export class CharacterService extends ApiService {
  /** 勾選的字體分類，空陣列代表全部；放在 service 的理由同下 */
  readonly categories = signal<string[]>([]);

  /** 每一列選到的字形；放在 service 以便在字典與部首頁之間往返時保留 */
  readonly selections = signal<(FontSelection | null)[]>([]);

  /** 落款每個字選到的字形 */
  readonly signatureSelections = signal<(FontSelection | null)[]>([]);

  /** 正在輸入正文還是落款；有開啟落款時才能切換 */
  readonly part = signal<WritingPart>('body');
  /** 上次在字典頁看到的文字，用來判斷是哪一部分換了字 */
  shownTexts: Record<WritingPart, string> = { body: '', signature: '' };

  /** 在字典頁調整過的集字格；null 代表沿用帳號設定的預設值 */
  readonly adjustedGrid = signal<GridSettings | null>(null);

  /** 字典收錄的書體，用於篩選 */
  readonly styles = this.load<string[]>(() => 'api/dictionary/styles', []);

  /** 214 部首與所屬的字 */
  readonly radicals = this.load<RadicalItem[]>(() => 'api/dictionary/radicals', []);

  /**
   * 將搜尋文字拆成逐字的查詢結果，文字改變時自動重新查詢；須在 injection context 呼叫。
   * 依輸入順序排列、重複的字各自保留一筆；字典沒有收錄的字，fonts 為空陣列。
   */
  search(text: Signal<string>): ApiData<CharacterItem[]> {
    const characters = computed(() => splitHan(text()));
    const data = this.load<CharacterItem[]>(() => {
      const unique = [...new Set(characters())].join('');
      return unique ? `api/dictionary/characters?q=${encodeURIComponent(unique)}` : null;
    }, []);
    const fonts = computed(
      () =>
        new Map(
          data.value().map((item) => [
            item.character,
            item.fonts.map((font): FontItem => ({ ...font, imageUrl: this.imageUrl(font.imageUrl)! })),
          ]),
        ),
    );
    return {
      ...data,
      value: computed(() => characters().map((character) => ({ character, fonts: fonts().get(character) ?? [] }))),
    };
  }
}
