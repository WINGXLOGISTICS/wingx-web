import { useId } from 'react';
import type { ShareNetwork } from '@/lib/share';

// Icon khung chia sẻ bài (Nhi duyệt 20/12/2026, ngoại lệ icon trong CLAUDE.md). Một màu, theo màu
// chữ của nút. Facebook, LinkedIn: cùng hình logo ở chân trang (public/icons/*-white.svg). Zalo: khung
// chat có chữ Zalo. Sao chép link: nét kiểu utility (1.75 ở 24px) như bộ icon handoff.

const FACEBOOK =
  'M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z';
const LINKEDIN =
  'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z';
const BUBBLE =
  'M5.75 1.5h12.5a5 5 0 0 1 5 5v7a5 5 0 0 1-5 5H9.4l-4.1 3.6a.6.6 0 0 1-1-.45V18.2A5 5 0 0 1 .75 13.5v-7a5 5 0 0 1 5-5z';

export function ShareIcon({ network }: { network: ShareNetwork }) {
  // Mã cho mặt nạ chữ Zalo; bỏ ký tự đặc biệt của useId để dùng được trong url(#...).
  const mask = `zalo${useId().replace(/[^\w-]/g, '')}`;
  const svg = { width: 22, height: 22, viewBox: '0 0 24 24', 'aria-hidden': true } as const;
  if (network === 'facebook' || network === 'linkedin')
    return (
      <svg {...svg} fill="currentColor">
        <path d={network === 'facebook' ? FACEBOOK : LINKEDIN} />
      </svg>
    );
  if (network === 'zalo')
    return (
      <svg {...svg} fill="currentColor">
        <mask id={mask}>
          <rect width="24" height="24" fill="#fff" />
          <text
            x="12"
            y="12.9"
            fill="#000"
            fontFamily="inherit"
            fontSize="8.2"
            fontWeight="700"
            textAnchor="middle"
          >
            Zalo
          </text>
        </mask>
        <path d={BUBBLE} mask={`url(#${mask})`} />
      </svg>
    );
  return (
    <svg
      {...svg}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 13.5a4.5 4.5 0 0 0 6.8.5l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.6 1.6" />
      <path d="M14 10.5a4.5 4.5 0 0 0-6.8-.5l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.6-1.6" />
    </svg>
  );
}
