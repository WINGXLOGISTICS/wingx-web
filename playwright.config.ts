import { defineConfig } from '@playwright/test';

// Chạy trên bản build tĩnh web/out, dựng bằng dữ liệu mẫu: npm run e2e.
// Dùng Chrome cài sẵn (máy dev và máy CI ubuntu-latest đều có), không tải trình duyệt riêng.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'chrome',
    // Hiệu ứng cuộn làm khối đang di chuyển lúc bấm; test chức năng chạy ở chế độ giảm chuyển động.
    contextOptions: { reducedMotion: 'reduce' },
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: 'serve --no-clipboard --listen 4173 web/out',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
