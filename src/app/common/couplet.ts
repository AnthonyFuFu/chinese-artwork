import { CoupletItem, GridSettings } from './models/item';

/** 查春聯時忽略大小寫，並視「台」「臺」為同一個字 */
const normalize = (text: string) => text.toLowerCase().replaceAll('台', '臺');

/** 上下聯、橫批或備註符合每一個關鍵字（以空白分隔）的春聯 */
export function findCouplets(couplets: CoupletItem[], kind: string | null, text: string): CoupletItem[] {
  const terms = normalize(text).split(/\s+/).filter(Boolean);
  return couplets.filter((item) => {
    const content = normalize([item.upper, item.lower, item.banner, item.note].filter(Boolean).join(' '));
    return (kind === null || item.type === kind) && terms.every((term) => content.includes(term));
  });
}

/** 橫批：先用選的，沒有選就用這副春聯原本搭配的；只有一句的不加 */
export function bannerFor(couplet: CoupletItem, chosen: string | null): string {
  return couplet.lower ? (chosen ?? couplet.banner ?? '') : '';
}

/** 帶到字典的文字；順序與春聯紙上的格子相同：上聯、下聯、橫批 */
export function coupletText(couplet: CoupletItem, banner: string): string {
  return couplet.upper + (couplet.lower ?? '') + banner;
}

/** 放得下這副春聯的紙 */
export function coupletSettings(settings: GridSettings, couplet: CoupletItem, banner: string): GridSettings {
  const paper = { ...settings, paper: 'couplet' as const };
  if (!couplet.lower) return { ...paper, couplet: 'four', strips: 1 };
  if (!banner) return { ...paper, couplet: 'pair' };
  return { ...paper, couplet: 'triple', banner: banner.length === 7 ? 7 : 4 };
}
