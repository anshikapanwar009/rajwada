/* ==========================================================================
   home.js  –  home page only
   SYLLABUS: Unit 3 → arrays (sort, slice, map, reduce), closures
             Unit 4 → DOM events, IntersectionObserver, timers, form handling
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, formatINR, stars, escapeHTML, store, toast } = RW.utils;
  const { HOTELS, DESTINATIONS, EXPERIENCES, PACKAGES, REVIEWS, FAQS } = RW.data;

  // ---- Hero artwork ---------------------------------------------------------
  $('#peacock').innerHTML = RW.art.peacock();
  $('#parade').innerHTML = RW.art.parade(10) + RW.art.parade(10);   // doubled so the loop never shows a gap
  $('#diyas').innerHTML = Array.from({ length: 9 }, () => RW.art.diya()).join('');
  $('#hero-mandala').innerHTML = RW.art.mandala();

  // Click (or press Enter on) the peacock → it dances
  const peacockBtn = $('#peacock-btn');
  const dance = () => {
    peacockBtn.classList.remove('dance');
    void peacockBtn.offsetWidth;                // restart the CSS animation
    peacockBtn.classList.add('dance');
    toast('Mor naach raha hai! 🦚 Dekho dekho!');
  };
  peacockBtn.addEventListener('click', dance);

  // ---- Search box -----------------------------------------------------------
  $('#city-list').innerHTML = [...new Set([...DESTINATIONS.map((d) => d.name), ...HOTELS.map((h) => h.name)])]
    .map((v) => `<option value="${escapeHTML(v)}"></option>`).join('');
  $('#hero-search').addEventListener('submit', (e) => {
    e.preventDefault();
    location.href = 'hotels.html?q=' + encodeURIComponent($('#hero-q').value.trim());
  });

  // ---- Ticker (text is doubled so it loops smoothly) -------------------------
  const phrases = ['Padharo Mhare Desh', 'Atithi Devo Bhava', 'Ekdum Shaandaar Stays', 'Paisa Vasool', 'Jhakaas Views', 'Dil Khush Service', 'Bindaas Holidays', 'Ek Number Hospitality'];
  const strip = phrases.map((p) => `<span>🦚 ${p}</span>`).join('');
  $('#ticker').innerHTML = strip + strip;

  // ---- Stats: numbers are calculated from the data, then counted up ----------
  const averageRating = HOTELS.reduce((sum, h) => sum + h.rating, 0) / HOTELS.length;
  const STATS = [
    { label: 'Royal stays', value: HOTELS.length, suffix: '' },
    { label: 'Destinations', value: DESTINATIONS.length, suffix: '' },
    { label: 'Happy mehmaan', value: 50000, suffix: '+' },
    { label: 'Average rating', value: averageRating, suffix: '★', decimals: 1 }
  ];
  $('#stats').innerHTML = STATS.map((s) => `<div class="stat reveal"><strong data-to="${s.value}" data-dec="${s.decimals || 0}" data-suffix="${s.suffix}">0</strong>${s.label}</div>`).join('');

  function countUp(el) {
    const to = +el.dataset.to, dec = +el.dataset.dec, suffix = el.dataset.suffix, duration = 1400;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);                       // ease-out
      el.textContent = (to * eased).toLocaleString('en-IN', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  const statObserver = new IntersectionObserver((entries, obs) => entries.forEach((en) => {
    if (en.isIntersecting) { countUp($('strong', en.target)); obs.unobserve(en.target); }
  }), { threshold: 0.5 });
  $$('.stat').forEach((el) => statObserver.observe(el));

  // ---- Featured stays: top 4 by rating ---------------------------------------
  const topFour = [...HOTELS].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews).slice(0, 4);
  $('#featured').innerHTML = topFour.map((h) => RW.ui.hotelCard(h, { reveal: true })).join('');

  // ---- Destinations teaser (with live weather) -------------------------------
  const teaser = [1, 2, 6, 7].map((id) => DESTINATIONS.find((d) => d.id === id));
  $('#teaser').innerHTML = teaser.map((d) => RW.ui.destCard(d, { reveal: true })).join('');
  RW.weather.paint(teaser);                                       // async, fills chips when ready

  // ---- Experiences + packages ------------------------------------------------
  $('#experiences').innerHTML = EXPERIENCES.map((x) => `<div class="box reveal"><span class="emoji" aria-hidden="true">${x.icon}</span><h3>${x.title}</h3><p>${x.text}</p></div>`).join('');
  $('#packages').innerHTML = PACKAGES.map((p) => `
    <div class="box package reveal">
      <span class="emoji" aria-hidden="true">${p.icon}</span>
      <h3>${p.name}</h3>
      <p>${p.route}</p>
      <p><small>${p.nights} nights · stays, breakfast & transfers</small></p>
      <div class="row"><span class="price"><small>from </small>${formatINR(p.price)}<small> / person</small></span>
      <a class="btn small" href="contact.html?topic=package&name=${encodeURIComponent(p.name)}">Enquire</a></div>
    </div>`).join('');

  // ---- Testimonial slider ----------------------------------------------------
  // `current` and `timer` live inside this closure; only go() and the buttons can touch them.
  (function slider() {
    let current = 0, timer;
    const box = $('#slides');
    box.innerHTML = REVIEWS.map((r, i) => `
      <figure class="slide ${i === 0 ? 'active' : ''}">
        <blockquote>“${r.text}”</blockquote>
        <div class="stars" aria-label="${r.stars} out of 5">${stars(r.stars)}</div>
        <figcaption><strong>${r.name}</strong> · ${r.from}<br><small>Stayed at ${r.stay}</small></figcaption>
      </figure>`).join('');
    $('#dots').innerHTML = REVIEWS.map((_, i) => `<button class="dot" data-go="${i}" aria-label="Show review ${i + 1}"></button>`).join('');
    const slides = $$('.slide', box), dots = $$('.dot');

    function go(i) {
      current = (i + slides.length) % slides.length;              // wraps around at both ends
      slides.forEach((s, n) => s.classList.toggle('active', n === current));
      dots.forEach((d, n) => d.setAttribute('aria-current', n === current));
    }
    const auto = () => { clearInterval(timer); timer = setInterval(() => go(current + 1), 6000); };

    $('#prev').addEventListener('click', () => { go(current - 1); auto(); });
    $('#next').addEventListener('click', () => { go(current + 1); auto(); });
    $('#dots').addEventListener('click', (e) => { const b = e.target.closest('[data-go]'); if (b) { go(+b.dataset.go); auto(); } });
    $('#slider').addEventListener('mouseenter', () => clearInterval(timer));
    $('#slider').addEventListener('mouseleave', auto);
    go(0); auto();
  })();

  // ---- FAQ -------------------------------------------------------------------
  $('#faq').innerHTML = FAQS.map((f) => `<details><summary>${f.q}</summary><p>${f.a}</p></details>`).join('');
  // only keep one answer open at a time
  $('#faq').addEventListener('toggle', (e) => {
    if (e.target.open) $$('details', $('#faq')).forEach((d) => { if (d !== e.target) d.open = false; });
  }, true);

  RW.ui.reveal();
})();
