# API de Mientras Espero

Backend del sitio: FastAPI + PostgreSQL. Guarda la cartelera, el menú, los horarios y las fotos
de las dos casas, y se los entrega al sitio.

## Requisitos

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (PostgreSQL corre en un contenedor)
- [uv](https://docs.astral.sh/uv/) (instala Python 3.14 y las dependencias)

## Primera vez

Todos los comandos se ejecutan **dentro de `backend/`**.

```bash
cp .env.example .env    # y cambia la contraseña en POSTGRES_PASSWORD y en DATABASE_URL
uv sync                 # instala Python 3.14 y las dependencias en .venv/
docker compose up -d    # enciende PostgreSQL (puerto 5433, solo accesible desde tu computadora)
uv run alembic upgrade head   # crea las tablas
uv run python -m app.seed --with-samples   # carga casas, menú, galería y funciones de ejemplo
```

## Día a día

| Qué | Comando |
|---|---|
| Encender la base de datos | `docker compose up -d` |
| Levantar la API (se recarga sola al guardar) | `uv run fastapi dev app/main.py` |
| Documentación interactiva | http://localhost:8000/api/docs |
| Pruebas (crean y borran su propia base `_test`) | `uv run pytest` |
| Revisar el código | `uv run ruff check .` |
| Formatear el código | `uv run ruff format .` |
| Aplicar las migraciones pendientes | `uv run alembic upgrade head` |
| Cargar los datos iniciales (no pisa lo que ya exista) | `uv run python -m app.seed` |
| Renovar las funciones de ejemplo (solo desarrollo) | `uv run python -m app.seed --with-samples` |
| Regenerar `seed_data.json` desde `src/data/` (en la raíz) | `npm run seed:export` |
| Crear una cuenta de dueño | `uv run python -m app.manage create-owner` |
| Restablecer una contraseña olvidada | `uv run python -m app.manage reset-password` |
| Ver las cuentas | `uv run python -m app.manage list-users` |
| ¿En qué migración está la base? | `uv run alembic current` |
| Apagar la base (los datos se conservan) | `docker compose down` |
| Borrar la base y empezar de cero | `docker compose down -v` |

## Rutas

| Ruta | Devuelve |
|---|---|
| `GET /api/health` | Estado de la API y de la base |
| `GET /api/branches` | Las casas, con dirección y horarios |
| `GET /api/menu` | El menú completo |
| `GET /api/branches/{slug}/showings` | La cartelera de una casa, de hoy en adelante |
| `GET /api/branches/{slug}/gallery` | Las fotos de una casa |
| `POST /api/auth/login` | Inicia sesión y deja la cookie |
| `POST /api/auth/logout` | Cierra la sesión en el servidor |
| `GET /api/auth/me` | Quién tiene la sesión abierta |
| `POST /api/auth/password` | Cambia la contraseña propia |
| `GET /api/users` | Todas las cuentas (solo dueño) |
| `POST /api/users` | Crea una cuenta con contraseña temporal (solo dueño) |
| `PATCH /api/users/{username}` | Cambia nombre, rol o activa/desactiva (solo dueño) |
| `POST /api/users/{username}/reset-password` | Da una contraseña temporal nueva (solo dueño) |

**Para proteger una ruta nueva**, pide uno de estos en sus parámetros o en su router (`app/api/deps.py`):
`CurrentUser` (tiene sesión), `PanelUser` (además ya cambió su contraseña temporal) u `OwnerUser` (además es dueño).
Una prueba recorre todas las rutas y falla si alguna queda abierta sin estar en la lista de públicas.

El JSON tiene la misma forma que los tipos de `src/types/`. `tests/test_content.py` lo comprueba.

## Cambiar la estructura de la base (migraciones)

1. Edita el modelo en `app/models/`.
2. `uv run alembic revision --autogenerate -m "qué cambió"` crea el archivo en `migrations/versions/`.
3. **Léelo antes de aplicarlo**: autogenerate no detecta todo (por ejemplo, un cambio de nombre
   lo ve como "borrar columna + crear columna" y perderías los datos).
4. `uv run alembic upgrade head` y `uv run pytest` (una prueba falla si un modelo y las migraciones no coinciden).

Nunca edites una migración que ya se aplicó en otra computadora o en producción: crea una nueva.

## Seguridad

- Los secretos viven en `.env`, que **nunca** se sube a git. `.env.example` es la plantilla sin secretos.
- Las contraseñas se guardan como hash de Argon2id: no se pueden recuperar, solo reemplazar.
- No existe ninguna cuenta por defecto: el primer dueño se crea desde la terminal.
- La sesión va en una cookie `HttpOnly` y `SameSite=Strict` (y `Secure` en producción) y dura 12 horas.
- Inicio de sesión: 5 fallos en 15 minutos por cuenta y red; 20 por red; 30 por cuenta.
- **Al publicar:** el límite usa la IP del visitante. Detrás de un proxy hay que definir `FORWARDED_ALLOW_IPS`
  con la dirección de ese proxy; si no, todos los visitantes parecerían la misma red.
- CORS solo acepta los orígenes de `CORS_ORIGINS`. En producción, únicamente `https://`.
- `ENVIRONMENT` es obligatoria: sin ella la API no arranca (mejor que arrancar insegura sin avisar).
- En producción (`ENVIRONMENT=production`) la documentación `/api/docs` se apaga.
