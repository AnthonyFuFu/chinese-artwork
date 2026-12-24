import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Poetry } from './poetry';

describe('Poetry', () => {
  let harness: RouterTestingHarness;
  const texts = (selector: string) =>
    Array.from(harness.routeNativeElement!.querySelectorAll(selector)).map((el) => el.textContent!.trim());
  const click = async (selector: string, index: number) => {
    harness.routeNativeElement!.querySelectorAll<HTMLElement>(selector)[index].click();
    await harness.fixture.whenStable();
  };
  const render = async (url: string, failing = false) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([{ path: 'poetry', component: Poetry }, { path: 'dictionary/character', children: [] }]),
        provideFakeApi({ failing }),
      ],
    });
    harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Poetry);
    await harness.fixture.whenStable();
  };

  it('should start with 唐 and its first author', async () => {
    await render('/poetry?dynasty=999&author=x');
    expect(texts('.dynasty.active')).toEqual(['唐']);
    expect(texts('.author.active span:first-child')).toEqual(['李白']);
    expect(texts('.poet-alias')).toEqual(['字太白，號青蓮居士']);
  });

  it('should narrow authors by dynasty and poems by author', async () => {
    await render('/poetry');
    await click('.author', 1);
    expect(texts('.poem-title')).toEqual(['春望', '登高']);
    await click('.dynasty', 0);
    expect(texts('.author span:first-child')).toEqual(['詩經']);
    expect(texts('.poem-title')).toEqual(['關雎']);
  });

  it('should bring the whole poem to the dictionary', async () => {
    await render('/poetry');
    const router = TestBed.inject(Router);
    harness.routeNativeElement!.querySelector<HTMLElement>('.poem')!.click();
    await harness.fixture.whenStable();
    const { root, queryParams } = router.parseUrl(router.url);
    expect(root.children['primary'].segments.join('/')).toBe('dictionary/character');
    expect(queryParams['q']).toBe('床前明月光，疑是地上霜。舉頭望明月，低頭思故鄉。');
  });

  it('should offer a retry when the api fails', async () => {
    await render('/poetry', true);
    expect(harness.routeNativeElement!.querySelector('[role=alert] button')).toBeTruthy();
  });
});
