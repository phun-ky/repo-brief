// Check that every relative link in the skill's Markdown points at an
// existing file and, when it has a #fragment, at a heading in that file.
// Usage: node .github/scripts/check-links.mjs [file ...]
// With no files, checks skills/repo-brief/SKILL.md and its references/.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';

const skill = 'skills/repo-brief';
const files = process.argv.slice(2);

if (files.length === 0) {
  files.push(
    join(skill, 'SKILL.md'),
    ...readdirSync(join(skill, 'references'))
      .filter((name) => name.endsWith('.md'))
      .map((name) => join(skill, 'references', name))
  );
}

// shortcut: inline links [text](path#fragment) and ATX headings only, the
// forms the brief uses; no titles, <...> destinations, reference-style links,
// setext headings or _emphasis_ in headings. Upgrade (or use a Markdown
// parser) when the brief starts using one.

// Fenced code blocks hold examples, not headings or links
const read = (file) =>
  readFileSync(file, 'utf8').replace(/^(```|~~~)[^]*?^\1.*$/gm, '');

// GitHub's heading anchors: inline Markdown dropped, lowercased, punctuation
// removed, spaces to hyphens, and -1, -2 ... on repeats
const anchors = (file) => {
  const seen = new Map();

  return read(file)
    .split('\n')
    .filter((line) => /^#{1,6}\s/.test(line))
    .map((line) => {
      const slug = line
        .replace(/^#+\s+/, '')
        .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
        .replace(/[`*]/g, '')
        .trim()
        .toLowerCase()
        .replace(/[^\p{L}\p{N}\s_-]/gu, '')
        .replace(/\s/g, '-');
      const count = seen.get(slug) ?? 0;

      seen.set(slug, count + 1);

      return count === 0 ? slug : `${slug}-${count}`;
    });
};

let broken = 0;

for (const file of files) {
  for (const [, target] of read(file).matchAll(
    /\]\(([^)\s]+)\)/g
  )) {
    if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // https:, mailto: ...

    const [path, fragment] = target.split('#');
    const linked = path ? resolve(dirname(file), path) : resolve(file);
    let problem;

    if (!existsSync(linked)) problem = 'no such file';
    else if (fragment && !anchors(linked).includes(fragment)) {
      problem = `no heading #${fragment} in ${relative('.', linked)}`;
    }

    if (problem) {
      broken += 1;
      console.log(`::error file=${file}::${target}: ${problem}`);
    }
  }
}

if (broken > 0) process.exit(1);

console.log(`${files.length} files, every relative link resolves`);
