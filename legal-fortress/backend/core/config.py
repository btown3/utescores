import os

class Settings:
    PROJECT_ID: str = os.getenv("PROJECT_ID", "your-project-id")
    REGION: str = os.getenv("REGION", "us-central1")
    VERTEX_AI_KEY_NAME: str = os.getenv("VERTEX_AI_KEY_NAME", "")
    GCS_BUCKET_NAME: str = os.getenv("GCS_BUCKET_NAME", "")

settings = Settings()
