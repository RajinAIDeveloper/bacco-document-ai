// File: components/PDFUploader.js
'use client';

import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import toast from 'react-hot-toast';
import { processImage } from '../utils/imageUtils';
import { analyzeWithGemini } from '../utils/geminiApi';

const PDFUploader = ({ setExtractedData, isProcessing, setIsProcessing }) => {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);

  const onDrop = useCallback(acceptedFiles => {
    const selectedFile = acceptedFiles[0];
    
    // Accept PDF and image files
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/tiff'];
    if (!validTypes.includes(selectedFile?.type)) {
      toast.error('Please upload a PDF or image file (JPEG, PNG, TIFF)');
      return;
    }
    
    setFile(selectedFile);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/tiff': ['.tif', '.tiff']
    },
    maxFiles: 1,
    disabled: isProcessing
  });

  const processFile = async () => {
    if (!file) {
      toast.error('Please upload a file first');
      return;
    }

    try {
      setIsProcessing(true);
      setProgress(10);
      toast.loading('Processing file...', { id: 'processing' });

      // Process the file to get image data
      setProgress(30);
      const imageData = await processImage(file);
      
      // Analyze image with Gemini via OpenRouter
      setProgress(60);
      const extractedData = await analyzeWithGemini(imageData);
      
      setProgress(100);
      setExtractedData(extractedData);
      toast.success('File processed successfully!', { id: 'processing' });

    } catch (error) {
      console.error('Error processing file:', error);
      toast.error(`Error: ${error.message || 'Failed to process file'}`, { id: 'processing' });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="space-y-6">
      <div 
        {...getRootProps()} 
        className={`border-2 border-dashed rounded-lg p-10 text-center cursor-pointer transition-colors
          ${isDragActive ? 'border-blue-500 bg-blue-50' : 'border-gray-300 hover:border-blue-400'} 
          ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <input {...getInputProps()} />
        
        <div className="flex flex-col items-center">
          <svg 
            className="h-12 w-12 text-gray-400 mb-3" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24" 
            xmlns="http://www.w3.org/2000/svg"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={2} 
              d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" 
            />
          </svg>
          
          {file ? (
            <p className="text-sm text-gray-600">
              Selected: <span className="font-semibold">{file.name}</span> ({(file.size / 1024 / 1024).toFixed(2)} MB)
            </p>
          ) : (
            <p className="text-gray-600">
              {isDragActive
                ? "Drop the file here"
                : "Drag & drop a PDF or image file here, or click to select"}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-2">
            Supported formats: PDF, JPEG, PNG, TIFF
          </p>
        </div>
      </div>

      {file && (
        <div className="space-y-4">
          {isProcessing && (
            <div className="w-full bg-gray-200 rounded-full h-2.5">
              <div 
                className="bg-blue-600 h-2.5 rounded-full transition-all duration-300" 
                style={{ width: `${progress}%` }} 
              />
            </div>
          )}
          
          <button
            onClick={processFile}
            disabled={isProcessing}
            className={`w-full py-3 px-4 rounded-lg font-medium text-white transition
              ${isProcessing 
                ? 'bg-gray-400 cursor-not-allowed' 
                : 'bg-blue-600 hover:bg-blue-700'}`}
          >
            {isProcessing ? 'Processing...' : 'Extract Data'}
          </button>
        </div>
      )}
    </div>
  );
};

export default PDFUploader;