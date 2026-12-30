import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TitleStrategy, provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { PageMeta } from './page-meta.service';

@Component({ template: '' })
class Page {}

describe('PageMeta', () => {
  const visit = async (url: string) => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: 'about', title: '關於墨山河', data: { description: '網站介紹' }, component: Page },
          { path: 'login', title: '登入', data: { noindex: true }, component: Page },
          { path: 'featured/:id', component: Page },
          { path: '', component: Page },
        ]),
        { provide: TitleStrategy, useExisting: PageMeta },
      ],
    });
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  };
  const content = (selector: string) => document.head.querySelector(selector)?.getAttribute('content');
  const canonical = () => document.head.querySelector('link[rel="canonical"]')?.getAttribute('href');

  it('should describe the page of the route', async () => {
    await visit('/about?from=menu');
    expect(document.title).toBe('關於墨山河｜墨山河');
    expect(content('meta[name="description"]')).toBe('網站介紹');
    expect(content('meta[property="og:title"]')).toBe('關於墨山河｜墨山河');
    expect(canonical()).toBe('https://anthonyfufu.github.io/chinese-artwork/about/');
    expect(content('meta[property="og:url"]')).toBe(canonical());
  });

  it('should hide personal pages from search engines and clear it on the next page', async () => {
    const harness = await visit('/login');
    expect(content('meta[name="robots"]')).toBe('noindex');
    await harness.navigateByUrl('/');
    expect(content('meta[name="robots"]')).toBeUndefined();
    expect(document.title).toBe('墨山河｜書法字典與集字格');
    expect(canonical()).toBe('https://anthonyfufu.github.io/chinese-artwork/');
  });

  it('should use the news page as the main address of an article', async () => {
    await visit('/featured/3');
    expect(canonical()).toBe('https://anthonyfufu.github.io/chinese-artwork/news/3/');
  });
});
