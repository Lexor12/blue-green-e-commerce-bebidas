from fastapi import APIRouter,Depends,HTTPException
from app.application.services.chat_service import ChatService
from app.infrastructure.db.supabase.mensaje_repository_supabase import SupabaseMensajeRepository
from app.adapters.dependencies.auth_dependency import get_current_user,require_rol
from app.adapters.dependencies.container import get_mensaje_repo,get_faq_service,get_user_repo

router = APIRouter(prefix="/chats") # ← PLURAL

service=ChatService(get_faq_service(),get_mensaje_repo(),get_user_repo())

@router.get("", summary="Ver todas las conversaciones (Admin).")
def ver_todos_mensajes(user=Depends(require_rol("admin"))):
    return service.ver_todas_conversaciones()

@router.get("/usuarios", summary="Ver lista de usuarios con chats abiertos.")
def ver_usuarios_chat(user=Depends(require_rol("admin"))):
    return service.ver_usuarios_con_chat()

@router.get("/usuarios/me", summary="Ver mi propio historial de chat.")
def ver_mi_historial(user=Depends(get_current_user)):
    return service.ver_historial(id_usuario=int(user["id"]))

@router.get("/usuarios/{id_usuario}", summary="Ver historial de un usuario específico.")
def ver_historial_usuario(id_usuario: int, user=Depends(require_rol("admin"))):
    return service.ver_historial(id_usuario=id_usuario)