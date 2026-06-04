import { useState, useEffect } from 'react';
import { generateTextStream } from '../../services/gemini';
import { TEAM_CULTURE_LEARNING_PROMPT, PERSONA_SUMMARY_PROMPT } from './prompts';

export interface PersonaAnswers {
  [key: string]: string | undefined;
  nickname?: string;
  knowledge?: string;
  skill?: string;
  attitude?: string;
  values?: string;
  character?: string;
  experience?: string;
}

export const useCulture = () => {
  const [step, setStep] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [personaAnswers, setPersonaAnswers] = useState<PersonaAnswers>({});
  const [aiResponse, setAiResponse] = useState('');
  const [aiAnalysis, setAiAnalysis] = useState('');

  // Load saved data
  useEffect(() => {
    const savedData = localStorage.getItem('culture_data');
    if (savedData) {
      try {
        const parsed = JSON.parse(savedData);
        if (parsed.personaAnswers) {
          setPersonaAnswers(parsed.personaAnswers);
        }
        if (parsed.aiResponse) {
          setAiResponse(parsed.aiResponse);
        }
        if (parsed.aiAnalysis) {
          setAiAnalysis(parsed.aiAnalysis);
        }
        if (parsed.aiResponse || parsed.aiAnalysis) {
          setStep(2);
        }
      } catch (e) {
        console.error('Failed to parse culture data:', e);
      }
    }
  }, []);

  // 페르소나 답변 업데이트
  const setPersonaAnswer = (id: string, value: string) => {
    setPersonaAnswers(prev => ({
      ...prev,
      [id]: value
    }));
  };

  // 팀 문화 학습 및 해석 (Step 1 -> Step 2)
  const learnCulture = async () => {
    const hasAnswers = Object.values(personaAnswers).some(v => v && v.trim());
    if (!hasAnswers) return;
    
    setLoading(true);
    // 스트리밍 시작 전에 응답 초기화하고 바로 step 2로 전환
    setAiResponse('');
    setAiAnalysis('');
    setStep(2);

    try {
      // 1. 팀 문화 학습 프롬프트 생성
      const cultureText = Object.entries(personaAnswers)
        .filter(([, value]) => value && value.trim())
        .map(([key, value]) => {
          const labels: Record<string, string> = {
            nickname: 'AI 팀원 애칭',
            knowledge: '핵심 지식',
            skill: '필요한 스킬',
            attitude: '필요한 태도',
            values: '기아 가치 우선순위',
            character: '캐릭터',
            experience: '경력 및 경험'
          };
          return `${labels[key] || key}: ${value}`;
        })
        .join('\n');

      const learningPrompt = TEAM_CULTURE_LEARNING_PROMPT.replace('{cultureText}', cultureText);
      // 2. 페르소나 요약 프롬프트 생성
      const summaryPrompt = PERSONA_SUMMARY_PROMPT.replace('{cultureText}', cultureText);

      // 스트리밍으로 응답 받기 (실시간 출력)
      let learningResponse = '';
      let summaryResponse = '';

      // 첫 번째 응답 스트리밍 (팀 문화 학습) - 실시간으로 화면에 표시됨
      await generateTextStream(learningPrompt, (chunk) => {
        learningResponse += chunk;
        setAiResponse(learningResponse);
      });

      // 두 번째 응답 스트리밍 (페르소나 요약) - 실시간으로 화면에 표시됨
      await generateTextStream(summaryPrompt, (chunk) => {
        summaryResponse += chunk;
        setAiAnalysis(summaryResponse);
      });
      
      // Save to localStorage (스트리밍 완료 후 최종 값 저장)
      const savedData = localStorage.getItem('culture_data');
      const existingData = savedData ? JSON.parse(savedData) : {};
      localStorage.setItem('culture_data', JSON.stringify({
        ...existingData,
        personaAnswers: personaAnswers,
        aiResponse: learningResponse,
        aiAnalysis: summaryResponse
      }));
    } catch (error) {
      console.error("팀 문화 학습 실패:", error);
      alert("팀 문화 학습 중 오류가 발생했습니다. 다시 시도해주세요.");
      setStep(1); // 에러 시 다시 step 1로
    } finally {
      setLoading(false);
    }
  };

  return {
    step,
    setStep,
    loading,
    personaAnswers,
    setPersonaAnswer,
    aiResponse,
    aiAnalysis,
    learnCulture
  };
};

