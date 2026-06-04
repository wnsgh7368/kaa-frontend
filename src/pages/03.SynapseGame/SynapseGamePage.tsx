import { useState, useMemo, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Document, Page, pdfjs } from 'react-pdf';
import { ArrowLeft, ChevronLeft, ChevronRight, Bot, Send, RotateCcw, FileText, MessageSquare, Zap, AlertTriangle } from 'lucide-react';
import Sidebar from '../../components/Sidebar';
import { courses } from '../../data/courses';
import { generateChatWithPdfStream } from '../../services/gemini';
import { createSynapseSystemPrompt, readLatestOjtMaterialFromStorage, type PersonaData } from './prompts';
import 'react-pdf/dist/Page/AnnotationLayer.css';
import 'react-pdf/dist/Page/TextLayer.css';

// PDF.js worker 설정 (react-pdf v10용)
// public 폴더에 복사한 worker 파일 사용 (.js 확장자 사용)
pdfjs.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp?: number;
}

export interface SynapseSession {
  id: string;
  title: string;
  createdAt: number;
  messages: ChatMessage[];
}

const SYNAPSE_STORAGE_KEY = 'synapse_sessions';

const SynapseGamePage = () => {
  const navigate = useNavigate();
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [scale] = useState<number>(1.2);
  const [loading, setLoading] = useState<boolean>(true);

  // View toggle state
  const [currentView, setCurrentView] = useState<'pdf' | 'chat'>('pdf');

  // Chat states
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isSending, setIsSending] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const [currentSessionId, setCurrentSessionId] = useState<string | null>(null);
  const [persona, setPersona] = useState<PersonaData | null>(null);
  const [chatHistory, setChatHistory] = useState<{ role: 'user' | 'model', content: string }[]>([]);

  // localStorage에서 세션 및 페르소나 불러오기
  useEffect(() => {
    // 페르소나 로드
    const savedCultureData = localStorage.getItem('culture_data');
    if (savedCultureData) {
      try {
        const parsed = JSON.parse(savedCultureData);
        if (parsed.personaAnswers) {
          setPersona(parsed.personaAnswers);
        }
      } catch (e) {
        console.error('Failed to parse culture data:', e);
      }
    }

    // 세션 로드
    const savedSessions = localStorage.getItem(SYNAPSE_STORAGE_KEY);
    if (savedSessions) {
      try {
        const sessions: SynapseSession[] = JSON.parse(savedSessions);
        // 가장 최근 세션 불러오기
        if (sessions.length > 0) {
          const latestSession = sessions[0];
          setCurrentSessionId(latestSession.id);
          setChatMessages(latestSession.messages);
          // 채팅 히스토리도 복원
          const history = latestSession.messages.map(msg => ({
            role: msg.role === 'user' ? 'user' as const : 'model' as const,
            content: msg.content
          }));
          setChatHistory(history);
        }
      } catch (e) {
        console.error('Failed to parse synapse sessions:', e);
      }
    }
  }, []);

  // 채팅 메시지가 변경될 때 localStorage에 저장
  const saveChatToStorage = (messages: ChatMessage[], sessionId: string | null) => {
    if (messages.length === 0) return;

    const savedSessions = localStorage.getItem(SYNAPSE_STORAGE_KEY);
    let sessions: SynapseSession[] = savedSessions ? JSON.parse(savedSessions) : [];

    if (sessionId) {
      // 기존 세션 업데이트
      sessions = sessions.map(s =>
        s.id === sessionId
          ? { ...s, messages, title: messages[0]?.content.slice(0, 20) + '...' || '새 대화' }
          : s
      );
    } else {
      // 새 세션 생성
      const newSessionId = Date.now().toString();
      const newSession: SynapseSession = {
        id: newSessionId,
        title: messages[0]?.content.slice(0, 20) + '...' || '새 대화',
        createdAt: Date.now(),
        messages
      };
      sessions = [newSession, ...sessions];
      setCurrentSessionId(newSessionId);
    }

    localStorage.setItem(SYNAPSE_STORAGE_KEY, JSON.stringify(sessions));
  };

  // PDF 파일 경로 (public/assets 폴더에 있는 PDF 파일)
  // Vite에서는 public 폴더의 파일이 루트에서 접근 가능
  const pdfFile = '/assets/synapse_game.pdf';

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
    setLoading(false);
  };

  // 모든 페이지 번호 배열 생성
  const allPages = useMemo(() => {
    if (numPages === 0) return [];
    return Array.from({ length: numPages }, (_, i) => i + 1);
  }, [numPages]);

  const onDocumentLoadError = (error: Error) => {
    console.error('PDF 로드 실패:', error);
    console.error('에러 상세:', error.message, error.stack);
    setLoading(false);
  };

  const goToPrevPage = () => {
    setPageNumber((prev) => Math.max(1, prev - 1));
  };

  const goToNextPage = () => {
    setPageNumber((prev) => Math.min(numPages, prev + 1));
  };

  // 채팅창 스크롤 자동 이동
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  // 메시지 전송
  const sendMessage = async () => {
    if (!inputMessage.trim() || isSending) return;

    const userMessage = inputMessage.trim();
    setInputMessage('');
    const newUserMessage: ChatMessage = { role: 'user', content: userMessage, timestamp: Date.now() };
    const updatedMessages = [...chatMessages, newUserMessage];
    setChatMessages(updatedMessages);
    setIsSending(true);

    // 빈 어시스턴트 메시지 미리 생성 (스트리밍으로 채워질 예정)
    const assistantMessage: ChatMessage = { role: 'assistant', content: '', timestamp: Date.now() };
    const messagesWithAssistant = [...updatedMessages, assistantMessage];
    setChatMessages(messagesWithAssistant);

    try {
      // 시스템 프롬프트 생성 (페르소나 + AI 팀원 OJT 저장 자료)
      const ojtMaterial = readLatestOjtMaterialFromStorage();
      const systemPrompt = createSynapseSystemPrompt(persona, ojtMaterial);

      let fullResponse = '';

      const streamCallback = (chunk: string) => {
        fullResponse += chunk;
        const updatedAssistantMessage: ChatMessage = {
          role: 'assistant',
          content: fullResponse,
          timestamp: Date.now()
        };
        setChatMessages([...updatedMessages, updatedAssistantMessage]);
      };

      const response = await generateChatWithPdfStream(chatHistory, userMessage, systemPrompt, streamCallback);

      // 최종 메시지 저장
      const finalAssistantMessage: ChatMessage = { role: 'assistant', content: response, timestamp: Date.now() };
      const finalMessages = [...updatedMessages, finalAssistantMessage];
      setChatMessages(finalMessages);

      // 채팅 히스토리 업데이트
      setChatHistory(prev => [
        ...prev,
        { role: 'user' as const, content: userMessage },
        { role: 'model' as const, content: response }
      ]);

      // localStorage에 저장
      saveChatToStorage(finalMessages, currentSessionId);
    } catch (error) {
      console.error('AI 응답 에러:', error);
      const errorMessage: ChatMessage = { role: 'assistant', content: '죄송합니다. 응답을 생성하는 중 오류가 발생했습니다.', timestamp: Date.now() };
      const finalMessages = [...updatedMessages, errorMessage];
      setChatMessages(finalMessages);
      saveChatToStorage(finalMessages, currentSessionId);
    } finally {
      setIsSending(false);
    }
  };

  // 새 대화 시작
  const startNewChat = () => {
    setChatMessages([]);
    setChatHistory([]);
    setCurrentSessionId(null);
  };

  // Enter 키로 전송
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // 키보드 이벤트 리스너 추가
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      // 입력 필드에 포커스가 있을 때는 무시
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToPrevPage();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToNextPage();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => {
      window.removeEventListener('keydown', handleKeyPress);
    };
  }, [numPages]);

  // PDF.js options 메모이제이션 (불필요한 리로드 방지)
  const pdfOptions = useMemo(
    () => ({
      cMapUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/cmaps/`,
      cMapPacked: true,
      standardFontDataUrl: `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/standard_fonts/`,
    }),
    []
  );

  return (
    <div className="min-h-screen bg-main text-point font-sans relative transition-colors duration-500">
      <Sidebar
        activeSection={4}
        courses={courses}
        onMenuClick={() => navigate('/results')}
        currentPageId={4}
      />
      <div className="ml-64 min-h-screen flex flex-col">
        {/* Background Decor */}
        <div className="fixed top-[-10%] right-[-20%] w-[700px] h-[700px] bg-point/5 rounded-full blur-[120px] pointer-events-none" />

        {/* Header */}
        <header className="fixed top-0 left-64 right-0 z-50 px-6 py-4 flex items-center justify-between border-b border-point/10 bg-main/80 backdrop-blur-md transition-colors duration-500">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/main')} className="hover:text-point/70 transition-colors">
              <ArrowLeft size={24} />
            </button>
            <h1 className="text-xl font-bold">04. KVO Decoding Mission</h1>
          </div>

          {/* Toggle: 매뉴얼 / 디코딩 지원 */}
          <div className="flex items-center gap-3 px-4 py-2 bg-gradient-to-r from-red-950/50 to-orange-950/50 rounded-full border-2 border-red-500/30 shadow-lg shadow-red-500/20">
            <button
              onClick={() => setCurrentView('pdf')}
              className={`relative px-6 py-2 rounded-full font-bold text-sm tracking-wider transition-all duration-300 ${currentView === 'pdf'
                ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/50 scale-105'
                : 'text-red-400/60 hover:text-red-400 hover:bg-red-950/30'
                }`}
            >
              <div className="flex items-center gap-2">
                <FileText size={18} />
                <span>MANUAL</span>
                {currentView === 'pdf' && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                )}
              </div>
            </button>

            <div className="w-px h-8 bg-gradient-to-b from-transparent via-red-500/50 to-transparent" />

            <button
              onClick={() => setCurrentView('chat')}
              className={`relative px-6 py-2 rounded-full font-bold text-sm tracking-wider transition-all duration-300 ${currentView === 'chat'
                ? 'bg-gradient-to-r from-red-600 to-red-500 text-white shadow-lg shadow-red-500/50 scale-105'
                : 'text-red-400/60 hover:text-red-400 hover:bg-red-950/30'
                }`}
            >
              <div className="flex items-center gap-2">
                <MessageSquare size={18} />
                <span className="whitespace-nowrap">DECODING SUPPORTER</span>
                {currentView === 'chat' && (
                  <div className="absolute -top-1 -right-1 w-2 h-2 bg-red-400 rounded-full animate-pulse" />
                )}
              </div>
            </button>
          </div>
        </header>

        {/* Main Content - 전체 화면 */}
        <main className="flex-1 pt-20 overflow-hidden">
          <div className="relative w-full h-[calc(100vh-80px)] bg-main overflow-hidden">

            {/* PDF Viewer */}
            {currentView === 'pdf' && (
              <div className="absolute inset-0 w-full h-full flex justify-center overflow-hidden">
                {loading && (
                  <div className="flex items-center justify-center w-full h-full">
                    <div className="text-point/50">PDF 로딩 중...</div>
                  </div>
                )}
                <Document
                  file={pdfFile}
                  onLoadSuccess={onDocumentLoadSuccess}
                  onLoadError={onDocumentLoadError}
                  options={pdfOptions}
                  loading={
                    <div className="flex items-center justify-center w-full h-full">
                      <div className="text-point/50">PDF 로딩 중...</div>
                    </div>
                  }
                  error={
                    <div className="flex flex-col items-center justify-center w-full h-full text-center">
                      <div className="text-red-500 mb-2 font-bold">PDF 파일을 불러올 수 없습니다.</div>
                      <div className="text-point/50 text-sm mb-2">
                        파일 경로: {pdfFile}
                      </div>
                      <div className="text-point/40 text-xs mt-2">
                        브라우저 콘솔을 확인하여 상세 에러를 확인하세요.
                      </div>
                      <div className="text-point/40 text-xs mt-2">
                        브라우저에서 직접 <a href={pdfFile} target="_blank" rel="noopener noreferrer" className="text-point underline">파일 링크</a>를 열어보세요.
                      </div>
                    </div>
                  }
                >
                  {/* 모든 페이지를 미리 렌더링하고 겹쳐서 배치 */}
                  <div className="relative w-full h-full flex justify-center">
                    {allPages.map((pageNum) => (
                      <div
                        key={pageNum}
                        className={`absolute ${pageNum === pageNumber
                          ? 'pointer-events-auto opacity-100 z-10'
                          : 'pointer-events-none opacity-0 z-0'
                          }`}
                        style={{
                          visibility: pageNum === pageNumber ? 'visible' : 'hidden',
                          top: 0,
                          left: '50%',
                          transform: 'translateX(-50%)',
                          transition: 'none'
                        }}
                      >
                        <Page
                          pageNumber={pageNum}
                          scale={scale}
                          renderTextLayer={true}
                          renderAnnotationLayer={true}
                          className="shadow-lg"
                        />
                      </div>
                    ))}
                  </div>
                </Document>

                {/* PDF Navigation Buttons */}
                <div className="absolute inset-0 pointer-events-none z-10">
                  {/* Previous Page Button */}
                  <button
                    onClick={goToPrevPage}
                    disabled={pageNumber <= 1}
                    className="absolute left-4 top-1/2 -translate-y-1/2 pointer-events-auto w-14 h-14 bg-main/90 backdrop-blur-sm rounded-full border-2 border-point/30 hover:bg-point/20 hover:border-point/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-lg z-20"
                  >
                    <ChevronLeft size={28} className="text-point" />
                  </button>

                  {/* Next Page Button */}
                  <button
                    onClick={goToNextPage}
                    disabled={pageNumber >= numPages}
                    className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-auto w-14 h-14 bg-main/90 backdrop-blur-sm rounded-full border-2 border-point/30 hover:bg-point/20 hover:border-point/50 disabled:opacity-30 disabled:cursor-not-allowed transition-all flex items-center justify-center shadow-lg z-20"
                  >
                    <ChevronRight size={28} className="text-point" />
                  </button>

                  {/* Page Indicator */}
                  {numPages > 0 && (
                    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 pointer-events-none z-20">
                      <div className="bg-main/90 backdrop-blur-sm px-4 py-2 rounded-full border border-point/30 shadow-lg">
                        <span className="text-sm font-medium text-point">
                          {pageNumber} / {numPages}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* 채팅: 디코딩 미션 지원 UI */}
            {currentView === 'chat' && (
              <div className="absolute inset-0 w-full h-full flex flex-col bg-gradient-to-br from-gray-950 via-red-950/20 to-gray-950">
                {/* 배경 효과 */}
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute top-10 left-10 w-96 h-96 bg-red-600/5 rounded-full blur-[100px] animate-pulse" />
                  <div className="absolute bottom-10 right-10 w-96 h-96 bg-orange-600/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '1s' }} />

                  {/* Mystery Grid Pattern */}
                  <div className="absolute inset-0 opacity-[0.02]"
                    style={{
                      backgroundImage: 'repeating-linear-gradient(0deg, #ef4444 0px, #ef4444 1px, transparent 1px, transparent 40px), repeating-linear-gradient(90deg, #ef4444 0px, #ef4444 1px, transparent 1px, transparent 40px)'
                    }}
                  />
                </div>

                {/* Chat Header - Terminal Style */}
                <div className="relative z-10 flex items-center justify-between px-8 py-4 border-b-2 border-red-600/30 bg-gradient-to-r from-red-950/40 to-orange-950/40 backdrop-blur-sm">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="absolute inset-0 bg-red-500 blur-lg opacity-50 animate-pulse" />
                      <AlertTriangle size={32} className="relative text-red-500 animate-pulse" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-xl text-red-500 tracking-wider">DECODING SUPPORTER</span>
                        <Zap size={20} className="text-yellow-500 animate-pulse" />
                      </div>
                      <div className="text-xs text-red-400/60 font-mono tracking-wide mt-0.5">
                        AI-ASSISTED DECODING SUPPORT PROTOCOL
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={startNewChat}
                    className="px-4 py-2 bg-red-600/20 hover:bg-red-600/30 border border-red-500/50 rounded-lg transition-all text-red-400 font-mono text-sm flex items-center gap-2 group"
                    title="새 대화 시작"
                  >
                    <RotateCcw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
                    <span>RESET</span>
                  </button>
                </div>

                {/* Chat Messages Area - Full Screen */}
                <div className="relative z-10 flex-1 overflow-y-auto px-8 py-6 space-y-4">
                  {chatMessages.length === 0 && (
                    <div className="flex flex-col items-center justify-center h-full text-center">
                      <div className="relative mb-6">
                        <div className="absolute inset-0 bg-red-500 blur-2xl opacity-30 animate-pulse" />
                        <Bot size={80} className="relative text-red-500/80" />
                      </div>
                      <div className="space-y-2">
                        <p className="text-2xl font-mono font-bold text-red-400 tracking-wide">DECODING SUPPORT READY</p>
                        <p className="text-red-400/60 font-mono">해독을 위해 AI에게 질문하세요</p>
                        <div className="mt-6 p-4 bg-red-950/30 border border-red-500/30 rounded-lg max-w-md mx-auto">
                          <p className="text-sm text-red-400/80 font-mono leading-relaxed">
                            ⚡ KVO Decoding Mission 매뉴얼을 기반으로<br />
                            정확한 해독 절차를 안내합니다
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, idx) => (
                    <div
                      key={idx}
                      className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-fade-in`}
                    >
                      {msg.role === 'assistant' && (
                        <div className="flex items-start gap-3 max-w-4xl">
                          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/50">
                            <Bot size={20} className="text-white" />
                          </div>
                          <div className="flex-1 px-5 py-4 bg-gradient-to-br from-red-950/40 to-orange-950/40 backdrop-blur-sm border border-red-500/30 rounded-2xl rounded-tl-sm shadow-xl">
                            <div className="text-base text-red-50 leading-relaxed font-mono whitespace-pre-wrap">
                              {msg.content}
                            </div>
                          </div>
                        </div>
                      )}

                      {msg.role === 'user' && (
                        <div className="max-w-4xl px-5 py-4 bg-gradient-to-br from-gray-800 to-gray-900 border border-gray-600/50 rounded-2xl rounded-tr-sm shadow-xl">
                          <div className="text-base text-gray-100 leading-relaxed font-mono">
                            {msg.content}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {isSending && (
                    <div className="flex justify-start animate-fade-in">
                      <div className="flex items-start gap-3 max-w-4xl">
                        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center shadow-lg shadow-red-500/50">
                          <Bot size={20} className="text-white" />
                        </div>
                        <div className="px-5 py-4 bg-gradient-to-br from-red-950/40 to-orange-950/40 backdrop-blur-sm border border-red-500/30 rounded-2xl rounded-tl-sm shadow-xl">
                          <div className="flex items-center gap-3 text-red-400/80 font-mono">
                            <div className="flex gap-1">
                              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                              <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                            </div>
                            <span>해독 방법 분석 중...</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                {/* Chat Input - Command Line Style */}
                <div className="relative z-10 px-8 py-6 border-t-2 border-red-600/30 bg-gradient-to-r from-red-950/40 to-orange-950/40 backdrop-blur-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex-1 relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-red-500 font-mono text-lg">
                        &gt;
                      </div>
                      <input
                        type="text"
                        value={inputMessage}
                        onChange={(e) => setInputMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                        placeholder="해독을 위한 질문을 입력하세요"
                        className="w-full bg-black/40 text-red-50 text-lg font-mono pl-10 pr-4 py-4 rounded-xl border-2 border-red-500/30 focus:border-red-500 focus:outline-none placeholder:text-red-400/30 shadow-inner"
                        disabled={isSending}
                      />
                    </div>
                    <button
                      onClick={sendMessage}
                      disabled={!inputMessage.trim() || isSending}
                      className="relative px-8 py-4 bg-gradient-to-r from-red-600 to-red-500 text-white font-mono font-bold text-lg rounded-xl hover:from-red-500 hover:to-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-all shadow-lg shadow-red-500/50 hover:shadow-red-500/70 hover:scale-105 flex items-center gap-2 group overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                      <Send size={20} className="relative" />
                      <span className="relative">SEND</span>
                    </button>
                  </div>

                  {/* Status Bar */}
                  <div className="flex items-center justify-between mt-4 text-xs text-red-400/50 font-mono">
                    <div className="flex items-center gap-4">
                      <span>STATUS: {isSending ? 'ANALYZING...' : 'READY'}</span>
                      <span>MESSAGES: {chatMessages.length}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                      <span>GEMINI ONLINE</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default SynapseGamePage;
