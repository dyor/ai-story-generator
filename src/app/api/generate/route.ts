// src/app/api/generate/route.ts
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

const geminiApiKey = process.env.GEMINI_API_KEY;

if (!geminiApiKey) {
  throw new Error('GEMINI_API_KEY is not set in the environment variables.');
}

const genAI = new GoogleGenerativeAI(geminiApiKey);

// Converts a base64 string to a GoogleGenerativeAI.Part object
function fileToGenerativePart(base64EncodedImage: string, mimeType: string) {
  return {
    inlineData: {
      data: base64EncodedImage.split(',')[1], // Remove the "data:image/jpeg;base64," part
      mimeType,
    },
  };
}

export async function POST(request: Request) {
  try {
    const { images, goldStandardImages, profileType } = await request.json();

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json({ error: 'No images provided' }, { status: 400 });
    }
    if (!profileType) {
      return NextResponse.json({ error: 'Profile type not specified' }, { status: 400 });
    }

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const userImageParts = images.map((base64: string) => {
      const [mimeTypePart, base64Data] = base64.split(';');
      const mimeType = mimeTypePart.split(':')[1];
      return fileToGenerativePart(base64, mimeType);
    });

    const goldStandardImageParts = (goldStandardImages || []).map((base64: string) => {
      const [mimeTypePart, base64Data] = base64.split(';');
      const mimeType = mimeTypePart.split(':')[1];
      return fileToGenerativePart(base64, mimeType);
    });

    let prompt: string;
    if (profileType === 'google_play') {
      prompt = "Generate a compelling Google Play Store listing description. Focus on key features, benefits, and target audience. Include a short app description, a features list, and a compelling call to action. The user's images describe the app, and the 'gold standard' images show the desired style and tone.";
    } else {
      prompt = `Generate a compelling ${profileType}. Include key personality traits, interests, and a short background story. The user's images describe the subject, and the 'gold standard' images describe the desired style and tone.`;
    }

    const parts = [
      { text: prompt },
      { text: "\n\n--- User's Images ---\n" },
      ...userImageParts,
    ];

    if (goldStandardImageParts.length > 0) {
      parts.push({ text: "\n\n--- Gold Standard Images ---\n" });
      parts.push(...goldStandardImageParts);
    }

    const result = await model.generateContent({ contents: [{ role: "user", parts }] });
    const generatedContent = result.response.text();

    return NextResponse.json({ content: generatedContent });
  } catch (error) {
    console.error('API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}