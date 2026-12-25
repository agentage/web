// Exports site/ (Next.js, output: 'export') into dist/pages/site/.
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const SITE = 'site';
const OUT = join('dist', 'pages', 'site');

const run = (cmd, args) => {
  const { status } = spawnSync(cmd, args, { cwd: SITE, stdio: 'inherit' });
  if (status !== 0) throw new Error(`${cmd} ${args.join(' ')} exited ${status}`);
};

if (!existsSync(join(SITE, 'node_modules'))) run('npm', ['ci', '--no-audit', '--no-fund']);
run('npx', ['next', 'build']);
run('node', ['scripts/images.mjs']);
rmSync(OUT, { recursive: true, force: true });
cpSync(join(SITE, 'out'), OUT, { recursive: true });
// The kit serves /404 for every unknown path; its Next twin would answer 200.
for (const name of ['_not-found', '_not-found.html', '_not-found.txt'])
  rmSync(join(OUT, name), { recursive: true, force: true });
console.log(`site exported to ${OUT}`);
