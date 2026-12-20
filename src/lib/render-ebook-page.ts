import 'server-only';

import path from 'node:path';
import { createCanvas } from '@napi-rs/canvas';

const pdfAssets = path.join(process.cwd(), 'node_modules', 'pdfjs-dist');
const asset = (directory: string) => path.join(pdfAssets, directory) + path.sep;

export async function renderEbookPage(source: Uint8Array, number: number, account: string) {
  const { AnnotationMode, getDocument } = await import('pdfjs-dist/legacy/build/pdf.mjs');
  const loading = getDocument({
    data: source,
    cMapUrl: asset('cmaps'),
    iccUrl: asset('iccs'),
    standardFontDataUrl: asset('standard_fonts'),
    wasmUrl: asset('wasm'),
    maxImageSize: 36_000_000,
  });

  try {
    const document = await loading.promise;
    if (number > document.numPages) return null;
    const page = await document.getPage(number);
    const size = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({
      scale: Math.min(2.5, 1500 / size.width, 2000 / size.height),
    });
    const width = Math.ceil(viewport.width);
    const height = Math.ceil(viewport.height);
    const canvas = createCanvas(width, height + 38);
    const context = canvas.getContext('2d');
    await page.render({
      canvas: null,
      canvasContext: context as unknown as CanvasRenderingContext2D,
      viewport,
      annotationMode: AnnotationMode.DISABLE,
    }).promise;

    const label = `Licensed to ${account}`;
    context.save();
    context.translate(width / 2, height / 2);
    context.rotate(-Math.PI / 6);
    context.textAlign = 'center';
    context.font = 'bold 24px sans-serif';
    context.fillStyle = 'rgba(25, 61, 50, 0.20)';
    for (const offset of [-height / 4, 0, height / 4]) {
      context.fillText(label, 0, offset, width * 0.8);
    }
    context.restore();

    context.fillStyle = '#f5f5ef';
    context.fillRect(0, height, width, 38);
    context.fillStyle = '#193d32';
    context.textAlign = 'center';
    context.font = '16px sans-serif';
    context.fillText(`${label} · ${number} / ${document.numPages}`, width / 2, height + 24, Math.max(1, width - 20));
    return { bytes: await canvas.encode('png'), pages: document.numPages };
  } finally {
    await loading.destroy();
  }
}
