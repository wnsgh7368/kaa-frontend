export interface Course {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  bgGradient: string;
  accent: string;
  link?: string;
}

export const courses: Course[] = [
  {
    id: 1,
    title: "페르소나 설정",
    subtitle: "Culture Learning",
    description: "인간과 AI가 공존하는 새로운 조직 문화를 이해하고 적응합니다.",
    bgGradient: "from-main to-sub",    // 어둠 → 밝음
    accent: "text-point",
    link: "/culture"
  },
  {
    id: 2,
    title: "AI 팀원 OJT",
    subtitle: "OJT Satisfaction Feedback",
    description: "AI 팀원에게 업무 지식을 가르치고, OJT 프로그램에 대한 소감을 받습니다.",
    bgGradient: "from-sub to-main",    // 밝음 → 어둠
    accent: "text-point",
    link: "/ojt-satisfaction"
  },
  {
    id: 3,
    title: "업무 지시",
    subtitle: "Task Command Lab",
    description: "명확한 지시가 최고의 결과를 만듭니다. 프롬프트 엔지니어링의 기초.",
    bgGradient: "from-main to-sub",    // 어둠 → 밝음
    accent: "text-point",
    link: "/prompt-lab"
  },
  {
    id: 4,
    title: "KVO Decoding Mission",
    subtitle: "Game-based Collaboration",
    description: "매뉴얼과 협업으로 완수하는 디코딩 미션. 팀워크를 강화합니다.",
    bgGradient: "from-sub to-main",    // 밝음 → 어둠
    accent: "text-point",
    link: "/synapse-game"
  },
];
