import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideFakeApi } from '../../../testing/fake-api';

import { DEFAULT_GRID } from '../../services/account.service';
import { CharacterService } from '../../services/character.service';
import { MonthAlias } from './month-alias';

describe('MonthAlias', () => {
  let harness: RouterTestingHarness;
  const page = () => harness.routeNativeElement!;
  const titles = () => Array.from(page().querySelectorAll('.group-title')).map((el) => el.textContent);
  const active = () => page().querySelector('.chip.active')?.textContent ?? null;
  const query = () => TestBed.inject(Router).parseUrl(TestBed.inject(Router).url).queryParams;
  const click = async (selector: string, text: string) => {
    Array.from(page().querySelectorAll<HTMLElement>(selector)).find((el) => el.textContent!.includes(text))!.click();
    await harness.fixture.whenStable();
  };
  const render = async (url: string, failing = false) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'month-alias', component: MonthAlias }, { path: 'dictionary/character', children: [] }]),
        provideFakeApi({ failing }),
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, MonthAlias);
    await harness.fixture.whenStable();
  };

  it('should start at the first month and switch', async () => {
    await render('/month-alias');
    expect(active()).toBe('一月');
    expect(titles()).toEqual(['一月', '一月節氣']);

    await click('.chip', '八月');
    expect(titles()).toEqual(['八月十五']);
  });

  it('should search every month, and leave the search when a month is picked', async () => {
    await render('/month-alias?period=' + encodeURIComponent('八月'));
    const input = page().querySelector('input')!;
    input.value = '春';
    input.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(active()).toBeNull();
    expect(titles()).toEqual(['一月', '一月節氣', '春季']);

    await click('.chip', '季節');
    expect(query()).toEqual({ period: '季節' });
    expect(titles()).toEqual(['春季']);
  });

  it('should bring the name to the dictionary', async () => {
    await render('/month-alias');
    await click('.name', '孟春');
    expect(query()['q']).toBe('孟春');
  });

  it('should add the name to the signature when the grid has one', async () => {
    await render('/month-alias?q=天地&sign=丙午');
    TestBed.inject(CharacterService).adjustedGrid.set({ ...DEFAULT_GRID, signature: true });
    await harness.fixture.whenStable();
    await click('.name', '孟春');
    expect(query()).toMatchObject({ q: '天地', sign: '丙午孟春' });
  });

  it('should offer a retry when the api fails', async () => {
    await render('/month-alias', true);
    expect(page().querySelector('[role=alert] button')).toBeTruthy();
    expect(page().querySelector('.missed')).toBeNull();
  });
});
