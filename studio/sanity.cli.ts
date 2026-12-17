import { defineCliConfig } from 'sanity/cli';
import { dataset, projectId } from './env';

export default defineCliConfig({
  api: { projectId, dataset },
  project: { basePath: '/studio' },
  // Không dùng sanity deploy (*.sanity.studio). Studio build tĩnh rồi tải lên hosting cùng web.
  deployment: { autoUpdates: false },
});
