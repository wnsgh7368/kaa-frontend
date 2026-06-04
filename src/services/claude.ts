const API_KEY = import.meta.env.VITE_CLAUDE_API_KEY;
const isDev = import.meta.env.DEV;
const API_URL = isDev ? '/api/claude/v1/messages' : 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';
const MAX_HISTORY_LENGTH = 10;

const HEADERS = {
  'Content-Type': 'application/json',
  'x-api-key': API_KEY || '',
  'anthropic-version': '2023-06-01',
  'anthropic-dangerous-direct-browser-access': 'true',
};

async function streamResponse(
  body: object,
  onChunk: (chunk: string) => void
): Promise<string> {
  const response = await fetch(API_URL, {
    method: 'POST',
    headers: HEADERS,
    body: JSON.stringify({ model: MODEL, max_tokens: 4096, stream: true, ...body }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Claude API 에러:', response.status, errorText);
    return `Claude API 오류 (${response.status}): ${errorText}`;
  }

  const reader = response.body?.getReader();
  if (!reader) return '스트림을 열 수 없습니다.';

  const decoder = new TextDecoder();
  let fullResponse = '';
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') continue;

      try {
        const parsed = JSON.parse(data);
        if (parsed.type === 'content_block_delta' && parsed.delta?.text) {
          fullResponse += parsed.delta.text;
          onChunk(parsed.delta.text);
        }
      } catch {
        // ignore
      }
    }
  }

  return fullResponse;
}

/**
 * 단순 텍스트 프롬프트를 스트리밍으로 생성합니다.
 * 단순 텍스트 프롬프트 → 스트리밍 응답
 */
export const generateTextStream = async (
  prompt: string,
  onChunk: (chunk: string) => void
): Promise<string> => {
  if (!API_KEY) return 'Claude API 키가 설정되지 않았습니다.';

  try {
    return await streamResponse(
      { messages: [{ role: 'user', content: prompt }] },
      onChunk
    );
  } catch (error) {
    console.error('Claude 텍스트 생성 에러:', error);
    return '오류가 발생했습니다.';
  }
};

/**
 * 채팅 히스토리 기반 스트리밍 대화입니다.
 * 채팅 히스토리 기반 스트리밍 응답
 */
export const generateChatResponseStream = async (
  history: { role: 'user' | 'model'; parts: string }[],
  message: string,
  onChunk: (chunk: string) => void
): Promise<string> => {
  if (!API_KEY) return 'Claude API 키가 설정되지 않았습니다.';

  try {
    const recentHistory = history.slice(-MAX_HISTORY_LENGTH);

    const messages = [
      ...recentHistory.map((h) => ({
        role: (h.role === 'model' ? 'assistant' : 'user') as 'user' | 'assistant',
        content: h.parts,
      })),
      { role: 'user' as const, content: message },
    ];

    return await streamResponse({ messages }, onChunk);
  } catch (error) {
    console.error('Claude 채팅 에러:', error);
    return '죄송합니다. 대화 중 오류가 발생했습니다.';
  }
};

/**
 * 시스템 프롬프트 + 채팅 히스토리 기반 스트리밍 대화입니다.
 * 시스템 프롬프트 + 채팅 히스토리 기반 스트리밍 응답 (Synapse Game용)
 */
export const generateChatWithClaudeStream = async (
  history: { role: 'user' | 'model'; content: string }[],
  message: string,
  systemPrompt: string,
  onChunk: (chunk: string) => void
): Promise<string> => {
  if (!API_KEY) return 'Claude API 키가 설정되지 않았습니다.';

  try {
    const recentHistory = history.slice(-MAX_HISTORY_LENGTH);

    const messages = [
      ...recentHistory.map((h) => ({
        role: (h.role === 'model' ? 'assistant' : 'user') as 'user' | 'assistant',
        content: h.content,
      })),
      { role: 'user' as const, content: message },
    ];

    return await streamResponse({ system: systemPrompt, messages }, onChunk);
  } catch (error) {
    console.error('Claude 채팅 에러:', error);
    return '죄송합니다. 대화 중 오류가 발생했습니다.';
  }
};
