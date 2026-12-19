// Members-only content: encrypted at build time (AES-256-GCM), unlocked in the browser by assets/members.js
// with the content key that the Google helper (booking/Code.gs) gives to logged-in Full-pass members.
//
// The key lives in Notion (Mumen Anatomy › Private lessons – booking › Members – passes, code block),
// or in the environment variable MEMBERS_KEY. Without a key nothing is locked (the site stays as before).
import { createCipheriv, randomBytes } from 'node:crypto';

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function loadMembersKey({ client, config, warn = () => {} }) {
  if (process.env.MEMBERS_KEY) return process.env.MEMBERS_KEY.trim();
  const page = config.members?.keyPageId;
  if (!page || !client) return '';
  try {
    const blocks = await client.children(page);
    const code = blocks.find((b) => b.type === 'code');
    const key = code ? code.code.rich_text.map((t) => t.plain_text).join('').trim() : '';
    if (!key) warn('members: no content key found on the "Members – passes" page – members-only parts are NOT locked');
    return key;
  } catch (e) {
    warn(`members: cannot read the content key (${e.message.slice(0, 100)}) – members-only parts are NOT locked`);
    return '';
  }
}

/** locker.on = false → everything stays public. */
export function makeLocker(keyText, base = '/') {
  const key = keyText ? Buffer.from(keyText, 'base64url') : null;
  const on = !!key && key.length === 32;
  const enc = (buf) => {
    const iv = randomBytes(12);
    const c = createCipheriv('aes-256-gcm', key, iv);
    return Buffer.concat([iv, c.update(buf), c.final(), c.getAuthTag()]); // WebCrypto wants ciphertext‖tag
  };
  const card = (what) => `<div class="ma-lockcard">
  <div class="ma-lock-ico" aria-hidden="true">🔒</div>
  <div class="ma-lock-txt"><b>${esc(what)} is for members.</b><span>Get the <b>Full pass</b> (€30 for a whole year – everything on Mumen Anatomy) to read on.</span></div>
  <div class="ma-lock-btns"><a class="btn primary" href="${base}membership/">Get the Full pass</a><a class="btn ma-login-link" href="${base}account/">I have a pass – log in</a></div>
</div>`;
  return {
    on,
    /** html → encrypted block with a lock card (members.js swaps in the html) */
    block(html, what = 'The rest of this page') {
      if (!on || !html.trim()) return html;
      return `<div class="ma-locked" data-enc="${enc(Buffer.from(html, 'utf8')).toString('base64')}">${card(what)}</div>`;
    },
    bytes: (buf) => (on ? enc(buf) : buf),
    card,
  };
}
