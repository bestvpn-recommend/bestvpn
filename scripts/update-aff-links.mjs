// 修改推广链接后运行 node scripts/update-aff-links.mjs；加 --check 仅检查。
import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const referral = new URL('https://xn--3oq31r84d11n.com/?ref=6P7U5KTQEQPD');
const landingPaths = new Set(['/', '/plans', '/plans/']);

export function updateReadme(markdown) {
  return markdown.replace(/\]\((https:\/\/[^\s)]+)\)/gu, (original, href) => {
    const url = new URL(href);
    if (url.origin !== referral.origin || !landingPaths.has(url.pathname) || url.username || url.password) {
      return original;
    }
    url.pathname = referral.pathname;
    url.searchParams.set('ref', referral.searchParams.get('ref'));
    return '](' + url.href + ')';
  });
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const file = new URL('../README.md', import.meta.url);
  const before = await readFile(file, 'utf8');
  const after = updateReadme(before);
  if (process.argv.includes('--check')) {
    if (after !== before) {
      console.error('README 推广链接需要更新，请运行 node scripts/update-aff-links.mjs');
      process.exitCode = 1;
    }
  } else if (after !== before) {
    await writeFile(file, after, 'utf8');
  }
}
