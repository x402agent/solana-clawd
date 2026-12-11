import { createHash, createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';
import { open, link, unlink, lstat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

function hex(value, length) {
  if (typeof value !== 'string' || !/^(?:[a-fA-F0-9]{2})+$/.test(value) || (length !== undefined && value.length !== length * 2)) throw new Error('Invalid encrypted record');
  return Buffer.from(value, 'hex');
}
function decrypt(data, nonce, key) {
  const bytes = hex(data);
  if (bytes.length < 16) throw new Error('Invalid encrypted record');
  const cipher = createDecipheriv('aes-256-gcm', key, hex(nonce, 12));
  cipher.setAuthTag(bytes.subarray(-16));
  return Buffer.concat([cipher.update(bytes.subarray(0, -16)), cipher.final()]);
}
function encrypt(data, key) {
  const nonce = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, nonce);
  const encrypted = Buffer.concat([cipher.update(data), cipher.final(), cipher.getAuthTag()]);
  return { data: encrypted.toString('hex'), nonce: nonce.toString('hex') };
}
function object(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function records(bytes) {
  const data = JSON.parse(bytes.toString('utf8'));
  if (!object(data)) throw new Error('Invalid wallet collection');
  return data;
}

// Offline compatibility reader only. Never use the legacy KDF for new encryption.
export async function migrateV1(source, destination, oldPassphrase, newPassphrase) {
  if (typeof oldPassphrase !== 'string' || !oldPassphrase || typeof newPassphrase !== 'string' || newPassphrase.length < 16 || oldPassphrase === newPassphrase) throw new Error('Distinct old and strong new passphrases required');
  source = resolve(source); destination = resolve(destination);
  if (source === destination) throw new Error('Destination must be separate');
  const info = await lstat(source);
  if (!info.isFile() || info.isSymbolicLink()) throw new Error('Source must be a regular file');
  const parent = await lstat(dirname(destination));
  if (!parent.isDirectory() || parent.isSymbolicLink() || (parent.mode & 0o077) !== 0) throw new Error('Destination directory must be private (0700)');
  const file = await open(source, 'r');
  let raw;
  try { raw = await file.readFile('utf8'); } finally { await file.close(); }
  const legacy = JSON.parse(raw);
  if (!object(legacy) || legacy.version !== 1) throw new Error('Expected V1 envelope');
  const oldKey = createHash('sha256').update(oldPassphrase).digest();
  const salt = randomBytes(32);
  let newKey, plaintext, verifiedPlaintext;
  const temporary = destination + '.' + randomBytes(12).toString('hex') + '.tmp';
  let created = false;
  try {
    newKey = scryptSync(newPassphrase, salt, 32, { N: 131072, r: 8, p: 1, maxmem: 256 * 1024 * 1024 });
    plaintext = decrypt(legacy.data, legacy.nonce, oldKey);
    const wallets = records(plaintext);
    const updated = Object.create(null);
    for (const [id, entry] of Object.entries(wallets)) {
      if (!object(entry) || entry.id !== id || typeof entry.paused !== 'boolean' || !['solana', 'evm'].includes(entry.chainType) || typeof entry.label !== 'string' || typeof entry.address !== 'string' || !Number.isSafeInteger(entry.chainId) || typeof entry.createdAt !== 'string') throw new Error('Invalid wallet metadata');
      const key = decrypt(entry.encryptedKey, entry.nonce, oldKey);
      let check;
      try {
        if (!key.length) throw new Error('Empty wallet key');
        const encrypted = encrypt(key, newKey);
        check = decrypt(encrypted.data, encrypted.nonce, newKey);
        if (!check.equals(key)) throw new Error('Wallet verification failed');
        updated[id] = { ...entry, encryptedKey: encrypted.data, nonce: encrypted.nonce };
      } finally { key.fill(0); check?.fill(0); }
    }
    const next = Buffer.from(JSON.stringify(updated));
    let envelope;
    try {
      envelope = { ...encrypt(next, newKey), version: 2, salt: salt.toString('hex') };
      verifiedPlaintext = decrypt(envelope.data, envelope.nonce, newKey);
      if (!verifiedPlaintext.equals(next)) throw new Error('Envelope verification failed');
    } finally { next.fill(0); }
    const out = await open(temporary, 'wx', 0o600);
    created = true;
    try { await out.writeFile(JSON.stringify(envelope, null, 2)); await out.sync(); } finally { await out.close(); }
    // Atomic publication without replacing any existing destination.
    await link(temporary, destination);
    return { version: 2, wallets: Object.keys(updated).length };
  } finally {
    oldKey.fill(0); newKey?.fill(0); plaintext?.fill(0); verifiedPlaintext?.fill(0);
    if (created) await unlink(temporary);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  try {
    if (process.argv.length !== 4 || process.stdin.isTTY) throw new Error('Provide source/destination and credentials via a private stdin pipe');
    const credentials = JSON.parse(readFileSync(0, 'utf8'));
    const result = await migrateV1(process.argv[2], process.argv[3], credentials.oldPassphrase, credentials.newPassphrase);
    console.log(JSON.stringify(result));
  } catch { console.error('Migration failed; original source was not modified. Inspect configuration and destination locally.'); process.exitCode = 1; }
}
