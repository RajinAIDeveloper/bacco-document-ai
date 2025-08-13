// File: utils/formKhaExtractor.js
'use client';

const GEMINI_API_BASE_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const EXTRACTION_MODEL = 'gemini-2.0-flash';

const getApiKey = () => {
//   const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const apiKey = 'AIzaSyAp5NeiZ_2dI3JqJCI_gXMlExsX-CHmkuo';
  if (!apiKey) {
    throw new Error('Google Gemini API key is not configured.');
  }
  return apiKey;
};

export const extractFormKhaDetails = async (pageResult) => {
  try {
    const apiKey = getApiKey();
    const apiUrl = `${GEMINI_API_BASE_URL}/${EXTRACTION_MODEL}:generateContent?key=${apiKey}`;
    
    const payload = {
      contents: [
        {
          parts: [
            {
              text: `You are a Form Kha (ফরম-'খ') data extraction expert. Analyze the provided JSON data and extract the following 12 specific points in Bengali and English:

1. আবেদনকারীর নাম, ইমপ্রেসি নম্বর ও ঠিকানা (Applicant name, IRC number & address)
2. রপ্তানী চালানপত্র/ট্রিপিং নম্বর (Export invoice/tripping number) 
3. মূল্য প্রস্তাবন নং (Price proposal number)
4. বিদেশী ক্রেতার নাম ও ঠিকানা (Foreign buyer name & address)
5. বিদেশী ক্রেতার ব্যাংকের নাম ও ঠিকানা (Foreign buyer's bank name & address)
6. ইনভয়েস নম্বর ও তারিখ (Invoice number & date)
7. স্থানীয় সেবা/উপকরণাদি (Local services/materials)
8. আমদানিকৃত সেবা/উপকরণাদি (Imported services/materials)
9. স্থাপিত সেবা/পণ্যের বিবরণ (Installed service/product description)
10. জাহাজীকরণের তারিখ (Shipment date)
11. ইনভয়েস নম্বর (দৃশ্যমান পণ্য) (Invoice number for visible goods)
12. মোট প্রস্তাবিত স্থাপিত মূল্য (Total proposed installed value)

JSON Data to analyze:
${JSON.stringify(pageResult, null, 2)}

Return ONLY a JSON response in this exact format:
{
  "formKhaDetails": [
    {
      "point": 1,
      "label": "আবেদনকারীর নাম, ইমপ্রেসি নম্বর ও ঠিকানা",
      "value": "extracted value or প্রযোজ্য নয়"
    },
    ...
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
      throw new Error(`Form Kha extraction API failed: ${response.status}`);
    }

    const responseData = await response.json();
    
    let responseText = '';
    if (responseData?.candidates?.[0]?.content?.parts?.[0]?.text) {
      responseText = responseData.candidates[0].content.parts[0].text;
    }

    const jsonMatch = responseText.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/) || 
                     responseText.match(/(\{[\s\S]*\})/);
    
    if (jsonMatch && jsonMatch[1]) {
      const extractedData = JSON.parse(jsonMatch[1]);
      return extractedData.formKhaDetails || [];
    }

    throw new Error('Could not parse Form Kha extraction results');

  } catch (error) {
    console.error('Form Kha extraction error:', error);
    // Return fallback structure
    return [
      { point: 1, label: "আবেদনকারীর নাম, ইমপ্রেসি নম্বর ও ঠিকানা", value: "প্রযোজ্য নয়" },
      { point: 2, label: "রপ্তানী চালানপত্র/ট্রিপিং নম্বর", value: "প্রযোজ্য নয়" },
      { point: 3, label: "মূল্য প্রস্তাবন নং", value: "প্রযোজ্য নয়" },
      { point: 4, label: "বিদেশী ক্রেতার নাম ও ঠিকানা", value: "প্রযোজ্য নয়" },
      { point: 5, label: "বিদেশী ক্রেতার ব্যাংকের নাম ও ঠিকানা", value: "প্রযোজ্য নয়" },
      { point: 6, label: "ইনভয়েস নম্বর ও তারিখ", value: "প্রযোজ্য নয়" },
      { point: 7, label: "স্থানীয় সেবা/উপকরণাদি", value: "প্রযোজ্য নয়" },
      { point: 8, label: "আমদানিকৃত সেবা/উপকরণাদি", value: "প্রযোজ্য নয়" },
      { point: 9, label: "স্থাপিত সেবা/পণ্যের বিবরণ", value: "প্রযোজ্য নয়" },
      { point: 10, label: "জাহাজীকরণের তারিখ", value: "প্রযোজ্য নয়" },
      { point: 11, label: "ইনভয়েস নম্বর (দৃশ্যমান পণ্য)", value: "প্রযোজ্য নয়" },
      { point: 12, label: "মোট প্রস্তাবিত স্থাপিত মূল্য", value: "প্রযোজ্য নয়" }
    ];
  }
};