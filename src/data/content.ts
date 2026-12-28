export type Lang = 'en' | 'es'

export const links = {
  email: 'chemello.santiago8@gmail.com',
  github: 'https://github.com/SantiagoChemello',
  linkedin: 'https://www.linkedin.com/in/santiago-chemello-2b2b86295/',
  cv: { en: '/Santiago_Chemello_Resume.pdf', es: '/CV%20Santiago%20Chemello.pdf' } satisfies Record<Lang, string>,
}

export interface Job { title: string; place?: string; when?: string; detail: string }

export interface Project {
  name: string
  stack: string
  /** Leave out until there is a real screenshot: projects without one are not shown. */
  image?: { src: string; position?: string; alt: Record<Lang, string> }
  description: Record<Lang, string>
  link?: string
}

export const projects: Project[] = [
  // TODO: add description, stack, image and link, and MozHub will appear on the page.
  { name: 'MozHub', stack: '', description: { en: '', es: '' } },
  {
    name: 'Bloomly',
    stack: 'TypeScript',
    image: {
      src: '/bloomly.jpg',
      position: '50% 60%',
      alt: { en: 'Bloomly sign-in screen on a phone', es: 'Pantalla de inicio de sesión de Bloomly en un celular' },
    },
    description: {
      en: 'A lifestyle growth app that turns self-development into a structured, rewarding journey.',
      es: 'Una app de crecimiento personal que convierte el desarrollo propio en un camino ordenado y motivador.',
    },
    link: 'https://github.com/SantiagoChemello/bloomly-app',
  },
  {
    name: 'Taskify',
    stack: 'Ruby on Rails',
    image: {
      src: '/taskify.jpg',
      position: '50% 45%',
      alt: { en: 'Taskify task list on a laptop', es: 'Lista de tareas de Taskify en una laptop' },
    },
    description: {
      en: 'A minimalist web app for organizing personal and professional tasks day by day.',
      es: 'Una app web minimalista para organizar las tareas personales y del trabajo, día a día.',
    },
    link: 'https://github.com/SantiagoChemello/taskify-app',
  },
  // TODO: same as MozHub.
  { name: 'DarkKitchen', stack: '', description: { en: '', es: '' } },
]

const en = {
  meta: {
    title: 'Santiago Chemello, AI Engineer and Software Developer',
    description: 'Santiago Chemello, AI Engineer and Software Developer from Montevideo, Uruguay.',
  },
  hero: {
    title: ['Hey,', "I'm Santi."],
    role: 'AI Engineer · Software Developer',
    intro: 'I build digital experiences and explore the intersection of software and AI.',
    work: 'See my work',
    cv: 'Read my CV',
    status: { title: 'status', text: 'Currently at Mozart' },
    hint: 'Scroll down, the mate comes with you',
  },
  scene: {
    normal: 'Santi at his desk with headphones on, typing on a laptop, drawn in text characters',
    halloween: 'Santi at his desk in a witch hat beside a carved pumpkin, under a full moon, drawn in text characters',
    christmas: 'Santi at his desk in a Santa hat, in front of a Christmas tree, drawn in text characters',
  },
  mate: {
    label: 'A mate with its metal straw, drawn in text characters and slowly turning',
    refill: 'Mate refill',
    tap: 'Pour water into the mate',
    ask: 'This mate is losing its flavor.',
    pour: 'Pour water',
    later: 'Later',
    fresh: 'Good as new.',
  },
  experience: {
    title: 'Experience',
    jobs: [
      {
        title: 'AI Engineer',
        place: 'Mozart, Montevideo',
        when: 'March 2026 to present',
        // TODO: say what you build there, in a sentence of your own.
        detail: 'Mozart builds AI voice agents that take over call center work, from collections to customer support.',
      },
      {
        title: 'Software Developer',
        place: 'Tekh Studios, Montevideo',
        when: 'March 2024 to September 2025',
        detail: 'Built web applications with Ruby on Rails in a Scrum team, brought AI tools into the development workflow and wrote the technical documentation.',
      },
      {
        title: 'Computer Science',
        place: 'Universidad ORT Uruguay',
        when: '2020 to present',
        detail: 'Third-year student. Coursework in application design, clean code, databases, network programming and agile software engineering.',
      },
      {
        title: 'Tools and languages',
        detail: 'TypeScript, React, Ruby on Rails, Python, C#, Java, MySQL and PostgreSQL. Native Spanish, C2 English.',
      },
    ] as Job[],
  },
  work: { title: 'Selected work', repository: 'View repository' },
  about: {
    title: 'About',
    text: "I'm Santiago Chemello, AI Engineer at Mozart and a Computer Science student at Universidad ORT Uruguay, with more than two years of experience building software. I care about code quality, continuous learning and working well as a team.",
  },
  contact: {
    title: "Let's work together",
    text: 'Have a project, an idea or a question in mind? Write to me.',
    copy: 'Copy email address',
    copied: 'Copied to your clipboard',
    failed: "Couldn't copy it, sorry",
    cv: 'CV',
    offer: 'One more before you go?',
    pour: 'Pour another',
    pouring: 'Hold on, water coming.',
    fresh: "Say gracias when you've had enough.",
  },
}

export type Copy = typeof en

const es: Copy = {
  meta: {
    title: 'Santiago Chemello, AI Engineer y Software Developer',
    description: 'Santiago Chemello, AI Engineer y Software Developer de Montevideo, Uruguay.',
  },
  hero: {
    title: ['Hola,', 'soy Santi.'],
    role: 'AI Engineer · Software Developer',
    intro: 'Creo experiencias digitales y exploro el cruce entre el software y la IA.',
    work: 'Ver proyectos',
    cv: 'Leer mi CV',
    status: { title: 'estado', text: 'Actualmente en Mozart' },
    hint: 'Bajá, que el mate va con vos',
  },
  scene: {
    normal: 'Santi en su escritorio, con auriculares y tipeando en una laptop, dibujado con caracteres de texto',
    halloween: 'Santi en su escritorio con sombrero de bruja, al lado de una calabaza tallada y bajo la luna llena, dibujado con caracteres de texto',
    christmas: 'Santi en su escritorio con gorro de Papá Noel, delante de un árbol de Navidad, dibujado con caracteres de texto',
  },
  mate: {
    label: 'Un mate con su bombilla, dibujado con caracteres de texto y girando despacio',
    refill: 'Cebar el mate',
    tap: 'Echarle agua al mate',
    ask: 'Este mate se está lavando.',
    pour: 'Cebar',
    later: 'Después',
    fresh: 'Como nuevo.',
  },
  experience: {
    title: 'Experiencia',
    jobs: [
      {
        title: 'AI Engineer',
        place: 'Mozart, Montevideo',
        when: 'Marzo de 2026 al presente',
        // TODO: contar qué hacés ahí, en una frase tuya.
        detail: 'Mozart desarrolla agentes de voz con IA que se ocupan del trabajo de un call center, desde cobranzas hasta atención al cliente.',
      },
      {
        title: 'Desarrollador de Software',
        place: 'Tekh Studios, Montevideo',
        when: 'Marzo de 2024 a septiembre de 2025',
        detail: 'Desarrollé aplicaciones web con Ruby on Rails en un equipo Scrum, sumé herramientas de IA al flujo de trabajo y escribí la documentación técnica.',
      },
      {
        title: 'Licenciatura en Sistemas',
        place: 'Universidad ORT Uruguay',
        when: '2020 al presente',
        detail: 'Cursando tercer año. Materias de diseño de aplicaciones, clean code, bases de datos, programación de redes e ingeniería de software ágil.',
      },
      {
        title: 'Herramientas e idiomas',
        detail: 'TypeScript, React, Ruby on Rails, Python, C#, Java, MySQL y PostgreSQL. Español nativo, inglés C2.',
      },
    ],
  },
  work: { title: 'Proyectos', repository: 'Ver repositorio' },
  about: {
    title: 'Sobre mí',
    text: 'Soy Santiago Chemello, AI Engineer en Mozart y estudiante de Licenciatura en Sistemas en la Universidad ORT Uruguay, con más de dos años de experiencia desarrollando software. Me importan la calidad del código, seguir aprendiendo y trabajar bien en equipo.',
  },
  contact: {
    title: 'Trabajemos juntos',
    text: '¿Tenés un proyecto, una idea o una pregunta? Escribime.',
    copy: 'Copiar el mail',
    copied: 'Copiado al portapapeles',
    failed: 'No se pudo copiar',
    cv: 'CV',
    offer: '¿Uno más antes de irte?',
    pour: 'Cebar otro',
    pouring: 'Pará, que va el agua.',
    fresh: 'Decí gracias cuando no quieras más.',
  },
}

export const copy: Record<Lang, Copy> = { en, es }
