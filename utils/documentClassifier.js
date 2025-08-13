// File: utils/documentClassifier.js
'use client';

const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const CLASSIFICATION_MODEL = 'gemini-2.0-flash';

const getApiKey = () => {
//   const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const apiKey = 'AIzaSyDf0yqQJ6HB1JXgmkCTVvsiy_0mDt3G8uU';
  if (!apiKey) {
    throw new Error('Google Gemini API key is not configured.');
  }
  return apiKey;
};

export const classifyDocuments = async (extractedData) => {
  try {
    const apiKey = getApiKey();
    
    // Prepare data for classification
    const pagesData = extractedData.fileResults.map((page, index) => ({
      pageNumber: index + 1,
      fileName: page.fileName,
      formFields: page.formFields || [],
      rawText: page.rawText || ''
    }));

    const apiUrl = `${GEMINI_API_BASE_URL}/${CLASSIFICATION_MODEL}:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [
        {
          parts: [
            {
              text: `You are a document classification expert. Analyze the extracted data from multiple pages and classify each page type.

CLASSIFICATION RULES:
1. "Form Kha (Cash Incentive Form)" - if page contains Bengali text "ফরম-'খ'" or mentions cash incentive
2. "Invoice" - if page contains invoice-related fields (invoice number, amount, items, etc.)
3. "Agreement" - if page contains agreement/contract terms, signatures, legal language
4. "Swift Code Page" - if page contains SWIFT codes, banking details, wire transfer info, SWIFT MT messages (with numbered fields like :20:, :32A:, :50K:, :59:), or structured payment messages
5. "Inward Payment Customer Advice" - if page contains inward payment advice, customer payment notifications, remittance advice
6. "Certificate of Authorised Dealer" - if page contains authorized dealer certificates, dealer authorization documents
7. "Other" - for any other document type

NUMBERING RULES:
- Multiple invoices: "Invoice 1", "Invoice 2", etc.
- Multi-page agreements: "Agreement Part 1", "Agreement Part 2", etc.
- Multiple forms: "Form Kha (Cash Incentive Form) 1", "Form Kha (Cash Incentive Form) 2", etc.

Here is the extracted data from all pages:
${JSON.stringify(pagesData, null, 2)}

Please return ONLY a JSON response in this exact format:
{
  "classifications": [
    {
      "pageNumber": 1,
      "documentType": "Form Kha (Cash Incentive Form)",
      "confidence": "high"
    },
    {
      "pageNumber": 2,
      "documentType": "Invoice 1",
      "confidence": "high"
    }
  ]
}`
            }
          ]
        }
      ],
      generationConfig: {
        temperature: 0.1,
        topP: 1.0,
        topK: 32
      }
    };

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Classification API failed: ${response.status}`);
    }

    const responseData = await response.json();
    
    // Extract response text
    let responseText = '';
    if (responseData?.candidates?.[0]?.content?.parts?.[0]?.text) {
      responseText = responseData.candidates[0].content.parts[0].text;
    }

    // Parse JSON from response
    const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || 
                     responseText.match(/(\{[\s\S]*\})/);
    
    if (jsonMatch && jsonMatch[1]) {
      const classificationData = JSON.parse(jsonMatch[1]);
      return classificationData.classifications || [];
    }

    throw new Error('Could not parse classification results');

  } catch (error) {
    console.error('Document classification error:', error);
    // Return fallback classifications
    return extractedData.fileResults.map((_, index) => ({
      pageNumber: index + 1,
      documentType: 'Other',
      confidence: 'low'
    }));
  }
};