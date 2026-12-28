# Santiago Chemello's portfolio

**[santiagochemello.vercel.app](https://santiagochemello.vercel.app)**

[![The first screen: "Hey, I'm Santi." next to a drawing of Santi at his desk, made of text characters](docs/preview.png)](https://santiagochemello.vercel.app)

A one-page portfolio in English and Spanish, with a mate that keeps you company while you read.

## What it does

- **The mate:** a 3D mate drawn in text characters. It leaves Santi's desk as you scroll, waits in the corner and loses its flavor as you read, until you pour it more water. Drag it to turn it.
- **Santi at his desk:** also drawn in characters. He types, blinks and dresses up for Halloween and Christmas on his own.
- **Two languages:** English by default, with a switch to Spanish that it remembers. The CV comes in both.
- **Every screen:** from small phones to ultrawide monitors. On small screens the mate stays at both ends of the page.
- **Easy on the device:** the drawings are painted on canvas, rest when out of sight and slow down on devices that can't keep up. With reduced motion turned on, everything stays still.

## Built with

React 19, TypeScript, Vite and Tailwind CSS. The 3D drawing uses no graphics library. Hosted on Vercel, which deploys `main` on every push.

## Run it

Needs Node 20.19 or later.

```bash
npm install
npm run dev
```

`npm run build` checks the types and builds the site, `npm run preview` serves that build, and `npm run lint` checks the code.

## Where things are

| File | What it holds |
| :-- | :-- |
| `src/data/content.ts` | All the text in both languages, the projects and the links |
| `src/data/santi/` | The drawings of Santi: all year, Halloween and Christmas |
| `src/components/` | The sections of the page and its windows |
| `src/lib/companion.ts` | Moves the mate with the scroll, the refill and the pointer's trail |
| `src/lib/mate.ts` | Draws the mate and the thermos in characters |
| `src/lib/rambla.ts` | The sunset over the river in the contact section |
| `src/lib/glyphs.ts` | Paints characters on canvas quickly |
| `src/lib/season.ts` | The dates for each drawing |
| `public/` | Images and both CVs |

**To add a project,** add it to `projects` in `content.ts`. It shows up once it has an `image`.

**To preview a version,** add `?season=halloween`, `?season=christmas` or `?season=normal` to the address, and `?lang=es` or `?lang=en` for the language.

## Contact

[LinkedIn](https://www.linkedin.com/in/santiago-chemello-2b2b86295/) or [chemello.santiago8@gmail.com](mailto:chemello.santiago8@gmail.com)
