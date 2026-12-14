import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lockNames = new Set(['package-lock.json', 'bun.lock', 'bun.lockb', 'pnpm-lock.yaml', 'yarn.lock']);
const generatedNames = new Set(['node_modules', 'dist', 'build', 'target', 'coverage', '.lake', '__pycache__']);

export function parseTree(output) {
  return output.split('\0').filter(Boolean).map(line => {
    const tab = line.indexOf('\t');
    if (tab < 0) throw new Error('Invalid Git tree record');
    const [mode, type, oid, size] = line.slice(0, tab).trim().split(/\s+/);
    if (!/^[a-f0-9]{40,64}$/.test(oid) || !['blob', 'commit'].includes(type)) throw new Error('Invalid Git tree metadata');
    const bytes = type === 'blob' ? Number(size) : 0;
    if (!Number.isSafeInteger(bytes) || bytes < 0) throw new Error('Invalid blob size');
    return { mode, type, oid, bytes, path: line.slice(tab + 1) };
  });
}

export function summarize(entries, { details = false } = {}) {
  const blobs = entries.filter(e => e.type === 'blob');
  const objects = new Map();
  const areas = new Map();
  const locks = new Map();
  let generatedPaths = 0;
  const generatedCandidates = [];
  for (const e of blobs) {
    const parts = e.path.split('/');
    const area = parts.length > 1 ? parts[0] : '(root)';
    const totals = areas.get(area) ?? { area, files: 0, bytes: 0 };
    totals.files++;
    totals.bytes += e.bytes;
    areas.set(area, totals);
    const object = objects.get(e.oid) ?? { bytes: e.bytes, count: 0 };
    if (object.bytes !== e.bytes) throw new Error('Inconsistent object size');
    object.count++;
    if (details) (object.paths ??= []).push({ path: e.path, mode: e.mode });
    objects.set(e.oid, object);
    if (lockNames.has(parts.at(-1))) {
      const directory = parts.slice(0, -1).join('/') || '.';
      locks.set(directory, [...(locks.get(directory) ?? []), parts.at(-1)]);
    }
    if (parts.some(part => generatedNames.has(part))) {
      generatedPaths++;
      if (details) generatedCandidates.push({ path: e.path, mode: e.mode, bytes: e.bytes });
    }
  }
  const duplicates = [...objects.values()].filter(o => o.count > 1);
  return {
    trackedFiles: blobs.length,
    gitlinks: entries.filter(e => e.mode === '160000').length,
    logicalBytes: blobs.reduce((n, e) => n + e.bytes, 0),
    exactDuplicateGroups: duplicates.length,
    extraDuplicatePaths: duplicates.reduce((n, e) => n + e.count - 1, 0),
    logicalDuplicateBytes: duplicates.reduce((n, e) => n + e.bytes * (e.count - 1), 0),
    generatedNameCandidates: generatedPaths,
    lockfiles: [...locks.values()].reduce((n, v) => n + v.length, 0),
    mixedLockfileDirectories: [...locks].filter(([, v]) => v.length > 1).map(([directory, files]) => ({ directory, files: files.sort() })).sort((a, b) => a.directory.localeCompare(b.directory)),
    areas: [...areas.values()].sort((a, b) => b.bytes - a.bytes || a.area.localeCompare(b.area)),
    ...(details ? { cleanupCandidates: {
      exactDuplicateGroups: [...objects].filter(([, o]) => o.count > 1).map(([oid, o]) => ({
        oid, bytesPerPath: o.bytes, logicalDuplicateBytes: o.bytes * (o.count - 1),
        paths: o.paths.sort((a, b) => compareText(a.path, b.path)),
      })).sort((a, b) => b.logicalDuplicateBytes - a.logicalDuplicateBytes || compareText(a.oid, b.oid)),
      generatedNamePaths: generatedCandidates.sort((a, b) => compareText(a.path, b.path)),
    } } : {}),
  };
}

function compareText(a, b) { return a < b ? -1 : a > b ? 1 : 0; }

export function inventory(cwd = root, options = {}) {
  const git = args => execFileSync('git', args, { cwd, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const commit = git(['rev-parse', 'HEAD']).trim();
  return { commit, ...summarize(parseTree(git(['ls-tree', '-r', '-l', '-z', '--full-tree', commit])), options) };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const args = process.argv.slice(2);
  if (args.some(arg => arg !== '--details')) {
    console.error('Usage: node scripts/repo-inventory.mjs [--details]');
    process.exitCode = 2;
  } else {
    console.log(JSON.stringify(inventory(root, { details: args.includes('--details') }), null, 2));
  }
}
