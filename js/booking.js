/* ==========================================================================
   booking.js  –  Booking page
   --------------------------------------------------------------------------
   Live price calculator, form validation, booking history in localStorage.
   SYLLABUS: Unit 3 → classes, closures, dates, objects, destructuring, ES6+
             Unit 4 → form validation, events, localStorage, JSON, DOM updates
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, formatINR, escapeHTML, store, setError, toast, todayISO, addDays, nightsBetween,
          prettyDate, parseDate, makeRef, downloadJSON } = RW.utils;
  const { HOTELS, ROOMS, ADDONS, PROMOS } = RW.data;

  // ---------------------------------------------------------------- fill selects
  // Hotels are grouped by city using <optgroup>
  const cities = [...new Set(HOTELS.map((h) => h.city))].sort();
  $('#hotel').innerHTML = '<option value="">Choose your stay…</option>' + cities.map((c) =>
    `<optgroup label="${c}">${HOTELS.filter((h) => h.city === c).map((h) => `<option value="${h.id}">${h.name} – ${formatINR(h.price)}/night</option>`).join('')}</optgroup>`).join('');

  $('#rooms').innerHTML = ROOMS.map((r, i) => `
    <label class="choice"><input type="radio" name="room" value="${r.id}" ${i === 0 ? 'checked' : ''}>
      <span><strong>${r.name}</strong><small>${r.size} · ${r.note}</small></span></label>`).join('');

  $('#addons').innerHTML = ADDONS.map((a) => `
    <label class="choice"><input type="checkbox" name="addon" value="${a.id}">
      <span>${a.name}<small>${formatINR(a.price)}${a.perPerson ? ' per person' : ' per booking'}</small></span></label>`).join('');

  // Dates: check-in cannot be in the past; check-out must be after check-in
  const today = todayISO();
  $('#cin').min = today;
  $('#cout').min = addDays(today, 1);

  // Prefill from links like booking.html?hotel=3&room=rani
  const params = new URLSearchParams(location.search);
  if (HOTELS.some((h) => h.id === Number(params.get('hotel')))) $('#hotel').value = params.get('hotel');
  const wantedRoom = $(`input[name="room"][value="${params.get('room')}"]`);
  if (wantedRoom) wantedRoom.checked = true;
  const lastGuest = store.get('rw_guest_details', null);        // remembered from the last booking
  if (lastGuest) { $('#name').value = lastGuest.name; $('#email').value = lastGuest.email; $('#phone').value = lastGuest.phone; }

  // ------------------------------------------------------------- price engine
  // makePromoEngine() returns a function that remembers which code is active.
  // `applied` is hidden inside the closure, so nothing else can change it by accident.
  function makePromoEngine() {
    let applied = null;
    return {
      apply(code, nights) {
        const key = code.trim().toUpperCase();
        const promo = PROMOS[key];
        if (!promo) return { ok: false, message: 'Yeh code sahi nahi hai. Try NAMASTE10, SHAHI15 or MOR500.' };
        if (nights < promo.minNights) return { ok: false, message: `${key} needs at least ${promo.minNights} nights.` };
        applied = { key, ...promo };
        return { ok: true, message: `🎉 ${key} applied: ${promo.label}` };
      },
      clear() { applied = null; },
      get current() { return applied; },
      discountOn(roomCharges, nights) {
        if (!applied || nights < applied.minNights) return 0;
        return applied.type === 'percent' ? roomCharges * applied.value / 100 : Math.min(applied.value, roomCharges);
      }
    };
  }
  const promoEngine = makePromoEngine();

  // Everything the summary needs is computed here from the current form values.
  function calculate() {
    const hotel = HOTELS.find((h) => h.id === Number($('#hotel').value));
    const room = ROOMS.find((r) => r.id === $('input[name="room"]:checked').value);
    const nights = Math.max(nightsBetween($('#cin').value, $('#cout').value), 0);
    const guests = (Number($('#adults').value) || 0) + (Number($('#children').value) || 0);
    const picked = $$('input[name="addon"]:checked').map((i) => ADDONS.find((a) => a.id === i.value));

    const rate = hotel ? hotel.price * room.mult : 0;
    const roomCharges = rate * nights;
    const extras = picked.reduce((sum, a) => sum + a.price * (a.perPerson ? guests : 1), 0);
    const discount = promoEngine.discountOn(roomCharges, nights);
    const taxable = roomCharges - discount + extras;
    const gstRate = rate > 7500 ? 0.18 : 0.12;                  // Indian hotel GST slabs
    const gst = taxable * gstRate;
    return { hotel, room, nights, guests, picked, rate, roomCharges, extras, discount, gstRate, gst, total: taxable + gst };
  }

  function renderSummary() {
    const c = calculate();
    const box = $('#summary');
    if (!c.hotel) {
      box.innerHTML = '<div class="summary-body center"><p>🪔 Pick a hotel to see your royal bill.</p></div>';
      return c;
    }
    box.innerHTML = `
      <div class="thumb">${RW.art.scene(c.hotel, '-sum')}</div>
      <div class="summary-body">
        <h3>${c.hotel.name}</h3><small>${c.hotel.city}, ${c.hotel.state}</small>
        <dl>
          <dt>${c.room.name} × ${c.nights} night${c.nights === 1 ? '' : 's'}</dt><dd>${formatINR(c.roomCharges)}</dd>
          <dt><small>(${formatINR(c.rate)} per night)</small></dt><dd></dd>
          ${c.picked.map((a) => `<dt>${a.name.split(' (')[0]}</dt><dd>${formatINR(a.price * (a.perPerson ? c.guests : 1))}</dd>`).join('')}
          ${c.discount ? `<dt style="color:#0a7a3e">Discount (${promoEngine.current.key})</dt><dd style="color:#0a7a3e">− ${formatINR(c.discount)}</dd>` : ''}
          <dt>GST @ ${c.gstRate * 100}%</dt><dd>${formatINR(c.gst)}</dd>
        </dl>
        <div class="row total"><span>Total</span><span>${formatINR(c.total)}</span></div>
        ${c.nights ? '' : '<small>Choose your dates to see the total.</small>'}
      </div>`;
    return c;
  }

  // ---------------------------------------------------------------- validation
  // Each rule is a small function that returns an error message, or '' when OK.
  const rules = {
    name:   (v) => (/^[A-Za-z][A-Za-z .'-]{2,}$/.test(v) ? '' : 'Please enter your full name (letters only, at least 3)'),
    email:  (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email, like name@example.com'),
    phone:  (v) => (/^[6-9]\d{9}$/.test(v) ? '' : 'Enter a 10-digit Indian mobile number starting with 6–9'),
    hotel:  (v) => (v ? '' : 'Please choose a hotel'),
    cin:    (v) => (!v ? 'Choose a check-in date' : v < today ? 'Check-in cannot be in the past' : ''),
    cout:   (v) => (!v ? 'Choose a check-out date' : v <= $('#cin').value ? 'Check-out must be after check-in' : nightsBetween($('#cin').value, v) > 30 ? 'Maximum stay is 30 nights' : ''),
    adults: (v) => (v >= 1 && v <= 6 ? '' : 'Between 1 and 6 adults, please'),
    children: (v) => (v >= 0 && v <= 4 ? '' : 'Between 0 and 4 children'),
    terms:  () => ($('#terms').checked ? '' : 'Please accept the terms to continue')
  };
  const checkField = (id) => setError(id, rules[id]($('#' + id).value.trim()));

  Object.keys(rules).forEach((id) => {
    $('#' + id).addEventListener('blur', () => checkField(id));        // validate when leaving a field
    $('#' + id).addEventListener('input', () => { if ($('#' + id).classList.contains('invalid')) checkField(id); });
  });

  // ---------------------------------------------------------------- live updates
  $('#bform').addEventListener('input', (e) => {
    if (e.target.id === 'cin' && $('#cin').value) {                    // keep check-out valid
      $('#cout').min = addDays($('#cin').value, 1);
      if ($('#cout').value && $('#cout').value <= $('#cin').value) $('#cout').value = '';
    }
    if (e.target.id === 'promo') return;
    renderSummary();
  });

  $('#special').addEventListener('input', () => { $('#special-count').textContent = `${$('#special').value.length} / 200`; });

  $('#promo-apply').addEventListener('click', () => {
    const code = $('#promo').value;
    const note = $('#promo-msg');
    if (!code.trim()) { promoEngine.clear(); note.textContent = ''; renderSummary(); return; }
    const result = promoEngine.apply(code, calculate().nights);
    note.className = 'msg ' + (result.ok ? 'ok' : 'bad');
    note.textContent = result.message;
    if (!result.ok) promoEngine.clear();
    renderSummary();
    toast(result.ok ? 'Paisa vasool! Discount laga diya 🎉' : 'Arre, code galat hai!');
  });

  // ---------------------------------------------------------------- history
  class Booking {                                                       // ES6 class describing one booking
    constructor(form, calc) {
      this.id = makeRef();
      this.createdAt = new Date().toISOString();
      Object.assign(this, form);
      this.hotelName = calc.hotel.name;
      this.city = calc.hotel.city;
      this.roomName = calc.room.name;
      this.nights = calc.nights;
      this.addons = calc.picked.map((a) => a.name);
      this.promo = promoEngine.current?.key || null;
      this.total = Math.round(calc.total);
    }
    get daysToGo() { return Math.ceil((parseDate(this.cin) - parseDate(todayISO())) / 86400000); }
  }

  function renderHistory() {
    const list = store.get('rw_bookings', []);
    $('#history').innerHTML = list.length ? list.map((b) => {
      const days = Math.ceil((parseDate(b.cin) - parseDate(todayISO())) / 86400000);
      return `<article class="hist">
        <h4>${escapeHTML(b.hotelName)}, ${escapeHTML(b.city)}</h4>
        <p><small>${prettyDate(b.cin)} → ${prettyDate(b.cout)} · ${b.nights} night${b.nights === 1 ? '' : 's'} · ${escapeHTML(b.roomName)}</small></p>
        <p><small>Guest: ${escapeHTML(b.name)} · Ref <strong>${b.id}</strong></small></p>
        <p><strong>${formatINR(b.total)}</strong> ${days > 0 ? `<small>· Yatra in ${days} day${days === 1 ? '' : 's'} 🧳</small>` : '<small>· Aaj ya beet chuki</small>'}</p>
        <div class="row" style="justify-content:flex-start"><button class="btn small ghost" data-print="${b.id}">Receipt</button><button class="btn small ghost" data-save="${b.id}">Save JSON</button><button class="btn small ghost" data-cancel="${b.id}">Cancel</button></div>
      </article>`;
    }).join('') : '<p class="msg warn">Abhi koi booking nahi hai. Your first royal stay awaits!</p>';
  }

  $('#history').addEventListener('click', (e) => {
    const id = e.target.dataset.cancel || e.target.dataset.save || e.target.dataset.print;
    if (!id) return;
    const bookings = store.get('rw_bookings', []);
    const booking = bookings.find((b) => b.id === id);
    if (e.target.dataset.cancel) {
      if (!confirm(`Cancel booking ${id} at ${booking.hotelName}?`)) return;
      store.set('rw_bookings', bookings.filter((b) => b.id !== id));
      renderHistory();
      toast('Booking cancel ho gayi. Phir milenge! 🙏');
    } else if (e.target.dataset.save) {
      downloadJSON(`rajwada-booking-${id}.json`, booking);           // JSON file download
    } else showConfirmation(booking);
  });

  function showConfirmation(b) {
    const box = $('#confirm');
    box.hidden = false;
    box.innerHTML = `
      <h2>🎉 Badhai ho${b.name ? ', ' + escapeHTML(b.name.split(' ')[0]) + ' ji' : ''}! Booking pakki.</h2>
      <p><strong>${escapeHTML(b.hotelName)}</strong>, ${escapeHTML(b.city)}<br>${prettyDate(b.cin)} → ${prettyDate(b.cout)} (${b.nights} nights) · ${escapeHTML(b.roomName)} · ${b.adults} adult(s), ${b.children} child(ren)</p>
      <p>Booking reference: <strong>${b.id}</strong> · Total paid: <strong>${formatINR(b.total)}</strong>${b.promo ? ` (promo ${b.promo})` : ''}</p>
      ${b.addons.length ? `<p>Extras: ${b.addons.map(escapeHTML).join(', ')}</p>` : ''}
      <p class="no-print"><button class="btn small" id="print-btn">🖨 Print receipt</button></p>`;
    $('#print-btn').addEventListener('click', () => window.print());
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  // ---------------------------------------------------------------- submit
  $('#bform').addEventListener('submit', (e) => {
    e.preventDefault();
    // run every rule; .map (not .every) so ALL errors show at once
    const results = Object.keys(rules).map(checkField);
    if (!results.every(Boolean)) {
      toast('Arre! Kuch fields theek karo 😅');
      $('.invalid')?.focus();
      return;
    }
    const form = {
      name: $('#name').value.trim(), email: $('#email').value.trim(), phone: $('#phone').value.trim(),
      hotel: Number($('#hotel').value), cin: $('#cin').value, cout: $('#cout').value,
      adults: Number($('#adults').value), children: Number($('#children').value),
      requests: $('#special').value.trim()
    };
    const booking = new Booking(form, calculate());
    store.set('rw_bookings', [booking, ...store.get('rw_bookings', [])]);
    store.set('rw_guest', form.name.split(' ')[0]);
    store.set('rw_guest_details', { name: form.name, email: form.email, phone: form.phone });
    renderHistory();
    showConfirmation(booking);
    toast('Booking confirm! Padharo, padharo! 🎊');
    e.target.reset();
    promoEngine.clear();
    $('#promo-msg').textContent = '';
    $('#special-count').textContent = '0 / 200';
    renderSummary();
  });

  renderHistory();
  renderSummary();
})();
