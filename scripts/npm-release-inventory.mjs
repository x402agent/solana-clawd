// Read-only release inventory. No install, lifecycle scripts, publish or signing.
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const registry = 'https://registry.npmjs.org/';
const canonical = [
  '.', 'packages/agentwallet', 'packages/clawd', 'packages/clawd-perps',
  'packages/clawd-perps-aggregator', 'packages/clawd-sdk', 'packages/clawd-wallet',
  'packages/cli-standalone', 'sdk', 'mcp', 'tui', 'sdk/packages/clawd-memory',
  'automaton-main', 'plugin.delivery/packages/gateway', 'plugin.delivery/packages/sdk',
  'x402/sdk', 'agent-kit/packages/agent-kit', 'agent-kit/packages/agent-registry',
  'agent-kit/packages/pump-sdk', 'agent-kit/packages/x402-agent-kit',
];
const legacy = ['clawd', 'clawd-perps', 'clawd-sdk', 'clawd-wallet', 'cli-standalone'];
const read = dir => JSON.parse(readFileSync(path.join(root, dir, 'package.json'), 'utf8'));
const repo = value => (typeof value === 'string' ? value : value?.url ?? '')
  .replace(/^git\+/, '').replace(/\.git\/?$/, '').replace(/\/$/, '');
const expectedRepo = 'https://github.com/x402agent/solana-clawd';
const strict = process.argv.includes('--strict');
const offline = process.argv.includes('--offline');
const requireRegistry = process.argv.includes('--require-registry');
if (requireRegistry && offline) throw new Error('--require-registry requires network access');
if (strict && offline) throw new Error('--strict requires live registry evidence');
const commit = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const dirty = !!execFileSync('git', ['status', '--porcelain', '--untracked-files=no'], { cwd: root, encoding: 'utf8' }).trim();
const local = canonical.map(dir => {
  const p = read(dir);
  return { dir, name: p.name, version: p.version, private: p.private === true,
    license: p.license ?? null, repository: repo(p.repository),
    repositoryDirectory: typeof p.repository === 'object' ? p.repository.directory ?? null : null,
    files: p.files ?? null };
});
const duplicates = legacy.map(name => {
  const primary = read('packages/' + name);
  const mirror = read('sdk/packages/' + name);
  return { name: primary.name, canonical: primary.version, legacy: mirror.version,
    aligned: primary.name === mirror.name && primary.version === mirror.version };
});
async function inspect(p) {
  const findings = [];
  if (p.private) return { ...p, status: 'private', findings };
  if (p.repository !== expectedRepo) findings.push('source_repository_mismatch');
  if (p.dir !== '.' && p.repositoryDirectory !== p.dir) findings.push('source_directory_missing_or_mismatch');
  if (!p.license) findings.push('license_missing');
  if (!p.files) findings.push('pack_allowlist_missing');
  if (offline) return { ...p, status: 'not_checked', findings };
  try {
    const response = await fetch(registry + encodeURIComponent(p.name), {
      headers: { accept: 'application/json' }, redirect: 'error',
      signal: AbortSignal.timeout(20000),
    });
    if (response.status === 404) return { ...p, status: 'registry_not_found', findings };
    if (!response.ok) throw new Error('registry HTTP ' + response.status);
    const body = await response.json();
    const latest = body['dist-tags']?.latest ?? null;
    const latestManifest = latest ? body.versions?.[latest] : null;
    const latestEvidence = latestManifest ? {
      version: latest,
      gitHead: latestManifest.gitHead ?? null,
      repository: repo(latestManifest.repository),
      repositoryDirectory: typeof latestManifest.repository === 'object' ? latestManifest.repository.directory ?? null : null,
      integrity: latestManifest.dist?.integrity ?? null,
      tarball: latestManifest.dist?.tarball ?? null,
      attestations: latestManifest.dist?.attestations ?? null,
      publishedAt: body.time?.[latest] ?? null,
    } : null;
    const published = body.versions?.[p.version];
    if (!published) return { ...p, latest, latestEvidence, status: 'source_version_not_published', findings };
    const dist = published.dist ?? {};
    if (latest !== p.version) findings.push('latest_tag_differs');
    if (repo(published.repository) !== expectedRepo) findings.push('published_repository_mismatch');
    if (!dist.integrity) findings.push('integrity_missing');
    if (!dist.attestations?.url) findings.push('attestation_metadata_missing');
    return { ...p, latest, latestEvidence, status: 'version_present', published: {
      repository: repo(published.repository), gitHead: published.gitHead ?? null,
      integrity: dist.integrity ?? null, tarball: dist.tarball ?? null,
      attestations: dist.attestations ?? null, publishedAt: body.time?.[p.version] ?? null,
    }, findings };
  } catch (error) {
    return { ...p, status: 'registry_unavailable', error: String(error.message), findings };
  }
}
const packages = await Promise.all(local.map(inspect));
const report = { schema: 'clawd-npm-release-inventory/v1', commit, dirty, registry, packages, duplicates,
  limitations: ['Registry metadata is not independently verified provenance.',
    'No tarball has been rebuilt, downloaded or signature-verified by this script.',
    'Inventory is an explicit candidate list; vendored projects and other manifests require ownership review.',
    'Formal proof coverage and runtime correspondence require separate receipts.'] };
console.log(JSON.stringify(report, null, 2));
if (requireRegistry && packages.some(p => p.status === 'registry_unavailable')) process.exitCode = 1;
if (strict && (dirty || duplicates.some(d => !d.aligned) ||
    packages.some(p => !p.private && (p.status !== 'version_present' || p.findings.length)))) process.exitCode = 1;
