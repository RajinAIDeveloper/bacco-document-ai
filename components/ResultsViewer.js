// File: components/PageViewer.js
'use client';

import { useState, useEffect } from 'react';
import { classifyDocuments } from '../utils/documentClassifier';
import FormKhaDetails from './FormKhaDetails';

const PageViewer = ({ extractedData }) => {
  const [expandedPages, setExpandedPages] = useState(new Set());
  const [classifications, setClassifications] = useState([]);
  const [isClassifying, setIsClassifying] = useState(false);
  const [error, setError] = useState(null);

  // Classification effect
  useEffect(() => {
    if (extractedData && extractedData.fileResults) {
      analyzeDocuments();
    }
    // eslint-disable-next-line
  }, [extractedData]);

  const analyzeDocuments = async () => {
    setIsClassifying(true);
    setError(null);
    try {
      const results = await classifyDocuments(extractedData);
      setClassifications(results);
    } catch (err) {
      setError('Failed to classify documents');
      console.error('Classification error:', err);
    } finally {
      setIsClassifying(false);
    }
  };

  const getConfidenceColor = (confidence) => {
    switch (confidence) {
      case 'high': return 'text-green-600 bg-green-100';
      case 'medium': return 'text-yellow-600 bg-yellow-100';
      case 'low': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  // Check if a page is classified as Form Kha
  const isFormKhaPage = (pageIndex) => {
    const classification = classifications.find(c => c.pageNumber === pageIndex + 1);
    return classification?.documentType?.toLowerCase().includes('form kha') || 
           classification?.documentType?.toLowerCase().includes('cash incentive');
  };

  if (!extractedData || !extractedData.fileResults || extractedData.fileResults.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No page data available
      </div>
    );
  }

  const toggleExpanded = (pageIndex) => {
    const newExpanded = new Set(expandedPages);
    if (newExpanded.has(pageIndex)) {
      newExpanded.delete(pageIndex);
    } else {
      newExpanded.add(pageIndex);
    }
    setExpandedPages(newExpanded);
  };

  const copyToClipboard = async (jsonData, pageIndex) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(jsonData, null, 2));
      const button = document.getElementById(`copy-btn-${pageIndex}`);
      const originalText = button.textContent;
      button.textContent = 'Copied!';
      setTimeout(() => {
        button.textContent = originalText;
      }, 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">Page View</h2>
        <span className="text-sm text-gray-600">
          {extractedData.fileResults.length} page{extractedData.fileResults.length > 1 ? 's' : ''}
        </span>
      </div>

      {/* Classification summary or error */}
      <div>
        {isClassifying ? (
          <div className="bg-blue-50 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
              <span className="text-blue-700 text-sm">Classifying documents...</span>
            </div>
          </div>
        ) : error ? (
          <div className="bg-red-50 rounded-lg p-4 mb-4 flex justify-between items-center">
            <span className="text-red-700 text-sm">{error}</span>
            <button
              onClick={analyzeDocuments}
              className="text-red-600 hover:text-red-800 text-sm underline"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="flex gap-4 flex-wrap mb-4">
            {classifications.map((c) => (
              <div key={c.pageNumber} className="flex items-center gap-2 text-xs">
                <span className="text-gray-700 font-medium">Page {c.pageNumber}:</span>
                <span className="text-gray-500">{c.documentType}</span>
                <span className={`px-2 py-1 rounded-full font-medium ${getConfidenceColor(c.confidence)}`}>
                  {c.confidence}
                </span>
              </div>
            ))}
            <button
              onClick={analyzeDocuments}
              className="text-sm text-blue-600 hover:text-blue-800 underline ml-2"
            >
              Re-classify
            </button>
          </div>
        )}
      </div>

      {/* Page cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {extractedData.fileResults.map((pageResult, index) => {
          const isExpanded = expandedPages.has(index);
          const jsonData = {
            fileName: pageResult.fileName,
            formFields: pageResult.formFields || [],
            ...(pageResult.rawText && { rawText: pageResult.rawText })
          };

          // Find classification for this page
          const classification = classifications.find(
            (c) => c.pageNumber === index + 1 // assuming pageNumber starts at 1
          );

          return (
            <div key={index} className="bg-white rounded-lg shadow-md overflow-hidden">
              {/* Page Header */}
              <div className="px-4 py-3 bg-gray-50 border-b flex justify-between items-center">
                <h3 className="text-sm font-medium text-gray-700 truncate">
                  {pageResult.fileName || `Page ${index + 1}`}
                </h3>
                {/* Show classification badge for this page */}
                {classification && (
                  <span className={`px-2 py-1 ml-2 rounded-full text-xs font-medium ${getConfidenceColor(classification.confidence)}`}>
                    {classification.documentType} ({classification.confidence})
                  </span>
                )}
              </div>

              {/* Page Content */}
              <div className="p-4 space-y-4">
                {/* Image Preview - if available */}
                {pageResult.imageData && (
                  <div className="aspect-[3/4] bg-gray-100 rounded border overflow-hidden">
                    <img
                      src={pageResult.imageData}
                      alt={`Page ${index + 1}`}
                      className="w-full h-full object-contain"
                      loading="lazy"
                    />
                  </div>
                )}

                {/* JSON Data Section */}
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <h4 className="text-sm font-medium text-gray-700">Extracted Data</h4>
                    <div className="flex gap-2">
                      <button
                        id={`copy-btn-${index}`}
                        onClick={() => copyToClipboard(jsonData, index)}
                        className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                      >
                        Copy JSON
                      </button>
                      <button
                        onClick={() => toggleExpanded(index)}
                        className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
                      >
                        {isExpanded ? 'Collapse' : 'Expand'}
                      </button>
                    </div>
                  </div>

                  {/* JSON Display */}
                  <div className={`bg-gray-900 rounded text-xs overflow-auto transition-all duration-200 ${
                    isExpanded ? 'max-h-96' : 'max-h-32'
                  }`}>
                    <pre className="p-3 text-gray-200 whitespace-pre-wrap break-words">
                      {JSON.stringify(jsonData, null, 2)}
                    </pre>
                  </div>

                  {/* Form Kha Details - only show for Form Kha pages */}
                  {isFormKhaPage(index) && (
                    <FormKhaDetails pageResult={pageResult} />
                  )}

                  {/* Quick Stats */}
                  <div className="text-xs text-gray-500 pt-2 border-t">
                    {pageResult.formFields?.length || 0} field{(pageResult.formFields?.length || 0) !== 1 ? 's' : ''} extracted
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default PageViewer;