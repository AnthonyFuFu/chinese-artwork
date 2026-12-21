import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Artist } from './artist';

describe('Artist', () => {
  const render = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'artist', component: Artist }])],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Artist);
    return harness.routeNativeElement!;
  };

  it('should list everything by default and for an unknown filter', async () => {
    const el = await render('/artist?period=unknown');
    expect(el.querySelectorAll('.artist-card').length).toBe(12);
    expect(el.querySelector('.tab.active')?.textContent).toBe('全部');
  });

  it('should filter by period from the url', async () => {
    const el = await render('/artist?period=modern');
    expect(el.textContent).toContain('于右任');
    expect(el.textContent).not.toContain('王羲之');
  });
});
