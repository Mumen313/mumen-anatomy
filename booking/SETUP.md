# Book a lesson – one-time setup (about 10 minutes)

The page **lessons/** on the website shows your free times live from Notion and lets students book them.
A small free helper in your Google account (`Code.gs`) does three things: it reads the slots, saves bookings and sends emails.
The website itself can't do these, because it has no server.

Notion page: Mumen Anatomy › **Private lessons – booking** (databases *Lesson slots* and *Bookings*).

## 1. Notion key that is allowed to write
1. Open https://www.notion.so/profile/integrations → **New integration**.
2. Name `Mumen Anatomy Booking`, type **Internal**, your workspace → Save.
3. Capabilities: **Read content, Update content, Insert content** → Save. Copy the **Internal Integration Secret**.
4. In Notion, open **Private lessons – booking** → ••• (top right) → **Connections** → add `Mumen Anatomy Booking`.

## 2. The helper in Google
1. Open https://script.google.com → **New project** → name it `Mumen Anatomy Booking`.
2. Delete what is in `Code.gs` and paste the whole content of `booking/Code.gs` from the repository.
3. ⚙️ **Project settings** → **Script properties** → Add: `NOTION_TOKEN` = the secret from step 1.
   (Optional: `OWNER_EMAIL` = the address that should get the "New booking" emails. If you leave it out, your Gmail is used.)
4. Back in the editor, choose the function **setup** at the top → **Run** → allow the permissions.
   Google warns "Google hasn't verified this app" because it is your own script: **Advanced → Go to Mumen Anatomy Booking (unsafe)**.
   The log should say `OK – Notion connected, trigger created`.
5. **Deploy → New deployment** → ⚙️ type **Web app** → Execute as **Me**, Who has access **Anyone** → **Deploy**.
6. Copy the **Web app URL** (ends with `/exec`). Send it to Claude, or put it into `site.config.json` → `"booking": { "endpoint": "…/exec" }`.

If you change the code later: **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same.

## Daily use
- **Open a time:** add a row in *Lesson slots*: Start (date **with time**), Type (Private/Group), Status **🟢 Available**. Note (optional) shows on the website, e.g. the topic of a group lesson.
- **Close a time:** set Status ⚪ Not available.
- **A student books:** you get an email; a row appears in *Bookings* (Pending payment); the slot becomes 🔴 Booked (a group slot stays green until 5 seats are taken).
- **Money arrived** (check the reference `MA-XXXX` in the PayPal/Revolut note): tick **Paid** (leave Status as it is) → within 10 minutes the student gets the confirmation email, Status becomes *Confirmed* and *Confirmation sent* gets a tick. To send it again, untick *Confirmation sent*.
- **Cancel:** set Status *Cancelled* → the seat becomes free again within 10 minutes.
- Times cannot be booked less than 3 hours before they start, and are shown up to 60 days ahead.

Prices are set at the top of `Code.gs` (`PRICE`): Private €30, Group €10 per seat (= €50 for 5).
Gmail allows about 100 emails per day from a script, which is more than enough.

---

# Membership passes – one-time setup (about 5 minutes)

**Games pass** €10 = every game for 3 months · **Full pass** €30 = everything for 1 year.
Students pay by PayPal/Revolut with a reference (MA-XXXX). You tick **Paid** in Notion – the rest is automatic.

Notion: Mumen Anatomy › Private lessons – booking › **Members – passes** (list *Members* + the content key).
It sits inside the booking page, so the connection `Mumen Anatomy Booking` already has access – nothing to add.

1. Open the Apps Script project **Mumen Anatomy Booking** (script.google.com).
2. Replace everything in `Code.gs` with the new `booking/Code.gs` from the repository → 💾 Save.
3. Choose the function **testMembers** at the top → **Run** (allow permissions if asked).
   The log must say `Members list OK … content key found`.
4. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy.** The URL stays the same.
5. Tell Claude "done" – Claude switches membership on (`site.config.json` → `"members": { "enabled": true }`).

## Daily use
- **New pass:** you get an email "New Games pass MA-XXXX …" and a row appears (Status *Pending payment*).
- **Money arrived** with that reference → tick **Paid**. Within 10 minutes: Start + Expires are filled in, Status *Active*,
  the student gets the welcome email and can log in at `/account/` with a 6-digit code.
- **Renewal:** if the student buys again before the end, the new pass starts the day after the old one ends.
- **7 days before the end:** reminder email (once). **After the end:** Status *Expired* + a short email.
- **Stop a pass** (e.g. refund): Status *Cancelled* – on their next daily check the site locks again.
- **Prices / lengths:** `PLANS` near the end of `Code.gs` (and the texts on the membership page).

## What is free, what is locked
- Free: summary page of every lecture and topic, the first "Read more" page of each lecture, the first 3 exam questions / flashcards,
  and the first 2 sections of each anatomy topic. Games (3D Body and Histology atlas included) are only for pass holders
  (free tries per game: site.config.json → members.freeTries, now 0).
- Games pass: every game without limits. Full pass: games + all read-more pages, practicals, anatomy sections, PDF sheets, questions, flashcards.
- Locked text and PDFs are encrypted on the website; only Full-pass members get the key after logging in.
  The game limit is a lock in the browser – fine for students, but a tech-savvy person could get around it.
- **2 devices per email:** logging in on a 3rd device logs out the oldest (checked about every hour). Change MAX_DEVICES in Code.gs.
- Gmail lets the script send about 100 emails a day (login codes, welcome, reminders). A login stays on the device until the pass ends.

---

# Study partner – one-time setup (about 3 minutes)

Page: **study-partner/** · Notion list: Private lessons – booking › **Study partners** (the existing connection already has access).

1. Open the Apps Script project **Mumen Anatomy Booking**, replace everything in `Code.gs` with `booking/Code.gs` from the repository → 💾 Save.
2. Choose **testPartners** at the top → **Run**. The log must say `Study partners OK`.
3. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy.** The URL stays the same.
4. Discord link (optional, any time): `site.config.json` → `"community": { "discord": "https://discord.gg/…" }`. No Apps Script change needed.

How it matches: only students with an active pass, at least one common language, same subject (or "Any subject").
Bonus points: same year, same time, same university, topics that complete each other. After 2 days the subject no longer matters.
Nobody is matched twice with the same person. Problem reports arrive by email; to exclude somebody, set their pass to *Cancelled*.
