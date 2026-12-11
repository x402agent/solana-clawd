import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash, createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { mkdtemp, writeFile, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { migrateV1 } from './migrate-v1.mjs';
const oldPass = 'synthetic legacy fixture';
const newPass = 'synthetic new fixture passphrase';
function seal(data, key) {
  const nonce = randomBytes(12), cipher = createCipheriv('aes-256-gcm', key, nonce);
  return { data: Buffer.concat([cipher.update(data), cipher.final(), cipher.getAuthTag()]).toString('hex'), nonce: nonce.toString('hex') };
}
function unseal(data, nonce, key) {
  const bytes = Buffer.from(data, 'hex'), cipher = createDecipheriv('aes-256-gcm', key, Buffer.from(nonce, 'hex'));
  cipher.setAuthTag(bytes.subarray(-16));
  return Buffer.concat([cipher.update(bytes.subarray(0, -16)), cipher.final()]);
}
async function fixture(fn) {
  const dir = await mkdtemp(join(tmpdir(), 'migration-test-'));
  try {
    const source = join(dir, 'v1.json'), dest = join(dir, 'v2.json');
    const key = createHash('sha256').update(oldPass).digest();
    const samples = { a: randomBytes(64), b: randomBytes(32) }, wallets = {};
    for (const [id, bytes] of Object.entries(samples)) {
      const enc = seal(bytes, key);
      wallets[id] = { id, label: id, chainType: id === 'a' ? 'solana' : 'evm', chainId: 0, address: 'synthetic-address', createdAt: '2026-01-01T00:00:00Z', paused: id === 'b', encryptedKey: enc.data, nonce: enc.nonce };
    }
    const original = JSON.stringify({ ...seal(Buffer.from(JSON.stringify(wallets)), key), version: 1 });
    await writeFile(source, original, { mode: 0o600 });
    await fn({ source, dest, original, samples, wallets });
  } finally { await rm(dir, { recursive: true, force: true }); }
}
test('reencrypts both active and paused synthetic wallets, preserves source and metadata', async () => fixture(async ({source,dest,original,samples,wallets}) => {
  assert.deepEqual(await migrateV1(source,dest,oldPass,newPass), { version: 2, wallets: 2 });
  assert.equal(await readFile(source,'utf8'), original);
  assert.equal((await stat(dest)).mode & 0o777, 0o600);
  const envelope = JSON.parse(await readFile(dest,'utf8'));
  assert.equal(envelope.version,2);
  const key = scryptSync(newPass,Buffer.from(envelope.salt,'hex'),32,{N:131072,r:8,p:1,maxmem:256*1024*1024});
  const next = JSON.parse(unseal(envelope.data,envelope.nonce,key));
  for (const id of Object.keys(samples)) {
    assert.deepEqual(unseal(next[id].encryptedKey,next[id].nonce,key),samples[id]);
    const {encryptedKey,nonce,...meta}=next[id]; const {encryptedKey:oldEncrypted,nonce:oldNonce,...oldMeta}=wallets[id];
    assert.deepEqual(meta,oldMeta); assert.notEqual(encryptedKey,oldEncrypted);
  }
}));
test('incorrect credential leaves source intact and produces no output', async () => fixture(async ({source,dest,original}) => {
  await assert.rejects(migrateV1(source,dest,'incorrect',newPass));
  assert.equal(await readFile(source,'utf8'),original);
  await assert.rejects(stat(dest),{code:'ENOENT'});
}));
test('existing destination is never overwritten', async () => fixture(async ({source,dest,original}) => {
  await writeFile(dest,'existing'); await assert.rejects(migrateV1(source,dest,oldPass,newPass),{code:'EEXIST'});
  assert.equal(await readFile(dest,'utf8'),'existing'); assert.equal(await readFile(source,'utf8'),original);
}));
test('same source/destination and same passphrase are rejected', async () => fixture(async ({source,dest,original}) => {
  await assert.rejects(migrateV1(source,source,oldPass,newPass));
  await assert.rejects(migrateV1(source,dest,oldPass,oldPass));
  assert.equal(await readFile(source,'utf8'),original);
}));
