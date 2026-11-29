# 🏠 Bot de Propiedades — @capta_bot → Web

Bot que escucha los mensajes de @capta_bot, procesa **texto**, **audios** (transcribe con Whisper local) y **fotos** (sube a Cloudinary), y envía las propiedades a la web.

## 🔄 Flujo

```
@capta_bot ──► Bot Python ──POST(Bearer)──► api/propiedades ──► GitHub(public/propiedades.json)
                  │
                  ├─ 📝 Texto  → parsea campos (precio, ubicación, etc.)
                  ├─ 🎤 Audio  → Whisper → texto → parsea
                  └─ 🖼️ Foto   → Cloudinary → URL + caption
```

## 🚀 Inicio rápido con Docker

```bash
# 1. Clonar
git clone https://github.com/bienesraices-co/casas-campestres.git
cd casas-campestres/bot

# 2. Configurar
cp .env.example .env
# Editar .env con tus tokens

# 3. Iniciar
docker compose up -d

# 4. Ver logs
docker compose logs -f
```

## ⚠️ IMPORTANTE: Token Bearer

La API de Vercel requiere un **Bearer token** (N8N_API_TOKEN).
- Si NO lo configuras, las peticiones fallarán con 401.
- Consíguelo en: Variables de Entorno de Vercel → `N8N_API_TOKEN`
- Pónlo en `.env`: `API_BEARER_TOKEN=el_token`

## 🧪 Probar sin Docker

```bash
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
python bot.py
```

## 📁 Estructura

```
bot/
├── bot.py              ← Script principal
├── config.py           ← Config
├── requirements.txt    ← Dependencias
├── Dockerfile          ← Imagen
├── docker-compose.yml  ← Orquestación
├── .env                ← Credenciales (no se sube)
├── .env.example        ← Plantilla
├── .gitignore
└── README.md
```

## 🏷️ IDs de propiedades

El bot genera IDs automáticos: CC-009, CC-010, CC-011...
Si ya hay 8 propiedades en el sitio, el siguiente será CC-009.

## 💰 Costos: Todo gratis

| Componente | Costo |
|---|---|
| Python bot (Docker local) | ✅ $0 |
| Whisper (transcripción local) | ✅ $0 |
| Cloudinary (plan free) | ✅ $0 |
| Telegram API | ✅ $0 |
| Vercel (plan Hobby) | ✅ $0 |
| GitHub | ✅ $0 |
