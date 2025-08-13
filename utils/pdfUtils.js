// File: utils/imageUtils.js
'use client';

// This utility will handle both PDF and direct image files
export const processImage = async (file) => {
  return new Promise(async (resolve, reject) => {
    try {
      // Check if file is a PDF
      if (file.type === 'application/pdf') {
        // For PDFs, we need to load a PDF.js script dynamically
        // This avoids the worker issues we encountered before
        const pdfJS = await loadPdfJS();

        // Get the PDF data
        const arrayBuffer = await file.arrayBuffer();
        const pdfData = new Uint8Array(arrayBuffer);
        
        // Load the PDF document
        const pdf = await pdfJS.getDocument({ data: pdfData }).promise;
        const numPages = pdf.numPages;
        
        const pagesData = [];
        
        // Process each page
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          const page = await pdf.getPage(pageNum);
          
          // Set a scale for better image quality
          const viewport = page.getViewport({ scale: 1.5 });
          
          // Create a canvas to render the PDF page
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          
          // Render the page to the canvas
          await page.render({
            canvasContext: context,
            viewport: viewport
          }).promise;
          
          // Get the image data from the canvas
          const imageData = canvas.toDataURL('image/jpeg', 0.95); // Better quality
          
          pagesData.push({
            fileName: `${file.name} - Page ${pageNum}`,
            pageNum,
            imageData,
            fileType: 'image/jpeg' // Converting PDF page to JPEG
          });
        }
        
        resolve(pagesData);
      } else {
        // For direct image files, process normally
        const reader = new FileReader();
        
        reader.onload = (event) => {
          resolve([{
            fileName: file.name,
            pageNum: 1,
            imageData: event.target.result,
            fileType: file.type
          }]);
        };
        
        reader.onerror = (error) => {
          reject(new Error('Error reading file: ' + error));
        };
        
        reader.readAsDataURL(file);
      }
    } catch (error) {
      console.error('Error processing image:', error);
      reject(new Error('Failed to process file: ' + error.message));
    }
  });
};

// Function to dynamically load PDF.js
const loadPdfJS = async () => {
  // We'll load the PDF.js script dynamically to avoid worker issues
  if (window.pdfjsLib) return window.pdfjsLib;

  // Load the main PDF.js script
  await loadScript('https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js');
  
  // Configure the worker
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
  
  return window.pdfjsLib;
};

// Helper to load a script
const loadScript = (src) => {
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.appendChild(script);
  });
};
