import path from "node:path";

import type { Page } from "@playwright/test";

export async function decodeLeaderQr(page: Page): Promise<string> {
  await page.getByTestId("leader-qr").waitFor({ state: "visible" });
  await page.addScriptTag({
    path: path.resolve("node_modules/@zxing/browser/umd/zxing-browser.min.js"),
  });
  return page.evaluate(async () => {
    const reader = new window.ZXingBrowser.BrowserQRCodeReader();
    const image = document.querySelector<HTMLImageElement>(
      '[data-testid="leader-qr"]',
    );
    if (!image) throw new Error("QR image not found");
    await image.decode();
    // ZXing misreads some valid codes at a given size, so try several.
    for (const size of [1024, 900, 768, 640, 512, 1280, 420]) {
      const canvas = document.createElement("canvas");
      canvas.width = size;
      canvas.height = size;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Canvas context unavailable");
      context.drawImage(image, 0, 0, size, size);
      try {
        return reader.decodeFromCanvas(canvas).getText();
      } catch {
        // Try the next size.
      }
    }
    throw new Error("The QR code could not be decoded");
  });
}

declare global {
  interface Window {
    ZXingBrowser: {
      BrowserQRCodeReader: new () => {
        decodeFromCanvas(canvas: HTMLCanvasElement): { getText(): string };
      };
    };
  }
}
