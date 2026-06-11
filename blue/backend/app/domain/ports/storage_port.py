from abc import ABC, abstractmethod
from app.domain.models.image import Image

class StoragePort(ABC):
    @abstractmethod
    async def upload(self, file_name: str, content: bytes, content_type: str) -> Image:
        pass
    @abstractmethod
    async def delete(self, key: str) -> bool:
        pass