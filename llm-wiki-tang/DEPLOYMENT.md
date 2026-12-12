# Clawd Vault — release checklist

## Staging layout
Use a Supabase project with Auth enabled and PGroonga available. Apply the migration once using the SQL editor or a direct database connection. Plain PostgreSQL is only suitable for the supplied test schema, not the production migration (which requires auth.users, auth.uid() and PGroonga).

Deploy three separate services from the same reviewed commit. In Railway set each root directory explicitly:
- API: /llm-wiki-tang/api, health /health
- MCP: /llm-wiki-tang/mcp, health /health
- Web: /llm-wiki-tang/web, health /

Configure API and MCP using the shared variable template, setting only the variables each service needs. Use the same Supabase project and database; use the exact external web origin for APP_URL, public API origin for API_URL and exact external MCP resource URL including /mcp for MCP_URL. Configure the four NEXT_PUBLIC endpoint and Supabase values before the web build; set the optional Phantom app ID only when configured. Do not put database credentials, storage credentials or privileged API keys in NEXT_PUBLIC variables. Set web HOSTNAME=0.0.0.0 if required by the container environment.

Configure private object storage and the necessary read/write permissions for document processing. Enable external OCR and converter only after configuring credentials and service isolation. Configure Supabase redirect URLs for the deployed web origin and test OAuth with a dedicated staging user. No production data is required.

## Acceptance gates
- [ ] Root Clawd Vault CI Python and web jobs pass on the reviewed commit.
- [ ] Migration applied to an isolated staging Supabase project.
- [ ] API and MCP health endpoints return success; web loads.
- [ ] Sign in as a staging user, create a wiki, upload a small non-sensitive PDF, verify processing and citation readback.
- [ ] Connect the authenticated MCP client; list, search, read, write and archive a test page.
- [ ] A second staging user cannot access the first user's documents; archive and restore behavior reviewed.
- [ ] Configure backups, quotas, logging redaction, rate limits and rollback before a public release.
- [ ] Review third-party provider data retention before uploading private research.

## Ecosystem direction (not shipped by this checklist)
Keep Vault a research and evidence layer, not a signing or trading service. Add a versioned source/claim/evidence schema and read-only adapters for AXIOM, HADES and LEAN Trading. Treat imported content as untrusted data; require explicit approval for publishing shared knowledge and never treat a wiki page as execution authority. On-chain commitments should contain only approved digests and public metadata, never private research or wallet credentials. A digest attests to bytes, not truth or formal correctness.

### Railway object storage
For the API and MCP services, reference the provisioned bucket variables rather than copying credentials. Map AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_REGION, S3_BUCKET and S3_ENDPOINT_URL to vault-documents ACCESS_KEY_ID, SECRET_ACCESS_KEY, REGION, BUCKET and ENDPOINT respectively. Set S3_ADDRESSING_STYLE to the actual bucket URL style (path or virtual). Keep the endpoint empty for AWS S3. Validate browser access to presigned URLs and permitted origins before exposing document uploads.
