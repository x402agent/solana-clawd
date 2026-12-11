import unittest
from unittest.mock import patch
from fastapi import HTTPException
import main

class StoragePolicyTest(unittest.TestCase):
    def test_configured_bucket_only(self):
        with patch.object(main, "S3_ORIGIN", "https://example-bucket.s3.us-east-1.amazonaws.com"):
            result = main._trusted_storage_url("https://example-bucket.s3.us-east-1.amazonaws.com/document?example=1")
            self.assertEqual(result.host, "example-bucket.s3.us-east-1.amazonaws.com")
            self.assertEqual(result.raw_path, b"/document?example=1")
            with self.assertRaises(HTTPException):
                main._trusted_storage_url("https://other-bucket.s3.us-east-1.amazonaws.com/document")

    def test_missing_config_denies(self):
        with patch.object(main, "S3_ORIGIN", ""):
            with self.assertRaises(HTTPException) as cm:
                main._trusted_storage_url("https://example-bucket.s3.us-east-1.amazonaws.com/document")
            self.assertEqual(cm.exception.status_code, 503)

if __name__ == "__main__":
    unittest.main()
