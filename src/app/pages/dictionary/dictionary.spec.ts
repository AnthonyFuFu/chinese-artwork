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
  /** 集字格內容（由右至左、由上至下），只取前 n 格 */
  const cells = (n: number) => {
    const columns = Array.from(harness.routeNativeElement!.querySelectorAll('.column')).reverse();
    return columns
      .flatMap((column) => Array.from(column.querySelectorAll('.grid-item')))
      .slice(0, n)
      .map((cell) => Array.from(cell.querySelectorAll('img')).map((img) => img.alt).join());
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
});
