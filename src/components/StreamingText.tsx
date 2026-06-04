import { useState, useEffect, useRef } from 'react';

interface StreamingTextProps {
  text: string;
  isStreaming: boolean;
  speed?: number; // 글자당 ms (기본값: 15ms)
  className?: string;
}

/**
 * 스트리밍 텍스트를 타이핑 효과로 표시하는 컴포넌트
 * - isStreaming이 true일 때만 타이핑 애니메이션 적용
 * - 이미 완료된 텍스트는 바로 전체 표시
 */
export const StreamingText = ({ 
  text, 
  isStreaming, 
  speed = 15,
  className = '' 
}: StreamingTextProps) => {
  const [displayedText, setDisplayedText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const queueRef = useRef<string[]>([]);
  const lastTextRef = useRef('');
  const animationFrameRef = useRef<number | null>(null);
  const lastTimeRef = useRef(0);
  const initializedRef = useRef(false);

  // 초기 마운트 시: 스트리밍 중이 아니면 바로 전체 텍스트 표시
  useEffect(() => {
    if (!initializedRef.current) {
      initializedRef.current = true;
      if (!isStreaming && text) {
        // 이미 완료된 텍스트는 바로 표시 (애니메이션 없음)
        setDisplayedText(text);
        lastTextRef.current = text;
        return;
      }
    }
  }, []);

  useEffect(() => {
    // 초기화 전이면 무시
    if (!initializedRef.current) return;

    // 스트리밍 중이 아니고 큐가 비어있으면 전체 텍스트 바로 표시
    if (!isStreaming && queueRef.current.length === 0) {
      setDisplayedText(text);
      lastTextRef.current = text;
      setIsTyping(false);
      return;
    }

    // 새로운 텍스트가 추가되었을 때 큐에 추가 (스트리밍 중일 때만)
    if (isStreaming && text.length > lastTextRef.current.length) {
      const newChars = text.slice(lastTextRef.current.length);
      queueRef.current.push(...newChars.split(''));
      lastTextRef.current = text;
    }

    // 타이핑 애니메이션 시작
    if (queueRef.current.length > 0 && !isTyping) {
      setIsTyping(true);
    }
  }, [text, isStreaming]);

  useEffect(() => {
    if (!isTyping) return;

    const animate = (timestamp: number) => {
      if (timestamp - lastTimeRef.current >= speed) {
        if (queueRef.current.length > 0) {
          const char = queueRef.current.shift()!;
          setDisplayedText(prev => prev + char);
          lastTimeRef.current = timestamp;
        } else {
          setIsTyping(false);
          return;
        }
      }
      animationFrameRef.current = requestAnimationFrame(animate);
    };

    animationFrameRef.current = requestAnimationFrame(animate);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [isTyping, speed]);

  // 컴포넌트 언마운트 시 정리
  useEffect(() => {
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, []);

  // 텍스트가 리셋되면 상태도 리셋
  useEffect(() => {
    if (text === '') {
      setDisplayedText('');
      queueRef.current = [];
      lastTextRef.current = '';
      setIsTyping(false);
    }
  }, [text]);

  return (
    <span className={className}>
      {displayedText}
      {/* 타이핑 중 커서 */}
      {(isTyping || isStreaming) && (
        <span className="inline-block w-0.5 h-[1.1em] bg-point/70 ml-0.5 animate-pulse align-middle" />
      )}
    </span>
  );
};

/**
 * 물결 효과 로딩 텍스트 컴포넌트
 */
interface WaveLoadingTextProps {
  text?: string;
  className?: string;
}

export const WaveLoadingText = ({ 
  text = '응답 생성중', 
  className = '' 
}: WaveLoadingTextProps) => {
  return (
    <span className={`inline-flex items-center ${className}`}>
      {text.split('').map((char, index) => (
        <span
          key={index}
          className="inline-block animate-wave"
          style={{
            animationDelay: `${index * 0.1}s`,
          }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
      <span className="inline-flex ml-1">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="inline-block animate-wave"
            style={{
              animationDelay: `${(text.length + i) * 0.1}s`,
            }}
          >
            .
          </span>
        ))}
      </span>
    </span>
  );
};

export default StreamingText;
