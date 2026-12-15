// Read-only report for workspace and distribution surfaces outside the build matrix.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { assertLockIdentity } from './npm-candidate-scope.mjs';
import path from 'node:path';
const read = file => JSON.parse(readFileSync(file, 'utf8'));
const fields = ['name','version','dependencies','devDependencies','peerDependencies','optionalDependencies'];
const normalize = v => v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))) : v ?? null;
const differences = (manifest, lock) => fields.filter(k => JSON.stringify(normalize(manifest[k])) !== JSON.stringify(normalize(lock?.[k])));
const root = read('package.json');
const lock = read('package-lock.json');
const workspaces = root.workspaces.map(dir => {
  const manifest = read(path.join(dir,'package.json'));
  const entry = lock.packages?.[dir];
  const drift = differences(manifest,entry);
  const localLock = read(path.join(dir,'package-lock.json'));
  let localIdentity = 'match';
  try { assertLockIdentity(manifest,localLock); } catch { localIdentity = 'mismatch'; }
  return { dir, name:manifest.name, version:manifest.version, rootLockEntryPresent:!!entry,
    rootLockDrift:drift, isolatedLockIdentity:localIdentity };
});
let rootIdentity = 'match';
try { assertLockIdentity(root,lock); } catch { rootIdentity = 'mismatch'; }
console.log(JSON.stringify({schema:'clawd-npm-workspace-preflight/v1',
  commit:execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim(),
  rootIdentity, rootDrift:differences(root,lock.packages?.['']), workspaces,
  releaseAuthorization:false,
  limitations:['This is a manifest and lock metadata inventory, not npm ci or a runtime build.',
    'Standalone ships prebuilt JavaScript; source reconstruction remains unverified.',
    'MCP uses repository-relative resources; isolated compile does not establish standalone functionality.',
    'Automaton uses a pnpm workspace and needs separate locked builds.']},null,2));
