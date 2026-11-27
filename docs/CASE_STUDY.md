# Case study: HVAC Speed-to-Lead

**A fictional, simulated demo of fast, urgency-aware lead follow-up for an HVAC company**

> **Fictional, simulated demo.** Copperline Heating & Air, its customers, addresses and phone numbers are invented. No text is sent and no call is placed; every message is simulated in the browser. This is not client work, it has not been used with real customers, and it reports no conversion, response-time or revenue results. The numbers on its dashboard are calculated from sample data and say nothing about a real business.

## Quick facts

- **Role:** I set the requirements and workflow, and used Claude Code to help build and check the front end
- **Context:** Independent portfolio project, the follow-on to my [Lead Desk](https://github.com/xschaudhry/lead-desk-crm-demo) demo. The two are separate demos; they don't share data.
- **Stack:** Plain HTML, CSS and JavaScript; no framework, no build step, no runtime dependencies
- **Outcome:** A working, responsive prototype that sorts a new inquiry by urgency, replies in under a minute of simulated time, adapts to the lead's reply, respects quiet hours and logs every step

![Inquiry board with seven fictional inquiries, first-reply times and statuses](screenshots/01-board.png)

---

## Overview

Lead Desk answered "what needs attention on the desk?" This project looks at the minute before that: **what happens the moment an inquiry arrives?**

In the demo, a sample web inquiry comes in and the workflow:

1. sorts it into Urgent repair, Standard service or Estimate
2. creates a staff call task straight away if it's urgent
3. sends a simulated text offering three open windows, unless quiet hours say it should wait
4. reacts to whatever the lead replies
5. follows up on a schedule that depends on urgency

The whole thing runs in one browser tab with fictional data.

## The problem

I built the demo around a small HVAC office whose website inquiries arrive while the team is busy or off-hours. A no-heat request, a routine tune-up and a pricing question need different next steps, but all of them need to stay visible to the team.

That gave me four things to work through:

- **The first reply is slow.** Whoever answers first often gets the job, and a busy office can't reply to every inquiry within a minute.
- **Urgency isn't obvious.** A family with no heat and someone booking next week's tune-up look the same in an inbox.
- **Replies need different handling.** "How much?", "Can you call me?" and "No thanks" each need a different next step.
- **Night inquiries are awkward.** Texting a tune-up request at 10:40 PM is intrusive, but a no-heat call can't wait until morning.

**Constraints I set before writing code:**

- **Fictional and labeled.** Phone numbers are in the 555-010x range reserved for fiction, the company is marked "Fictional company", and every message caption says "Simulated".
- **Nothing is sent.** No SMS provider, no calls, no forms, no network requests beyond fonts.
- **No prices in texts.** Price questions get "our office will confirm pricing".
- **No invented results anywhere,** including in this write-up.

## Process

### Requirements first, then a review round

I built a first version, then wrote a [functional requirements document](FRD.md) describing it exactly as built. Writing it surfaced five open questions, which I took to review. The decisions changed the demo:

| Question | Decision | What changed |
|---|---|---|
| Quote a fictional diagnostic fee in texts? | No | Price replies now say the office will confirm pricing. No text contains a price. |
| When does an urgent lead reach a person? | Immediately | A staff call task is created two seconds after an urgent inquiry, before the first text, instead of after 10 minutes of silence. |
| Quiet hours? | Yes | Non-urgent texts due between 9 PM and 8 AM wait until 8 AM. Urgent call tasks and texts still go right away. |
| AI for free-form replies? | Not in this version | Replies use scripted keyword rules only. |
| Hand booked leads to Lead Desk? | Not yet | The demos stay separate and sit side by side in the portfolio. |

After the changes I updated the FRD and checked the key interface wording and timing rules against the code. All 55 checks matched, and none of the removed items remained (the old fee, the delayed dispatcher step, forms, storage or network calls).

### Key decisions

**One engine for samples and live play.** The seven sample inquiries aren't hand-written. Each one is a short script ("reply 1", "ask about price") run through the same workflow code the buttons use. So the sample histories can't disagree with how the demo actually behaves.

**Every decision is explained on screen.** The workflow panel says why a lead is on its track ("because the form describes no heat"), what happens next and when ("Next: Follow-up text at 9:10 AM unless Jordan replies"), and which steps were done or skipped.

**Urgency sorting needs a failure word.** "Quote for adding central AC" mentions AC but isn't an emergency, so the urgent checks look for words like "stopped", "won't" or "blowing cold" near the equipment. That sample is sorted as an Estimate.

**Quiet hours count against the clock honestly.** A held text keeps its real delay. The 7:31 AM estimate request shows a first reply of 28:55, labeled "held for quiet hours", rather than pretending it was instant.

**A thermostat palette.** Orange marks heat and urgency, blue marks standard work and outgoing texts, and green appears only for a booked visit. A thin cool-to-hot strip under the header sets the theme. Every status and urgency also has a text label, so color is never the only signal.

## Solution

### A new urgent inquiry

![A no-heat inquiry: staff call task created, then a simulated text with three same-day windows](screenshots/02-urgent-inquiry.png)

- Pick one of four scenarios and run it. The launcher previews the track and the reason before you click.
- For no heat or no cooling, the timeline shows the staff call task first, then the simulated text 34 seconds after the inquiry.
- The text names the problem and address, offers three same-day windows and ends with "Reply STOP to opt out."

### Quiet hours

![An after-hours tune-up inquiry with its first text held until 8 AM](screenshots/03-quiet-hours.png)

- Choose **After hours** to send the inquiry at 10:40 PM.
- A tune-up request logs "Text held for quiet hours" and goes out at 8:00 AM, with windows worked out for that morning.
- An after-hours no-heat request is not held: its call task and text go out right away.

### Replies that change the next step

![A price question answered with "our office will confirm pricing" and the times offered again](screenshots/04-pricing-reply.png)

Quick replies and a free-text box let you play the lead:

| Reply | What happens |
|---|---|
| 1, 2 or 3 (or "yes") | That window is booked, the workflow stops, and an open call task closes |
| A price question | "Our office will confirm pricing", then the times again; the follow-up clock resets |
| "Can someone call me?" | A callback task is created and automated texts pause |
| "No heat" / "AC stopped" | A standard lead is raised to Urgent, with a call task and same-day windows |
| "Not interested" | The lead closes and follow-ups are cancelled |
| STOP | Opt-out is confirmed; later replies get no text at all |
| Anything else | A holding reply, and the lead is flagged for a person to review |

![A tune-up lead raised to Urgent after replying "No heat"](screenshots/05-escalation.png)

### Follow-up and timeline

- **No reply** jumps a lead to its next scheduled step. Urgent leads get one follow-up text after 5 minutes while the call task stays open. Standard leads get a follow-up after 30 minutes, a last check-in the next morning at 9 AM, then close as no response. Estimate leads follow the same pattern over two hours, the next morning at 10 AM and two days.
- The timeline logs every event with its time and offset from the inquiry, so you can see exactly what happened and when.
- The board's tiles (inquiries, median first reply, visits booked, leads that need a person) recalculate after every action.

### Built for every screen

<img src="screenshots/06-mobile-board.png" alt="Inquiry board on a phone, with leads shown as labeled cards" width="260">

- Three columns on wide screens, two on tablets, one on phones. The board table becomes labeled cards below 860px.
- No horizontal scrolling at 375px wide.
- Under reduced-motion settings, simulated texts appear at once instead of after a typing indicator.

## Results

I haven't tested this with customers or staff, so I don't have business results to claim. Here's what I can report about the build:

| What | Result |
|---|---|
| Requirements | 52 numbered functional and non-functional requirements plus 8 constraints in the FRD; all 12 acceptance checks passed in the browser |
| FRD vs code | 55 wording and timing checks matched the implementation |
| Dependencies | None at runtime; no build step |
| Page weight | About 67 KB uncompressed, 19 KB gzipped, excluding fonts |
| Privacy | No network requests beyond the page's own files and Google Fonts; no forms, no stored data |
| Phone layout | Works at 375px wide with no horizontal page scroll |
| Portfolio | The portfolio build succeeds with the card and an up-to-date copy of the demo |

**What has not been tested:**

- any effect on real response times, bookings or revenue
- usability with HVAC office staff
- a full screen-reader pass with NVDA or VoiceOver, or a measured color-contrast audit

## Learnings

**What worked**

- **Writing the FRD from the build, then reviewing it.** Describing exactly what the code did made the open questions obvious, and each decision mapped to a specific change.
- **Checking the document against the code.** A small script that looks for every quoted string caught leftover wording, such as a footer that still called the prices fictional after prices had been removed.
- **Testing every reply path in the browser.** It caught three bugs before they shipped: sample follow-ups scheduled before the demo clock, a same-day window that skipped an hour, and an after-hours reply that moved the daytime clock to 10:49 PM.

**What I'd do differently**

- **Decide on quiet hours and pricing before the first build.** Both were policy decisions, not code decisions, and asking earlier would have saved a rework pass.
- **Measure contrast with a tool as I go,** instead of relying on the palette looking right.

**Next steps**

- Usability sessions with people who run an HVAC office, to check whether the reply rules match how they'd actually respond.
- A quiet-hours setting the owner can change, instead of a fixed 9 PM–8 AM.
- If it proves useful, a hand-off from a booked lead into Lead Desk. That's deliberately left out of this version.

---

**Links:** [Live demo](https://hvac-speed-to-lead-demo.vercel.app) · [Source](https://github.com/xschaudhry/hvac-speed-to-lead-demo) · [Functional requirements](FRD.md)

*Fictional, simulated demo. All names, phone numbers, addresses and the business shown are invented. Screenshots are from the demo's sample data and were captured with `scripts/screenshots.mjs`.*
