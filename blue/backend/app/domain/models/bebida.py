from dataclasses import dataclass
from typing import Optional,List
from app.domain.models.image import Image

@dataclass
class Bebida:
    id_bebida: Optional[int]#Lo mismo que en Escuela, es para que idealmente sepamos que aun no se encuentra en la bd
    nombre: str
    marca: str
    litros: int
    cantidad: int
    precio: float
    ingredientes: str
    advertencias: str
    estatus: bool = True
    imagen_url: Optional[str] = None
    imagen_key: Optional[str] = None   
    