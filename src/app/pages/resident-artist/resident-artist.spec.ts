import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideFakeApi } from '../../../testing/fake-api';
import { ResidentArtist } from './resident-artist';

describe('ResidentArtist', () => {
  const render = async (id: string) => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideFakeApi()] });
    const fixture = TestBed.createComponent(ResidentArtist);
    fixture.componentRef.setInput('id', id);
    await fixture.whenStable();
    return { page: fixture.nativeElement as HTMLElement, fixture };
  };

  it('should offer to buy only the works for sale', async () => {
    const { page } = await render('1');
    expect(page.querySelector('.names')?.textContent).toBe('字子墨，號山河居士');
    const [forSale, sold] = page.querySelectorAll('.work');
    expect(forSale.querySelector('.price')?.textContent).toBe('NT$ 12,800');
    expect(forSale.querySelector('.sale a')?.getAttribute('href')).toBe('/messages?artist=1&work=7');
    expect(sold.querySelector('.sale')?.textContent).toContain('已售出');
    expect(sold.querySelector('.sale a')).toBeNull();
  });

  it('should fall back to the title when no picture loads', async () => {
    const { page, fixture } = await render('1');
    const work = page.querySelectorAll('.work')[1];
    work.querySelectorAll('img').forEach((image) => image.dispatchEvent(new Event('error')));
    await fixture.whenStable();
    expect(work.querySelector('.slip')?.textContent).toBe('山高水長');
  });

  it('should say so when the artist is not public', async () => {
    expect((await render('99')).page.textContent).toContain('找不到這位藝術家');
  });
});
