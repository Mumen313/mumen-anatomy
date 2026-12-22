// Embryology chapters: turns the list of pictures into a simple step-by-step viewer (without JS all steps are shown below each other).
(function () {
  document.querySelectorAll('.em-steps').forEach((box) => {
    const fr = [...box.querySelectorAll('.em-frame')];
    const lab = document.createElement('button'); lab.type = 'button'; lab.className = 'em-btn em-toggle';
    const setLab = (off) => { box.classList.toggle('nolab', off); lab.textContent = off ? '👁 Show names' : '🙈 Hide names – test yourself'; lab.setAttribute('aria-pressed', String(off)); };
    lab.onclick = () => setLab(!box.classList.contains('nolab')); setLab(false);
    const bar = document.createElement('div'); bar.className = 'em-ctl';
    if (fr.length < 2) { if (box.querySelector('.em-lab')) { bar.appendChild(lab); box.appendChild(bar); } return; }
    let i = 0; box.classList.add('on');
    const prev = document.createElement('button'), next = document.createElement('button'), dots = document.createElement('div');
    prev.type = next.type = 'button'; prev.className = 'em-btn'; next.className = 'em-btn em-next'; prev.textContent = '‹ Back'; dots.className = 'em-dots';
    fr.forEach((f, k) => { const d = document.createElement('button'); d.type = 'button'; d.setAttribute('aria-label', 'Step ' + (k + 1)); d.onclick = () => go(k); dots.appendChild(d); });
    function go(k) {
      i = Math.max(0, Math.min(fr.length - 1, k));
      fr.forEach((f, n) => { f.hidden = n !== i; }); [...dots.children].forEach((d, n) => { d.className = n === i ? 'cur' : n < i ? 'past' : ''; if (n === i) d.setAttribute('aria-current', 'step'); else d.removeAttribute('aria-current'); });
      prev.disabled = i === 0; next.textContent = i === fr.length - 1 ? '↺ From the start' : 'Next ›';
    }
    prev.onclick = () => go(i - 1); next.onclick = () => go(i === fr.length - 1 ? 0 : i + 1);
    let x0 = null; box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(i + (dx < 0 ? 1 : -1)); });
    bar.append(prev, dots, next); box.append(bar, lab); go(0);
  });
})();
