import { useState, useEffect } from 'react';
import { generateChatResponseStream } from '../../services/gemini';
import { CHAT_SYSTEM_PROMPT } from './prompts';

export interface Message {
  id: string;
  role: 'user' | 'model';
  content: string;
  timestamp: Date;
}

export interface ChatSession {
  id: string;
  title: string;
  createdAt: number;
  messages: Message[];
}

export interface PersonaData {
  hasPersona: boolean;
  nickname?: string;
  knowledge?: string;
  skill?: string;
  attitude?: string;
  values?: string;
  character?: string;
  experience?: string;
  aiResponse?: string; // 1에서 AI가 생성한 학습 답변
}

export const usePromptLab = () => {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [persona, setPersona] = useState<PersonaData>({ hasPersona: false });
  const [chatSession, setChatSession] = useState<any[]>([]);

  // 1. 초기 로드: 페르소나 데이터 및 저장된 채팅 세션 가져오기
  useEffect(() => {
    // 페르소나 로드 (원본 입력값 + AI 학습 답변 포함)
    const savedCultureData = localStorage.getItem('culture_data');
    if (savedCultureData) {
      try {
        const parsed = JSON.parse(savedCultureData);
        if (parsed.personaAnswers) {
          setPersona({
            hasPersona: true,
            ...parsed.personaAnswers,
            aiResponse: parsed.aiResponse // AI가 생성한 학습 답변도 포함
          });
        }
      } catch (e) {
        console.error('Failed to parse culture data:', e);
      }
    }

    // 채팅 세션 로드
    const savedSessions = localStorage.getItem('chat_sessions');
    if (savedSessions) {
      try {
        const parsedSessions = JSON.parse(savedSessions).map((session: any) => ({
          ...session,
          messages: session.messages.map((msg: any) => ({
            ...msg,
            timestamp: new Date(msg.timestamp)
          }))
        }));
        setSessions(parsedSessions);
      } catch (e) {
        console.error('Failed to parse chat sessions:', e);
      }
    }
  }, []);

  // 2. 세션 선택 또는 생성 시 처리
  useEffect(() => {
    if (persona.hasPersona) {
      if (currentSessionId) {
        // 기존 세션 로드
        const session = sessions.find(s => s.id === currentSessionId);
        if (session) {
          setMessages(session.messages);
          initializeChatSession(session.messages);
        }
      } else if (sessions.length === 0) {
        // 세션이 하나도 없으면 자동 생성
        createNewSession();
      }
    }
  }, [currentSessionId, persona.hasPersona]);

  // 채팅 세션 초기화 (시스템 프롬프트 + 히스토리)
  const initializeChatSession = (historyMessages: Message[]) => {
    if (!persona.hasPersona) return;

    const cultureParts: string[] = [];
    if (persona.nickname) cultureParts.push(`AI 팀원 애칭: ${persona.nickname}`);
    if (persona.knowledge) cultureParts.push(`핵심 지식: ${persona.knowledge}`);
    if (persona.skill) cultureParts.push(`필요한 스킬: ${persona.skill}`);
    if (persona.attitude) cultureParts.push(`필요한 태도: ${persona.attitude}`);
    if (persona.values) cultureParts.push(`기아 가치 우선순위: ${persona.values}`);
    if (persona.character) cultureParts.push(`캐릭터: ${persona.character}`);
    if (persona.experience) cultureParts.push(`경력 및 경험: ${persona.experience}`);

    // 1에서 AI가 생성한 학습 답변도 포함
    const aiLearningResponse = persona.aiResponse || '(학습된 내용 없음)';

    const systemPrompt = CHAT_SYSTEM_PROMPT
      .replace('{teamCulture}', cultureParts.join('\n'))
      .replace('{aiLearningResponse}', aiLearningResponse);

    // 기본 시스템 프롬프트
    const initialHistory = [
      { role: 'user', parts: systemPrompt },
      { role: 'model', parts: '네, 알겠습니다. 설정된 페르소나와 팀 문화를 완벽히 숙지했습니다. 이제부터 팀의 일원으로서 대화하겠습니다.' }
    ];

    // 기존 대화 내역 추가 (welcome 메시지 제외)
    const conversationHistory = historyMessages
      .filter(msg => msg.id !== 'welcome')
      .map(msg => ({
        role: msg.role,
        parts: msg.content
      }));

    setChatSession([...initialHistory, ...conversationHistory]);
  };

  const createNewSession = () => {
    if (!persona.hasPersona) return;

    const newSessionId = Date.now().toString();
    const aiName = persona.nickname || 'AI 팀원';
    const initialMessage: Message = {
      id: 'welcome',
      role: 'model',
      content: `안녕하십니까. 저는 ${aiName}입니다. 01에서 설정된 팀 페르소나를 기반으로 업무를 지원할 준비가 완료되었습니다.\n\n담당 역할: ${persona.character || 'AI 팀원'}\n전문 분야: ${persona.knowledge || '일반 업무 지원'}\n\n업무 관련 질문이나 지시 사항을 입력해 주시기 바랍니다.`,
      timestamp: new Date()
    };

    const newSession: ChatSession = {
      id: newSessionId,
      title: '새로운 대화',
      createdAt: Date.now(),
      messages: [initialMessage]
    };

    setSessions(prev => [newSession, ...prev]);
    setCurrentSessionId(newSessionId);
    // localStorage 저장은 sessions state 변경 시점 또는 sendMessage에서 처리
    saveSessions([newSession, ...sessions]);
  };

  const deleteSession = (sessionId: string, e?: React.MouseEvent) => {
    e?.stopPropagation(); // 부모 클릭 이벤트 전파 방지
    const updatedSessions = sessions.filter(s => s.id !== sessionId);
    setSessions(updatedSessions);
    saveSessions(updatedSessions);

    if (currentSessionId === sessionId) {
      setCurrentSessionId(updatedSessions.length > 0 ? updatedSessions[0].id : null);
      if (updatedSessions.length === 0) {
        setMessages([]); // 모두 삭제되면 메시지 비우기
      }
    }
  };

  const saveSessions = (updatedSessions: ChatSession[]) => {
    localStorage.setItem('chat_sessions', JSON.stringify(updatedSessions));
  };

  const sendMessage = async () => {
    if (!input.trim() || loading || !currentSessionId) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setInput('');
    setLoading(true);

    // 세션 업데이트 (제목 설정 포함)
    const updatedSessions = sessions.map(session => {
      if (session.id === currentSessionId) {
        const isNewChat = session.messages.length <= 1; // welcome 메시지 포함
        return {
          ...session,
          title: isNewChat ? (input.length > 20 ? input.substring(0, 20) + '...' : input) : session.title,
          messages: updatedMessages
        };
      }
      return session;
    });
    setSessions(updatedSessions);
    saveSessions(updatedSessions);

    try {
      // AI 응답 메시지 미리 생성 (스트리밍용)
      const aiMessageId = (Date.now() + 1).toString();
      const aiMessage: Message = {
        id: aiMessageId,
        role: 'model',
        content: '',
        timestamp: new Date()
      };

      // 메시지 목록에 빈 AI 메시지 추가
      const messagesWithAi = [...updatedMessages, aiMessage];
      setMessages(messagesWithAi);

      // 스트리밍으로 응답 받기 (실시간 출력)
      let streamedResponse = '';
      await generateChatResponseStream(chatSession, input, (chunk) => {
        streamedResponse += chunk;
        // AI 메시지 내용 실시간 업데이트
        setMessages(prev => prev.map(msg => 
          msg.id === aiMessageId 
            ? { ...msg, content: streamedResponse }
            : msg
        ));
      });

      // 최종 메시지 설정
      const finalAiMessage: Message = {
        ...aiMessage,
        content: streamedResponse
      };

      const finalMessages = [...updatedMessages, finalAiMessage];
      setMessages(finalMessages);
      
      // 세션 최종 업데이트
      const finalSessions = sessions.map(session => {
        if (session.id === currentSessionId) {
          return { ...session, messages: finalMessages };
        }
        return session;
      });
      setSessions(finalSessions);
      saveSessions(finalSessions);
      
      // 채팅 세션 업데이트
      setChatSession(prev => [
        ...prev,
        { role: 'user', parts: input },
        { role: 'model', parts: streamedResponse }
      ]);
      
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: "죄송합니다. 오류가 발생하여 답변을 생성할 수 없습니다.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    loading,
    sendMessage,
    persona,
    sessions,
    currentSessionId,
    setCurrentSessionId,
    createNewSession,
    deleteSession
  };
};
