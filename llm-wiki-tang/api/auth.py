import logging
import time
import asyncio
from uuid import UUID

import httpx
import jwt
from jwt import PyJWK, PyJWKClient
from fastapi import HTTPException, Request

from config import settings

logger = logging.getLogger(__name__)

_jwks_cache: dict[str, PyJWK] = {}
_jwks_last_fetch: float = 0
_JWKS_MIN_REFRESH = 10


async def _fetch_jwks() -> None:
    global _jwks_last_fetch
    url = f"{settings.SUPABASE_URL}/auth/v1/.well-known/jwks.json"
    async with httpx.AsyncClient() as client:
        resp = await client.get(url, timeout=10)
        resp.raise_for_status()
    data = resp.json()
    _jwks_cache.clear()
    for key_data in data.get("keys", []):
        kid = key_data.get("kid")
        if kid:
            _jwks_cache[kid] = PyJWK(key_data)
    _jwks_last_fetch = time.monotonic()
    logger.info("Fetched %d JWKS keys from Supabase", len(_jwks_cache))


async def get_current_user(request: Request) -> str:
    auth_header = request.headers.get("Authorization")
    if not auth_header or not auth_header.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing authorization header")

    token = auth_header.removeprefix("Bearer ").strip()

    if settings.AUTH_PROVIDER == 'neon':
        return await _neon_user(request, token)

    try:
        header = jwt.get_unverified_header(token)
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

    kid = header.get("kid")
    if not kid:
        raise HTTPException(status_code=401, detail="Token missing kid header")

    if kid not in _jwks_cache:
        if time.monotonic() - _jwks_last_fetch >= _JWKS_MIN_REFRESH:
            await _fetch_jwks()
        if kid not in _jwks_cache:
            raise HTTPException(status_code=401, detail="Unknown signing key")

    jwk = _jwks_cache[kid]
    try:
        payload = jwt.decode(
            token,
            jwk.key,
            algorithms=["ES256"],
            audience="authenticated",
        )
    except jwt.InvalidTokenError as e:
        logger.debug("JWT verification failed: %s", e)
        raise HTTPException(status_code=401, detail="Invalid token")

    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(status_code=401, detail="Token missing sub claim")

    return user_id


_neon_jwks: PyJWKClient | None = None


def _neon_claims(token: str) -> dict:
    global _neon_jwks
    if not all((settings.NEON_AUTH_JWKS_URL, settings.NEON_AUTH_ISSUER,
                settings.NEON_AUTH_AUDIENCE, settings.NEON_AUTH_BASE_URL)):
        raise jwt.InvalidTokenError("Neon authentication not configured")
    if _neon_jwks is None:
        _neon_jwks = PyJWKClient(settings.NEON_AUTH_JWKS_URL, timeout=10)
    key = _neon_jwks.get_signing_key_from_jwt(token)
    return jwt.decode(
        token, key.key, algorithms=["EdDSA"],
        issuer=settings.NEON_AUTH_ISSUER, audience=settings.NEON_AUTH_AUDIENCE,
        options={"require": ["iss", "aud", "exp", "sub"], "strict_aud": True},
    )


async def _neon_user(request: Request, token: str) -> str:
    try:
        claims = await asyncio.to_thread(_neon_claims, token)
        subject = UUID(claims["sub"])
    except (jwt.PyJWTError, ValueError, TypeError, KeyError):
        raise HTTPException(status_code=401, detail="Invalid token")
    pool = request.app.state.pool
    async with pool.acquire() as conn:
        async with conn.transaction():
            # Serialize only identity provisioning. Never link accounts by email.
            await conn.execute("SELECT pg_advisory_xact_lock(hashtext($1))", str(subject))
            profile = await conn.fetchrow(
                'SELECT id, email, name FROM neon_auth."user" '
                'WHERE id = $1 AND "emailVerified" IS TRUE AND banned IS NOT TRUE',
                subject,
            )
            if not profile:
                raise HTTPException(status_code=403, detail="Verified account required")
            mapped = await conn.fetchval(
                "SELECT user_id FROM vault_identities WHERE issuer=$1 AND subject=$2",
                settings.NEON_AUTH_BASE_URL, str(subject),
            )
            if mapped:
                return str(mapped)
            new_id = await conn.fetchval(
                "INSERT INTO users(id,email,display_name) VALUES(gen_random_uuid(),$1,$2) "
                "ON CONFLICT(email) DO NOTHING RETURNING id",
                profile["email"], profile["name"],
            )
            if new_id is None:
                raise HTTPException(status_code=409, detail="Account requires manual reconciliation")
            await conn.execute(
                "INSERT INTO vault_identities(issuer,subject,user_id) VALUES($1,$2,$3)",
                settings.NEON_AUTH_BASE_URL, str(subject), new_id,
            )
            return str(new_id)
