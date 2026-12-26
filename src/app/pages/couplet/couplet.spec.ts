import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { CharacterService } from '../../services/character.service';

import { Couplet } from './couplet';

describe('Couplet', () => {
  let harness: RouterTestingHarness;
  const page = () => harness.routeNativeElement!;
  const lines = () => Array.from(page().querySelectorAll('.couplet')).map((el) => Array.from(el.querySelectorAll('.line')).map((line) => line.textContent).join('／'));
  const click = async (selector: string, text: string) => {
    Array.from(page().querySelectorAll<HTMLElement>(selector)).find((el) => el.textContent!.includes(text))!.click();
    await harness.fixture.whenStable();
  };
  const render = async (url: string, failing = false) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'couplet', component: Couplet }, { path: 'dictionary/character', children: [] }]),
        provideFakeApi({ failing }),
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Couplet);
    await harness.fixture.whenStable();
  };
  const query = () => TestBed.inject(Router).parseUrl(TestBed.inject(Router).url).queryParams;

  it('should search the text and narrow by kind', async () => {
    await render('/couplet');
    expect(lines().length).toBe(4);

    const input = page().querySelector('input')!;
    input.value = '福';
    input.dispatchEvent(new Event('input'));
    await harness.fixture.whenStable();
    expect(lines()).toEqual(['天增歲月人增壽／春滿乾坤福滿門']);

    await click('.chip', '馬年春聯');
    expect(lines()).toEqual([]);
    expect(page().querySelector('.missed')).toBeTruthy();
    expect(query()).toEqual({ find: '福', kind: '馬年春聯' });
  });

  it('should bring both lines and the chosen banner to a matching paper', async () => {
    await render('/couplet');
    await click('.banners .chip', '三陽開泰');
    await click('.couplet', '天增歲月人增壽');
    expect(query()['q']).toBe('天增歲月人增壽春滿乾坤福滿門三陽開泰');
    expect(TestBed.inject(CharacterService).adjustedGrid()).toMatchObject({ paper: 'couplet', couplet: 'triple', banner: 4 });
  });

  it('should use the pair paper without a banner, and one strip for a phrase', async () => {
    await render('/couplet');
    await click('.couplet', '天增歲月人增壽');
    expect(TestBed.inject(CharacterService).adjustedGrid()).toMatchObject({ paper: 'couplet', couplet: 'pair' });

    await harness.navigateByUrl('/couplet?kind=' + encodeURIComponent('橫批'));
    await harness.fixture.whenStable();
    expect(page().querySelector('.banners')).toBeNull();
    await click('.couplet', '三陽開泰');
    expect(query()['q']).toBe('三陽開泰');
    expect(TestBed.inject(CharacterService).adjustedGrid()).toMatchObject({ couplet: 'four', strips: 1 });
  });

  it('should offer a retry when the api fails', async () => {
    await render('/couplet', true);
    expect(page().querySelector('[role=alert] button')).toBeTruthy();
    expect(page().querySelector('.missed')).toBeNull();
  });
});
