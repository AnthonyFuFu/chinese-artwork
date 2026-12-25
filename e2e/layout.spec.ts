import { Locator, Page, expect, test } from '@playwright/test';
import { RESPONSES } from '../src/testing/responses';

/** 版面檢查：每一頁在各種裝置寬度都要對齊、置中，而且不超出畫面 */

const SCREENS = [
  { name: '小手機', width: 320, height: 568 },
  { name: '手機', width: 390, height: 844 },
  { name: '手機橫放', width: 844, height: 390 },
  { name: '平板', width: 768, height: 1024 },
  { name: '平板橫放', width: 1024, height: 768 },
  { name: '筆電', width: 1440, height: 900 },
  { name: '大螢幕', width: 1920, height: 1080 },
];

const SHOW_PAGES = ['/', '/artist', '/artwork', '/search?q=王羲之', '/news/1', '/featured/1', '/about', '/contact', '/privacy', '/terms'];
const WORKSPACE_PAGES = [
  '/dictionary/character',
  '/dictionary/character?q=天地人',
  '/dictionary/radical?q=永',
  '/dictionary/poetry',
  '/profile',
  '/settings',
];

/** 瀏覽器會把座標算到小數，1px 以內視為對齊 */
const TOLERANCE = 1;

async function edges(target: Locator) {
  const box = await target.boundingBox();
  if (!box) throw new Error(`看不到 ${target}`);
  return { left: box.x, right: box.x + box.width, top: box.y, bottom: box.y + box.height, center: box.x + box.width / 2 };
}

function expectClose(actual: number, expected: number, what: string) {
  expect(Math.abs(actual - expected), `${what}：${actual} 應等於 ${expected}`).toBeLessThanOrEqual(TOLERANCE);
}

async function expectInsideScreen(page: Page, selector: string) {
  const { width, height } = page.viewportSize()!;
  // 等展開動畫結束再量
  await expect(async () => {
    const box = await edges(page.locator(selector));
    expect(box.left, `${selector} 左側`).toBeGreaterThanOrEqual(0);
    expect(box.top, `${selector} 上方`).toBeGreaterThanOrEqual(0);
    expect(box.right, `${selector} 右側`).toBeLessThanOrEqual(width);
    expect(box.bottom, `${selector} 下方`).toBeLessThanOrEqual(height);
  }).toPass({ timeout: 3000 });
}

async function expectNoSideScroll(page: Page, scroller: string) {
  const extra = await page.locator(scroller).evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(extra, '內容比畫面寬').toBeLessThanOrEqual(TOLERANCE);
}

test.beforeEach(async ({ page }) => {
  await page.route(/\/(api|upload)\//, (route) => {
    const { pathname, searchParams } = new URL(route.request().url());
    const respond = RESPONSES[pathname];
    return respond ? route.fulfill({ json: respond(searchParams) }) : route.fulfill({ status: 404 });
  });
});

for (const { name, width, height } of SCREENS) {
  test.describe(`${name} ${width}×${height}`, () => {
    test.use({ viewport: { width, height } });

    for (const url of SHOW_PAGES) {
      test(`展示頁 ${url}：header、主圖與頁尾對齊`, async ({ page }) => {
        await page.goto(url);
        await expect(page.locator('.show-header .bar')).toBeVisible();
        await page.waitForLoadState('networkidle');

        const header = await edges(page.locator('.show-header .bar'));
        for (const selector of ['.banner-carousel-container', '.hero', '.footer-panel']) {
          const frame = page.locator(selector);
          if (!(await frame.count())) continue;
          const box = await edges(frame);
          expectClose(box.left, header.left, `${selector} 左緣與 header`);
          expectClose(box.right, header.right, `${selector} 右緣與 header`);
        }

        const nav = page.locator('.nav-list');
        if (await nav.isVisible()) expectClose((await edges(nav)).center, header.center, '選單與 header 的中心');
        await expectNoSideScroll(page, '.page-container');
      });
    }

    for (const url of WORKSPACE_PAGES) {
      test(`工作區 ${url}：內容對齊、導覽完整`, async ({ page }) => {
        await page.goto(url);
        await expect(page.locator('h1')).toBeVisible();
        await page.waitForLoadState('networkidle');

        const crumb = await edges(page.locator('.page-header'));
        const content = await edges(page.locator('.content-wrapper > router-outlet + *  > *').first());
        expectClose(content.center, crumb.center, '內容與麵包屑的中心');
        await expectNoSideScroll(page, '.main-content');

        const sidebar = await edges(page.locator('.sidebar'));
        for (const item of await page.locator('.sidebar .nav-item').all()) {
          const box = await edges(item);
          expect(box.left, '導覽項目被切掉').toBeGreaterThanOrEqual(sidebar.left);
          expect(box.right, '導覽項目被切掉').toBeLessThanOrEqual(sidebar.right);
        }
        if (width <= 768) expectClose(sidebar.center, content.center, '底部導覽列與內容的中心');
      });
    }

    test('展開的選單、集字格與客服視窗都在畫面內', async ({ page }) => {
      await page.goto('/');
      const menu = page.locator('.menu-btn');
      if (await menu.isVisible()) {
        await menu.click();
        await expectInsideScreen(page, '.sheet');
      }

      await page.goto('/dictionary/character?q=天地人');
      await page.waitForLoadState('networkidle');
      const handle = page.locator('.toggle-button');
      if (await handle.isVisible()) await handle.click();
      await expectInsideScreen(page, '.right-sidebar');
      await page.locator('.btn-generate').scrollIntoViewIfNeeded();
      await expectInsideScreen(page, '.btn-generate');

      await page.goto('/dictionary/poetry');
      await page.locator('.user-avatar').click();
      await expectInsideScreen(page, '.user-menu');
      await page.locator('.menu-item.logout').click({ trial: true }); // 沒有被其他按鈕蓋住
      await page.locator('.user-avatar').click();

      await page.locator('.btn-msg').click();
      await expectInsideScreen(page, '.chat-container');
    });
  });
}
