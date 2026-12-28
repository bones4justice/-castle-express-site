// The Merriweather pieces in app/fonts/ only work if app/layout.js tells the
// browser which characters each one holds. Those lists are produced by
// scripts/fonts/subset-merriweather.py (app/fonts/merriweather-ranges.json)
// and pasted into layout.js by hand, because next/font needs them written
// out literally. This fails the build if the two have drifted apart.
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const ranges = JSON.parse(fs.readFileSync(path.join(root, "app/fonts/merriweather-ranges.json"), "utf8"));
const layout = fs.readFileSync(path.join(root, "app/layout.js"), "utf8");
let failed = 0;
for (const piece of ["core", "rest"]) {
  if (!layout.includes(`value: "${ranges[piece]}"`)) {
    failed++;
    console.error(`check-font-ranges: app/layout.js does not carry the "${piece}" unicode-range from app/fonts/merriweather-ranges.json.\n  Expected: ${ranges[piece]}`);
  }
  for (const style of ["roman", "italic"]) {
    const f = path.join(root, `app/fonts/merriweather-${piece}-${style}.woff2`);
    if (!fs.existsSync(f) || fs.statSync(f).size < 5000) { failed++; console.error(`check-font-ranges: missing or empty font file ${f}`); }
  }
}
if (failed) process.exit(1);
console.log("check-font-ranges: ok");
