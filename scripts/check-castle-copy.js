// Check customer-facing offers and claims. CRM identifiers and educational uses
// of "quote" are legitimate, so do not reject the word on its own.
const fs = require("node:fs");
const path = require("node:path");
const root = path.resolve(__dirname, "..");
const checks = [
  [/\bfree(?:,?\s+(?:moving|move|no.obligation|in.home|written|online|local|no.cost|on.site|price|instant|personalized|binding|detailed|storage|packing)){0,3}\s+quotes?\b/i,
    "Use Free Estimate for the offer"],
  [/(?:\b\d+\+?|hundreds of|\{COMPANY\.reviewCount\})\s+(?:5|five)[- ]star (?:Google )?(?:reviews|customers)\b/i,
    "Give the average rating and total review count separately"],
  [/\b(?:the (?:number|price|quote) (?:you get|we quote|we give you) is the (?:number|price) you pay|the quote holds|what we quote is what you pay|accurate within 10%)/i,
    "Describe hourly estimates and state the 10% goal as a goal"]
];
function walk(rel) {
  const full = path.join(root, rel);
  if (fs.statSync(full).isDirectory()) {
    return fs.readdirSync(full).filter(name => name !== "api").forEach(name => walk(path.join(rel,name)));
  }
  if (!/\.(?:js|jsx|ts|tsx|mdx|html)$/.test(rel)) return;
  const copy = fs.readFileSync(full, "utf8").replace(/^[ \t]*\/\/.*$/gm, "");
  for (const [pattern, message] of checks) {
    const hit = pattern.exec(copy);
    if (!hit) continue;
    console.error(rel + ":" + copy.slice(0, hit.index).split("\n").length, message);
    process.exitCode = 1;
  }
}
["app", "components", "lib", "content.js", "public/oiaa.html"].forEach(walk);
if (!process.exitCode) console.log("Castle Express offer and claim checks passed.");
