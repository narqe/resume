/**
 * Toda la información que el chat conoce sobre Joel vive en este archivo.
 * Para actualizar el perfil, editá solo este archivo: el motor de respuestas
 * (lib/engine.ts) arma las respuestas a partir de estos datos.
 */

export type Lang = "es" | "en";
export type L10n = Record<Lang, string>;

export interface Job {
  id: string;
  company: string;
  role: L10n;
  sector: L10n;
  period: L10n;
  location: string;
  summary: L10n;
  highlights: Record<Lang, string[]>;
  aiApproach?: { tools: Record<Lang, string[]>; stepwise: L10n };
  stack: string[];
}

export interface EducationItem {
  school: string;
  title: L10n;
  period: string;
}

export interface SkillGroup {
  title: L10n;
  items: Record<Lang, string[]>;
}

/** Ítems que se escriben igual en ambos idiomas (nombres de tecnologías). */
const both = (items: string[]): Record<Lang, string[]> => ({ es: items, en: items });

/** Tecnología / skill que figura en el CV (o algo muy cercano a lo que figura). */
export interface CatalogItem {
  name: string;
  aliases: string[];
  status: "have" | "related";
  evidence: L10n;
  note?: L10n;
}

/** Tecnologías habituales en búsquedas que NO figuran en el CV. */
export interface MissingItem {
  name: string;
  aliases: string[];
}

export interface Profile {
  name: string;
  firstName: string;
  initials: string;
  title: L10n;
  location: string;
  timezone: string;
  email: string;
  phone: string;
  phoneDisplay: string;
  links: { linkedin: string; website: string; behance: string };
  cvUrl: string;
  /** Desde cuándo trabaja profesionalmente con el stack actual (julio 2019). */
  careerStart: { year: number; month: number };
  about: L10n;
  languages: { name: L10n; detail: L10n }[];
  leadership: Record<Lang, string[]>;
  /**
   * Datos opcionales que NO están en el CV. Si los completás, el chat los usa
   * para responder sobre disponibilidad, pretensión salarial y modalidad.
   * Si quedan sin definir, el chat deriva la consulta a tu contacto directo.
   */
  availability?: L10n;
  salary?: L10n;
  workModel?: L10n;
}

export const profile: Profile = {
  name: "Joel Acef",
  firstName: "Joel",
  initials: "JA",
  title: {
    es: "Sr. Frontend Developer AI First · React, Next.js y Angular",
    en: "Sr. Frontend Developer · AI-first, React, Next.js & Angular",
  },
  location: "Córdoba, Argentina",
  timezone: "UTC−3",
  email: "joelacef@gmail.com",
  phone: "+543515994700",
  phoneDisplay: "+54 351 599 4700",
  links: {
    linkedin: "https://www.linkedin.com/in/joelacef",
    website: "https://narcotica.com.ar",
    behance: "https://www.behance.net/joelacef/",
  },
  cvUrl: "/Joel_Acef_CV.pdf",
  careerStart: { year: 2019, month: 7 },
  about: {
    es: "Joel es un Frontend Developer AI First y Diseñador Interactivo, con una sólida base en React + Next.js, Angular y Vue.js, y proyectos en distintas industrias desde 2019. En Globant integra herramientas de IA a su flujo de ingeniería frontend —desde generación y refactor de código hasta debugging, tests, documentación y prototipado— con foco en calidad y criterio técnico. También trabaja con Stepwise, el proceso de ingeniería impulsado por IA de Globant integrado en Glob.AI.\n\nLe apasionan los proyectos desafiantes y valora la colaboración y el intercambio de conocimiento. Desde 2023 también coordina un equipo de desarrollo, experiencia que profundizó su interés en el liderazgo y la gestión de proyectos.",
    en: "Joel is an AI-first Frontend Developer and Interactive Designer with a strong background in React + Next.js, Angular and Vue.js, building projects across diverse industries since 2019. At Globant, he integrates AI tools into his frontend engineering workflow—from code generation and refactoring to debugging, testing, documentation and prototyping—with a focus on quality and sound technical judgment. He also works with Stepwise, Globant's AI-driven engineering process integrated into Glob.AI.\n\nHe enjoys challenging projects and values collaboration and knowledge-sharing. Since 2023 he has also coordinated a development team, deepening his interest in leadership and project management.",
  },
  languages: [
    {
      name: { es: "Inglés", en: "English" },
      detail: { es: "avanzado (B2)", en: "advanced (B2)" },
    },
    {
      name: { es: "Español", en: "Spanish" },
      detail: { es: "lengua materna", en: "native language" },
    },
  ],
  leadership: {
    es: [
      "Desde 2023 asume la coordinación de un equipo de desarrollo.",
      "En JS Software (jun 2023 – nov 2024) fue Frontend Developer y Scrum Master: introdujo e implementó metodologías ágiles que no se aplicaban antes, y se ocupó tanto de la gestión como del desarrollo del proyecto principal de la empresa.",
      "En Mendel fue una de las personas responsables del área de frontend y participó ocasionalmente en entrevistas técnicas.",
      "En BITLOGIC trabajó con Scrum, JIRA, GitLab y configuración de pipelines de CI/CD.",
      "Formación: Product Owner / Gestión de proyectos en Kinetic (feb 2024 – feb 2025).",
    ],
    en: [
      "Since 2023 he has taken on the coordination of a development team.",
      "At JS Software (Jun 2023 – Nov 2024) he was Frontend Developer and Scrum Master: he introduced and implemented agile methodologies that hadn't been applied before, and handled both management and development of the company's main project.",
      "At Mendel he was one of the people responsible for the frontend area and occasionally took part in technical interviews.",
      "At BITLOGIC he worked with Scrum, JIRA, GitLab and CI/CD pipeline configuration.",
      "Training: Product Owner / Project Management at Kinetic (Feb 2024 – Feb 2025).",
    ],
  },
  // availability: { es: "Disponible desde …", en: "Available from …" },
  // salary: { es: "Pretensión: …", en: "Expectation: …" },
  // workModel: { es: "Remoto / híbrido …", en: "Remote / hybrid …" },
};

export const jobs: Job[] = [
  {
    id: "globant",
    company: "Globant",
    role: {
      es: "Desarrollador de IU web",
      en: "Web UI Developer"
    },
    sector: {
      es: "Aerolíneas",
      en: "Airlines"
    },
    period: {
      en: "November 2024 – Present",
      es: "Noviembre 2024 – actualidad"
    },
    location: "Córdoba, Córdoba, Argentina",
    summary: {
      es: "Trabajé en un equipo responsable de la gestión de todos los servicios auxiliares para una aerolínea británica importante, específicamente desarrollando características relacionadas con la selección de asientos y equipaje dentro del sistema de reservas. Nuestra pila incluyó React, Next.js, y TypeScript, con pruebas de unidad implementadas usando Vitest. Un enfoque clave del proyecto era garantizar el cumplimiento de las regulaciones europeas de accesibilidad de las aerolíneas (A11Y).",
      en: "I worked on a team responsible for managing all ancillary services for a major British airline, specifically developing features related to seat selection and baggage within the reservation system. Our stack included React, Next.js, and TypeScript, with unit testing implemented using Vitest. A key focus of the project was ensuring compliance with European airline accessibility (A11Y) regulations."
    },
    highlights: {
      es: [
        "Stack: React, Next.js y TypeScript.",
        "Tests unitarios con Vitest.",
        "Foco clave: cumplimiento de la normativa europea de accesibilidad para aerolíneas (A11Y)."
      ],
      en: [
        "Stack: React, Next.js and TypeScript.",
        "Unit testing with Vitest.",
        "Key focus: compliance with European airline accessibility regulations (A11Y)."
      ]
    },
    aiApproach: {
      tools: {
        es: [
          "Generación y refactorización de código frontend.",
          "Debugging y trabajo con tests.",
          "Documentación técnica y prototipado."
        ],
        en: [
          "Frontend code generation and refactoring.",
          "Debugging and working with tests.",
          "Technical documentation and prototyping."
        ]
      },
      stepwise: {
        es: "Trabaja con Stepwise, proceso de ingeniería impulsado por IA de Globant e integrado en Glob.AI, orientado al determinismo y la calidad en entregas de software empresarial.",
        en: "Works with Stepwise, Globant's AI-driven engineering process integrated into Glob.AI and focused on deterministic, high-quality enterprise software delivery."
      }
    },
    stack: [
      "React",
      "Next.js",
      "TypeScript",
      "Vitest",
      "Accessibility (A11Y)",
      "JavaScript",
      "Unit testing"
    ]
  },
  {
    id: "jssoftware",
    company: "JS Software Professional Business Solutions",
    role: {
      es: "Frontend Developer y Scrum Master",
      en: "Frontend Developer & Scrum Master"
    },
    sector: {
      es: "Retail",
      en: "Retailing"
    },
    period: {
      en: "June 2023 – November 2024",
      es: "Junio 2023 – Noviembre 2024"
    },
    location: "Canada",
    summary: {
      es: "Yo era responsable del proyecto principal de la empresa, una aplicación web Back Office desarrollada con React y Next.js, donde realicé tareas de gestión y desarrollo. Cuando me uní, introduje e implementé metodologías ágiles, ya que no se habían aplicado antes. Además, para la misma empresa, trabajé en otro proyecto, una plataforma de comercio electrónico para minoristas construida con Vue.js. Aunque el proyecto ya había comenzado, requirió un refactor completo para hacerlo adaptable a los clientes de diferentes industrias.",
      en: "I was responsible for the company’s main project, a Back Office web application developed with React and Next.js, where I carried out both management and development tasks. When I joined, I introduced and implemented agile methodologies, as they had not been applied before. Additionally, for the same company, I worked on another project—an ecommerce platform for retailers built with Vue.js. Although the project had already been started, it required a full refactor to make it adaptable for clients across different industries."
    },
    highlights: both([]),
    stack: [
      "React",
      "Next.js",
      "Vue.js",
      "Scrum / Agile",
      "JavaScript",
      "E-commerce"
    ]
  },
  {
    id: "mendel",
    company: "Mendel",
    role: {
      es: "Frontend Developer",
      en: "Frontend Developer"
    },
    sector: {
      es: "Fintech",
      en: "Fintech"
    },
    period: {
      en: "February 2022 – June 2023",
      es: "Febrero 2022 – Junio 2023"
    },
    location: "México",
    summary: {
      es: "Trabajé en el proyecto principal de la empresa, una aplicación web para la gestión y control de los gastos corporativos, desarrollada con Angular. Mis principales deberes y responsabilidades se desprendieron: Desarrollar nuevas funciones web orientadas al usuario, crear código reutilizable y bibliotecas para su uso futuro, asegurar la viabilidad técnica de los diseños de UI/X, optimizar las aplicaciones para la máxima velocidad y escalabilidad. Fui una de las personas responsables de la zona de frontend y ocasionalmente realicé entrevistas técnicas.",
      en: "I worked on the company’s main project, a web application for the management and control of corporate expenses, developed with Angular. My main duties and responsibilities inclued: Developing new user-facing web features, creating reusable code and libraries for future use, ensuring the technical feasibility of UI/UX designs, optimizing applications for maximum speed and scalability. I was one of the people responsible for the frontend area and occasionally conducted technical interviews."
    },
    highlights: {
      es: [
        "Desarrollo de nuevas funcionalidades orientadas al usuario.",
        "Creación de código y librerías reutilizables para uso futuro.",
        "Verificación de la factibilidad técnica de diseños UI/UX.",
        "Optimización de las aplicaciones para máxima velocidad y escalabilidad.",
        "Una de las personas responsables del área de frontend; participó ocasionalmente en entrevistas técnicas."
      ],
      en: [
        "Developing new user-facing features.",
        "Creating reusable code and libraries for future use.",
        "Ensuring the technical feasibility of UI/UX designs.",
        "Optimizing applications for maximum speed and scalability.",
        "One of the people responsible for the frontend area; occasionally conducted technical interviews."
      ]
    },
    stack: [
      "Angular",
      "Technical interviews",
      "UI/UX collaboration"
    ]
  },
  {
    id: "bitlogic",
    company: "BITLOGIC.io",
    role: {
      es: "Frontend Developer",
      en: "Frontend Developer"
    },
    sector: {
      es: "Educación",
      en: "Education"
    },
    period: {
      en: "July 2019 – February 2022",
      es: "Julio 2019 – Febrero 2022"
    },
    location: "Provincia de Córdoba, Argentina",
    summary: {
      es: "Trabajé en dos de los principales proyectos de la compañía: 1) Aplicación web para estudiantes universitarios en React: En este proyecto apliqué tecnologías como pruebas de unidades con Jest, Enzyme y React Testing Library, así como Redux, Material UI, Bootstrap y Node.js (Axios y Express.js) 2) Aplicación web para personal comercial en Angular: Este proyecto fue diseñado para vender paquetes de carrera universitaria. Junto con el desarrollo de frontend, también realicé tareas de backend usando Java (SpringBoot) y Node.js. Para ambos proyectos, trabajé con metodologías ágiles (Scrum), Jira, AWS, CI/CD y GitLab, y gané experiencia en configuración de tuberías.",
      en: "I worked on two of the company’s main projects: 1) Web application for university students in React: In this project, I applied technologies such as unit testing with Jest, Enzyme, and React Testing Library, as well as Redux, Material UI, Bootstrap, and Node.js (Axios and Express.js) 2) Web application for commercial staff in Angular: This project was designed to sell university career packages. Alongside frontend development, I also performed backend tasks using Java (SpringBoot) and Node.js. For both projects, I worked with agile methodologies (Scrum), JIRA, AWS, CI/CD, and GitLab, and I gained experience in pipeline configuration."
    },
    highlights: both([]),
    stack: [
      "React",
      "Angular",
      "Redux",
      "Jest",
      "Enzyme",
      "React Testing Library",
      "Material UI",
      "Bootstrap",
      "Node.js",
      "Java (Spring Boot)",
      "AWS",
      "GitLab",
      "JIRA",
      "JavaScript",
      "Unit testing",
      "CI/CD & pipelines",
      "Scrum / Agile",
      "UI/UX collaboration"
    ]
  },
  {
    id: "trompo",
    company: "Trompo Agencia",
    role: {
      es: "Web Developer",
      en: "Web Developer"
    },
    sector: {
      es: "Marketing digital",
      en: "Digital Marketing"
    },
    period: {
      en: "January 2018 – June 2019",
      es: "Enero 2018 – Junio 2019"
    },
    location: "Provincia de Córdoba, Argentina",
    summary: {
      es: "A cargo del área de Desarrollo Web, enfocado en tareas de Frontend. Trabajé con plantillas de Wordpress y Prestashop, en la mayoría de los casos personalizando plantillas para diferentes clientes. También desarrollé sitios en HTML5, CSS3 y JavaScript, ya sea desde cero o personalizando plantillas. Usé marcos como Bootstrap y JQuery.",
      en: "In charge of the Web Development area, focused on Frontend tasks. I worked with Wordpress and Prestashop templates, in most cases customizing templates for different clients. I also developed sites in HTML5, CSS3 and JavaScript, either from scratch or customizing templates. I used frameworks like Bootstrap and JQuery."
    },
    highlights: both([]),
    stack: [
      "WordPress",
      "PrestaShop",
      "HTML5",
      "CSS3",
      "JavaScript",
      "Bootstrap",
      "jQuery",
      "HTML5 / CSS3"
    ]
  },
  {
    id: "criterionet",
    company: "CriterioNet",
    role: {
      es: "Soporte técnico - Web Designer",
      en: "Technical Supporter - Web Designer"
    },
    sector: {
      es: "Marketing digital",
      en: "Digital Marketing"
    },
    period: {
      en: "September 2011 – May 2013",
      es: "Septiembre 2011 – Mayo 2013"
    },
    location: "",
    summary: {
      es: "Esta experiencia comenzó como un intercambio de Collage y terminó convirtiéndose en un trabajo de tiempo completo. Yo estaba a cargo de la área de desarrollo web, centrado en tareas de frontend y soporte. Trabajé con plantillas de Wordpress y Prestashop, en la mayoría de los casos personalizando plantillas para diferentes clientes. También desarrollé sitios en HTML5, CSS3 y JavaScript, ya sea desde cero o personalizar plantillas. Usé marcos como Bootstrap y JQuery.",
      en: "This experience started as a Collage Intership and ended up becoming a fulltime job. I was in charge of the Web Development area, focused on frontend and support tasks. I worked with Wordpress and Prestashop templates, in most cases customizing templates for different clients. I also developed sites in HTML5, CSS3 and JavaScript, either from scratch or customizing templates. I used frameworks like Bootstrap and JQuery."
    },
    highlights: both([]),
    stack: [
      "WordPress",
      "PrestaShop",
      "HTML5",
      "CSS3",
      "JavaScript",
      "Bootstrap",
      "jQuery",
      "HTML5 / CSS3"
    ]
  }
];

export const education: EducationItem[] = [
  {
    school: "Kinetic",
    title: {
      es: "Product Owner, Gestión de proyectos",
      en: "Product DVD, Project Management"
    },
    period: "2024 – 2025"
  },
  {
    school: "Acámica",
    title: {
      es: "Desarrollador Web Full Stack, Desarrollo de aplicaciones web",
      en: "Web Developer Full Stack, Web Application Development"
    },
    period: "2019 – 2020"
  },
  {
    school: "Universidad Nacional de Córdoba",
    title: {
      es: "Licenciatura, Comunicación Social",
      en: "Bachelor of Arts, Social Communication"
    },
    period: "2014 – 2020"
  },
  {
    school: "Escuela de Diseño y Comunicación La Metro",
    title: {
      es: "Tecnico en Diseño Interactivo, Diseño",
      en: "Technical in Interactive Design, Design"
    },
    period: "2010 – 2013"
  },
  {
    school: "CEF San Buenaventura",
    title: {
      es: "Bachillerato",
      en: "High School Degree"
    },
    period: "2004 – 2009"
  }
];

export const skillGroups: SkillGroup[] = [
  {
    title: {
      es: "Frontend",
      en: "Frontend"
    },
    items: both([
      "React",
      "Next.js",
      "Angular",
      "Vue.js",
      "TypeScript",
      "JavaScript",
      "HTML5",
      "CSS3",
      "Redux",
      "Tailwind CSS",
      "Material UI",
      "Bootstrap",
      "jQuery"
    ])
  },
  {
    title: {
      es: "Ingeniería frontend AI First",
      en: "AI-first frontend engineering"
    },
    items: {
      es: [
        "Herramientas de IA para generación y refactor de código",
        "Debugging asistido por IA",
        "Tests, documentación técnica y prototipado con IA",
        "Stepwise (Glob.AI)",
        "Kiro",
        "Claude",
        "Gemini"
      ],
      en: [
        "AI tools for code generation and refactoring",
        "AI-assisted debugging",
        "AI-assisted testing, technical documentation and prototyping",
        "Stepwise (Glob.AI)",
        "Kiro",
        "Claude",
        "Gemini"
      ]
    }
  },
  {
    title: {
      es: "Testing",
      en: "Testing"
    },
    items: both([
      "Vitest",
      "Jest",
      "Enzyme",
      "React Testing Library",
      "Storybook"
    ])
  },
  {
    title: {
      es: "Backend, cloud y herramientas",
      en: "Backend, cloud & tooling"
    },
    items: {
      es: [
        "Node.js (Express, Axios)",
        "Java (Spring Boot)",
        "GraphQL y Apollo",
        "API Restful",
        "MongoDB",
        "Docker",
        "AWS",
        "Azure DevOps",
        "GitHub y GitLab",
        "CI/CD y pipelines",
        "JIRA",
        "Clean Architecture",
        "Microservicios"
      ],
      en: [
        "Node.js (Express, Axios)",
        "Java (Spring Boot)",
        "GraphQL & Apollo",
        "RESTful APIs",
        "MongoDB",
        "Docker",
        "AWS",
        "Azure DevOps",
        "GitHub & GitLab",
        "CI/CD and pipelines",
        "JIRA",
        "Clean Architecture",
        "Microservices"
      ]
    }
  },
  {
    title: {
      es: "Accesibilidad",
      en: "Accessibility"
    },
    items: {
      es: [
        "A11Y (normativa europea para aerolíneas)"
      ],
      en: [
        "A11Y (European airline regulations)"
      ]
    }
  },
  {
    title: {
      es: "Metodologías y liderazgo",
      en: "Methodologies & leadership"
    },
    items: {
      es: [
        "Scrum / Agile",
        "Gestión de proyectos",
        "Coordinación de equipos",
        "Entrevistas técnicas"
      ],
      en: [
        "Scrum / Agile",
        "Project management",
        "Team coordination",
        "Technical interviews"
      ]
    }
  },
  {
    title: {
      es: "Diseño y CMS",
      en: "Design & CMS"
    },
    items: {
      es: [
        "Diseño interactivo",
        "UI/UX",
        "WordPress",
        "PrestaShop"
      ],
      en: [
        "Interactive design",
        "UI/UX",
        "WordPress",
        "PrestaShop"
      ]
    }
  },
  {
    title: {
      es: "Observabilidad y analítica",
      en: "Observability & analytics"
    },
    items: both([
      "Datadog",
      "dataLayer"
    ])
  }
];

/* ------------------------------------------------------------------ */
/* Catálogo usado para responder "¿sabe X?" y para comparar con una    */
/* búsqueda laboral. Los alias van en minúsculas y sin tildes.         */
/* Un alias terminado en "$" debe coincidir con la palabra completa.   */
/* ------------------------------------------------------------------ */

export const skillCatalog: CatalogItem[] = [
  {
    name: "AI-assisted frontend engineering",
    aliases: [
      "ai tools",
      "ai tool",
      "herramientas de ia",
      "herramientas ai",
      "ai first",
      "ai-assisted",
      "ai assisted",
      "ia$"
    ],
    status: "have",
    evidence: {
      es: "flujo de trabajo frontend en Globant",
      en: "frontend workflow at Globant"
    }
  },
  {
    name: "Stepwise (Glob.AI)",
    aliases: [
      "stepwise",
      "glob ai"
    ],
    status: "have",
    evidence: {
      es: "proceso de ingeniería impulsado por IA de Globant, integrado en Glob.AI",
      en: "Globant's AI-driven engineering process, integrated into Glob.AI"
    }
  },
  {
    name: "React",
    aliases: [
      "react$"
    ],
    status: "have",
    evidence: {
      es: "Globant, JS Software, BITLOGIC",
      en: "Globant, JS Software, BITLOGIC"
    }
  },
  {
    name: "Next.js",
    aliases: [
      "nextjs"
    ],
    status: "have",
    evidence: {
      es: "Globant, JS Software",
      en: "Globant, JS Software"
    },
    note: {
      es: "Figura entre sus principales habilidades.",
      en: "Listed among his top skills."
    }
  },
  {
    name: "TypeScript",
    aliases: [
      "typescript",
      "ts$"
    ],
    status: "have",
    evidence: {
      es: "Globant",
      en: "Globant"
    }
  },
  {
    name: "JavaScript",
    aliases: [
      "javascript",
      "js$",
      "es6",
      "ecmascript"
    ],
    status: "have",
    evidence: {
      es: "presente en todos sus roles, desde CriterioNet (2011)",
      en: "present in all of his roles, from CriterioNet (2011)"
    }
  },
  {
    name: "Angular",
    aliases: [
      "angular"
    ],
    status: "have",
    evidence: {
      es: "Mendel, BITLOGIC",
      en: "Mendel, BITLOGIC"
    }
  },
  {
    name: "Vue.js",
    aliases: [
      "vuejs",
      "vue$"
    ],
    status: "have",
    evidence: {
      es: "JS Software (refactor completo de una plataforma e-commerce)",
      en: "JS Software (full refactor of an e-commerce platform)"
    }
  },
  {
    name: "Redux",
    aliases: [
      "redux"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "HTML5 / CSS3",
    aliases: [
      "html",
      "css"
    ],
    status: "have",
    evidence: {
      es: "Trompo Agencia, CriterioNet",
      en: "Trompo Agencia, CriterioNet"
    }
  },
  {
    name: "Material UI",
    aliases: [
      "material ui",
      "materialui",
      "mui$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "Bootstrap",
    aliases: [
      "bootstrap"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC, Trompo Agencia, CriterioNet",
      en: "BITLOGIC, Trompo Agencia, CriterioNet"
    }
  },
  {
    name: "jQuery",
    aliases: [
      "jquery"
    ],
    status: "have",
    evidence: {
      es: "Trompo Agencia, CriterioNet",
      en: "Trompo Agencia, CriterioNet"
    }
  },
  {
    name: "Node.js",
    aliases: [
      "nodejs",
      "node$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC (Axios, Express.js y tareas de backend)",
      en: "BITLOGIC (Axios, Express.js and backend tasks)"
    }
  },
  {
    name: "Java / Spring Boot",
    aliases: [
      "java$",
      "springboot",
      "spring boot",
      "spring$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC (tareas de backend)",
      en: "BITLOGIC (backend tasks)"
    }
  },
  {
    name: "Vitest",
    aliases: [
      "vitest"
    ],
    status: "have",
    evidence: {
      es: "Globant",
      en: "Globant"
    }
  },
  {
    name: "Jest",
    aliases: [
      "jest$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "Enzyme",
    aliases: [
      "enzyme"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "React Testing Library",
    aliases: [
      "react testing library",
      "testing library",
      "rtl$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "Unit testing",
    aliases: [
      "unit test",
      "testing",
      "tests$",
      "test$",
      "pruebas unitarias",
      "testeo"
    ],
    status: "have",
    evidence: {
      es: "Globant (Vitest), BITLOGIC (Jest, Enzyme, React Testing Library)",
      en: "Globant (Vitest), BITLOGIC (Jest, Enzyme, React Testing Library)"
    }
  },
  {
    name: "Accessibility (A11Y)",
    aliases: [
      "a11y",
      "accessib",
      "accesib"
    ],
    status: "have",
    evidence: {
      es: "Globant (normativa europea de accesibilidad para aerolíneas)",
      en: "Globant (European airline accessibility regulations)"
    },
    note: {
      es: "Figura entre sus principales habilidades.",
      en: "Listed among his top skills."
    }
  },
  {
    name: "AWS",
    aliases: [
      "aws$",
      "amazon web services"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC; también figura en su sitio",
      en: "BITLOGIC; also listed on his site"
    }
  },
  {
    name: "CI/CD & pipelines",
    aliases: [
      "ci cd",
      "cicd",
      "pipeline",
      "gitlab ci"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC (GitLab, configuración de pipelines)",
      en: "BITLOGIC (GitLab, pipeline configuration)"
    }
  },
  {
    name: "GitLab",
    aliases: [
      "gitlab"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "JIRA",
    aliases: [
      "jira$"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC",
      en: "BITLOGIC"
    }
  },
  {
    name: "Scrum / Agile",
    aliases: [
      "scrum",
      "agile",
      "agil"
    ],
    status: "have",
    evidence: {
      es: "BITLOGIC y JS Software (como Scrum Master)",
      en: "BITLOGIC and JS Software (as Scrum Master)"
    }
  },
  {
    name: "Team leadership",
    aliases: [
      "team lead",
      "tech lead",
      "leadership",
      "lider",
      "coordinat"
    ],
    status: "have",
    evidence: {
      es: "coordina un equipo de desarrollo desde 2023",
      en: "has coordinated a development team since 2023"
    }
  },
  {
    name: "Technical interviews",
    aliases: [
      "technical interview",
      "entrevistas tecnicas"
    ],
    status: "have",
    evidence: {
      es: "Mendel (de forma ocasional)",
      en: "Mendel (occasionally)"
    }
  },
  {
    name: "Performance optimization",
    aliases: [
      "performance",
      "optimiz",
      "rendimiento"
    ],
    status: "have",
    evidence: {
      es: "Mendel (optimización para velocidad y escalabilidad)",
      en: "Mendel (optimizing for speed and scalability)"
    }
  },
  {
    name: "UI/UX collaboration",
    aliases: [
      "ux$",
      "ui ux",
      "user experience"
    ],
    status: "have",
    evidence: {
      es: "Mendel (factibilidad técnica de diseños UI/UX) y formación en Diseño Interactivo",
      en: "Mendel (technical feasibility of UI/UX designs) and Interactive Design training"
    }
  },
  {
    name: "WordPress",
    aliases: [
      "wordpress"
    ],
    status: "have",
    evidence: {
      es: "Trompo Agencia, CriterioNet",
      en: "Trompo Agencia, CriterioNet"
    }
  },
  {
    name: "PrestaShop",
    aliases: [
      "prestashop"
    ],
    status: "have",
    evidence: {
      es: "Trompo Agencia, CriterioNet",
      en: "Trompo Agencia, CriterioNet"
    }
  },
  {
    name: "E-commerce",
    aliases: [
      "e commerce",
      "ecommerce"
    ],
    status: "have",
    evidence: {
      es: "JS Software (plataforma para retailers), PrestaShop",
      en: "JS Software (platform for retailers), PrestaShop"
    }
  },
  {
    name: "English",
    aliases: [
      "english",
      "ingles"
    ],
    status: "have",
    evidence: {
      es: "nivel avanzado (B2) según su sitio",
      en: "advanced level (B2) according to his site"
    }
  },
  {
    name: "GraphQL",
    aliases: [
      "graphql"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Apollo",
    aliases: [
      "apollo"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Docker",
    aliases: [
      "docker"
    ],
    status: "have",
    evidence: {
      es: "figura en su sitio (también en sus proyectos de Globant)",
      en: "listed on his site (also in his Globant projects)"
    }
  },
  {
    name: "MongoDB",
    aliases: [
      "mongodb",
      "mongo$"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Azure DevOps",
    aliases: [
      "azure"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Clean Architecture",
    aliases: [
      "clean architecture",
      "arquitectura limpia"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Microservices",
    aliases: [
      "microservic"
    ],
    status: "have",
    evidence: {
      es: "figura en las otras habilidades de su sitio",
      en: "listed in the other skills on his site"
    }
  },
  {
    name: "Tailwind CSS",
    aliases: [
      "tailwind"
    ],
    status: "have",
    evidence: {
      es: "aparece entre las tecnologías de Globant en su sitio",
      en: "shown among the Globant technologies on his site"
    }
  },
  {
    name: "Storybook",
    aliases: [
      "storybook"
    ],
    status: "have",
    evidence: {
      es: "aparece entre las tecnologías de Globant en su sitio",
      en: "shown among the Globant technologies on his site"
    }
  },
  {
    name: "Git",
    aliases: [
      "git$",
      "github"
    ],
    status: "have",
    evidence: {
      es: "trabajó con GitLab y pipelines en BITLOGIC",
      en: "worked with GitLab and pipelines at BITLOGIC"
    }
  },
  {
    name: "REST / APIs",
    aliases: [
      "rest$",
      "restful",
      "api$",
      "apis$"
    ],
    status: "have",
    evidence: {
      es: "consumo de APIs con Axios y backend con Node.js y Java (BITLOGIC)",
      en: "consuming APIs with Axios and backend work with Node.js and Java (BITLOGIC)"
    }
  },
  {
    name: "WCAG",
    aliases: [
      "wcag"
    ],
    status: "related",
    evidence: {
      es: "su trabajo en A11Y en Globant está relacionado, pero el CV no menciona WCAG",
      en: "his A11Y work at Globant is related, but the CV doesn't mention WCAG"
    }
  },
  {
    name: "SSR / SSG",
    aliases: [
      "ssr$",
      "ssg$",
      "server side rendering"
    ],
    status: "related",
    evidence: {
      es: "usa Next.js (Globant, JS Software); el CV no detalla SSR/SSG",
      en: "uses Next.js (Globant, JS Software); the CV doesn't detail SSR/SSG"
    }
  },
  {
    name: "Kiro",
    aliases: [
      "kiro"
    ],
    status: "have",
    evidence: {
      es: "resumen del CV",
      en: "CV summary"
    }
  },
  {
    name: "Claude",
    aliases: [
      "claude"
    ],
    status: "have",
    evidence: {
      es: "resumen del CV",
      en: "CV summary"
    }
  },
  {
    name: "Gemini",
    aliases: [
      "gemini"
    ],
    status: "have",
    evidence: {
      es: "resumen del CV",
      en: "CV summary"
    }
  },
  {
    name: "Datadog",
    aliases: [
      "datadog"
    ],
    status: "have",
    evidence: {
      es: "resumen del CV",
      en: "CV summary"
    }
  },
  {
    name: "dataLayer",
    aliases: [
      "datalayer"
    ],
    status: "have",
    evidence: {
      es: "resumen del CV",
      en: "CV summary"
    }
  }
];

export const missingTech: MissingItem[] = [
  { name: "Python", aliases: ["python"] },
  { name: "Kubernetes", aliases: ["kubernetes", "k8s"] },
  { name: "Svelte", aliases: ["svelte"] },
  { name: "React Native", aliases: ["react native"] },
  { name: "Cypress", aliases: ["cypress"] },
  { name: "Playwright", aliases: ["playwright"] },
  { name: "Figma", aliases: ["figma"] },
  { name: "Sass / SCSS", aliases: ["sass", "scss"] },
  { name: "SQL / PostgreSQL", aliases: ["sql$", "postgres", "postgresql", "mysql"] },
  { name: "Google Cloud", aliases: ["gcp$", "google cloud"] },
  { name: "Terraform", aliases: ["terraform"] },
  { name: "C#", aliases: ["c#"] },
  { name: "Ruby", aliases: ["ruby"] },
  { name: "Flutter", aliases: ["flutter"] },
  { name: "Kotlin", aliases: ["kotlin"] },
  { name: "Swift", aliases: ["swift$"] },
  { name: "Jenkins", aliases: ["jenkins"] },
  { name: "GitHub Actions", aliases: ["github actions"] },
  { name: "Zustand", aliases: ["zustand"] },
  { name: "Webpack", aliases: ["webpack"] },
  { name: "Vite", aliases: ["vite$"] },
  { name: "Nuxt", aliases: ["nuxtjs", "nuxt$"] },
];
