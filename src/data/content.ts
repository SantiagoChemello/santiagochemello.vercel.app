export const profile = {
  name: 'Santiago Chemello',
  role: 'AI Engineer · Software Developer',
  intro: 'I build digital experiences and explore the intersection of software and AI.',
  email: 'chemello.santiago8@gmail.com',
  cv: '/Santiago_Chemello_Resume.pdf',
  github: 'https://github.com/SantiagoChemello',
  linkedin: 'https://www.linkedin.com/in/santiago-chemello-2b2b86295/',
}

export const about =
  "I'm Santiago Chemello, a Computer Engineering student at Universidad ORT Uruguay with a year and a half of hands-on experience building software. I care about code quality, continuous learning and working well as a team."

export interface Job { title: string; place?: string; when?: string; detail: string }

export const experience: Job[] = [
  {
    title: 'Junior Software Developer',
    place: 'Tekh Studios, Montevideo',
    when: 'March 2024 to September 2025',
    detail: 'Built web applications with Ruby on Rails in a Scrum team, brought AI tools into the development workflow and wrote the technical documentation.',
  },
  {
    title: 'Computer Engineering',
    place: 'Universidad ORT Uruguay',
    when: '2020 to present',
    detail: 'Third-year student. Coursework in application design, clean code, databases, network programming and agile software engineering.',
  },
  {
    title: 'Tools and languages',
    detail: 'TypeScript, React, Ruby on Rails, Python, C#, Java, MySQL and PostgreSQL. Native Spanish, C2 English.',
  },
]

export interface Project {
  name: string
  description: string
  stack: string
  /** Leave out until there is a real screenshot: projects without one are not shown. */
  image?: { src: string; alt: string; position?: string }
  link?: string
}

export const projects: Project[] = [
  // TODO: add description, stack, image and link, and MozHub will appear on the page.
  { name: 'MozHub', description: '', stack: '' },
  {
    name: 'Bloomly',
    description: 'A lifestyle growth app that turns self-development into a structured, rewarding journey.',
    stack: 'TypeScript',
    image: { src: '/bloomly.jpg', alt: 'Bloomly sign-in screen on a phone', position: '50% 60%' },
    link: 'https://github.com/SantiagoChemello/bloomly-app',
  },
  {
    name: 'Taskify',
    description: 'A minimalist web app for organizing personal and professional tasks day by day.',
    stack: 'Ruby on Rails',
    image: { src: '/taskify.jpg', alt: 'Taskify task list on a laptop', position: '50% 45%' },
    link: 'https://github.com/SantiagoChemello/taskify-app',
  },
  // TODO: same as MozHub.
  { name: 'DarkKitchen', description: '', stack: '' },
]
