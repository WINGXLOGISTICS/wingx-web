// Đóng gói 2 project Apps Script:
//   dist/            web app nhận lead (src/main.ts, kèm packages/pricing)
//   dist-dashboard/  dashboard duyệt báo giá (src/dashboard-main.ts + giao diện dashboard/)
// Apps Script cần hàm ở cấp ngoài cùng, nên thêm các dòng gọi vào gói.
import { build } from 'esbuild';
import { appendFileSync, copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const here = fileURLToPath(new URL('.', import.meta.url));
const opts = {
  bundle: true,
  format: 'iife',
  globalName: 'WX',
  target: 'es2019',
  logLevel: 'warning',
};

mkdirSync(`${here}dist`, { recursive: true });
await build({ ...opts, entryPoints: [`${here}src/main.ts`], outfile: `${here}dist/Code.js` });
appendFileSync(
  `${here}dist/Code.js`,
  ['doPost', 'purgeOld'].map((f) => `\nfunction ${f}(e) {\n  return WX.${f}(e);\n}\n`).join(''),
);
copyFileSync(`${here}appsscript.json`, `${here}dist/appsscript.json`);

const out = `${here}dist-dashboard`;
mkdirSync(out, { recursive: true });
await build({ ...opts, entryPoints: [`${here}src/dashboard-main.ts`], outfile: `${out}/Code.js` });
const fns = ['doGet', 'dashLoad', 'dashSave', 'dashSend', 'dashReject'];
appendFileSync(
  `${out}/Code.js`,
  fns.map((f) => `\nfunction ${f}(a, b, c) {\n  return WX.${f}(a, b, c);\n}\n`).join(''),
);
copyFileSync(`${here}appsscript.dashboard.json`, `${out}/appsscript.json`);
const client = await build({
  ...opts,
  globalName: undefined,
  entryPoints: [`${here}src/dashboard-client.ts`],
  write: false,
  minify: true,
});
const js = client.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const logo = readFileSync(
  `${here}../design/handoff-2026-12-17/01-brand/logo/wingx-logistics-logo-primary.svg`,
  'utf8',
)
  .replace(/<\?xml[^>]*>/, '')
  .replace('<svg', '<svg role="img" aria-label="WingX Logistics"');
const html = readFileSync(`${here}dashboard/index.html`, 'utf8')
  .replace('/*CSS*/', () => readFileSync(`${here}dashboard/style.css`, 'utf8'))
  .replace('<!--LOGO-->', () => logo)
  .replace('/*JS*/', () => js);
writeFileSync(`${out}/Index.html`, html);
console.log('apps-script: dist/ (nhận lead), dist-dashboard/ (dashboard)');
