import { GoogleGenerativeAI } from '@google/generative-ai';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const MODEL_NAME = 'gemini-2.0-flash';
const genAI = new GoogleGenerativeAI(GEMINI_API_KEY);

export const extractTextFromImage = async (
  imageFile: any,
  mimeType: string,
) => {
  const model = genAI.getGenerativeModel({ model: MODEL_NAME });

  const imagePart = {
    inlineData: {
      data: Buffer.from(imageFile.buffer).toString('base64'),
      mimeType: mimeType,
    },
  };

  const prompt = `
You're an OCR and structured data extractor. Extract the following fields from the passport image:

- FirstName and MiddleName (if available)
- lastName
- gender(MALE/FEMALE/OTHER)
- DOB(mm/dd/yyyy)
- Passport Number
- Passport Issue Date(mm/dd/yyyy)
- Passport Expiry Date(mm/dd/yyyy)
- Place of Birth

Return the result strictly in the following JSON format:

{
  "firstName": "",
  "lastName": "",
  "gender": "",
  "dob": "",
  "passportNo": "",
  "passportIssueDate": "",
  "passportExpiryDate": "",
  "birthPlace": ""
}
`;
  const result = await model.generateContent([prompt, imagePart]);
  const response = result.response;
  const rawText = response.text();
  // Try to extract JSON from the markdown-like response
  const match = rawText.match(/```json\s*([\s\S]*?)\s*```/);
  if (!match) return null;
  try {
    const jsonData = JSON.parse(match[1]);
    console.log('Extracted JSON:', jsonData);
    return jsonData;
  } catch (err) {
    throw new Error('Failed to parse JSON from Gemini response.');
  }
};
