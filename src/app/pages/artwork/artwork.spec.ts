import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Artwork } from './artwork';

describe('Artwork', () => {
  const render = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'artwork', component: Artwork }]), provideFakeApi()],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Artwork);
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  it('should list everything by default and for an unknown filter', async () => {
    const el = await render('/artwork?category=unknown');
    expect(el.querySelectorAll('.artwork-card').length).toBe(2);
    expect(el.querySelector('.tab.active')?.textContent).toBe('全部');
  });

  it('should filter by category from the url', async () => {
    const el = await render('/artwork?category=ceramics');
    expect(el.textContent).toContain('鬥彩雞缸杯');
    expect(el.textContent).not.toContain('祭姪文稿');
  });
});
