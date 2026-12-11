import { test } from "node:test";
import assert from "node:assert/strict";
import { createVaultApp, defaultServerConfig } from "../server.js";
import type { Vault } from "../vault.js";
const token = "test-only-token-not-for-production-0000";
const vault = { listWallets: () => [] } as unknown as Vault;
test("secure defaults and startup validation", () => {
  assert.equal(defaultServerConfig().cors, false);
  assert.throws(() => createVaultApp(vault, { apiToken: "" }), /VAULT_API_TOKEN/);
  assert.throws(() => createVaultApp(vault, { apiToken: token, host: "0.0.0.0", allowRemote: false }), /Remote vault/);
  assert.throws(() => createVaultApp(vault, { apiToken: token, cors: true, allowedOrigins: ["*"] }));
});
test("authenticated local API and cross-origin denial", async () => {
  const app = createVaultApp(vault, { apiToken: token, host: "127.0.0.1", cors: false });
  const server = app.listen(0, "127.0.0.1");
  try {
    await new Promise<void>((resolve, reject) => { server.once("listening", resolve); server.once("error", reject); });
    const address = server.address();
    assert.ok(address && typeof address !== "string");
    const url = "http://127.0.0.1:" + address.port + "/api/wallets";
    assert.equal((await fetch(url)).status, 401);
    assert.equal((await fetch(url, { headers: { Authorization: "Bearer incorrect" } })).status, 403);
    const response = await fetch(url, { headers: { Authorization: "Bearer " + token } });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get("cache-control"), "no-store");
    assert.deepEqual(await response.json(), { wallets: [] });
    const cross = await fetch(url, { headers: { Authorization: "Bearer " + token, Origin: "https://untrusted.invalid" } });
    assert.equal(cross.status, 403);
    assert.equal(cross.headers.get("access-control-allow-origin"), null);
  } finally {
    server.closeAllConnections();
    await new Promise<void>((resolve, reject) => server.close(err => err ? reject(err) : resolve()));
  }
});
