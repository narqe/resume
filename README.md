# Chat de perfil profesional · Joel Acef

Chat interactivo hecho con **Next.js (App Router) + React + TypeScript** para que los recruiters conozcan el perfil de Joel: experiencia, stack, liderazgo, estudios, idiomas y contacto. Funciona en español e inglés.

## Cómo funciona

- **Sin IA generativa ni APIs externas.** El asistente detecta la intención de la pregunta por palabras clave y arma la respuesta a partir de `data/profile.ts`. Es rápido, gratuito y no inventa nada: si algo no figura en el CV, lo dice.
- **Sabe responder:** experiencia (general y por empresa), años de trayectoria, stack, «¿sabe X?» sobre cualquier tecnología, enfoque AI First y herramientas de IA, Stepwise (Glob.AI), liderazgo y Scrum, accesibilidad (A11Y), diseño, estudios, idiomas, ubicación/disponibilidad, contacto y descarga del CV.
- **Comparar con una búsqueda laboral:** el recruiter pega la descripción del puesto y el chat indica qué tecnologías coinciden con el CV, cuáles son afines y cuáles no figuran.
- **Accesible:** enlace para saltar al chat, landmarks y etiquetas semánticas, foco visible, navegación por teclado, controles táctiles amplios, textos alternativos y etiquetas para lectores de pantalla, soporte de `prefers-reduced-motion` y colores de alto contraste del sistema.

## Empezar

Requiere Node.js 18.18 o superior.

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

**Mantenimiento:** los textos de interfaz por idioma están agrupados en `UI` dentro de `components/Chat.tsx`; se reutilizan componentes para enlaces, chips y texto enriquecido, y los estilos comparten tokens CSS.

**CV descargable:** reemplaza `public/Joel_Acef_CV.pdf` por la versión más reciente. Ten en cuenta que será público una vez desplegado el sitio (incluye email y teléfono).

**Agregar un tema nuevo:** en `lib/engine.ts` suma un id a `IntentId`, su entrada en `INTENTS` (palabras clave sin tildes, en minúsculas; `$` al final = palabra completa), su texto de chip en `CHIPS` y un caso en `build`.

## Estructura

```
app/            layout, página y estilos globales
components/     Chat.tsx (interfaz)
data/           profile.ts (tu información)
lib/            engine.ts (motor de respuestas)
public/         CV en PDF
```

## Despliegue

Lo más simple es [Vercel](https://vercel.com): importa el repositorio y despliega, sin variables de entorno.

## Evolución opcional

Si más adelante quieres respuestas en lenguaje libre, puedes reemplazar `reply()` por una llamada a una ruta `app/api/chat/route.ts` que consulte un modelo de lenguaje usando `data/profile.ts` como contexto. Conviene mantener la regla de responder solo con lo que figura en el CV.
