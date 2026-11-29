FROM python:3.11-slim

# ── Instalar dependencias del sistema ──
RUN apt-get update && apt-get install -y --no-install-recommends \
    ffmpeg \
    && rm -rf /var/lib/apt/lists/*

# ── Directorio de trabajo ──
WORKDIR /app

# ── Copiar dependencias primero (caching de Docker) ──
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# ── Copiar el código ──
COPY . .

# ── Carpeta temporal para audios ──
RUN mkdir -p /tmp/audios

# ── Puerto (no necesario para polling, pero útil) ──
EXPOSE 8080

# ── Comando ──
CMD ["python", "bot.py"]
