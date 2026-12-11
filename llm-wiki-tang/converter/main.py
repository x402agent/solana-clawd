import os
import hmac
import re
import asyncio
import logging
import subprocess
import tempfile
from pathlib import Path
from urllib.parse import urlparse

import httpx
from fastapi import FastAPI, HTTPException, Header
from pydantic import BaseModel

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="Clawd Vault Converter")

ALLOWED_EXTENSIONS = {"pptx", "ppt", "docx", "doc"}
CONVERT_TIMEOUT = 120
CONVERTER_SECRET = os.environ.get("CONVERTER_SECRET", "")
S3_ORIGIN = os.environ.get("CONVERTER_S3_ORIGIN", "")


class ConvertRequest(BaseModel):
    source_url: str
    result_url: str
    source_ext: str


def _trusted_storage_url(url: str) -> httpx.URL:
    # The operator supplies a dedicated AWS S3 bucket endpoint, not a request parameter.
    try:
        origin = urlparse(S3_ORIGIN)
        if (
            origin.scheme != "https" or not origin.hostname
            or origin.netloc != origin.hostname
            or origin.path not in ("", "/") or origin.query or origin.fragment
            or not re.fullmatch(r"[a-z0-9][a-z0-9.-]*\.s3(?:[.-][a-z0-9-]+)?\.amazonaws\.com", origin.hostname)
        ):
            raise ValueError("Invalid storage configuration")
        trusted = httpx.URL(S3_ORIGIN)
    except (ValueError, httpx.InvalidURL):
        raise HTTPException(503, "Storage destination not configured") from None
    try:
        if any(ord(ch) < 33 or ord(ch) == 127 for ch in url) or "\\" in url:
            raise ValueError("Invalid URL")
        supplied = httpx.URL(url)
        if (supplied.scheme != "https" or supplied.host != trusted.host
            or supplied.port not in (None, 443) or supplied.userinfo
            or supplied.fragment or not supplied.path.startswith("/")):
            raise ValueError("Invalid URL")
        # Keep the scheme, authority and port of the operator-controlled URL.
        return trusted.copy_with(raw_path=supplied.raw_path)
    except (ValueError, httpx.InvalidURL):
        raise HTTPException(400, "Invalid storage URL") from None


@app.get("/health")
async def health():
    return {"status": "ok"}


@app.post("/convert")
async def convert(
    req: ConvertRequest,
    authorization: str = Header(default=""),
):
    if not CONVERTER_SECRET:
        raise HTTPException(503, "Converter authentication not configured")
    expected = f"Bearer {CONVERTER_SECRET}"
    if not hmac.compare_digest(authorization.encode("utf-8"), expected.encode("utf-8")):
        raise HTTPException(401, "Unauthorized")

    if req.source_ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(400, f"Unsupported extension: {req.source_ext}")

    source_url = _trusted_storage_url(req.source_url)
    result_url = _trusted_storage_url(req.result_url)

    os.makedirs("/tmp/conversions", mode=0o700, exist_ok=True)
    with tempfile.TemporaryDirectory(dir="/tmp/conversions") as tmpdir:
        source_path = Path(tmpdir) / f"source.{req.source_ext}"

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0), follow_redirects=False, trust_env=False) as client:
            resp = await client.get(source_url)
            resp.raise_for_status()
            await asyncio.to_thread(source_path.write_bytes, resp.content)

        result = await asyncio.to_thread(
            subprocess.run,
            [
                "libreoffice", "--headless", "--norestore",
                "--convert-to", "pdf", "--outdir", tmpdir,
                str(source_path),
            ],
            capture_output=True,
            timeout=CONVERT_TIMEOUT,
        )
        if result.returncode != 0:
            logger.error("LibreOffice failed: %s", result.stderr.decode()[:500])
            raise HTTPException(500, "Conversion failed")

        pdf_path = Path(tmpdir) / "source.pdf"
        if not pdf_path.exists():
            raise HTTPException(500, "LibreOffice did not produce a PDF")

        pdf_bytes = await asyncio.to_thread(pdf_path.read_bytes)

        async with httpx.AsyncClient(timeout=httpx.Timeout(60.0, connect=10.0), follow_redirects=False, trust_env=False) as client:
            resp = await client.put(
                result_url,
                content=pdf_bytes,
                headers={"Content-Type": "application/pdf"},
            )
            resp.raise_for_status()

    logger.info("Converted %s → PDF (%d bytes)", req.source_ext, len(pdf_bytes))
    return {"status": "ok", "size": len(pdf_bytes)}
