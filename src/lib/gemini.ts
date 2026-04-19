import { GoogleGenAI } from "@google/genai";

export const IMAGE_MODEL = "gemini-3.1-flash-image-preview";
export const VIDEO_MODEL = "veo-3.1-fast-generate-preview";

export type ImageGenerationConfig = {
  aspectRatio?: "1:1" | "3:4" | "4:3" | "9:16" | "16:9";
  imageSize?: "512px" | "1K" | "2K" | "4K";
};

// Helper to get fresh AI instance
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenAI({ apiKey });
}

export async function editImage(base64Image: string, prompt: string, config?: ImageGenerationConfig) {
  const ai = getAI();
  const response = await ai.models.generateContent({
    model: IMAGE_MODEL,
    contents: {
      parts: [
        {
          inlineData: {
            data: base64Image.split(",")[1],
            mimeType: "image/png",
          },
        },
        {
          text: prompt,
        },
      ],
    },
    config: {
      imageConfig: {
        aspectRatio: config?.aspectRatio || "1:1",
        imageSize: config?.imageSize || "1K",
      },
    },
  });

  const part = response.candidates?.[0]?.content?.parts?.find(p => p.inlineData);
  if (part?.inlineData) {
    return `data:image/png;base64,${part.inlineData.data}`;
  }
  throw new Error("No image generated");
}

export async function generateVideo(base64Image: string, prompt: string) {
  const ai = getAI();
  
  let operation = await ai.models.generateVideos({
    model: VIDEO_MODEL,
    prompt: prompt,
    image: {
      imageBytes: base64Image.split(",")[1],
      mimeType: 'image/png',
    },
    config: {
      numberOfVideos: 1,
      resolution: '1080p',
      aspectRatio: '16:9'
    }
  });

  while (!operation.done) {
    await new Promise(resolve => setTimeout(resolve, 10000));
    operation = await ai.operations.getVideosOperation({ operation });
  }

  const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
  if (!downloadLink) throw new Error("Video generation failed - no URI");

  const apiKey = process.env.GEMINI_API_KEY;
  const response = await fetch(downloadLink, {
    method: 'GET',
    headers: {
      'x-goog-api-key': apiKey!,
    },
  });

  if (!response.ok) throw new Error("Failed to fetch generated video data");
  
  const blob = await response.blob();
  return URL.createObjectURL(blob);
}

// AI Studio API Key Selection helpers
declare global {
  interface Window {
    aistudio: {
      hasSelectedApiKey: () => Promise<boolean>;
      openSelectKey: () => Promise<void>;
    };
  }
}

export async function ensureApiKeySelected() {
  if (window.aistudio) {
    const hasKey = await window.aistudio.hasSelectedApiKey();
    if (!hasKey) {
      await window.aistudio.openSelectKey();
    }
  }
}
