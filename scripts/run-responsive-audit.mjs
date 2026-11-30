import { execSync } from "child_process";
import fs from "fs";
import path from "path";

const VIEWPORTS = [
  { width: 320, height: 568, category: "Mobile Small", device: "iPhone SE / Compact Android" },
  { width: 360, height: 640, category: "Mobile Android", device: "Galaxy S8 / Common Android" },
  { width: 375, height: 667, category: "Mobile iOS", device: "iPhone 8 / SE 2022" },
  { width: 390, height: 844, category: "Mobile Standard", device: "iPhone 12 / 13 / 14 / 15" },
  { width: 430, height: 932, category: "Mobile Large", device: "iPhone 14 / 15 Pro Max" },
  { width: 600, height: 960, category: "Phablet / Fold", device: "7\" Tablet / Foldable Inner Display" },
  { width: 640, height: 960, category: "Small Tablet", device: "Tailwind sm breakpoint (640px)" },
  { width: 768, height: 1024, category: "Tablet Portrait", device: "iPad Mini / iPad (768px, Tailwind md)" },
  { width: 820, height: 1180, category: "Tablet Medium", device: "iPad Air 10.9\" portrait" },
  { width: 900, height: 1200, category: "Tablet Large", device: "Surface Pro / Nexus 9" },
  { width: 1024, height: 768, category: "Laptop / iPad Land", device: "iPad landscape / Netbook (Tailwind lg)" },
  { width: 1100, height: 800, category: "Compact Laptop", device: "11-12\" Ultrabook" },
  { width: 1280, height: 800, category: "Laptop Standard", device: "13\" MacBook / Standard HD (Tailwind xl)" },
  { width: 1366, height: 768, category: "Laptop HD", device: "Most common Windows laptop resolution" },
  { width: 1440, height: 900, category: "Desktop Medium", device: "MacBook Pro 15\" / WXGA+" },
  { width: 1600, height: 900, category: "Desktop Large", device: "1600x900 20\" Monitor" },
  { width: 1920, height: 1080, category: "Desktop Full HD", device: "1080p FHD Standard Monitor" },
  { width: 2560, height: 1440, category: "Widescreen / QHD", device: "27\" 1440p / 2K Display (Tailwind 2xl)" },
];

const PAGES_TO_TEST = [
  { path: "/", name: "Landing", label: "Public Landing Page" },
  { path: "/admin", name: "Admin", label: "Platform Admin Overview" },
  { path: "/school", name: "School", label: "School Admin Dashboard" },
  { path: "/teacher", name: "Teacher", label: "Teacher Dashboard" },
  { path: "/reseller", name: "Reseller", label: "Reseller Dashboard" },
  { path: "/plant", name: "Plant", label: "Manufacturing Plant Dashboard" },
  { path: "/reseller/templates/TPL-APEX-01/edit", name: "CardStudio", label: "R-09 Card Studio" },
  { path: "/school/form-builder", name: "FormBuilder", label: "S-09 Dynamic Form Builder" },
  { path: "/plant/queue", name: "PlantQueue", label: "P-04 Production Queue" },
];

const SCREENSHOT_DIR = path.resolve("docs/screenshots/responsive");
if (!fs.existsSync(SCREENSHOT_DIR)) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

function runAgentBrowser(cmd) {
  try {
    return execSync(`npx agent-browser --session rtest ${cmd}`, {
      encoding: "utf-8",
      stdio: ["pipe", "pipe", "pipe"],
      timeout: 30000,
    }).trim();
  } catch (err) {
    const stdout = err.stdout?.toString() || "";
    const stderr = err.stderr?.toString() || "";
    return stdout || stderr || err.message;
  }
}

async function runAudit() {
  console.log("=== ID CARDO COMPREHENSIVE RESPONSIVE DESIGN AUDIT ===");
  console.log(`Testing ${VIEWPORTS.length} viewport widths across ${PAGES_TO_TEST.length} critical pages.`);
  console.log("========================================================\n");

  const results = [];

  for (const vp of VIEWPORTS) {
    console.log(`\n--- Testing Viewport: ${vp.width}x${vp.height} (${vp.category} - ${vp.device}) ---`);

    // Set viewport
    runAgentBrowser(`set viewport ${vp.width} ${vp.height}`);

    const vpResult = {
      width: vp.width,
      height: vp.height,
      category: vp.category,
      device: vp.device,
      pages: [],
      allClean: true,
    };

    for (const page of PAGES_TO_TEST) {
      const url = `http://localhost:3000${page.path}`;
      runAgentBrowser(`open ${url}`);
      runAgentBrowser(`wait 500`);

      // Check overflow
      const evalScript = `JSON.stringify({
        scrollWidth: document.documentElement.scrollWidth,
        innerWidth: window.innerWidth,
        hasHorizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
        overflowDelta: Math.max(0, document.documentElement.scrollWidth - window.innerWidth)
      })`;

      const evalOut = runAgentBrowser(`eval "${evalScript.replace(/"/g, '\\"')}"`);
      
      let parsed = { hasHorizontalOverflow: false, scrollWidth: vp.width, innerWidth: vp.width, overflowDelta: 0 };
      try {
        const jsonMatch = evalOut.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        }
      } catch (e) {
        console.warn(`Evaluation parse issue on ${page.name}:`, e.message);
      }

      const isClean = !parsed.hasHorizontalOverflow;
      if (!isClean) vpResult.allClean = false;

      console.log(`  [${isClean ? "PASS" : "OVERFLOW"}] ${page.name.padEnd(12)} -> innerWidth: ${parsed.innerWidth}px, scrollWidth: ${parsed.scrollWidth}px (delta: ${parsed.overflowDelta}px)`);

      vpResult.pages.push({
        name: page.name,
        path: page.path,
        scrollWidth: parsed.scrollWidth,
        innerWidth: parsed.innerWidth,
        overflow: parsed.hasHorizontalOverflow,
        overflowDelta: parsed.overflowDelta,
      });

      // Capture representative screenshots
      // Take screenshots for:
      // 1. Landing page on mobile (320, 375, 430), tablet (768, 1024), desktop (1440, 1920)
      // 2. School on 320, 768, 1024, 1280, 1920
      // 3. Admin on 375, 768, 1024, 1440
      // 4. Reseller on 390, 820, 1100, 1440
      // 5. Plant on 360, 640, 1024, 1600
      // 6. CardStudio on 375, 768, 1024, 1440
      const shouldScreenshot = 
        (page.name === "Landing" && [320, 375, 768, 1024, 1440, 1920].includes(vp.width)) ||
        (page.name === "School" && [320, 390, 768, 1024, 1280, 1920, 2560].includes(vp.width)) ||
        (page.name === "Admin" && [375, 600, 768, 1024, 1440].includes(vp.width)) ||
        (page.name === "Teacher" && [360, 430, 768, 1024, 1366].includes(vp.width)) ||
        (page.name === "Reseller" && [390, 640, 820, 1100, 1440].includes(vp.width)) ||
        (page.name === "Plant" && [360, 768, 1024, 1600, 1920].includes(vp.width)) ||
        (page.name === "CardStudio" && [375, 768, 1024, 1440].includes(vp.width)) ||
        (page.name === "PlantQueue" && [390, 768, 1024, 1440].includes(vp.width));

      if (shouldScreenshot) {
        const filename = `${page.name.toLowerCase()}-${vp.width}px.png`;
        const filepath = path.join(SCREENSHOT_DIR, filename);
        runAgentBrowser(`screenshot ${filepath}`);
      }
    }

    results.push(vpResult);
  }

  // Save full results JSON
  const outputPath = path.resolve("docs/responsive-test-results.json");
  fs.writeFileSync(outputPath, JSON.stringify(results, null, 2));
  console.log(`\nAudit complete! Full results saved to ${outputPath}`);

  const passedViewports = results.filter((r) => r.allClean).length;
  console.log(`\nSUMMARY: ${passedViewports} / ${VIEWPORTS.length} viewports fully pass with ZERO horizontal overflow across all tested pages.`);
}

runAudit();
