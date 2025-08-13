// File: components/ClassificationDisplay.js
'use client';

import { useState, useEffect } from 'react';
import { classifyDocuments } from '../utils/documentClassifier';

const ClassificationDisplay = ({ extractedData, onClassificationsUpdate }) => {
  const [classifications, setClassifications] = useState([]);
  const [isClassifying, setIsClassifying] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (extractedData && extractedData.fileResults) {
      analyzeDocuments();
    }
  }, [extractedData]);

  const analyzeDocuments = async () => {
    setIsClassifying(true);
    setError(null);
    
    try {
      const results = await classifyDocuments(extractedData);
      setClassifications(results);
      // Pass classifications back to parent component
      if (onClassificationsUpdate) {
        onClassificationsUpdate(results);
      }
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

  if (isClassifying) {
    return (
      <div className="bg-blue-50 rounded-lg p-4">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
          <span className="text-blue-700 text-sm">Classifying documents...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 rounded-lg p-4">
        <div className="flex justify-between items-center">
          <span className="text-red-700 text-sm">{error}</span>
          <button
            onClick={analyzeDocuments}
            className="text-red-600 hover:text-red-800 text-sm underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium text-gray-800">Document Classification</h3>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {classifications.map((classification) => (
          <div
            key={classification.pageNumber}
            className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border"
          >
            <div className="flex items-center space-x-3">
              <span className="font-medium text-gray-700">
                Page {classification.pageNumber}:
              </span>
              <span className="text-sm text-gray-600">
                {classification.documentType}
              </span>
            </div>
            
            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(classification.confidence)}`}>
              {classification.confidence}
            </span>
          </div>
        ))}
      </div>

      <button
        onClick={analyzeDocuments}
        className="text-sm text-blue-600 hover:text-blue-800 underline"
      >
        Re-classify documents
      </button>
    </div>
  );
};

export default ClassificationDisplay;