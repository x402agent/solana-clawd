# Runtime database permissions

002_runtime_role.sql creates a non-login group with application DML, no DDL or global RLS bypass, and limited read access to the managed Neon Auth user table. It deliberately retains the existing trusted backend write architecture, including cross-tenant service access; it is NOT a per-tenant write isolation proof. SQL injection prevention and explicit ownership checks on service queries remain mandatory. The browser never receives a database connection string.

Use dedicated API and MCP login roles, not the database owner. Grant membership in vault_runtime with INHERIT TRUE and SET TRUE, then verify SET LOCAL ROLE authenticated changes effective authorization, including pooled connection reset. Do not add authenticated to vault_runtime in the reverse direction. Do not give runtime membership in neon_superuser. Validate actual login privileges and managed auth grants before installing any credentials. No passwords in source. Review the API admin endpoints and all service-level write ownership checks before public rollout. Prefer a subsequent migration of service writes to tenant-scoped RLS and narrowly scoped provisioning functions.

Run this migration only once on the intended isolated database. No changes to existing production databases. 
