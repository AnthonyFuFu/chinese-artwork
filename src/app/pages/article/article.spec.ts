import { provideFakeApi } from '../../../testing/fake-api';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { Article } from './article';

describe('Article', () => {
  const render = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideFakeApi(),
        provideRouter([
          { path: 'news/:id', component: Article, data: { collection: 'news' } },
          { path: 'featured/:id', component: Article, data: { collection: 'featured' } },
        ]),
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url, Article);
    await harness.fixture.whenStable();
    return harness.routeNativeElement!;
  };

  it('should show the article and links to others in the same collection', async () => {
    const el = await render('/featured/2');
    expect(el.querySelector('h1')?.textContent).toContain('色彩的力量');
    const links = Array.from(el.querySelectorAll('.cards a')).map((a) => a.getAttribute('href'));
    expect(links).toEqual(['/featured/1', '/featured/3', '/featured/4']);
  });

  it('should show a message for an unknown id', async () => {
    const el = await render('/news/999');
    expect(el.querySelector('h1')?.textContent).toBe('找不到這篇文章');
  });
});
