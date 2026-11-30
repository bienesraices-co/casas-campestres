import asyncio
import json
import logging
import os
import re
import sqlite3
import tempfile
import time
import unicodedata
from contextlib import contextmanager
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

import cloudinary
import cloudinary.uploader
import httpx
from faster_whisper import WhisperModel
from telegram import Update
from telegram.ext import Application, ContextTypes


logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
)
# HTTPX includes request URLs in INFO logs; Telegram bot tokens are part of those URLs.
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("casas-campestres-bot")

DATA_DIR = Path(os.getenv("DATA_DIR", "/data"))
DATA_DIR.mkdir(parents=True, exist_ok=True)
DB_PATH = DATA_DIR / "bot.sqlite3"
BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
ALLOWED_CHAT_ID = os.getenv("TELEGRAM_ALLOWED_CHAT_ID", "").strip()
SITE_API_URL = os.getenv("SITE_API_URL", "").strip()
SITE_API_TOKEN = os.getenv("SITE_API_TOKEN", "").strip()
WHISPER_CACHE = os.getenv("WHISPER_CACHE", "/models")
WHISPER_MODEL_NAME = os.getenv("WHISPER_MODEL", "base")
WHISPER_MODEL = None

cloudinary.config(
    cloud_name=os.getenv("CLOUDINARY_CLOUD_NAME", "").strip(),
    api_key=os.getenv("CLOUDINARY_API_KEY", "").strip(),
    api_secret=os.getenv("CLOUDINARY_API_SECRET", "").strip(),
    secure=True,
)


def db() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH, timeout=30)
    connection.row_factory = sqlite3.Row
    connection.execute("PRAGMA busy_timeout = 30000")
    return connection


@contextmanager
def database():
    connection = db()
    try:
        yield connection
        connection.commit()
    except Exception:
        connection.rollback()
        raise
    finally:
        connection.close()


def initialize_db() -> None:
    with database() as connection:
        connection.execute(
            "CREATE TABLE IF NOT EXISTS drafts ("
            "chat_id INTEGER PRIMARY KEY, draft_id TEXT NOT NULL, data TEXT NOT NULL)"
        )
        connection.execute(
            "CREATE TABLE IF NOT EXISTS telegram_updates ("
            "update_id INTEGER PRIMARY KEY, payload TEXT NOT NULL, processed INTEGER NOT NULL DEFAULT 0, "
            "attempts INTEGER NOT NULL DEFAULT 0)"
        )


def get_draft(chat_id: int):
    with database() as connection:
        row = connection.execute(
            "SELECT draft_id, data FROM drafts WHERE chat_id = ?", (chat_id,)
        ).fetchone()
    if not row:
        return None
    return row["draft_id"], json.loads(row["data"])


def save_draft(chat_id: int, draft_id: str, data: dict) -> None:
    with database() as connection:
        connection.execute(
            "INSERT INTO drafts(chat_id, draft_id, data) VALUES(?, ?, ?) "
            "ON CONFLICT(chat_id) DO UPDATE SET draft_id=excluded.draft_id, data=excluded.data",
            (chat_id, draft_id, json.dumps(data, ensure_ascii=False)),
        )


def delete_draft(chat_id: int) -> None:
    with database() as connection:
        connection.execute("DELETE FROM drafts WHERE chat_id = ?", (chat_id,))


def store_updates(updates: list) -> None:
    with database() as connection:
        connection.executemany(
            "INSERT OR IGNORE INTO telegram_updates(update_id, payload, processed) VALUES(?, ?, 0)",
            [
                (item.update_id, json.dumps(item.to_dict(), ensure_ascii=False, default=json_default))
                for item in updates
            ],
        )


def pending_updates() -> list[sqlite3.Row]:
    with database() as connection:
        return connection.execute(
            "SELECT update_id, payload, attempts FROM telegram_updates "
            "WHERE processed = 0 ORDER BY update_id"
        ).fetchall()


def next_update_offset() -> int:
    with database() as connection:
        row = connection.execute("SELECT MAX(update_id) AS last_id FROM telegram_updates").fetchone()
    return row["last_id"] + 1 if row["last_id"] is not None else 0


def mark_update_processed(update_id: int) -> None:
    with database() as connection:
        connection.execute("UPDATE telegram_updates SET processed = 1 WHERE update_id = ?", (update_id,))


def mark_update_failed(update_id: int) -> int:
    with database() as connection:
        connection.execute(
            "UPDATE telegram_updates SET attempts = attempts + 1 WHERE update_id = ?", (update_id,)
        )
        row = connection.execute(
            "SELECT attempts FROM telegram_updates WHERE update_id = ?", (update_id,)
        ).fetchone()
    return row["attempts"]


def json_default(value):
    if isinstance(value, datetime):
        return int(value.timestamp())
    raise TypeError(f"Value of type {type(value).__name__} is not JSON serializable")


def is_owner(update: Update) -> bool:
    chat = update.effective_chat
    if not chat:
        return False
    if not ALLOWED_CHAT_ID:
        return False
    return str(chat.id) == ALLOWED_CHAT_ID


async def id_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if update.effective_chat and update.message:
        await update.message.reply_text(
            f"El identificador de este chat es: {update.effective_chat.id}\n"
            "Cópialo en TELEGRAM_ALLOWED_CHAT_ID dentro del archivo .env y reinicia Docker."
        )


async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not update.message:
        return
    if not is_owner(update):
        await update.message.reply_text("Para vincular el bot, envía /id y configura el identificador indicado.")
        return
    await update.message.reply_text(
        "Bot listo. Envía /nueva para comenzar una propiedad. "
        "Añade texto o audio, manda de 1 a 5 fotos con un título en el pie y termina con /publicar."
    )


async def new_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not update.message:
        return
    if not is_owner(update):
        await update.message.reply_text("Este bot todavía no está vinculado a tu chat. Envía /id.")
        return
    chat_id = update.effective_chat.id
    if get_draft(chat_id):
        await update.message.reply_text("Ya hay un borrador. Usa /publicar o /cancelar antes de iniciar otro.")
        return
    draft_id = f"TG-{chat_id}-{int(time.time())}"
    save_draft(chat_id, draft_id, {"description": [], "images": [], "image_titles": [], "waiting": None})
    await update.message.reply_text(
        "Borrador iniciado. Envía la descripción como texto o nota de voz. "
        "Después manda de 1 a 5 fotos; escribe el título de cada foto en su pie. "
        "Cuando termines, envía /publicar."
    )


async def cancel_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not update.message or not is_owner(update):
        return
    delete_draft(update.effective_chat.id)
    await update.message.reply_text("Borrador eliminado.")


async def status_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not update.message or not is_owner(update):
        return
    draft = get_draft(update.effective_chat.id)
    if not draft:
        await update.message.reply_text("No hay un borrador abierto. Envía /nueva para empezar.")
        return
    _, data = draft
    await update.message.reply_text(
        f"Borrador: {len(data['images'])} foto(s), "
        f"{'con' if data['description'] else 'sin'} descripción."
    )


def slugify(value: str) -> str:
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", "-", normalized.lower()).strip("-") or "casa-campestre"


async def upload_photo(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    message = update.message
    if not message or not update.effective_chat:
        return
    if not is_owner(update):
        return
    draft = get_draft(update.effective_chat.id)
    if not draft:
        await message.reply_text("Primero inicia un borrador con /nueva.")
        return
    draft_id, data = draft
    if len(data["images"]) >= 5:
        await message.reply_text("Este borrador ya tiene cinco fotos. Usa /publicar o /cancelar.")
        return
    if not all(os.getenv(key, "").strip() for key in (
        "CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"
    )):
        await message.reply_text("Falta completar la configuración de Cloudinary en el archivo .env.")
        return

    photo = message.photo[-1] if message.photo else None
    if not photo:
        return
    title = (message.caption or "").strip()
    if not title:
        await message.reply_text("Escribe el título de esta foto en el pie y vuelve a enviarla.")
        return
    telegram_file = await context.bot.get_file(photo.file_id)
    with tempfile.TemporaryDirectory() as temp_dir:
        local_path = Path(temp_dir) / "property-photo.jpg"
        await telegram_file.download_to_drive(custom_path=local_path)
        result = await asyncio.to_thread(
            cloudinary.uploader.upload,
            str(local_path),
            folder="casas-campestres",
            public_id=f"{draft_id}-{message.message_id}",
            overwrite=True,
            resource_type="image",
        )

    if result["secure_url"] not in data["images"]:
        data["images"].append(result["secure_url"])
        data["image_titles"].append(title)
    save_draft(update.effective_chat.id, draft_id, data)
    await message.reply_text(f"Foto guardada: {title} ({len(data['images'])}/5).")


async def transcribe_voice(file_path: Path) -> str:
    global WHISPER_MODEL
    if WHISPER_MODEL is None:
        WHISPER_MODEL = await asyncio.to_thread(
            WhisperModel,
            WHISPER_MODEL_NAME,
            device="cpu",
            compute_type="int8",
            download_root=WHISPER_CACHE,
        )
    def transcribe() -> str:
        segments, _ = WHISPER_MODEL.transcribe(str(file_path), language="es")
        return " ".join(segment.text.strip() for segment in segments).strip()

    return await asyncio.to_thread(transcribe)


async def audio_message(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    message = update.message
    if not message or not update.effective_chat or not is_owner(update):
        return
    draft = get_draft(update.effective_chat.id)
    if not draft:
        await message.reply_text("Primero inicia un borrador con /nueva.")
        return
    telegram_media = message.voice or message.audio
    if not telegram_media:
        return
    await message.reply_text("Recibí el audio. Lo estoy transcribiendo en este computador.")
    telegram_file = await context.bot.get_file(telegram_media.file_id)
    with tempfile.TemporaryDirectory() as temp_dir:
        audio_path = Path(temp_dir) / "voice.ogg"
        await telegram_file.download_to_drive(custom_path=audio_path)
        try:
            transcription = await transcribe_voice(audio_path)
        except Exception:
            log.exception("Audio transcription failed")
            await message.reply_text("No pude transcribir el audio. Puedes reenviarlo o escribir el texto.")
            return
    if not transcription:
        await message.reply_text("No encontré palabras claras en el audio. Envía otra nota o escribe la descripción.")
        return
    draft_id, data = draft
    description = read_structured_text(data, transcription)
    if description:
        data["description"].append(description)
    save_draft(update.effective_chat.id, draft_id, data)
    await message.reply_text(f"Transcripción añadida a la descripción:\n\n{transcription}")


def parse_number(value: str):
    match = re.search(r"\d[\d.,]*", value)
    if not match:
        return None

    number = match.group(0)
    if "," in number and "." in number:
        if number.rfind(",") > number.rfind("."):
            number = number.replace(".", "").replace(",", ".")
        else:
            number = number.replace(",", "")
    elif "," in number:
        number = number.replace(",", ".")
    elif "." in number and len(number.rsplit(".", 1)[-1]) == 3:
        number = number.replace(".", "")

    try:
        return float(number)
    except ValueError:
        return None


def parse_price(value: str):
    amount = parse_number(value)
    if amount is None:
        return None

    normalized = normalize_label(value)
    says_millions = bool(re.search(r"\b(millon|millones|m|mm)\b", normalized))
    if says_millions or amount < 1_000_000:
        amount *= 1_000_000
    return int(round(amount))


def normalize_label(value: str) -> str:
    value = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode("ascii")
    return re.sub(r"[^a-z0-9]+", " ", value.lower()).strip()


FIELD_LABELS = {
    "titulo": "title",
    "titulo propiedad": "title",
    "municipio": "municipality",
    "ciudad": "municipality",
    "precio": "price",
    "precio cop": "price",
    "vereda": "vereda",
    "departamento": "departamento",
    "area terreno": "area_terreno",
    "area lote": "area_terreno",
    "area construida": "area_construida",
    "habitaciones": "habitaciones",
    "alcobas": "habitaciones",
    "banos": "banos",
    "parqueaderos": "parqueaderos",
    "garajes": "parqueaderos",
    "entorno": "entorno",
    "negociable": "negociable",
    "destacada": "destacada",
    "descripcion": "description_line",
}


def read_structured_text(data: dict, text: str) -> str:
    description_lines = []
    for line in text.splitlines():
        match = re.match(r"^\s*([^:]{2,40})\s*:\s*(.*?)\s*$", line)
        if not match:
            description_lines.append(line)
            continue
        field = FIELD_LABELS.get(normalize_label(match.group(1)))
        value = match.group(2).strip()
        if not field or not value:
            description_lines.append(line)
            continue
        if field == "description_line":
            description_lines.append(value)
        elif field in ("title", "municipality", "vereda", "departamento", "entorno"):
            data[field] = value
        elif field in ("negociable", "destacada"):
            answer = normalize_label(value)
            if answer in ("si", "true", "yes"):
                data[field] = True
            elif answer in ("no", "false"):
                data[field] = False
        elif field == "price":
            parsed = parse_price(value)
            if parsed is not None:
                data[field] = parsed
        else:
            parsed = parse_number(value)
            if parsed is not None:
                data[field] = int(parsed) if field in ("habitaciones", "banos", "parqueaderos") else parsed
    return "\n".join(description_lines).strip()


async def finish_publish(update: Update, context: ContextTypes.DEFAULT_TYPE, chat_id: int, draft_id: str, data: dict) -> None:
    if not data["images"]:
        await update.message.reply_text("Añade al menos una foto antes de publicar.")
        return
    if len(data["images"]) > 5:
        await update.message.reply_text("Una propiedad puede tener máximo cinco fotos.")
        return
    if not data["description"]:
        await update.message.reply_text("Añade una descripción por texto o audio antes de publicar.")
        return

    for field, question in (
        ("title", "¿Cuál es el título de la propiedad?"),
        ("municipality", "¿En qué municipio está?"),
        ("price", "¿Cuál es el precio en millones? Envía 750 para $750.000.000, o el valor completo en pesos."),
    ):
        if not data.get(field):
            data["waiting"] = field
            save_draft(chat_id, draft_id, data)
            await update.message.reply_text(question)
            return

    if not SITE_API_URL or not SITE_API_TOKEN:
        await update.message.reply_text("Falta configurar SITE_API_URL o SITE_API_TOKEN en .env.")
        return

    title = data["title"].strip()
    property_record = {
        "id": draft_id,
        "slug": f"{slugify(title)}-{draft_id.lower()}",
        "tipo": "casa_campestre",
        "titulo": title,
        "descripcion": "\n\n".join(data["description"]).strip(),
        "precio_cop": int(data["price"]),
        "negociable": data.get("negociable", False),
        "destacada": data.get("destacada", False),
        "municipio": data["municipality"].strip(),
        "imagenes": data["images"],
        "imagenes_titulos": data["image_titles"],
        "fecha_publicacion": datetime.now(ZoneInfo("America/Bogota")).date().isoformat(),
    }
    for optional_field in (
        "vereda", "departamento", "area_terreno", "area_construida", "habitaciones",
        "banos", "parqueaderos", "entorno",
    ):
        if data.get(optional_field) is not None:
            property_record[optional_field] = data[optional_field]

    try:
        async with httpx.AsyncClient(timeout=45) as client:
            response = await client.post(
                SITE_API_URL,
                json=property_record,
                headers={"Authorization": f"Bearer {SITE_API_TOKEN}"},
            )
        if response.status_code >= 400:
            log.error("Site API returned %s: %s", response.status_code, response.text[:500])
            await update.message.reply_text(
                f"El sitio rechazó la publicación (HTTP {response.status_code}). "
                "El borrador sigue guardado; corrige la configuración o inténtalo con /publicar."
            )
            return
    except Exception:
        log.exception("Could not send property to site API")
        await update.message.reply_text("No pude conectar con el sitio. El borrador quedó guardado; intenta /publicar otra vez.")
        return

    delete_draft(chat_id)
    await update.message.reply_text(
        f"Propiedad publicada. El sitio iniciará el despliegue automático.\n"
        f"Título: {title}\nMunicipio: {property_record['municipio']}"
    )


async def publish_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if not update.message or not update.effective_chat or not is_owner(update):
        return
    draft = get_draft(update.effective_chat.id)
    if not draft:
        await update.message.reply_text("No hay un borrador abierto. Envía /nueva.")
        return
    await finish_publish(update, context, update.effective_chat.id, draft[0], draft[1])


async def text_message(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    message = update.message
    if not message or not update.effective_chat or not is_owner(update):
        return
    draft = get_draft(update.effective_chat.id)
    if not draft:
        await message.reply_text("Para empezar una publicación, envía /nueva.")
        return
    draft_id, data = draft
    text = (message.text or "").strip()
    waiting = data.get("waiting")
    if waiting == "title":
        data["title"] = text
        data["waiting"] = None
    elif waiting == "municipality":
        data["municipality"] = text
        data["waiting"] = None
    elif waiting == "price":
        price = parse_price(text)
        if price is None:
            await message.reply_text("No pude leer el precio. Envíalo en millones (750 = $750.000.000) o como valor completo en pesos.")
            return
        data["price"] = price
        data["waiting"] = None
    else:
        description = read_structured_text(data, text)
        if description:
            data["description"].append(description)
    save_draft(update.effective_chat.id, draft_id, data)
    if waiting is not None:
        await finish_publish(update, context, update.effective_chat.id, draft_id, data)
    else:
        await message.reply_text("Texto añadido al borrador. Cuando termines, envía /publicar.")


async def unknown_message(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    if update.message and is_owner(update):
        await update.message.reply_text("Formato no reconocido. Usa /nueva, /publicar, /estado o /cancelar.")


async def process_update(application: Application, payload: str) -> None:
    update = Update.de_json(json.loads(payload), application.bot)
    message = update.message
    if not message:
        return
    context = type("BotContext", (), {"bot": application.bot})()
    command = ""
    if message.text and message.text.startswith("/"):
        command = message.text.split(maxsplit=1)[0].split("@", maxsplit=1)[0].lower()
    commands = {
        "/id": id_command,
        "/start": start_command,
        "/nueva": new_command,
        "/publicar": publish_command,
        "/cancelar": cancel_command,
        "/estado": status_command,
    }
    if command in commands:
        await commands[command](update, context)
    elif message.text and message.text.startswith("/"):
        await unknown_message(update, context)
    elif message.photo:
        await upload_photo(update, context)
    elif message.voice or message.audio:
        await audio_message(update, context)
    elif message.text:
        await text_message(update, context)
    else:
        await unknown_message(update, context)


async def process_pending_updates(application: Application) -> None:
    for row in pending_updates():
        try:
            await process_update(application, row["payload"])
            mark_update_processed(row["update_id"])
        except Exception:
            log.exception("Telegram update %s remains queued for retry", row["update_id"])
            attempts = mark_update_failed(row["update_id"])
            if attempts >= 3:
                mark_update_processed(row["update_id"])
                if ALLOWED_CHAT_ID:
                    await application.bot.send_message(
                        chat_id=int(ALLOWED_CHAT_ID),
                        text=(
                            "No pude procesar uno de tus mensajes después de tres intentos. "
                            "Reenvía ese texto, audio o foto para continuar."
                        ),
                    )
                continue
            await asyncio.sleep(5)
            break


async def run_bot() -> None:
    application = Application.builder().token(BOT_TOKEN).build()
    await application.initialize()
    try:
        # Keep Telegram's pending messages and switch the bot to long polling.
        await application.bot.delete_webhook(drop_pending_updates=False)
        while True:
            try:
                await process_pending_updates(application)
                updates = await application.bot.get_updates(
                    offset=next_update_offset(),
                    timeout=50,
                    read_timeout=60,
                    allowed_updates=Update.ALL_TYPES,
                )
                if updates:
                    # Store the batch before the following request acknowledges it to Telegram.
                    store_updates(updates)
            except Exception:
                log.exception("Telegram polling or local processing failed; retrying in 5 seconds")
                await asyncio.sleep(5)
    finally:
        await application.shutdown()


def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError("TELEGRAM_BOT_TOKEN falta en el archivo .env")
    initialize_db()
    if not ALLOWED_CHAT_ID:
        log.warning("TELEGRAM_ALLOWED_CHAT_ID is empty; only /id can be used until configured")
    asyncio.run(run_bot())


if __name__ == "__main__":
    main()
