// Copies the public Memory contracts from agentage/host-platform (private: needs a signed-in `gh`).
// node scripts/refresh-contracts.mjs [ref] writes them; with --check it writes nothing and fails on a difference.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';

const REPO = 'agentage/host-platform';
const OUT = new URL('../src/lib/docs/contracts/', import.meta.url);

const gh = (...args) => execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 });

const fileAt = (ref, name) =>
  gh(
    'api',
    '-H',
    'Accept: application/vnd.github.raw+json',
    `repos/${REPO}/contents/extensions/memory/${name}?ref=${encodeURIComponent(ref)}`
  );

const newestRelease = () => {
  const list = JSON.parse(
    gh('release', 'list', '-R', REPO, '-L', '100', '--json', 'tagName,publishedAt')
  );
  const tags = list
    .filter((r) => r.tagName.startsWith('memory@'))
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  if (!tags[0]) throw new Error(`no memory@ release in ${REPO}`);
  return tags[0].tagName;
};

const contractsAt = (ref) => {
  const { settings } = JSON.parse(fileAt(ref, 'package.json')).agentage;
  return {
    'memory.mcpc.json': fileAt(ref, 'memory.mcpc.json'),
    'openapi.json': fileAt(ref, 'openapi.json'),
    'settings.json': `${JSON.stringify({ cap: settings.cap.default }, null, 2)}\n`,
  };
};

const current = (name) => {
  try {
    return readFileSync(new URL(name, OUT), 'utf8');
  } catch {
    return '';
  }
};

const args = process.argv.slice(2);
const ref = args.find((a) => !a.startsWith('--')) ?? newestRelease();
const files = contractsAt(ref);
const changed = Object.keys(files).filter((name) => current(name) !== files[name]);

if (args.includes('--check')) {
  console.log(changed.length ? `differs from ${ref}: ${changed.join(', ')}` : `same as ${ref}`);
  process.exitCode = changed.length ? 1 : 0;
} else {
  mkdirSync(OUT, { recursive: true });
  for (const name of changed) writeFileSync(new URL(name, OUT), files[name]);
  console.log(`${ref}: ${changed.length ? `wrote ${changed.join(', ')}` : 'no change'}`);
}
