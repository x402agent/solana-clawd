import asyncio
import logging
from uuid import UUID

import jwt as pyjwt
from jwt import PyJWKClient
from mcp.server.auth.provider import AccessToken, TokenVerifier

from config import settings
from db import get_pool

logger = logging.getLogger(__name__)

_jwks_client: PyJWKClient | None = None


def _get_jwks_client() -> PyJWKClient:
    global _jwks_client
    if _jwks_client is None:
        jwks_url = (settings.NEON_AUTH_JWKS_URL if settings.AUTH_PROVIDER == "neon"
                    else f"{settings.SUPABASE_URL}/auth/v1/.well-known/jwks.json")
        _jwks_client = PyJWKClient(jwks_url)
    return _jwks_client


class SupabaseTokenVerifier(TokenVerifier):

    async def verify_token(self, token: str) -> AccessToken | None:
        if settings.AUTH_PROVIDER == 'neon':
            return await self._verify_neon(token)
        try:
            signing_key = await asyncio.to_thread(
                _get_jwks_client().get_signing_key_from_jwt, token
            )
            payload = pyjwt.decode(
                token,
                signing_key.key,
                algorithms=["RS256", "ES256"],
                audience="authenticated",
            )
        except Exception as e:
            logger.debug("JWT verification failed: %s", e)
            return None

        sub = payload.get("sub", "")
        if not sub:
            logger.warning("JWT has no sub claim")
            return None

        scopes = []
        scope_str = payload.get("scope", "")
        if isinstance(scope_str, str) and scope_str:
            scopes = scope_str.split()

        logger.info("MCP auth: %s", sub)
        return AccessToken(
            token=token,
            client_id=sub,
            scopes=scopes,
            extra={"claims": payload},
        )


    async def _verify_neon(self, token: str) -> AccessToken | None:
        if not all((settings.NEON_AUTH_BASE_URL, settings.NEON_AUTH_JWKS_URL,
                    settings.NEON_AUTH_ISSUER, settings.NEON_MCP_REQUIRED_SCOPE,
                    settings.MCP_URL)):
            return None
        try:
            signing_key = await asyncio.to_thread(
                _get_jwks_client().get_signing_key_from_jwt, token
            )
            claims = pyjwt.decode(
                token, signing_key.key, algorithms=["EdDSA"],
                issuer=settings.NEON_AUTH_ISSUER, audience=settings.MCP_URL,
                options={"require": ["iss", "aud", "exp", "sub", "scope"], "strict_aud": True},
            )
            if pyjwt.get_unverified_header(token).get("typ") != "at+jwt":
                return None
            if not isinstance(claims["scope"], str):
                return None
            scopes = claims["scope"].split()
            if settings.NEON_MCP_REQUIRED_SCOPE not in scopes:
                return None
            subject = UUID(claims["sub"])
            pool = await get_pool()
            user_id = await pool.fetchval(
                'SELECT v.user_id FROM vault_identities v JOIN neon_auth."user" u ON u.id=$3 '
                'WHERE v.issuer=$1 AND v.subject=$2 AND u."emailVerified" IS TRUE '
                'AND u.banned IS NOT TRUE',
                settings.NEON_AUTH_BASE_URL, str(subject), subject,
            )
            if not user_id:
                return None
            return AccessToken(token=token, client_id=str(user_id), scopes=scopes,
                               expires_at=int(claims["exp"]))
        except Exception:
            logger.debug("Neon MCP authorization rejected")
            return None
