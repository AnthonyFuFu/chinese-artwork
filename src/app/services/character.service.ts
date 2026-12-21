import { Injectable, signal } from '@angular/core';
import { CharacterItem, FontSelection } from '../common/models/item';

/** 每個字可選的字形（假資料，之後改由 API 提供） */
const FONT_STYLES: { category: string; fontName: string }[] = [
  { category: '篆書', fontName: '小篆' },
  { category: '篆書', fontName: '大篆' },
  { category: '隸書', fontName: '漢隸' },
  { category: '隸書', fontName: '曹魏隸' },
  { category: '草書', fontName: '章草' },
  { category: '草書', fontName: '今草' },
  { category: '草書', fontName: '章草(2)' },
  { category: '草書', fontName: '今草(2)' },
  { category: '草書', fontName: '章草(3)' },
  { category: '草書', fontName: '今草(3)' },
  { category: '草書', fontName: '章草(4)' },
  { category: '草書', fontName: '今草(4)' },
  { category: '楷書', fontName: '魏碑' },
  { category: '楷書', fontName: '唐楷' },
  { category: '行書', fontName: '行楷' },
  { category: '行書', fontName: '行草' },
];

/** 取出文字中的漢字，保留順序與重複；標點、空白與其他文字略過 */
export function splitHan(text: string): string[] {
  return text.match(/\p{Script=Han}/gu) ?? [];
}

@Injectable({
  providedIn: 'root'
})
export class CharacterService {
  /** 勾選的字體分類，空陣列代表全部；放在 service 的理由同下 */
  readonly categories = signal<string[]>([]);

  /** 每一列選到的字形；放在 service 以便在字典與部首頁之間往返時保留 */
  readonly selections = signal<(FontSelection | null)[]>([]);

  /**
   * 將搜尋文字拆成逐字的查詢結果。
   * 依輸入順序排列、重複的字各自保留一筆。
   */
  search(text: string): CharacterItem[] {
    return splitHan(text).map((character) => ({
      character,
      fonts: FONT_STYLES.map((style) => ({
        ...style,
        imageUrl: `https://dummyimage.com/100x100/f0f0f0/000000&text=${encodeURIComponent(character)}+${encodeURIComponent(style.fontName)}`,
      })),
    }));
  }
}
