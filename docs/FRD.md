# HVAC Speed-to-Lead — Functional Requirements Document (FRD)

**Product:** HVAC Speed-to-Lead — fast, urgency-aware lead follow-up prototype
**Status:** Version one, as built, updated with review decisions, 27 November 2026
**Source:** the build in this folder (`index.html`, `js/data.js`, `js/app.js`)

> HVAC Speed-to-Lead is an independent portfolio demonstration. Copperline Heating & Air, its customers, addresses and phone numbers are fictional. No text is sent, no call is placed, and no data leaves the visitor's browser. There is no real client and no real result behind it.

---

## 1. Purpose

### 1.1 Problem
Most HVAC inquiries go to whichever company replies first. A no-heat request that waits an hour for a callback is often booked elsewhere, while a routine tune-up can wait. Office teams rarely have time to reply within a minute, sort by urgency, respect quiet hours and remember every follow-up.

### 1.2 What the demo shows
A single screen that walks a new inquiry from form submission to a booked visit, or to a clear handoff:

1. A sample inquiry arrives from a website form, during the day or after hours.
2. Keyword rules sort it into Urgent repair, Standard service or Estimate.
3. An urgent inquiry creates a staff call task right away.
4. A simulated text offers three open windows within a minute. Between 9 PM and 8 AM, non-urgent texts wait until 8 AM.
5. The lead's reply changes what happens next: book, get a pricing reply, call back, escalate, close or opt out.
6. If the lead goes quiet, follow-ups run on a timing that depends on urgency.
7. Every step is recorded on a timeline.

### 1.3 Audience
| Viewer | What they should take away |
|---|---|
| Recruiters / hiring managers | Chaudhry Usman can design a workflow and ship it as a clear, working prototype. |
| Implementation teams (e.g. TRXmode) | How speed-to-lead branches on urgency, quiet hours and replies, and what has to be connected for real. |
| HVAC / service-business owners | What a fast first reply and disciplined follow-up look like, without a sales pitch or invented results. |

### 1.4 Goals and non-goals
**Goals**
- Show a first reply inside a minute, urgency sorting, immediate staff call tasks for urgent leads, quiet hours, reply handling and follow-up timing.
- Make every decision visible: why a lead is on its track, what happens next and when.
- Run entirely in the browser with fictional data, responsive and keyboard-usable.

**Non-goals (version one)**
- Sending real SMS, placing calls, or connecting to an SMS provider, CRM, calendar or field service software.
- A backend, database, accounts or saved state.
- Free-form AI replies. Replies are handled by scripted keyword rules only.
- Quoting prices in texts. Price questions get "our office will confirm pricing".
- Connecting a booked lead to the Lead Desk demo. The two demos stay separate and are linked only as neighboring cards in the portfolio.
- Conversion figures, benchmarks or client outcomes.

---

## 2. Constraints and principles

| ID | Constraint |
|---|---|
| C-1 | State lives in memory only. Reloading the page, or **Reset demo**, restores the sample inquiries. |
| C-2 | No network requests carry demo data. The only external request is the Google Fonts stylesheet. |
| C-3 | Simulation is labeled everywhere: header badge "Simulated · no texts are sent", "Simulated SMS" on the thread, "Simulated" on every message caption, "Not a real form" on the launcher. |
| C-4 | Phone numbers use the 555-010x range reserved for fiction. The company is shown with "Fictional company". |
| C-5 | Summary tiles are labeled as calculated from the sample inquiries, not a real business. |
| C-6 | No price appears in any simulated text. |
| C-7 | No `<form>` elements, no `mailto:`/`sms:`/`tel:` links, no secrets or keys in the repository. |
| C-8 | Static site, no build step, no runtime dependencies. `vercel.json` sets a strict Content Security Policy (`script-src 'self'`, `form-action 'none'`). |

---

## 3. Data model

### 3.1 Lead
| Field | Type | Notes |
|---|---|---|
| `id` | string | `L1`, `L2`, … in creation order. |
| `name`, `first` | string | Fictional; `first` is used in texts. |
| `phone`, `street` | string | Fictional; 555-010x numbers. |
| `scenario` | enum | `noheat`, `noac`, `estimate`, `tuneup`. |
| `service` | string | Furnace repair, AC repair, System replacement, Maintenance. |
| `issue` | string | Form message; drives the initial track. |
| `track` | enum | `urgent`, `standard`, `estimate`. Can change once, from standard/estimate to urgent. |
| `reason` | string | Plain-language reason for the track, shown in the workflow panel. |
| `escalated` | boolean | True when a reply raised the lead to Urgent. |
| `afterHours` | boolean | True for inquiries run with **After hours**. |
| `receivedAt` | seconds | Simulated time since midnight of demo day 0 (a Tuesday). |
| `firstReplyAt` | seconds | Time the first text actually goes out. First-reply time = `firstReplyAt − receivedAt`, so held texts count their wait. |
| `lastOut` | seconds | Time of the latest outbound text; follow-up timing counts from here. |
| `slots` | string[3] | Windows currently on offer, computed for the time the text goes out. |
| `callTaskOpen` | boolean | True from the moment an urgent call task is created until the lead books, closes or opts out. |
| `status` | enum | See §3.3. |
| `done` | map | Completed steps: `received`, `call`, `text1`, `fu1`, `fu2`, `close`, `booked`. |
| `stopped`, `outcome` | boolean, enum | Outcome: `booked`, `handoff`, `review`, `lost`, `optout`, `noresponse`. |
| `messages` | Message[] | `{ who: "biz" | "lead", text, t, held }`; `held` is true when quiet hours delayed the text. |
| `events` | Event[] | `{ t, type, title, detail }`; type is `in`, `out`, `rule`, `hold`, `alert`, `task`, `book` or `stop`. |

### 3.2 Seed data
Seven inquiries from the morning of the demo day. Each is created by running its script through the same engine the controls use, then any step already due before the 9:05 AM demo clock runs automatically.

| Lead | Scenario | Received | First reply | Script | State at load |
|---|---|---|---|---|---|
| Dana Whitlock | No heat | 6:48 AM | 0:41 | Replies "1" | Booked; call task closed |
| Priya Raman | Replacement estimate | 7:31 AM | 28:55, held for quiet hours | None | Awaiting reply; follow-up due 10:00 AM |
| Elena Baptiste | AC won't turn on | 8:19 AM | 0:39 | "Can someone call me instead?" | Callback requested; call task open |
| Greg Halvorsen | Quote to add central AC | 8:40 AM | 0:48 | "No longer interested…" | Not interested |
| Ruth Adeyemi | Tune-up | 8:51 AM | 0:43 | None | Awaiting reply (selected on load) |
| Tom Kessler | Tune-up | 8:56 AM | 0:44 | "Actually the heat isn't coming on at all now" | Raised to Urgent; call task open |
| Marcus Oyelaran | AC stopped | 9:01 AM | 0:37 | "How much is a service call?" | Awaiting reply; call task open |

New inquiries take the next name from a pool of eight fictional people, cycling.

### 3.3 Statuses
| Status | Set when | Tone |
|---|---|---|
| Awaiting reply | Times have been offered and the lead hasn't picked one | Blue |
| Follow-up sent / Last check-in sent | A no-reply follow-up went out | Amber |
| Booked | The lead picked a window | Green |
| Callback requested / Needs review | Handed to a person | Orange |
| Not interested / Opted out / No response | Closed | Grey |

---

## 4. Screen

One page, top to bottom: header, intro, inquiry board, workspace (launcher, thread, workflow, timeline), explanation, footer.

### 4.1 Header and intro
| ID | Requirement |
|---|---|
| FR-H1 | Header shows "Speed-to-Lead · HVAC", "Copperline Heating & Air · Fictional company" and the yellow badge "Simulated · no texts are sent". A cool-to-hot gradient strip sits under it. |
| FR-H2 | Intro shows the title, a one-sentence description, the demo clock ("Demo clock · Tue 9:05 AM") and a link to the explanation. |

### 4.2 Inquiry board
| ID | Requirement |
|---|---|
| FR-B1 | Four tiles: **Inquiries today** (with urgent count), **Median first reply** (target under 1:00), **Visits booked**, **Need a person** (open call tasks, callbacks and reviews). A caption says they're calculated from the sample inquiries. |
| FR-B2 | Table columns: Lead (name + service), Urgency (track pill, plus "raised by reply" when escalated), Inquiry time ("Tonight" for after-hours inquiries), First reply (m:ss, green dot when ≤ 1:00, "held for quiet hours" when delayed), Status, Next. |
| FR-B3 | **Next** shows the next scheduled step and its time, the booked window, "Staff call task open", "With a person", or "Closed". |
| FR-B4 | Rows are sorted newest first. Selecting a row (or its name button) opens that lead in the workspace; the selected row is highlighted and its button has `aria-pressed="true"`. |
| FR-B5 | **Reset demo** restores the seven sample inquiries and the 9:05 AM clock. |
| FR-B6 | Under 860px the table becomes labeled cards. |

### 4.3 Sample new inquiry (launcher)
| ID | Requirement |
|---|---|
| FR-N1 | Four scenario buttons: No heat, AC stopped working, Replacement estimate, Tune-up request (`aria-pressed` on the active one). |
| FR-N2 | A read-only form preview shows the next fictional person's name, mobile, address, service, message and "OK to text me about this request". It's labeled "Not a real form". |
| FR-N3 | Two arrival buttons: **Now · <demo clock>** and **After hours · <time>**, starting at 10:40 PM tonight and 7 minutes later for each further after-hours run. |
| FR-N4 | A line previews the track and why, using the same classifier as the engine. With After hours selected, a note says either "the first text is held until 8:00 AM" or, for urgent, "the staff call task and the first text go out right away". |
| FR-N5 | **Run simulated inquiry** creates the lead, adds it to the board, selects it and shows a toast: "Simulated inquiry from <name> added. No text was sent." |
| FR-N6 | A daytime run advances the demo clock by 6–11 minutes. After-hours runs don't move the demo clock. |

### 4.4 Conversation
| ID | Requirement |
|---|---|
| FR-T1 | Phone-style header with initials, name, phone, street and a "Simulated SMS" tag. |
| FR-T2 | The thread starts with the website-form card, then messages in time order: business texts on the right, lead replies on the left. Each has a caption: "Simulated auto-text from Copperline · <time>" or "Simulated reply from <first name> · <time>", plus "held for quiet hours" when delayed. |
| FR-T3 | New business texts appear after a typing indicator, one per second. A held text's indicator reads "Held for quiet hours · sends <time>". All controls are disabled until the reveal finishes. Under `prefers-reduced-motion` texts appear at once. |
| FR-T4 | **Reply as the lead**: one button per offered window ("1 Today 11 AM–1 PM"); quick replies No heat, My AC stopped working, Ask about price, Request a callback, Not interested, STOP; a text field (max 240 characters) with **Send**, which also works with Enter. |
| FR-T5 | **No reply: jump to "<step>" at <time>** runs the next scheduled step (§5.2). When nothing is scheduled, a note says automation is off or that it's waiting on the lead. |
| FR-T6 | The thread is a `role="log"` live region and scrolls to the newest message. |

### 4.5 Follow-up workflow panel
| ID | Requirement |
|---|---|
| FR-W1 | Shows the track pill, "On this track because <reason>.", and a quiet-hours note: urgent leads say quiet hours don't apply; others say texts due 9 PM–8 AM are held until 8 AM. |
| FR-W2 | While an urgent call task is open, a box reads "Staff call task is open for the on-call dispatcher." |
| FR-W3 | A status box shows "Next: <step> at <time> unless <name> replies." while running, or the outcome once stopped (e.g. "Booked for Today 2–4 PM.", "Handed to the office for a callback."). |
| FR-W4 | Lists the track's steps (§5.2), each marked Done, Next, Later, Skipped, or "When a time is picked" for the booking step. Steps left over when the workflow stops show as skipped. |
| FR-W5 | A collapsible **Reply rules** list explains how replies are handled (§5.3). |

### 4.6 Activity timeline
| ID | Requirement |
|---|---|
| FR-A1 | Lists every event oldest first with an icon, title, detail, clock time and offset from the inquiry (`+0:41`, `+2h 05m`, `+1d 2h`). |
| FR-A2 | The first outbound text's detail includes how long after the inquiry it went out. |
| FR-A3 | A held text logs "Text held for quiet hours" at the time it was due, with the time it goes out. |
| FR-A4 | Events after a pending message stay hidden until that message is revealed. |

### 4.7 Explanation and footer
| ID | Requirement |
|---|---|
| FR-X1 | "How the workflow works": capture, sort by urgency, reply within a minute (urgent creates a staff call task right away), respect quiet hours, adapt to the reply, follow up then close. |
| FR-X2 | "What a real business would need to connect": lead sources by webhook; an SMS provider with a registered number (A2P 10DLC in the US), opt-in records, STOP handling and quiet hours; real availability from field service software or a dispatch calendar; a CRM; on-call routing; owner-approved wording, service area, quiet hours and who confirms pricing; approved reply rules (scripted, not AI). |
| FR-X3 | "What this demo does not do": no texts or calls, no requests carrying inquiry data, no real calendar, client or results, and no prices quoted. Google Fonts is the only external request. |
| FR-X4 | Footer names the author, states that the company, customers, addresses and phone numbers are fictional, and that every text is simulated. |

---

## 5. Workflow rules

### 5.1 Initial sorting
The form message is checked in this order:

| Check | Example match | Track |
|---|---|---|
| No heat | "no heat", "heat isn't…", "furnace … stopped/won't/cold", "blowing cold", "freezing" | Urgent repair |
| No cooling | "AC … stopped/won't/not/broke/quit/died", "warm air", "not cooling", "no AC" | Urgent repair |
| Estimate words | "estimate", "quote", "replace", "new system", "install" | Estimate |
| Anything else | — | Standard service |

The failure checks need a failure word, so "Quote for adding central AC" is an Estimate, not Urgent.

### 5.2 Tracks
Every lead's first text is due 34–54 simulated seconds after the inquiry, offers three windows and ends with "Reply STOP to opt out."

| Track | Steps | Windows offered | If no reply |
|---|---|---|---|
| Urgent repair | Inquiry received → **staff call task created** (2 s after the inquiry, any hour) → instant text → follow-up → visit booked | Three 2-hour windows starting at the next hour + 1 (from 8 AM); rolls to tomorrow when a window would end after 7 PM | One follow-up text 5 min after the last text. Then nothing more is automated; the call task stays open ("Staff call task open"). |
| Standard service | Inquiry received → instant text → follow-up → last check-in → close → visit booked | Tomorrow 8–10 AM, Tomorrow 1–3 PM, the day after 10 AM–12 PM | Follow-up 30 min after the last text, last check-in next morning at 9 AM, close as no response one day later. |
| Estimate | Inquiry received → instant text → follow-up → last check-in → close → estimate visit booked | Tomorrow 9 AM, Tomorrow 2 PM, the day after 11 AM | Follow-up 2 hours after the last text, last check-in next morning at 10 AM, close as no response two days later. |

Follow-up timing always counts from the latest outbound text, so answering a question resets the clock.

The urgent call task closes, with a "Staff call task closed" event, when the lead books, says they're not interested or opts out. It stays open after a callback request or a reply flagged for review, because a person still needs to act.

### 5.3 Reply handling
Replies are matched in this order. The business reply is due about 30–45 simulated seconds later.

| Reply | Match | Result |
|---|---|---|
| Opt-out | Only "STOP", "unsubscribe", "quit", "end" or "cancel" | Opt-out confirmation; workflow stops ("Opted out"). Always honored, even after booking. |
| Not interested | "not interested", "no longer…", "no thanks", "never mind", "went with someone", "already fixed", "don't need" | Close-out text; workflow stops ("Not interested"). |
| Pick a window | "1", "2" or "3"; or "yes", "sure", "first one", "earliest", "sounds good", "book it" (first window) | Booking confirmation; "Visit booked" event; workflow stops ("Booked"). |
| Price question | "price", "cost", "how much", "charge", "fee", "$" | Urgent/standard: "Pricing depends on what the tech finds, so our office will confirm it with you before any work starts." Estimate: "Our office will confirm pricing with you before the estimate visit." Times offered again. No price is quoted. |
| Callback | "call", "phone", "ring" | Confirmation that the office will call within 15 minutes; callback task created; workflow stops ("Callback requested"). |
| No heat / no cooling | Same patterns as §5.1 | Not yet urgent: track raised to Urgent, staff call task created right away, same-day windows offered. Already urgent: a safety note for no heat ("If you smell gas, leave the house and call 911 first") or a comfort tip for no cooling, plus the windows. |
| Anything else | — | Holding reply; "Flagged for human review"; workflow stops ("Needs review"). |

Price is checked before callback, so "How much is a service call?" is a price question.

**After the workflow stops:** an opted-out lead gets no reply at all. Any other stopped lead gets no automated text; the reply is logged for the office.

### 5.4 Quiet hours
| ID | Requirement |
|---|---|
| FR-Q1 | Quiet hours run from 9 PM to 8 AM. |
| FR-Q2 | Any text to a non-urgent lead that falls due in quiet hours is held until 8 AM: the first text, replies and follow-ups. The offered windows are computed for 8 AM. |
| FR-Q3 | Urgent leads aren't held: the staff call task and texts go out right away. The call task notes when it was created during quiet hours. |
| FR-Q4 | First-reply time counts the wait, so a held text shows its real delay (e.g. 28:55 for the 7:31 AM estimate). |

### 5.5 Demo clock
| ID | Requirement |
|---|---|
| FR-C1 | The demo day starts Tuesday 9:05 AM. Daytime inquiries arrive at the demo clock time. |
| FR-C2 | A daytime lead's reply is timed 1–3 minutes after the later of the lead's last event and the demo clock, and same-day replies move the demo clock forward. |
| FR-C3 | After-hours leads keep their own night clock: their replies are timed from the lead's last event and never move the demo clock. |
| FR-C4 | **No reply** jumps only that lead's time to its next step; it doesn't move the demo clock. |
| FR-C5 | Times on later days show as Tomorrow or a weekday name ("Thu 10 AM–12 PM"). |

---

## 6. Non-functional requirements

| ID | Requirement |
|---|---|
| NFR-1 | **Accessibility:** all controls are native buttons or inputs, keyboard-operable with visible focus; pressed states use `aria-pressed`; the thread and toast are live regions; status and urgency always carry text, not just color; skip link to main content. |
| NFR-2 | **Responsive:** three columns at 1180px and up, two columns to 860px, stacked below; no horizontal page scroll at 375px. |
| NFR-3 | **Reduced motion:** typing reveals, transitions and smooth scrolling are disabled under `prefers-reduced-motion`. |
| NFR-4 | **Security:** all text is HTML-escaped before rendering; reply input is capped at 240 characters; no `eval`, no inline handlers. |
| NFR-5 | **Performance:** no framework or build; about 67 KB of uncompressed HTML, CSS and JS before fonts. |
| NFR-6 | **Browser support:** current Chrome, Edge, Firefox and Safari. |

---

## 7. Portfolio integration

| ID | Requirement |
|---|---|
| FR-P1 | The portfolio's selected-work section shows card **06 / 06, "HVAC Speed-to-Lead"**, labeled "Interactive prototype · Simulated texts", full width like the Lead Desk card. |
| FR-P2 | The card visual is a CSS mock of the board and a short simulated SMS thread; no screenshot. |
| FR-P3 | The card opens `/demos/hvac-speed-to-lead/index.html` in a new tab. That folder is a copy produced by `npm run sync:portfolio`; this folder is the source. |
| FR-P4 | The demo doesn't link to or share data with Lead Desk. The portfolio lists both cards side by side. |

---

## 8. Acceptance checklist (version one)
- [x] Every area shows that the company is fictional and the texts are simulated.
- [x] Running each of the four scenarios adds a lead, sorted onto the expected track, with a first reply under 1:00 in the daytime.
- [x] An urgent inquiry creates a staff call task before its first text, day or night.
- [x] After hours, a non-urgent first text is held until 8:00 AM and labeled as held; an urgent one is not.
- [x] A price question says the office will confirm pricing, quotes no price, and re-offers times.
- [x] Picking a window books it, stops the workflow and closes any open call task.
- [x] "No heat" on a Standard lead raises it to Urgent and creates a call task.
- [x] Callback, not interested, STOP and free text each end in the right status; a reply after opt-out gets no text.
- [x] "No reply" runs each track to its end: one follow-up for urgent, close as no response for standard and estimate.
- [x] Board, tiles, workflow and timeline agree after every action; after-hours replies don't move the demo clock.
- [x] No console errors; no network requests beyond fonts; no horizontal scroll at 375px.
- [x] `npm run check` passes; the portfolio builds with the card and an up-to-date demo copy.

---

## 9. Review decisions (27 November 2026)
| # | Question | Decision | Where it lives |
|---|---|---|---|
| 1 | Quote the fictional $89 diagnostic fee? | No. Texts say the office will confirm pricing. | §5.3, C-6 |
| 2 | When should an urgent lead get a staff call task? | Immediately, not after 5–10 minutes. | §5.2 |
| 3 | Quiet hours? | Yes: hold non-urgent texts until 8 AM; urgent call tasks go out right away. | §5.4, FR-N3 |
| 4 | Free-form AI replies? | Out of scope for this version; scripted reply rules only. | §1.4 |
| 5 | Connect booked leads to Lead Desk? | Not yet. The demos stay separate and sit side by side in the portfolio. | §1.4, FR-P4 |
