/**
 * Motor de respuestas del chat.
 *
 * No usa ningún modelo de lenguaje ni servicios externos: detecta la intención
 * del recruiter por palabras clave (español e inglés) y arma la respuesta con
 * los datos de data/profile.ts. Así el chat es rápido, gratuito y nunca
 * inventa información que no esté en el CV.
 */

import {
  education,
  jobs,
  missingTech,
  profile,
  skillCatalog,
  skillGroups,
  type CatalogItem,
  type Job,
  type L10n,
  type Lang,
  type MissingItem,
} from "@/data/profile";

/* ------------------------------------------------------------------ */
/* Tipos públicos                                                      */
/* ------------------------------------------------------------------ */

export type IntentId =
  | "greeting"
  | "about"
  | "experience"
  | "current"
  | "years"
  | "globant"
  | "ai"
  | "stepwise"
  | "jssoftware"
  | "mendel"
  | "bitlogic"
  | "trompo"
  | "criterionet"
  | "earlycareer"
  | "stack"
  | "accessibility"
  | "design"
  | "leadership"
  | "education"
  | "languages"
  | "contact"
  | "availability"
  | "whyhire"
  | "jdmatch"
  | "cv"
  | "thanks"
  | "bye"
  | "help"
  | "identity";

export interface Suggestion {
  label: string;
  intent: IntentId;
}

export interface ReplyLink {
  label: string;
  href: string;
}

export interface Reply {
  text: string;
  suggestions: Suggestion[];
  links?: ReplyLink[];
}

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

export function normalize(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/\b(next|node|vue|nuxt)[.\s]?js\b/g, "$1js")
    .replace(/\breact[.\s]?js\b/g, "react")
    .replace(/[^a-z0-9+#]+/g, " ")
    .trim();
}

/** Un keyword terminado en "$" debe coincidir con la palabra completa. */
function hasKeyword(padded: string, keyword: string): boolean {
  const exact = keyword.endsWith("$");
  const word = exact ? keyword.slice(0, -1) : keyword;
  return padded.includes(" " + word + (exact ? " " : ""));
}

function pick(lang: Lang, es: string, en: string): string {
  return lang === "es" ? es : en;
}

function bullets(items: string[]): string {
  return items.map((item) => "- " + item).join("\n");
}

/** "a, b ni c" (es, para frases negativas) / "a, b or c" (en). */
function joinNone(lang: Lang, items: string[]): string {
  if (items.length <= 1) {
    return items.join("");
  }
  const last = items[items.length - 1];
  return items.slice(0, -1).join(", ") + pick(lang, " ni ", " or ") + last;
}

function fullYearsSince(year: number, month: number, now: Date = new Date()): number {
  let years = now.getFullYear() - year;
  if (now.getMonth() + 1 < month) years -= 1;
  return Math.max(years, 0);
}

function contactLinks(lang: Lang): ReplyLink[] {
  return [
    { label: pick(lang, "Escribir un email", "Send an email"), href: "mailto:" + profile.email },
    { label: "LinkedIn", href: profile.links.linkedin },
    { label: pick(lang, "Sitio personal", "Personal site"), href: profile.links.website },
    { label: "Behance", href: profile.links.behance },
  ];
}

/* ------------------------------------------------------------------ */
/* Chips de sugerencia                                                 */
/* ------------------------------------------------------------------ */

const CHIPS: Record<IntentId, L10n> = {
  greeting: { es: "Saludar", en: "Say hello" },
  about: { es: "Perfil AI First", en: "AI-first profile" },
  experience: { es: "Ver su experiencia", en: "See his experience" },
  current: { es: "¿Dónde trabaja hoy?", en: "Where does he work now?" },
  years: { es: "Años de experiencia", en: "Years of experience" },
  globant: { es: "Globant", en: "Globant" },
  ai: { es: "Herramientas de IA", en: "AI tools" },
  stepwise: { es: "Stepwise (Glob.AI)", en: "Stepwise (Glob.AI)" },
  jssoftware: { es: "JS Software", en: "JS Software" },
  mendel: { es: "Mendel", en: "Mendel" },
  bitlogic: { es: "BITLOGIC", en: "BITLOGIC" },
  trompo: { es: "Trompo Agencia", en: "Trompo Agencia" },
  criterionet: { es: "CriterioNet", en: "CriterioNet" },
  earlycareer: { es: "Sus inicios", en: "Early career" },
  stack: { es: "Stack técnico", en: "Tech stack" },
  accessibility: { es: "Accesibilidad (A11Y)", en: "Accessibility (A11Y)" },
  design: { es: "Perfil de diseño", en: "Design background" },
  leadership: { es: "Liderazgo y Scrum", en: "Leadership & Scrum" },
  education: { es: "Estudios", en: "Education" },
  languages: { es: "Idiomas", en: "Languages" },
  contact: { es: "Contactar a Joel", en: "Contact Joel" },
  availability: { es: "Disponibilidad y modalidad", en: "Availability & work setup" },
  whyhire: { es: "¿Por qué Joel?", en: "Why Joel?" },
  jdmatch: { es: "Comparar con una búsqueda", en: "Match with a job post" },
  cv: { es: "Descargar CV", en: "Download CV" },
  thanks: { es: "Gracias", en: "Thanks" },
  bye: { es: "Chau", en: "Bye" },
  help: { es: "¿Qué puedo preguntar?", en: "What can I ask?" },
  identity: { es: "¿Eres un bot?", en: "Are you a bot?" },
};

export function suggestion(intent: IntentId, lang: Lang): Suggestion {
  return { intent, label: CHIPS[intent][lang] };
}

function chips(ids: IntentId[], lang: Lang): Suggestion[] {
  return ids.map((id) => suggestion(id, lang));
}

const FOLLOW_UPS: Partial<Record<IntentId, IntentId[]>> = {
  about: ["ai", "experience", "stack", "contact"],
  experience: ["globant", "jssoftware", "mendel", "bitlogic", "earlycareer"],
  current: ["ai", "accessibility", "experience", "contact"],
  years: ["experience", "stack", "leadership", "contact"],
  globant: ["ai", "stepwise", "accessibility", "contact"],
  ai: ["stepwise", "globant", "stack", "contact"],
  stepwise: ["ai", "globant", "stack", "whyhire"],
  jssoftware: ["leadership", "mendel", "stack", "contact"],
  mendel: ["bitlogic", "leadership", "stack", "contact"],
  bitlogic: ["earlycareer", "education", "stack", "contact"],
  trompo: ["criterionet", "design", "experience", "contact"],
  criterionet: ["trompo", "design", "experience", "contact"],
  earlycareer: ["design", "education", "experience", "contact"],
  stack: ["ai", "jdmatch", "accessibility", "contact"],
  accessibility: ["globant", "stack", "jdmatch", "contact"],
  design: ["education", "stack", "experience", "contact"],
  leadership: ["jssoftware", "education", "whyhire", "contact"],
  education: ["experience", "stack", "languages", "contact"],
  languages: ["experience", "availability", "contact"],
  contact: ["cv", "availability", "jdmatch"],
  availability: ["contact", "cv", "experience"],
  whyhire: ["ai", "experience", "jdmatch", "contact"],
  jdmatch: ["stack", "experience", "contact"],
  cv: ["experience", "stack", "contact"],
  thanks: ["jdmatch", "contact", "cv"],
  bye: ["cv", "contact"],
  help: ["experience", "stack", "leadership", "availability", "contact"],
  identity: ["experience", "stack", "contact"],
  greeting: ["experience", "stack", "leadership", "contact"],
};

const DEFAULT_FOLLOW_UPS: IntentId[] = ["experience", "stack", "leadership", "contact"];

function followUps(intent: IntentId, lang: Lang): Suggestion[] {
  return chips(FOLLOW_UPS[intent] ?? DEFAULT_FOLLOW_UPS, lang);
}

/* ------------------------------------------------------------------ */
/* Palabras clave por intención (ya normalizadas, sin tildes)          */
/* El orden importa: ante un empate gana la intención que va primero.  */
/* ------------------------------------------------------------------ */

interface IntentDef {
  id: IntentId;
  keywords: string[];
}

export const INTENTS: IntentDef[] = [
  {
    id: "ai",
    keywords: [
      "ai tools",
      "ai tool",
      "herramientas de ia",
      "herramientas ai",
      "ai first",
      "ai-first",
      "ai-assisted",
      "ai assisted",
      "ai workflow",
      "ai in frontend",
      "ai in development",
      "ai at globant",
      "ai engineering",
      "ai in his workflow",
      "use of ai",
      "uso de ia",
      "uso de ai",
      "ia en globant",
      "inteligencia artificial en",
      "ai$",
      "ia$",
    ],
  },
  {
    id: "stepwise",
    keywords: ["stepwise", "glob ai"],
  },
  {
    id: "identity",
    keywords: [
      "sos un bot",
      "eres un bot",
      "are you a bot",
      "are you an ai",
      "are you ai",
      "eres una ia",
      "sos una ia",
      "are you real",
      "eres real",
      "chatbot",
      "inteligencia artificial",
      "artificial intelligence",
      "who made you",
      "quien te hizo",
      "how does this work",
      "como funciona",
      "are you joel",
      "eres joel",
      "sos joel",
      "bot$",
      "ia$",
      "ai$",
    ],
  },
  {
    id: "thanks",
    keywords: [
      "gracias",
      "thanks",
      "thank you",
      "thx",
      "genial",
      "perfecto",
      "great$",
      "excelente",
      "buenisimo",
      "excellent",
    ],
  },
  { id: "bye", keywords: ["chau", "adios", "bye$", "goodbye", "hasta luego", "see you", "nos vemos"] },
  {
    id: "help",
    keywords: [
      "ayuda",
      "help$",
      "que puedes",
      "que podes",
      "que puedo",
      "what can you",
      "what can i ask",
      "opciones",
      "options",
      "menu$",
      "temas",
      "topics",
    ],
  },
  { id: "cv", keywords: ["cv$", "curriculum", "resume$", "descargar", "download", "pdf"] },
  {
    id: "jdmatch",
    keywords: [
      "job description",
      "descripcion del puesto",
      "descripcion de la busqueda",
      "vacante",
      "job post",
      "job posting",
      "busqueda laboral",
      "requirements",
      "requisitos",
      "encaja",
      "match$",
      "compare",
      "comparar",
      "compatib",
      "aplicar",
    ],
  },
  {
    id: "years",
    keywords: [
      "years of experience",
      "anos de experiencia",
      "cuantos anos",
      "how many years",
      "how long",
      "cuanto tiempo",
      "seniority",
      "senior$",
      "junior$",
      "semi senior",
    ],
  },
  {
    id: "current",
    keywords: [
      "trabajo actual",
      "current job",
      "current role",
      "current position",
      "ahora mismo",
      "right now",
      "donde trabaja",
      "where does he work",
      "where do you work",
      "where is he working",
      "puesto actual",
      "empleo actual",
    ],
  },
  {
    id: "globant",
    keywords: [
      "globant",
      "airline",
      "aerolinea",
      "british",
      "seat selection",
      "baggage",
      "equipaje",
      "asientos",
      "reservation",
      "reservas",
      "ancillary",
    ],
  },
  {
    id: "jssoftware",
    keywords: ["js software", "jssoftware", "back office", "backoffice", "canada", "retailers", "retail$"],
  },
  {
    id: "mendel",
    keywords: [
      "mendel",
      "mexico",
      "gastos",
      "expense",
      "corporate",
      "corporativ",
      "technical interview",
      "entrevistas tecnicas",
    ],
  },
  {
    id: "bitlogic",
    keywords: ["bitlogic", "bit logic", "career packages", "paquetes", "estudiantes", "students"],
  },
  { id: "trompo", keywords: ["trompo", "agencia", "agency"] },
  {
    id: "criterionet",
    keywords: [
      "criterionet",
      "criterio net",
      "internship",
      "intern$",
      "pasantia",
      "technical support",
      "soporte tecnico",
      "first job",
      "primer trabajo",
    ],
  },
  {
    id: "earlycareer",
    keywords: ["early career", "inicios", "comienzos", "como empezo", "how did he start", "beginnings"],
  },
  {
    id: "accessibility",
    keywords: ["accesib", "accessib", "a11y", "wcag", "inclusi", "screen reader", "lector de pantalla"],
  },
  {
    id: "leadership",
    keywords: [
      "lider",
      "lead$",
      "led$",
      "leader",
      "coordin",
      "manage$",
      "management",
      "gestion",
      "scrum",
      "agile",
      "agil",
      "product owner",
      "equipo",
      "mentor",
      "project management",
      "people management",
      "team lead",
      "tech lead",
    ],
  },
  {
    id: "design",
    keywords: ["diseno", "disenad", "design", "interactive", "interactivo", "ux$", "ui$"],
  },
  {
    id: "languages",
    keywords: [
      "idioma",
      "spoken",
      "speak",
      "habla",
      "ingles",
      "english",
      "espanol",
      "spanish",
      "bilingue",
      "bilingual",
      "fluent",
      "fluido",
      "lengua$",
    ],
  },
  {
    id: "availability",
    keywords: [
      "disponib",
      "availab",
      "start date",
      "cuando puede",
      "when can",
      "empezar",
      "incorporacion",
      "notice",
      "preaviso",
      "salario",
      "salary",
      "pretension",
      "expectativa",
      "compensation",
      "sueldo",
      "remoto",
      "remote",
      "hibrido",
      "hybrid",
      "presencial",
      "onsite",
      "on site",
      "relocat",
      "mudarse",
      "visa$",
      "work permit",
      "permiso de trabajo",
      "authorization",
      "contractor",
      "freelance",
      "full time",
      "part time",
      "jornada",
      "timezone",
      "time zone",
      "zona horaria",
      "donde vive",
      "where does he live",
      "where is he based",
      "ubicacion",
      "location",
      "based in",
      "rate$",
      "modalidad",
      "work setup",
    ],
  },
  {
    id: "contact",
    keywords: [
      "contact",
      "email",
      "mail$",
      "correo",
      "telefono",
      "phone",
      "whatsapp",
      "linkedin",
      "llamar",
      "call$",
      "reach",
      "escribir",
      "hablar con",
      "talk to",
      "speak with",
      "agendar",
      "schedule",
      "entrevista",
      "interview",
      "meeting",
      "reunion",
      "portfolio",
      "portafolio",
      "sitio web",
      "website",
      "behance",
    ],
  },
  {
    id: "education",
    keywords: [
      "educ",
      "estudi",
      "study",
      "studies",
      "degree",
      "titulo",
      "universidad",
      "university",
      "facultad",
      "licenciatura",
      "acamica",
      "kinetic",
      "la metro",
      "bootcamp",
      "curso",
      "course",
      "formacion",
      "training",
      "graduat",
      "certific",
      "school",
      "escuela",
    ],
  },
  {
    id: "whyhire",
    keywords: [
      "por que contratar",
      "why hire",
      "why should",
      "por que joel",
      "why joel",
      "strengths",
      "fortalezas",
      "what makes",
      "que lo hace",
      "what sets",
      "stand out",
      "destaca",
      "diferencial",
      "valor agregado",
      "recomend",
    ],
  },
  {
    id: "stack",
    keywords: [
      "stack",
      "skills",
      "habilidades",
      "tecnolog",
      "technolog",
      "herramientas",
      "tools$",
      "competencias",
      "programming language",
      "lenguajes de programacion",
      "que sabe",
      "tech$",
      "frameworks",
      "librerias",
      "libraries",
    ],
  },
  {
    id: "experience",
    keywords: [
      "experienc",
      "trayectoria",
      "career",
      "historial",
      "work history",
      "trabajos",
      "empleos",
      "employment",
      "companies",
      "empresas",
      "background",
      "jobs$",
      "roles$",
      "previous",
    ],
  },
  {
    id: "about",
    keywords: [
      "quien es",
      "who is",
      "resumen",
      "summary",
      "perfil",
      "profile",
      "overview",
      "presentacion",
      "introduc",
      "bio$",
      "biografia",
      "yourself",
      "presentate",
      "joel$",
    ],
  },
  {
    id: "greeting",
    keywords: [
      "hola$",
      "hello$",
      "hi$",
      "hey$",
      "buenas",
      "buen dia",
      "buenos dias",
      "good morning",
      "good afternoon",
      "good evening",
      "que tal",
    ],
  },
];

/** Intenciones que NO ganan frente a una mención explícita de tecnologías. */
const WEAK_INTENTS = new Set<IntentId>(["greeting", "about", "experience", "stack", "help", "thanks"]);

function bestIntent(norm: string): IntentId | null {
  const padded = " " + norm + " ";
  let best: IntentId | null = null;
  let bestScore = 0;
  for (const intent of INTENTS) {
    let score = 0;
    for (const keyword of intent.keywords) {
      if (hasKeyword(padded, keyword)) {
        const base = keyword.endsWith("$") ? keyword.slice(0, -1) : keyword;
        score += base.split(" ").length;
      }
    }
    if (score > bestScore) {
      best = intent.id;
      bestScore = score;
    }
  }
  return best;
}

/* ------------------------------------------------------------------ */
/* Detección de tecnologías                                            */
/* ------------------------------------------------------------------ */

interface TechHits {
  have: CatalogItem[];
  related: CatalogItem[];
  missing: MissingItem[];
}

function matchesAny(padded: string, aliases: string[]): boolean {
  return aliases.some((alias) => hasKeyword(padded, alias));
}

export function detectTech(norm: string): TechHits {
  const padded = " " + norm + " ";
  const missing = missingTech.filter((item) => matchesAny(padded, item.aliases));
  // "React Native" contiene la palabra "React": no tiene sentido mostrar a React como coincidencia.
  const asksReactNative = missing.some((item) => item.name === "React Native");
  return {
    have: skillCatalog.filter(
      (item) =>
        item.status === "have" &&
        matchesAny(padded, item.aliases) &&
        !(asksReactNative && item.name === "React"),
    ),
    related: skillCatalog.filter((item) => item.status === "related" && matchesAny(padded, item.aliases)),
    missing,
  };
}

function techCount(hits: TechHits): number {
  return hits.have.length + hits.related.length + hits.missing.length;
}

function haveLine(item: CatalogItem, lang: Lang): string {
  const note = item.note ? " " + item.note[lang] : "";
  return "**" + item.name + "** — " + item.evidence[lang] + "." + note;
}

function relatedLine(item: CatalogItem, lang: Lang): string {
  return "**" + item.name + "** — " + item.evidence[lang] + ".";
}

function missingLine(item: MissingItem, lang: Lang): string {
  return (
    "**" +
    item.name +
    "** — " +
    pick(
      lang,
      "no figura en su CV; conviene preguntárselo directamente a Joel.",
      "not listed in his CV; worth asking Joel directly.",
    )
  );
}

function techReply(hits: TechHits, lang: Lang): Reply {
  const sections: string[] = [pick(lang, "Esto es lo que muestra el CV de Joel:", "Here's what Joel's CV shows:")];
  if (hits.have.length > 0) {
    sections.push(bullets(hits.have.map((item) => haveLine(item, lang))));
  }
  if (hits.related.length > 0) {
    sections.push(
      pick(lang, "**Relacionado:**", "**Related:**") +
        "\n" +
        bullets(hits.related.map((item) => relatedLine(item, lang))),
    );
  }
  if (hits.missing.length > 0) {
    sections.push(bullets(hits.missing.map((item) => missingLine(item, lang))));
  }
  return { text: sections.join("\n\n"), suggestions: chips(["jdmatch", "experience", "contact"], lang) };
}

function jobMatchReply(hits: TechHits, lang: Lang): Reply {
  const total = techCount(hits);
  const sections: string[] = [
    pick(
      lang,
      "Detecté **" + total + "** tecnologías o habilidades en el texto. Esta es la comparación con el CV de Joel:",
      "I detected **" + total + "** technologies or skills in the text. Here's how they compare with Joel's CV:",
    ),
  ];
  if (hits.have.length > 0) {
    sections.push(
      pick(lang, "**Coinciden con su CV (" + hits.have.length + "):**", "**Match his CV (" + hits.have.length + "):**") +
        "\n" +
        bullets(hits.have.map((item) => haveLine(item, lang))),
    );
  }
  if (hits.related.length > 0) {
    sections.push(
      pick(
        lang,
        "**Relacionado, a confirmar (" + hits.related.length + "):**",
        "**Related, to confirm (" + hits.related.length + "):**",
      ) +
        "\n" +
        bullets(hits.related.map((item) => relatedLine(item, lang))),
    );
  }
  if (hits.missing.length > 0) {
    sections.push(
      pick(
        lang,
        "**No figuran en su CV (" + hits.missing.length + "):**",
        "**Not listed in his CV (" + hits.missing.length + "):**",
      ) +
        "\n" +
        bullets(hits.missing.map((item) => "**" + item.name + "**")),
    );
  }
  sections.push(
    pick(
      lang,
      "Es una comparación por palabras clave: que algo no figure en el CV no significa que Joel no lo haya usado. Si quieres validar algún punto, escríbele directamente.",
      "This is a keyword comparison: something missing from the CV doesn't mean Joel hasn't used it. If you want to validate a point, reach out to him directly.",
    ),
  );
  return { text: sections.join("\n\n"), suggestions: followUps("jdmatch", lang), links: contactLinks(lang).slice(0, 1) };
}

/* ------------------------------------------------------------------ */
/* Construcción de respuestas                                          */
/* ------------------------------------------------------------------ */

function findJob(id: string): Job {
  const job = jobs.find((item) => item.id === id);
  if (!job) {
    throw new Error("Unknown job id: " + id);
  }
  return job;
}

function jobSection(job: Job, lang: Lang): string {
  const header =
    "**" +
    job.company +
    "** — " +
    job.role[lang] +
    " (" +
    job.sector[lang] +
    ")\n" +
    job.period[lang] +
    (job.location ? " · " + job.location : "");
  const parts: string[] = [header, job.summary[lang]];
  const highlights = job.highlights[lang];
  if (highlights.length > 0) {
    parts.push(bullets(highlights));
  }
  if (job.aiApproach) {
    parts.push(
      pick(lang, "**Ingeniería frontend AI First:**", "**AI-first frontend engineering:**") +
        "\n" +
        bullets([...job.aiApproach.tools[lang], job.aiApproach.stepwise[lang]]),
    );
  }
  parts.push(pick(lang, "Stack y herramientas: ", "Stack & tools: ") + job.stack.join(", ") + ".");
  return parts.join("\n\n");
}

function buildAI(lang: Lang): Reply {
  const approach = findJob("globant").aiApproach;
  if (!approach) {
    throw new Error("Missing AI experience details for Globant");
  }
  const text = [
    pick(
      lang,
      "Joel integra herramientas de IA en su flujo de ingeniería frontend en Globant:",
      "Joel integrates AI tools into his frontend engineering workflow at Globant:",
    ),
    bullets(approach.tools[lang]),
    pick(
      lang,
      "Su enfoque AI First mantiene el desarrollo frontend en el centro y usa la IA como apoyo en distintas etapas del trabajo.",
      "His AI-first approach keeps frontend development at the center and uses AI to support different stages of the workflow.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("ai", lang) };
}

function buildStepwise(lang: Lang): Reply {
  const approach = findJob("globant").aiApproach;
  if (!approach) {
    throw new Error("Missing AI experience details for Globant");
  }
  const text = [
    pick(
      lang,
      "En su experiencia en Globant, Joel trabaja con Stepwise:",
      "In his role at Globant, Joel works with Stepwise:",
    ),
    approach.stepwise[lang],
    pick(
      lang,
      "Stepwise es un proceso de ingeniería de Globant integrado en Glob.AI, no una herramienta independiente.",
      "Stepwise is a Globant engineering process integrated into Glob.AI, not a standalone tool.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("stepwise", lang) };
}

function jobReply(id: string, intent: IntentId, lang: Lang): Reply {
  return { text: jobSection(findJob(id), lang), suggestions: followUps(intent, lang) };
}

function buildExperience(lang: Lang): Reply {
  const lines = jobs.map((job) => "**" + job.company + "** — " + job.role[lang] + " · " + job.sector[lang] + " · " + job.period[lang]);
  const text = [
    pick(lang, "Esta es la trayectoria de Joel, de lo más reciente a lo más antiguo:", "Here is Joel's work history, most recent first:"),
    bullets(lines),
    pick(lang, "Elige una empresa para ver el detalle.", "Pick a company to see the details."),
  ].join("\n\n");
  return { text, suggestions: followUps("experience", lang) };
}

function buildYears(lang: Lang): Reply {
  const years = fullYearsSince(profile.careerStart.year, profile.careerStart.month);
  const text = [
    pick(
      lang,
      "Joel trabaja profesionalmente como Frontend Developer desde julio de 2019, es decir, más de **" +
        years +
        " años**: BITLOGIC (2019–2022), Mendel (2022–2023), JS Software (2023–2024) y Globant (desde 2024).",
      "Joel has worked professionally as a Frontend Developer since July 2019, which is over **" +
        years +
        " years**: BITLOGIC (2019–2022), Mendel (2022–2023), JS Software (2023–2024) and Globant (since 2024).",
    ),
    pick(
      lang,
      "Su experiencia en desarrollo web es anterior: fue soporte técnico y diseñador web en CriterioNet (2011–2013) y Web Developer en Trompo Agencia (2018–2019).",
      "His web experience goes back further: he was Technical Support & Web Designer at CriterioNet (2011–2013) and Web Developer at Trompo Agencia (2018–2019).",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("years", lang) };
}

function buildCurrent(lang: Lang): Reply {
  const intro = pick(
    lang,
    "Según su CV, Joel trabaja actualmente en Globant:",
    "According to his CV, Joel currently works at Globant:",
  );
  return { text: intro + "\n\n" + jobSection(findJob("globant"), lang), suggestions: followUps("current", lang) };
}

function buildEarlyCareer(lang: Lang): Reply {
  const intro = pick(lang, "Estos fueron los primeros pasos de Joel en el mundo web:", "These were Joel's first steps in web work:");
  const text = [
    intro,
    jobSection(findJob("criterionet"), lang),
    jobSection(findJob("trompo"), lang),
    pick(
      lang,
      "Hay trabajos de esa etapa en su Behance: " + profile.links.behance,
      "Work from that period is on his Behance: " + profile.links.behance,
    ),
  ].join("\n\n");
  return {
    text,
    suggestions: followUps("earlycareer", lang),
    links: [{ label: "Behance", href: profile.links.behance }],
  };
}

function buildStack(lang: Lang): Reply {
  const groups = skillGroups.map((group) => "**" + group.title[lang] + ":** " + group.items[lang].join(", "));
  const text = [
    pick(lang, "Este es el stack de Joel según su CV:", "This is Joel's stack according to his CV:"),
    bullets(groups),
    pick(
      lang,
      "Sus tres habilidades principales (según su perfil) son Accesibilidad, Gestión de proyectos y Next.js.",
      "His three top skills (per his profile) are Accessibility, Project management and Next.js.",
    ),
    pick(
      lang,
      "Si quieres, pega una búsqueda laboral y la comparo con este stack.",
      "If you like, paste a job post and I'll compare it with this stack.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("stack", lang) };
}

function buildAccessibility(lang: Lang): Reply {
  const text = [
    pick(
      lang,
      "La accesibilidad es una de las tres habilidades principales que Joel destaca en su perfil.",
      "Accessibility is one of the three top skills Joel highlights in his profile.",
    ),
    pick(
      lang,
      "En Globant, trabajando en los servicios complementarios de una importante aerolínea británica (selección de asientos y equipaje), un foco clave del proyecto fue asegurar el cumplimiento de la normativa europea de accesibilidad para aerolíneas (A11Y).",
      "At Globant, working on the ancillary services of a major British airline (seat selection and baggage), a key focus of the project was ensuring compliance with European airline accessibility (A11Y) regulations.",
    ),
    pick(
      lang,
      "El CV no detalla estándares ni herramientas concretas (por ejemplo, niveles de WCAG o pruebas con lectores de pantalla). Para ese nivel de detalle, lo mejor es preguntárselo a Joel directamente.",
      "The CV doesn't detail specific standards or tools (for example WCAG levels or screen-reader testing). For that level of detail, it's best to ask Joel directly.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("accessibility", lang) };
}

function buildDesign(lang: Lang): Reply {
  const text = [
    pick(
      lang,
      "Joel se define como Frontend Developer **y** Diseñador Interactivo. Su base en diseño viene de:",
      "Joel describes himself as a Frontend Developer **and** Interactive Designer. His design background comes from:",
    ),
    bullets([
      pick(
        lang,
        "Técnico en Diseño Interactivo, Escuela de Diseño y Comunicación La Metro (2010–2013).",
        "Interactive Design Technician, Escuela de Diseño y Comunicación La Metro (2010–2013).",
      ),
      pick(
        lang,
        "Sus primeros trabajos como diseñador web (CriterioNet) y desarrollador web (Trompo Agencia).",
        "His first jobs as a web designer (CriterioNet) and web developer (Trompo Agencia).",
      ),
      pick(
        lang,
        "En Mendel, verificar la factibilidad técnica de diseños UI/UX era parte de su trabajo diario.",
        "At Mendel, ensuring the technical feasibility of UI/UX designs was part of his daily work.",
      ),
    ]),
    pick(
      lang,
      "Parte de sus trabajos están en Behance. El CV no menciona herramientas de diseño específicas.",
      "Some of his work is on Behance. The CV doesn't mention specific design tools.",
    ),
  ].join("\n\n");
  return {
    text,
    suggestions: followUps("design", lang),
    links: [{ label: "Behance", href: profile.links.behance }],
  };
}

function buildLeadership(lang: Lang): Reply {
  const text = [
    pick(
      lang,
      "Además de desarrollar, Joel tiene experiencia liderando y organizando equipos:",
      "Besides development, Joel has experience leading and organizing teams:",
    ),
    bullets(profile.leadership[lang]),
    pick(
      lang,
      "El CV no especifica el tamaño del equipo que coordina; es un buen tema para charlar con él.",
      "The CV doesn't specify the size of the team he coordinates; it's a good topic to discuss with him.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("leadership", lang) };
}

function buildEducation(lang: Lang): Reply {
  const lines = education.map((item) => "**" + item.school + "** — " + item.title[lang] + " (" + item.period + ")");
  const text = [
    pick(lang, "Formación de Joel:", "Joel's education:"),
    bullets(lines),
  ].join("\n\n");
  return { text, suggestions: followUps("education", lang) };
}

function buildLanguages(lang: Lang): Reply {
  const lines = profile.languages.map((item) => "**" + item.name[lang] + "** — " + item.detail[lang]);
  const text = [
    pick(lang, "Idiomas de Joel:", "Joel's languages:"),
    bullets(lines),
    pick(
      lang,
      "Para evaluar su nivel de inglés, lo más directo es una conversación con él.",
      "To assess his English level, the most direct way is a conversation with him.",
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("languages", lang) };
}

function buildContact(lang: Lang): Reply {
  const text = [
    pick(lang, "Puedes comunicarte con Joel por:", "You can reach Joel through:"),
    bullets([
      "Email: " + profile.email,
      pick(lang, "Móvil: ", "Mobile: ") + profile.phoneDisplay,
      "LinkedIn: linkedin.com/in/joelacef",
      pick(lang, "Sitio personal: ", "Personal site: ") + "narcotica.com.ar",
      "Behance: behance.net/joelacef",
    ]),
    pick(
      lang,
      "Allí mismo puedes proponerle una llamada o una entrevista.",
      "You can propose a call or an interview there.",
    ),
  ].join("\n\n");
  return {
    text,
    suggestions: followUps("contact", lang),
    links: [
      ...contactLinks(lang),
      { label: pick(lang, "Llamar", "Call"), href: "tel:" + profile.phone },
    ],
  };
}

function buildAvailability(lang: Lang): Reply {
  const known: string[] = [
    pick(
      lang,
      "**Ubicación:** " + profile.location + " (" + profile.timezone + ").",
      "**Location:** " + profile.location + " (" + profile.timezone + ").",
    ),
    pick(
      lang,
      "**Trabajo internacional:** su CV incluye proyectos y equipos vinculados con Reino Unido, Canadá y México.",
      "**International work:** his CV includes projects and teams tied to the UK, Canada and Mexico.",
    ),
  ];
  const optional: string[] = [];
  if (profile.availability) optional.push("**" + pick(lang, "Disponibilidad", "Availability") + ":** " + profile.availability[lang]);
  if (profile.workModel) optional.push("**" + pick(lang, "Modalidad", "Work model") + ":** " + profile.workModel[lang]);
  if (profile.salary) optional.push("**" + pick(lang, "Expectativa salarial", "Salary expectation") + ":** " + profile.salary[lang]);

  const sections: string[] = [
    pick(lang, "Sobre ubicación y logística:", "About location and logistics:"),
    bullets([...known, ...optional]),
  ];
  const missing: string[] = [];
  if (!profile.availability) missing.push(pick(lang, "disponibilidad", "availability"));
  if (!profile.workModel) missing.push(pick(lang, "modalidad de trabajo", "work model"));
  if (!profile.salary) missing.push(pick(lang, "expectativa salarial", "salary expectations"));
  if (missing.length > 0) {
    sections.push(
      pick(
        lang,
        "Su CV no incluye " + joinNone(lang, missing) + ". Lo mejor es consultarlo directamente con Joel:",
        "His CV doesn't include " + joinNone(lang, missing) + ". It's best to ask Joel directly:",
      ),
    );
  }
  return {
    text: sections.join("\n\n"),
    suggestions: followUps("availability", lang),
    links: missing.length > 0 ? contactLinks(lang).slice(0, 2) : undefined,
  };
}

function buildWhyHire(lang: Lang): Reply {
  const text = [
    pick(
      lang,
      "Estos son los puntos que más destacan en el CV de Joel (hechos de su trayectoria, no un discurso de ventas):",
      "These are the points that stand out most in Joel's CV (facts from his track record, not a sales pitch):",
    ),
    bullets(
      lang === "es"
        ? [
            "**Frontend AI First:** integra herramientas de IA para generación y refactor de código, debugging, tests, documentación y prototipado; trabaja con Stepwise en Globant.",
            "**Stack moderno en producción:** React, Next.js y TypeScript en el sistema de reservas de una aerolínea (Globant).",
            "**Accesibilidad:** cumplimiento de la normativa europea A11Y; es una de sus habilidades principales.",
            "**Versatilidad:** trabajó con React, Angular y Vue.js, y con backend en Node.js y Java.",
            "**Liderazgo:** Scrum Master, implantó metodologías ágiles y coordina un equipo desde 2023.",
            "**Ojo de diseño:** formación en Diseño Interactivo y portfolio en Behance.",
            "**Trabajo internacional:** proyectos vinculados con Reino Unido, Canadá y México.",
          ]
        : [
            "**AI-first frontend:** integrates AI tools for code generation and refactoring, debugging, testing, documentation and prototyping; works with Stepwise at Globant.",
            "**Modern stack in production:** React, Next.js and TypeScript on an airline's reservation system (Globant).",
            "**Accessibility:** compliance with European A11Y regulations; it's one of his top skills.",
            "**Versatility:** worked with React, Angular and Vue.js, plus backend with Node.js and Java.",
            "**Leadership:** Scrum Master, introduced agile methodologies and has coordinated a team since 2023.",
            "**Design eye:** Interactive Design training and a Behance portfolio.",
            "**International work:** projects tied to the UK, Canada and Mexico.",
          ],
    ),
  ].join("\n\n");
  return { text, suggestions: followUps("whyhire", lang) };
}

function buildJobMatch(norm: string, lang: Lang): Reply {
  const hits = detectTech(norm);
  const total = techCount(hits);
  const words = norm === "" ? 0 : norm.split(" ").length;
  if (total >= 2 || (total === 1 && words >= 8)) {
    return jobMatchReply(hits, lang);
  }
  return {
    text: pick(
      lang,
      "Pega aquí la descripción de la búsqueda (o solo sus requisitos técnicos) y la comparo con el CV de Joel: te muestro qué coincide, qué está relacionado y qué no figura.",
      "Paste the job description (or just its technical requirements) here and I'll compare it with Joel's CV: I'll show what matches, what's related and what isn't listed.",
    ),
    suggestions: followUps("jdmatch", lang),
  };
}

function buildCv(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "Puedes descargar el CV completo de Joel en PDF desde el botón de abajo.",
      "You can download Joel's full CV as a PDF using the button below.",
    ),
    suggestions: followUps("cv", lang),
    links: [{ label: pick(lang, "Descargar CV (PDF)", "Download CV (PDF)"), href: profile.cvUrl }],
  };
}

function buildIdentity(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "No soy Joel: soy un asistente automático que responde con la información de su CV. No uso inteligencia artificial generativa, así que solo te digo lo que está en el perfil y, si algo no figura, te lo aviso. Para cualquier cosa más personal (disponibilidad, expectativas, una entrevista), escríbele directamente.",
      "I'm not Joel: I'm an automated assistant that answers using the information in his CV. I don't use generative AI, so I only tell you what's in the profile and, if something isn't there, I'll say so. For anything more personal (availability, expectations, an interview), reach out to him directly.",
    ),
    suggestions: followUps("identity", lang),
    links: contactLinks(lang).slice(0, 1),
  };
}

function buildHelp(lang: Lang): Reply {
  return {
    text: [
      pick(lang, "Puedo contarte sobre estos temas de Joel:", "I can tell you about these topics:"),
      bullets(
        lang === "es"
          ? [
              "Experiencia, empresas y años de trayectoria",
              "Stack técnico y si conoce una tecnología concreta (por ejemplo: «¿sabe Angular?»)",
              "Uso de herramientas de IA en frontend y experiencia con Stepwise (Glob.AI)",
              "Liderazgo, Scrum y gestión de equipos",
              "Accesibilidad, diseño y estudios",
              "Idiomas, ubicación, disponibilidad y contacto",
              "Comparar una búsqueda laboral con su perfil (pega la descripción)",
            ]
          : [
              "Experience, companies and years of experience",
              "Tech stack, and whether he knows a specific technology (for example: “does he know Angular?”)",
              "AI tools in frontend development and experience with Stepwise (Glob.AI)",
              "Leadership, Scrum and team management",
              "Accessibility, design and education",
              "Languages, location, availability and contact",
              "Comparing a job post with his profile (paste the description)",
            ],
      ),
    ].join("\n\n"),
    suggestions: followUps("help", lang),
  };
}

function buildAbout(lang: Lang): Reply {
  return { text: profile.about[lang], suggestions: followUps("about", lang) };
}

function buildThanks(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "¡Con gusto! Si quieres seguir explorando el perfil de Joel o ponerte en contacto con él, aquí estoy.",
      "You're welcome! If you want to keep exploring Joel's profile or get in touch with him, I'm here.",
    ),
    suggestions: followUps("thanks", lang),
  };
}

function buildBye(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "¡Gracias por pasar! Si quieres hablar con Joel, puedes escribirle a " + profile.email + ".",
      "Thanks for stopping by! If you'd like to talk to Joel, you can email him at " + profile.email + ".",
    ),
    suggestions: followUps("bye", lang),
    links: contactLinks(lang).slice(0, 2),
  };
}

function buildGreeting(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "¡Hola! ¿Qué te gustaría saber sobre el perfil de Joel?",
      "Hello! What would you like to know about Joel's profile?",
    ),
    suggestions: followUps("greeting", lang),
  };
}

function buildFallback(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "No encontré eso en el CV de Joel, o no entendí bien la pregunta. Puedes preguntarme por su experiencia, su stack, su liderazgo, sus estudios o cómo contactarlo; y si es algo más específico, lo mejor es escribirle directamente.",
      "I couldn't find that in Joel's CV, or I didn't quite understand the question. You can ask me about his experience, stack, leadership, education or how to contact him; and for anything more specific, it's best to write to him directly.",
    ),
    suggestions: chips(["experience", "stack", "contact", "help"], lang),
    links: contactLinks(lang).slice(0, 1),
  };
}

function build(intent: IntentId, lang: Lang, norm: string): Reply {
  switch (intent) {
    case "greeting":
      return buildGreeting(lang);
    case "about":
      return buildAbout(lang);
    case "experience":
      return buildExperience(lang);
    case "current":
      return buildCurrent(lang);
    case "years":
      return buildYears(lang);
    case "globant":
      return jobReply("globant", "globant", lang);
    case "ai":
      return buildAI(lang);
    case "stepwise":
      return buildStepwise(lang);
    case "jssoftware":
      return jobReply("jssoftware", "jssoftware", lang);
    case "mendel":
      return jobReply("mendel", "mendel", lang);
    case "bitlogic":
      return jobReply("bitlogic", "bitlogic", lang);
    case "trompo":
      return jobReply("trompo", "trompo", lang);
    case "criterionet":
      return jobReply("criterionet", "criterionet", lang);
    case "earlycareer":
      return buildEarlyCareer(lang);
    case "stack":
      return buildStack(lang);
    case "accessibility":
      return buildAccessibility(lang);
    case "design":
      return buildDesign(lang);
    case "leadership":
      return buildLeadership(lang);
    case "education":
      return buildEducation(lang);
    case "languages":
      return buildLanguages(lang);
    case "contact":
      return buildContact(lang);
    case "availability":
      return buildAvailability(lang);
    case "whyhire":
      return buildWhyHire(lang);
    case "jdmatch":
      return buildJobMatch(norm, lang);
    case "cv":
      return buildCv(lang);
    case "thanks":
      return buildThanks(lang);
    case "bye":
      return buildBye(lang);
    case "help":
      return buildHelp(lang);
    case "identity":
      return buildIdentity(lang);
  }
}

/* ------------------------------------------------------------------ */
/* API pública                                                         */
/* ------------------------------------------------------------------ */

export function welcome(lang: Lang): Reply {
  return {
    text: pick(
      lang,
      "¡Hola! Soy el asistente de perfil de **" +
        profile.name +
        "**, AI-first Frontend Developer (React + Next.js, Angular). Respondo con la información de su perfil: experiencia en Globant, herramientas de IA, Stepwise, stack, liderazgo y contacto.\n\nSoy un asistente automático, no Joel; si algo no figura en su perfil, te lo voy a decir. También puedes pegar una búsqueda laboral y la comparo con su perfil.\n\n¿Qué te gustaría saber?",
      "Hi! I'm the profile assistant for **" +
        profile.name +
        "**, AI-first Frontend Developer (React + Next.js, Angular). I answer using his profile: Globant experience, AI tools, Stepwise, tech stack, leadership and contact.\n\nI'm an automated assistant, not Joel; if something isn't in his profile, I'll tell you. You can also paste a job post and I'll compare it with his profile.\n\nWhat would you like to know?",
    ),
    suggestions: chips(["ai", "stepwise", "globant", "experience", "stack", "whyhire", "jdmatch", "cv"], lang),
  };
}

export type Route =
  | { kind: "intent"; intent: IntentId }
  | { kind: "tech" }
  | { kind: "jobmatch" }
  | { kind: "fallback" };

/** Decide cómo se responde un mensaje (separado de `reply` para poder testearlo). */
export function route(input: string): Route {
  const norm = normalize(input);
  if (norm === "") {
    return { kind: "fallback" };
  }

  const words = norm.split(" ").length;
  const count = techCount(detectTech(norm));

  // Un texto largo con varias tecnologías es, casi seguro, una búsqueda laboral.
  if (words >= 25 && count >= 3) {
    return { kind: "jobmatch" };
  }

  const intent = bestIntent(norm);
  if (count >= 1 && (intent === null || WEAK_INTENTS.has(intent))) {
    return { kind: "tech" };
  }
  if (intent !== null) {
    return { kind: "intent", intent };
  }
  return { kind: "fallback" };
}

/**
 * Responde a un mensaje del recruiter.
 * `forced` permite saltear la detección (lo usan los chips de sugerencia).
 */
export function reply(input: string, lang: Lang, forced?: IntentId): Reply {
  const norm = normalize(input);
  if (forced) {
    return build(forced, lang, norm);
  }

  const decision = route(input);
  switch (decision.kind) {
    case "jobmatch":
      return jobMatchReply(detectTech(norm), lang);
    case "tech":
      return techReply(detectTech(norm), lang);
    case "intent":
      return build(decision.intent, lang, norm);
    case "fallback":
      return buildFallback(lang);
  }
}
