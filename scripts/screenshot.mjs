import { chromium } from 'playwright';
import { startServer } from './serve.mjs';

// One screenshot per README, each in that README's language.
const shots = [
  {
    output: 'docs/images/screenshot.png',
    locale: 'en-US',
    original: [
      'Text Diff compares two texts in your browser.',
      'Paste them side by side to see each changed line.',
      'It handles mixed text such as GitHub 與 Git.',
      'Everything runs on your device.',
    ],
    modified: [
      'Text Diff compares any two texts in your browser.',
      'Paste them side by side to see each changed line and word.',
      'It handles mixed text such as GitHub 與 Git.',
      'Everything runs on your device, with no upload.',
      'It also counts words, characters, and Chinese characters.',
    ],
  },
  {
    output: 'docs/images/screenshot-zh-TW.png',
    locale: 'zh-TW',
    original: [
      'Text Diff 是一個在瀏覽器中執行的文字比對工具。',
      '貼上兩段文字，即可看到逐行差異。',
      '支援中英混排，例如 GitHub 與 Git。',
      '所有處理都在本機完成。',
    ],
    modified: [
      'Text Diff 是一個完全在瀏覽器中執行的文字比對工具。',
      '貼上兩段文字，就能即時看到逐行與逐字差異。',
      '支援中英混排，例如 GitHub 與 Git。',
      '所有處理都在本機完成，不會上傳。',
      '同時統計字數、字元數、中文字與英文單字。',
    ],
  },
];

const server = await startServer(0);
const browser = await chromium.launch();
try {
  for (const { output, locale, original, modified } of shots) {
    const page = await browser.newPage({
      viewport: { width: 1080, height: 860 },
      deviceScaleFactor: 2,
      locale,
      colorScheme: 'light',
    });
    await page.goto(`http://127.0.0.1:${server.address().port}/`);
    await page.fill('#left-input', original.join('\n'));
    await page.fill('#right-input', modified.join('\n'));
    await page.waitForSelector('.diff-table');
    await page.evaluate(() => document.activeElement?.blur());
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({ path: output, fullPage: true });
    await page.close();
    console.log(`Saved ${output}`);
  }
} finally {
  await browser.close();
  server.close();
}
