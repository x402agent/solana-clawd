// Explicit candidate scope; not an npm publication allowlist.
export const candidates = Object.freeze({
  "clawd-sdk": "packages/clawd-sdk",
  "clawd-wallet": "packages/clawd-wallet",
  "clawd": "packages/clawd",
  "agentwallet": "packages/agentwallet",
  "leviathan": "sdk",
  "clawd-tui": "tui",
  "clawd-perps": "packages/clawd-perps",
  "clawd-perps-aggregator": "packages/clawd-perps-aggregator"
});
export function assertLockIdentity(manifest, lock) {
  const root = lock.packages?.[''];
  if (lock.lockfileVersion !== 3 || !root ||
      lock.name !== manifest.name || root.name !== manifest.name ||
      lock.version !== manifest.version || root.version !== manifest.version)
    throw new Error('Manifest and npm lock identity differ');
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies', 'optionalDependencies']) {
    const normalized = value => JSON.stringify(Object.entries(value ?? {}).sort(([a], [b]) => a.localeCompare(b)));
    if (normalized(manifest[field]) !== normalized(root[field]))
      throw new Error('Manifest and npm lock dependency declarations differ: ' + field);
  }
}
