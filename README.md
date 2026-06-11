# Blue/Green Deployment — E-Commerce Bebidas

Despliegue Blue/Green con enrutamiento por User-Agent usando Docker, Nginx y FastAPI.

| Navegador | Ambiente |
|-----------|----------|
| Firefox | 🟢 Green — versión 2 |
| Chrome / Edge / cualquier otro | 🔵 Blue — versión 1 |

---

## Requisitos previos

Antes de continuar, asegúrate de tener instalado:

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) — incluye Docker y Docker Compose
- [WSL2](https://learn.microsoft.com/es-es/windows/wsl/install) — solo usuarios Windows
- [Git](https://git-scm.com/)

Verificar que todo esté instalado:

```bash
docker --version
docker compose version
git --version
```

---

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/Lexor12/blue-green-e-commerce-bebidas.git
cd blue-green-e-commerce-bebidas
```

### 2. Configurar las variables de entorno

El backend necesita un archivo `.env` con las credenciales de Supabase y Groq.
Debes crearlo en **dos lugares**:

```bash
cp .env.example blue/backend/.env
cp .env.example green/backend/.env
```

Edita ambos archivos con tus credenciales:

```bash
nano blue/backend/.env
```

```env
DATABASE_URL=postgresql://postgres.tu_codigo:PASSWORD@db.xxxx.pooler.supabase.co:5432/postgres
SECRET_KEY=tu_clave_secreta
ALGORITHM=HS256
EXPIRE_MINUTES=15
GROQ_API_KEY=gsk_tu_key_aqui
BUCKET_NAME=bucket_img
SUPABASE_URL=https://tu_codigo.supabase.co
SUPABASE_KEY=tu_secret_key_aqui
```

Repite lo mismo para `green/backend/.env`.

### 3. Levantar todos los contenedores

```bash
docker compose up --build
```

Este comando:
- Construye las imágenes de los 5 contenedores
- Los levanta todos en segundo plano
- Los conecta en la red interna de Docker

Verificar que estén corriendo:

```bash
docker compose ps
```

Deberías ver los 5 contenedores con estado `running`:

```
nginx_proxy      running
blue_frontend    running
blue_backend     running
green_frontend   running
green_backend    running
```

### 4. Abrir en el navegador

```
http://localhost:17608
```

- **Chrome / Edge** → verás el ambiente Blue (versión 1)
- **Firefox** → verás el ambiente Green (versión 2, con banner verde)

---


### Rollback a Blue

```bash
./rollback.sh
```

Todos los navegadores vuelven a Blue. Sin downtime.

---

## Comandos útiles

```bash
# Ver logs en tiempo real
docker compose logs -f nginx_proxy

# Ver logs del backend
docker compose logs -f blue_backend

# Reiniciar solo el proxy (aplica cambios en nginx.conf)
docker compose restart nginx_proxy

# Detener todo
docker compose down

# Reconstruir desde cero
docker compose down && docker compose up -d --build
```

---

## Estructura del proyecto

```
blue-green-e-commerce/
├── blue/
│   ├── frontend/        ← HTML/CSS/JS versión 1
│   └── backend/         ← FastAPI versión 1
├── green/
│   ├── frontend/        ← HTML/CSS/JS versión 2
│   └── backend/         ← FastAPI versión 2
├── nginx/
│   └── nginx.conf       ← Reglas de enrutamiento por User-Agent
├── docker-compose.yml
├── deploy-green.sh      ← Promueve Green
└── rollback.sh          ← Regresa a Blue
```

---

## Tecnologías

| Tecnología | Uso |
|---|---|
| Docker | Contenedores |
| Docker Compose | Orquestación |
| Nginx | Reverse proxy + servidor estático |
| FastAPI | Backend API REST |
| Python 3.11 | Lenguaje del backend |
| Supabase | Base de datos PostgreSQL |

---

> Realizado por: Lexor_12