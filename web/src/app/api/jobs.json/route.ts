import { getSiteData } from '@/lib/sanity';
import { jobsIndex } from '@/lib/careers';

// Xuất tĩnh thành /api/jobs.json lúc build: apply.php đọc để biết vị trí nào đang mở (SPEC R15 mục 6).
// api/.htaccess chặn web đọc file này; chỉ PHP đọc trên đĩa.
export const dynamic = 'force-static';

export async function GET() {
  const { jobs, settings } = await getSiteData('en');
  const vi = await getSiteData('vi');
  return Response.json(jobsIndex(jobs, settings, { jobs: vi.jobs, settings: vi.settings }));
}
