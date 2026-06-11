import os
from dotenv import load_dotenv
from datetime import datetime
from app.domain.models.image import Image
from app.domain.ports.storage_port import StoragePort
from app.infrastructure.db.supabase.client import supabase  # tu cliente supabase

load_dotenv()

BUCKET = os.environ["BUCKET_NAME"]

class SupabaseStorage(StoragePort):
    async def upload(self, file_name, content, content_type) -> Image:
        supabase.storage.from_(BUCKET).upload(file_name, content, {"content-type": content_type})
        url = supabase.storage.from_(BUCKET).get_public_url(file_name)
        return Image(key=file_name, filename=file_name, url=url, content_type=content_type, created_at=datetime.utcnow())

    async def delete(self, key: str) -> bool:
        supabase.storage.from_(BUCKET).remove([key])
        return True