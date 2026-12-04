export interface PortableLabConfig {
  id: string;
  shortLabel: string;
  badge: string;
  status: string;
  title: string;
  subtitle: string;
  description: string;
  /** public/labs/<name>/index.html 정적 경로 */
  url: string;
  highlights: string[];
  techTags: string[];
}

/**
 * 독립형 실습 웹앱(Portable Sandbox) 레지스트리
 * - 다른 개발 환경에서 제작한 정적 HTML/ES-Module 시뮬레이터를 public/labs/<app>/ 에 배치하고
 *   여기에 항목 1건만 추가하면 공용 FullscreenLabModal로 즉시 전체화면 팝업 실행이 가능합니다.
 */
export const BRILS_3D_LAB: PortableLabConfig = {
  id: 'robotics-3d',
  shortLabel: '3D 시뮬레이터',
  badge: '3D WEBGL SANDBOX',
  status: '60fps · Z-Up 기구학',
  title: 'BRILS 3D 6축 협동로봇 · AMR 자유 실습 Lua 랩',
  subtitle: '6-DOF IK · 양방향 Lua IDE · 3D 컨베이어·PLC I/O · A* Nav2 LiDAR',
  description:
    '3-Pane 산업용 HMI 전체화면 워크벤치입니다. 6축 관절/직교(XYZ·RPY) 조그, 포즈 변수 저장, 비동기 Lua 한 줄 디버깅, 3D 컨베이어·포토센서 PLC 연동, 3D AMR 360° LiDAR 자율주행과 실무 7대 공정 허브를 팝업 전체화면으로 체험하세요.',
  url: '/labs/robotics-3d/index.html',
  highlights: [
    '6축 관절·직교 조그(FK/IK)',
    '양방향 Lua IDE (한 줄 디버깅)',
    '3D 컨베이어·포토센서 PLC 연동',
    '3D AMR 360° LiDAR · A* 자율주행',
    '워크벤치 1클릭 자동 변환 수신',
  ],
  techTags: ['Three.js WebGL', '6-DOF DLS IK', 'Async Lua Engine', '3D Nav2 A* · LiDAR'],
};

export const BRILS_WORKBENCH_LAB: PortableLabConfig = {
  id: 'brils-workbench',
  shortLabel: 'BRILS 워크벤치',
  badge: 'NEW · BR_STUDIO IDE',
  status: '기초 2D 5종 · 16 레시피 · 204 API',
  title: 'BRILS 실전 워크벤치 (기초 2D 랩 · 5단계 빌더 · .jspf)',
  subtitle: '기초 2D 원리 5종 · 5단계 Lua 빌더 · 실전 16 레시피 · .jspf 린터 · 204 API · 3-Tier 코파일럿',
  description:
    '실제 브릴스(br-studio.pages.dev) 공식 문법(m · rad · 1-based I/O · .jspf)을 단계별로 체득하는 학습·설계 스튜디오입니다. 기초 2D 원리 5종과 5단계 빈칸 빌더부터 16종 실전 레시피, 실시간 하드웨어 린터, 3D 시뮬레이터 1클릭 자동 변환 전송까지 지원합니다.',
  url: '/labs/brils-workbench/index.html',
  highlights: [
    '기초 2D 랩 5종 (pose_trans·계란판·TCP)',
    '5단계 빈칸 채우기 Lua 조립 빌더',
    '실전 16종 레시피 & .jspf/values.json 출력',
    '공식 204 API 역검색 & 하드웨어 린터',
    '▶ 3D 시뮬레이터 1클릭 자동 변환 실행',
  ],
  techTags: ['BR_Studio .jspf', '204 Official APIs', '5-Step Lua Builder', '3D Bridge Transpiler'],
};

export const PORTABLE_LABS: PortableLabConfig[] = [BRILS_3D_LAB, BRILS_WORKBENCH_LAB];
