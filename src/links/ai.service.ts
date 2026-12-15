import { Injectable } from '@nestjs/common';
import { GoogleGenAI, Type } from '@google/genai';

@Injectable()
export class AiService {
  private ai: GoogleGenAI | null = null;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      this.ai = new GoogleGenAI({ apiKey });
    }
  }

  async analyzeUrl(originalUrl: string): Promise<{
    suggestedAlias: string;
    summary: string;
    category: string;
  } | null> {
    if (!this.ai) return null;

    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Analyze this URL and return:
1. suggestedAlias: a clean 2-to-3 word lowercase URL slug using only letters, numbers, and hyphens (max 20 chars).
2. summary: a concise 1-sentence description of what this link is likely about (max 150 chars).
3. category: a single category word (e.g., Docs, Shopping, Video, News, Tech, Social, General).

URL: ${originalUrl}`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestedAlias: { type: Type.STRING },
              summary: { type: Type.STRING },
              category: { type: Type.STRING },
            },
            required: ['suggestedAlias', 'summary', 'category'],
          },
        },
      });

      if (!response.text) return null;
      return JSON.parse(response.text);
    } catch (error) {
      console.error('Gemini AI fallback triggered:', error);
      return null;
    }
  }
}
