# Chat de perfil profesional · Joel Acef

Chat interactivo hecho con **Next.js (App Router) + React + TypeScript** para que los recruiters conozcan el perfil de Joel: experiencia, stack, liderazgo, estudios, idiomas y contacto. Funciona en español e inglés.

## Cómo funciona

- **Sin IA generativa ni APIs externas.** El asistente detecta la intención de la pregunta por palabras clave y arma la respuesta a partir de `data/profile.ts`. Es rápido, gratuito y no inventa nada: si algo no figura en el CV, lo dice.
- **Sabe responder:** experiencia (general y por empresa), años de trayectoria, stack, «¿sabe X?» sobre cualquier tecnología, enfoque AI First y herramientas de IA, Stepwise (Glob.AI), liderazgo y Scrum, accesibilidad (A11Y), diseño, estudios, idiomas, ubicación/disponibilidad, contacto y descarga del CV.
- **Comparar con una búsqueda laboral:** el recruiter pega la descripción del puesto y el chat indica qué tecnologías coinciden con el CV, cuáles son afines y cuáles no figuran.
- **Accesibilidad (buenas prácticas WCAG 2.2 AA):** enlace para saltar al chat, landmarks y etiquetas semánticas, foco visible, navegación por teclado, objetivos táctiles de al menos 44 px, contraste revisado, idioma anunciado correctamente, textos alternativos, soporte de `prefers-reduced-motion` y colores de alto contraste del sistema. Es una base de accesibilidad, no una certificación de conformidad.

## Empezar

Requiere Node.js 22 o superior (`nvm use` selecciona la versión del archivo `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:3000
```

```bash
npm run build    # build de producción
npm run start    # sirve el build
```

## Personalizar

Todo el contenido está en **`data/profile.ts`**:

| Qué | Dónde |
| --- | --- |
| Datos de contacto, links, resumen | `profile` |
| Empresas y descripciones | `jobs` |
| Estudios | `education` |
| Stack agrupado | `skillGroups` |
| Tecnologías que reconoce / compara | `skillCatalog` y `missingTech` |
| Perfil AI First, experiencia con IA y Stepwise | `profile.about`, `jobs[].aiApproach` y `skillGroups` |

**Datos que el CV no tiene** (disponibilidad, expectativa salarial, modalidad de trabajo): descomenta y completa `availability`, `salary` y `workModel` al final de `profile`. Mientras estén vacíos, el chat deriva esas consultas a tu contacto directo.

**Estilo:** interfaz responsive de tarjetas limpias, con la paleta terracota/durazno del sitio, y tipografías Inter y Ubuntu vía `next/font/google`. Los tokens de color, espaciado y radios se centralizan al inicio de `app/globals.css`. La foto del panel es `public/foto.jpg`.

**Mantenimiento:** i18next y react-i18next administran las traducciones de interfaz en `i18n/resources.ts`. El motor conversacional mantiene las respuestas bilingües en `lib/engine.ts` y `data/profile.ts`; los componentes reutilizables comparten enlaces, chips y texto enriquecido.

**CV descargable:** reemplaza `public/Joel_Acef_CV.pdf` por la versión más reciente. Ten en cuenta que será público una vez desplegado el sitio (incluye email y teléfono).

**Actualizar el perfil desde el CV:** el actualizador extrae el PDF localmente y traduce descripciones entre español e inglés con modelos Marian ejecutados en el equipo usando Transformers.js. No envía el CV a una API de traducción. En el primer uso, descarga los modelos públicos necesarios y los almacena en `.cache/translation` (ignorados por Git); después se pueden usar sin conexión mientras la caché esté disponible. `i18n` gestiona las traducciones de la interfaz; la traducción de texto libre del PDF la realiza el modelo local.

```bash
npm run profile:update -- --dry-run
```

El modo `--dry-run` tampoco modifica el perfil, pero sí puede descargar y ejecutar el modelo de traducción si aún no está en caché.

Para aplicar los cambios:

```bash
npm run profile:update
```

El comando usa `public/Joel_Acef_CV.pdf` por defecto; también acepta otro PDF:

```bash
npm run profile:update -- /ruta/al/resume.pdf
```

Actualiza períodos, ubicaciones, cargos y descripciones de empleos ya existentes, títulos y períodos de estudio, contacto detectado sin ambigüedades y herramientas reconocidas en el resumen. Las traducciones automáticas deben revisarse antes de publicar; el contenido que no se pueda asociar con seguridad se conserva y se reporta para revisión manual. La extracción admite hasta 20 MB y 30 páginas. Revisa los cambios con `git diff` y ejecuta `npm run typecheck` antes de publicarlos. Si el PDF fuente también es el CV descargable, reemplaza `public/Joel_Acef_CV.pdf` por la versión más reciente.

Los modelos descargados no se incluyen en Git ni se necesitan para compilar o servir el chat.

**Agregar un tema nuevo:** en `lib/engine.ts` suma un id a `IntentId`, su entrada en `INTENTS` (palabras clave sin tildes, en minúsculas; `$` al final = palabra completa), su texto de chip en `CHIPS` y un caso en `build`.

## Estructura

```
app/            layout, página y estilos globales
components/     Chat.tsx (interfaz)
data/           profile.ts (tu información)
i18n/           recursos ES/EN e inicialización de i18next
lib/            engine.ts (motor de respuestas)
public/         CV en PDF
scripts/        extracción, traducción local y actualización segura del perfil
```

## Despliegue

Lo más simple es [Vercel](https://vercel.com): importa el repositorio y despliega, sin variables de entorno.

## Evolución opcional

Si más adelante quieres respuestas en lenguaje libre, puedes reemplazar `reply()` por una llamada a una ruta `app/api/chat/route.ts` que consulte un modelo de lenguaje usando `data/profile.ts` como contexto. Conviene mantener la regla de responder solo con lo que figura en el CV.
