// Copies the demo into the portfolio's public folder so the selected-work card
// can open it at /demos/hvac-speed-to-lead/index.html. Run after editing the demo:
//   npm run sync:portfolio
const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const target = path.resolve(root, "..", "gsap-portfolio", "public", "demos", "hvac-speed-to-lead");
const files = ["index.html", "css/styles.css", "js/data.js", "js/app.js"];

if (!fs.existsSync(path.resolve(target, "..", ".."))) {
  console.error("Portfolio public folder not found next to this demo. Nothing copied.");
  process.exit(1);
}
fs.rmSync(target, { recursive: true, force: true });
files.forEach((rel) => {
  const dest = path.join(target, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(root, rel), dest);
});
console.log(`Copied ${files.length} files to ${path.relative(process.cwd(), target)}`);
