import type { NextConfig } from 'next';

const config: NextConfig = {
  // Xuất trang tĩnh để chạy trên hosting cPanel, không cần Node trên server (ADR 0001).
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@wingx/pricing', '@wingx/quote', '@wingx/ui'],
};

export default config;
