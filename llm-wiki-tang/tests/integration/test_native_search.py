from uuid import uuid4

import pytest


@pytest.mark.asyncio
async def test_native_search_and_rls(pool):
    a, b, ka, kb, da, db = [uuid4() for _ in range(6)]
    async with pool.acquire() as conn:
        async with conn.transaction():
            for user, k, d in [(a, ka, da), (b, kb, db)]:
                await conn.execute("INSERT INTO users(id,email) VALUES($1,$2)", user, f"{user}@example.invalid")
                await conn.execute("INSERT INTO knowledge_bases(id,user_id,name,slug) VALUES($1,$2,'test','test')", k, user)
                await conn.execute("INSERT INTO documents(id,knowledge_base_id,user_id,filename,file_type) VALUES($1,$2,$3,'notes.md','md')", d,k,user)
                await conn.execute("INSERT INTO document_chunks(document_id,user_id,knowledge_base_id,chunk_index,content,token_count) VALUES($1,$2,$3,0,'solana evidence',2)",d,user,k)
            await conn.execute("SET LOCAL ROLE authenticated")
            await conn.execute("SELECT set_config('request.jwt.claims', $1, true)", '{"sub":"' + str(a) + '"}')
            rows = await conn.fetch("SELECT document_id FROM document_chunks WHERE to_tsvector('simple',content) @@ plainto_tsquery('simple',$1)", "solana evidence")
            assert da in [r["document_id"] for r in rows]
            assert db not in [r["document_id"] for r in rows]
