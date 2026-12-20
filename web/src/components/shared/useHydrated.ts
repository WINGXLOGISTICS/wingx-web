import { useSyncExternalStore } from 'react';

const noop = () => () => {};

/**
 * true sau khi JavaScript chạy trên trình duyệt; HTML dựng sẵn luôn là false. Dùng để chỉ hiện
 * nút cần JavaScript (xem thêm, xếp bài, sao chép link) khi nút đó chạy được.
 */
export const useHydrated = () =>
  useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
