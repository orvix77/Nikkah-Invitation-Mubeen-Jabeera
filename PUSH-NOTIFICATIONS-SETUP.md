# Browser push notifications setup

This adds browser push notifications only. It does not use email. The site must be deployed on HTTPS (Netlify is HTTPS).

## 1. Run the SQL
In Supabase Dashboard → SQL Editor, run `supabase-wish-push.sql` after your existing `supabase-wish-likes.sql`.

## 2. Generate VAPID keys on your computer
Install Node.js if needed, then run in PowerShell:

```powershell
npx web-push generate-vapid-keys
```

Keep the **Private Key** secret. Never put it in `script.js`, GitHub, or this chat.

## 3. Set Supabase Edge Function secrets
In Supabase Dashboard → Edge Functions → Secrets, add:

- `VAPID_PUBLIC_KEY` = generated Public Key
- `VAPID_PRIVATE_KEY` = generated Private Key
- `VAPID_SUBJECT` = `mailto:YOUR-ADMIN-EMAIL` (a contact URI; it is not used to send wish notifications)

Supabase already provides `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to Edge Functions.

## 4. Add the public key to the website
Open `script.js` and replace `PASTE_VAPID_PUBLIC_KEY_HERE` in `PUSH_VAPID_PUBLIC_KEY` with the generated **Public Key** only.

## 5. Deploy the Edge Function
Install Supabase CLI and link your project if not already linked. From the invitation project folder:

```powershell
supabase login
supabase link --project-ref zmwqzjayxrqmhboetjeg
supabase functions deploy wish-push --no-verify-jwt
```

The function uses the Supabase service-role key only inside the Edge Function environment. The browser never receives it.

## 6. Publish the website
Commit and push the updated project to the same GitHub branch that Netlify deploys. Confirm the Netlify deployment succeeds.

## 7. Test
Use a real HTTPS Netlify URL in Chrome/Edge. Submit a test wish with “Notify me…” checked and allow notifications. Then open the site in a different browser/device and like that wish. The original device should receive a push notification even after its invitation tab is closed, provided its browser/OS permits background notifications.

## Notes
- A guest must opt in on each device/browser they want notified on.
- The wish and its notification subscription are linked by wish ID; no email is collected.
- Browser push support and delivery depend on the browser, operating system, permission settings, and device connectivity. Local `file://` preview will not support push; use HTTPS or localhost.
- The notification is generated only for a newly inserted like. Unliking does not send a notification.
