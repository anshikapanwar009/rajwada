/* ==========================================================================
   utils.js  –  small helpers used by every page
   --------------------------------------------------------------------------
   SYLLABUS: Unit 3 → functions, closures, scope, dates, strings, error handling
             Unit 4 → DOM selection, localStorage + JSON, form-error helper
   ========================================================================== */
window.RW = window.RW || {};

RW.utils = (() => {
  'use strict';

  // ---- DOM shortcuts -------------------------------------------------------
  const $  = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  // ---- Safe localStorage wrapper ------------------------------------------
  // localStorage only stores text, so we convert with JSON.stringify / parse.
  // try/catch protects us if the data is corrupt or storage is blocked
  // (for example in private mode).
  const store = {
    get(key, fallback = []) {
      try {
        const raw = localStorage.getItem(key);
        return raw === null ? fallback : JSON.parse(raw);
      } catch (err) {
        console.warn(`Could not read "${key}" from storage`, err);
        return fallback;
      }
    },
    set(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (err) {
        console.warn(`Could not save "${key}"`, err);
        return false;
      }
    }
  };

  // ---- Formatting ----------------------------------------------------------
  // Intl.NumberFormat with the "en-IN" locale gives lakh/crore grouping: ₹1,29,999
  const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
  const formatINR = (amount) => inr.format(Math.round(amount));

  const stars = (rating) => {
    const full = Math.round(rating);
    return '★'.repeat(full) + '☆'.repeat(5 - full);
  };

  // Stops people from injecting HTML (<script>…) through form fields.
  const escapeHTML = (text) => String(text).replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

  // ---- Dates ---------------------------------------------------------------
  // "2026-12-05" parsed with new Date("2026-12-05") is treated as UTC, which can
  // shift the day in India. Building it from parts keeps it in local time.
  const parseDate = (iso) => {
    const [y, m, d] = iso.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  const toISO = (date) => {
    const pad = (n) => String(n).padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
  };
  const todayISO = () => toISO(new Date());
  const addDays = (iso, n) => { const d = parseDate(iso); d.setDate(d.getDate() + n); return toISO(d); };
  const MS_PER_DAY = 24 * 60 * 60 * 1000;
  const nightsBetween = (fromISO, toISOStr) => {
    if (!fromISO || !toISOStr) return 0;
    return Math.round((parseDate(toISOStr) - parseDate(fromISO)) / MS_PER_DAY);
  };
  const prettyDate = (iso) => parseDate(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

  // Greeting that changes with the time of day, because hospitality!
  const greeting = (name = '') => {
    const hour = new Date().getHours();
    let text;
    if (hour < 5)       text = 'Shubh Ratri';
    else if (hour < 12) text = 'Suprabhat';
    else if (hour < 17) text = 'Namaste';
    else if (hour < 21) text = 'Shubh Sandhya';
    else                text = 'Shubh Ratri';
    return name ? `${text}, ${name} ji` : text;
  };

  // ---- Closures ------------------------------------------------------------
  // debounce() returns a new function that remembers `timer` between calls.
  // That remembered variable is a closure. We use it so the search box
  // waits until you stop typing before filtering.
  const debounce = (fn, wait = 200) => {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), wait);
    };
  };

  // ---- Toast (small pop-up message) ---------------------------------------
  let toastTimer;
  const toast = (message) => {
    const box = $('#toast');
    if (!box) return;
    box.textContent = message;
    box.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => box.classList.remove('show'), 2800);
  };

  // ---- Form helpers --------------------------------------------------------
  // Shows (or clears) the error message in the <small class="error"> next to a field.
  // Returns true when the field is OK, so we can chain with .every(Boolean).
  const setError = (field, message) => {
    const el = typeof field === 'string' ? $('#' + field) : field;
    if (!el) return true;
    const holder = el.closest('.field') || el.parentElement;
    const note = $('.error', holder);
    el.classList.toggle('invalid', Boolean(message));
    el.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (note) note.textContent = message || '';
    return !message;
  };

  // Creates a tiny id for a booking, e.g. "RW-4F7K2Q"
  const makeRef = () => 'RW-' + Math.random().toString(36).slice(2, 8).toUpperCase();

  // Lets the user save an object as a .json file (uses Blob + a temporary link)
  const downloadJSON = (filename, data) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: filename });
    document.body.append(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return { $, $$, store, formatINR, stars, escapeHTML, parseDate, toISO, todayISO, addDays,
           nightsBetween, prettyDate, greeting, debounce, toast, setError, makeRef, downloadJSON };
})();
