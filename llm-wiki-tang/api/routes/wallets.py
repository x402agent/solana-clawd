"""Opt-in wallet ownership proof endpoints; Neon remains the login authority."""
from datetime import datetime, timedelta, timezone
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field

from config import settings
from deps import get_scoped_db
from scoped_db import ScopedDB
from wallet_proof import challenge_message, verify_signature

router = APIRouter(prefix="/v1/wallets", tags=["wallets"])


def require_enabled():
    if not settings.WALLET_PROOF_ENABLED or settings.AUTH_PROVIDER != "neon":
        raise HTTPException(404, "Wallet ownership proofs are not enabled")


class ChallengeRequest(BaseModel):
    address: str = Field(min_length=32, max_length=44)


class ProofRequest(BaseModel):
    challenge_id: UUID
    signature: str = Field(min_length=88, max_length=88)


@router.post("/challenge", dependencies=[Depends(require_enabled)])
async def create_challenge(body: ChallengeRequest, db: Annotated[ScopedDB, Depends(get_scoped_db)]):
    challenge_id = uuid4()
    expiry = datetime.now(timezone.utc) + timedelta(minutes=5)
    try:
        message = challenge_message(origin=settings.APP_URL, user_id=UUID(db.user_id),
                                    address=body.address, challenge_id=challenge_id, expires_at=expiry)
    except ValueError:
        raise HTTPException(400, "Invalid wallet address or origin configuration")
    # One outstanding challenge per authenticated account; reissuing replaces the previous nonce.
    await db.execute(
        "INSERT INTO wallet_challenges(user_id, challenge_id, address, message, expires_at) "
        "VALUES(auth.uid(),$1,$2,$3,$4) ON CONFLICT(user_id) DO UPDATE "
        "SET challenge_id=EXCLUDED.challenge_id,address=EXCLUDED.address,message=EXCLUDED.message,"
        "expires_at=EXCLUDED.expires_at,consumed_at=NULL",
        challenge_id, body.address, message, expiry,
    )
    return {"challenge_id": challenge_id, "message": message, "expires_at": expiry}


@router.post("/verify", dependencies=[Depends(require_enabled)])
async def verify_wallet(body: ProofRequest, db: Annotated[ScopedDB, Depends(get_scoped_db)]):
    challenge = await db.fetchrow(
        "SELECT address,message FROM wallet_challenges WHERE user_id=auth.uid() "
        "AND challenge_id=$1 AND consumed_at IS NULL AND expires_at>clock_timestamp() FOR UPDATE",
        body.challenge_id,
    )
    if not challenge or not verify_signature(challenge["address"], challenge["message"], body.signature):
        raise HTTPException(400, "Invalid or expired ownership proof")
    consumed = await db.fetchval(
        "UPDATE wallet_challenges SET consumed_at=clock_timestamp() WHERE user_id=auth.uid() "
        "AND challenge_id=$1 AND consumed_at IS NULL AND expires_at>clock_timestamp() RETURNING challenge_id",
        body.challenge_id,
    )
    if consumed is None:
        raise HTTPException(400, "Invalid or expired ownership proof")
    return await db.fetchrow(
        "INSERT INTO verified_wallets(user_id,address) VALUES(auth.uid(),$1) "
        "ON CONFLICT(user_id,address) DO UPDATE SET verified_at=clock_timestamp() "
        "RETURNING address,verified_at",
        challenge["address"],
    )


@router.get("", dependencies=[Depends(require_enabled)])
async def list_wallets(db: Annotated[ScopedDB, Depends(get_scoped_db)]):
    return await db.fetch("SELECT address,verified_at FROM verified_wallets WHERE user_id=auth.uid() ORDER BY address")


@router.delete("/{address}", status_code=204, dependencies=[Depends(require_enabled)])
async def unlink_wallet(address: str, db: Annotated[ScopedDB, Depends(get_scoped_db)]):
    # Serialize against verification and invalidate the outstanding challenge for this address.
    await db.execute("UPDATE wallet_challenges SET consumed_at=clock_timestamp() "
                     "WHERE user_id=auth.uid() AND address=$1 AND consumed_at IS NULL", address)
    await db.execute("DELETE FROM verified_wallets WHERE user_id=auth.uid() AND address=$1", address)
