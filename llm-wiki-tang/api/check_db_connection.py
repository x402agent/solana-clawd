"""Read-only runtime connectivity check; run inside the intended Railway service."""
import asyncio
import os

import asyncpg


async def main():
    expected = os.environ["VAULT_EXPECTED_DB_ROLE"]
    if expected not in {"vault_api", "vault_mcp"}:
        raise RuntimeError("Unexpected service role")
    pool = await asyncpg.create_pool(os.environ["DATABASE_URL"], min_size=1, max_size=1, command_timeout=15)
    try:
        async with pool.acquire() as conn:
            pid = await conn.fetchval("SELECT pg_backend_pid()")
            role = await conn.fetchrow("SELECT current_user AS name, rolsuper, rolbypassrls, rolcreaterole, rolcreatedb FROM pg_roles WHERE rolname=current_user")
            if role["name"] != expected or any(role[k] for k in ("rolsuper","rolbypassrls","rolcreaterole","rolcreatedb")):
                raise RuntimeError("Unexpected runtime privileges")
            async with conn.transaction():
                await conn.execute("SET LOCAL ROLE authenticated")
                await conn.execute("SELECT set_config('request.jwt.claims', '{}', true)")
                if await conn.fetchval("SELECT count(*) FROM public.documents") != 0:
                    raise RuntimeError("Anonymous document access")
        async with pool.acquire() as conn:
            if await conn.fetchval("SELECT pg_backend_pid()") != pid:
                raise RuntimeError("Connection was not reused")
            if not await conn.fetchval("SELECT current_user = session_user AND nullif(current_setting('request.jwt.claims', true), '') IS NULL"):
                raise RuntimeError("Connection retained tenant state")
        print("PASS: restricted database login, anonymous read isolation, pooled connection reuse")
    finally:
        await pool.close()


if __name__ == "__main__":
    asyncio.run(main())
