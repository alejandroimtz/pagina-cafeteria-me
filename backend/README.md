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
```

## Día a día

| Qué | Comando |
|---|---|
| Encender la base de datos | `docker compose up -d` |
| Levantar la API (se recarga sola al guardar) | `uv run fastapi dev app/main.py` |
| Documentación interactiva | http://localhost:8000/api/docs |
| Pruebas | `uv run pytest` |
| Revisar el código | `uv run ruff check .` |
| Formatear el código | `uv run ruff format .` |
| Apagar la base (los datos se conservan) | `docker compose down` |
| Borrar la base y empezar de cero | `docker compose down -v` |

## Seguridad

- Los secretos viven en `.env`, que **nunca** se sube a git. `.env.example` es la plantilla sin secretos.
- CORS solo acepta los orígenes de `CORS_ORIGINS`. En producción, únicamente `https://`.
- En producción (`ENVIRONMENT=production`) la documentación `/api/docs` se apaga.
