-- PostgreSQL 16. Run as the migration owner in a dedicated Vault database.
-- This is a non-login group; create individual service logins separately.
CREATE ROLE vault_runtime NOLOGIN NOINHERIT NOCREATEDB NOCREATEROLE NOBYPASSRLS;
GRANT authenticated TO vault_runtime WITH INHERIT FALSE, SET TRUE;
GRANT USAGE ON SCHEMA public, auth, neon_auth TO vault_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.users, public.api_keys,
    public.knowledge_bases, public.documents, public.document_pages,
    public.document_chunks, public.vault_identities TO vault_runtime;
GRANT SELECT (id, email, name, "emailVerified", banned) ON neon_auth."user" TO vault_runtime;

-- Trusted backend operations explicitly authorize user_id before writes.
-- Scoped SELECT paths switch to authenticated, losing these service policies.
CREATE POLICY vault_service_users ON public.users TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_api_keys ON public.api_keys TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_kbs ON public.knowledge_bases TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_documents ON public.documents TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_pages ON public.document_pages TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_chunks ON public.document_chunks TO vault_runtime USING (true) WITH CHECK (true);
CREATE POLICY vault_service_identities ON public.vault_identities TO vault_runtime USING (true) WITH CHECK (true);
