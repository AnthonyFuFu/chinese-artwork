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

const SHOW_PAGES = ['/', '/artist', '/artist/resident?id=1', '/artwork', '/search?q=王羲之', '/news/1', '/featured/1', '/about', '/contact', '/privacy', '/terms', '/no-such-page'];
const WORKSPACE_PAGES = [
  '/dictionary/character',
  '/dictionary/character?q=天地人',
  '/dictionary/radical?q=永',
  '/dictionary/poetry',
  '/dictionary/couplet',
  '/dictionary/month-alias',
  '/login',
  '/register',
  '/forgot-password',
  '/profile',
  '/settings',
  '/messages?artist=1&work=7',
  '/feedback',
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

/** 模擬手機把系統字體調大：所有文字放大，框的 px 尺寸不變（SVG 裡的字不受影響） */
async function enlargeText(page: Page, factor: number) {
  await page.evaluate((factor) => {
    const elements = [...document.querySelectorAll<HTMLElement>('body *:not(svg, svg *, mat-icon, i, [data-enlarged])')];
    const sizes = elements.map((element) => parseFloat(getComputedStyle(element).fontSize));
    elements.forEach((element, i) => {
      element.style.setProperty('font-size', `${sizes[i] * factor}px`, 'important');
      element.dataset['enlarged'] = '';
    });
  }, factor);
  await page.waitForTimeout(400);
}

/** 找出超出有底色或框線的外框的文字；可捲動或以省略號截斷的不算 */
async function overflowingText(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const found: string[] = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement!;
      if (!node.textContent!.trim() || parent.closest('svg, script, style, mat-icon, [inert]') || !parent.checkVisibility({ visibilityProperty: true, opacityProperty: true })) continue;
      const range = document.createRange();
      range.selectNodeContents(node);
      const text = range.getBoundingClientRect();
      if (!text.width) continue;
      for (let box: HTMLElement | null = parent; box && box !== document.body; box = box.parentElement) {
        const style = getComputedStyle(box);
        if (style.overflowX !== 'visible' || style.overflowY !== 'visible') break;
        const isFrame = style.borderTopWidth !== '0px' || style.backgroundColor !== 'rgba(0, 0, 0, 0)';
        if (!isFrame) continue;
        const frame = box.getBoundingClientRect();
        // 行高內的空白不算超出，只看字身
        const slack = Math.max(0, (text.height - parseFloat(getComputedStyle(parent).fontSize)) / 2);
        if (text.left < frame.left - 1 || text.right > frame.right + 1 || text.top + slack < frame.top - 1 || text.bottom - slack > frame.bottom + 1) {
          found.push(`「${node.textContent!.trim().slice(0, 12)}」超出 ${box.tagName.toLowerCase()}.${box.className}`);
        }
        break;
      }
    }
    return found;
  });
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

        const sidebar = await edges(page.locator('.sidebar-nav')); // 超出這一區就會被裁切
        for (const item of await page.locator('.sidebar .nav-item').all()) {
          const box = await edges(item);
          expect(box.left, '導覽項目被切掉').toBeGreaterThanOrEqual(sidebar.left);
          expect(box.right, '導覽項目被切掉').toBeLessThanOrEqual(sidebar.right);
          expect(await item.evaluate((el) => el.getBoundingClientRect().bottom - el.closest('.sidebar-nav')!.getBoundingClientRect().bottom), '導覽項目下緣被切掉').toBeLessThanOrEqual(TOLERANCE);
        }
        if (width <= 768) expectClose((await edges(page.locator('.sidebar'))).center, content.center, '底部導覽列與內容的中心');
      });
    }

    test('每個字一開始就完整看到 3 個字形，沒有空白', async ({ page }) => {
      await page.goto('/dictionary/character?q=天地人');
      const row = page.locator('.character-row').first();
      const tiles = row.locator('.font-item');
      await expect(tiles).toHaveCount(3);
      const carousel = await edges(row.locator('.carousel-wrap'));
      const third = await edges(tiles.nth(2));
      expect(third.right, '第 3 個字形超出畫面').toBeLessThanOrEqual(carousel.right);
    });

    test('收合的集字格不擋住字形，也不超出畫面', async ({ page }) => {
      await page.goto('/dictionary/character?q=天地人');
      await page.waitForLoadState('networkidle');
      const close = page.getByRole('button', { name: '收合', exact: true });
      if (await close.isVisible()) await close.click();
      await page.locator('.main-content').evaluate((element) => element.scrollTo(0, element.scrollHeight));
      await expect(async () => {
        const bar = await edges(page.locator('.bar'));
        expect((await edges(page.locator('.character-row').last())).bottom).toBeLessThanOrEqual(bar.top);
        expect(bar.right).toBeLessThanOrEqual(width);
        expect(bar.left).toBeGreaterThanOrEqual(0);
      }).toPass({ timeout: 3000 });
    });

    for (const url of [...WORKSPACE_PAGES, '/']) {
      test(`字體放大 1.6 倍 ${url}：字不超出外框`, async ({ page }) => {
        await page.goto(url);
        await expect(page.locator('h1, .show-header .bar').first()).toBeVisible();
        await page.waitForLoadState('networkidle');
        await enlargeText(page, 1.6);
        expect(await overflowingText(page)).toEqual([]);

        const bar = page.locator('.bar[aria-controls="paper-panel"]');
        if (await bar.isVisible()) await bar.click();
        const panel = page.locator('.panel');
        if (!(await panel.count())) return;
        for (const paper of ['春聯', '集字格']) {
          await panel.getByRole('button', { name: paper, exact: true }).click();
          await enlargeText(page, 1.6);
          expect(await overflowingText(page)).toEqual([]);
        }
      });
    }

    test('開啟落款後，工具列與設定都在畫面內，放大字級也不超出外框', async ({ page }) => {
      await page.addInitScript(() => localStorage.setItem('gridDefaults', JSON.stringify({ signature: true, signatureLines: 2 })));
      await page.goto('/dictionary/character?q=天地人&sign=天/地');
      await page.waitForLoadState('networkidle');
      await page.locator('.main-content').getByRole('button', { name: '落款', exact: true }).first().click();
      await expect(page.locator('.character-index').first()).toHaveText('落款 第 1 行 第 1 字');
      await expectNoSideScroll(page, '.main-content');
      await expect(page.locator('.toolbar .search-input')).toHaveCount(2);
      await expect(page.locator('.character-index').nth(1)).toHaveText('落款 第 2 行 第 1 字');
      const toolbar = await edges(page.locator('.toolbar'));
      for (const part of ['.part', '.search']) {
        const box = await edges(page.locator(`.toolbar ${part}`));
        expect(box.left).toBeGreaterThanOrEqual(toolbar.left);
        expect(box.right).toBeLessThanOrEqual(toolbar.right);
      }
      await enlargeText(page, 1.6);
      expect(await overflowingText(page)).toEqual([]);

      const bar = page.locator('.bar[aria-controls="paper-panel"]');
      if (await bar.isVisible()) await bar.click();
      await page.locator('.panel').getByRole('button', { name: '設定', exact: true }).click();
      await enlargeText(page, 1.6);
      expect(await overflowingText(page)).toEqual([]);
      const last = page.getByRole('button', { name: '輸入落款的字' });
      await last.scrollIntoViewIfNeeded();
      expect((await edges(last)).bottom, '最後一項設定').toBeLessThanOrEqual(height);
    });

    test('展開的選單與集字格都在畫面內', async ({ page }) => {
      await page.goto('/');
      const menu = page.locator('.menu-btn');
      if (await menu.isVisible()) {
        await menu.click();
        await expectInsideScreen(page, '.sheet');
      }

      await page.goto('/dictionary/character?q=天地人');
      await page.waitForLoadState('networkidle');
      const bar = page.locator('.bar');
      if (await bar.isVisible()) await bar.click();
      await expectInsideScreen(page, '.panel');
      for (const paper of ['春聯', '集字格']) {
        await page.locator('.panel').getByRole('button', { name: paper, exact: true }).click();
        await page.locator('app-grid-options').scrollIntoViewIfNeeded();
        await expectInsideScreen(page, 'app-paper'); // 預設看得到整張紙
      }
      const options = page.locator('app-grid-options .row').last();
      await options.scrollIntoViewIfNeeded();
      expect((await edges(options)).bottom, '最後一項設定').toBeLessThanOrEqual(height);
      await page.getByRole('button', { name: '收合', exact: true }).click();
      await expect(bar).toBeVisible();

      await page.evaluate(() => localStorage.setItem('token', 'test')); // 登入後的選單項目最多
      await page.goto('/dictionary/poetry');
      await page.getByRole('button', { name: '帳號選單：王小明' }).click();
      await expectInsideScreen(page, '.user-menu');
      await page.locator('.menu-item.logout').click({ trial: true }); // 沒有被其他按鈕蓋住
      await expect(page.locator('.btn-msg')).toHaveCount(0); // 沒有浮在內容上的對話按鈕
    });
  });
}

for (const { name, width, height } of SCREENS) {
  test(`登入後的個人資料與集字格上的印章：${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('token', 'test'));
    await page.goto('/profile');
    await expect(page.locator('.seal-list')).toBeVisible();
    await expectNoSideScroll(page, '.main-content');
    await enlargeText(page, 1.6);
    expect(await overflowingText(page)).toEqual([]);

    await page.goto('/dictionary/character?q=天地人');
    await expect(page.locator('app-paper .seal')).toHaveCount(2); // 還沒有落款，只有引首章與壓角章
  });
}

for (const { name, width, height } of SCREENS) {
  test(`登入後的訊息：${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.addInitScript(() => localStorage.setItem('token', 'test'));
    for (const url of ['/messages', '/messages?room=5', '/messages?artist=1&work=7']) {
      await page.goto(url);
      await expect(page.locator('.chat')).toBeVisible();
      await page.waitForLoadState('networkidle');
      await expectNoSideScroll(page, '.main-content');
      const frame = await edges(page.locator('.chat'));
      expectClose(frame.center, (await edges(page.locator('.page-header'))).center, '對話與麵包屑的中心');
      // 窄螢幕一次只看清單或對話，都要能操作
      const isNarrow = width <= 820;
      await expect(page.locator('.rooms')).toBeVisible({ visible: !isNarrow || url === '/messages' });
      if (url !== '/messages') {
        const send = page.getByRole('button', { name: '送出' });
        await page.locator('.composer textarea').fill('請問作品還在嗎？');
        expect((await edges(send)).right).toBeLessThanOrEqual(frame.right);
        expect((await edges(send)).bottom).toBeLessThanOrEqual(frame.bottom + TOLERANCE);
        await send.click({ trial: true }); // 捲得到，也沒有被底部導覽列蓋住
      }
      await enlargeText(page, 1.6);
      expect(await overflowingText(page)).toEqual([]);
      await expectNoSideScroll(page, '.main-content');
    }

    await page.goto('/artist'); // 登入後多一個「訊息」，header 仍然置中而且放得下
    await expect(page.locator('.show-header .bar')).toBeVisible();
    await page.waitForLoadState('networkidle');
    const bar = await edges(page.locator('.show-header .bar'));
    const nav = page.locator('.nav-list');
    if (await nav.isVisible()) {
      expectClose((await edges(nav)).center, bar.center, '選單與 header 的中心');
      expect((await edges(nav)).right).toBeLessThanOrEqual((await edges(page.locator('.bar > .search'))).left);
      expect((await edges(page.locator('.bar > .search'))).right).toBeLessThanOrEqual(bar.right);
    }
  });
}

test('等待後端時打開的設定，資料到齊後不會自己收起來', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  let respond = () => {};
  const waiting = new Promise<void>((resolve) => (respond = resolve));
  await page.route('**/api/dictionary/characters*', async (route) => {
    await waiting;
    await route.fallback();
  });
  await page.goto('/dictionary/character?q=天地人');
  const options = page.locator('.controls').getByRole('button', { name: '設定', exact: true });
  await expect(async () => {
    await page.locator('.bar[aria-controls="paper-panel"]').click({ timeout: 1000 });
    await expect(options).toBeVisible({ timeout: 1000 });
  }).toPass();
  await options.click();
  await expect(options).toHaveAttribute('aria-expanded', 'true');
  respond();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(500);
  await expect(options).toHaveAttribute('aria-expanded', 'true');
});

for (const { name, width, height } of SCREENS) {
  test(`忘記密碼的驗證碼與新密碼：${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/api/account/password/forgot', (route) => route.fulfill({ json: {} }));
    await page.goto('/forgot-password');
    await page.waitForLoadState('networkidle');
    await page.locator('#email').fill('a-very-long-address.for-testing@example-mail.com');
    await page.getByRole('button', { name: '寄出驗證碼' }).click();
    await page.getByRole('button', { name: '設定新密碼並登入' }).click();
    await expect(page.locator('.error:not(:empty)')).toHaveCount(2);
    await expectNoSideScroll(page, '.main-content');
    expect(await overflowingText(page)).toEqual([]);
  });

  test(`註冊的錯誤說明與驗證碼：${name}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.route('**/api/account/register', (route) => route.fulfill({ json: { email: 'a-very-long-address.for-testing@example-mail.com' } }));
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    const submit = page.getByRole('button', { name: '註冊並寄出驗證碼' });
    await submit.click();
    await expect(page.locator('.field .error:not(:empty)')).toHaveCount(7);
    await expectNoSideScroll(page, '.main-content');

    for (const [id, value] of Object.entries({ account: 'tester', name: '王小明', password: 'password1', again: 'password1', birthday: '1990-02-03', phone: '0912345678', email: 'a@example.com' })) {
      await page.locator(`#${id}`).fill(value);
    }
    await page.getByRole('button', { name: '女', exact: true }).click();
    await submit.click();
    await expect(page.locator('#code')).toBeVisible();
    await expectNoSideScroll(page, '.main-content');
    await page.route('**/api/account/verify', (route) => route.fulfill({ status: 400, json: { message: '驗證碼不正確' } }));
    await page.locator('#code').fill('123456');
    await page.getByRole('button', { name: '開通帳號' }).click();
    await expect(page.getByRole('alert')).toHaveText('驗證碼不正確');
    await enlargeText(page, 1.6);
    expect(await overflowingText(page)).toEqual([]);
  });
}

test('不存在的網址說明找不到，不會轉回首頁', async ({ page }) => {
  await page.goto('/no-such-page');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('找不到這個頁面');
  await expect(page).toHaveURL(/no-such-page/);
});

test('只用鍵盤可以跳到主要內容，換頁後焦點在新頁面的標題', async ({ page }) => {
  await page.goto('/about');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('button', { name: '跳到主要內容' });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport({ ratio: 1 });
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();

  await page.locator('a[href="/privacy"]').first().click();
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await expect(page).toHaveTitle('隱私政策｜墨山河');
});
