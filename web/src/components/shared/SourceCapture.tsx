'use client';

import { useEffect } from 'react';
import { rememberSource } from '@/lib/lead-source';

/** Ghi nguồn của khách ở trang vào đầu tiên (SPEC R12 Đợt 1). Không vẽ gì. */
export function SourceCapture() {
  useEffect(() => {
    rememberSource(window.sessionStorage, window.location.href, document.referrer);
  }, []);
  return null;
}
