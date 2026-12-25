import { TestBed } from '@angular/core/testing';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';

import { routes } from '../../app.routes';
import { provideFakeApi } from '../../../testing/fake-api';

describe('Info', () => {
  const PAGES = { about: '關於藝術殿堂', contact: '聯繫我們', privacy: '隱私政策', terms: '使用條款' };

  // jsdom 沒有捲動功能，換頁時會呼叫到
  beforeAll(() => { Element.prototype.scrollTo = () => {}; });

  for (const [path, title] of Object.entries(PAGES)) {
    it(`should show ${title} at /${path}, linked from the footer`, async () => {
      TestBed.configureTestingModule({
        providers: [provideRouter(routes, withComponentInputBinding()), provideFakeApi()],
      });
      const harness = await RouterTestingHarness.create(`/${path}`);
      await harness.fixture.whenStable();
      const el = harness.fixture.nativeElement as HTMLElement;
      expect(el.querySelector('h1')?.textContent).toBe(title);
      expect(el.querySelectorAll('.body section').length).toBeGreaterThan(1);
      expect(el.querySelector(`.show-footer a[href="/${path}"]`)?.textContent).toBe(title);
    });
  }
});
