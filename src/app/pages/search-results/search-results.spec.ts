import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { SearchResults } from './search-results';

describe('SearchResults', () => {
  const search = async (q: string, failing = false) => {
    TestBed.configureTestingModule({
      providers: [provideRouter([{ path: 'search', component: SearchResults }]), provideFakeApi({ failing })],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(`/search?q=${encodeURIComponent(q)}`, SearchResults);
    await harness.fixture.whenStable();
    const el = harness.routeNativeElement!;
    const texts = (selector: string) => Array.from(el.querySelectorAll(selector)).map((node) => node.textContent!.trim());
    return { el, artists: texts('.artist-card .name'), artworks: texts('.artwork-card .title') };
  };

  it('should find artists by name or work', async () => {
    expect((await search('羲之')).artists).toEqual(['王羲之']);
    TestBed.resetTestingModule();
    expect((await search('蘭亭')).artists).toEqual(['王羲之']);
  });

  it('should find artworks by title, creator or collection', async () => {
    expect((await search('顏真卿')).artworks).toEqual(['祭姪文稿']);
    TestBed.resetTestingModule();
    expect((await search('故宮 唐')).artworks).toEqual(['祭姪文稿']);
  });

  it('should say so when nothing matches', async () => {
    const { el, artists, artworks } = await search('畢卡索');
    expect([...artists, ...artworks]).toEqual([]);
    expect(el.querySelector('.none')).toBeTruthy();
  });

  it('should not list anything without a keyword', async () => {
    const { el, artists, artworks } = await search(' ');
    expect([...artists, ...artworks]).toEqual([]);
    expect(el.querySelector('.none')).toBeNull();
  });

  it('should offer a retry when the api fails', async () => {
    const { el } = await search('王', true);
    expect(el.querySelector('[role=alert] button')).toBeTruthy();
    expect(el.querySelector('.none')).toBeNull();
  });
});
