"""Check that a reused application pool connection never retains tenant scope."""
import json
import os
from uuid import uuid4

import asyncpg
import pytest


@pytest.mark.asyncio
async def test_scope_resets_on_reused_connection(pool):
    tenants = [uuid4(), uuid4()]
    for tenant in tenants:
        await pool.execute("INSERT INTO users(id,email) VALUES($1,$2)", tenant, f"{tenant}@example.invalid")
    single = await asyncpg.create_pool(os.environ["DATABASE_URL"], min_size=1, max_size=1)
    try:
        backend_pid = None
        for tenant in tenants:
            async with single.acquire() as conn:
                pid = await conn.fetchval("SELECT pg_backend_pid()")
                if backend_pid is not None:
                    assert pid == backend_pid
                backend_pid = pid
                assert await conn.fetchval("SELECT current_user = session_user")
                assert await conn.fetchval("SELECT nullif(current_setting('request.jwt.claims', true), '') IS NULL")
                async with conn.transaction():
                    await conn.execute("SET LOCAL ROLE authenticated")
                    await conn.execute("SELECT set_config('request.jwt.claims',$1,true)", json.dumps({"sub":str(tenant)}))
                    assert await conn.fetchval("SELECT count(*) FROM users WHERE id = ANY($1::uuid[])", tenants) == 1
                    assert await conn.fetchval("SELECT id FROM users WHERE id = ANY($1::uuid[])", tenants) == tenant
        async with single.acquire() as conn:
            with pytest.raises(RuntimeError):
                async with conn.transaction():
                    await conn.execute("SET LOCAL ROLE authenticated")
                    await conn.execute("SELECT set_config('request.jwt.claims',$1,true)", json.dumps({"sub":str(tenants[0])}))
                    raise RuntimeError("synthetic rollback")
        async with single.acquire() as conn:
            assert await conn.fetchval("SELECT current_user = session_user")
            assert await conn.fetchval("SELECT nullif(current_setting('request.jwt.claims', true), '') IS NULL")
            async with conn.transaction():
                await conn.execute("SET LOCAL ROLE authenticated")
                assert await conn.fetchval("SELECT count(*) FROM users") == 0
    finally:
        await single.close()
