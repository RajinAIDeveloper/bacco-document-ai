// lib/pdf.js
import * as pdfjsLib from 'pdfjs-dist';
import { v4 as uuidv4 } from 'uuid';

// Configure PDF.js worker
if (typeof window !== 'undefined') {
  pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js`;
}

export async function splitPdfToImages(pdfBuffer) {
  try {
    const pdf = await pdfjsLib.getDocument({ data: pdfBuffer }).promise;
    const pages = [];
    
    for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
      const page = await pdf.getPage(pageNum);
      const viewport = page.getViewport({ scale: 2.0 }); // Higher scale for better quality
      
      // Create canvas
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      
      // Render page to canvas
      await page.render({
        canvasContext: context,
        viewport: viewport
      }).promise;
      
      // Convert to base64
      const base64 = canvas.toDataURL('image/png').split(',')[1];
      
      // Create thumbnail (smaller version)
      const thumbnailCanvas = document.createElement('canvas');
      const thumbnailContext = thumbnailCanvas.getContext('2d');
      const thumbSize = 200;
      const aspectRatio = viewport.width / viewport.height;
      
      thumbnailCanvas.width = thumbSize;
      thumbnailCanvas.height = thumbSize / aspectRatio;
      
      thumbnailContext.drawImage(canvas, 0, 0, thumbnailCanvas.width, thumbnailCanvas.height);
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
    }
    
    return pages;
  } catch (error) {
    console.error('Error splitting PDF:', error);
    throw new Error('Failed to process PDF');
  }
}