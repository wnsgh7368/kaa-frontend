import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, Bot, Users, BookOpen, TrendingUp, MessageSquare, ChevronLeft, ChevronRight, UserCircle } from 'lucide-react';
import { useCulture } from './useCulture';
import Sidebar from '../../components/Sidebar';
import { courses } from '../../data/courses';
import { StreamingText, WaveLoadingText } from '../../components/StreamingText';

// Mock Data: KIA Info
const KIA_INFO = {
  mission: "Movement that inspires",
  vision: "Sustainable Mobility Solutions Provider",
  coreValues: [
    {
      id: 'customer',
      label: '사람을 생각합니다',
      desc: '작은 행동이 모여 큰 변화를 만드는 것을 알기에 존중과 공감을 바탕으로 동료와 고객, 그리고 세상을 이끌어 나갑니다. 공정하고 포용적이며 지속가능한 세상을 만들기 위해 절대 타협하지 않고 책임을 다 합니다.',
      icon: '/assets/1.png',
      actions: [
        '우리는 개인의 배경, 문화, 정체성을 존중하고 있는 그대로의 모습으로 일할 수 있도록 서로를 배려합니다.',
        '우리는 개인의 성공이나 일시적 성과가 아닌 동료, 고객, 세상을 위한 더 나은 결정을 내립니다.',
        '우리는 동료, 고객, 세상에 긍정적 영향을 주는 명확하고 실현가능한 목표를 세웁니다.'
      ]
    },
    {
      id: 'boldness',
      label: '함께, 더 멀리 나아갑니다',
      desc: '공동의 목표로 하나된 우리는 다양한 관점을 존중하며 함께 일합니다. 토론을 즐기며, 서로에게 영감을 주고, 기쁨을 나누면서 함께 더 멀리 나아갑니다.',
      icon: '/assets/2.png',
      actions: [
        '우리는 공동의 목표를 달성하기 위해 팀과 지역의 경계를 넘어 함께 일합니다.',
        '우리는 적극적으로 조언을 구하고, 다른 의견에 귀를 기울이며, 서로의 생각에 건설적으로 도전합니다.',
        '우리는 최종 결과뿐만 아니라 과정도 인정하고 축하합니다.'
      ]
    },
    {
      id: 'collaboration',
      label: '서로에게 힘을 실어줍니다',
      desc: '서로에 대한 신뢰는 책임감을 갖고 약속을 지키게 하는 힘을 줍니다. 상호 합의된 책임 안에서 우리는 자유롭게 행동합니다.',
      icon: '/assets/3.png',
      actions: [
        '우리는 일을 시작하기 전에 합의된 목표를 설정하고, 이를 달성할 수 있도록 서로 믿고 응원합니다.',
        '우리는 서로에게 솔직하고, 투명하게 정보를 공유합니다.',
        '우리는 약속에 책임을 집니다.'
      ]
    },
    {
      id: 'people',
      label: '과감히 한계에 도전합니다',
      desc: '대담하게, 호기심을 가지고, 창의적으로 세상이 나아갈 새로운 방향을 제시합니다. 현실에 안주하기보다 위험을 감수하고 실패를 통해 배울 수 있다는 생각으로 끊임없이 관습에 도전합니다.',
      icon: '/assets/4.png',
      actions: [
        '우리는 끊임없이 질문하며, 매일 배우고 성장합니다.',
        '우리는 위험요인을 분석하고 예측하며 이를 기꺼이 감수하고, 실패를 배움의 기회로 활용합니다.',
        '우리는 새로운 해결책을 찾기 위해 명확한 목적을 가지고 대담하게 현실에 도전합니다.'
      ]
    },
    {
      id: 'sustainability',
      label: '어제보다 더 나은 오늘을 추구합니다',
      desc: '크게 생각하고 지속적으로 개선해 나갑니다. 고객의 기대를 넘어 민첩하게 대응하며, 걸림돌이 되는 업무방식은 단순하게 합니다.',
      icon: '/assets/5.png',
      actions: [
        '우리는 항상 고객의 입장에서 생각하며, 고객의 니즈를 충족하고 불편함을 해소하기 위해 끊임없이 노력합니다.',
        '우리는 품질과 생산성을 높이기 위해 업무의 우선순위를 정하고 일하는 방식을 단순하게 합니다.',
        '우리는 데이터와 우리의 생각을 균형 있게 고려하여 최적의 판단을 내리고 신속하게 실행합니다.'
      ]
    }
  ]
};

// 페르소나 설정 질문
const PERSONA_QUESTIONS = [
  {
    id: 'nickname',
    label: 'AI 팀원 이름',
    question: 'AI 팀원의 이름을 정해주세요.',
    icon: <UserCircle size={20} />,
    placeholder: '예) 기아봇, KVO봇 등 팀에서 부를 이름을 입력하세요'
  },
  {
    id: 'total_skill',
    label: '지식/스킬/태도',
    question: '우리 팀 신규입사자로서 필요한 지식/스킬/태도는 무엇인가요?',
    icon: <BookOpen size={20} />,
    placeholder: '예) 제조 도메인 이해도, 트러블슈팅 및 위기관리, 글로벌 협업 마인드...'
  },
  {
    id: 'character',
    label: '캐릭터',
    question: 'AI 팀원의 캐릭터를 설정해주세요.',
    icon: <MessageSquare size={20} />,
    placeholder: '예) 친절하고 상냥한 말투를 유지하되, 데이터에 근거해서 일하는 직원'
  }
];

const CulturePage = () => {
  const navigate = useNavigate();
  const topRef = useRef<HTMLDivElement>(null);
  const [currentValueIndex, setCurrentValueIndex] = useState(0);

  // Custom Hook 사용
  const {
    step,
    setStep,
    loading,
    personaAnswers,
    setPersonaAnswer,
    aiResponse,
    aiAnalysis,
    learnCulture
  } = useCulture();

  // Scroll to top on step change
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [step]);

  const handlePrevValue = () => {
    setCurrentValueIndex((prev: number) => (prev === 0 ? KIA_INFO.coreValues.length - 1 : prev - 1));
  };

  const handleNextValue = () => {
    setCurrentValueIndex((prev: number) => (prev === KIA_INFO.coreValues.length - 1 ? 0 : prev + 1));
  };


  return (
    <div className="min-h-screen bg-main text-point font-sans relative transition-colors duration-500">
      <Sidebar
        activeSection={1}
        courses={courses}
        onMenuClick={() => navigate('/results')}
        currentPageId={1}
      />
      <div className="ml-64 min-h-screen">
        <div ref={topRef} />
        {/* Background Decor */}
        <div className="fixed top-[20%] left-[-10%] w-[500px] h-[500px] bg-point/5 rounded-full blur-[120px] pointer-events-none" />

        {/* Header */}
        <header className="fixed top-0 left-64 right-0 z-50 px-6 py-4 flex items-center justify-between border-b border-point/10 bg-main/80 backdrop-blur-md transition-colors duration-500">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/main')} className="hover:text-point/70 transition-colors">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold">01. 페르소나 설정</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-sm text-point/50">
              <span className={step === 1 ? "text-point font-bold" : ""}>1.페르소나 설정</span> &gt;
              <span className={step === 2 ? "text-point font-bold" : ""}>2.설정 결과</span>
            </div>
          </div>
        </header>

        <main className="pt-24 pb-12 px-4 md:px-8 max-w-5xl mx-auto min-h-screen flex flex-col">

          {/* Pre-loaded KIA Values Section */}
          <section className="mb-12">
            {/* Title */}
            <h2 className="text-center text-2xl font-bold text-point mb-8 tracking-wide">
              기아의 가치와 행동
            </h2>

            {/* Core Values Slider */}
            <div className="relative">
              <div className="flex items-start justify-between gap-4">
                {/* Prev Button */}
                <button
                  onClick={handlePrevValue}
                  className="p-3 rounded-full hover:bg-point/5 transition-all shrink-0 group mt-24"
                >
                  <ChevronLeft size={28} className="text-point/40 group-hover:text-point transition-colors" />
                </button>

                {/* Content Area */}
                <div className="flex-1 overflow-hidden">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={currentValueIndex}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -30 }}
                      transition={{ duration: 0.25, ease: "easeOut" }}
                      className="w-full"
                    >
                      {/* Header: Icon & Title */}
                      <div className="flex flex-col items-center text-center mb-8">
                        <div className="w-16 h-16 flex items-center justify-center mb-4">
                          <img
                            src={KIA_INFO.coreValues[currentValueIndex].icon}
                            alt={KIA_INFO.coreValues[currentValueIndex].label}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                              (e.currentTarget.nextElementSibling as HTMLElement)?.classList.remove('hidden');
                            }}
                          />
                          <Sparkles size={40} className="text-point/30 hidden" />
                        </div>
                        <h3 className="text-2xl md:text-3xl font-bold text-point tracking-tight">
                          {KIA_INFO.coreValues[currentValueIndex].label}
                        </h3>
                      </div>

                      {/* Two Column Layout: 가치 & 행동 */}
                      <div className="grid md:grid-cols-2 gap-6 min-h-[280px]">
                        {/* 가치 Section */}
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-xs font-bold text-point/50 tracking-widest uppercase px-3 py-1 border border-point/20 rounded-full">
                              가치
                            </span>
                          </div>
                          <p className="text-base md:text-lg leading-relaxed text-point/80 font-light pl-1">
                            {KIA_INFO.coreValues[currentValueIndex].desc}
                          </p>
                        </div>

                        {/* 행동 Section */}
                        <div className="relative">
                          <div className="flex items-center gap-2 mb-4">
                            <span className="text-xs font-bold text-point/50 tracking-widest uppercase px-3 py-1 border border-point/20 rounded-full">
                              행동
                            </span>
                          </div>
                          <ul className="space-y-3 pl-1">
                            {KIA_INFO.coreValues[currentValueIndex].actions.map((action, idx) => (
                              <li key={idx} className="flex items-baseline gap-3 text-base leading-relaxed text-point/80 font-light">
                                <span className="text-point/40 shrink-0">•</span>
                                <span>{action}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>

                {/* Next Button */}
                <button
                  onClick={handleNextValue}
                  className="p-3 rounded-full hover:bg-point/5 transition-all shrink-0 group mt-24"
                >
                  <ChevronRight size={28} className="text-point/40 group-hover:text-point transition-colors" />
                </button>
              </div>

              {/* Dots Indicator */}
              <div className="flex justify-center gap-2 mt-8">
                {KIA_INFO.coreValues.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setCurrentValueIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${idx === currentValueIndex
                      ? 'bg-point w-8'
                      : 'bg-point/20 w-1.5 hover:bg-point/40'
                      }`}
                  />
                ))}
              </div>
            </div>
          </section>

          <AnimatePresence mode="wait">
            {/* Step 1: 페르소나 설정 질문 입력 */}
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="flex-1"
              >
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Users className="text-point" /> AI 팀원 페르소나 설정
                </h2>
                <p className="text-point/60 mb-8 text-lg">
                  아래 {PERSONA_QUESTIONS.length}가지 질문에 답변해주시면, AI가 이를 학습하여 페르소나를 설정합니다.
                </p>

                <div className="space-y-6 mb-8">
                  {PERSONA_QUESTIONS.map((q, idx) => (
                    <div key={q.id} className="bg-sub p-6 rounded-2xl border border-point/10 shadow-lg">
                      <div className="flex items-start gap-4 mb-4">
                        <div className="w-10 h-10 bg-point/10 rounded-full flex items-center justify-center shrink-0 text-point">
                          {q.icon}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-xs font-bold text-point/50 uppercase tracking-wider">{q.label}</span>
                            <span className="text-xs text-point/40">질문 {idx + 1}/{PERSONA_QUESTIONS.length}</span>
                          </div>
                          <h3 className="text-lg font-bold text-point mb-3">{q.question}</h3>
                          <textarea
                            value={personaAnswers[q.id] || ''}
                            onChange={(e) => setPersonaAnswer(q.id, e.target.value)}
                            placeholder={q.placeholder}
                            className="w-full bg-main p-4 rounded-xl border border-point/20 focus:border-point focus:ring-1 focus:ring-point text-base resize-none min-h-[100px] transition-colors"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end">
                  <button
                    onClick={learnCulture}
                    disabled={!Object.values(personaAnswers).some(v => v && v.trim()) || loading}
                    className="px-8 py-4 bg-point text-main rounded-xl font-bold text-lg hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg transition-all"
                  >
                    {loading ? <Sparkles className="animate-spin" /> : <Sparkles />}
                    페르소나 설정하기
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: AI 페르소나 설정 완료 */}
            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex-1"
              >
                <h2 className="text-3xl font-bold mb-4 flex items-center gap-3">
                  <Bot className="text-point" /> AI 페르소나 설정 완료
                </h2>
                <p className="text-point/60 mb-8 text-lg">
                  AI 페르소나가 설정되었습니다. 이제 다른 모든 메뉴에서 이 페르소나를 기반으로 답변을 생성합니다.
                </p>

                {/* AI 학습 답변 */}
                <div className="bg-sub p-8 rounded-2xl border border-point/10 shadow-lg mb-6 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-point" />
                  <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                    <Sparkles className="text-point" /> AI 학습 답변
                  </h3>
                  <div className="prose prose-invert max-w-none text-lg leading-relaxed whitespace-pre-wrap text-point">
                    {loading && !aiResponse ? (
                      <WaveLoadingText text="응답 생성중" />
                    ) : (
                      <StreamingText
                        text={aiResponse}
                        isStreaming={loading && !aiAnalysis}
                        speed={10}
                      />
                    )}
                  </div>
                </div>

                {/* AI 페르소나 요약 */}
                {(aiAnalysis || (loading && aiResponse)) && (
                  <div className="bg-sub p-8 rounded-2xl border border-point/10 shadow-lg mb-8 relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-1 h-full bg-point" />
                    <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <TrendingUp className="text-point" /> 설정된 AI 페르소나 요약
                    </h3>
                    <div className="prose prose-invert max-w-none text-lg leading-relaxed whitespace-pre-wrap text-point">
                      {loading && aiResponse && !aiAnalysis ? (
                        <WaveLoadingText text="응답 생성중" />
                      ) : (
                        <StreamingText
                          text={aiAnalysis}
                          isStreaming={loading}
                          speed={10}
                        />
                      )}
                    </div>
                  </div>
                )}

                <div className="flex justify-center gap-4">
                  <button
                    onClick={() => {
                      setStep(1);
                    }}
                    className="px-8 py-4 bg-sub text-point border border-point/20 rounded-xl font-bold hover:bg-point/5 transition-colors flex items-center gap-2"
                  >
                    <ArrowLeft /> 다시 작성하기
                  </button>
                  <button
                    onClick={() => navigate('/main')}
                    className="px-8 py-4 bg-point text-main rounded-xl font-bold hover:opacity-90 transition-colors flex items-center gap-2"
                  >
                    메인으로 돌아가기 <ArrowLeft className="rotate-180" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
};

export default CulturePage;

