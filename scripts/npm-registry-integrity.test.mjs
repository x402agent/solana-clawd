import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { checkArchive } from './npm-registry-integrity.mjs';

const bytes = Buffer.from('synthetic archive bytes');
const evidence = { tarball: 'https://registry.npmjs.org/example/-/example-1.0.0.tgz',
  integrity: 'sha512-' + createHash('sha512').update(bytes).digest('base64') };
const fixture = async () => new Response(bytes);
test('matching archive returns byte count and SHA-256', async () => {
  const result = await checkArchive(evidence, fixture);
  assert.equal(result.status, 'registry_bytes_match');
  assert.equal(result.bytes, bytes.length);
  assert.equal(result.sha256, createHash('sha256').update(bytes).digest('hex'));
});
test('modified bytes fail closed', async () => {
  await assert.rejects(checkArchive(evidence, async () => new Response('changed')), /SRI mismatch/);
});
test('non-registry URL and missing integrity fail without fetching', async () => {
  const noFetch = async () => assert.fail('unexpected network call');
  await assert.rejects(checkArchive({ ...evidence, tarball: 'https://example.org/a.tgz' }, noFetch), /Unexpected registry/);
  await assert.rejects(checkArchive({ ...evidence, integrity: null }, noFetch), /SHA-512/);
});
test('oversize response fails closed', async () => {
  await assert.rejects(checkArchive(evidence, async () => new Response(bytes, { headers: { 'content-length': '134217729' } })), /size limit/);
});
