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
