#!/usr/bin/env python3
"""
=== BOT DE PROPIEDADES — @capta_bot → API Vercel → GitHub ===

Escucha mensajes reenviados desde @capta_bot.
La API escribe directo en public/propiedades.json del repo de GitHub.

Flujo:
  @capta_bot → Python Bot → POST (Bearer auth) → api/propiedades → GitHub
"""

import os, sys, json, re, logging, uuid, tempfile, subprocess
from datetime import datetime
from pathlib import Path

# ── Terceros ──
import requests
import cloudinary
import cloudinary.uploader
from telegram import Update
from telegram.ext import Application, MessageHandler, filters, ContextTypes
from dotenv import load_dotenv

# ── Config desde .env ──
load_dotenv()
BOT_TOKEN         = os.getenv("BOT_TOKEN", "")
API_URL           = os.getenv("API_URL", "https://casas-campestres-co.vercel.app/api/propiedades")
API_BEARER_TOKEN  = os.getenv("API_BEARER_TOKEN", "")  # N8N_API_TOKEN
CLOUD_NAME        = os.getenv("CLOUDINARY_CLOUD_NAME", "")
API_KEY           = os.getenv("CLOUDINARY_API_KEY", "")
API_SECRET        = os.getenv("CLOUDINARY_API_SECRET", "")
WHISPER_MODEL     = os.getenv("WHISPER_MODEL", "tiny")
TEMP_DIR          = os.getenv("TEMP_DIR", "/tmp/audios")
NEXT_ID           = int(os.getenv("NEXT_ID", "9"))

# ── Configurar Cloudinary ──
cloudinary.config(
    cloud_name=CLOUD_NAME,
    api_key=API_KEY,
    api_secret=API_SECRET,
    secure=True
)

# ── Whisper (carga diferida) ──
whisper_model = None

def get_whisper():
    global whisper_model
    if whisper_model is None:
        import whisper
        logging.info(f"Cargando modelo Whisper '{WHISPER_MODEL}'...")
        whisper_model = whisper.load_model(WHISPER_MODEL)
        logging.info("Whisper listo.")
    return whisper_model

# ── Logging ──
logging.basicConfig(
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    level=logging.INFO
)
logger = logging.getLogger(__name__)


# ===============================================================
#  FUNCIONES AUXILIARES
# ===============================================================

def generar_id():
    """Genera el próximo ID tipo CC-009, CC-010..."""
    global NEXT_ID
    id_str = f"CC-{NEXT_ID:03d}"
    NEXT_ID += 1
    return id_str


def generar_slug(titulo):
    """Convierte un título en slug URL-friendly."""
    slug = titulo.lower()
    slug = re.sub(r'[áàäâ]', 'a', slug)
    slug = re.sub(r'[éèëê]', 'e', slug)
    slug = re.sub(r'[íìïî]', 'i', slug)
    slug = re.sub(r'[óòöô]', 'o', slug)
    slug = re.sub(r'[úùüû]', 'u', slug)
    slug = re.sub(r'[^a-z0-9\s-]', '', slug)
    slug = re.sub(r'[\s-]+', '-', slug)
    slug = slug.strip('-')
    return slug if slug else "propiedad"


def parsear_texto(texto):
    """
    Extrae campos estructurados de un texto libre.
    """
    resultado = {
        "titulo": "",
        "descripcion": texto,
        "precio_cop": 0,
        "municipio": "",
        "departamento": "",
        "administracion": None,
        "motivo_venta": "",
        "tipo": "casa_campestre",
        "habitaciones": None,
        "banos": None,
        "area_construida": None,
        "negociable": False,
        "entorno": "",
    }

    if not texto:
        return resultado

    # ── Precio ──
    # Patrones: $1.350.000.000, 1.350 millones, $225.750.000
    patron_precio = r'(?:precio\s*(?::|por)?\s*)?\$?\s*([\d.,]+)\s*(?:millones?|millon(?:es)?)?'
    match_precio = re.search(patron_precio, texto, re.IGNORECASE)
    if match_precio:
        precio_str = match_precio.group(1).replace('.', '').replace(',', '')
        try:
            resultado["precio_cop"] = int(precio_str)
        except ValueError:
            pass

    # ── Administración ──
    match_admin = re.search(
        r'admin(?:istracion)?\s*(?::|de)?\s*\$?\s*([\d.,]+)',
        texto, re.IGNORECASE
    )
    if match_admin:
        admin_str = match_admin.group(1).replace('.', '').replace(',', '')
        try:
            resultado["administracion"] = int(admin_str)
        except ValueError:
            pass

    # ── Municipio ──
    municipios = [
        "medellín", "rionegro", "el retiro", "sabaneta", "envigado",
        "bogotá", "sopó", "chia", "cajicá", "villa de leyva",
        "cali", "palmira", "jamundí", "cerritos", "pereira",
        "armenia", "manizales", "bucaramanga", "piedecuesta",
        "cartagena", "barranquilla", "santa marta", "yumbo",
    ]
    for mun in municipios:
        if mun in texto.lower():
            resultado["municipio"] = mun.capitalize()
            break

    # ── Departamento ──
    deptos = {
        "antioquia": "Antioquia", "bogotá": "Cundinamarca",
        "cundinamarca": "Cundinamarca", "valle": "Valle del Cauca",
        "risaralda": "Risaralda", "quindío": "Quindío",
        "caldas": "Caldas", "santander": "Santander",
        "bolívar": "Bolívar", "atlántico": "Atlántico",
        "magdalena": "Magdalena", "nariño": "Nariño",
    }
    for dept, nombre in deptos.items():
        if dept in texto.lower():
            resultado["departamento"] = nombre
            break

    # ── Tipo de inmueble ──
    if re.search(r'\bcasa\b', texto, re.IGNORECASE):
        resultado["tipo"] = "casa_campestre"
    elif re.search(r'\bapartamento\b', texto, re.IGNORECASE):
        resultado["tipo"] = "apartamento"
    elif re.search(r'\blote\b', texto, re.IGNORECASE):
        resultado["tipo"] = "lote"
    elif re.search(r'\bfinca\b', texto, re.IGNORECASE):
        resultado["tipo"] = "finca"

    # ── Habitaciones ──
    match_hab = re.search(r'(\d+)\s*(?:hab|habitacion(?:es)?|cuartos?)', texto, re.IGNORECASE)
    if match_hab:
        resultado["habitaciones"] = int(match_hab.group(1))

    # ── Baños ──
    match_ban = re.search(r'(\d+)\s*(?:baño|banos?|baños?)', texto, re.IGNORECASE)
    if match_ban:
        resultado["banos"] = int(match_ban.group(1))

    # ── Área construida ──
    match_area = re.search(r'(\d+)\s*(?:m²|m2|metros\s*(?:cuadrados|2))', texto, re.IGNORECASE)
    if match_area:
        resultado["area_construida"] = int(match_area.group(1))

    # ── Negociable ──
    if re.search(r'negociable', texto, re.IGNORECASE):
        resultado["negociable"] = True

    # ── Entorno ──
    if re.search(r'condominio|conjunto|ciudadela', texto, re.IGNORECASE):
        resultado["entorno"] = "condominio"
    elif re.search(r'independiente|privada|particular', texto, re.IGNORECASE):
        resultado["entorno"] = "independiente"

    # ── Motivo de venta ──
    match_motivo = re.search(
        r'(?:motivo\s*(?:de\s*)?venta|por\s*(?:qué|que|q)\s*(?:lo\s*)?venden'
        r'|razón\s*(?:de\s*)?venta)\s*(?::|–|-)?\s*(.+?)(?:\.|$)',
        texto, re.IGNORECASE | re.DOTALL
    )
    if match_motivo:
        resultado["motivo_venta"] = match_motivo.group(1).strip()

    # ── Título (primera línea significativa) ──
    lineas = [l.strip() for l in texto.strip().split('\n') if l.strip()]
    for linea in lineas:
        if len(linea) > 15:
            resultado["titulo"] = linea[:80]
            break
    if not resultado["titulo"]:
        resultado["titulo"] = texto[:80]

    return resultado


def subir_a_cloudinary(file_bytes, public_id=None):
    """Sube bytes de imagen a Cloudinary y devuelve URL pública."""
    try:
        suffix = ".jpg"
        with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
            tmp.write(file_bytes)
            tmp_path = tmp.name

        params = {
            "resource_type": "image",
            "folder": "casas-campestres",
        }
        if public_id:
            params["public_id"] = public_id

        result = cloudinary.uploader.upload(tmp_path, **params)
        os.unlink(tmp_path)
        url = result.get("secure_url") or result.get("url", "")
        logger.info(f"📤 Imagen subida a Cloudinary: {url}")
        return url
    except Exception as e:
        logger.error(f"Error subiendo a Cloudinary: {e}")
        return None


def transcribir_audio(file_path):
    """Transcribe audio con Whisper local. Convierte a WAV si es necesario."""
    import whisper

    wav_path = file_path
    if not file_path.endswith('.wav'):
        wav_path = file_path + '.wav'
        try:
            subprocess.run(
                ['ffmpeg', '-i', file_path, '-ar', '16000', '-ac', '1',
                 '-c:a', 'pcm_s16le', wav_path, '-y'],
                capture_output=True, check=True
            )
            logger.info(f"🔊 Audio convertido a WAV")
        except Exception as e:
            logger.error(f"Error convirtiendo audio: {e}")
            wav_path = file_path

    model = get_whisper()
    logger.info(f"🧠 Transcribiendo con Whisper '{WHISPER_MODEL}'...")
    result = model.transcribe(wav_path, language='es')
    texto = result.get("text", "").strip()
    logger.info(f"📝 Transcripción: {texto[:120]}...")
    return texto


def enviar_a_api(datos_propiedad):
    """
    Envía la propiedad a la API de Vercel.
    La API recibe un ARRAY de propiedades.
    """
    try:
        # La API espera array: [propiedad1, propiedad2, ...]
        payload = [datos_propiedad]

        headers = {"Content-Type": "application/json"}

        # Si hay token Bearer, lo añade
        if API_BEARER_TOKEN:
            headers["Authorization"] = f"Bearer {API_BEARER_TOKEN}"

        logger.info(f"📡 Enviando a API: {API_URL}")
        logger.info(f"   Payload: {json.dumps(payload, ensure_ascii=False)[:300]}")

        resp = requests.post(
            API_URL,
            json=payload,
            headers=headers,
            timeout=30
        )

        if resp.status_code in (200, 201):
            logger.info(f"✅ API OK: {resp.status_code}")
            try:
                return True, resp.json()
            except:
                return True, resp.text
        else:
            logger.warning(f"⚠️ API: {resp.status_code} - {resp.text[:300]}")
            return False, resp.text

    except Exception as e:
        logger.error(f"❌ Error enviando a API: {e}")
        return False, str(e)


# ===============================================================
#  HANDLERS DE TELEGRAM
# ===============================================================

async def handle_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    """
    Procesa cualquier mensaje: texto, audio/voice o foto.
    """
    chat_id = update.effective_chat.id
    message = update.effective_message

    if not message:
        return

    logger.info(f"📩 Mensaje de chat {chat_id}")

    texto_procesado = ""
    imagenes_urls = []

    # ── 1. TEXTO ──
    if message.text:
        texto_procesado = message.text
        logger.info(f"📝 Texto ({len(texto_procesado)} chars)")

    # ── 2. AUDIO / VOZ ──
    elif message.voice or message.audio:
        file = message.voice or message.audio
        logger.info(f"🎤 Audio ({file.duration}s)")

        file_obj = await file.get_file()
        os.makedirs(TEMP_DIR, exist_ok=True)
        file_path = os.path.join(TEMP_DIR, f"audio_{uuid.uuid4().hex}.ogg")

        await file_obj.download_to_drive(file_path)
        logger.info(f"💾 Descargado: {file_path}")

        texto_procesado = transcribir_audio(file_path)

        try:
            os.remove(file_path)
            wav = file_path + ".wav"
            if os.path.exists(wav):
                os.remove(wav)
        except:
            pass

    # ── 3. FOTO ──
    elif message.photo:
        logger.info(f"🖼️ Foto")
        photo = message.photo[-1]
        caption = message.caption or ""

        file_obj = await photo.get_file()
        file_bytes = await file_obj.download_as_bytearray()

        url = subir_a_cloudinary(bytes(file_bytes), public_id=f"prop_{uuid.uuid4().hex[:12]}")
        if url:
            imagenes_urls.append(url)

        texto_procesado = caption if caption else "Propiedad (foto sin descripción)"

    else:
        logger.info(f"❓ Tipo no soportado: {message}")
        await message.reply_text("❌ Solo acepto texto, audio o foto.")
        return

    if not texto_procesado.strip():
        await message.reply_text("❌ No se pudo extraer texto.")
        return

    # ── Parsear y construir propiedad ──
    datos = parsear_texto(texto_procesado)

    if not datos.get("titulo"):
        datos["titulo"] = "Propiedad desde @capta_bot"

    # Armar objeto para la API (solo campos obligatorios + encontrados)
    propiedad = {
        "id": generar_id(),
        "slug": generar_slug(datos["titulo"]),
        "tipo": datos.get("tipo", "casa_campestre"),
        "titulo": datos["titulo"],
        "descripcion": datos.get("descripcion", texto_procesado),
        "precio_cop": datos.get("precio_cop", 0),
        "municipio": datos.get("municipio", ""),
        "departamento": datos.get("departamento", ""),
        "fecha_publicacion": datetime.now().strftime("%Y-%m-%d"),
        "imagenes": imagenes_urls,
        "motivo_venta": datos.get("motivo_venta", ""),
    }

    # Campos opcionales (solo si se encontraron)
    for campo in ["administracion", "habitaciones", "banos",
                  "area_construida", "entorno", "negociable"]:
        if datos.get(campo) is not None:
            propiedad[campo] = datos[campo]

    logger.info(f"🏠 Propiedad: {json.dumps(propiedad, ensure_ascii=False, indent=2)}")

    # ── Enviar a API ──
    ok, respuesta = enviar_a_api(propiedad)

    if ok:
        await message.reply_text(
            f"✅ ¡Propiedad creada!\n"
            f"🏠 {propiedad['titulo']}\n"
            f"🆔 {propiedad['id']}\n"
            f"📍 {propiedad['municipio'] or 'Sin ubicación'}\n"
            f"💰 ${propiedad['precio_cop']:,}".replace(",", ".")
        )
    else:
        await message.reply_text(
            f"❌ Error al enviar.\n"
            f"{str(respuesta)[:200]}"
        )


async def error_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    logger.error(f"Error: {context.error}", exc_info=True)
    if update and update.effective_message:
        await update.effective_message.reply_text("❌ Error interno. Revisa logs.")


# ===============================================================
#  MAIN
# ===============================================================

def main():
    if not BOT_TOKEN:
        logger.error("❌ BOT_TOKEN no configurado. Crea .env")
        sys.exit(1)

    logger.info("🚀 Bot de propiedades iniciando...")
    logger.info(f"📡 API: {API_URL}")
    logger.info(f"🔑 Bearer Token: {'✓ configurado' if API_BEARER_TOKEN else '✗ NO configurado (fallará si la API lo exige)'}")
    logger.info(f"🤖 Modo: Long Polling")

    app = Application.builder().token(BOT_TOKEN).build()
    app.add_handler(MessageHandler(
        filters.TEXT | filters.VOICE | filters.AUDIO | filters.PHOTO,
        handle_message
    ))
    app.add_error_handler(error_handler)

    logger.info("⏳ Escuchando...")
    app.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()
