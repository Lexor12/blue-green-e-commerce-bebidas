import uuid
from app.domain.ports.storage_port import StoragePort
from app.domain.models.image import Image

class ImageService():
    def __init__(self,storage:StoragePort):
        self.storage=storage
        
    async def upload(self,file)->Image:
        tipos_permitidos = ["image/jpeg", "image/png", "image/webp"]
        if file.content_type not in tipos_permitidos:
            raise Exception("Tipo de archivo no permitido")
        
        
        content = await file.read()
        if len(content) > 15 * 1024 * 1024:# Validar tamaño (15MB)
            raise Exception("La imagen no puede pesar más de 5MB")
        
        unique_name = f"{uuid.uuid4()}-{file.filename}"
        return await self.storage.upload(unique_name, content, file.content_type)
    
    async def delete(self, key: str) -> dict:
        deleted = await self.storage.delete(key)
        return {"deleted": deleted, "key": key}
        