// lib/pdf.js
import * as pdfjsLib from 'pdfjs-dist';
import { v4 as uuidv4 } from 'uuid';

// Configure PDF.js worker (must be in browser)
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = '//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
}

/**
 * Converts a PDF buffer (ArrayBuffer or Uint8Array) to page images and thumbnails.
 * @param {ArrayBuffer|Uint8Array} pdfBuffer
 * @returns {Promise<Array>} Array of page objects (base64 and thumbnail for each page)
 */
export async function splitPdfToImages(pdfBuffer) {
  // Ensure code is running in browser
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('splitPdfToImages must be run in a browser environment.');
  }

  // Validate input buffer type
  if (
    !(pdfBuffer instanceof ArrayBuffer) &&
    !(pdfBuffer instanceof Uint8Array)
  ) {
    throw new TypeError('Input pdfBuffer must be an ArrayBuffer or Uint8Array.');
  }

  try {
    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
    console.log(`Loaded PDF: ${pdf.numPages} pages`);
    const pages = [];

    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      try {
        console.log(`Processing page ${pageNum}`);
        const page = await pdf.getPage(pageNum);
        const scale = 2.0;
        const viewport = page.getViewport({ scale });

        // Render page to canvas
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = viewport.width;
        canvas.height = viewport.height;

        await page.render({
          canvasContext: context,
          viewport
        }).promise;

        // Convert to base64 PNG (page image)
        const base64 = canvas.toDataURL('image/png').split(',')[1];

        // Create thumbnail
        const thumbWidth = 200;
        const thumbHeight = Math.round((viewport.height / viewport.width) * thumbWidth);
        const thumbnailCanvas = document.createElement('canvas');
        const thumbnailContext = thumbnailCanvas.getContext('2d');
        thumbnailCanvas.width = thumbWidth;
        thumbnailCanvas.height = thumbHeight;

        thumbnailContext.drawImage(canvas, 0, 0, thumbWidth, thumbHeight);
        const thumbnail = thumbnailCanvas.toDataURL('image/png').split(',')[1];

        pages.push({
          id: uuidv4(),
          pageNo: pageNum,
          base64,
          thumbnail,
          docType: null,
          confidence: 0,
          fields: {},
          status: 'processing'
        });
      } catch (pageError) {
        console.error(`Failed to process page ${pageNum}:`, pageError);
        // Optionally, you can skip/continue or throw here
        throw pageError;
      }
    }

    return pages;
  } catch (error) {
    console.error('Error splitting PDF:', error);
    throw new Error('Failed to process PDF: ' + error.message);
  }
}
