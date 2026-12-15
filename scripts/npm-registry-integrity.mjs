// Verify public npm archive bytes against registry SRI. Never extract or execute packages.
import { createHash, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const LIMIT = 128 * 1024 * 1024;
export async function checkArchive(evidence, fetcher = fetch) {
  const sri = evidence?.integrity;
  if (typeof sri !== 'string' || !/^sha512-[A-Za-z0-9+/]{86}==$/.test(sri))
    throw new Error('Expected single SHA-512 SRI');
  const expected = Buffer.from(sri.slice(7), 'base64');
  if (expected.length !== 64) throw new Error('Invalid SHA-512 length');
  const url = new URL(evidence.tarball);
  if (url.origin !== 'https://registry.npmjs.org' || url.username || url.password ||
      url.search || url.hash || !url.pathname.endsWith('.tgz'))
    throw new Error('Unexpected registry tarball URL');
  const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(60000) });
  if (!response.ok || !response.body) throw new Error('Archive HTTP ' + response.status);
  if (Number(response.headers.get('content-length')) > LIMIT)
    throw new Error('Archive exceeds size limit');
  const sha512 = createHash('sha512');
  const sha256 = createHash('sha256');
  let bytes = 0;
  for await (const chunk of response.body) {
    bytes += chunk.length;
    if (bytes > LIMIT) throw new Error('Archive exceeds size limit');
    sha512.update(chunk);
    sha256.update(chunk);
  }
  const digest = sha512.digest();
  if (!timingSafeEqual(digest, expected)) throw new Error('Registry SRI mismatch');
  return { status: 'registry_bytes_match', bytes, sha256: sha256.digest('hex'),
    integrity: 'sha512-' + digest.toString('base64') };
}

async function main() {
  const report = JSON.parse(readFileSync(process.argv[2], 'utf8'));
  if (report.schema !== 'clawd-npm-release-inventory/v1') throw new Error('Unexpected inventory schema');
  const packages = [];
  for (const p of report.packages) {
    const targets = new Map();
    if (p.published) targets.set(p.version, p.published);
    if (p.latestEvidence) targets.set(p.latestEvidence.version, p.latestEvidence);
    if (!targets.size && p.status !== 'private' && p.status !== 'registry_not_found') {
      packages.push({ name: p.name, version: p.version, status: 'metadata_missing' });
    }
    for (const [version, evidence] of targets) {
      const identity = { name: p.name, version, declaredGitHead: evidence.gitHead ?? null };
      try { packages.push({ ...identity, ...await checkArchive(evidence) }); }
      catch (error) { packages.push({ ...identity, status: 'failed', error: String(error.message) }); }
    }
  }
  console.log(JSON.stringify({ schema: 'clawd-registry-archive-integrity/v1', inventoryCommit: report.commit,
    packages, limitations: ['Only registry-reported SRI was checked; no independent source rebuild.',
      'Registry gitHead is a claim, not verified provenance.', 'No package was installed or executed.'] }, null, 2));
  if (!packages.length || packages.some(p => p.status !== 'registry_bytes_match')) process.exitCode = 1;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
