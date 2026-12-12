"""Domain-separated, off-chain Solana ownership proofs (not transactions)."""
import base64
import binascii
import secrets
from datetime import datetime, timezone
from uuid import UUID

from cryptography.exceptions import InvalidSignature
from cryptography.hazmat.primitives.asymmetric.ed25519 import Ed25519PublicKey

_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz"


def public_key_bytes(address: str) -> bytes:
    if not 32 <= len(address) <= 44:
        raise ValueError("Invalid Solana address length")
    number = 0
    for char in address:
        if char not in _ALPHABET:
            raise ValueError("Invalid Solana address")
        number = number * 58 + _ALPHABET.index(char)
    leading = len(address) - len(address.lstrip("1"))
    result = b"\x00" * leading + number.to_bytes((number.bit_length() + 7) // 8, "big")
    if len(result) != 32:
        raise ValueError("Invalid Solana public key length")
    return result


def challenge_message(*, origin: str, user_id: UUID, address: str,
                      challenge_id: UUID, expires_at: datetime) -> str:
    public_key_bytes(address)
    if origin != "https://vault.lean.trading":
        raise ValueError("Unexpected wallet proof origin")
    return "\n".join([
        "CLAWD VAULT — Solana wallet ownership proof v1",
        f"Origin: {origin}",
        f"Vault account: {user_id}",
        f"Wallet: {address}",
        f"Challenge: {challenge_id}",
        f"Nonce: {secrets.token_hex(32)}",
        f"Expires: {expires_at.astimezone(timezone.utc).isoformat()}",
        "This proves wallet ownership only. It is not a transaction, login, payment or delegation.",
    ])


def verify_signature(address: str, message: str, signature_b64: str) -> bool:
    try:
        key = public_key_bytes(address)
        signature = base64.b64decode(signature_b64, validate=True)
        if len(signature) != 64:
            return False
        Ed25519PublicKey.from_public_bytes(key).verify(signature, message.encode("utf-8"))
        return True
    except (ValueError, binascii.Error, InvalidSignature):
        return False
