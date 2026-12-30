import { readFile, access } from 'node:fs/promises';
import { constants } from 'node:fs';
import { spawnSync } from 'node:child_process';
import vm from 'node:vm';
import path from 'node:path';

const root = process.cwd();
const requiredFiles = [
  'public/index.html',
  'public/manifest.webmanifest',
  'public/sw.js',
  'netlify.toml',
  'netlify/functions/common.mjs',
  'netlify/functions/login.mjs',
  'netlify/functions/logout.mjs',
  'netlify/functions/session.mjs',
  'netlify/functions/state.mjs',
  'netlify/functions/status.mjs',
  'netlify/functions/report-pdf.mjs',
];

for (const file of requiredFiles) {
  try {
    await access(path.join(root, file), constants.R_OK);
  } catch {
    throw new Error(`Build check: kerakli fayl topilmadi: ${file}`);
  }
}

const html = await readFile(path.join(root, 'public/index.html'), 'utf8');
if (!html.includes('/api/state') || !html.includes('bootAuth()')) {
  throw new Error('Build check: frontend server API yoki autentifikatsiya boshlanishi topilmadi.');
}

if (/telegram|sendMonthlySummaryTelegram|sendEmployeeReportTelegram|sendTelegramReport/i.test(html)) {
  throw new Error('Build check: Telegram kodi yoki tugmasi hali ham mavjud.');
}

const inlineScripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)]
  .map((match) => match[1])
  .filter((script) => script.trim());
if (inlineScripts.length === 0) {
  throw new Error('Build check: frontend JavaScript bloki topilmadi.');
}
for (let index = 0; index < inlineScripts.length; index += 1) {
  try {
    new vm.Script(inlineScripts[index], { filename: `public/index.html:inline-script-${index + 1}` });
  } catch (error) {
    throw new Error(`Build check: frontend JavaScript sintaksis xatosi: ${error.message}`);
  }
}

const functionFiles = requiredFiles.filter((file) => file.startsWith('netlify/functions/'));
for (const file of functionFiles) {
  const result = spawnSync(process.execPath, ['--check', path.join(root, file)], { encoding: 'utf8' });
  if (result.status !== 0) {
    throw new Error(`Build check: ${file} sintaksis tekshiruvidan o'tmadi.\n${result.stderr || result.stdout}`);
  }
}

console.log(`Build check passed: ${requiredFiles.length} ta zarur fayl, ${inlineScripts.length} ta frontend script va ${functionFiles.length} ta Netlify Function tekshirildi.`);
