/* ==========================================================================
   destinations.js  –  Destinations page with LIVE weather (Fetch API)
   SYLLABUS: Unit 4 → async/await, promises, Fetch, JSON, error handling
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, debounce } = RW.utils;
  const { DESTINATIONS } = RW.data;
  const { wishlist } = RW.ui;

  const categories = [...new Set(DESTINATIONS.map((d) => d.category))].sort();
  $('#d-cat').innerHTML = '<option value="">All kinds of trips</option>' + categories.map((c) => `<option>${c}</option>`).join('');
  $('#d-q').value = new URLSearchParams(location.search).get('q') || '';

  function render() {
    const q = $('#d-q').value.trim().toLowerCase(), cat = $('#d-cat').value, saved = $('#d-saved').checked;
    const list = DESTINATIONS.filter((d) =>
      `${d.name} ${d.state} ${d.famous.join(' ')}`.toLowerCase().includes(q)
      && (!cat || d.category === cat)
      && (!saved || wishlist.has('d:' + d.id)));
    $('#d-count').textContent = `${list.length} destination${list.length === 1 ? '' : 's'}`;
    $('#d-grid').innerHTML = list.length
      ? list.map((d) => RW.ui.destCard(d)).join('')
      : '<div class="box center" style="grid-column:1/-1"><h3>Yeh jagah abhi hamari list mein nahi hai 🗺️</h3><p>Try another name or category.</p></div>';
    showWeather(list);
  }

  // Weather is fetched once and then painted onto the chips every time we re-render.
  // Results are cached in localStorage (see weather.js) so filtering is instant.
  async function showWeather(list) {
    const note = $('#d-status');
    note.className = 'msg warn status';
    note.textContent = '⏳ Live mausam laa rahe hain…';
    try {
      const { total, failed, firstError } = await RW.weather.paint(list);
      if (!total) { note.textContent = ''; note.className = 'status'; return; }
      if (failed === total) {
        note.className = 'msg bad status';
        note.textContent = `Live weather is unavailable right now (${firstError}). Showing the best time to visit instead. The rest of the site works fine!`;
      } else if (failed) {
        note.className = 'msg warn status';
        note.textContent = `Weather loaded for ${total - failed} of ${total} places. The others show their best season.`;
      } else {
        note.className = 'msg ok status';
        note.textContent = '✅ Live temperatures from Open-Meteo.com';
      }
    } catch (err) {                                     // safety net: should not normally happen
      note.className = 'msg bad status';
      note.textContent = 'Something went wrong while loading the weather: ' + err.message;
    }
  }

  $('#d-q').addEventListener('input', debounce(render, 250));
  $('#d-cat').addEventListener('change', render);
  $('#d-saved').addEventListener('change', render);
  $('#d-form').addEventListener('submit', (e) => e.preventDefault());
  document.addEventListener('wishchange', () => $('#d-saved').checked && render());
  render();
})();
