# syntax=docker/dockerfile:1

# ==========================================
# 1. Builder stage
# ==========================================
FROM python:3.13-slim AS builder

# Install UV
COPY --from=ghcr.io/astral-sh/uv:0.11.26 /uv /usr/local/bin/uv

ENV UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PYTHON_DOWNLOADS=never \
    UV_PROJECT_ENVIRONMENT=/app/.venv

WORKDIR /app

# Copy dependency definitions first
COPY pyproject.toml uv.lock ./

# Install locked production dependencies
RUN --mount=type=cache,id=wallet-uv-cache,target=/root/.cache/uv,sharing=locked \
    uv sync \
    --locked \
    --no-dev \
    --no-install-project


# ==========================================
# 2. Runtime stage
# ==========================================
FROM python:3.13-slim AS runtime

# Python environment configuration
ENV PATH="/app/.venv/bin:$PATH" \
    PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Create dedicated non-root user
RUN groupadd --system app && \
    useradd --system \
        --gid app \
        --uid 1000 \
        --no-create-home \
        app

# Copy virtual environment
COPY --from=builder --chown=app:app /app/.venv /app/.venv

# Copy application source
COPY --chown=app:app src/ ./src/

COPY --chown=app:app graph/ ./graph/

# Run application as non-root
USER app

# Application port
EXPOSE 8000

# Health check
HEALTHCHECK \
    --interval=30s \
    --timeout=5s \
    --start-period=30s \
    --retries=3 \
    CMD ["python", "-c", "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/openapi.json', timeout=3)"]

# Graceful shutdown signal
STOPSIGNAL SIGTERM

# Start FastAPI
CMD ["uvicorn", "src.main:app", \
     "--host", "0.0.0.0", \
     "--port", "8000"]
