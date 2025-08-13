// File: utils/geminiAPI.js
'use client';

// Google Generative Language API endpoint for Gemini models
const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';

// Primary model - Using Gemini 2.0 Flash
const PRIMARY_MODEL = 'gemini-2.0-flash';
// Fallback model if needed
const FALLBACK_MODEL = 'gemini-1.0-pro';

// Use primary model initially
let CURRENT_MODEL = PRIMARY_MODEL;

// Get API key from environment variables
const getApiKey = () => {
  const apiKey = 'AIzaSyDGuiSGMQxawG0N-BUa51-HLyfJ2Y6sAJs';
  
  if (!apiKey) {
    throw new Error('Google Gemini API key is not configured. Please add it to your .env.local file as NEXT_PUBLIC_GEMINI_API_KEY.');
  }
  
  return apiKey;
};

export const analyzeWithGemini = async (fileData) => {
  try {
    const apiKey = getApiKey();
    
    // Start with primary model
    CURRENT_MODEL = PRIMARY_MODEL;
    
    // Process each file with Gemini
    const results = [];
    
    for (const file of fileData) {
      // For images, the data is already in the right format
      // For base64 from PDFs, we might need to extract the base64 part
      let imageBase64 = file.imageData;
      if (imageBase64.startsWith('data:')) {
        imageBase64 = imageBase64.split(',')[1];
      }
      
      console.log('Sending request to Google Generative AI API with model:', CURRENT_MODEL);
      
      // Construct the API URL with model and API key
      const apiUrl = `${GEMINI_API_BASE_URL}/${CURRENT_MODEL}:generateContent?key=${apiKey}`;
      
      // Format the payload for Google's Generative AI API
      const payload = {
        contents: [
          {
            parts: [
              {
                text: `You are a form data extraction expert. Analyze this scanned form image and extract ALL form fields and their values. 
                1. Detect each form field (labels/titles) and its corresponding value.
                2. Pay special attention to handwritten text.
                3. Include all fields whether they're filled or empty.
                4. Output the results in a structured JSON format with an array called "formFields" where each object has "fieldName" and "value" properties.
                5. If there are multiple similar forms/entries on the same page, separate them into different objects.
                6. Be as accurate as possible with text recognition.`
              },
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: imageBase64
                }
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.2,
          topP: 1.0,
          topK: 32
        }
      };
      
      // Make the API request
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API request failed with status ${response.status}: ${JSON.stringify(errorData)}`);
      }
      
      const responseData = await response.json();
      
      // Log a sample of the response structure for debugging
      console.log('Google Generative AI API response structure:', {
        status: response.status,
        hasData: !!responseData,
        responseKeys: responseData ? Object.keys(responseData) : []
      });
      
      // Extract the response text from Google's API format
      let responseText = '';
      
      // Parse response from Google's API structure
      if (responseData && responseData.candidates && responseData.candidates.length > 0) {
        const candidate = responseData.candidates[0];
        if (candidate.content && candidate.content.parts && candidate.content.parts.length > 0) {
          // Extract text from the response
          responseText = candidate.content.parts
            .filter(part => part.text)
            .map(part => part.text)
            .join('\n');
        }
      }
      
      if (!responseText) {
        console.warn('Unexpected response format from Google API:', responseData);
        responseText = JSON.stringify(responseData);
      }
      
      // Try to extract JSON from the response
      try {
        // Find JSON content - look for patterns like ```json ... ``` or just plain JSON
        const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || 
                         responseText.match(/(\{[\s\S]*\})/);
        
        if (jsonMatch && jsonMatch[1]) {
          // Found JSON in the response
          const jsonData = JSON.parse(jsonMatch[1]);
          results.push({
            fileName: file.fileName,
            pageNum: file.pageNum,
            imageData: file.imageData, // Preserve original image data
            ...jsonData
          });
        } else {
          // If can't parse JSON, create a simple structure with the raw text
          results.push({
            fileName: file.fileName,
            pageNum: file.pageNum,
            imageData: file.imageData, // Preserve original image data
            rawText: responseText,
            formFields: [{
              fieldName: 'Raw Extracted Text',
              value: responseText
            }]
          });
        }
      } catch (jsonError) {
        console.error('Error parsing JSON from Google API response:', jsonError);
        // Fall back to raw text
        results.push({
          fileName: file.fileName,
          pageNum: file.pageNum,
          imageData: file.imageData, // Preserve original image data
          rawText: responseText,
          formFields: [{
            fieldName: 'Raw Extracted Text',
            value: responseText
          }]
        });
      }
    }
    
    // Combine results from all files
    const combinedFormFields = results.flatMap(result => 
      (result.formFields || []).map(field => ({
        fileName: result.fileName,
        pageNum: result.pageNum,
        ...field
      }))
    );
    
    return {
      totalFiles: fileData.length,
      fileResults: results,
      formFields: combinedFormFields
    };
    
  } catch (error) {
    console.error('Error analyzing with model:', CURRENT_MODEL, error);
    
    // Check if we can try with a fallback model
    if (CURRENT_MODEL !== FALLBACK_MODEL) {
      console.log('Attempting with fallback model:', FALLBACK_MODEL);
      
      try {
        // Switch to fallback model
        CURRENT_MODEL = FALLBACK_MODEL;
        
        // Retry the analysis with the fallback model
        return await analyzeWithGemini(fileData);
      } catch (fallbackError) {
        console.error('Fallback model also failed:', fallbackError);
        // If fallback also fails, throw a combined error
        throw new Error(`Both models failed. Primary error: ${error.message}, Fallback error: ${fallbackError.message}`);
      }
    }
    
    // Extract detailed error information
    let errorMessage = 'Failed to analyze with Google Gemini API';
    
    if (error.message) {
      errorMessage = error.message;
    }
    
    throw new Error(errorMessage);
  }
};