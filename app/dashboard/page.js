// File: pages/index.js or app/page.js
'use client';

import { useState } from 'react';
import { Toaster } from 'sonner';
import { Shield, FileText, BarChart3, Grid3X3, Download, Sparkles } from 'lucide-react';
import PDFUploader from '../../components/PDFUploader';
import ResultsViewer from '../../components/ResultsViewer';
import PageViewer from '../../components/ResultsViewer';

export default function FormExtractorPage() {
  const [extractedData, setExtractedData] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [viewMode, setViewMode] = useState('pages');

  const clearData = () => {
    setExtractedData(null);
    setViewMode('pages');
  };

  const viewModes = [
    { key: 'pages', label: 'Pages', icon: <Grid3X3 className="w-4 h-4" /> },
    { key: 'table', label: 'Table', icon: <BarChart3 className="w-4 h-4" /> },
    { key: 'json', label: 'JSON', icon: <FileText className="w-4 h-4" /> },
    { key: 'csv', label: 'CSV', icon: <Download className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-green-50">
      <Toaster richColors />
      
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                <Shield className="w-7 h-7 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Cash Incentive Verifier</h1>
                <p className="text-gray-600 mt-1 flex items-center">
                  <Sparkles className="w-4 h-4 mr-2 text-blue-600" />
                  AI-Powered Cash Incentive Document Verification
                </p>
              </div>
            </div>
            {extractedData && (
              <button
                onClick={clearData}
                className="px-6 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 transition-all transform hover:scale-105 shadow-lg"
              >
                New Verification
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {!extractedData ? (
          /* Upload Section */
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                Verify Cash Incentive Documents
              </h2>
              <p className="text-lg text-gray-600">
                Upload Form Kha and supporting documents for AI-powered authenticity verification
              </p>
            </div>
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-8">
              <PDFUploader 
                setExtractedData={setExtractedData}
                isProcessing={isProcessing}
                setIsProcessing={setIsProcessing}
              />
            </div>
          </div>
        ) : (
          /* Results Section */
          <div className="space-y-6">
            {/* View Mode Selector */}
            {/* <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 p-6">
              <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-blue-500 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">Verification Results</h2>
                    <p className="text-sm text-gray-600">
                      <span className="inline-flex items-center px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium mr-2">
                        ✓ Processed
                      </span>
                      {extractedData.totalFiles} document{extractedData.totalFiles > 1 ? 's' : ''} • {' '}
                      {extractedData.formFields?.length || 0} field{(extractedData.formFields?.length || 0) !== 1 ? 's' : ''} extracted
                    </p>
                  </div>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  {viewModes.map((mode) => (
                    <button
                      key={mode.key}
                      onClick={() => setViewMode(mode.key)}
                      className={`flex items-center px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                        viewMode === mode.key 
                          ? 'bg-gradient-to-r from-blue-600 to-green-600 text-white border-transparent shadow-lg transform scale-105' 
                          : 'bg-white/50 text-gray-700 border-gray-200 hover:bg-white hover:border-blue-300 hover:shadow-md'
                      }`}
                    >
                      {mode.icon}
                      <span className="ml-2">{mode.label}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div> */}

            {/* Results Display */}
            <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
              {viewMode === 'pages' ? (
                <div className="p-6">
                  <PageViewer extractedData={extractedData} />
                </div>
              ) : (
                <div className="p-6">
                  <ResultsViewer extractedData={extractedData} />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Background decoration */}
      <div className="fixed inset-0 -z-10 overflow-hidden">
        <div className="absolute -top-1/2 -left-1/2 w-full h-full bg-gradient-to-br from-blue-100/30 to-transparent rounded-full blur-3xl" />
        <div className="absolute -bottom-1/2 -right-1/2 w-full h-full bg-gradient-to-tl from-green-100/30 to-transparent rounded-full blur-3xl" />
      </div>
    </div>
  );
}