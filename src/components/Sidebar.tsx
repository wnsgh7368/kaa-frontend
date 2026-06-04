import React from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { History } from 'lucide-react';
import type { Course } from '../data/courses';

interface SidebarProps {
    activeSection: number;
    scrollToSection?: (id: number) => void;
    courses: Course[];
    onMenuClick: () => void;
    currentPageId?: number; // 현재 페이지의 course id (MainPage가 아닐 때)
}

const Sidebar: React.FC<SidebarProps> = ({ activeSection, scrollToSection, courses, onMenuClick, currentPageId }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const isMainPage = location.pathname === '/main';

    const handleCourseClick = (courseId: number) => {
        if (isMainPage && scrollToSection) {
            // MainPage에서는 스크롤
            scrollToSection(courseId);
        } else {
            // 다른 페이지에서는 해당 페이지로 이동
            const course = courses.find(c => c.id === courseId);
            if (course?.link) {
                navigate(course.link);
            }
        }
    };

    // 현재 활성화된 섹션 결정
    const getActiveSection = () => {
        if (isMainPage) {
            return activeSection;
        }
        return currentPageId || activeSection;
    };

    const activeId = getActiveSection();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 bg-main/90 backdrop-blur-md border-r border-point/10 flex flex-col z-50 transition-colors duration-500">
            {/* 헤더 영역 높이: py-[12px] 숫자로 상하 패딩 조절 */}
            <div className="px-4 py-[10px] border-b border-point/10 flex items-center gap-1">
                {/* 로고 높이: h-[20px] 숫자로 조절 */}
                <img src="/assets/KIA_Logo.png" alt="KIA Logo" className="h-[70px] w-auto object-contain" />
                {/* 텍스트 크기: text-lg 또는 text-[16px] 등으로 조절 */}
                <h1 className="text-lg font-light tracking-tighter text-point">AI Assistant</h1>
            </div>

            <nav className="flex-1 overflow-y-auto py-6 px-4">
                <ul className="space-y-2">
                    {courses.map((course) => (
                        <li key={course.id}>
                            <button
                                onClick={() => handleCourseClick(course.id)}
                                className={`w-full text-left px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300
                  ${activeId === course.id
                                        ? 'bg-point text-main shadow-md transform scale-105'
                                        : 'text-point/60 hover:text-point hover:bg-point/5'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <span className={`text-xs font-bold px-1.5 py-0.5 rounded ${activeId === course.id ? 'bg-main/20 text-main' : 'bg-point/10 text-point'}`}>
                                        {String(course.id).padStart(2, '0')}
                                    </span>
                                    <span className="truncate">{course.title}</span>
                                </div>
                            </button>
                        </li>
                    ))}
                </ul>
            </nav>

            <div className="p-6 border-t border-point/10 space-y-4">
                <button
                    onClick={onMenuClick}
                    className="w-full py-3 px-4 border border-point/20 rounded-xl text-sm font-medium text-point hover:bg-point hover:text-main transition-all duration-300 flex items-center justify-center gap-2 group"
                >
                    <History size={18} className="text-point/70 group-hover:text-main transition-colors" />
                    <span>활동 기록</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
