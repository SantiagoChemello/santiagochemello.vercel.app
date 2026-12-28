export type Lang = 'en' | 'es'

export const links = {
  email: 'chemello.santiago8@gmail.com',
  github: 'https://github.com/SantiagoChemello',
  mozart: 'https://mozarth.com/es',
  linkedin: 'https://www.linkedin.com/in/santiago-chemello-2b2b86295/',
  cv: { en: '/Santiago_Chemello_Resume.pdf', es: '/CV%20Santiago%20Chemello.pdf' } satisfies Record<Lang, string>,
}

export interface Job { title: string; place?: string; link?: string; when?: string; detail: string }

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
    status: { title: 'status', text: 'Currently at', place: 'Mozart' },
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
        link: links.mozart,
        when: 'March 2026 to present',
        detail: "Building the platform behind AI agents that handle collections and sales over calls and WhatsApp. Mostly platform development, with some work on the agents themselves, weekly meetings with the team and a growing role with clients. I also designed and built the company's landing page from scratch.",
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
        detail: 'Fourth and final year. Coursework in application design, clean code, databases, network programming and agile software engineering.',
      },
      {
        title: 'Tools',
        detail: 'TypeScript, React, Ruby on Rails, Python, C#, Java, MySQL and PostgreSQL. I build with AI every day, so the stack follows the problem: if a project needs something new, I pick it up along the way.',
      },
      {
        title: 'Languages',
        place: 'English C2, certified',
        when: 'Spanish, native',
        detail: "C2 is the highest level there is, so I'm comfortable with meetings, documentation and clients in English.",
      },
    ] as Job[],
  },
  work: { title: 'Selected work', repository: 'View repository' },
  about: {
    title: 'About me',
    pets: {
      title: 'my pets',
      pet: 'Pet',
      invite: 'Pet',
      polo: 'Polo, a white dog with brown patches and one spotted ear',
      leo: 'Leo, a brown dog with a dark muzzle and a friendly smile',
      lana: 'Lana, a black brindle dog with her tongue out',
    },
    text: "I'm Santiago Chemello, AI Engineer at Mozart and a Computer Science student at Universidad ORT Uruguay, with more than two years of experience building software. I care about code quality, continuous learning and working well as a team.",
    personal: 'Away from work I enjoy video games, listening to music and playing football, like any good Uruguayan.',
  },
  contact: {
    title: "Let's work together",
    text: "I'm always open to new opportunities. If you have a project or an idea in mind, write to me.",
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
    status: { title: 'estado', text: 'Actualmente en', place: 'Mozart' },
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
        link: links.mozart,
        when: 'Marzo de 2026 al presente',
        detail: 'Desarrollo la plataforma detrás de agentes de IA que gestionan cobranzas y ventas por llamadas y WhatsApp. Sobre todo trabajo en la plataforma, con algo de desarrollo en los propios agentes, reuniones semanales con el equipo y cada vez más contacto con clientes. También diseñé y desarrollé desde cero la landing de la empresa.',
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
        detail: 'Cursando cuarto y último año. Materias de diseño de aplicaciones, clean code, bases de datos, programación de redes e ingeniería de software ágil.',
      },
      {
        title: 'Herramientas',
        detail: 'TypeScript, React, Ruby on Rails, Python, C#, Java, MySQL y PostgreSQL. Trabajo con IA todos los días, así que el stack lo define el problema: si un proyecto pide algo nuevo, lo aprendo en el camino.',
      },
      {
        title: 'Idiomas',
        place: 'Inglés C2, certificado',
        when: 'Español nativo',
        detail: 'El C2 es el nivel más alto que existe, así que puedo tener reuniones, escribir documentación y hablar con clientes en inglés sin problema.',
      },
    ],
  },
  work: { title: 'Proyectos', repository: 'Ver repositorio' },
  about: {
    title: 'Sobre mí',
    pets: {
      title: 'mis mascotas',
      pet: 'Mimar',
      invite: 'Mimar a',
      polo: 'Polo, un perro blanco con manchas marrones y una oreja a lunares',
      leo: 'Leo, un perro marrón de hocico oscuro y sonrisa simpática',
      lana: 'Lana, una perra negra atigrada con la lengua afuera',
    },
    text: 'Soy Santiago Chemello, AI Engineer en Mozart y estudiante de Licenciatura en Sistemas en la Universidad ORT Uruguay, con más de dos años de experiencia desarrollando software. Me importan la calidad del código, seguir aprendiendo y trabajar bien en equipo.',
    personal: 'Fuera del trabajo disfruto los videojuegos, escuchar música y jugar al fútbol, como cualquier uruguayo.',
  },
  contact: {
    title: 'Trabajemos juntos',
    text: 'Siempre estoy abierto a nuevas oportunidades. Si tenés un proyecto o una idea en mente, escribime.',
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
