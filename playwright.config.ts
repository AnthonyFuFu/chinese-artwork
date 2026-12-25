import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env['CI'],
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4200',
    // 預設會隱藏捲軸；保留捲軸才測得出「捲軸寬度讓上下區塊錯開」的問題
    launchOptions: { ignoreDefaultArgs: ['--hide-scrollbars'] },
  },
  webServer: {
    command: 'npm start',
    url: 'http://localhost:4200',
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
