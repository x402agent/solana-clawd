import base64
from datetime import datetime, timedelta, timezone
from uuid import uuid4

import pytest
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PrivateKey
from cryptography.hazmat.primitives.serialization import Encoding, PublicFormat

from wallet_proof import challenge_message, public_key_bytes, verify_signature


def encode58(raw):
    alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"
    n = int.from_bytes(raw, "big")
    result = ""
    while n:
        n, remainder = divmod(n, 58)
        result = alphabet[remainder] + result
    return "1" * (len(raw) - len(raw.lstrip(b"\0"))) + result


def test_wallet_proof_binds_exact_message():
    key = Ed25519PrivateKey.generate()
    raw = key.public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
    address = encode58(raw)
    assert public_key_bytes(address) == raw
    params = dict(origin="https://vault.lean.trading", user_id=uuid4(), address=address,
                  challenge_id=uuid4(), expires_at=datetime.now(timezone.utc) + timedelta(minutes=5))
    message = challenge_message(**params)
    sig = base64.b64encode(key.sign(message.encode("utf-8"))).decode()
    assert verify_signature(address, message, sig)
    assert not verify_signature(address, message + "!", sig)
    assert not verify_signature(address, challenge_message(**params), sig)
    assert not verify_signature(address, message, "invalid")
    other = Ed25519PrivateKey.generate().public_key().public_bytes(Encoding.Raw, PublicFormat.Raw)
    assert not verify_signature(encode58(other), message, sig)
    with pytest.raises(ValueError):
        challenge_message(**{**params, "origin": "https://other.invalid"})


@pytest.mark.parametrize("address", ["", "0" * 32, "1" * 33, "z" * 44])
def test_invalid_public_keys(address):
    with pytest.raises(ValueError):
        public_key_bytes(address)
