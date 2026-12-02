/* ==========================================================================
   weather.js  –  live "mausam" (weather) from the free Open-Meteo API
   --------------------------------------------------------------------------
   SYLLABUS: Unit 4 → Fetch API, promises, async/await, JSON, API consumption,
                       basic error handling for API calls
   No API key is needed. If the internet is down the site still works – we just
   show a friendly message instead of the temperature.
   ========================================================================== */
window.RW = window.RW || {};

RW.weather = (() => {
  'use strict';
  const { store } = RW.utils;

  const CACHE_KEY = 'rw_weather_cache';
  const CACHE_MS = 30 * 60 * 1000;           // reuse a result for 30 minutes
  const TIMEOUT_MS = 8000;

  // WMO weather codes → emoji + Hinglish description
  const describe = (code) => {
    if (code === 0)                       return { icon: '☀️', text: 'Dhoop khili hai' };
    if (code <= 2)                        return { icon: '🌤️', text: 'Halke baadal' };
    if (code === 3)                       return { icon: '☁️', text: 'Baadal chhaye hain' };
    if (code === 45 || code === 48)       return { icon: '🌫️', text: 'Kohra' };
    if (code >= 51 && code <= 57)         return { icon: '🌦️', text: 'Halki phuhaar' };
    if ((code >= 61 && code <= 67) || (code >= 80 && code <= 82)) return { icon: '🌧️', text: 'Baarish ho rahi hai' };
    if (code >= 71 && code <= 77)         return { icon: '❄️', text: 'Barfbaari' };
    if (code >= 95)                       return { icon: '⛈️', text: 'Garaj ke saath toofan' };
    return { icon: '🌡️', text: 'Mausam badal raha hai' };
  };

  // fetch() never rejects on a 404/500, so we check res.ok ourselves.
  // AbortController cancels the request if the network is too slow.
  async function getJSON(url) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`Server replied ${res.status}`);
      return await res.json();
    } catch (err) {
      throw new Error(err.name === 'AbortError' ? 'Request timed out' : err.message);
    } finally {
      clearTimeout(timer);                       // always runs, success or failure
    }
  }

  // Get current weather for ONE place ({id, name, lat, lon}).
  async function get(place) {
    const cache = store.get(CACHE_KEY, {});
    const hit = cache[place.id];
    if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;

    const url = 'https://api.open-meteo.com/v1/forecast'
      + `?latitude=${place.lat}&longitude=${place.lon}`
      + '&current=temperature_2m,weather_code&timezone=auto';
    const json = await getJSON(url);
    if (!json.current) throw new Error('Unexpected response from weather service');

    const data = { temp: Math.round(json.current.temperature_2m), ...describe(json.current.weather_code) };
    cache[place.id] = { at: Date.now(), data };
    store.set(CACHE_KEY, cache);
    return data;
  }

  // Get weather for MANY places at once. Promise.allSettled waits for every
  // request and never throws, so one failed city does not break the others.
  async function getMany(places) {
    const results = await Promise.allSettled(places.map(get));
    return results.map((r, i) => ({
      place: places[i],
      ok: r.status === 'fulfilled',
      data: r.status === 'fulfilled' ? r.value : null,
      error: r.status === 'rejected' ? r.reason.message : null
    }));
  }

  const label = (w) => `${w.icon} ${w.temp}°C · ${w.text}`;

  // Fills every <p data-weather="ID"> chip on the page. Returns how many failed
  // so the page can show one polite message instead of many error boxes.
  async function paint(places) {
    const results = await getMany(places);
    let failed = 0;
    results.forEach(({ place, ok, data }) => {
      const chip = document.querySelector(`[data-weather="${place.id}"]`);
      if (!chip) return;
      chip.classList.remove('loading');
      if (ok) chip.textContent = label(data);
      else { failed++; chip.textContent = `🗓️ Best time: ${place.best}`; }
    });
    return { total: results.length, failed, firstError: results.find((r) => !r.ok)?.error };
  }

  return { get, getMany, paint, describe, label };
})();
