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
  status: '16종 레시피 · 8종 3D 워크셀',
  title: 'BRILS 3D 6축 협동로봇 · AMR 자유 실습 Lua 랩',
  subtitle: '6-DOF IK(≤0.5mm) · BRILS 공식 16종 레시피 · 8종 모듈형 워크셀 · A* Nav2 LiDAR',
  description:
    '3-Pane 산업용 HMI 전체화면 시뮬레이터입니다. BRILS 공식 16개 메이저 레시피(#01~#16) 선택 시 8종 모듈형 3D 워크셀(팔레타이징·컨베이어·PROFINET 3-Bin·장애물·비전 카메라·원호/나선 실링·CNC OP10/OP20 머신텐딩)로 자동 변환되어 실시간 3D 구동됩니다.',
  url: '/labs/robotics-3d/index.html',
  highlights: [
    'BRILS 공식 16종 레시피 전수 3D 구동',
    '8종 모듈형 공장 워크셀 자동 변환',
    '6축 FK/IK 조그 & 양방향 Lua 디버깅',
    '3D AMR 360° LiDAR · A* 자율주행',
    '워크벤치 1클릭 자동 변환 연동',
  ],
  techTags: ['Three.js WebGL', '16 BRILS Recipes', '8 Modular Workcells', '3D Nav2 A* · LiDAR'],
};

export const BRILS_WORKBENCH_LAB: PortableLabConfig = {
  id: 'brils-workbench',
  shortLabel: 'BRILS 워크벤치',
  badge: 'UPDATED · BR_STUDIO IDE',
  status: '기초 2D 5종 · 22 레시피(실증 6) · 204 API',
  title: 'BRILS 실전 워크벤치 (기초 2D · 22 레시피 · 현장 실증 6종)',
  subtitle: '기초 2D 원리 5종 · 5단계 Lua 빌더 · 실전 22 레시피(송도 현장 실증 6종 포함) · .jspf 린터 · 204 API',
  description:
    '실제 브릴스(br-studio.pages.dev) 공식 문법(m · rad · 1-based I/O · .jspf)을 단계별로 체득하는 학습·설계 스튜디오입니다. 기존 16종에 브릴스 송도 본사 현장 견학 실증 6종(#17~#22: 박스 팔레타이징·AMR·리니어/PLC·외곽 경로·TCP 피벗·아크 용접) 영상과 3단계 셋업 지시서를 통합했습니다.',
  url: '/labs/brils-workbench/index.html',
  highlights: [
    '기초 2D 랩 5종 · 5단계 빈칸 빌더',
    '실전 22종 레시피 (송도 현장 실증 6종 영상 포함)',
    '.jspf / values.json 출력 & 실시간 린터',
    '공식 204 API 역검색 & 3단계 셋업 지시서',
    '▶ 3D 시뮬레이터 1클릭 자동 변환 실행',
  ],
  techTags: ['BR_Studio .jspf', '22 Recipes (6 Field)', '204 Official APIs', '3D Bridge Transpiler'],
};

export const PORTABLE_LABS: PortableLabConfig[] = [BRILS_3D_LAB, BRILS_WORKBENCH_LAB];
