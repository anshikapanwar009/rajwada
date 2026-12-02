/* ==========================================================================
   contact.js  –  Contact page: validated form + promise-based "send"
   SYLLABUS: Unit 3 → promises, error handling   Unit 4 → forms, async/await, JSON, storage
   ========================================================================== */
(() => {
  'use strict';
  const { $, store, setError, toast, escapeHTML } = RW.utils;

  // Pre-select the topic when coming from a package link: contact.html?topic=package&name=...
  const params = new URLSearchParams(location.search);
  if (params.get('topic')) $('#topic').value = params.get('topic');
  if (params.get('name')) $('#message').value = `Namaste! I would like to know more about the "${params.get('name')}" package.`;

  // Pretend to send the message to a server. A Promise either resolves or rejects after a delay.
  // (Real projects would use fetch('/api/contact', { method: 'POST', body: JSON.stringify(data) }).)
  const fakeSend = (data) => new Promise((resolve, reject) => {
    setTimeout(() => (data.message.includes('<script') ? reject(new Error('Message rejected')) : resolve({ ok: true, id: Date.now() })), 900);
  });

  const rules = {
    name:    (v) => (v.length >= 3 ? '' : 'Please enter at least 3 characters'),
    email:   (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Please enter a valid email'),
    phone:   (v) => (!v || /^[6-9]\d{9}$/.test(v) ? '' : 'Phone must be 10 digits starting with 6–9 (or leave empty)'),
    message: (v) => (v.length >= 10 ? '' : 'Message should be at least 10 characters')
  };
  const check = (id) => setError(id, rules[id]($('#' + id).value.trim()));
  Object.keys(rules).forEach((id) => $('#' + id).addEventListener('blur', () => check(id)));
  $('#message').addEventListener('input', () => { $('#msg-count').textContent = `${$('#message').value.length} / 500`; });

  $('#cform').addEventListener('submit', async (e) => {
    e.preventDefault();
    const consentOk = setError('consent', !$('#consent').checked && 'Please tick the box to continue');
    if (![...Object.keys(rules).map(check), consentOk].every(Boolean)) return;

    const data = {
      name: $('#name').value.trim(), email: $('#email').value.trim(), phone: $('#phone').value.trim(),
      topic: $('#topic').value, reply: document.querySelector('input[name="reply"]:checked').value,
      message: $('#message').value.trim(), date: new Date().toISOString()
    };
    const btn = $('#send-btn'), out = $('#result');
    btn.disabled = true; btn.textContent = 'Bhej rahe hain…';
    try {
      await fakeSend(data);                                                 // wait for the promise
      store.set('rw_messages', [...store.get('rw_messages', []), data]);
      out.className = 'msg ok';
      out.innerHTML = `✅ Dhanyavaad, <strong>${escapeHTML(data.name.split(' ')[0])} ji</strong>! We will reply by ${data.reply} within 24 hours.`;
      e.target.reset();
      $('#msg-count').textContent = '0 / 500';
      toast('Message bhej diya gaya 📨');
    } catch (err) {
      out.className = 'msg bad';
      out.textContent = '⚠ Sorry, we could not send your message: ' + err.message;
    } finally {
      btn.disabled = false; btn.textContent = 'Send message';              // runs in both cases
    }
  });
})();
