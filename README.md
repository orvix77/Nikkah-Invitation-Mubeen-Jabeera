# Mubeen Pattani & Jabeera — Nikkah Invitation

A responsive, single-page digital Nikkah invitation built with HTML, CSS and vanilla JavaScript.

## Files
- `index.html` — page structure and invitation content
- `style.css` — visual design, responsive layout and animations
- `script.js` — invitation configuration, countdown, calendar link, WhatsApp RSVP and sharing
- `assets/music/` — optional location for a licensed/owned MP3 named `nikkah.mp3`

## Current invitation details
- Groom: Mubeen Pattani
- Bride: Jabeera
- Date: Tuesday, 26 January 2027
- Islamic date supplied: 18 Sha'ban 1448 AH
- Time: 11:00 PM (local time)

## Before publishing
The venue and WhatsApp RSVP number were not included in the supplied details. To activate these features, edit the `CONFIG` object near the top of `script.js`:
- Set `venueName`, `venueAddress`, and `mapsUrl` to the confirmed venue information and Google Maps URL.
- Set `rsvpPhone` to the WhatsApp number including country code, digits only (for example, India: `91` followed by the number).

The Google Calendar event is generated from the date and time in `CONFIG`. The countdown uses the visitor's browser local timezone.

## Run locally
Open `index.html` in a browser, or serve the folder using any static web server. No build step or package installation is required.

## Hosting
Upload the complete folder to a static hosting service such as GitHub Pages, Netlify or Vercel. Keep the relative file paths unchanged.

