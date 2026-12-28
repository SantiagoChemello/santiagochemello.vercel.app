# [Santiago Chemello's portfolio](https://santiagochemello.vercel.app)

One-page portfolio built with React, TypeScript, Vite and Tailwind.

```bash
npm install
npm run dev
```

## Where things are

- `src/data/content.ts`: all the text, in English and Spanish, plus projects and links. A project shows up once it has an `image`.
- `src/lib/lang.ts`: picks the language from the browser and remembers the visitor's choice. Force one with `?lang=es` or `?lang=en`.
- `src/data/santi/`: the drawings of Santi at his desk (all year, Halloween and Christmas).
- `src/lib/season.ts`: the dates for each drawing. Preview one with `?season=halloween`, `?season=christmas` or `?season=normal`.
- `src/lib/mate.ts`: draws the 3D mate and the thermos in characters.
- `src/lib/companion.ts`: moves the mate with the scroll, the refill, the pointer's trail and the river.
