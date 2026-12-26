import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Dictionary } from './dictionary';

// jsdom 沒有 ResizeObserver 與 IntersectionObserver
globalThis.ResizeObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;
globalThis.IntersectionObserver ??= class { observe() {} unobserve() {} disconnect() {} } as never;

describe('Dictionary', () => {
  let harness: RouterTestingHarness;
  let component: Dictionary;

  const search = async (q: string) => {
    component = await harness.navigateByUrl(`/dictionary?q=${encodeURIComponent(q)}`, Dictionary);
    await harness.fixture.whenStable();
  };
  const rows = () =>
    Array.from(harness.routeNativeElement!.querySelectorAll('.character-label')).map((el) => el.textContent);
  /** 紙上前 n 個位置的字，依書寫順序 */
  const cells = (n: number) => {
    const images = Array.from(harness.routeNativeElement!.querySelectorAll('app-paper image'));
    return component.layout().cells.slice(0, n).map((cell) => {
      const image = images.find((el) =>
        Math.abs(Number(el.getAttribute('x')) - cell.width * 0.05 - cell.x) < 0.01 && Math.abs(Number(el.getAttribute('y')) - cell.height * 0.05 - cell.y) < 0.01);
      return image?.getAttribute('aria-label') ?? '';
    });
  };
  const select = async (index: number, fontName: string) => {
    const { character, fonts } = component.characters()[index];
    const { imageUrl } = fonts.find((font) => font.fontName === fontName)!;
    component.onFontSelected({ index, font: { character, fontName, imageUrl } });
    await harness.fixture.whenStable();
  };

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'dictionary', component: Dictionary }]), provideFakeApi()],
    });
    harness = await RouterTestingHarness.create();
  });

  it('should list every searched character in order, keeping duplicates and skipping punctuation', async () => {
    await search('天，地 天a');
    expect(rows()).toEqual(['天', '地', '天']);
  });

  it('should load glyph images from the backend and mark characters it does not have', async () => {
    await search('天龘');
    expect(component.characters()[0].fonts[0].imageUrl).toMatch(/\/upload\/images\/dictionary\/天\/甲骨\/天_甲骨_1\.png$/);
    expect(harness.routeNativeElement!.querySelectorAll('.no-fonts').length).toBe(1);
  });

  it('should show the empty state without a query', async () => {
    await search('');
    expect(rows()).toEqual([]);
    expect(harness.routeNativeElement!.querySelector('.empty')).toBeTruthy();
  });

  it('should bind each row to its own cell even for repeated characters', async () => {
    await search('天地天');
    await select(0, '小篆 1');
    await select(0, '甲骨 1');
    expect(cells(3)).toEqual(['天 甲骨 1', '', '']);

    await select(2, '甲骨 2');
    expect(cells(3)).toEqual(['天 甲骨 1', '', '天 甲骨 2']);
  });

  it('should keep selections only where the character is unchanged after a new search', async () => {
    await search('天地');
    await select(0, '小篆 1');
    await select(1, '小篆 1');
    await search('天人');
    expect(cells(2)).toEqual(['天 小篆 1', '']);

    await select(1, '甲骨 1');
    await search('天地');
    expect(cells(2)).toEqual(['天 小篆 1', '']);
  });

  it('should filter fonts by category without touching the grid', async () => {
    await search('天');
    await select(0, '小篆 1');
    component.categories.set(['甲骨']);
    await harness.fixture.whenStable();
    expect(new Set(component.rows()[0].fonts.map((font) => font.category))).toEqual(new Set(['甲骨']));
    expect(cells(1)).toEqual(['天 小篆 1']);

    component.categories.set([]);
    expect(component.rows()[0].fonts.length).toBe(component.characters()[0].fonts.length);
  });

  it('should lay the same characters on a couplet and name their positions', async () => {
    await search('天地人天地人天地');
    await select(7, '甲骨 1');
    component.adjustGrid({ ...component.gridSettings(), paper: 'couplet', couplet: 'triple', banner: 4 });
    await harness.fixture.whenStable();

    expect(component.positions()[7]).toBe('下聯 第 1 字');
    expect(cells(8)[7]).toBe('地 甲骨 1');
    const labels = Array.from(harness.routeNativeElement!.querySelectorAll('.character-index')).map((el) => el.textContent);
    expect([labels[0], labels[7]]).toEqual(['上聯 第 1 字', '下聯 第 1 字']);
  });

  it('should write the signature separately from the text', async () => {
    await search('天地');
    await select(0, '小篆 1');
    component.adjustGrid({ ...component.gridSettings(), signature: true });
    await harness.fixture.whenStable();
    expect(rows()).toEqual([]);
    expect(harness.routeNativeElement!.querySelector<HTMLInputElement>('app-search input')!.placeholder).toBe('輸入落款的字');

    component = await harness.navigateByUrl('/dictionary?q=天地&sign=人', Dictionary);
    await harness.fixture.whenStable();
    expect(rows()).toEqual(['人']);
    expect(component.positions()[0]).toBe('落款 第 1 字');
    await select(0, '甲骨 1');
    const written = () => Array.from(harness.routeNativeElement!.querySelectorAll('app-paper image')).map((el) => el.getAttribute('aria-label'));
    expect(written()).toEqual(['天 小篆 1', '人 甲骨 1']);

    component.editPart('body');
    await harness.fixture.whenStable();
    expect(rows()).toEqual(['天', '地']);

    component.adjustGrid({ ...component.gridSettings(), signature: false });
    await harness.fixture.whenStable();
    expect(written()).toEqual(['天 小篆 1']);
  });

  it('should show whichever text was brought in from another page', async () => {
    component = await harness.navigateByUrl('/dictionary?q=天&sign=人', Dictionary);
    component.adjustGrid({ ...component.gridSettings(), signature: true });
    await search('地');
    expect(component.part()).toBe('body');
  });
});
