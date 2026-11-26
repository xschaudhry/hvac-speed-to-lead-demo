// Capture case-study screenshots with headless Edge over CDP (no extra packages).
// Usage: npm start (in another terminal), then: node scripts/screenshots.mjs docs/screenshots
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const OUT = process.argv[2] || "docs/screenshots";
const BASE = "http://localhost:5181/";
// Path to a Chromium browser; override with the BROWSER env var.
const EDGE = process.env.BROWSER || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe";
const PORT = 9334;
mkdirSync(OUT, { recursive: true });

const profile = mkdtempSync(join(tmpdir(), "stl-shots-"));
const edge = spawn(EDGE, ["--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--hide-scrollbars", "--no-first-run", "about:blank"], { stdio: "ignore" });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let targets = [];
for (let i = 0; i < 50; i++) {
  try { targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json(); if (targets.length) break; } catch {}
  await sleep(200);
}
const page = targets.find((t) => t.type === "page");
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((r) => ws.addEventListener("open", r));
let id = 0; const pending = new Map();
ws.addEventListener("message", (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
});
const send = (method, params = {}) => new Promise((res) => { const i = ++id; pending.set(i, res); ws.send(JSON.stringify({ id: i, method, params })); });
const run = async (expr) => {
  const r = await send("Runtime.evaluate", { expression: `(async()=>{${expr}})()`, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};
const size = (w, h, mobile = false) => send("Emulation.setDeviceMetricsOverride", { width: w, height: h, deviceScaleFactor: 2, mobile });
const reload = async () => { await send("Page.navigate", { url: BASE }); await sleep(1500); };
const helpers = `
  document.documentElement.style.scrollBehavior = 'auto';
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const pick = (name) => [...document.querySelectorAll('.row-open')].find((b) => b.innerText.includes(name)).click();
  const q = (s) => document.querySelector(s);
  const toWorkspace = () => window.scrollTo(0, q('.workspace').offsetTop - 16);
`;
const shot = async (name) => {
  await run("await document.fonts.ready; document.getElementById('toast').classList.remove('show'); await new Promise(r=>setTimeout(r,400));");
  const r = await send("Page.captureScreenshot", { format: "png" });
  writeFileSync(join(OUT, name), Buffer.from(r.result.data, "base64"));
  console.log("saved", name);
};

await send("Page.enable");
// Reduced motion makes the simulated texts appear at once, so each shot shows the finished state.
await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] });
await size(1440, 900);
await reload();

// 1. Board with the seven sample inquiries
await shot("01-board.png");

// 2. New urgent inquiry: call task first, then the instant text
await run(helpers + "q('[data-scenario=\"noheat\"]').click(); q('#run-inquiry').click(); await wait(200); toWorkspace();");
await shot("02-urgent-inquiry.png");

// 3. After-hours tune-up: first text held until 8 AM
await reload();
await run(helpers + "q('[data-arrival=\"night\"]').click(); q('[data-scenario=\"tuneup\"]').click(); q('#run-inquiry').click(); await wait(200); toWorkspace();");
await shot("03-quiet-hours.png");

// 4. Pricing reply on a sample lead: no price quoted
await reload();
await run(helpers + "pick('Marcus'); await wait(100); toWorkspace();");
await shot("04-pricing-reply.png");

// 5. A reply raises a standard lead to urgent
await reload();
await run(helpers + "pick('Ruth'); q('[data-reply=\"No heat\"]').click(); await wait(200); toWorkspace();");
await shot("05-escalation.png");

// 6. Phone layout
await size(390, 844, true);
await reload();
await run(helpers + "window.scrollTo(0, q('.board').offsetTop - 8);");
await shot("06-mobile-board.png");

ws.close();
edge.kill();
process.exit(0);
