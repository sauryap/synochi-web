# Synochi waitlist: free setup with Google Sheets

Sign-ups from the website form go straight into a Google Sheet that only you can see.
It's free, needs no other service, and takes about 10 minutes.

## 1. Create the sheet
1. Go to sheets.google.com and create a blank spreadsheet. Name it "Synochi waitlist".
2. Leave it empty. The script adds a "Waitlist" tab with headers on the first sign-up.

## 2. Add the script
1. In the sheet, open **Extensions → Apps Script**.
2. Delete what's in `Code.gs` and paste everything from `waitlist-apps-script.gs`.
3. Click **Save**.

## 3. Deploy it as a web app
1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" and pick **Web app**.
3. Set **Execute as: Me** and **Who has access: Anyone**.
   ("Anyone" only lets people *send* a sign-up. They can't see the sheet.)
4. Click **Deploy**, approve the permissions with your Google account
   (if you see "Google hasn't verified this app", choose Advanced → Go to project; it's your own script).
5. Copy the **Web app URL**. It ends in `/exec`.

## 4. Connect the website
1. Open `index.html` in a text editor and search for `WAITLIST_ENDPOINT`.
2. Paste your URL between the quotes:
   `const WAITLIST_ENDPOINT = 'https://script.google.com/macros/s/XXXX/exec';`
3. Save, upload the site, and submit a test email. It should appear in the sheet within a few seconds.

If you change the script later, use **Deploy → Manage deployments → Edit → New version**
so the same URL keeps working.

## What gets saved
| Column | Example |
|---|---|
| Signed up | 01/10/2026 14:32 |
| Email | name@example.com |
| Interested in | android / ios / both |
| Source | website |
| Updated | set if the same email signs up again |

The same email is never added twice. A second sign-up updates their choice.

## Using the list
- **Android closed testing:** filter "Interested in" to android or both, copy the emails, and add them in
  Play Console → Testing → Closed testing → Testers (email list). Testers need the email linked to their Google Play account.
- **Launch emails:** File → Download → CSV, then import into a free email tool (for example MailerLite or Brevo)
  to send a nicely designed launch email with an unsubscribe link.
- **Removal requests:** delete the person's row. The privacy policy promises this.

## Is "Who has access: Anyone" safe?
Yes. It means anyone can *send* a sign-up to the script, not that anyone can open your sheet or Drive.
- The script only does what its code says: add or update a row in this one sheet. There's no way to read data back through the URL.
- `@OnlyCurrentDoc` at the top limits it to this spreadsheet, so it can't reach your other files even though it runs as you.
  When you approve permissions, Google should only ask about "the current spreadsheet". If it asks for all your spreadsheets or Drive, check that line is still there.
- Only people with edit access to the sheet can change the script. Don't share edit access, and turn on 2-step verification for your Google account.
- The worst a stranger can do is send junk sign-ups. The hidden spam field, duplicate check and row limit keep that contained; just delete junk rows.
- Optional extra isolation: create the sheet in a separate Google account used only for Synochi.

## Notes
- The form shows "not connected yet" until you paste the URL, so nobody's email is lost by accident.
- Google Apps Script has daily usage quotas on free accounts that are far above what a waitlist needs.
- The live preview on claude.ai can't send to Google (outside connections are blocked there), so test on your hosted site.
