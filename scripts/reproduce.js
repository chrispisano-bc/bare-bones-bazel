"use strict";

/**
 * Simulates hermetic install: hide undici-types so tsc fails with TS2307,
 * run build, then restore. Run with: pnpm run reproduce
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const root = path.resolve(__dirname, "..");
const nodeModules = path.join(root, "node_modules");

function findUndiciTypes() {
  const top = path.join(nodeModules, "undici-types");
  if (fs.existsSync(top)) return top;
  const pnpm = path.join(nodeModules, ".pnpm");
  if (!fs.existsSync(pnpm)) return null;
  const entries = fs.readdirSync(pnpm, { withFileTypes: true }) || [];
  for (const e of entries) {
    if (e.isDirectory() && e.name.startsWith("undici-types@")) {
      const candidate = path.join(pnpm, e.name, "node_modules", "undici-types");
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function run() {
  const undiciTypes = findUndiciTypes();
  const backup = undiciTypes ? undiciTypes + ".bak" : null;
  let restored = false;
  let exitCode = 0;
  try {
    if (undiciTypes && fs.existsSync(undiciTypes)) {
      fs.renameSync(undiciTypes, backup);
      restored = true;
    }
    execSync("pnpm run build", { cwd: root, stdio: "inherit" });
  } catch (err) {
    exitCode = err.status ?? 1;
  } finally {
    if (restored && backup && fs.existsSync(backup)) {
      fs.renameSync(backup, undiciTypes);
    }
  }
  process.exit(exitCode);
}

run();
