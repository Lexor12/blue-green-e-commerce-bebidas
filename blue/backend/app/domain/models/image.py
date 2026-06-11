from dataclasses import dataclass
from datetime import datetime

@dataclass
class Image:
    key: str
    filename: str
    url: str
    content_type: str
    created_at: datetime