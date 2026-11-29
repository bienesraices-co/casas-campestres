# config.py
"""Configuración centralizada del bot."""
import os
from dotenv import load_dotenv

load_dotenv()

# === TELEGRAM ===
BOT_TOKEN = os.getenv("BOT_TOKEN", "")

# === CLOUDINARY ===
CLOUDINARY_CLOUD_NAME = os.getenv("CLOUDINARY_CLOUD_NAME", "")
CLOUDINARY_API_KEY = os.getenv("CLOUDINARY_API_KEY", "")
CLOUDINARY_API_SECRET = os.getenv("CLOUDINARY_API_SECRET", "")

# === VERCEl / API ===
API_URL = os.getenv(
    "API_URL",
    "https://casas-campestres-co.vercel.app/api/propiedades"
)

# === WHISPER (tiny, small, medium) ===
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "tiny")

# === CARPETA TEMPORAL ===
TEMP_DIR = os.getenv("TEMP_DIR", "/tmp/audios")

# === SIGUIENTE ID (contador para IDs CC-XXX) ===
NEXT_ID = int(os.getenv("NEXT_ID", "1"))
