#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const src = path.join(root, 'src');

const tpl = fs.readFileSync(path.join(src, 'template.html'), 'utf8');
const css = fs.readFileSync(path.join(src, 'styles.css'), 'utf8');

const config = JSON.parse(fs.readFileSync(path.join(root, 'config.json'), 'utf8'));
if (typeof config.showMiniMax !== 'boolean' || typeof config.quizUrl !== 'string') {
  throw new Error('检查 config.json 中的 showMiniMax 和 quizUrl');
}
let posterQR = [];
if (config.quizUrl) {
  const url = new URL(config.quizUrl);
  if (url.protocol !== 'https:' || url.username || url.password) throw new Error('测试地址须是公开的 HTTPS 网址');
  posterQR = JSON.parse(execFileSync(process.env.PYTHON || 'python3',
    [path.join(__dirname, 'qr.py'), url.href], {encoding: 'utf8'}));
}
const settings = 'const showMiniMax = ' + config.showMiniMax + ';\nconst posterQR = ' + JSON.stringify(posterQR) + ';\n';
function arcadeScript() {
  const directory = path.join(root, 'assets', 'roster-simple');
  const images = {};
  for (const file of fs.readdirSync(directory).filter(f => f.endsWith('.png'))) {
    images[path.basename(file, '.png').toUpperCase()] = path.join(directory, file);
  }
  const types = fs.readFileSync(path.join(src, 'types.js'), 'utf8');
  const codes = [...types.matchAll(/^  '([A-Z]+)': \{/gm)].map(m => m[1]);
  if (codes.length !== 27 || codes.some(code => !images[code])) throw new Error('街机角色图片不全');
  const urls = {};
  for (const code of codes) {
    const webp = execFileSync('cwebp', ['-quiet', '-resize', '540', '540', '-sharp_yuv', '-q', '96', images[code], '-o', '-']);
    urls[code] = 'data:image/webp;base64,' + webp.toString('base64');
  }
  return `const arcadeImages = ${JSON.stringify(urls)};
function getAvatarSvg(code) {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240" role="img" aria-label="' + TYPE_LIBRARY[code].cn + '"><image x="6" y="6" width="228" height="228" href="' + arcadeImages[code] + '"/></svg>';
}
const renderAvatarBoxHtml = getAvatarSvg;`;
}

const jsFiles = [
  'dimensions.js',
  'questions.js',
  'types.js',
  'avatars.js',
  'engine.js',
  'minimax.js',
  'poster.js',
  'app.js'
];

const combinedJs = settings + jsFiles
  .map((f) => `// --- [${f}] ---\n` + (f === 'avatars.js' ? arcadeScript() : fs.readFileSync(path.join(src, f), 'utf8')))
  .join('\n\n');

execFileSync(process.execPath, ['--check'], { input: combinedJs, stdio: ['pipe', 'inherit', 'inherit'] });

const html = tpl
  .replace('/* __INLINE_CSS__ */', () => css)
  .replace('// __INLINE_JS__', () => combinedJs);

const outPath = path.join(root, 'index.html');
const mit = fs.readFileSync(path.join(root, 'LICENSE'), 'utf8').trim();
const notice = fs.readFileSync(path.join(root, 'NOTICE.md'), 'utf8').trim();
const credits = ('\n<!--\n' + notice + '\n\n' + mit + '\n-->\n');
fs.writeFileSync(outPath, html + credits, 'utf8');

const stat = fs.statSync(outPath);
console.log('index.html · ' + (stat.size / 1024).toFixed(1) + ' KiB · ' +
  (posterQR.length ? '海报回到测试' : '离线海报') + ' · 语法检查通过');
