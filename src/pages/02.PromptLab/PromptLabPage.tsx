import { useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Send, Bot, User, AlertCircle, RefreshCw, MessageSquarePlus, MessageSquare, Trash2 } from 'lucide-react';
import { usePromptLab } from './usePromptLab';
import Sidebar from '../../components/Sidebar';
import { courses } from '../../data/courses';
import { StreamingText, WaveLoadingText } from '../../components/StreamingText';

const PromptLabPage = () => {
  const navigate = useNavigate();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Custom Hook 사용
  const {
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
  } = usePromptLab();

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // 날짜 포맷팅 함수
  const formatDate = (date: number) => {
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
        activeSection={3}
        courses={courses}
        onMenuClick={() => navigate('/results')}
        currentPageId={3}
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
            <h1 className="text-xl font-bold">03. 업무 지시</h1>
          </div>
        </header>

        {/* Content Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Main Chat Area */}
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
                  그 후에 AI 동료와 대화할 수 있습니다.
                </p>
                <button
                  onClick={() => navigate('/culture')}
                  className="px-8 py-4 bg-point text-main rounded-xl font-bold text-lg hover:opacity-90 transition-all flex items-center gap-2"
                >
                  01. 페르소나 설정으로 이동하기 <ArrowLeft className="rotate-180" />
                </button>
              </motion.div>
            ) : (
              <>
                {/* Chat Messages */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8">
                   {/* Persona Info Banner */}
                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-sub p-4 rounded-xl border border-point/10 mb-8 flex items-center gap-4 shadow-sm max-w-4xl mx-auto"
                  >
                    <div className="w-12 h-12 bg-point/10 rounded-full flex items-center justify-center shrink-0">
                      <Bot size={24} className="text-point" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-lg truncate">AI 동료 ({persona.character})</span>
                        <span className="text-xs bg-point/10 px-2 py-0.5 rounded text-point/70">Connected</span>
                      </div>
                      <p className="text-sm text-point/50 truncate">
                        {persona.knowledge ? `전문분야: ${persona.knowledge}` : '준비된 AI 동료입니다.'}
                      </p>
                    </div>
                  </motion.div>

                  <div className="max-w-4xl mx-auto space-y-6">
                    <AnimatePresence>
                      {messages.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex gap-4 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
                        >
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 ${
                            msg.role === 'user' ? 'bg-point text-main' : 'bg-sub border border-point/10 text-point'
                          }`}>
                            {msg.role === 'user' ? <User size={20} /> : <Bot size={20} />}
                          </div>
                          <div className={`max-w-[80%] rounded-2xl p-4 ${
                            msg.role === 'user' 
                              ? 'bg-point text-main rounded-tr-none' 
                              : 'bg-sub border border-point/10 text-point rounded-tl-none'
                          }`}>
                            <p className="whitespace-pre-wrap leading-relaxed">
                              {msg.role === 'user' ? (
                                msg.content
                              ) : loading && !msg.content ? (
                                <WaveLoadingText text="응답 생성중" />
                              ) : (
                                <StreamingText 
                                  text={msg.content} 
                                  isStreaming={loading && messages[messages.length - 1]?.id === msg.id} 
                                  speed={10}
                                />
                              )}
                            </p>
                            <span className={`text-xs mt-2 block ${msg.role === 'user' ? 'text-main/50' : 'text-point/30'}`}>
                              {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                        </motion.div>
                      ))}
                      {/* 로딩 인디케이터는 스트리밍 시작 전에만 표시 (마지막 메시지가 빈 AI 메시지일 때) */}
                    </AnimatePresence>
                    <div ref={messagesEndRef} />
                  </div>
                </div>

                {/* Input Area */}
                <div className="flex-none bg-main/80 backdrop-blur-md p-6 border-t border-point/10">
                  <div className="max-w-4xl mx-auto flex gap-4">
                    <div className="flex-1 relative">
                      <textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyPress}
                        placeholder="AI 동료에게 업무 지시나 질문을 해보세요..."
                        className="w-full bg-sub border border-point/20 rounded-xl px-4 py-3 pr-12 focus:border-point focus:ring-1 focus:ring-point outline-none resize-none h-[52px] max-h-32 transition-colors"
                        disabled={loading}
                      />
                    </div>
                    <button
                      onClick={sendMessage}
                      disabled={!input.trim() || loading}
                      className="w-[52px] h-[52px] bg-point text-main rounded-xl flex items-center justify-center hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg"
                    >
                      {loading ? <RefreshCw className="animate-spin" /> : <Send size={24} />}
                    </button>
                  </div>
                </div>
              </>
            )}
          </main>

          {/* Right Sidebar - History */}
          <aside className="w-80 bg-sub border-l border-point/10 flex flex-col transition-all duration-300">
            <div className="p-4 border-b border-point/10">
              <button
                onClick={createNewSession}
                className="w-full py-3 px-4 bg-point text-main rounded-xl font-bold hover:opacity-90 transition-all flex items-center justify-center gap-2"
              >
                <MessageSquarePlus size={20} />
                새로운 대화
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-2">
              <h3 className="px-4 py-2 text-xs font-bold text-point/40 uppercase tracking-wider mb-2">
                최근 대화 목록
              </h3>
              <div className="space-y-1">
                {sessions.map((session) => (
                  <div
                    key={session.id}
                    onClick={() => setCurrentSessionId(session.id)}
                    className={`group w-full p-3 rounded-lg text-left transition-all cursor-pointer flex items-center gap-3 ${
                      currentSessionId === session.id
                        ? 'bg-point/10 text-point'
                        : 'text-point/60 hover:bg-point/5 hover:text-point'
                    }`}
                  >
                    <MessageSquare size={18} className="shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">
                        {session.title}
                      </p>
                      <p className="text-xs opacity-60">
                        {formatDate(session.createdAt)}
                      </p>
                    </div>
                    <button
                      onClick={(e) => deleteSession(session.id, e)}
                      className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-red-500/10 hover:text-red-500 rounded-md transition-all"
                      title="대화 삭제"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                {sessions.length === 0 && (
                  <div className="text-center py-8 text-point/40 text-sm">
                    저장된 대화가 없습니다.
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

export default PromptLabPage;
