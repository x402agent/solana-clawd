from datetime import datetime, timedelta, timezone
from types import SimpleNamespace
from unittest.mock import Mock

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey

import auth
from config import settings


def test_neon_claims_strict(monkeypatch):
    key = Ed25519PrivateKey.generate()
    monkeypatch.setattr(settings, "NEON_AUTH_BASE_URL", "https://auth.example.invalid/path")
    monkeypatch.setattr(settings, "NEON_AUTH_JWKS_URL", "https://auth.example.invalid/jwks")
    monkeypatch.setattr(settings, "NEON_AUTH_ISSUER", "https://auth.example.invalid")
    monkeypatch.setattr(settings, "NEON_AUTH_AUDIENCE", "vault-browser")
    client = Mock()
    client.get_signing_key_from_jwt.return_value = SimpleNamespace(key=key.public_key())
    monkeypatch.setattr(auth, "_neon_jwks", client)
    claims = {"iss": settings.NEON_AUTH_ISSUER, "aud": settings.NEON_AUTH_AUDIENCE,
              "exp": datetime.now(timezone.utc) + timedelta(minutes=5),
              "sub": "11111111-1111-4111-8111-111111111111"}
    def token(**overrides):
        return jwt.encode({**claims, **overrides}, key, algorithm="EdDSA")
    assert auth._neon_claims(token())["sub"] == claims["sub"]
    for overrides in ({"aud": "other"}, {"iss": "https://other.invalid"},
                      {"exp": datetime.now(timezone.utc) - timedelta(seconds=1)},
                      {"aud": ["vault-browser", "other"]}):
        with pytest.raises(jwt.PyJWTError):
            auth._neon_claims(token(**overrides))
