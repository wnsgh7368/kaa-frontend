import { useEffect, useRef } from 'react';
import { useTheme } from '../context/ThemeContext';

const WaveCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    // 테마에 따른 색상 설정
    // Light: Main=White, Point=Black -> 선은 Black(Point)
    // Dark: Main=Black, Point=White -> 선은 White(Point)
    const pointColor = theme === 'dark' ? '255, 255, 255' : '5, 20, 31'; 
    
    const lines = [
      // 메인 라인들 (Point Color)
      { color: `rgba(${pointColor}, 0.6)`, speed: 0.002, amplitude: 60, yOffset: 0 },
      { color: `rgba(${pointColor}, 0.4)`, speed: 0.001, amplitude: 40, yOffset: -30 },
      { color: `rgba(${pointColor}, 0.3)`, speed: 0.003, amplitude: 80, yOffset: 40 },
      
      // 서브 라인들 (연하게)
      { color: `rgba(${pointColor}, 0.15)`, speed: 0.004, amplitude: 100, yOffset: 20 },
      { color: `rgba(${pointColor}, 0.1)`, speed: 0.002, amplitude: 50, yOffset: -60 },
      
      // 추가된 디테일 라인들
      { color: `rgba(${pointColor}, 0.25)`, speed: 0.0015, amplitude: 90, yOffset: 80 },
      { color: `rgba(${pointColor}, 0.05)`, speed: 0.005, amplitude: 30, yOffset: -10 },
      { color: `rgba(${pointColor}, 0.2)`, speed: 0.0025, amplitude: 70, yOffset: -90 },
    ];

    const draw = () => {
      // 캔버스 지우기 (투명하게 지워서 배경색이 비치도록 함)
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      lines.forEach((line) => {
        ctx.beginPath();
        ctx.strokeStyle = line.color;
        ctx.lineWidth = 1.5; // 흑백 모노톤에서는 너무 두꺼우면 촌스러울 수 있어 살짝 줄임

        for (let x = 0; x < canvas.width; x++) {
          const y = canvas.height / 2 + line.yOffset + 
                    Math.sin(x * 0.005 + time * line.speed) * line.amplitude +
                    Math.sin(x * 0.01 + time * line.speed * 2) * (line.amplitude / 2);
          
          if (x === 0) {
            ctx.moveTo(x, y);
          } else {
            ctx.lineTo(x, y);
          }
        }
        ctx.stroke();
      });

      time += 1;
      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme]); // 테마가 변경되면 이펙트를 다시 실행하여 색상 갱신

  return (
    <canvas 
      ref={canvasRef} 
      className="fixed top-0 left-0 w-full h-full pointer-events-none"
    />
  );
};

export default WaveCanvas;
