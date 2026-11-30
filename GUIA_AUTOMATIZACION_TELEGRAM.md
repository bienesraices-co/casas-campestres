# Automatización de propiedades desde Telegram

Esta guía describe el servicio local que recibe mensajes de `@captabr_bot` y publica propiedades con la API que ya existe en este proyecto. El diseño, la marca y la arquitectura del portfolio se conservan.

## Qué hace

1. Docker consulta Telegram mientras el computador está encendido y conectado a internet. No requiere Cloudflare, puertos abiertos ni una dirección pública para tu computador.
2. El servicio guarda en una base SQLite local los mensajes que ya recibió. El volumen de Docker conserva borradores y mensajes recibidos aunque se reinicie Windows.
3. El texto y la transcripción de voz forman la descripción. Whisper transcribe el audio en el computador, en español y sin enviar el audio a una API de IA de pago.
4. El servicio sube las fotos a Cloudinary. Guarda las URL y los títulos de cada foto junto a la propiedad.
5. Al publicar, envía los datos a `/api/propiedades`. La API existente actualiza `public/propiedades.json` mediante GitHub; la conexión existente entre GitHub y Vercel despliega la nueva versión.

El título de cada foto se guarda en el catálogo como `imagenes_titulos`, en el mismo orden que `imagenes`. El portfolio actual no muestra esos títulos y este flujo no cambia su presentación.

## Cómo preparar una propiedad en Telegram

1. Envía `/nueva` al bot.
2. Envía la descripción escrita o una nota de voz en español. Puedes incluir datos de la tarjeta en líneas `Nombre: valor`, por ejemplo:

   ```text
   Título: Casa campestre en Armenia
   Municipio: Armenia
   Precio COP: 850000000
   Área terreno: 1200
   Área construida: 240
   Habitaciones: 4
   Baños: 3
   Parqueaderos: 2
   Negociable: sí
   Destacada: no
   Descripción:
   Casa rodeada de árboles, con terraza y vista a las montañas.
   ```

   Los campos que reconoce el bot son título, municipio, precio, vereda, departamento, área de terreno, área construida, habitaciones, baños, parqueaderos, entorno, negociable y destacada. Para `Entorno`, usa `condominio` o `independiente`; para `Negociable` y `Destacada`, usa `sí` o `no`. Si no escribes título, municipio o precio, el bot te los preguntará al publicar. El precio se envía en pesos colombianos; se aceptan cifras con puntos o espacios.

3. Envía de una a cinco fotos **una por una**. Añade el título de cada foto en el pie de imagen. Por ejemplo, “Fachada principal” o “Cocina y comedor”.
4. Envía `/publicar`. El bot te confirma cuando la API haya aceptado la propiedad. La publicación queda sujeta al despliegue de Vercel.

Comandos disponibles: `/nueva`, `/publicar`, `/estado`, `/cancelar` y `/id`.

Si cancelas un borrador después de cargar fotos, las copias que ya se subieron a Cloudinary no se eliminan automáticamente.

## Servicios y cuentas

- **Docker Desktop:** ejecuta el bot y conserva sus datos en volúmenes locales. Ya está instalado en tu computador.
- **Telegram Bot API:** recibe los mensajes del bot. No cobra por el uso descrito.
- **faster-whisper:** transcribe audio usando el procesador del computador. Se instala dentro de Docker. El modelo `base` se descarga la primera vez que llega un audio y queda guardado en un volumen.
- **Cloudinary:** almacena las imágenes con las credenciales de tu cuenta gratuita.
- **GitHub y Vercel:** se reutilizan mediante la API y la conexión de despliegue que ya tiene el proyecto.
- **Visual Studio Code:** sirve para editar `.env` y los archivos del flujo; ya está instalado.

No hace falta instalar Python, n8n, SQLite, Cloudflare ni Node.js por separado. El primer armado de Docker necesita conexión a internet para descargar las dependencias. El primer audio también necesita internet para descargar el modelo de transcripción.

## Configuración inicial

### 1. Configura la API existente en Vercel

En el proyecto de Vercel, abre **Settings → Environment Variables** y confirma que estén configuradas para Production:

- `N8N_API_TOKEN`: valor secreto ya generado en `credenciales-automatizacion.env`. Conserva el valor y úsalo para reemplazar esta variable en Vercel.
- `GITHUB_TOKEN`: un token de GitHub con permiso **Contents: Read and write** únicamente para `bienesraices-co/casas-campestres`.
- `GITHUB_REPOSITORY`: `bienesraices-co/casas-campestres`.
- `GITHUB_BRANCH`: `main`.
- `GITHUB_PROPERTIES_PATH`: `public/propiedades.json`.

Después de cambiar variables, vuelve a desplegar el proyecto en Vercel. El token nuevo de GitHub debe actualizarse en la variable `GITHUB_TOKEN` de ese proyecto.

### 2. Crea el archivo local de configuración

En Visual Studio Code, abre la carpeta del proyecto. En el panel de archivos abre `credenciales-automatizacion.env` y completa:

- `TELEGRAM_BOT_TOKEN`: el token de BotFather.
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET`: están en el panel de Cloudinary.
- `SITE_API_TOKEN`: ya queda igual a `N8N_API_TOKEN` en el archivo local. Conserva ambos valores iguales.
- `TELEGRAM_ALLOWED_CHAT_ID`: déjalo vacío por ahora.

El archivo también incluye `GITHUB_TOKEN` y `N8N_API_TOKEN` para que puedas reunir todos los valores en un solo sitio. Docker los deja vacíos dentro del contenedor; usa esos dos valores al actualizar las variables de Vercel.

`credenciales-automatizacion.env` está excluido del repositorio para que esos secretos no se suban a GitHub. No lo renombres ni lo agregues a Git.

### 3. Inicia el contenedor y vincula tu chat

En la terminal de Visual Studio Code, ejecuta:

```powershell
docker compose up -d --build
```

Abre Telegram, entra al chat privado con `@captabr_bot` y envía `/id`. El bot responderá con el número del chat. Cópialo en `TELEGRAM_ALLOWED_CHAT_ID` dentro de `credenciales-automatizacion.env`, guarda el archivo y ejecuta:

```powershell
docker compose up -d --force-recreate
```

Después envía `/start`. Solo el chat configurado podrá crear y publicar propiedades; `/id` queda disponible para completar la vinculación inicial.

## Uso y operación diaria

- Enciende Windows, inicia sesión y espera a que Docker Desktop esté activo. En Docker Desktop, activa la opción para iniciarlo al entrar en Windows.
- El contenedor usa `restart: unless-stopped`; Docker lo vuelve a iniciar cuando arranca el equipo, siempre que Docker Desktop se esté ejecutando.
- El computador debe estar conectado a internet para recibir mensajes, transcribir audios, subir fotos y publicar.
- Para detener el flujo, cierra Docker Desktop o ejecuta `docker compose stop` en la carpeta del proyecto. Para iniciarlo manualmente: `docker compose up -d`.
- Para consultar actividad y errores: `docker compose logs -f telegram-worker`. Pulsa `Ctrl+C` para salir de la vista de registros; el contenedor continúa activo.

La base local persiste en un volumen de Docker llamado `telegram_data`; el modelo de voz queda en `whisper_models`. No borres esos volúmenes si quieres conservar borradores y evitar descargar otra vez el modelo.

## Qué ocurre mientras el computador está apagado

Docker no puede recibir ni guardar mensajes mientras está apagado. Telegram mantiene actualizaciones pendientes durante un máximo de 24 horas; al volver a encender el computador, el bot las consulta y las guarda localmente. Los mensajes que superen ese plazo pueden dejar de estar disponibles. Una vez guardados en SQLite, los borradores permanecen en el computador.

El bot usa consulta periódica (long polling), no webhook. Al iniciar, desactiva el webhook anterior sin descartar actualizaciones pendientes. Si el bot estaba conectado a un flujo de n8n, ese webhook deja de recibir mensajes mientras uses este servicio.

## Costos y límites

El código no usa modelos de IA alojados ni servicios de transcripción de pago. Telegram, Docker, faster-whisper y SQLite no requieren tarjeta. Cloudinary, GitHub y Vercel operan dentro de sus planes y límites gratuitos; no se garantiza que sus cuotas o condiciones permanezcan iguales. Si se supera una cuota, el servicio correspondiente puede limitar las cargas o los despliegues.

Vercel describe Hobby como un plan gratuito para proyectos personales y no comerciales. Como este portfolio puede usarse para anunciar propiedades de un negocio, confirma que el uso actual sea válido para tu cuenta y para sus términos; no puedo garantizar que el despliegue comercial permanezca gratis en Vercel.

La transcripción utiliza CPU y puede tardar, en especial la primera vez que se descarga el modelo. No se ha configurado GPU.
