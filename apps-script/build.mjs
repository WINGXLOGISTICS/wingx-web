// Đóng gói src/main.ts (kèm packages/pricing) thành dist/Code.js cho Apps Script.
// Apps Script cần hàm doPost ở cấp ngoài cùng, nên thêm một dòng gọi vào gói.
import { build } from 'esbuild';
import { copyFileSync, appendFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
mkdirSync(`${here}dist`, { recursive: true });
await build({
  entryPoints: [`${here}src/main.ts`],
  bundle: true,
  format: 'iife',
  globalName: 'WX',
  target: 'es2019',
  outfile: `${here}dist/Code.js`,
  logLevel: 'warning',
});
appendFileSync(`${here}dist/Code.js`, '\nfunction doPost(e) {\n  return WX.doPost(e);\n}\n');
copyFileSync(`${here}appsscript.json`, `${here}dist/appsscript.json`);
console.log('apps-script/dist: Code.js, appsscript.json');
