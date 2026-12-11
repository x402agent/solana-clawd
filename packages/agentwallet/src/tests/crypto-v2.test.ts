import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { deriveKey } from "../crypto.js";
import { Vault } from "../vault.js";

test("scrypt is deterministic for a salt and separates vault salts", () => {
  const pass = "synthetic-passphrase-for-tests";
  const salt = randomBytes(32);
  const key = deriveKey(pass, salt);
  assert.equal(key.length, 32);
  assert.deepEqual(key, deriveKey(pass, salt));
  assert.notDeepEqual(key, deriveKey(pass, randomBytes(32)));
});

test("wrong passwords and legacy files fail closed without modification", async () => {
  const dir = await mkdtemp(join(tmpdir(), "vault-v2-test-"));
  const path = join(dir, "wallets.enc.json");
  try {
    const config = { storePath: dir, passphrase: "synthetic-passphrase-for-tests" };
    await Vault.create(config);
    const initial = await readFile(path, "utf8");
    await assert.rejects(Vault.create({ ...config, passphrase: "different-synthetic-passphrase" }));
    assert.equal(await readFile(path, "utf8"), initial);
    await Vault.create(config);
    const legacy = JSON.stringify({ version: 1, data: "", nonce: "" });
    await writeFile(path, legacy);
    await assert.rejects(Vault.create(config), /offline migration/);
    assert.equal(await readFile(path, "utf8"), legacy);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
