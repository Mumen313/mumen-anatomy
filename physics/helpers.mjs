// Small HTML helpers for the physics chapters
export const F = (f, v = '') => `<div class="phx-f"><b>${f}</b>${v ? `<span>${v}</span>` : ''}</div>`;
export const T = (head, rows) => `<div class="phx-tw"><table class="phx-t"><thead><tr>${head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`;
