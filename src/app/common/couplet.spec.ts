import { DEFAULT_GRID } from '../services/account.service';
import { bannerFor, coupletSettings, coupletText, findCouplets } from './couplet';
import { CoupletItem } from './models/item';
import { paperLayout } from './paper';

const couplet = (item: Partial<CoupletItem>): CoupletItem => ({
  id: 1, type: '七言春聯', upper: '天增歲月人增壽', lower: '春滿乾坤福滿門', banner: null, note: null, ...item,
});
const phrase = couplet({ id: 2, type: '橫批', upper: '三陽開泰', lower: null });
const matched = couplet({ id: 3, type: '馬年春聯', banner: '金曲金鐘金馬讚', note: '台灣' });

describe('couplet', () => {
  it('should find couplets by kind and by every keyword', () => {
    const all = [couplet({}), phrase, matched];
    const ids = (kind: string | null, text: string) => findCouplets(all, kind, text).map(({ id }) => id);
    expect(ids(null, '')).toEqual([1, 2, 3]);
    expect(ids('橫批', '')).toEqual([2]);
    expect(ids(null, ' 福  歲月 ')).toEqual([1, 3]);
    expect(ids(null, '臺')).toEqual([3]);
    expect(ids('橫批', '福')).toEqual([]);
  });

  it('should prefer the chosen banner and never add one to a single phrase', () => {
    expect(bannerFor(couplet({}), null)).toBe('');
    expect(bannerFor(couplet({}), '三陽開泰')).toBe('三陽開泰');
    expect(bannerFor(matched, null)).toBe('金曲金鐘金馬讚');
    expect(bannerFor(matched, '三陽開泰')).toBe('三陽開泰');
    expect(bannerFor(phrase, '國泰民安')).toBe('');
  });

  it('should pick a paper that fits every character', () => {
    for (const [item, chosen] of [[couplet({}), null], [couplet({}), '三陽開泰'], [matched, null], [phrase, null]] as const) {
      const banner = bannerFor(item, chosen);
      const { cells } = paperLayout(coupletSettings(DEFAULT_GRID, item, banner));
      expect(cells.length).toBe(coupletText(item, banner).length);
    }
  });
});
