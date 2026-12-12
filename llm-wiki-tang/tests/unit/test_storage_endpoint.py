from unittest.mock import patch

from services.s3 import S3Service
from config import settings


def test_custom_endpoint_and_addressing_style(monkeypatch):
    monkeypatch.setattr(settings, "S3_ENDPOINT_URL", "https://storage.example.invalid")
    monkeypatch.setattr(settings, "S3_ADDRESSING_STYLE", "path")
    with patch("services.s3.aioboto3.Session") as session:
        service = S3Service()
        service._client()
        args, kwargs = session.return_value.client.call_args
        assert args == ("s3",)
        assert kwargs["endpoint_url"] == "https://storage.example.invalid"
        assert kwargs["config"].s3["addressing_style"] == "path"


def test_default_aws_endpoint(monkeypatch):
    monkeypatch.setattr(settings, "S3_ENDPOINT_URL", "")
    monkeypatch.setattr(settings, "S3_ADDRESSING_STYLE", "auto")
    with patch("services.s3.aioboto3.Session") as session:
        S3Service()._client()
        assert session.return_value.client.call_args.kwargs["endpoint_url"] is None
