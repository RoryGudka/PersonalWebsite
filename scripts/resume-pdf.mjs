// Prints the /resume page to public/Rory-Gudka-Resume.pdf, the file the résumé's
// "Download PDF" button serves. Run `npm run resume:pdf` with `npm run dev` running.
//
// The layout comes from the print rules in app/globals.css (Letter paper, margins, type
// sizes), so this only drives a headless Chrome or Edge and checks the result is one page.
//
// Options, as environment variables:
//   RESUME_URL  the page to print (default http://localhost:3000/resume)
//   BROWSER     path to Chrome or Edge, if it isn't in the usual place

import { execFileSync } from "node:child_process";
import { copyFileSync, existsSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const output = join(root, "public", "Rory-Gudka-Resume.pdf");
const url = process.env.RESUME_URL ?? "http://localhost:3000/resume";

const candidates = [
  process.env.BROWSER,
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/microsoft-edge",
];
const browser = candidates.find((path) => path && existsSync(path));
if (!browser) {
  console.error("Couldn't find Chrome or Edge. Set BROWSER to its path.");
  process.exit(1);
}

try {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
} catch (e) {
  console.error(`Couldn't load ${url} (${e.message}). Start the site with \`npm run dev\` first.`);
  process.exit(1);
}

// Print to a temporary file first, so a failed or overlong export never replaces the good one.
const dir = mkdtempSync(join(tmpdir(), "resume-pdf-"));
const draft = join(dir, "resume.pdf");
try {
  execFileSync(
    browser,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-pdf-header-footer",
      `--user-data-dir=${join(dir, "profile")}`,
      `--print-to-pdf=${draft}`,
      url,
    ],
    { stdio: "ignore", timeout: 60_000 },
  );
  // On Windows the browser's launcher can return before the PDF is written, so wait for the
  // file to appear and stop growing.
  let size = -1;
  for (let waited = 0; ; waited += 250) {
    const now = existsSync(draft) ? statSync(draft).size : -1;
    if (now > 0 && now === size) break;
    if (waited > 30_000) throw new Error("the browser didn't write a PDF");
    size = now;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  // Each page is a "/Type /Page" object; "/Type /Pages" is the list that holds them.
  const pages = readFileSync(draft, "latin1").match(/\/Type\s*\/Page(?!s)/g)?.length ?? 0;
  if (pages !== 1) {
    console.error(
      `The résumé printed to ${pages} pages, so public/Rory-Gudka-Resume.pdf was left as it was.\n` +
        "Trim the content or tighten the print rules in app/globals.css, then run this again.",
    );
    // exitCode rather than exit(), so the finally block still cleans up the temporary folder.
    process.exitCode = 1;
  } else {
    copyFileSync(draft, output);
    console.log(`Saved a one-page résumé from ${url} to public/Rory-Gudka-Resume.pdf.`);
  }
} finally {
  rmSync(dir, { recursive: true, force: true });
}
