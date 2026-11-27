#!/usr/bin/env node
import puppeteer from "puppeteer";
import runPwaAudit from "../src/backend/pwa-audit.mjs";

const baseUrl = new URL("/", process.env.WEB_URL ?? "http://127.0.0.1:9300/");
const browser = await puppeteer.launch({ headless: true });
let checks;

try {
  checks = await runPwaAudit(browser, baseUrl);
} finally {
  await browser.close();
}

for (const check of checks) {
  process.stdout.write(
    `${check.passed ? "PASS" : "FAIL"} ${check.name}${check.detail ? `: ${check.detail}` : ""}\n`,
  );
}
if (checks.some((check) => !check.passed)) process.exitCode = 1;
