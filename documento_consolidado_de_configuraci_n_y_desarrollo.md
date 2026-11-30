# Resumen Consolidado de Desarrollo y Automatización: Bienes Raíces (Real Estate Tech)

**Usuario / Negocio:** Carlos (Eje Hábitat / Bienes Raíces)  
**Asistente Virtual:** Niki  
**Dominio / URL Principal:** [https://ejehabitat.online](https://ejehabitat.online)  
**Proyecto Base Inicial:** Casas Campestres (`casas-campestres`)  
**Despliegue en Vercel:** [https://casas-campestres-co.vercel.app/](https://casas-campestres-co.vercel.app/)  
**Repositorio GitHub:** `bienesraices-co/casas-campestres`  
**Correo de Contacto:** `ejehabitat.online@gmail.com`  
**Contacto Directo WhatsApp:** `+573122977712`

---

## 1. Perfiles Públicos y Configuraciones Base

### GitHub (`bienesraices-co`)
- **Name:** Carlos | Bienes Raíces & Real Estate Tech
- **Public email:** `ejehabitat.online@gmail.com`
- **Bio:** Desarrollo de soluciones tecnológicas para el sector inmobiliario 🏢 | Automatización & IA para venta de propiedades 🤖
- **URL:** [https://ejehabitat.online](https://ejehabitat.online)
- **Company:** Eje Hábitat / Bienes Raíces
- **Location:** Eje Cafetero, Colombia

### Vercel (`niki-real-estate` / `bienesraices-co`)
- **Name:** Carlos | Bienes Raíces & Real Estate Tech
- **Username:** `bienesraices-co`
- **Bio:** Despliegue de sitios web e inteligencia artificial para la venta de propiedades 🏢🤖
- **Website:** [https://ejehabitat.online](https://ejehabitat.online)
- **Vinculación:** Conectado directamente con la cuenta de GitHub `bienesraices-co`.

---

## 2. Arquitectura General del Sistema

El portfolio mantiene su arquitectura actual. La automatización nueva reemplaza n8n con un bot propio que corre en Docker en el computador del usuario, consulta Telegram mediante long polling y entrega las propiedades a la API existente del proyecto.

```
[Telegram en el celular] -> [Bot Docker en el computador]
                              | texto / Whisper local / fotos
                              v
                         [Cloudinary]
                              |
                              v
              [API existente -> GitHub -> Vercel]
                  (public/propiedades.json)
```

### Flujo Operativo Paso a Paso:
1. En Telegram, se inicia un borrador con `/nueva` y se envían el texto o una nota de voz, además de una a cinco fotos con título en el pie de cada una.
2. Docker conserva en SQLite local las actualizaciones ya recibidas. Whisper transcribe el audio en español en el computador; no se llama a un LLM de pago.
3. Las fotos se suben a Cloudinary. El bot conserva sus URL y títulos en el borrador.
4. Con `/publicar`, el bot solicita los datos obligatorios que falten y envía la propiedad a `/api/propiedades`.
5. La API existente actualiza el archivo de propiedades en GitHub. La integración existente de GitHub con Vercel publica el nuevo catálogo.

No se usa n8n, webhook ni Cloudflare Tunnel. Si el computador está apagado, Telegram conserva las actualizaciones pendientes como máximo 24 horas; Docker solo puede guardarlas localmente después de recibirlas.

---

## 3. Configuración del Proyecto Frontend (Vite + React / Next.js)

### Archivos de Configuración y Tipos (`src/types/property.ts`)
```typescript
export type Language = 'es' | 'en';
export type EnvironmentType = 'condominio' | 'independiente';
export type AgeFilter = 'all' | 'nueva' | '2_a_10' | 'mas_de_10';
export type SortOption = 'recent' | 'price_asc' | 'price_desc' | 'area_desc';

export interface RawProperty {
  id: string;
  slug: string;
  tipo: string;
  titulo: string;
  titulo_en?: string | null;
  descripcion?: string | null;
  descripcion_en?: string | null;
  precio_cop: number;
  negociable?: boolean | null;
  destacada?: boolean | null;
  municipio: string;
  vereda?: string | null;
  departamento?: string | null;
  entorno?: EnvironmentType | string | null;
  area_terreno?: number | null;
  area_construida?: number | null;
  habitaciones?: number | null;
  banos?: number | null;
  parqueaderos?: number | null;
  antiguedad_anos?: number | null;
  administracion?: number | null;
  tiene_avaluo?: boolean | null;
  avaluo_valor?: number | null;
  estrato?: number | null;
  unidades_conjunto?: number | null;
  lotes_totales?: number | null;
  fuentes_agua?: string[] | string | null;
  topografia?: string | null;
  servicios_publicos?: string[] | null;
  amenidades?: string[] | null;
  imagenes?: string[] | null;
  motivo_venta?: string | null;
  motivo_venta_en?: string | null;
  proposito_construccion?: string | null;
  proposito_construccion_en?: string | null;
  fecha_publicacion?: string | null;
}

export interface CountryHouseProperty extends RawProperty {
  id: string;
  slug: string;
  tipo: 'casa_campestre';
  titulo: string;
  precio_cop: number;
  municipio: string;
  imagenes: string[];
  amenidades: string[];
  servicios_publicos: string[];
}
```

### Servicio de Carga y Normalización (`src/services/propertiesService.ts`)
- Incluye soporte para URL configurable mediante la variable `VITE_PROPERTIES_JSON_URL` (con fallback a `/propiedades.json`).
- Aplica limpieza, tipos seguros y filtrado estricto (`tipo === 'casa_campestre'`).
- Mantiene datos embebidos de prueba (`MOCK_RAW_PROPERTIES`) en caso de fallo en la red o JSON no alcanzable.

---

## 4. API Route de Ingesta (`/api/propiedades.ts` / `/api/propiedades.js`)

Endpoint ya presente en el proyecto. Recibe cargas `POST` del bot local y actualiza el catálogo en GitHub:

### Variables de Entorno en Vercel (Settings > Environment Variables - Production):
- `N8N_API_TOKEN`: nombre histórico de la variable Bearer que valida la API. El bot local usa el mismo valor como `SITE_API_TOKEN`.
- `GITHUB_TOKEN`: Fine-grained Personal Access Token con permiso de lectura y escritura en *Contents*.
- `GITHUB_REPOSITORY`: `bienesraices-co/casas-campestres`
- `GITHUB_BRANCH`: `main`
- `GITHUB_PROPERTIES_PATH`: `public/propiedades.json`

---

## 5. Automatización local de Telegram

El servicio nuevo está en `telegram-worker/` y se inicia con `docker-compose.yml`. No abre puertos y no necesita Cloudflare: consulta Telegram mediante long polling.

1. Completar el archivo local `credenciales-automatizacion.env` con el token vigente de `@captabr_bot`, las credenciales de Cloudinary y los valores que deben guardarse en Vercel. Este archivo está excluido de Git.
2. Ejecutar `docker compose up -d --build` desde PowerShell, en la carpeta del proyecto.
3. Iniciar Telegram con `/id`, guardar el identificador recibido en `credenciales-automatizacion.env` y recrear el contenedor con `docker compose up -d --force-recreate`.
4. Enviar `/nueva`, aportar descripción en texto o audio y fotos tituladas, y terminar con `/publicar`.

SQLite conserva las actualizaciones recibidas y los borradores en un volumen local de Docker. Whisper transcribe audios en el computador. La primera compilación descarga dependencias y el primer audio descarga el modelo; ambos pasos necesitan internet.

Los nombres `N8N_API_TOKEN` y los archivos existentes de la API se conservan para no alterar la arquitectura del portfolio. Ya no se necesita instalar ni ejecutar n8n.

---

## 6. Prompt de Generación Visual en Google AI Studio

Para mantener un estándar estético moderno e inmobiliario SaaS en todos los nuevos portales:

### System Instructions:
> Eres un ingeniero frontend senior y diseñador UI/UX especializado en plataformas inmobiliarias de alto nivel y diseño web moderno. Priorizas interfaces limpias, tipografía legible, jerarquía visual clara, amplio espacio en blanco, microinteracciones sutiles y diseño mobile-first. Escribes código modular, bien tipado, mantenible y sin elementos decorativos innecesarios ni plantillas genéricas sobrecargadas.

### Elementos Obligatorios del Layout:
1. **Header:** Barra superior con logo, selector de idioma (ES / EN) y botón de contacto.
2. **KPIs / Métricas:** Contador dinámico del total de inmuebles disponibles, rangos de precio y municipios.
3. **Filtros Avanzados:** Por municipio, rango de precio (slider), habitaciones, baños, entorno (condominio vs. independiente), antigüedad, avalúo y cuota de administración.
4. **Tarjetas de Propiedad (Grid):** Renderizado condicional estricto. Si un dato es `null` o vacío, **nunca** muestra etiquetas vacías, 'N/A' ni espacios rotos. Muestra precios en COP y equivalencia calculada en USD.
5. **Modal de Detalle:** Galería de fotos, datos técnicos y **sección obligatoria final** con "Motivo de Venta" y "Propósito de Construcción".
6. **Boton CTA Flotante:** Enlace directo a WhatsApp `+573122977712` prellenando el título e ID/Slug de la propiedad.
7. **Navegación Cruzada (Footer):** Enlaces visuales a otros catálogos de la red (Lotes VIS, Fincas Agropecuarias, Bodegas Industriales, Locales/Oficinas).

---

## 7. Solución de Errores Comunes Identificados

| Error / Síntoma | Causa posible | Qué revisar |
| :--- | :--- | :--- |
| El bot no responde | Token local incorrecto o contenedor detenido. | Revisar `TELEGRAM_BOT_TOKEN` en `.env` y consultar `docker compose logs -f telegram-worker`. |
| Conflicto al consultar Telegram | Sigue activo el webhook anterior o hay otra instancia usando el bot. | Detener la automatización anterior y dejar una sola instancia del bot. El nuevo servicio elimina el webhook al iniciar, conservando las actualizaciones pendientes. |
| API devuelve `401` o `503` | `SITE_API_TOKEN` no coincide con `N8N_API_TOKEN`, o falta una variable en Vercel. | Confirmar los nombres y valores en `.env` y Vercel; volver a desplegar después de cambiar una variable. |
| API no actualiza GitHub | Token de GitHub viejo, revocado o sin permiso de escritura del contenido del repositorio. | Actualizar `GITHUB_TOKEN` en Vercel con el token vigente, revisar `Contents: Read and write` y volver a desplegar. |
| Fotos no llegan a Cloudinary | Credenciales incorrectas o sin completar. | Revisar `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` y `CLOUDINARY_API_SECRET` en `.env`. |
| Actualizaciones antiguas no aparecen | Telegram conserva actualizaciones solo hasta 24 horas mientras el bot está apagado. | Encender el computador y el contenedor antes de que venza ese plazo. |
