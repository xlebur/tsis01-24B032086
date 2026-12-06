// Prints the HTML built by tools/build_submission.py to PDF with Playwright's Chromium.
// Usage: node tools/print_pdf.mjs <build dir> <output dir>
import { chromium } from 'playwright';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const [buildDir, outDir] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage();
for (const name of ['01_Report', '03_AI_Evidence']) {
  await page.goto(pathToFileURL(path.join(buildDir, `${name}.html`)).href, { waitUntil: 'load' });
  await page.pdf({
    path: path.join(outDir, `${name}.pdf`),
    format: 'A4',
    margin: { top: '16mm', bottom: '16mm', left: '14mm', right: '14mm' },
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;">Omar Urazakov · TSIS #01 · <span class="pageNumber"></span>/<span class="totalPages"></span></div>',
  });
  console.log('wrote', `${name}.pdf`);
}
await browser.close();
