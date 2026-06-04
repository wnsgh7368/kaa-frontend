import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Bot, AlertCircle, RefreshCw, FileText, Trash2, Star, Clock } from 'lucide-react';
import { useOJTSatisfaction, OJT_INPUT_LABELS, type OJTInputs } from './useOJTSatisfaction';
import Sidebar from '../../components/Sidebar';
import { courses } from '../../data/courses';
import { StreamingText, WaveLoadingText } from '../../components/StreamingText';

const OJTSatisfactionPage = () => {
  const navigate = useNavigate();
  const feedbackRef = useRef<HTMLDivElement>(null);

  const {
    loading,
    ojtInputs,
    setOjtInput,
    feedback,
    persona,
    feedbackHistory,
    generateFeedback,
    deleteFeedback,
    resetFeedback,
    loadFeedbackFromHistory,
    hasAnyOjtInput
  } = useOJTSatisfaction();

  // 소감 생성 후 스크롤
  useEffect(() => {
    if (feedback) {
      feedbackRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [feedback]);

  // 날짜 포맷팅
  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString('ko-KR', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="h-screen overflow-hidden bg-main text-point font-sans relative transition-colors duration-500">
      <Sidebar
        activeSection={2}
        courses={courses}
        onMenuClick={() => navigate('/results')}
        currentPageId={2}
      />
      <div className="ml-64 h-screen flex flex-col overflow-hidden">
        {/* Background Decor */}
        <div className="fixed top-[-10%] right-[-20%] w-[700px] h-[700px] bg-point/5 rounded-full blur-[120px] pointer-events-none" />

        {/* Header */}
        <header className="flex-none h-16 px-6 flex items-center justify-between border-b border-point/10 bg-main/80 backdrop-blur-md transition-colors duration-500 z-10">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/main')} className="hover:text-point/70 transition-colors">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold">02. AI 팀원 OJT</h1>
          </div>
        </header>

        {/* Content Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Content Area */}
          <main className="flex-1 flex flex-col overflow-hidden border-r border-point/10">
            {!persona.hasPersona ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex-1 flex flex-col items-center justify-center text-center p-8 overflow-y-auto"
              >
                <div className="w-20 h-20 bg-point/10 rounded-full flex items-center justify-center mb-6">
                  <AlertCircle size={40} className="text-point" />
                </div>
                <h2 className="text-2xl font-bold mb-4">AI 페르소나가 설정되지 않았습니다</h2>
                <p className="text-point/60 mb-8 max-w-md">
                  01. 페르소나 설정 단계를 선행해주세요.<br />
                  그 후에 AI 팀원 OJT 소감을 받을 수 있습니다.
                </p>
                <button
                  onClick={() => navigate('/culture')}
                  className="px-8 py-4 bg-point text-main rounded-xl font-bold text-lg hover:opacity-90 transition-all flex items-center gap-2"
                >
                  01. 페르소나 설정으로 이동하기 <ArrowLeft className="rotate-180" />
                </button>
              </motion.div>
            ) : (
              <div className="flex-1 overflow-y-auto p-4 md:p-8">
                <div className="max-w-4xl mx-auto">
                  {/* Persona Info Banner */}
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-sub p-4 rounded-xl border border-point/10 mb-8 flex items-center gap-4 shadow-sm"
                  >
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center shrink-0">
                      <Bot size={24} className="text-point" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg truncate">
                          {persona.nickname || 'AI 팀원'}
                        </span>
                        <span className="text-xs bg-point/10 px-2 py-0.5 rounded text-point/70">OJT 학습 중</span>
                      </div>
                      <p className="text-sm text-point/50 truncate">
                        {persona.character || '기아 행동가치를 내재화한 AI 동료'}
                      </p>
                    </div>
                  </motion.div>

                  {/* OJT Input Section - 카테고리별 입력 */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-sub p-6 rounded-2xl border border-point/10 shadow-lg mb-6"
                  >
                    <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                      <FileText className="text-point" /> OJT 자료 작성
                    </h2>
                    <p className="text-point/60 mb-6 text-sm">
                      AI 팀원이 빠르게 적응할 수 있도록 아래 항목을 입력해주세요. 한 가지 이상만 입력해도 됩니다.
                    </p>

                    <div className="space-y-5">
                      {(Object.keys(OJT_INPUT_LABELS) as (keyof OJTInputs)[]).map((key) => (
                        <div key={key} className="bg-main/50 rounded-xl border border-point/10 overflow-hidden">
                          <div className="px-4 py-2 border-b border-point/10 bg-point/5">
                            <span className="text-sm font-bold text-point">{OJT_INPUT_LABELS[key]}</span>
                          </div>
                          <textarea
                            value={ojtInputs[key]}
                            onChange={(e) => setOjtInput(key, e.target.value)}

                            placeholder={
                              key === 'teamGoal' ? '분기별 품질 불량 제로 달성, 고객 만족도 1위 유지...' :
                                key === 'mainTasks' ? '일일 점검, 불량 분석... (사내 보안에 따라 주요한 정보는 작성에 주의해주세요)' :
                                  key === 'teamValues' ? "'사람을 생각합니다’가 중요해. 그 이유는..." :
                                    '세션 1에서 작성한 팀원 소개서 등..'
                            }
                            className="w-full bg-transparent p-4 text-base resize-none min-h-[100px] focus:outline-none focus:ring-0 border-0 placeholder:text-point/30 text-point"
                            disabled={loading}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex justify-end items-center mt-6">
                      <div className="flex gap-2">
                        {feedback && (
                          <button
                            onClick={resetFeedback}
                            className="px-4 py-2 bg-sub text-point border border-point/20 rounded-lg font-medium hover:bg-point/5 transition-all flex items-center gap-2"
                          >
                            <RefreshCw size={16} /> 새로 작성
                          </button>
                        )}
                        <button
                          onClick={generateFeedback}
                          disabled={!hasAnyOjtInput(ojtInputs) || loading}
                          className="px-6 py-2 bg-point text-main rounded-lg font-bold hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-2"
                        >
                          {loading ? <RefreshCw className="animate-spin" size={16} /> : <Send size={16} />}
                          OJT 시작하기
                        </button>
                      </div>
                    </div>
                  </motion.div>

                  {/* Feedback Display - 스트리밍 중에도 실시간으로 표시 */}
                  <AnimatePresence>
                    {(feedback || loading) && (
                      <motion.div
                        ref={feedbackRef}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        className="bg-sub p-6 rounded-2xl border border-point/10 shadow-lg relative overflow-hidden"
                      >
                        <div className="absolute top-0 left-0 w-1 h-full bg-point" />
                        <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
                          <Star className="text-point" /> AI 팀원의 OJT 소감
                        </h3>
                        <div className="prose prose-invert max-w-none text-base leading-relaxed whitespace-pre-wrap text-point">
                          {loading && !feedback ? (
                            <WaveLoadingText text="응답 생성중" />
                          ) : (
                            <StreamingText
                              text={feedback}
                              isStreaming={loading}
                              speed={10}
                            />
                          )}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            )}
          </main>

          {/* Right Sidebar - History */}
          <aside className="w-80 bg-sub border-l border-point/10 flex flex-col transition-all duration-300">
            <div className="p-4 border-b border-point/10">
              <h3 className="font-bold text-lg flex items-center gap-2">
                <Clock size={18} /> 소감 히스토리
              </h3>
            </div>

            <div className="flex-1 overflow-y-auto p-2">
              <div className="space-y-2">
                {feedbackHistory.map((item) => (
                  <div
                    key={item.id}
                    className="group p-3 rounded-lg bg-main/50 border border-point/10 hover:border-point/20 transition-all cursor-pointer"
                    onClick={() => loadFeedbackFromHistory(item)}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="text-sm font-medium text-point line-clamp-2">
                        {item.content.length > 50 ? item.content.substring(0, 50) + '...' : item.content}
                      </p>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteFeedback(item.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-500/10 hover:text-red-500 rounded transition-all shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <p className="text-xs text-point/40">
                      {formatDate(item.createdAt)}
                    </p>
                  </div>
                ))}
                {feedbackHistory.length === 0 && (
                  <div className="text-center py-8 text-point/40 text-sm">
                    아직 소감기록이 없습니다.
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default OJTSatisfactionPage;
