import fs from "fs";

let raw = fs.readFileSync("perf.json", "utf-8");

// 🔥 REMOVE BOM + karakter aneh
raw = raw.replace(/^\uFEFF/, "").trim();

// 🔥 ambil JSON mulai dari {
const firstBrace = raw.indexOf("{");
if (firstBrace !== -1) {
  raw = raw.slice(firstBrace);
}

let data;

try {
  data = JSON.parse(raw);
} catch (err) {
  console.error("❌ JSON masih invalid, cek perf.json");
  process.exit(1);
}

const BAD_PNL_THRESHOLD = -40;
const commands = [];

data.positions.forEach(p => {
  if (p.pnl_pct <= BAD_PNL_THRESHOLD) {
    commands.push(
      `node cli.js blacklist add --mint ${p.pool} --reason "auto-blacklist: ${p.pool_name} pnl ${p.pnl_pct}%"`
    );
  }
});

console.log("=== BLACKLIST COMMANDS ===\n");

if (commands.length === 0) {
  console.log("❌ No bad pools detected");
} else {
  commands.forEach(cmd => console.log(cmd));
}