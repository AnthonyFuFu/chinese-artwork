import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Radical } from './radical';

describe('Radical', () => {
  let harness: RouterTestingHarness;
  let component: Radical;
  const tray = () =>
    Array.from(harness.routeNativeElement!.querySelectorAll('.tray-character')).map((el) => el.textContent);

  beforeEach(async () => {
    window.matchMedia ??= (() => ({ matches: false, addEventListener() {}, removeEventListener() {} })) as never; // jsdom 沒有
    TestBed.configureTestingModule({ providers: [provideRouter([{ path: 'radical', component: Radical }]), provideFakeApi()] });
    harness = await RouterTestingHarness.create();
    component = await harness.navigateByUrl('/radical?q=永', Radical);
    await harness.fixture.whenStable();
  });

  it('should list all 214 radicals and filter by stroke count', async () => {
    const tiles = () => harness.routeNativeElement!.querySelectorAll('.tile').length;
    expect(tiles()).toBe(214);
    component.strokes.set(17);
    await harness.fixture.whenStable();
    expect(tiles()).toBe(1);
  });

  it('should find the radical of a character', () => {
    const lookup = (value: string) => component.onLookup({ target: { value } } as never);
    lookup('鋼');
    expect(component.selected()?.radical).toBe('金');
    lookup('氵');
    expect(component.selected()?.radical).toBe('水');
  });

  it('should collect characters in the url, allowing repeats', async () => {
    component.add('海');
    await harness.fixture.whenStable();
    component.add('永');
    await harness.fixture.whenStable();
    expect(tray()).toEqual(['永', '海', '永']);

    component.remove(0);
    await harness.fixture.whenStable();
    expect(tray()).toEqual(['海', '永']);
  });
});
