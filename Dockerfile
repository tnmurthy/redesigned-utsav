# =============================================================================
# redesigned-utsav — Django application
# Base: docker.io/tnmurthy/default:latest
# =============================================================================

FROM docker.io/tnmurthy/default:latest

USER root

RUN apt-get update && apt-get install -y --no-install-recommends \
        python3.11 \
        python3.11-venv \
        python3-pip \
        libpq-dev \
        gcc \
    && rm -rf /var/lib/apt/lists/*

USER appuser

RUN python3.11 -m venv /app/.venv
ENV PATH="/app/.venv/bin:$PATH"

COPY --chown=appuser:appgroup requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY --chown=appuser:appgroup . .

EXPOSE 8000
CMD ["gunicorn", "--bind", "0.0.0.0:8000", "--workers", "2", "utsav.wsgi:application"]
