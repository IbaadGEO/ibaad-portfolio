# Ibaad Sidik — Portfolio

A personal portfolio connecting geology, natural hazards, GIS and programming. Explore my projects and experience through a draggable ball of 90 keycaps, built with HTML, CSS 3D transforms and vanilla JavaScript.

**[Open the live portfolio](https://ibaad-portfolio-gamma.vercel.app)**

## Explore

- Public projects: GeoHand, Trishuli Flood Trace, ECG Arrhythmia CNN and my HoloHand fork.
- Research: NERC-funded seismic-risk placement at the University of Cambridge.
- Coursework and fieldwork: geochemistry, GIS terrain analysis, geothermal energy and geological mapping.
- Contact: [LinkedIn](https://www.linkedin.com/in/ibaadsidik/) or [email](mailto:ibaad.sidik1@gmail.com).

Drag the ball to rotate it. Hover to preview a key, click to keep it selected, or use the navigation and toolkit chips. Focus the ball and use arrow keys to explore the letter keys, Enter to select, and Escape to reset. The page respects the system's reduced-motion preference.

## Run locally

Requires Node.js 18 or later. No dependency installation is needed.

```sh
npm run dev
```

Open the local URL printed in the terminal. Use an HTTP server rather than opening the HTML file directly, because the app uses JavaScript modules.

```sh
npm test
```

The self-check covers the key layout, focus rotations, navigation targets and core content constraints.

## My year in code

/wrapped/ plays five slides of my public GitHub year in a WebGL shader and exports them as an MP4 in the browser (WebCodecs through [Mediabunny](https://mediabunny.dev/), with a MediaRecorder fallback). The idea and approach come from [Avi Vashishta's GitHub Wrapped](https://www.avivashishta.com/blog/github-wrapped-video-webgl).

The numbers are baked into dist/wrapped/data.json, so the page needs no backend. Refresh them with:

\sh
npm run wrapped-data
\\n
With GITHUB_TOKEN set, languages are weighted by commits; private repositories are always left out.

## Deploy to Vercel

Import this repository into Vercel. The included `vercel.json` selects the static `dist` directory and skips installation and building. The production branch is `main`.

The website has no backend, environment variables, analytics or camera access. The three typefaces load from Fontshare and Google Fonts, with local system-font fallbacks.

## Edit

- `dist/content.js`: key stories, colours and project links.
- `dist/index.html`: introduction, navigation and contact links.
- `dist/style.css`: appearance and responsive layouts.
- `dist/app.js`: ball interactions and lighting.
- `dist/logo.svg`: portfolio wordmark.

## Project credits

The portfolio links to the projects below; their code and media are not bundled here. Each project's own licence and third-party credits apply.

- [GeoHand](https://github.com/IbaadGEO/geohand): developed by Ibaad Sidik; hand tracking builds on Tuba Khan's HoloHand.
- [Trishuli Flood Trace](https://github.com/IbaadGEO/trishuli-flood-trace): an evidence-led geospatial reconstruction by Ibaad Sidik.
- [ECG Arrhythmia CNN](https://github.com/IbaadGEO/ecg-arrhythmia-cnn): a personal machine-learning project, not a medical device.
- [HoloHand fork](https://github.com/IbaadGEO/HoloHand-Gesture-Agent-3D): original project by [Tuba Khan](https://github.com/tubakhxn/HoloHand-Gesture-Agent-3D); Ibaad's fork adds testing, gesture reliability improvements and an Earth's Interior model.

Typefaces: Clash Display and Cabinet Grotesk from [Fontshare](https://www.fontshare.com/), and Instrument Serif from [Google Fonts](https://fonts.google.com/specimen/Instrument+Serif).
