/* ==========================================================================
   main.js  –  runs on EVERY page
   --------------------------------------------------------------------------
   Builds the header + footer, handles dark mode, the wishlist, the hotel
   detail pop-up, and reusable card templates.
   SYLLABUS: Unit 4 → DOM manipulation, events & delegation, localStorage,
                       IntersectionObserver;  Unit 3 → template literals, closures
   ========================================================================== */
RW.ui = (() => {
  'use strict';
  const { $, $$, store, formatINR, stars, escapeHTML, greeting, toast, setError } = RW.utils;
  const { HOTELS, DESTINATIONS, ROOMS } = RW.data;

  const page = document.body.dataset.page;

  // ------------------------------------------------------------------ THEME
  // Default to the visitor's device preference the first time they visit.
  const preferred = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  document.documentElement.dataset.theme = store.get('rw_theme', preferred);

  // --------------------------------------------------------------- WISHLIST
  // Saved items are strings like "h:3" (hotel 3) or "d:7" (destination 7).
  const WISH_KEY = 'rw_wishlist';
  const wishlist = {
    all: () => store.get(WISH_KEY, []),
    has: (key) => wishlist.all().includes(key),
    toggle(key) {
      const list = wishlist.all();
      const saved = list.includes(key);
      store.set(WISH_KEY, saved ? list.filter((k) => k !== key) : [...list, key]);
      return !saved;                                   // true = now saved
    }
  };

  // ---------------------------------------------------------- CARD TEMPLATES
  const hotelCard = (h, { compare = false, checked = false, reveal = false } = {}) => `
    <article class="card ${reveal ? 'reveal' : ''}" data-hotel-id="${h.id}">
      <div class="thumb">
        ${RW.art.scene(h)}
        <button class="heart" data-wish="h:${h.id}" aria-pressed="${wishlist.has('h:' + h.id)}" aria-label="Save ${escapeHTML(h.name)} to wishlist">♥</button>
        <span class="tag">${h.type} · ${h.city}</span>
      </div>
      <div class="card-body">
        <h3>${h.name}</h3>
        <div class="stars" aria-label="Rated ${h.rating} out of 5">${stars(h.rating)} <small>${h.rating} (${h.reviews.toLocaleString('en-IN')} reviews)</small></div>
        <p>${h.tag}</p>
        <div class="chips">${h.amenities.slice(0, 3).map((a) => `<span>${a}</span>`).join('')}</div>
        ${compare ? `<label class="compare-check"><input type="checkbox" data-compare="${h.id}" ${checked ? 'checked' : ''}> Add to compare</label>` : ''}
        <div class="row">
          <span class="price">${formatINR(h.price)}<small> / night</small></span>
          <span class="row">
            <button class="btn ghost small" data-detail="${h.id}">Details</button>
            <a class="btn small" href="booking.html?hotel=${h.id}">Book</a>
          </span>
        </div>
      </div>
    </article>`;

  const destCard = (d, { reveal = false } = {}) => {
    const stays = HOTELS.filter((h) => h.city === d.name).length;
    return `
    <article class="card ${reveal ? 'reveal' : ''}">
      <div class="thumb">
        ${RW.art.scene(d)}
        <button class="heart" data-wish="d:${d.id}" aria-pressed="${wishlist.has('d:' + d.id)}" aria-label="Save ${d.name} to wishlist">♥</button>
        <span class="tag">${d.category}</span>
      </div>
      <div class="card-body">
        <h3>${d.name}, <small>${d.state}</small></h3>
        <p><em>${d.tag}</em></p>
        <p>${d.desc}</p>
        <div class="chips">${d.famous.map((f) => `<span>${f}</span>`).join('')}</div>
        <p class="weather loading" data-weather="${d.id}" aria-live="polite">Mausam load ho raha hai…</p>
        <div class="row">
          <small>Best time: <strong>${d.best}</strong></small>
          <a class="btn small" href="hotels.html?q=${encodeURIComponent(d.name)}">${stays} stay${stays === 1 ? '' : 's'} →</a>
        </div>
      </div>
    </article>`;
  };

  // ------------------------------------------------------ HEADER / FOOTER
  const NAV = [['index', 'Home'], ['hotels', 'Royal Stays'], ['destinations', 'Destinations'], ['booking', 'Book Now'], ['about', 'About'], ['contact', 'Contact']];

  function buildChrome() {
    const lastGuest = store.get('rw_guest', '');
    $('#site-header').innerHTML = `
      <div class="greeting-bar" role="note">🙏 ${greeting(lastGuest)}! <em>Atithi Devo Bhava</em> – the guest is God.</div>
      <header class="nav-bar">
        <div class="nav-inner">
          <a class="logo" href="index.html" aria-label="Rajwada Retreats home">
            ${RW.art.featherIcon()}<span>Rajwada<small>Royal Retreats of India</small></span>
          </a>
          <nav aria-label="Main menu"><div class="nav-menu" id="nav-menu">
            ${NAV.map(([p, label]) => `<a href="${p}.html" ${p === page ? 'aria-current="page"' : ''}>${label}</a>`).join('')}
          </div></nav>
          <button class="icon-btn" id="wish-open" aria-label="Open saved places">♥<span class="badge" id="wish-count" data-count="0"></span></button>
          <button class="icon-btn" id="theme-toggle" aria-label="Switch between day and night mode"></button>
          <button class="icon-btn" id="burger" aria-label="Open menu" aria-expanded="false" aria-controls="nav-menu">☰</button>
        </div>
      </header>`;

    $('#site-footer').innerHTML = `
      <footer class="site-footer">
        <div class="wrap footer-grid">
          <div>
            <h3>Rajwada Retreats</h3>
            <p>Palaces, havelis, forts and houseboats across India, with the warmth of <em>"Padharo Mhare Desh"</em> in every stay.</p>
            ${RW.art.elephant('#a38b78', '#d9a521', '#fff3c4')}
          </div>
          <div>
            <h4>Explore</h4>
            ${NAV.map(([p, label]) => `<a href="${p}.html">${label}</a>`).join('')}
          </div>
          <div>
            <h4>Contact</h4>
            <address style="font-style:normal">
              📍 12 Connaught Place,<br>New Delhi 110001<br>
              📞 <a href="tel:+919876543210" style="display:inline">+91 98765 43210</a><br>
              ✉️ <a href="mailto:namaste@rajwada.example" style="display:inline">namaste@rajwada.example</a>
            </address>
          </div>
          <div>
            <h4>Royal newsletter</h4>
            <p style="font-size:.9rem">Travel stories and festival offers. No spam, promise!</p>
            <form class="newsletter" id="news-form" novalidate>
              <div class="field" style="flex:1 1 160px">
                <label for="news-email" class="sr-only">Email address</label>
                <input id="news-email" type="email" placeholder="you@example.com" autocomplete="email">
                <small class="error" style="color:#ffb1ba"></small>
              </div>
              <button class="btn gold small" type="submit" style="align-self:start;margin-top:.2rem">Join</button>
            </form>
          </div>
        </div>
        <p class="footer-bottom">© ${new Date().getFullYear()} Rajwada Retreats · A full-stack web development college project · All hotels, prices and reviews are sample data · Made with ❤️ in India</p>
      </footer>`;

    document.body.insertAdjacentHTML('beforeend',
      `<button id="to-top" aria-label="Back to top">↑</button><div id="toast" role="status" aria-live="polite"></div>`);
  }

  function setThemeIcon() {
    const dark = document.documentElement.dataset.theme === 'dark';
    $('#theme-toggle').textContent = dark ? '☀️' : '🌙';
    $('#theme-toggle').title = dark ? 'Din mode (day)' : 'Raat mode (night)';
  }

  function updateBadge() {
    const n = wishlist.all().length;
    const badge = $('#wish-count');
    badge.textContent = n || '';
    badge.dataset.count = n;
  }

  // ---------------------------------------------------- DIALOGS (pop-ups)
  const openDialog = (dlg) => (typeof dlg.showModal === 'function' ? dlg.showModal() : dlg.setAttribute('open', ''));

  function makeDialog(id, title) {
    const dlg = document.createElement('dialog');
    dlg.id = id;
    dlg.setAttribute('aria-labelledby', id + '-title');
    dlg.innerHTML = `<div class="dialog-head"><h2 id="${id}-title">${title}</h2><button type="button" data-close aria-label="Close">×</button></div><div class="dialog-body"></div>`;
    // click on the dark backdrop or the × button closes the dialog
    dlg.addEventListener('click', (e) => { if (e.target === dlg || e.target.closest('[data-close]')) dlg.close(); });
    document.body.append(dlg);
    return dlg;
  }

  function showHotel(id) {
    const h = HOTELS.find((x) => x.id === Number(id));
    if (!h) return;
    const dlg = $('#hotel-dialog') || makeDialog('hotel-dialog', '');
    $('#hotel-dialog-title').textContent = h.name;
    $('.dialog-body', dlg).innerHTML = `
      <div class="thumb">${RW.art.scene(h, '-dlg')}</div>
      <p><em>${h.tag}</em> · ${h.city}, ${h.state} · <span class="stars">${stars(h.rating)}</span> <small>${h.rating}</small></p>
      <p>${h.desc}</p>
      <div class="chips">${h.amenities.map((a) => `<span>${a}</span>`).join('')}</div>
      <p class="weather loading" id="hotel-weather">Mausam load ho raha hai…</p>
      <div class="table-scroll"><table style="min-width:0">
        <caption>Room tariff per night (before taxes)</caption>
        <thead><tr><th scope="col">Room</th><th scope="col">Size</th><th scope="col">Price</th></tr></thead>
        <tbody>${ROOMS.map((r) => `<tr><th scope="row" style="font-weight:600">${r.name}<br><small>${r.note}</small></th><td>${r.size}</td><td><strong>${formatINR(h.price * r.mult)}</strong></td></tr>`).join('')}</tbody>
      </table></div>
      <div class="row">
        <button class="btn ghost" data-wish="h:${h.id}" aria-pressed="${wishlist.has('h:' + h.id)}">♥ Save</button>
        <a class="btn" href="booking.html?hotel=${h.id}">Book this stay →</a>
      </div>`;
    openDialog(dlg);

    // Fetch live weather for this hotel's city (async/await + error handling)
    const place = DESTINATIONS.find((d) => d.name === h.city);
    const chip = $('#hotel-weather');
    if (place) {
      RW.weather.get(place)
        .then((w) => { chip.classList.remove('loading'); chip.textContent = `${RW.weather.label(w)} in ${h.city} right now`; })
        .catch(() => { chip.classList.remove('loading'); chip.textContent = `Best time to visit ${h.city}: ${place.best}`; });
    } else chip.remove();
  }

  function showWishlist() {
    const dlg = $('#wish-dialog') || makeDialog('wish-dialog', 'My Saved Places ♥');
    const items = wishlist.all().map((key) => {
      const [kind, id] = key.split(':');
      const item = (kind === 'h' ? HOTELS : DESTINATIONS).find((x) => x.id === Number(id));
      return item && { key, kind, item };
    }).filter(Boolean);

    $('.dialog-body', dlg).innerHTML = items.length
      ? items.map(({ key, kind, item }) => `
        <div class="wish-item">
          ${RW.art.scene(item, '-w')}
          <div><strong>${item.name}</strong><br><small>${kind === 'h' ? item.city + ' · ' + formatINR(item.price) + '/night' : item.state + ' · Best: ' + item.best}</small></div>
          <a class="btn small" href="${kind === 'h' ? 'booking.html?hotel=' + item.id : 'hotels.html?q=' + encodeURIComponent(item.name)}">${kind === 'h' ? 'Book' : 'Stays'}</a>
          <button class="icon-btn" data-wish="${key}" aria-label="Remove ${escapeHTML(item.name)}">🗑</button>
        </div>`).join('')
      : `<p class="center">Abhi kuch save nahi kiya. Tap the ♥ on any stay or destination to keep it here.</p>`;
    if (!dlg.open) openDialog(dlg);
  }

  // ----------------------------------------------------- SCROLL REVEAL
  let revealObserver;
  function reveal(root = document) {
    const items = $$('.reveal:not(.in-view)', root);
    if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in-view')); return; }
    revealObserver = revealObserver || new IntersectionObserver((entries, obs) => {
      entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('in-view'); obs.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach((el) => revealObserver.observe(el));
  }

  // ------------------------------------------------------ GLOBAL EVENTS
  function wireEvents() {
    setThemeIcon();
    updateBadge();

    $('#theme-toggle').addEventListener('click', () => {
      const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
      document.documentElement.dataset.theme = next;
      store.set('rw_theme', next);
      setThemeIcon();
      toast(next === 'dark' ? 'Raat mode on 🌙 – chaand sitaare!' : 'Din mode on ☀️ – suprabhat!');
    });

    $('#burger').addEventListener('click', (e) => {
      const open = $('#nav-menu').classList.toggle('open');
      e.currentTarget.setAttribute('aria-expanded', open);
    });

    $('#wish-open').addEventListener('click', showWishlist);

    const topBtn = $('#to-top');
    addEventListener('scroll', () => topBtn.classList.toggle('show', scrollY > 500), { passive: true });
    topBtn.addEventListener('click', () => scrollTo({ top: 0, behavior: 'smooth' }));

    // EVENT DELEGATION: one listener on the whole document handles every heart
    // and "Details" button, even the ones created later by JavaScript.
    document.addEventListener('click', (e) => {
      const heart = e.target.closest('[data-wish]');
      if (heart) {
        const key = heart.dataset.wish;
        const nowSaved = wishlist.toggle(key);
        $$(`[data-wish="${key}"]`).forEach((b) => b.setAttribute('aria-pressed', nowSaved));
        updateBadge();
        toast(nowSaved ? 'Dil mein bas gaya! Saved ♥' : 'Koi baat nahi, hata diya.');
        document.dispatchEvent(new CustomEvent('wishchange', { detail: { key, nowSaved } }));
        if ($('#wish-dialog')?.open) showWishlist();       // refresh the open drawer
        return;
      }
      const detail = e.target.closest('[data-detail]');
      if (detail) showHotel(detail.dataset.detail);
    });

    // Newsletter (validated like every other form on the site)
    $('#news-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = $('#news-email');
      const ok = setError(input, !/^\S+@\S+\.\S+$/.test(input.value.trim()) && 'Please enter a valid email');
      if (!ok) return;
      store.set('rw_newsletter', [...new Set([...store.get('rw_newsletter', []), input.value.trim().toLowerCase()])]);
      e.target.reset();
      toast('Dhanyavaad! Aap hamari royal list mein hain 🙏');
    });
  }

  buildChrome();
  wireEvents();
  reveal();

  return { hotelCard, destCard, showHotel, reveal, wishlist, openDialog, makeDialog };
})();
