import { GoogleGenAI, ThinkingLevel } from "@google/genai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const ai = API_KEY ? new GoogleGenAI({ apiKey: API_KEY }) : null;

const MODEL = "gemini-3-flash-preview";
const MAX_HISTORY_LENGTH = 10;

const THINKING_CONFIG = { thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL} };

/**
 * Gemini API를 호출하여 텍스트 생성을 요청합니다.
 */
export const generateText = async (prompt: string): Promise<string> => {
  if (!ai) return "API 키가 설정되지 않았습니다. 관리자에게 문의하세요.";

  try {
    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: THINKING_CONFIG,
    });
    return response.text ?? "";
  } catch (error: any) {
    console.error("Error generating text with Gemini:", error);
    return `오류가 발생했습니다: ${error.message || "알 수 없는 오류"}`;
  }
};

/**
 * Gemini API를 호출하여 텍스트를 스트리밍으로 생성합니다.
 */
export const generateTextStream = async (
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<string> => {
  if (!ai) return "API 키가 설정되지 않았습니다. 관리자에게 문의하세요.";

  try {
    const response = await ai.models.generateContentStream({
      model: MODEL,
      contents: prompt,
      config: THINKING_CONFIG,
    });

    let fullResponse = "";
    for await (const chunk of response) {
      const text = chunk.text ?? "";
      if (text) {
        fullResponse += text;
        onChunk(text);
      }
    }
    return fullResponse;
  } catch (error: any) {
    console.error("Error generating text stream with Gemini:", error);
    return `오류가 발생했습니다: ${error.message || "알 수 없는 오류"}`;
  }
};

/**
 * 채팅 형식의 대화를 진행합니다.
 */
export const generateChatResponse = async (
  history: { role: "user" | "model"; parts: string }[],
  message: string
) => {
  if (!ai) return "API 키가 설정되지 않았습니다.";

  try {
    const contents = [
      ...history.map((h) => ({
        role: h.role,
        parts: [{ text: h.parts }],
      })),
      { role: "user" as const, parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: THINKING_CONFIG,
    });
    return response.text ?? "";
  } catch (error) {
    console.error("Error in chat:", error);
    return "죄송합니다. 대화 중 오류가 발생했습니다.";
  }
};

/**
 * 채팅 형식의 대화를 스트리밍으로 진행합니다.
 */
export const generateChatResponseStream = async (
  history: { role: "user" | "model"; parts: string }[],
  message: string,
  onChunk: (chunk: string) => void
) => {
  if (!ai) return "API 키가 설정되지 않았습니다.";

  try {
    const contents = [
      ...history.map((h) => ({
        role: h.role,
        parts: [{ text: h.parts }],
      })),
      { role: "user" as const, parts: [{ text: message }] },
    ];

    const response = await ai.models.generateContentStream({
      model: MODEL,
      contents,
      config: THINKING_CONFIG,
    });

    let fullResponse = "";
    for await (const chunk of response) {
      const text = chunk.text ?? "";
      if (text) {
        fullResponse += text;
        onChunk(text);
      }
    }
    return fullResponse;
  } catch (error) {
    console.error("Error in chat stream:", error);
    return "죄송합니다. 대화 중 오류가 발생했습니다.";
  }
};

// PDF 파일 캐시 (한 번만 로드)
let cachedPdfBase64: string | null = null;

const loadPdfAsBase64 = async (pdfUrl: string): Promise<string> => {
  if (cachedPdfBase64) return cachedPdfBase64;

  const response = await fetch(pdfUrl);
  const blob = await response.blob();

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = (reader.result as string).split(",")[1];
      cachedPdfBase64 = base64;
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

/**
 * PDF 파일과 함께 텍스트를 생성합니다. (Synapse Game용)
 */
export const generateTextWithPdf = async (
  prompt: string,
  pdfUrl: string
): Promise<string> => {
  if (!ai) return "API 키가 설정되지 않았습니다. 관리자에게 문의하세요.";

  try {
    const pdfBase64 = await loadPdfAsBase64(pdfUrl);

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: [
        {
          role: "user",
          parts: [
            { inlineData: { mimeType: "application/pdf", data: pdfBase64 } },
            { text: prompt },
          ],
        },
      ],
      config: THINKING_CONFIG,
    });
    return response.text ?? "";
  } catch (error: any) {
    console.error("Error generating text with PDF:", error);
    return `오류가 발생했습니다: ${error.message || "알 수 없는 오류"}`;
  }
};

/**
 * PDF 파일과 함께 채팅 형식의 대화를 진행합니다. (Synapse Game용)
 */
export const generateChatWithPdf = async (
  history: { role: "user" | "model"; content: string }[],
  message: string,
  systemPrompt: string,
  pdfUrl: string
): Promise<string> => {
  if (!ai) return "API 키가 설정되지 않았습니다.";

  try {
    const pdfBase64 = await loadPdfAsBase64(pdfUrl);
    const pdfPart = {
      inlineData: { mimeType: "application/pdf", data: pdfBase64 },
    };

    if (history.length === 0) {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: [
          {
            role: "user",
            parts: [
              pdfPart,
              { text: systemPrompt + "\n\n사용자 질문: " + message },
            ],
          },
        ],
        config: THINKING_CONFIG,
      });
      return response.text ?? "";
    }

    const contents = history.map((h, index) => {
      if (index === 0 && h.role === "user") {
        return {
          role: h.role,
          parts: [pdfPart, { text: systemPrompt + "\n\n" + h.content }],
        };
      }
      return { role: h.role, parts: [{ text: h.content }] };
    });
    contents.push({ role: "user", parts: [{ text: message }] });

    const response = await ai.models.generateContent({
      model: MODEL,
      contents,
      config: THINKING_CONFIG,
    });
    return response.text ?? "";
  } catch (error) {
    console.error("Error in chat with PDF:", error);
    return "죄송합니다. 대화 중 오류가 발생했습니다.";
  }
};

/**
 * Synapse Game용 스트리밍 채팅 (시스템 프롬프트 + 히스토리)
 */
export const generateChatWithPdfStream = async (
  history: { role: "user" | "model"; content: string }[],
  message: string,
  systemPrompt: string,
  onChunk: (chunk: string) => void
): Promise<string> => {
  if (!ai) return "API 키가 설정되지 않았습니다.";

  try {
    const recentHistory = history.slice(-MAX_HISTORY_LENGTH);

    // 히스토리 컨텍스트 생성
    const historyContext =
      recentHistory.length > 0
        ? "\n\n[이전 대화 내용]\n" +
          recentHistory
            .map(
              (h) =>
                `${h.role === "user" ? "사용자" : "AI"}: ${h.content}`
            )
            .join("\n") +
          "\n\n[현재 질문]\n"
        : "";

    const finalPrompt = historyContext + message;

    const response = await ai.models.generateContentStream({
      model: MODEL,
      contents: finalPrompt,
      config: {
        systemInstruction: systemPrompt,
        ...THINKING_CONFIG,
      },
    });

    let fullResponse = "";
    for await (const chunk of response) {
      const text = chunk.text ?? "";
      if (text) {
        fullResponse += text;
        onChunk(text);
      }
    }
    return fullResponse;
  } catch (error) {
    console.error("Error in chat with PDF stream:", error);
    return "죄송합니다. 대화 중 오류가 발생했습니다.";
  }
};
