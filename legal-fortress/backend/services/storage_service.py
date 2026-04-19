from google.cloud import storage
from core.config import settings

class StorageService:
    def __init__(self):
        self.client = storage.Client()
        self.bucket = self.client.bucket(settings.GCS_BUCKET_NAME)

    def upload_log(self, filename: str, content: str):
        blob = self.bucket.blob(filename, kms_key_name=settings.VERTEX_AI_KEY_NAME)
        blob.upload_from_string(content)
