import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Trash2, Play } from 'lucide-react';
import WaveCanvas from '../../components/WaveCanvas';

const HeroPage = () => {
  const navigate = useNavigate();
  const [showResetModal, setShowResetModal] = useState(false);

  const handleContinue = () => {
    navigate('/main');
  };

  const handleNewStart = () => {
    setShowResetModal(true);
  };

  const confirmReset = () => {
    // 모든 localStorage 데이터 삭제
    localStorage.removeItem('culture_data');
    localStorage.removeItem('chat_sessions');
    localStorage.removeItem('synapse_sessions');
    localStorage.removeItem('ojt_feedbacks');
    
    setShowResetModal(false);
    navigate('/main');
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-main text-point transition-colors duration-300">
      {/* 배경 애니메이션 - 절대 위치로 전체 화면 차지 */}
      <div className="absolute inset-0 w-full h-full">
        <WaveCanvas />
      </div>

      {/* 새로 시작하기 경고 모달 */}
      <AnimatePresence>
        {showResetModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4"
            onClick={() => setShowResetModal(false)}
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
                  <h3 className="text-lg font-bold text-point">새로 시작하기</h3>
                  <p className="text-sm text-point/60">모든 데이터가 초기화됩니다</p>
                </div>
              </div>
              <p className="text-point/80 mb-6">
                새로 시작하면 지금까지 진행한 <strong>모든 활동 기록이 삭제</strong>됩니다.<br /><br />
                삭제되는 데이터:
              </p>
              <ul className="text-point/70 text-sm mb-6 space-y-1 pl-4">
                <li>• 페르소나 설정</li>
                <li>• AI 팀원 OJT 소감</li>
                <li>• AI 동료와의 대화 기록</li>
                <li>• KVO Decoding Mission 기록</li>
              </ul>
              <p className="text-red-400 text-sm mb-6">
                ⚠️ 삭제된 데이터는 복구할 수 없습니다.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="flex-1 py-3 px-4 border border-point/20 rounded-xl font-medium text-point hover:bg-point/5 transition-colors"
                >
                  취소
                </button>
                <button
                  onClick={confirmReset}
                  className="flex-1 py-3 px-4 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors flex items-center justify-center gap-2"
                >
                  <Trash2 size={18} />
                  초기화 후 시작
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 메인 컨텐츠 - 애니메이션 위에 겹쳐서 중앙 정렬 */}
      <div className="absolute inset-0 flex flex-col items-center justify-center z-10 px-4 text-center pointer-events-none">
        <div className="pointer-events-auto flex flex-col items-center"> {/* 버튼 등 인터랙션을 위해 내부 컨테이너는 pointer-events 활성화 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="flex flex-col items-center justify-center mb-6"
          >
            {/* 로고 높이: h-[200px] 숫자 변경하여 조절 */}
            <img src="/assets/KIA_Logo.png" alt="KIA Logo" className="h-[400px] w-auto object-contain" />
            {/* mt-[-50px]: 음수값으로 텍스트를 위로 당김. 숫자 변경하여 간격 조절 */}
            <span className="text-[36px] md:text-[48px] font-light text-point tracking-tighter mt-[-150px]">AI Assistant</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-xl md:text-2xl text-point/80 mb-12 max-w-2xl"
          >
            미래를 향한 움직임, AI와 함께하는 새로운 여정.
            <br />
            기아의 혁신적인 AI 협업 과정을 경험해보세요.
          </motion.p>

          {/* 버튼 두 개 가로 배치 */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
            className="flex gap-4"
          >
            <motion.button
              onClick={handleContinue}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-point text-main rounded-full font-bold text-lg hover:opacity-90 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Play size={20} />
              이어서 하기
            </motion.button>
            <motion.button
              onClick={handleNewStart}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-8 py-4 bg-transparent border-2 border-point text-point rounded-full font-bold text-lg hover:bg-point/10 transition-all duration-300 flex items-center gap-2 shadow-lg hover:shadow-xl"
            >
              <Trash2 size={20} />
              새로 시작하기
            </motion.button>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default HeroPage;

