import { useRef, useState, useEffect } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../../components/Sidebar';
import NetworkBackground from '../../components/NetworkBackground';
import { courses } from '../../data/courses';

const CourseSection = ({ course, id }: { course: typeof courses[0], id: string }) => {
  const navigate = useNavigate();

  const handleStart = () => {
    if (course.link) {
      navigate(course.link);
    } else {
      alert('준비 중인 강의입니다.');
    }
  };

  return (
    <section id={id} className={`h-screen w-full flex items-center justify-center overflow-hidden bg-gradient-to-b ${course.bgGradient} snap-start snap-always transition-colors duration-500 relative`}>
      {/* 배경 네트워크 애니메이션 */}
      <NetworkBackground />
      
      <div className="relative z-10 max-w-4xl w-full px-6 flex flex-col items-center text-center">
        {/* 텍스트 영역 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          viewport={{ once: false, amount: 0.5 }}
          className="flex flex-col items-center"
        >
          <span className={`block text-sm md:text-base font-bold tracking-widest uppercase mb-6 px-4 py-1 rounded-full border border-point/10 bg-point/5 ${course.accent}`}>
            0{course.id}
          </span>
          <h2 className="text-5xl md:text-7xl font-bold text-point mb-4 tracking-tight leading-tight flex items-center justify-center gap-2">
            {course.title.includes('Kia') ? (
              <>
                <img src="/assets/KIA_Logo.png" alt="Kia" className="h-[180px] md:h-[220px] w-auto object-contain inline" />
                {course.title.replace('Kia', '').trim()}
              </>
            ) : (
              course.title
            )}
          </h2>
          <h3 className="text-2xl md:text-3xl font-light text-point/60 mb-10 font-sans">
            {course.subtitle}
          </h3>
          <p className="text-lg md:text-xl text-point/80 leading-relaxed max-w-2xl mb-12">
            {course.description}
          </p>
          <motion.button
            onClick={handleStart}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="px-10 py-4 bg-point text-main rounded-full font-bold text-lg hover:opacity-90 transition-all duration-300 flex items-center gap-3 shadow-lg hover:shadow-xl"
          >
            학습 시작하기
            <span className="text-xl">→</span>
          </motion.button>
        </motion.div>
      </div>
    </section>
  );
};

const MainPage = () => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState<number>(1);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"]
  });

  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = Number(entry.target.id.replace('section-', ''));
            if (!isNaN(id)) {
              setActiveSection(id);
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.5,
      }
    );

    courses.forEach((course) => {
      const element = document.getElementById(`section-${course.id}`);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const scrollToSection = (id: number) => {
    const container = containerRef.current;
    if (!container) return;

    const section = container.querySelector(`#section-${id}`);
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative bg-main h-screen overflow-hidden transition-colors duration-500 flex">
      <Sidebar
        activeSection={activeSection}
        scrollToSection={scrollToSection}
        courses={courses}
        onMenuClick={() => navigate('/results')}
        currentPageId={undefined}
      />
      <div ref={containerRef} className="flex-1 ml-64 h-full overflow-y-auto snap-y snap-mandatory scroll-smooth">
        {/* 상단 진행바 */}
        <motion.div
          className="fixed top-0 left-0 right-0 h-1 bg-point origin-left z-50"
          style={{ scaleX }}
        />


        <main>
          {courses.map((course) => (
            <CourseSection key={course.id} id={`section-${course.id}`} course={course} />
          ))}
        </main>

        <footer className="relative z-10 bg-main py-12 text-center text-point/50 text-sm snap-start border-t border-point/10 transition-colors duration-500">
          <p>&copy; 2025 KIA AI Cooperation Program. All rights reserved.</p>
        </footer>
      </div>
    </div>
  );
};

export default MainPage;
