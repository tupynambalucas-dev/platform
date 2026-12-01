import { execFileSync } from 'node:child_process';

const branch = execFileSync('git', ['branch', '--show-current'], { encoding: 'utf8' }).trim();
if (branch === 'main') {
  console.error('[ERROR] Direct push to main branch is strictly blocked.');
  process.exit(1);
}
