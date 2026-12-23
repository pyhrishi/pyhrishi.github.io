// The résumé stays a plain document. It only listens for slides, keys and settings.
import { start, cameFrom, $ } from './comfort/core.js';
const l = $('link[rel=up]'), up = { text: l.title, go: () => { location.href = l.href; } };
start({ pull: true, text: '.sheet', where: (k) => (k === 'back' ? (cameFrom() ? { text: 'Back', go: () => history.back() } : up) : k === 'up' ? up : null), describe: () => 'A one-page résumé on white paper: experience, projects, skills and education. There is a button to download it as a PDF.' });
