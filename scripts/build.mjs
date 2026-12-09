import { cpSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const srcDir = resolve(root, "src");
const distDir = resolve(root, "dist");

rmSync(distDir, { recursive: true, force: true });
mkdirSync(distDir, { recursive: true });

cpSync(resolve(srcDir, "compat.mjs"), resolve(distDir, "index.mjs"));
cpSync(resolve(srcDir, "compat.cjs"), resolve(distDir, "cjs.js"));
cpSync(resolve(srcDir, "compat.global.js"), resolve(distDir, "iife.global.js"));
cpSync(resolve(srcDir, "index.d.mts"), resolve(distDir, "index.d.mts"));
cpSync(resolve(srcDir, "alias.mjs"), resolve(distDir, "alias.mjs"));
cpSync(resolve(srcDir, "alias.d.mts"), resolve(distDir, "alias.d.mts"));

console.log("[farfarfun-ui/utils] built dist/ artifacts");
