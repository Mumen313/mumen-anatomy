// Mumen Anatomy – Book a lesson. Free slots come from Notion via the booking helper (Google Apps Script).
(function () {
  const box = document.getElementById('lx');
  if (!box) return;
  const API = box.dataset.endpoint;
  const TZ = 'Europe/Sofia';
  const $ = (id) => document.getElementById(id);
  const list = $('lxSlots'), form = $('lxForm'), done = $('lxDone'), err = $('lxErr');
  const myTz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const sameTz = new Date().toLocaleString('en-GB', { timeZone: myTz }) === new Date().toLocaleString('en-GB', { timeZone: TZ });
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const fmt = (iso, o, tz) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: tz || myTz }, o)).format(new Date(iso));
  const time = (iso, tz) => fmt(iso, { hour: '2-digit', minute: '2-digit' }, tz);
  const end = (iso) => new Date(new Date(iso).getTime() + 3600e3).toISOString();
  const whenText = (s) => `${fmt(s.start, { weekday: 'long', day: 'numeric', month: 'long' })}, ${time(s.start)}–${time(end(s.start))}` + (sameTz ? '' : ` your time (${time(s.start, TZ)} in Varna)`);
  let slots = [], filter = 'all', chosen = null, prices = { Private: 30, Group: 10 }, seats = 5;

  $('lxTz').textContent = sameTz ? 'Times are shown in Varna time (Bulgaria). Every lesson is 1 hour.' : `Times are shown in your time zone (${myTz}). Every lesson is 1 hour.`;

  function contactOnly(msg) {
    list.innerHTML = `<div class="lx-empty"><p>${msg}</p><p>Write me an email at <a href="mailto:Mumen.Uthman@uni-duesseldorf.de?subject=Private%20lesson">Mumen.Uthman@uni-duesseldorf.de</a> and we find a time together.</p></div>`;
  }
  if (!API) { contactOnly('Online booking opens very soon.'); return; }

  async function load() {
    list.innerHTML = '<p class="empty">Loading free times…</p>';
    try {
      const r = await fetch(API + (API.includes('?') ? '&' : '?') + 'action=slots&t=' + Date.now());
      const d = await r.json();
      if (!d.ok) throw new Error(d.error);
      slots = d.slots || []; prices = d.prices || prices; seats = d.groupSeats || seats;
      render();
    } catch (e) {
      contactOnly('The booking calendar could not be loaded right now.');
    }
  }

  function render() {
    const show = slots.filter((s) => filter === 'all' || s.type === filter);
    if (!show.length) { contactOnly(slots.length ? 'No free times of this kind at the moment – try the other kind.' : 'All my times are booked at the moment – new times are added regularly, please check again soon.'); return; }
    const days = new Map();
    for (const s of show) {
      const k = fmt(s.start, { year: 'numeric', month: '2-digit', day: '2-digit' });
      if (!days.has(k)) days.set(k, []);
      days.get(k).push(s);
    }
    list.innerHTML = [...days.values()].map((ds) => `<div class="lx-day"><h3>${fmt(ds[0].start, { weekday: 'long', day: 'numeric', month: 'long' })}</h3><div class="lx-times">${ds.map((s) => `
      <button type="button" class="lx-slot ${s.type === 'Group' ? 'group' : ''}" data-id="${esc(s.id)}" aria-pressed="${chosen && chosen.id === s.id}">
        <span class="lx-t">${time(s.start)}–${time(end(s.start))}</span>
        <span class="lx-k">${s.type === 'Group' ? `👥 Group · ${s.seatsLeft} of ${seats} seats free · €${prices.Group}` : `👤 Private · €${prices.Private}`}</span>
        ${s.note ? `<span class="lx-n">${esc(s.note)}</span>` : ''}
      </button>`).join('')}</div></div>`).join('');
  }

  list.addEventListener('click', (e) => {
    const b = e.target.closest('.lx-slot');
    if (!b) return;
    chosen = slots.find((s) => s.id === b.dataset.id);
    render();
    $('lxChosen').innerHTML = `<b>${chosen.type === 'Group' ? '👥 Group lesson – 1 seat' : '👤 Private lesson'}</b><br>${esc(whenText(chosen))}${chosen.note ? `<br>Topic: ${esc(chosen.note)}` : ''}<br>Price: <b>€${prices[chosen.type]}</b>`;
    err.textContent = '';
    form.hidden = false;
    form.scrollIntoView({ behavior: 'smooth', block: 'start' });
    form.elements.name.focus({ preventScroll: true });
  });
  document.querySelectorAll('.lx-filter button').forEach((b) => b.addEventListener('click', () => {
    filter = b.dataset.f;
    document.querySelectorAll('.lx-filter button').forEach((x) => x.setAttribute('aria-pressed', x === b));
    render();
  }));
  $('lxBack').addEventListener('click', () => { form.hidden = true; chosen = null; render(); box.scrollIntoView({ behavior: 'smooth' }); });

  form.addEventListener('change', () => { err.textContent = ''; });
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const f = form.elements;
    if (f.name.value.trim().length < 2) { err.textContent = 'Please write your name.'; return f.name.focus(); }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) { err.textContent = 'Please check your email address.'; return f.email.focus(); }
    if (!f.agree.checked) { err.textContent = 'Please tick the box about paying within 24 hours.'; return; }
    const send = $('lxSend');
    send.disabled = true; send.textContent = 'Booking…'; err.textContent = '';
    try {
      const body = { slotId: chosen.id, name: f.name.value, email: f.email.value, whatsapp: f.whatsapp.value, topic: f.topic.value, pay: f.pay.value, website: f.website.value };
      const r = await fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) });
      const d = await r.json();
      if (!d.ok) {
        err.textContent = d.error || 'Something went wrong – please try again.';
        if (d.taken) { form.hidden = true; chosen = null; load(); }
        return;
      }
      showDone(d, f.email.value.trim());
    } catch (x) {
      err.textContent = 'No connection – please try again, or email me.';
    } finally {
      send.disabled = false; send.textContent = 'Book and go to payment';
    }
  });

  // site root, taken from this script's own address (…/assets/booking.js)
  const BASE = (document.querySelector('script[src*="assets/booking.js"]')?.getAttribute('src') || '/').replace(/assets\/booking\.js.*$/, '');
  function showDone(d, email) {
    const amt = d.amount;
    const paypal = `https://paypal.me/mumenU/${amt}EUR`;
    const pp = `<a class="btn${d.pay === 'Revolut' ? '' : ' primary'}" href="${paypal}" target="_blank" rel="noopener">Pay €${amt} with PayPal</a>`;
    const rv = `<a class="btn${d.pay === 'Revolut' ? ' primary' : ''}" href="https://revolut.me/mumen313" target="_blank" rel="noopener">Pay with Revolut</a>`;
    form.hidden = true;
    list.innerHTML = '';
    box.querySelector('.lx-head').hidden = true;
    $('lxTz').hidden = true;
    done.hidden = false;
    done.innerHTML = `
      <div class="lx-check" aria-hidden="true">✓</div>
      <h2>Your place is reserved</h2>
      <p>${d.type === 'Group' ? '👥 Group lesson – 1 seat' : '👤 Private lesson'} · ${esc(whenText(d))}</p>
      <div class="lx-steps">
        <p><b>1. Pay €${amt}</b> and write this reference in the payment note:</p>
        <p class="lx-ref">${esc(d.ref)}</p>
        <div class="btns">${d.pay === 'Revolut' ? rv + pp : pp + rv}</div>
        ${d.pay === 'Revolut' ? '' : `<figure class="pay-qr"><img src="${BASE}assets/paypal-qr.png" width="200" height="200" alt="PayPal QR code to pay Mumen Uthman"><figcaption>On a computer? Scan this with your phone to pay with PayPal. Enter <b>€${amt}</b> and the reference <b>${esc(d.ref)}</b> yourself.</figcaption></figure>`}
        <p class="lx-small">Revolut: enter €${amt} yourself (or in the Revolut app send to <b>Mumen Uthman</b>). PayPal: <b>@mumenU</b>.</p>
        ${box.dataset.group ? `<p><b>Join the WhatsApp group</b> for news about the lessons: <a href="${esc(box.dataset.group)}" target="_blank" rel="noopener">open the group</a></p>` : ''}
        <p><b>2. Wait for my confirmation email.</b> I sent the payment details to <b>${esc(email)}</b>. As soon as I see your payment, you get a confirmation with the details for the lesson.</p>
      </div>`;
    done.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  load();
})();
