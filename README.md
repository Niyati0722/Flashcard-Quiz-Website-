# Flashcard Quiz App

A simple and engaging Interactive Flashcard Quiz App built with React.js, featuring flip animations, topic selection, and local progress tracking for a fun learning experience — all stored locally with no backend.

## Features
- Topic selection (DSA, HTML, GK)
- Flip cards with smooth 3D animations
- Previous/Next navigation
- Progress indicator (e.g., 3/10 Cards Viewed)
- Optional Quiz Mode to record “knew it / didn’t know” and show accuracy
- Local Storage persistence for last topic, index, theme, mode, and answers
- Theme toggle (light/dark)
- Reset progress per topic
- Responsive, modern UI

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Start the development server:

```bash
npm start
```

The app will run on `http://localhost:3000`.

## Tech Stack
- React 18 (functional components + hooks)
- CSS (no UI frameworks)
- Local Storage API

## Project Structure
```
public/
  index.html
src/
  App.js
  index.js
  styles.css
  data/
    topics.js
package.json
README.md
```

## Notes
- All data is local; no backend required.
- You can extend `src/data/topics.js` with new topics and cards.

## License
MIT


