// Embryology chapters: turns the list of pictures into a simple step-by-step viewer (without JS all steps are shown below each other).
(function () {
  function zoom(ph) {
    const o = document.createElement('div'), c = ph.cloneNode(true), x = document.createElement('button');
    o.className = 'em-zoom' + (ph.closest('.nolab') ? ' nolab' : ''); o.setAttribute('role', 'dialog'); o.setAttribute('aria-label', 'Enlarged picture'); c.removeAttribute('title'); c.style.maxWidth = 'none';
    x.type = 'button'; x.className = 'em-btn'; x.textContent = '✕ Close';
    const close = () => { o.remove(); document.removeEventListener('keydown', key); }, key = (e) => { if (e.key === 'Escape') close(); };
    x.onclick = close; document.addEventListener('keydown', key); o.append(c, x); document.body.appendChild(o); x.focus();
  }
  document.querySelectorAll('.em-steps').forEach((box) => {
    // each step: real pictures first, the simple scheme one tap away; tap a picture to enlarge it
    const sync = () => { const f = box.querySelector('.em-frame:not([hidden])'), p = f && f.querySelector('.em-pane:not([hidden])'); lab.style.display = p && p.querySelector('.em-lab') ? '' : 'none'; };
    const fr = [...box.querySelectorAll('.em-frame')];
    const lab = document.createElement('button'); lab.type = 'button'; lab.className = 'em-btn em-toggle';
    const setLab = (off) => { box.classList.toggle('nolab', off); lab.textContent = off ? '👁 Show names' : '🙈 Hide names – test yourself'; lab.setAttribute('aria-pressed', String(off)); };
    lab.onclick = () => setLab(!box.classList.contains('nolab')); setLab(false);
    fr.forEach((f) => {
      const panes = [...f.querySelectorAll('.em-pane')]; if (panes.length < 2) return;
      const pick = document.createElement('div'); pick.className = 'em-pick';
      const show = (n) => { panes.forEach((p, k) => { p.hidden = k !== n; }); [...pick.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === n))); sync(); };
      panes.forEach((p, k) => { const b = document.createElement('button'), same = panes.filter((q) => q.dataset.kind === p.dataset.kind); b.type = 'button'; b.textContent = p.dataset.kind + (same.length > 1 ? ' ' + (same.indexOf(p) + 1) : ''); b.onclick = () => show(k); pick.appendChild(b); });
      f.querySelector('.em-pic').prepend(pick); show(0);
      f.querySelectorAll('.em-photo').forEach((ph) => { ph.title = 'Tap to enlarge'; ph.onclick = () => zoom(ph); });
    });
    const bar = document.createElement('div'); bar.className = 'em-ctl';
    if (fr.length < 2) { if (box.querySelector('.em-lab')) { bar.appendChild(lab); box.appendChild(bar); } sync(); return; }
    let i = 0; box.classList.add('on');
    const prev = document.createElement('button'), next = document.createElement('button'), dots = document.createElement('div');
    prev.type = next.type = 'button'; prev.className = 'em-btn'; next.className = 'em-btn em-next'; prev.textContent = '‹ Back'; dots.className = 'em-dots';
    fr.forEach((f, k) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Step ' + (k + 1)); d.onclick = () => go(k); dots.appendChild(d); });
    function go(k) {
      i = Math.max(0, Math.min(fr.length - 1, k));
      fr.forEach((f, n) => { f.hidden = n !== i; }); [...dots.children].forEach((d, n) => { d.className = n === i ? 'cur' : n < i ? 'past' : ''; if (n === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      sync(); prev.disabled = i === 0; next.textContent = i === fr.length - 1 ? '↺ From the start' : 'Next ›';
    }
    prev.onclick = () => go(i - 1); next.onclick = () => go(i === fr.length - 1 ? 0 : i + 1);
    let x0 = null; box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1)); });
    bar.append(prev, dots, next); box.append(bar, lab); go(0);
  });
})();
