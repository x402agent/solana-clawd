# Neon migration (staging)

This initial migration uses PostgreSQL 16, native GIN text search and transaction-local tenant identity. It intentionally does not create Supabase auth.users or install PGroonga. Apply only to a fresh Vault database, using the database owner. No application session may use the authenticated role directly; verified API and MCP code must set a transaction-local internal UUID. Provider subjects are mapped to internal UUIDs via vault_identities, not inferred from email. The table must remain server-only. Existing Supabase deployments need a separately reviewed migration.

Authentication, OAuth audience validation, runtime role design, live sign-in, MCP isolation and storage testing remain release gates. Do not deploy the application on this schema until those are complete. Search uses simple tokenization, not PGroonga ranking or multilingual parity. Relevance and performance need representative testing.
