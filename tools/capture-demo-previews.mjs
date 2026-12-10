// Captures one preview per demo for the home page of the demo app
// (apps/demo/src/assets/images/previews/<path>.webp).
//
// Run it against a running demo, then commit the images:
//   npx nx serve demo --port 4300
//   node tools/capture-demo-previews.mjs [--base http://localhost:4300/webcomponents] [--channel chrome] [--only tooltip,modal]
//
// The list of demos is read from the home page itself, so it always matches
// the routes. Each preview frames the components of the "Demo" section and
// shows them whole.

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { chromium } from '@playwright/test';

const workspaceRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const outputFolder = join(
  workspaceRoot,
  'apps/demo/src/assets/images/previews',
);

const WIDTH = 640;
const HEIGHT = 400;
const PADDING = 40;
// Smallest frame, in CSS pixels: a lone button should not fill the preview.
const MIN_WIDTH = 320;

const { values } = parseArgs({
  options: {
    base: { type: 'string', default: 'http://localhost:4300/webcomponents' },
    channel: { type: 'string' },
    only: { type: 'string' },
  },
});
const base = values.base.replace(/\/+$/, '');
const only = values.only?.split(',').map((path) => path.trim());

const browser = await chromium.launch({ channel: values.channel });
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 2,
  reducedMotion: 'reduce',
});
const page = await context.newPage();

await page.goto(`${base}/fr`, { waitUntil: 'networkidle' });
const paths = (
  await page
    .locator('.demos a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href')))
)
  .map((href) => href.split('/').pop())
  .filter((path) => !only || only.includes(path));

mkdirSync(outputFolder, { recursive: true });
let failures = 0;

for (const path of paths) {
  try {
    await page.goto(`${base}/fr/${path}`, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    const clip = await page.evaluate(frameDemo, {
      padding: PADDING,
      minWidth: MIN_WIDTH,
    });
    if (!clip) {
      throw new Error('no demo section found');
    }
    const png = await page.screenshot({ clip });
    const webp = await toWebp(png);
    writeFileSync(join(outputFolder, `${path}.webp`), webp);
    console.log(`ok   ${path}`);
  } catch (error) {
    failures++;
    console.error(`fail ${path}: ${error.message}`);
  }
}

await browser.close();
process.exitCode = failures ? 1 : 0;

/**
 * Runs in the page. Returns the area of the "Demo" section that holds its
 * components, padded and widened to the preview ratio, in page coordinates.
 */
function frameDemo({ padding, minWidth }) {
  const ratio = 16 / 10;
  const sections = [...document.querySelectorAll('app-accordion')];
  const demo =
    sections.find((section) =>
      section.querySelector('.header img[src*="eye"]'),
    ) ?? sections[0];
  const content = demo?.querySelector('.content');
  if (!content) {
    return null;
  }

  // Visible leaf elements inside the section, shadow roots included: wrappers
  // and component hosts can span the whole width, hidden content would widen
  // the frame.
  const area = content.getBoundingClientRect();
  const leaves = [];
  const collect = (root) => {
    for (const el of root.querySelectorAll('*')) {
      if (el.shadowRoot) {
        const before = leaves.length;
        collect(el.shadowRoot);
        if (leaves.length === before && el.children.length === 0) {
          leaves.push(el);
        }
      } else if (el.children.length === 0) {
        leaves.push(el);
      }
    }
  };
  collect(content);
  const boxes = leaves
    .filter((el) =>
      el.checkVisibility({ opacityProperty: true, visibilityProperty: true }),
    )
    .map((el) => el.getBoundingClientRect())
    .filter(
      (box) =>
        box.width > 0 &&
        box.height > 0 &&
        box.right > area.left &&
        box.left < area.right &&
        box.bottom > area.top &&
        box.top < area.bottom,
    );
  if (boxes.length === 0) {
    boxes.push(area);
  }

  const left = Math.min(...boxes.map((box) => box.left)) - padding;
  const top = Math.min(...boxes.map((box) => box.top)) - padding;
  const right = Math.max(...boxes.map((box) => box.right)) + padding;
  const bottom = Math.max(...boxes.map((box) => box.bottom)) + padding;

  // Widen or heighten around the centre to reach the preview ratio.
  const width = Math.max(right - left, (bottom - top) * ratio, minWidth);
  const height = Math.max(width / ratio, bottom - top);

  // Centre the frame on the components, moved (not cut) to stay inside the
  // section so the page around it never shows; cut only when it is larger.
  const place = (centre, size, min, max) => {
    if (size >= max - min) {
      return [min, max];
    }
    const start = Math.min(Math.max(centre - size / 2, min), max - size);
    return [start, start + size];
  };
  const [x1, x2] = place((left + right) / 2, width, area.left, area.right);
  const [y1, y2] = place((top + bottom) / 2, height, area.top, area.bottom);

  return {
    x: x1 + window.scrollX,
    y: y1 + window.scrollY,
    width: x2 - x1,
    height: y2 - y1,
  };
}

/**
 * Fits the whole capture into WIDTH x HEIGHT (contain, centred) on the
 * background colour of the demo section, then encodes it.
 */
async function toWebp(png) {
  const canvasPage = await context.newPage();
  try {
    const dataUrl = await canvasPage.evaluate(
      async ({ source, width, height }) => {
        const image = new Image();
        image.src = source;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const context = canvas.getContext('2d');

        // The top left pixel of the capture is the section background.
        context.drawImage(image, 0, 0);
        const [red, green, blue] = context.getImageData(1, 1, 1, 1).data;
        context.fillStyle = `rgb(${red}, ${green}, ${blue})`;
        context.fillRect(0, 0, width, height);

        const scale = Math.min(
          width / image.naturalWidth,
          height / image.naturalHeight,
          1,
        );
        const drawnWidth = image.naturalWidth * scale;
        const drawnHeight = image.naturalHeight * scale;
        context.imageSmoothingQuality = 'high';
        context.drawImage(
          image,
          (width - drawnWidth) / 2,
          (height - drawnHeight) / 2,
          drawnWidth,
          drawnHeight,
        );
        return canvas.toDataURL('image/webp', 0.82);
      },
      {
        source: `data:image/png;base64,${png.toString('base64')}`,
        width: WIDTH,
        height: HEIGHT,
      },
    );
    return Buffer.from(dataUrl.split(',')[1], 'base64');
  } finally {
    await canvasPage.close();
  }
}
