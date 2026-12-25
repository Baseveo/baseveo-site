// Writes the files of a framework guide into an application, so that a guide is tested with the
// code it shows. Usage, in a new application created with the guide's own commands:
//   node scripts/guide-app.mjs nextjs ../my-app
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const guides = new URL('../src/docs/guides/', import.meta.url);

/** The titled code blocks of a guide: path to content. */
export function guideFiles(markdown) {
  const files = new Map();
  for (const [, path, content] of markdown.matchAll(/^```\w+ title="([^"]+)"\n([\s\S]*?)\n```$/gm)) {
    if (files.has(path)) throw new Error('The guide shows this file twice: ' + path);
    files.set(path, content + '\n');
  }
  return files;
}

/** Writes them, except the settings, which hold the keys of a project. */
export function writeGuideApp(name, folder) {
  const markdown = readFileSync(new URL(name + '/README.md', guides), 'utf8');
  for (const [path, content] of guideFiles(markdown)) {
    if (path.startsWith('.env') || path.startsWith('src/environments/')) continue;
    if (path === 'package.json scripts') {
      const file = join(folder, 'package.json');
      const manifest = JSON.parse(readFileSync(file, 'utf8'));
      Object.assign(manifest.scripts, JSON.parse('{' + content + '}'));
      writeFileSync(file, JSON.stringify(manifest, null, 2) + '\n');
      continue;
    }
    mkdirSync(dirname(join(folder, path)), { recursive: true });
    writeFileSync(join(folder, path), content);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [name, folder] = process.argv.slice(2);
  if (!name || !folder) throw new Error('Usage: node scripts/guide-app.mjs <guide> <application folder>');
  writeGuideApp(name, folder);
}
