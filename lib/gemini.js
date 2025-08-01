// lib/gemini.js
const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-latest:generateContent';

export async function callGemini(prompt, base64Image, retries = 3) {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY not found in environment variables');
  }

  const requestBody = {
    contents: [{
      parts: [
        { text: prompt },
        ...(base64Image ? [{
          inlineData: {
            mimeType: "image/png",
            data: base64Image
          }
        }] : [])
      ]
    }]
  };

  for (let attempt = 0; attempt < retries; attempt++) {
    try {
      const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
        throw new Error('Invalid response format from Gemini API');
      }

      return data.candidates[0].content.parts[0].text;
    } catch (error) {
      console.error(`Gemini API attempt ${attempt + 1} failed:`, error);
      
      if (attempt === retries - 1) {
        throw error;
      }
      
      // Exponential backoff
      await new Promise(resolve => setTimeout(resolve, Math.pow(2, attempt) * 1000));
    }
  }
}

export async function classifyDocument(base64Image) {
  const prompt = `
Analyze this document image and classify it as one of the following types:
- FormKha: Import/export declaration form
- Invoice: Commercial invoice
- SwiftCopy: Bank transfer document
- Agreement: Contract or agreement document
- ADCertificate: Certificate document
- Unknown: If none of the above

Respond with valid JSON only:
{
  "docType": "one of the types above",
  "confidence": 0.85
}
`;

  const response = await callGemini(prompt, base64Image);
  return JSON.parse(response);
}

export async function extractFields(base64Image, docType) {
  const prompts = {
    FormKha: `
Extract key fields from this Form KHA document. Return valid JSON:
{
  "importer_name": "string",
  "exporter_name": "string", 
  "fob_value_usd": 0,
  "country_origin": "string",
  "port_loading": "string",
  "port_discharge": "string",
  "vessel_name": "string",
  "bl_number": "string"
}`,
    Invoice: `
Extract key fields from this invoice. Return valid JSON:
{
  "invoice_number": "string",
  "invoice_date": "string",
  "supplier_name": "string",
  "buyer_name": "string",
  "amount": 0,
  "currency": "string",
  "items": []
}`,
    SwiftCopy: `
Extract key fields from this SWIFT copy. Return valid JSON:
{
  "swift_reference": "string",
  "amount": 0,
  "currency": "string",
  "sender_bank": "string",
  "receiver_bank": "string",
  "date": "string"
}`,
    Agreement: `
Extract key fields from this agreement. Return valid JSON:
{
  "agreement_type": "string",
  "parties": [],
  "effective_date": "string",
  "value": 0,
  "key_terms": []
}`,
    ADCertificate: `
Extract key fields from this certificate. Return valid JSON:
{
  "certificate_type": "string",
  "certificate_number": "string",
  "issued_date": "string",
  "issuing_authority": "string",
  "validity_period": "string"
}`
  };

  const prompt = prompts[docType] || prompts.Unknown;
  const response = await callGemini(prompt, base64Image);
  return JSON.parse(response);
}