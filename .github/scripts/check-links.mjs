#!/usr/bin/env node
// Checks local links and prose conventions in the profile README.
// Exit codes: 0 clean | 1 violations.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const files = ['README.md', 'CODE_OF_CONDUCT.md', 'CONTRIBUTING.md', 'SECURITY.md'];
const errors = [];

for (const file of files) {
  const filePath = join(root, file);
  if (!existsSync(filePath)) continue;
  const text = readFileSync(filePath, 'utf8');
  if (text.includes('\u2014')) {
    errors.push(`${file}: contains an em dash (U+2014)`);
  }
  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    const target = match[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const localPath = join(root, target.split('#')[0]);
    if (!existsSync(localPath)) {
      errors.push(`${file}: broken local link ${target}`);
    }
  }
}

if (errors.length) {
  for (const error of errors) console.error(`FAIL: ${error}`);
  process.exit(1);
}
console.log(`Checked ${files.length} files: links and prose conventions clean.`);
