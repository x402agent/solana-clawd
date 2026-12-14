import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const [base, name] = process.argv.slice(2);
assert.ok(base && ['clawd-sdk', 'clawd-wallet'].includes(name), 'expected directory and package');
const readJson = p => JSON.parse(readFileSync(p, 'utf8'));
function walk(dir, prefix = '') {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const rel = prefix + entry.name;
    if (entry.isDirectory()) return walk(path.join(dir, entry.name), rel + '/');
    assert.ok(entry.isFile(), 'unexpected output entry: ' + rel);
    return [rel];
  }).sort();
}
function inspect(variant) {
  const dir = path.join(base, variant);
  const manifest = readJson(path.join(dir, 'package.json'));
  const files = walk(path.join(dir, 'dist')).filter(p => /\.(js|d\.ts)$/.test(p));
  assert.ok(files.includes('index.js') && files.includes('index.d.ts'), 'missing primary entrypoint');
  const pack = readJson(path.join(base, variant + '-pack.json'));
  assert.equal(pack.length, 1);
  const packed = new Set(pack[0].files.map(f => f.path));
  const missing = [];
  function checkTarget(target) {
    assert.equal(typeof target, 'string');
    const rel = target.replace(/^\.\//, '');
    assert.ok(rel.startsWith('dist/') && !rel.split('/').includes('..'), 'unexpected target: ' + target);
    if (!packed.has(rel) || !files.includes(rel.slice(5))) missing.push(rel);
    else assert.ok(statSync(path.join(dir, rel)).isFile());
  }
  for (const target of [manifest.main, manifest.types]) checkTarget(target);
  for (const conditions of Object.values(manifest.exports)) {
    for (const target of Object.values(conditions)) checkTarget(target);
  }
  for (const rel of files) assert.ok(packed.has('dist/' + rel), 'compiled file missing from pack: ' + rel);
  return { dir, files, missing: [...new Set(missing)].sort(), packed };
}

const a = inspect('canonical');
const b = inspect('legacy');
assert.deepEqual(a.files, b.files, 'different emitted JS/declaration paths');
for (const rel of a.files) {
  assert.deepEqual(readFileSync(path.join(a.dir, 'dist', rel)),
    readFileSync(path.join(b.dir, 'dist', rel)), 'different emitted bytes: ' + rel);
}
assert.deepEqual(a.missing, b.missing, 'different export coverage');
const known = name === 'clawd-wallet' ? ['dist/react/index.d.ts', 'dist/react/index.js'] : [];
for (const rel of a.missing) assert.ok(known.includes(rel), 'unrecognized missing export: ' + rel);
console.log(JSON.stringify({
  package: name, identicalOutputFiles: a.files.length,
  canonicalOnlyPackPaths: [...a.packed].filter(p => !b.packed.has(p)).sort(),
  legacyOnlyPackPaths: [...b.packed].filter(p => !a.packed.has(p)).sort(),
  missingExportTargets: a.missing,
  exportCoverageComplete: a.missing.length === 0,
  retirementAuthorized: false
}, null, 2));
if (a.missing.length) console.log('::warning::Known wallet React export gap remains a distribution retirement blocker.');
