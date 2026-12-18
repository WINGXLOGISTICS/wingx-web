import { describe, expect, it } from 'vitest';
import { serviceCta, serviceRows, serviceTitle, statsFor } from './transport-view';

const fcl = {
  name: 'Full container',
  code: 'FCL',
  status: 'live' as const,
  coverage: 'Ho Chi Minh City, Hanoi and Hai Phong, both ways',
  vehicle: '20ft or 40ft container',
  pricing: 'Per container',
  bestFor: null,
};

describe('dịch vụ vận tải', () => {
  it('FCL, LCL, FTL, LTL ghi mã sau tên; dịch vụ khác giữ tên', () => {
    expect(serviceTitle(fcl)).toBe('Full container (FCL)');
    expect(serviceTitle({ name: 'Express', code: 'EXPRESS' })).toBe('Express');
  });

  it('nút theo trang và trạng thái (mockup TrLanding1, AioLanding5)', () => {
    expect(serviceCta(fcl, 'transport')).toBe('Get a full container quote');
    expect(serviceCta({ ...fcl, status: 'soon' }, 'transport')).toBe('Join the waiting list');
    expect(serviceCta(fcl, 'all-in-one')).toBe('Get a quote');
    expect(serviceCta({ ...fcl, status: 'soon' }, 'all-in-one')).toBe('Tell me when it opens');
  });

  it('dòng chi tiết bỏ ô trống', () => {
    expect(serviceRows(fcl)).toEqual([
      ['Coverage', 'Ho Chi Minh City, Hanoi and Hai Phong, both ways'],
      ['Vehicle', '20ft or 40ft container'],
      ['Priced', 'Per container'],
    ]);
  });
});

describe('số liệu', () => {
  it('chỉ lấy số của trang đó', () => {
    const stats = [
      { page: 'about', value: 6, unit: null, label: 'a' },
      { page: 'transport', value: 15, unit: 't', label: 'b' },
    ];
    expect(statsFor(stats, 'transport').map((s) => s.label)).toEqual(['b']);
  });
});
