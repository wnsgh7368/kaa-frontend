import { useState, useEffect } from 'react';
import { generateTextStream } from '../../services/gemini';
import { OJT_SATISFACTION_PROMPT } from './prompts';

export interface PersonaData {
  hasPersona: boolean;
  nickname?: string;
  knowledge?: string;
  skill?: string;
  attitude?: string;
  character?: string;
  experience?: string;
  aiResponse?: string; // 1에서 AI가 생성한 학습 답변
}

/** OJT 입력 카테고리 */
export interface OJTInputs {
  teamGoal: string;      // 팀 목표
  mainTasks: string;     // 팀 주요 업무
  teamValues: string;    // 우리팀에서 가장 중요한 가치와 그 이유
  tips: string;          // 팀원 소개 정보
}

export const OJT_INPUT_LABELS: Record<keyof OJTInputs, string> = {
  teamGoal: '팀 목표',
  mainTasks: '팀 주요 업무',
  teamValues: '우리팀에서 가장 중요한 가치와 그 이유',
  tips: '팀원 소개 정보'
};

const emptyOjtInputs: OJTInputs = {
  teamGoal: '',
  mainTasks: '',
  teamValues: '',
  tips: ''
};

export interface OJTFeedback {
  id: string;
  content: string;       // 요약/표시용 통합 텍스트
  feedback: string;
  createdAt: Date;
  inputs?: OJTInputs;    // 카테고리별 입력 (복원용)
}

export const useOJTSatisfaction = () => {
  const [loading, setLoading] = useState(false);
  const [ojtInputs, setOjtInputs] = useState<OJTInputs>(emptyOjtInputs);
  const [feedback, setFeedback] = useState('');
  const [persona, setPersona] = useState<PersonaData>({ hasPersona: false });
  const [feedbackHistory, setFeedbackHistory] = useState<OJTFeedback[]>([]);

  // 초기 로드: 페르소나 데이터 및 소감 히스토리 가져오기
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

    // 소감 히스토리 로드
    const savedFeedbacks = localStorage.getItem('ojt_feedbacks');
    if (savedFeedbacks) {
      try {
        const parsedFeedbacks = JSON.parse(savedFeedbacks).map((f: any) => ({
          ...f,
          createdAt: new Date(f.createdAt || f.timestamp) // 기존 timestamp도 호환
        }));
        setFeedbackHistory(parsedFeedbacks);
      } catch (e) {
        console.error('Failed to parse OJT 소감:', e);
      }
    }
  }, []);

  // 카테고리 입력을 하나의 텍스트로 합침 (프롬프트/표시용)
  const getCombinedOjtContent = (inputs: OJTInputs): string => {
    const parts: string[] = [];
    if (inputs.teamGoal.trim()) parts.push(`[팀 목표]\n${inputs.teamGoal.trim()}`);
    if (inputs.mainTasks.trim()) parts.push(`[팀 주요 업무]\n${inputs.mainTasks.trim()}`);
    if (inputs.teamValues.trim()) parts.push(`[우리팀에서 가장 중요한 가치와 그 이유]\n${inputs.teamValues.trim()}`);
    if (inputs.tips.trim()) parts.push(`[팀원 소개 정보]\n${inputs.tips.trim()}`);
    return parts.join('\n\n');
  };

  const hasAnyOjtInput = (inputs: OJTInputs) =>
    inputs.teamGoal.trim() || inputs.mainTasks.trim() || inputs.teamValues.trim() || inputs.tips.trim();

  // 소감 생성
  const generateFeedback = async () => {
    if (!hasAnyOjtInput(ojtInputs) || loading) return;

    setLoading(true);
    setFeedback('');

    const combinedContent = getCombinedOjtContent(ojtInputs);

    try {
      // 페르소나 텍스트 생성
      const personaParts: string[] = [];
      if (persona.nickname) personaParts.push(`AI 팀원 애칭: ${persona.nickname}`);
      if (persona.knowledge) personaParts.push(`핵심 지식: ${persona.knowledge}`);
      if (persona.skill) personaParts.push(`필요한 스킬: ${persona.skill}`);
      if (persona.attitude) personaParts.push(`필요한 태도: ${persona.attitude}`);
      if (persona.character) personaParts.push(`캐릭터: ${persona.character}`);
      if (persona.experience) personaParts.push(`경력 및 경험: ${persona.experience}`);

      const personaText = personaParts.length > 0
        ? personaParts.join('\n')
        : '페르소나가 설정되지 않았습니다.';

      // 1에서 AI가 생성한 학습 답변
      const aiLearningResponse = persona.aiResponse || '(학습된 내용 없음)';

      // 프롬프트 생성
      const prompt = OJT_SATISFACTION_PROMPT
        .replace('{personaText}', personaText)
        .replace('{aiLearningResponse}', aiLearningResponse)
        .replace('{ojtContent}', combinedContent);

      // 스트리밍으로 응답 받기 (실시간 출력)
      let streamedResponse = '';
      await generateTextStream(prompt, (chunk) => {
        streamedResponse += chunk;
        setFeedback(streamedResponse);
      });

      // 히스토리에 저장 (스트리밍 완료 후)
      const newFeedback: OJTFeedback = {
        id: Date.now().toString(),
        content: combinedContent,
        feedback: streamedResponse,
        createdAt: new Date(),
        inputs: { ...ojtInputs }
      };

      const updatedHistory = [newFeedback, ...feedbackHistory];
      setFeedbackHistory(updatedHistory);
      localStorage.setItem('ojt_feedbacks', JSON.stringify(updatedHistory));

    } catch (error) {
      console.error('OJT 소감 생성 실패:', error);
      setFeedback('소감 생성 중 오류가 발생했습니다. 다시 시도해주세요.');
    } finally {
      setLoading(false);
    }
  };

  // 소감 삭제
  const deleteFeedback = (id: string) => {
    const updatedHistory = feedbackHistory.filter(f => f.id !== id);
    setFeedbackHistory(updatedHistory);
    localStorage.setItem('ojt_feedbacks', JSON.stringify(updatedHistory));
  };

  // 새 소감 작성
  const resetFeedback = () => {
    setOjtInputs(emptyOjtInputs);
    setFeedback('');
  };

  // 히스토리에서 소감 불러오기
  const loadFeedbackFromHistory = (item: OJTFeedback) => {
    if (item.inputs) {
      setOjtInputs(item.inputs);
    } else {
      // 이전 형식: content가 단일 문자열
      setOjtInputs({ ...emptyOjtInputs, teamGoal: item.content });
    }
    setFeedback(item.feedback);
  };

  const setOjtInput = (key: keyof OJTInputs, value: string) => {
    setOjtInputs(prev => ({ ...prev, [key]: value }));
  };

  return {
    loading,
    ojtInputs,
    setOjtInput,
    feedback,
    setFeedback,
    persona,
    feedbackHistory,
    generateFeedback,
    deleteFeedback,
    resetFeedback,
    loadFeedbackFromHistory,
    hasAnyOjtInput
  };
};
