from fastapi import APIRouter,Depends,HTTPException
from app.application.services.pedido_service import PedidoService
from app.infrastructure.db.supabase.pedido_repository_supabase import SupabasePedidoRepository
from app.infrastructure.db.supabase.bebida_repository_supabase import SupabaseBebidaRepository
from app.infrastructure.db.supabase.escuela_repository_supabase import SupabaseEscuelaRepository
from app.infrastructure.db.supabase.repartidor_repository_supabase import SupabaseRepartidorRepository
from app.adapters.api.schemas import PedidoCreate
from app.adapters.dependencies.auth_dependency import get_current_user,require_rol

router = APIRouter(prefix="/pedidos")

repo=SupabasePedidoRepository()
repo_bebida=SupabaseBebidaRepository()
repo_escuela=SupabaseEscuelaRepository()
repo_repartidor=SupabaseRepartidorRepository()
service=PedidoService(repo,repo_bebida,repo_escuela,repo_repartidor)

@router.post("",summary="Crear un pedido.",
    description="Registra un nuevo pedido en el sistema calculando los datos con los repositorios correspondientes.",)
def create_pedido(body:PedidoCreate,user=Depends(get_current_user)):
    return service.agregar_pedido(
            id_bebida=body.id_bebida,
            id_usuario=int(user["id"]),
            id_repartidor=body.id_repartidor,
            modo_entrega=body.modo_entrega,
            metodo_pago=body.metodo_pago,
            cantidad=body.cantidad
        )

@router.get("/usuarios/me",summary="Obtener los pedidos de un usuario.",
    description="Recupera la información detallada de los pedidos específicos de un usuario.",)
def ver_pedido_propio(user=Depends(get_current_user)):
    return service.ver_pedidos_por_usuario(id_usuario=int(user["id"]))


@router.get("/{id_pedido}",summary="Obtener un pedido.",
    description="Recupera la información detallada de un pedido específico por su ID.",)
def ver_pedido(id_pedido:int,user=Depends(require_rol("admin"))):
    return service.ver_pedido(id_pedido=id_pedido)


@router.get("",summary="Listar pedidos.",
    description="Obtiene el listado completo de los pedidos registrados.",)
def ver_pedidos(user=Depends(require_rol("admin"))):
    return service.ver_pedidos()