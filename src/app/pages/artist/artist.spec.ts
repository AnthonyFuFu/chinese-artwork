import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Artist } from './artist';

describe('Artist', () => {
  const render = async (url: string, failing = false) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'artist', component: Artist }]), provideFakeApi({ failing })],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Artist);
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  it('should list everything by default and for an unknown filter', async () => {
    const el = await render('/artist?period=unknown');
    expect(el.querySelectorAll('.artist-card').length).toBe(2);
    expect(el.querySelector('.tab.active')?.textContent).toBe('全部');
  });

  it('should filter by period from the url', async () => {
    const el = await render('/artist?period=modern');
    expect(el.textContent).toContain('于右任');
    expect(el.textContent).not.toContain('王羲之');
  });

  it('should use the backend image and fall back when it is broken', async () => {
    const el = await render('/artist?period=modern');
    const img = el.querySelector<HTMLImageElement>('.portrait img')!;
    expect(img.getAttribute('src')).toMatch(/\/upload\/a\.jpg$/);
    img.dispatchEvent(new Event('error'));
    await new Promise((resolve) => setTimeout(resolve));
    expect(el.querySelector('.surname')?.textContent).toBe('于');
  });

  it('should offer a retry when the api fails', async () => {
    const el = await render('/artist', true);
    expect(el.querySelector('[role=alert] button')).toBeTruthy();
  });
});
