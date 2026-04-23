/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult, WineCategory } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeWineLabel(base64Image: string): Promise<AnalysisResult> {
  const result = await Promise.race([
    ai.models.generateContent({
      model: "gemini-2.0-flash",
      contents: [
        {
          parts: [
            {
              inlineData: {
                data: base64Image,
                mimeType: "image/jpeg"
              }
            },
            {
              text: "Identify the wine in this label. Provide: name (酒名), grapes (葡萄品种), origin (产国), region (产区), year (年份), category (类别), and description (一段简短且富有诗意的品酒描述). Response MUST be in Simplified Chinese and strictly follow the JSON schema provided."
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            grapes: { type: Type.STRING, description: "Common varieties separated by comma" },
            origin: { type: Type.STRING, description: "Country of origin" },
            region: { type: Type.STRING, description: "Region or appellation" },
            year: { type: Type.STRING },
            category: { 
              type: Type.STRING, 
              enum: ["red", "white", "sparkling", "rose", "dessert"] 
            },
            description: { type: Type.STRING }
          },
          required: ["name", "grapes", "origin", "category"]
        }
      }
    }),
    new Promise((_, reject) => setTimeout(() => reject(new Error("识别超时，请稍后重试")), 25000))
  ]) as any;

  const responseText = result.text;
  if (!responseText) {
    throw new Error("未能获取识别结果");
  }

  try {
    // Clean potential markdown code blocks from response
    const cleanJson = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanJson) as AnalysisResult;
  } catch (e) {
    console.error("JSON Parse Error:", responseText);
    throw new Error("结果解析失败，请再试一次");
  }
}
