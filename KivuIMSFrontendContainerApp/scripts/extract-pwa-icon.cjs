/**
 * Extracts the embedded PNG from FullLogo_Transparent.svg into public/pwa-icon.png.
 * No dependencies (uses only Node fs). Run: node scripts/extract-pwa-icon.cjs
 *
 * For square 192/512 variants from design tools, replace pwa-icon.png and update
 * manifest icons if needed.
 */
const fs = require("fs");
const path = require("path");

const svgPath = path.join(
  __dirname,
  "../app/assets/images/FullLogo_Transparent.svg"
);
const outDir = path.join(__dirname, "../public");
const outFile = path.join(outDir, "pwa-icon.png");

const svg = fs.readFileSync(svgPath, "utf8");
const m = svg.match(
  /xlink:href="data:image\/png;base64,([^"]+)"/
);
if (!m) {
  console.error("Could not find embedded PNG in SVG.");
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(outFile, Buffer.from(m[1], "base64"));
console.log("Wrote", outFile);
