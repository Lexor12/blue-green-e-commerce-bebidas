# E-commerce Bebidas

Aplicación fullstack para gestión de pedidos de bebidas hacia escuelas, construida con **FastAPI** y **Python** en el backend siguiendo una **arquitectura hexagonal**, y un frontend en **HTML, CSS y JavaScript vanilla** con Bootstrap. La base de datos vive en **Supabase (PostgreSQL)** y las imágenes se almacenan en **Supabase Storage**.
 
El sistema incluye **autenticación OAuth2 + JWT + Refresh Tokens**, **chat en tiempo real con WebSockets e IA** mediante Groq, y un **panel administrativo completo**.


---

## 🛠️ Tecnologías

| Tecnología | Uso |
|---|---|
| Python 3.11+ | Lenguaje principal |
| FastAPI | Framework web / API REST + WebSockets |
| Uvicorn | Servidor ASGI |
| SQLAlchemy (Core) | Abstracción de queries SQL — sentencias puras sin ORM |
| psycopg2 | Driver de conexión directa a PostgreSQL |
| Pydantic | Validación y serialización de datos en endpoints |
| Supabase | Base de datos PostgreSQL + Storage para imágenes |
| python-dotenv | Carga de variables de entorno desde `.env` |
| python-jose | Generación y verificación de JSON Web Tokens (JWT) |
| bcrypt | Hashing seguro de contraseñas con sal aleatoria — resistente a ataques de diccionario y rainbow tables |
| python-multipart | Soporte para form data y subida de archivos |
| groq | Cliente oficial de Groq — modelos LLM como Llama 3 de forma gratuita para el chat |
| supabase-py | Cliente oficial de Supabase para interactuar con Storage |

### Frontend
| Tecnología | Uso |
|---|---|
| HTML5 | Estructura de las páginas |
| CSS3 | Estilos personalizados |
| JavaScript (ES6+) | Lógica del cliente |
| Bootstrap 5 | Componentes UI y grid responsivo |
| WebSocket API | Conexión al chat en tiempo real |
 
---

## 📋 Requisitos previos
 
- Python 3.11 o superior → [python.org](https://www.python.org/downloads/)
- Una cuenta en [Supabase](https://supabase.com) con un proyecto creado
- Una cuenta en [Groq](https://console.groq.com) para la IA del chat (gratuita, sin tarjeta)
- Git
- **Live Server** (extensión de VSCode) o cualquier servidor HTTP local para el frontend


---

## 🗄️ Configuración de la base de datos

### 1. Crear una Base de datos

En supabase, debes crear una nueva base de datos, asegurate de designar un nombre entendible, puede ser como "P3Bebidas", y utiliza el generador de contraseñas.

> Asegurate de guardar esa contraseña en un lugar seguro ya que se usará más tarde.

### 2. Crear las tablas
 
Las tablas se crean automáticamente al arrancar el servidor gracias a `tables.py` con `metadata.create_all(engine)`. Las tablas que se crean son:
 
| Tabla | Descripción |
|---|---|
| `Bebida` | Catálogo de bebidas con imagen |
| `Escuela` | Escuelas registradas — cada una asociada a un usuario cliente |
| `Repartidor` | Repartidores activos del sistema |
| `Pedido` | Registro inmutable de pedidos realizados |
| `Usuario` | Usuarios del sistema con rol (`cliente` o `admin`) |
| `RefreshToken` | Tokens de refresco por usuario — permiten renovar sesiones |
| `Mensaje` | Historial de mensajes del chat — cliente y bot |
 

> Los pedidos son **inmutables** — una vez creados no se editan ni eliminan.
 
> La tabla `Escuela` tiene un campo `id_usuario` que la asocia a un `Usuario`. Al hacer un pedido, el sistema identifica automáticamente la escuela del usuario logueado desde el token.
 
> La tabla `Mensaje` guarda todos los mensajes con `id_usuario`, `contenido`, `de` (`cliente` o `bot`) y `timestamp` — permitiendo cargar el historial de conversaciones por usuario.

### 3. Crear bucket de imágenes
 
En Supabase Dashboard → **Storage** → **New Bucket**:
- Nombre: `bucket_img`
- Marcar como **Public** ✅
- File size limit: **15 MB**


### 4. Obtener la cadena de conexión

En Supabase Dashboard → **Connect** → **Direct** → **Transaction pooler**, copia la URL y reemplaza la contraseña con la contraseña antes generada en el paso anterior:

asi se deberia de ver la sentencia de conexión

```
postgresql://postgres.xxxxxx:PASSWORD@db.xxxxxx.pooler.supabase.co:5432/postgres?sslmode=require
```

debes guardarla en un archivo .env, dentro de app posteriormente, por lo que es crucial no perder la sentencia de conexión.

---

## 🤖 Configuración de IA con Groq
 
### 1. Crear cuenta y obtener API Key
 
1. Ve a [console.groq.com](https://console.groq.com)
2. Crea una cuenta gratuita — no requiere tarjeta de crédito
3. Ve a **API Keys** → **Create API Key**
4. Dale un nombre (ej. `ecommerce-bebidas`) y click **Submit**
5. **Copia la key inmediatamente** — solo se muestra una vez

### 2. Guardar la key

Debes guardar la clave que te arroja groq, ya que esta será colocada en el .env que se creará después
 
> El modelo usado es `llama-3.1-8b-instant` — gratuito, rápido y suficiente para soporte.
 
---


## 🚀 Instalación y ejecución

### 1. Clonar el repositorio

```bash
git clone https://github.com/tu-usuario/E-commerce-bebidas.git
cd E-commerce-bebidas/Backend
```

### 2. Crear y activar el entorno virtual

```bash
# Crear entorno virtual
python -m venv venv

# Activar en Windows CMD
venv\Scripts\activate

# Activar en Git Bash / Mac / Linux
source venv/Scripts/activate
```

> Sabes que está activo cuando ves `(venv)` al inicio de la terminal.

### 3. Instalar dependencias

```bash
pip install -r requirements.txt
```

### 4. Configurar variables de entorno

Crea un archivo `.env` en la raíz de `Backend/` con el siguiente contenido:

```env
DATABASE_URL=postgresql://postgres.tu_codigo:PASSWORD@db.xxxxxx.pooler.supabase.co:5432/postgres?sslmode=require
SECRET_KEY=tu_clave_secreta_para_tokens
ALGORITHM="HS256"
EXPIRE_MINUTES=15
GROQ_API_KEY=gsk_tu_key_aqui
BUCKET_NAME=bucket_img
SUPABASE_URL=https://tu_codigo.supabase.co
SUPABASE_KEY=tu_secret_key_aqui
```

**¿Dónde encuentro cada valor?**
 
| Variable | Dónde encontrarla |
|---|---|
| `DATABASE_URL` | Supabase → Connect → Transaction pooler |
| `SECRET_KEY` | Cualquier string seguro que elijas — no lo compartas |
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) → API Keys |
| `SUPABASE_URL` | Mismo código de la `DATABASE_URL` → `https://tu_codigo.supabase.co` |
| `SUPABASE_KEY` | Supabase → **Project Settings** → **Configuration** → **API Keys** → **Secret Keys** → **default** |

debes designar una clave para los tokens

> ⚠️ Nunca subas el archivo `.env` a GitHub. Ya está incluido en el `.gitignore`.

### 5. Ejecutar la app (Backend)
 
Ejecuta el proyecto, usando: 

```bash
uvicorn app.main:app --reload
```

### 6. Abrir el frontend
 
Abre la carpeta `Frontend/` con **Live Server** en VSCode (click derecho sobre `login.html` → *Open with Live Server*):
 
```
http://127.0.0.1:5500/Frontend/login.html
```
 
> ⚠️ No abras los HTML directamente como archivo desde el explorador — necesitan un servidor HTTP para que el fetch funcione correctamente.


## 👤 Crear el primer administrador
 
El sistema arranca sin ningún admin. Para crear el primero:
 
**1.** Abre el frontend en `login.html` y regístrate con el usuario que será administrador.
 
**2.** Ve al **SQL Editor** de Supabase y ejecuta:
 
```sql
UPDATE "Usuario" SET rol = 'admin' WHERE username = 'tu_usuario';
```
 
**3.** Inicia sesión con ese usuario — serás redirigido automáticamente al panel de administración.
 
Desde el panel admin puedes promover a otros usuarios sin tocar Supabase usando la sección de gestión de usuarios.
 
---


## 🔐 Sistema de autenticación — OAuth2 + JWT
 
El sistema implementa **OAuth2 Password Flow** con **JWT** y **Refresh Tokens**, integrado completamente dentro de la arquitectura hexagonal.
 
### Flujo completo
 
```
1. POST /registrar       → crea usuario con contraseña hasheada (bcrypt)
2. POST /login           → devuelve access_token (JWT, 60 min) + refresh_token (7 días)
3. Requests protegidos   → Authorization: Bearer <access_token>
4. POST /refresh         → cuando expira el access_token, usa el refresh_token para obtener uno nuevo
5. POST /logout          → invalida el refresh_token en BD — sesión cerrada
6. PATCH /usuario/{id}/rol → solo admins pueden cambiar roles
```

### Roles del sistema
 
| Rol | Acceso |
|---|---|
| `cliente` | Catálogo, registrar escuela, hacer pedidos, usar el chat |
| `admin` | Todo lo anterior + gestionar bebidas, repartidores, escuelas, roles y conversaciones |

 
### ¿Por qué dos tokens?
 
| | Access Token | Refresh Token |
|---|---|---|
| Duración | 15 minutos | 7 días |
| Se guarda en | Cliente (localStorage) | Cliente + BD |
| Se manda en | Cada request | Solo en `/refresh` y `/logout` |
| Se puede invalidar | No (stateless) | Sí — logout lo desactiva en BD |
 
El **Access Token** es un JWT firmado — el servidor lo verifica matemáticamente sin tocar la BD. El **Refresh Token** es un string aleatorio guardado en BD — permite invalidarlo en el logout.


### Seguridad de contraseñas
 
Las contraseñas se hashean con **bcrypt** antes de guardarse. bcrypt genera una **sal aleatoria** por cada hash, lo que hace imposible los ataques de diccionario y rainbow tables:
 
```
"mipassword" + sal_aleatoria → $2b$12$ABC...  (guardado en BD)
```
 
Al hacer login, bcrypt extrae la sal del hash guardado y la aplica al password ingresado para comparar — nunca se guarda ni se transmite la contraseña real.
 
---

## 💬 Sistema de Chat en Tiempo Real — WebSockets + IA
 
El sistema implementa un chat cliente-asistente usando **WebSockets** dentro de la arquitectura hexagonal, con respuestas automáticas por FAQ y un motor de IA integrado mediante **Groq**.

### Flujo del chat
 
```
1. Cliente inicia sesión → obtiene access_token
2. Frontend conecta al WebSocket: ws://localhost:8000/ws/chat?token=eyJ...
3. Servidor verifica el JWT — si es inválido cierra la conexión (código 1008)
4. El bot saluda al usuario por nombre
5. Cliente manda mensajes → IA (Groq + Llama 3) responde
6. Cada mensaje del cliente y del bot se guarda en BD con id_usuario
7. El admin puede ver todas las conversaciones desde el panel
```

### Motor de respuestas — desacoplado por diseño
 
```
FAQPort (contrato)
    ↓
FAQMemoryRepository   → búsqueda por keywords con scoring (fallback)
GroqRepository        → IA con Llama 3 vía Groq API (activo por defecto)
```
 
Para cambiar de Groq a OpenAI u otro modelo solo se modifica **una línea** en `container.py` — el resto del sistema no se toca.
 
---

## 🖼️ Sistema de Imágenes — Supabase Storage
 
```
POST /bebida/{id}/imagen
Content-Type: multipart/form-data
```
 
- Tipos permitidos: `jpg`, `png`, `webp`
- Tamaño máximo: **5MB por archivo**
- Las imágenes se suben al bucket `bucket_img` en Supabase Storage
- La URL pública se guarda en `imagen_url` de la tabla `Bebida`
- La key del archivo se guarda en `imagen_key` para poder reemplazarla en el futuro
---


Endpoints · MD
## 📡 Endpoints disponibles
 
### 🔓 Auth
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/auth/registrar` | Público | Crear cuenta de usuario |
| `POST` | `/auth/login` | Público | Iniciar sesión — devuelve tokens |
| `POST` | `/auth/refresh` | Público | Renovar access token |
| `POST` | `/auth/logout` | Público | Cerrar sesión |
| `PATCH` | `/auth/usuario/{id_usuario}/rol` | 🔒 Admin | Cambiar rol de usuario |
 
### 🥤 Bebidas
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/bebidas` | Público | Ver todas las bebidas |
| `GET` | `/bebidas/{id_bebida}` | Público | Ver bebida por ID |
| `POST` | `/bebidas` | 🔒 Admin | Agregar bebida |
| `PATCH` | `/bebidas/{id_bebida}` | 🔒 Admin | Editar bebida |
| `DELETE` | `/bebidas/{id_bebida}` | 🔒 Admin | Desactivar bebida |
| `PATCH` | `/bebidas/{id_bebida}/activar` | 🔒 Admin | Activar bebida |
| `POST` | `/bebidas/{id_bebida}/imagen` | 🔒 Admin | Subir imagen de bebida |
 
### 🏫 Escuelas
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/escuelas` | 🔒 Admin | Ver todas las escuelas |
| `GET` | `/escuelas/usuarios/me` | 🔒 Logueado | Ver mi escuela asociada |
| `GET` | `/escuelas/{id_escuela}` | 🔒 Logueado | Ver escuela por ID |
| `POST` | `/escuelas` | 🔒 Logueado | Registrar escuela propia |
| `PATCH` | `/escuelas/{id_escuela}` | 🔒 Admin | Editar escuela |
| `DELETE` | `/escuelas/{id_escuela}` | 🔒 Admin | Desactivar escuela |
| `PATCH` | `/escuelas/{id_escuela}/activar` | 🔒 Admin | Activar escuela |
 
### 🚚 Repartidores
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `GET` | `/repartidores` | 🔒 Logueado | Ver todos los repartidores |
| `GET` | `/repartidores/{id_repartidor}` | 🔒 Logueado | Ver repartidor por ID |
| `POST` | `/repartidores` | 🔒 Admin | Agregar repartidor |
| `PATCH` | `/repartidores/{id_repartidor}` | 🔒 Admin | Editar repartidor |
| `DELETE` | `/repartidores/{id_repartidor}` | 🔒 Admin | Desactivar repartidor |
| `PATCH` | `/repartidores/repartidor/{id_repartidor}/activar` | 🔒 Admin | Activar repartidor |
 
### 📦 Pedidos
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `POST` | `/pedidos` | 🔒 Logueado | Registrar pedido — escuela obtenida del token |
| `GET` | `/pedidos/usuarios/me` | 🔒 Logueado | Ver mis pedidos |
| `GET` | `/pedidos/{id_pedido}` | 🔒 Admin | Ver pedido por ID |
| `GET` | `/pedidos` | 🔒 Admin | Ver todos los pedidos |
 
### 💬 Chat
| Método | Ruta | Acceso | Descripción |
|---|---|---|---|
| `WS` | `/ws/chat?token=JWT` | 🔒 Logueado | Conectar al chat en tiempo real |
| `GET` | `/chats` | 🔒 Admin | Ver todas las conversaciones |
| `GET` | `/chats/usuarios` | 🔒 Admin | Ver usuarios que han chateado |
| `GET` | `/chats/usuarios/me` | 🔒 Logueado | Ver mi historial de chat |
| `GET` | `/chats/usuarios/{id_usuario}` | 🔒 Admin | Ver historial de un usuario |
 
> 🔒 Logueado = mínimo rol `cliente`. Un admin también puede usar estas rutas.
 
> Los pedidos son **inmutables** — una vez creados no se editan ni eliminan. El `total` y `precio_unitario` se calculan automáticamente.
 
---

## 🖥️ Frontend — Páginas
 
### Cliente
| Página | JS | Descripción |
|---|---|---|
| `login.html` | `login.js` | Login y registro con tabs — redirige según rol |
| `index.html` | `index.js` | Catálogo de bebidas con imágenes y chat flotante |
| `pedido.html` | `pedido.js` | Formulario de pedido con cálculo de total en tiempo real |
| `historial.html` | `historial.js` | Historial de pedidos del usuario |
| `escuela.html` | `escuela.js` | Registrar o ver mi escuela asociada |
| `chat.html` | `chat.js` | Chat en tiempo real con el asistente IA |
 
### Administrador
| Página | JS | Descripción |
|---|---|---|
| `admin/index.html` | `admin.js` | Dashboard con resumen del sistema |
| `admin/bebidas.html` | `admin.js` | CRUD bebidas + subida de imágenes |
| `admin/repartidores.html` | `admin.js` | CRUD repartidores |
| `admin/pedidos.html` | `admin.js` | Ver y gestionar todos los pedidos |
| `admin/chat.html` | `admin.js` | Ver conversaciones del chat por usuario |
 
### JS compartido
| Archivo | Descripción |
|---|---|
| `js/config/config.js` | URL base del backend — cambiar aquí si el servidor cambia |
| `js/config/auth.js` | Login, logout, refresh automático, protección de rutas |
| `js/config/api.js` | Fetch con token automático e interceptor de refresh |
| `js/chat.js` | WebSocket del chat flotante |


## 🏗️ Arquitectura hexagonal

```
project/
├── Backend/
│   └── app/
│       ├── domain/
│       │   ├── models/          → Entidades puras (Bebida, Escuela, Repartidor,
│       │   │                      Pedido, User, RefreshToken, Mensaje, Image)
│       │   │                      Sin dependencias externas — solo Python puro
│       │   ├── ports/           → Contratos abstractos (ABC) — los contratos
│       │   └── prompts/
│       │       └── assistant_prompt.py → Prompt del asistente — pertenece al dominio
│       │                                 porque define comportamiento del negocio
│       │
│       ├── application/
│       │   └── services/        → Lógica de negocio y casos de uso
│       │                          No sabe nada de Supabase, JWT, Groq ni FastAPI
│       │
│       ├── infrastructure/
│       │   ├── auth/
│       │   │   └── jwt_service.py          → JWT (python-jose)
│       │   ├── faq/
│       │   │   ├── faq_repository.py       → FAQ por keywords con scoring
│       │   │   └── groq_repository.py      → IA con Llama 3 vía Groq (activo)
│       │   ├── storage/
│       │   │   └── supabase_storage.py     → Supabase Storage
│       │   └── db/supabase/
│       │       ├── client.py               → Conexión SQLAlchemy + cliente Supabase
│       │       ├── tables.py               → Definición centralizada de todas las tablas
│       │       └── *_supabase.py           → Implementaciones concretas de repositorios
│       │
│       ├── adapters/
│       │   ├── api/
│       │   │   ├── schemas.py              → Modelos Pydantic (validación request/response)
│       │   │   └── *_router.py             → Endpoints FastAPI — solo reciben y delegan
│       │   └── dependencies/
│       │       ├── container.py            → Punto central de ensamblaje
│       │       └── auth_dependency.py      → get_current_user, require_rol, verify_token_ws
│       │
│       ├── realtime/
│       │   └── chat_socket.py             → WebSocket — verifica JWT y delega al ChatService
│       │
│       └── main.py                        → Registra todos los routers + CORS
│
└── Frontend/
    ├── admin/
    │   └── index.html
    ├── assets/
    │   ├── backgrounds/
    │   │   ├── bg_escuela.avif
    │   │   └── bg_login.avif
    │   └── icons/
    │       └── icon_ecommerce.png
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── config/
    │   │   ├── api.js
    │   │   ├── auth.js
    │   │   └── config.js
    │   ├── admin.js
    │   ├── chat.js
    │   ├── escuela.js
    │   ├── historial.js
    │   ├── index.js
    │   ├── login.js
    │   └── pedido.js
    ├── chat.html
    ├── escuela.html
    ├── historial.html
    ├── index.html
    ├── login.html
    └── pedido.html
```


### Flujo de un request protegido
 
```
Request + Bearer Token
    ↓
auth_dependency.py → verifica JWT → extrae usuario y rol
    ↓
Router → valida body con Pydantic
    ↓
Service → lógica de negocio → llama al Port (ABC)
    ↓
SupabaseRepository → SQLAlchemy → PostgreSQL (Supabase)
    ↓
Response JSON ← FastAPI serializa
```
 
### Flujo de login
 
```
POST /login { username, password }
    ↓
AuthService → busca usuario en BD → verifica bcrypt
    ↓
JWTService.create_token() → genera Access Token (JWT firmado)
secrets.token_hex()       → genera Refresh Token (string aleatorio)
    ↓
RefreshToken guardado en BD
    ↓
{ access_token, refresh_token, token_type: "bearer" }
```

### Principios aplicados
 
- **Inversión de dependencias** — los services dependen de interfaces (ports), no de implementaciones concretas
- **Independencia de infraestructura** — cambiar Supabase por MySQL solo requiere reescribir los `*_supabase.py`
- **Independencia del motor de IA** — cambiar Groq por OpenAI solo requiere una nueva clase en `infrastructure/faq/` y una línea en `container.py`
- **Independencia del mecanismo de auth** — cambiar JWT por otro sistema solo requiere reescribir `jwt_service.py`
- **Soft delete** — ninguna entidad se elimina físicamente, se desactiva con `estatus = FALSE`
- **Inyección de dependencias** — `container.py` es el único lugar donde se instancian las implementaciones concretas
- **Separación frontend/backend** — el frontend consume la API REST sin ningún acoplamiento


---

## 📦 Dependencias
 
```bash
pip install -r requirements.txt
```
 
El archivo `requirements.txt` contiene todas las versiones exactas usadas en el proyecto.
 
> Realizado por: Lexor_12