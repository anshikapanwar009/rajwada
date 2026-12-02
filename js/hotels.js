/* ==========================================================================
   hotels.js  –  Royal Stays page: search, filter, sort, compare, sortable table
   SYLLABUS: Unit 3 → array methods (filter/sort/map/every/some), objects, Set
             Unit 4 → DOM events, forms, URLSearchParams, dialogs
   ========================================================================== */
(() => {
  'use strict';
  const { $, $$, formatINR, debounce, toast, stars } = RW.utils;
  const { HOTELS } = RW.data;
  const { wishlist } = RW.ui;

  const maxPrice = Math.max(...HOTELS.map((h) => h.price));
  const compareSet = new Set();                       // ids chosen for comparison (max 3)

  // ---- Build the filter controls from the data --------------------------------
  const states = [...new Set(HOTELS.map((h) => h.state))].sort();
  const types = [...new Set(HOTELS.map((h) => h.type))].sort();
  const amenities = [...new Set(HOTELS.flatMap((h) => h.amenities))].sort();

  $('#f-state').innerHTML = '<option value="">All states</option>' + states.map((s) => `<option>${s}</option>`).join('');
  $('#f-type').innerHTML = types.map((t) => `<label><input type="checkbox" name="type" value="${t}"> ${t}</label>`).join('');
  $('#f-amen').innerHTML = amenities.map((a) => `<label><input type="checkbox" name="amen" value="${a}"> ${a}</label>`).join('');
  $('#f-price').max = maxPrice;
  $('#f-price').value = maxPrice;
  $('#names').innerHTML = HOTELS.map((h) => `<option value="${h.name}">`).join('') + [...new Set(HOTELS.map((h) => h.city))].map((c) => `<option value="${c}">`).join('');

  // Pre-fill the search box from links like hotels.html?q=Jaipur
  $('#f-q').value = new URLSearchParams(location.search).get('q') || '';

  // ---- Read the current filter values -----------------------------------------
  const checked = (name) => $$(`input[name="${name}"]:checked`).map((i) => i.value);

  function currentList() {
    const q = $('#f-q').value.trim().toLowerCase();
    const state = $('#f-state').value;
    const minRating = Number($('#f-rating').value) || 0;
    const limit = Number($('#f-price').value);
    const wantTypes = checked('type'), wantAmen = checked('amen');
    const onlySaved = $('#f-saved').checked;

    const list = HOTELS.filter((h) =>
      `${h.name} ${h.city} ${h.state} ${h.type}`.toLowerCase().includes(q)
      && (!state || h.state === state)
      && h.rating >= minRating
      && h.price <= limit
      && (!wantTypes.length || wantTypes.includes(h.type))
      && wantAmen.every((a) => h.amenities.includes(a))          // must have ALL ticked amenities
      && (!onlySaved || wishlist.has('h:' + h.id)));

    const sorters = {
      recommended: (a, b) => b.rating * Math.log(b.reviews) - a.rating * Math.log(a.reviews),
      low: (a, b) => a.price - b.price,
      high: (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating
    };
    return list.sort(sorters[$('#f-sort').value]);
  }

  // ---- Render -----------------------------------------------------------------
  function render() {
    $('#price-out').textContent = formatINR($('#f-price').value);
    const list = currentList();
    $('#count').textContent = list.length
      ? `${list.length} shahi stay${list.length === 1 ? '' : 's'} mile!`
      : '';
    $('#grid').innerHTML = list.length
      ? list.map((h) => RW.ui.hotelCard(h, { compare: true, checked: compareSet.has(h.id) })).join('')
      : `<div class="box center" style="grid-column:1/-1"><h3>Arre! Koi hotel nahi mila 😅</h3><p>Try a different city or loosen the filters.</p><button class="btn" id="empty-reset">Reset filters</button></div>`;
    updateCompareBar();
  }
  const renderSoon = debounce(render, 200);

  // ---- Events -----------------------------------------------------------------
  $('#f-q').addEventListener('input', renderSoon);
  $$('#filters select, #filters input:not(#f-q)').forEach((el) => el.addEventListener('input', render));
  $('#filters').addEventListener('submit', (e) => e.preventDefault());

  function resetFilters() {
    $('#filters').reset();
    $('#f-price').value = maxPrice;
    history.replaceState(null, '', location.pathname);
    render();
  }
  $('#f-reset').addEventListener('click', resetFilters);
  $('#grid').addEventListener('click', (e) => { if (e.target.id === 'empty-reset') resetFilters(); });
  document.addEventListener('wishchange', () => $('#f-saved').checked && render());

  // ---- Compare feature --------------------------------------------------------
  $('#grid').addEventListener('change', (e) => {
    const box = e.target.closest('[data-compare]');
    if (!box) return;
    const id = Number(box.dataset.compare);
    if (box.checked && compareSet.size >= 3) {
      box.checked = false;
      toast('Bhai, sirf 3 hotels compare ho sakte hain!');
      return;
    }
    box.checked ? compareSet.add(id) : compareSet.delete(id);
    updateCompareBar();
  });

  function updateCompareBar() {
    const bar = $('#compare-bar');
    bar.classList.toggle('show', compareSet.size > 0);
    $('#compare-text').textContent = `${compareSet.size} selected (choose 2–3)`;
    $('#compare-go').disabled = compareSet.size < 2;
  }
  $('#compare-clear').addEventListener('click', () => { compareSet.clear(); render(); });
  $('#compare-go').addEventListener('click', () => {
    const picks = HOTELS.filter((h) => compareSet.has(h.id));
    const best = (fn) => Math.max(...picks.map(fn));
    const dlg = $('#compare-dialog') || RW.ui.makeDialog('compare-dialog', 'Compare stays');
    const row = (label, fn) => `<tr><th scope="row">${label}</th>${picks.map((h) => `<td>${fn(h)}</td>`).join('')}</tr>`;
    $('.dialog-body', dlg).innerHTML = `
      <div class="table-scroll"><table class="compare-table" style="min-width:0">
        <thead><tr><th scope="col"><span class="sr-only">Feature</span></th>${picks.map((h) => `<th scope="col">${h.name}</th>`).join('')}</tr></thead>
        <tbody>
          ${row('City', (h) => `${h.city}, ${h.state}`)}
          ${row('Type', (h) => h.type)}
          ${row('Price / night', (h) => `<strong>${formatINR(h.price)}</strong>${h.price === Math.min(...picks.map((x) => x.price)) ? ' 💰' : ''}`)}
          ${row('Rating', (h) => `${h.rating} ${h.rating === best((x) => x.rating) ? '🏆' : ''}`)}
          ${row('Reviews', (h) => h.reviews.toLocaleString('en-IN'))}
          ${amenities.map((a) => row(a, (h) => (h.amenities.includes(a) ? '✅' : '—'))).join('')}
          ${row('', (h) => `<a class="btn small" href="booking.html?hotel=${h.id}">Book</a>`)}
        </tbody>
      </table></div>
      <small>💰 = lowest price · 🏆 = highest rating</small>`;
    RW.ui.openDialog(dlg);
  });

  // ---- Sortable tariff table ---------------------------------------------------
  let tableSort = { key: 'price', dir: 'asc' };
  function renderTable() {
    const { key, dir } = tableSort;
    const rows = [...HOTELS].sort((a, b) => {
      const x = a[key], y = b[key];
      const result = typeof x === 'string' ? x.localeCompare(y) : x - y;
      return dir === 'asc' ? result : -result;
    });
    $('#tariff-body').innerHTML = rows.map((h) => `
      <tr><th scope="row">${h.name}</th><td>${h.city}</td><td>${h.type}</td><td>${formatINR(h.price)}</td>
      <td>${h.rating} <span class="stars">${stars(h.rating)}</span></td></tr>`).join('');
    $$('#tariff thead th').forEach((th) => {
      th.setAttribute('aria-sort', th.dataset.key === key ? (dir === 'asc' ? 'ascending' : 'descending') : 'none');
    });
  }
  $('#tariff thead').addEventListener('click', (e) => {
    const th = e.target.closest('th[data-key]');
    if (!th) return;
    tableSort = { key: th.dataset.key, dir: tableSort.key === th.dataset.key && tableSort.dir === 'asc' ? 'desc' : 'asc' };
    renderTable();
  });

  render();
  renderTable();
})();
