# cards-stacking

A small React + Vite playground exploring different animation styles for a deck of cards rising from below and fanning out. Use the version tabs to switch between takes.

## Versions

- **V1**: Center cards fan first, edges trail like a hand spreading a deck.
- **V2**: Cards stack from outside in by z-index, then spread out together.
- **V3**: Cards rise and spread into a 3D perspective carousel.

## Requirements

- Node.js 18 or newer
- npm (bundled with Node)

## Setup

Clone the repo and install dependencies:

```
git clone <repo-url>
cd cards-stacking
npm install
```

## Run locally

Start the dev server:

```
npm run dev
```

Vite will print a local URL (usually http://localhost:5173). Open it in your browser.

Open `/demo` to play V2 and V3 once from the same closed deck. Each version opens in 600ms, holds open for 100ms, closes in 450ms, and holds closed for 100ms. Click the front card at any time to restart from V2. With reduced motion enabled, playback starts after a click.

## Other scripts

- `npm run build` produces a production build in `dist/`
- `npm run preview` serves the production build locally
- `npm run lint` runs ESLint over the project


## Project structure

- `src/App.jsx` version switcher
- `src/Card.jsx` shared card component with the entry, spread, and hover transitions
- `src/StackV1.jsx` through `src/StackV3.jsx` the three animation variants
- `src/App.css` styling for the table, stack, and controls
