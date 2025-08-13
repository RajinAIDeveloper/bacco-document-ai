// File: components/FormKhaDetails.js
'use client';

import { useState, useEffect } from 'react';
import { extractFormKhaDetails } from '../utils/formKhaExtractor';

const FormKhaDetails = ({ pageResult }) => {
  const [formKhaPoints, setFormKhaPoints] = useState([]);
  const [isExtracting, setIsExtracting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (pageResult) {
      extractDetails();
    }
  }, [pageResult]);

  const extractDetails = async () => {
    setIsExtracting(true);
    setError(null);
    
    try {
      const details = await extractFormKhaDetails(pageResult);
      setFormKhaPoints(details);
    } catch (err) {
      setError('Failed to extract Form Kha details');
      console.error('Form Kha extraction error:', err);
    } finally {
      setIsExtracting(false);
    }
  };

  if (isExtracting) {
    return (
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex items-center space-x-2">
          <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-600"></div>
          <span className="text-blue-700 text-xs">Extracting Form Kha details...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-4 pt-4 border-t border-gray-200">
        <div className="flex justify-between items-center">
          <span className="text-red-700 text-xs">{error}</span>
          <button
            onClick={extractDetails}
            className="text-red-600 hover:text-red-800 text-xs underline"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-4 pt-4 border-t border-gray-200">
      <h5 className="text-sm font-semibold text-blue-700 mb-3">ফরম-'খ' বিস্তারিত তথ্য</h5>
      <div className="space-y-2">
        {formKhaPoints.map((point) => (
          <div key={point.point} className="text-xs">
            <span className="font-medium text-gray-700">{point.point}. {point.label}:</span>
            <span className="ml-2 text-gray-600 bg-yellow-50 px-2 py-1 rounded">
              {point.value}
            </span>
          </div>
        ))}
      </div>
      <button
        onClick={extractDetails}
        className="text-xs text-blue-600 hover:text-blue-800 underline mt-2"
      >
        Re-extract details
      </button>
    </div>
  );
};

export default FormKhaDetails;