# Rajwada Retreats – Royal Stays of India 🦚🐘

A multi-page travel & hotel-booking website (HTML5 + CSS3 + JavaScript, no frameworks).
Open `index.html` in a browser, or use VS Code "Live Server".

> All hotels, prices and reviews are **sample data** for a college project.

## Pages
| Page | What it does |
|---|---|
| `index.html` | Hero with animated peacock + elephant parade, stats counters, featured stays, live-weather destinations, experiences, packages, review slider, FAQ |
| `hotels.html` | Search, filters (state, type, amenities, price slider, rating), sort, compare up to 3 hotels, hotel details pop-up, sortable tariff table |
| `destinations.html` | 12 Indian destinations with **live weather** (Open-Meteo API) |
| `booking.html` | Validated form, live price calculator (room type, extras, promo codes, GST slabs), booking history, JSON download, print receipt |
| `about.html` / `contact.html` | Story, timeline, glossary, table / validated contact form using Promises |

Promo codes: `NAMASTE10`, `SHAHI15` (3+ nights), `MOR500`.

## Syllabus map
**Unit 1 – HTML5**: semantic tags (`header, nav, main, section, article, aside, figure, address, time, details`), tables with `caption/scope/tfoot`, many form inputs (`date, tel, number, range, search, radio, checkbox, datalist, textarea`), accessibility (skip link, labels, ARIA, focus ring, `lang`, reduced motion), SEO (title, meta description, Open Graph, JSON-LD).
**Unit 2 – CSS3**: variables, cascade/specificity, Flexbox + Grid, **mobile-first** `min-width` media queries (`responsive.css`), dark mode via variable swap, transitions, transforms, `@keyframes` (`animations.css`), print stylesheet.
**Unit 3 – JavaScript**: `const/let`, template literals, destructuring, spread, arrow functions, closures (`debounce`, promo engine, slider), array methods, `Set`, `Date`, classes (`Booking`), `try/catch/finally`, IIFE modules on a `RW` namespace.
**Unit 4 – Browser JS**: DOM selection & manipulation, event delegation, form validation, `localStorage` + JSON, `IntersectionObserver`, **Fetch API, promises, async/await, `Promise.allSettled`**, timeout with `AbortController`, error handling (`weather.js`).

## Folder structure
```
css/  style.css (main) · animations.css · responsive.css
js/   data.js · utils.js · art.js · weather.js · main.js · home.js · hotels.js · destinations.js · booking.js · contact.js · about.js
```
All artwork (peacock, elephants, palaces) is drawn with SVG code in `js/art.js`, so there are no image files to break.
Fonts load from Google Fonts; if offline, the site falls back to system fonts.
