// Renders the browser and home-screen icons from public/icon.svg (the logo on a navy tile):
//   public/favicon.ico           16, 32 and 48px, for browsers that skip the SVG icon
//   public/apple-touch-icon.png  180px, full-bleed square (iOS rounds the corners itself)
//   public/icon-192.png, icon-512.png  full-bleed, for site.webmanifest
// Run by hand after changing the icon: node scripts/generate-icons.mjs
// Then bump the ?v= on the icon links in pages/_document.js and site.webmanifest.
import fs from "fs";
import path from "path";
import sharp from "sharp";

const pub = path.join(process.cwd(), "public");
const rounded = fs.readFileSync(path.join(pub, "icon.svg"), "utf8");
const fullBleed = rounded.replace(/ rx="[\d.]+"/, "");

// The SVG's viewBox is 100 units wide, so density 72 * size / 100 draws it at exactly `size` pixels.
const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: (72 * size) / 100 }).resize(size, size).png().toBuffer();

for (const [file, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]]) {
  fs.writeFileSync(path.join(pub, file), await png(fullBleed, size));
}

// An .ico is a small directory of images; modern browsers accept PNG data inside it.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map((s) => png(rounded, s)));
const header = Buffer.alloc(6 + 16 * sizes.length);
header.writeUInt16LE(0, 0); // reserved
header.writeUInt16LE(1, 2); // type: icon
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  header.writeUInt8(s, e); // width
  header.writeUInt8(s, e + 1); // height
  header.writeUInt8(0, e + 2); // palette size
  header.writeUInt8(0, e + 3); // reserved
  header.writeUInt16LE(1, e + 4); // color planes
  header.writeUInt16LE(32, e + 6); // bits per pixel
  header.writeUInt32LE(images[i].length, e + 8);
  header.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
fs.writeFileSync(path.join(pub, "favicon.ico"), Buffer.concat([header, ...images]));
console.log("icons: favicon.ico, apple-touch-icon.png, icon-192.png, icon-512.png");
