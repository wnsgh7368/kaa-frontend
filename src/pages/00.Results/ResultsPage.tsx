import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Copy, Check, FileText, Sparkles, ClipboardList, Trash2, AlertTriangle, Gamepad2, GraduationCap } from 'lucide-react';
import type { ChatSession } from '../02.PromptLab/usePromptLab';
import type { SynapseSession } from '../03.SynapseGame/SynapseGamePage';

interface CultureData {
  personaAnswers?: {
    nickname?: string;
    knowledge?: string;
    skill?: string;
    attitude?: string;
    values?: string;
    character?: string;
    experience?: string;
  };
  aiResponse?: string;
  aiAnalysis?: string;
}

interface OJTFeedback {
  id: string;
  content: string;
  feedback: string;
  createdAt: Date;
}

interface DeleteModalState {
  isOpen: boolean;
  moduleId: number | null;
  moduleName: string;
}

const ResultsPage = () => {
  const navigate = useNavigate();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [deleteModal, setDeleteModal] = useState<DeleteModalState>({ isOpen: false, moduleId: null, moduleName: '' });

  // Load all data from localStorage
  const [cultureData, setCultureData] = useState<CultureData | null>(null);
  const [ojtHistory, setOjtHistory] = useState<OJTFeedback[]>([]);
  const [promptHistory, setPromptHistory] = useState<ChatSession[]>([]);
  const [synapseHistory, setSynapseHistory] = useState<SynapseSession[]>([]);

  const loadData = () => {
    // Load Culture Data (1)
    const savedCulture = localStorage.getItem('culture_data');
    if (savedCulture) {
      try {
        setCultureData(JSON.parse(savedCulture));
      } catch (e) {
        console.error('Failed to parse culture data:', e);
      }
    } else {
      setCultureData(null);
    }

    // Load OJT Feedbacks (2)
    const savedOJT = localStorage.getItem('ojt_feedbacks');
    if (savedOJT) {
      try {
        const parsed = JSON.parse(savedOJT);
        setOjtHistory(parsed);
      } catch (e) {
        console.error('Failed to parse OJT feedbacks:', e);
      }
    } else {
      setOjtHistory([]);
    }

    // Load Chat Sessions (3)
    const savedSessions = localStorage.getItem('chat_sessions');
    if (savedSessions) {
      try {
        const parsed = JSON.parse(savedSessions);
        setPromptHistory(parsed);
      } catch (e) {
        console.error('Failed to parse chat sessions:', e);
      }
    } else {
      setPromptHistory([]);
    }

    // Load Synapse Sessions (4)
    const savedSynapse = localStorage.getItem('synapse_sessions');
    if (savedSynapse) {
      try {
        const parsed = JSON.parse(savedSynapse);
        setSynapseHistory(parsed);
      } catch (e) {
        console.error('Failed to parse synapse sessions:', e);
      }
    } else {
      setSynapseHistory([]);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const openDeleteModal = (moduleId: number, moduleName: string) => {
    setDeleteModal({ isOpen: true, moduleId, moduleName });
  };

  const closeDeleteModal = () => {
    setDeleteModal({ isOpen: false, moduleId: null, moduleName: '' });
  };

  const handleDelete = () => {
    if (deleteModal.moduleId === 1) {
      localStorage.removeItem('culture_data');
      setCultureData(null);
    } else if (deleteModal.moduleId === 2) {
      localStorage.removeItem('ojt_feedbacks');
      setOjtHistory([]);
    } else if (deleteModal.moduleId === 3) {
      localStorage.removeItem('chat_sessions');
      setPromptHistory([]);
    } else if (deleteModal.moduleId === 4) {
      localStorage.removeItem('synapse_sessions');
      setSynapseHistory([]);
    }
    closeDeleteModal();
  };

  const copyAllResults = () => {
    let allText = '=== KIA AI EDU 활동 결과물 ===\n\n';

    // 1: Culture Data
    if (cultureData) {
      allText += '【01. 페르소나 설정】\n';
      if (cultureData.personaAnswers) {
        const answers = cultureData.personaAnswers;
        if (answers.nickname) allText += `AI 팀원 애칭: ${answers.nickname}\n`;
        if (answers.knowledge) allText += `핵심 지식: ${answers.knowledge}\n`;
        if (answers.skill) allText += `필요한 스킬: ${answers.skill}\n`;
        if (answers.attitude) allText += `필요한 태도: ${answers.attitude}\n`;
        if (answers.values) allText += `기아 가치 우선순위: ${answers.values}\n`;
        if (answers.character) allText += `캐릭터: ${answers.character}\n`;
        if (answers.experience) allText += `경력 및 경험: ${answers.experience}\n`;
      }
      if (cultureData.aiResponse) {
        allText += `AI 학습 답변: ${cultureData.aiResponse}\n`;
      }
      if (cultureData.aiAnalysis) {
        allText += `AI 문화 해석: ${cultureData.aiAnalysis}\n`;
      }
      allText += '\n';
    }

    // 2: OJT Feedbacks
    if (ojtHistory.length > 0) {
      allText += '【02. AI 팀원 OJT】\n';
      ojtHistory.forEach((item, idx) => {
        const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
        allText += `[${idx + 1}] (${date})\n`;
        allText += `학습 내용: ${item.content}\n`;
        allText += `AI 소감: ${item.feedback}\n\n`;
      });
    }

    // 3: Chat Sessions
    if (promptHistory.length > 0) {
      allText += '【03. 업무 지시】\n';
      promptHistory.forEach((item, idx) => {
        const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
        allText += `[${idx + 1}] ${item.title} (${date})\n`;
        const messagesText = item.messages
          .map(msg => `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`)
          .join('\n');
        allText += `${messagesText}\n\n`;
      });
    }

    // 4: Synapse Sessions
    if (synapseHistory.length > 0) {
      allText += '【04. KVO Decoding Mission】\n';
      synapseHistory.forEach((item, idx) => {
        const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
        allText += `[${idx + 1}] ${item.title} (${date})\n`;
        const messagesText = item.messages
          .map(msg => `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`)
          .join('\n');
        allText += `${messagesText}\n\n`;
      });
    }

    copyToClipboard(allText, 'all');
  };

  const formatCultureText = (data: CultureData): string => {
    let text = '';
    if (data.personaAnswers) {
      text += '【팀 페르소나 설정】\n';
      const answers = data.personaAnswers;
      if (answers.nickname) text += `AI 팀원 애칭: ${answers.nickname}\n`;
      if (answers.knowledge) text += `핵심 지식: ${answers.knowledge}\n`;
      if (answers.skill) text += `필요한 스킬: ${answers.skill}\n`;
      if (answers.attitude) text += `필요한 태도: ${answers.attitude}\n`;
      if (answers.values) text += `기아 가치 우선순위: ${answers.values}\n`;
      if (answers.character) text += `캐릭터: ${answers.character}\n`;
      if (answers.experience) text += `경력 및 경험: ${answers.experience}\n`;
      text += '\n';
    }
    if (data.aiResponse) {
      text += `【AI 학습 답변】\n${data.aiResponse}\n\n`;
    }
    if (data.aiAnalysis) {
      text += `【AI 문화 해석】\n${data.aiAnalysis}`;
    }
    return text;
  };

  const hasAnyData = cultureData || ojtHistory.length > 0 || promptHistory.length > 0 || synapseHistory.length > 0;

  return (
    <div className="min-h-screen bg-main text-point font-sans relative overflow-x-hidden transition-colors duration-500">
      {/* Background Decor */}
      <div className="fixed top-[-10%] right-[-20%] w-[700px] h-[700px] bg-point/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deleteModal.isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={closeDeleteModal}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-sub border border-point/20 rounded-2xl p-6 max-w-md w-full shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-red-500/10 rounded-full flex items-center justify-center">
                  <AlertTriangle size={24} className="text-red-500" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-point">데이터 삭제</h3>
                  <p className="text-sm text-point/60">{deleteModal.moduleName}</p>
                </div>
              </div>
              <p className="text-point/80 mb-6">
                이 항목의 모든 데이터가 삭제됩니다.<br />
                삭제된 데이터는 복구할 수 없습니다. 계속하시겠습니까?
              </p>
              <div className="flex gap-3">
                <button
                  onClick={closeDeleteModal}
                  className="flex-1 py-3 px-4 border border-point/20 rounded-xl font-medium text-point hover:bg-point/5 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 py-3 px-4 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  삭제
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="fixed top-0 w-full z-50 px-6 py-4 flex items-center justify-between border-b border-point/10 bg-main/80 backdrop-blur-md transition-colors duration-500">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/main')} className="hover:text-point/70 transition-colors">
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-xl font-bold">활동 기록</h1>
        </div>
        <div className="flex items-center gap-4">
        </div>
      </header>

      <main className="pt-24 pb-12 px-4 md:px-8 max-w-6xl mx-auto min-h-screen">
        {!hasAnyData ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <FileText size={64} className="mx-auto text-point/30 mb-6" />
            <h2 className="text-2xl font-bold mb-4 text-point">저장된 기록이 없습니다</h2>
            <p className="text-point/60 mb-8">
              각 항목을 완료하면 여기에 기록이 표시됩니다.
            </p>
            <button
              onClick={() => navigate('/main')}
              className="px-8 py-4 bg-point text-main rounded-xl font-bold hover:opacity-90 transition-colors"
            >
              시작하기
            </button>
          </motion.div>
        ) : (
          <>
            {/* 전체 복사 버튼 */}
            <div className="mb-8 flex justify-end">
              <button
                onClick={copyAllResults}
                className="px-6 py-3 bg-point text-main rounded-xl font-bold hover:opacity-90 transition-all flex items-center gap-2 shadow-lg"
              >
                {copiedId === 'all' ? (
                  <>
                    <Check size={18} /> 복사 완료!
                  </>
                ) : (
                  <>
                    <Copy size={18} /> 전체 복사
                  </>
                )}
              </button>
            </div>

            {/* 1: Culture Data */}
            {cultureData && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-sub p-8 rounded-2xl border border-point/10 mb-6 shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center">
                      <ClipboardList size={24} className="text-point" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-point">01. 페르소나 설정</h2>
                      <p className="text-sm text-point/50">AI 페르소나 설정</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => copyToClipboard(formatCultureText(cultureData), 'culture')}
                      className="p-2 hover:bg-point/10 rounded-lg transition-colors"
                      title="복사"
                    >
                      {copiedId === 'culture' ? (
                        <Check size={20} className="text-green-500" />
                      ) : (
                        <Copy size={20} className="text-point/60" />
                      )}
                    </button>
                    <button
                      onClick={() => openDeleteModal(1, '01. 페르소나 설정')}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                      title="삭제"
                    >
                      <Trash2 size={20} className="text-point/60 group-hover:text-red-500" />
                    </button>
                  </div>
                </div>

                <div className="space-y-6 text-point/80">
                  {cultureData.personaAnswers && (
                    <div>
                      <span className="text-xs text-point/50 uppercase tracking-wider">팀 페르소나 설정</span>
                      <div className="mt-1 bg-main/50 p-4 rounded-lg border-l-2 border-point space-y-3">
                        {cultureData.personaAnswers.nickname && (
                          <div>
                            <span className="text-sm font-bold text-point/70">AI 팀원 애칭:</span>
                            <p className="mt-1">{cultureData.personaAnswers.nickname}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.knowledge && (
                          <div>
                            <span className="text-sm font-bold text-point/70">핵심 지식:</span>
                            <p className="mt-1">{cultureData.personaAnswers.knowledge}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.skill && (
                          <div>
                            <span className="text-sm font-bold text-point/70">필요한 스킬:</span>
                            <p className="mt-1">{cultureData.personaAnswers.skill}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.attitude && (
                          <div>
                            <span className="text-sm font-bold text-point/70">필요한 태도:</span>
                            <p className="mt-1">{cultureData.personaAnswers.attitude}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.values && (
                          <div>
                            <span className="text-sm font-bold text-point/70">기아 가치 우선순위:</span>
                            <p className="mt-1">{cultureData.personaAnswers.values}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.character && (
                          <div>
                            <span className="text-sm font-bold text-point/70">캐릭터:</span>
                            <p className="mt-1">{cultureData.personaAnswers.character}</p>
                          </div>
                        )}
                        {cultureData.personaAnswers.experience && (
                          <div>
                            <span className="text-sm font-bold text-point/70">경력 및 경험:</span>
                            <p className="mt-1">{cultureData.personaAnswers.experience}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                  {cultureData.aiResponse && (
                    <div>
                      <span className="text-xs text-point/50 uppercase tracking-wider">AI 학습 답변</span>
                      <p className="mt-1 bg-main/50 p-4 rounded-lg border-l-2 border-point whitespace-pre-wrap">
                        {cultureData.aiResponse}
                      </p>
                    </div>
                  )}
                  {cultureData.aiAnalysis && (
                    <div>
                      <span className="text-xs text-point/50 uppercase tracking-wider">AI 페르소나 요약</span>
                      <p className="mt-1 bg-main/50 p-4 rounded-lg border-l-2 border-point whitespace-pre-wrap">
                        {cultureData.aiAnalysis}
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 2: OJT History */}
            {ojtHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-sub p-8 rounded-2xl border border-point/10 mb-6 shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center">
                      <GraduationCap size={24} className="text-point" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-point">02. AI 팀원 OJT</h2>
                      <p className="text-sm text-point/50">저장된 소감 ({ojtHistory.length}개)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => openDeleteModal(2, '02. AI 팀원 OJT')}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                    title="삭제"
                  >
                    <Trash2 size={20} className="text-point/60 group-hover:text-red-500" />
                  </button>
                </div>

                <div className="space-y-4">
                  {ojtHistory.map((item) => {
                    const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
                    const ojtText = `학습 내용: ${item.content}\n\nAI 소감: ${item.feedback}`;
                    return (
                      <div
                        key={item.id}
                        className="bg-main p-6 rounded-xl border border-point/10 hover:border-point/30 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs text-point/40">{date}</span>
                          <button
                            onClick={() => copyToClipboard(ojtText, item.id)}
                            className="p-2 hover:bg-point/10 rounded-lg transition-colors"
                          >
                            {copiedId === item.id ? (
                              <Check size={18} className="text-green-500" />
                            ) : (
                              <Copy size={18} className="text-point/60" />
                            )}
                          </button>
                        </div>
                        <div className="space-y-3">
                          <div>
                            <span className="text-xs text-point/50 uppercase">학습 내용</span>
                            <p className="text-sm text-point/70 mt-1 line-clamp-2">{item.content}</p>
                          </div>
                          <div>
                            <span className="text-xs text-point/50 uppercase">AI 소감</span>
                            <p className="text-sm text-point/70 mt-1 line-clamp-3">{item.feedback}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 3: Prompt History */}
            {promptHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-sub p-8 rounded-2xl border border-point/10 mb-6 shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center">
                      <Sparkles size={24} className="text-point" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-point">03. 업무 지시</h2>
                      <p className="text-sm text-point/50">저장된 대화 ({promptHistory.length}개)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => openDeleteModal(3, '03. 업무 지시')}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                    title="삭제"
                  >
                    <Trash2 size={20} className="text-point/60 group-hover:text-red-500" />
                  </button>
                </div>

                <div className="space-y-4">
                  {promptHistory.map((item) => {
                    const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
                    const messagesText = item.messages
                      .map(msg => `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`)
                      .join('\n\n');
                    return (
                      <div
                        key={item.id}
                        className="bg-main p-6 rounded-xl border border-point/10 hover:border-point/30 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-point/10 rounded-full text-sm font-bold text-point">
                              {item.title}
                            </span>
                            <span className="text-xs text-point/40">{date}</span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(messagesText, item.id)}
                            className="p-2 hover:bg-point/10 rounded-lg transition-colors"
                          >
                            {copiedId === item.id ? (
                              <Check size={18} className="text-green-500" />
                            ) : (
                              <Copy size={18} className="text-point/60" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-point/70 font-mono whitespace-pre-wrap line-clamp-3">
                          {messagesText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {/* 4: KVO Decoding Mission History */}
            {synapseHistory.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-sub p-8 rounded-2xl border border-point/10 mb-6 shadow-lg"
              >
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center">
                      <Gamepad2 size={24} className="text-point" />
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-point">04. KVO Decoding Mission</h2>
                      <p className="text-sm text-point/50">저장된 대화 ({synapseHistory.length}개)</p>
                    </div>
                  </div>
                  <button
                    onClick={() => openDeleteModal(4, '04. KVO Decoding Mission')}
                    className="p-2 hover:bg-red-500/10 rounded-lg transition-colors group"
                    title="삭제"
                  >
                    <Trash2 size={20} className="text-point/60 group-hover:text-red-500" />
                  </button>
                </div>

                <div className="space-y-4">
                  {synapseHistory.map((item) => {
                    const date = new Date(item.createdAt).toLocaleDateString('ko-KR');
                    const messagesText = item.messages
                      .map(msg => `${msg.role === 'user' ? '사용자' : 'AI'}: ${msg.content}`)
                      .join('\n\n');
                    return (
                      <div
                        key={item.id}
                        className="bg-main p-6 rounded-xl border border-point/10 hover:border-point/30 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <span className="px-3 py-1 bg-point/10 rounded-full text-sm font-bold text-point">
                              {item.title}
                            </span>
                            <span className="text-xs text-point/40">{date}</span>
                          </div>
                          <button
                            onClick={() => copyToClipboard(messagesText, item.id)}
                            className="p-2 hover:bg-point/10 rounded-lg transition-colors"
                          >
                            {copiedId === item.id ? (
                              <Check size={18} className="text-green-500" />
                            ) : (
                              <Copy size={18} className="text-point/60" />
                            )}
                          </button>
                        </div>
                        <p className="text-sm text-point/70 font-mono whitespace-pre-wrap line-clamp-3">
                          {messagesText}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default ResultsPage;
