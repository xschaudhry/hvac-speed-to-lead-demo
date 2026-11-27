# HVAC Speed-to-Lead (portfolio demo)

An interactive prototype of how an HVAC company could answer a new service or estimate inquiry within a minute, sort it by urgency, and guide it toward a booked visit.

**Everything is simulated.** Copperline Heating & Air, its customers, addresses and phone numbers (555-010 range) are fictional. The demo sends no texts, places no calls, and does not send inquiry data anywhere. It loads Google Fonts and is not connected to any SMS provider, CRM or calendar. It does not represent a real client or real results.

## What you can do

- **Inquiry board:** seven sample inquiries showing urgency, inquiry time, first-reply time, status and the next scheduled step. The KPI tiles are calculated from those samples.
- **Sample new inquiry:** pick a scenario (no heat, AC stopped, replacement estimate, tune-up) and run it. It's sorted onto a track and gets a simulated auto-text.
- **Conversation:** reply as the lead with quick replies or your own text: pick a window, ask about price, request a callback, say "no heat", say you're not interested, or send STOP.
- **Follow-up workflow:** each track (Urgent repair, Standard service, Estimate) has its own steps and timing. Replies can raise urgency, book a window, or hand the lead to a person. "No reply" jumps the demo clock to the next follow-up.
- **Activity timeline:** every step with its time and its offset from the inquiry.

- **Quiet hours:** run an inquiry "After hours" (10:40 PM). Non-urgent texts are held until 8 AM. Urgent inquiries still create the staff call task and send the first text right away.

Reply handling uses scripted keyword rules in `js/app.js` (`RX` and `detectIntent`). Free-form AI replies are out of scope for this version. Pricing is never quoted in texts; replies say the office will confirm it.

## Run locally

No dependencies. Requires Node.js.

```bash
npm start        # http://localhost:5181
npm run check    # syntax check for every script
```

You can also open `index.html` directly in a browser.

## Portfolio copy

The portfolio card opens a copy at `gsap-portfolio/public/demos/hvac-speed-to-lead/`. After editing the demo, refresh that copy:

```bash
npm run sync:portfolio
```

## Files

- `index.html`: page layout and the static "how it works" section
- `css/styles.css`: styles (thermostat palette, IBM Plex type)
- `js/data.js`: fictional company, scenarios, seeded inquiries and names
- `js/app.js`: workflow engine (tracks, reply rules, follow-up timing) and rendering
- `scripts/serve.js`: zero-dependency local server that applies the `vercel.json` headers
- `scripts/sync-to-portfolio.js`: copies the demo into the portfolio's public folder
- `docs/FRD.md`: functional requirements (as built)
- `docs/CASE_STUDY.md`: case study, with screenshots in `docs/screenshots/`
- `scripts/screenshots.mjs`: recaptures the screenshots with headless Edge (`npm start` first, then `npm run screenshots`)

## Live demo

https://hvac-speed-to-lead-demo.vercel.app (static deploy on Vercel, using the same `vercel.json` headers)
