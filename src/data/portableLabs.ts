export interface PortableLabConfig {
  id: string;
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
  badge: 'NEW · 3D WEBGL SANDBOX',
  status: '60fps · Z-Up 기구학',
  title: 'BRILS 3D 6축 협동로봇 · AMR 자유 실습 Lua 랩',
  subtitle: '6-DOF IK · 양방향 Lua IDE · 3D 컨베이어·PLC I/O · A* Nav2 LiDAR',
  description:
    '3-Pane 산업용 HMI 전체화면 워크벤치입니다. 6축 관절/직교(XYZ·RPY) 조그, 포즈 변수 저장, 비동기 Lua 한 줄 디버깅, 3D 컨베이어·포토센서 PLC 연동, 3D AMR 360° LiDAR 자율주행과 실무 7대 공정 복붙 허브를 팝업 전체화면으로 체험하세요.',
  url: '/labs/robotics-3d/index.html',
  highlights: [
    '6축 관절·직교 조그(FK/IK)',
    '양방향 Lua IDE (실행·한 줄 디버깅)',
    '3D 컨베이어·포토센서 PLC 연동',
    '3D AMR 360° LiDAR · A* 자율주행',
    '실무 7대 공정 복붙 허브',
  ],
  techTags: ['Three.js WebGL', '6-DOF DLS IK', 'Async Lua Engine', '3D Nav2 A* · LiDAR'],
};

export const PORTABLE_LABS: PortableLabConfig[] = [BRILS_3D_LAB];
