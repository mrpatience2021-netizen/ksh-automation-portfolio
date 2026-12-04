/**
 * Three.js 3D 6-Axis BRILS-Inspired Cobot Workcell Renderer
 * Supports 8 Modular Industrial Factory Workcell Layouts around a unified 6-Axis Cobot Base:
 *   1) standard        - Pick & Place + PLC Signal Tower
 *   2) pallet          - N x M Multi-layer Palletizing + User Frame (uf1) Axis Triad
 *   3) conveyor        - 3D Belt Conveyor + Photo-Eye Sensor (DI_4) + Out Tray
 *   4) sorting         - 3-Bin Multi-SKU Sorting (PROFINET Bin A / B / C)
 *   5) obstacle        - Center Safety Obstacle Pillar + P_MID Clearance Marker
 *   6) vision          - Overhead 2D Vision Camera Gantry + Laser Scan Flash + Rotated Part
 *   7) sealing         - Precision Machining Surface Plate + Circular Sealing Groove + F/T Ring
 *   8) tending_single / tending_dual / tending_double
 *                      - CNC OP10 / OP20 Machining Booths with Animated Sliding Doors, Chucks,
 *                        Status Beacons, IN/OUT Buffers, and Optional Twin Double-Gripper
 *
 * Inside `robotRoot` (rotated -90 deg around X), all coordinates are exact Robot Z-Up in meters (mm / 1000).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ROBOT_LINKS, forwardKinematics } from '../engine/kinematics.js';

const MM = 0.001;
const DEG2RAD = Math.PI / 180;

export const WORKCELL_META = {
  standard:       { label: '표준 Pick & Place · PLC I/O 셀', badge: 'CELL 01' },
  pallet:         { label: 'N×M 다단 팔레타이징 (uf1) 셀', badge: 'CELL 02' },
  conveyor:       { label: '컨베이어 포토센서(DI_4) 투입 셀', badge: 'CELL 03' },
  sorting:        { label: 'PROFINET 다품종 3-Bin 분기 셀', badge: 'CELL 04' },
  obstacle:       { label: '중앙 장애물 우회 · 블렌드 셀', badge: 'CELL 05' },
  vision:         { label: '2D 비전 카메라 TCP 소켓 보정 셀', badge: 'CELL 06' },
  sealing:        { label: '정밀 실링(movec/spiral) · 힘 제어 셀', badge: 'CELL 07' },
  tending_single: { label: 'CNC 1:1 머신텐딩 (OP10) 셀', badge: 'CELL 08A' },
  tending_dual:   { label: 'CNC 듀얼 머신텐딩 (OP10·OP20) 셀', badge: 'CELL 08B' },
  tending_double: { label: 'CNC 더블 그리퍼 머신텐딩 셀', badge: 'CELL 08C' }
};

function createAxisTriad(len = 0.075) {
  const g = new THREE.Group();
  const mk = (dir, color) => {
    const mat = new THREE.MeshBasicMaterial({ color });
    const geo = new THREE.CylinderGeometry(0.0022, 0.0022, len, 8);
    const mesh = new THREE.Mesh(geo, mat);
    if (dir === 'x') { mesh.rotation.z = -Math.PI / 2; mesh.position.x = len / 2; }
    if (dir === 'y') { mesh.position.y = len / 2; }
    if (dir === 'z') { mesh.rotation.x = Math.PI / 2; mesh.position.z = len / 2; }
    return mesh;
  };
  g.add(mk('x', 0xef4444), mk('y', 0x22c55e), mk('z', 0x3b82f6));
  return g;
}

function makeLabelSprite(text, bgColor = 'rgba(15,23,42,0.85)', textColor = '#E2E8F0', scaleW = 0.19) {
  const canvas = document.createElement('canvas');
  canvas.width = 288;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(6, 8, 276, 48, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.38)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = '600 21px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 144, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scaleW, scaleW * (64 / 288), 1);
  return sprite;
}

export class ArmScene3D {
  constructor(container) {
    this.container = container;
    this.disposed = false;
    this.joints = [0, 18, 76, 0, 86, 0];
    this.gripperClosed = false;
    this.gripperAnim = 0;
    this.doubleGripperEnabled = false;
    this.workcellMode = 'standard';
    this.conveyorRunning = false;
    this.conveyorOffset = 0;
    this.workpieces = [];
    this.heldWorkpiece = null;
    this.heldSecondary = null;
    this.trails = [];
    this.currentTrail = null;
    this.onSensorChange = null;
    this._lastSensorState = false;
    this._visionFlash = 0;
    this._forceActive = false;
    this._forcePulse = 0;
    this._cncState = {
      1: { doorOpen: true, doorAnim: 1, status: 'idle' },
      2: { doorOpen: true, doorAnim: 1, status: 'idle' }
    };

    this._initScene();
    this._buildBaseEnvironment();
    this._buildModularWorkcells();
    this._buildRobot();
    this.setWorkcellMode('standard');
    this.applyJoints(this.joints);
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.22);

    const w = this.container.clientWidth || 720;
    const h = this.container.clientHeight || 520;
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.05, 20);
    this.camera.position.set(1.18, 0.92, 1.05);

    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.target.set(0.26, 0.22, -0.05);
    this.controls.minDistance = 0.45;
    this.controls.maxDistance = 3.2;
    this.controls.maxPolarAngle = Math.PI * 0.49;

    this.hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.85);
    this.scene.add(this.hemiLight);

    const key = new THREE.DirectionalLight(0xffffff, 1.35);
    key.position.set(1.8, 2.6, 1.6);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    key.shadow.camera.near = 0.5;
    key.shadow.camera.far = 7;
    key.shadow.camera.left = -1.2;
    key.shadow.camera.right = 1.2;
    key.shadow.camera.top = 1.2;
    key.shadow.camera.bottom = -1.2;
    key.shadow.bias = -0.0005;
    this.scene.add(key);

    const rim = new THREE.DirectionalLight(0x38bdf8, 0.45);
    rim.position.set(-1.5, 1.2, -1.4);
    this.scene.add(rim);

    // Root container rotated so local axes are exact Robot Z-Up (+X fwd, +Y left, +Z up)
    this.robotRoot = new THREE.Group();
    this.robotRoot.rotation.x = -Math.PI / 2;
    this.scene.add(this.robotRoot);

    this._onResize = () => {
      if (this.disposed) return;
      const nw = this.container.clientWidth || 720;
      const nh = this.container.clientHeight || 520;
      this.camera.aspect = nw / nh;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', this._onResize);
    this._ro = new ResizeObserver(this._onResize);
    this._ro.observe(this.container);
  }

  _buildBaseEnvironment() {
    this.floorMat = new THREE.MeshStandardMaterial({ color: 0x0d121c, roughness: 0.9, metalness: 0.1 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.gridHelper = new THREE.GridHelper(3.6, 36, 0x263449, 0x161f2e);
    this.gridHelper.position.y = -0.001;
    this.scene.add(this.gridHelper);

    // Workspace reachability ring (720mm radius)
    const ringGeo = new THREE.RingGeometry(0.715, 0.722, 72);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.32, side: THREE.DoubleSide });
    const reachRing = new THREE.Mesh(ringGeo, ringMat);
    reachRing.position.z = 0.001;
    this.robotRoot.add(reachRing);

    // Base world triad
    const baseTriad = createAxisTriad(0.11);
    baseTriad.position.z = 0.003;
    this.robotRoot.add(baseTriad);

    // Industrial Workbench Table Pad
    this.benchMat = new THREE.MeshStandardMaterial({ color: 0x151d2b, roughness: 0.7, metalness: 0.25 });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.14, 0.02), this.benchMat);
    bench.position.set(0.22, 0.03, -0.01);
    bench.receiveShadow = true;
    this.robotRoot.add(bench);

    // Trail container
    this.trailGroup = new THREE.Group();
    this.robotRoot.add(this.trailGroup);
  }

  _buildModularWorkcells() {
    // ------------------------------------------------------------------
    // MODULE A: PICK Station Pad (used by standard, pallet, sorting, obstacle, vision, sealing)
    // ------------------------------------------------------------------
    this.pickStationGroup = new THREE.Group();
    const padMatPick = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5, metalness: 0.3 });
    const pickPad = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.145, 0.016), padMatPick);
    pickPad.position.set(0.38, 0.20, 0.008);
    pickPad.receiveShadow = true;
    this.pickStationGroup.add(pickPad);
    const pickLbl = makeLabelSprite('PICK / FEEDER', 'rgba(30,58,138,0.88)', '#93C5FD');
    pickLbl.position.set(0.38, 0.20, 0.145);
    this.pickStationGroup.add(pickLbl);
    this.robotRoot.add(this.pickStationGroup);

    // ------------------------------------------------------------------
    // MODULE B: PLACE / 2x2 PALLET Station (FIXED Y-axis alignment for +X/+Y uf1!)
    // Center (382.5, -202.5). Slots: X in {345, 420}, Y in {-240, -165}
    // P_PALLET_0 = (345, -240) so +X(0..+75) & +Y(0..+75) stay 100% INSIDE the green mat!
    // ------------------------------------------------------------------
    this.placePalletGroup = new THREE.Group();
    const padMatPlace = new THREE.MeshStandardMaterial({ color: 0x14382c, roughness: 0.5, metalness: 0.3 });
    const placePad = new THREE.Mesh(new THREE.BoxGeometry(0.195, 0.195, 0.016), padMatPlace);
    placePad.position.set(0.3825, -0.2025, 0.008);
    placePad.receiveShadow = true;
    this.placePalletGroup.add(placePad);

    const slotMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.72 });
    for (let c = 0; c < 2; c++) {
      for (let r = 0; r < 2; r++) {
        const sx = 0.345 + c * 0.075;
        const sy = -0.240 + r * 0.075;
        const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.056, 0.056, 0.002));
        const slot = new THREE.LineSegments(edges, slotMat);
        slot.position.set(sx, sy, 0.017);
        this.placePalletGroup.add(slot);
      }
    }
    // User Frame (uf1) origin marker right at P_PALLET_0 (345, -240)
    this.uf1MarkerGroup = new THREE.Group();
    const uf1Triad = createAxisTriad(0.068);
    uf1Triad.position.set(0.345, -0.240, 0.018);
    const uf1Lbl = makeLabelSprite('uf1 (0,0)', 'rgba(6,95,70,0.9)', '#A7F3D0', 0.13);
    uf1Lbl.position.set(0.315, -0.285, 0.06);
    this.uf1MarkerGroup.add(uf1Triad, uf1Lbl);
    this.placePalletGroup.add(this.uf1MarkerGroup);

    const placeLbl = makeLabelSprite('PLACE / PALLET', 'rgba(6,78,59,0.88)', '#6EE7B7');
    placeLbl.position.set(0.3825, -0.2025, 0.155);
    this.placePalletGroup.add(placeLbl);
    this.robotRoot.add(this.placePalletGroup);

    // ------------------------------------------------------------------
    // MODULE C: PLC Signal Tower Lamp (standard)
    // ------------------------------------------------------------------
    this.towerLampGroup = new THREE.Group();
    const pole = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.016, 0.24, 14),
      new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.7, roughness: 0.35 })
    );
    pole.rotation.x = Math.PI / 2;
    pole.position.set(-0.14, -0.32, 0.12);
    this.towerLampGroup.add(pole);

    this.lampGreenMat = new THREE.MeshStandardMaterial({ color: 0x10b981, emissive: 0x059669, emissiveIntensity: 0.7 });
    this.lampAmberMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, emissive: 0x78350f, emissiveIntensity: 0.15 });
    this.lampRedMat   = new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x7f1d1d, emissiveIntensity: 0.15 });
    const lG = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 16), this.lampGreenMat);
    const lA = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 16), this.lampAmberMat);
    const lR = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.036, 16), this.lampRedMat);
    lG.rotation.x = lA.rotation.x = lR.rotation.x = Math.PI / 2;
    lG.position.set(-0.14, -0.32, 0.258);
    lA.position.set(-0.14, -0.32, 0.296);
    lR.position.set(-0.14, -0.32, 0.334);
    this.towerLampGroup.add(lG, lA, lR);
    this.robotRoot.add(this.towerLampGroup);

    // ------------------------------------------------------------------
    // MODULE D: 3D Conveyor Belt Assembly + Photo-Eye Sensor DI_4
    // ------------------------------------------------------------------
    this.conveyorGroup = new THREE.Group();
    const convFrame = new THREE.Mesh(
      new THREE.BoxGeometry(0.56, 0.14, 0.048),
      new THREE.MeshStandardMaterial({ color: 0x263142, roughness: 0.45, metalness: 0.65 })
    );
    convFrame.position.set(-0.025, 0.40, 0.024);
    convFrame.castShadow = true;
    convFrame.receiveShadow = true;
    this.conveyorGroup.add(convFrame);

    const convBelt = new THREE.Mesh(
      new THREE.BoxGeometry(0.54, 0.11, 0.008),
      new THREE.MeshStandardMaterial({ color: 0x11151d, roughness: 0.85, metalness: 0.1 })
    );
    convBelt.position.set(-0.025, 0.40, 0.052);
    convBelt.receiveShadow = true;
    this.conveyorGroup.add(convBelt);

    this.beltSlats = [];
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    for (let i = 0; i < 12; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.105, 0.003), slatMat);
      slat.position.set(-0.27 + i * 0.045, 0.40, 0.057);
      this.conveyorGroup.add(slat);
      this.beltSlats.push(slat);
    }

    const postMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.085), postMat);
    postL.position.set(0.17, 0.475, 0.068);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.085), postMat);
    postR.position.set(0.17, 0.325, 0.068);
    this.conveyorGroup.add(postL, postR);

    this.sensorBeamMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.7 });
    this.sensorBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.0022, 0.0022, 0.14, 8), this.sensorBeamMat);
    this.sensorBeam.position.set(0.17, 0.40, 0.084);
    this.conveyorGroup.add(this.sensorBeam);

    const convLbl = makeLabelSprite('CONVEYOR + DI_4', 'rgba(120,53,15,0.9)', '#FCD34D');
    convLbl.position.set(0.02, 0.40, 0.165);
    this.conveyorGroup.add(convLbl);
    this.robotRoot.add(this.conveyorGroup);

    // ------------------------------------------------------------------
    // MODULE E: 3-Bin PROFINET Sorting Bins (A Blue / B Green / C Amber)
    // ------------------------------------------------------------------
    this.sortingGroup = new THREE.Group();
    const binDefs = [
      { x: 0.42, y: -0.10, color: 0x2563eb, label: 'BIN A (SKU 1)', bg: 'rgba(30,64,175,0.9)', fg: '#BFDBFE' },
      { x: 0.42, y: -0.23, color: 0x059669, label: 'BIN B (SKU 2)', bg: 'rgba(6,95,70,0.9)', fg: '#A7F3D0' },
      { x: 0.28, y: -0.28, color: 0xd97706, label: 'BIN C (SKU 3)', bg: 'rgba(146,64,14,0.9)', fg: '#FDE68A' }
    ];
    for (const b of binDefs) {
      const matBin = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.45, metalness: 0.25 });
      const base = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.105, 0.014), matBin);
      base.position.set(b.x, b.y, 0.007);
      base.receiveShadow = true;
      const wallMat = new THREE.MeshStandardMaterial({ color: b.color, roughness: 0.5, transparent: true, opacity: 0.42 });
      const wall1 = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.008, 0.042), wallMat);
      wall1.position.set(b.x, b.y + 0.049, 0.028);
      const wall2 = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.008, 0.042), wallMat);
      wall2.position.set(b.x, b.y - 0.049, 0.028);
      const wall3 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.105, 0.042), wallMat);
      wall3.position.set(b.x + 0.049, b.y, 0.028);
      const wall4 = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.105, 0.042), wallMat);
      wall4.position.set(b.x - 0.049, b.y, 0.028);
      const lbl = makeLabelSprite(b.label, b.bg, b.fg, 0.155);
      lbl.position.set(b.x, b.y, 0.115);
      this.sortingGroup.add(base, wall1, wall2, wall3, wall4, lbl);
    }
    this.sortingGroup.visible = false;
    this.robotRoot.add(this.sortingGroup);

    // ------------------------------------------------------------------
    // MODULE F: Center Obstacle Pillar + P_MID Clearance Halo
    // ------------------------------------------------------------------
    this.obstaclePillar = new THREE.Group();
    const pilMesh = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.09, 0.22),
      new THREE.MeshStandardMaterial({ color: 0x991b1b, roughness: 0.5, metalness: 0.25 })
    );
    pilMesh.position.set(0.38, 0.0, 0.11);
    pilMesh.castShadow = true;
    const pilTop = new THREE.Mesh(
      new THREE.BoxGeometry(0.094, 0.094, 0.014),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4 })
    );
    pilTop.position.set(0.38, 0.0, 0.222);
    const pilLbl = makeLabelSprite('OBSTACLE (H=220)', 'rgba(127,29,29,0.92)', '#FCA5A5');
    pilLbl.position.set(0.38, 0.0, 0.275);
    // P_MID clearance marker ring at Z=340mm
    const midRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.042, 0.003, 10, 24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.7 })
    );
    midRing.position.set(0.38, 0.0, 0.34);
    this.obstaclePillar.add(pilMesh, pilTop, pilLbl, midRing);
    this.obstaclePillar.visible = false;
    this.robotRoot.add(this.obstaclePillar);

    // ------------------------------------------------------------------
    // MODULE G: Overhead 2D Vision Camera Gantry + Green Scan Cone
    // ------------------------------------------------------------------
    this.visionGroup = new THREE.Group();
    const gantryMat = new THREE.MeshStandardMaterial({ color: 0x334155, metalness: 0.72, roughness: 0.35 });
    const gPost = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.40), gantryMat);
    gPost.position.set(0.51, 0.20, 0.20);
    gPost.castShadow = true;
    const gArm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.028, 0.026), gantryMat);
    gArm.position.set(0.44, 0.20, 0.39);
    const camBody = new THREE.Mesh(
      new THREE.BoxGeometry(0.054, 0.054, 0.068),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.6, roughness: 0.3 })
    );
    camBody.position.set(0.38, 0.20, 0.355);
    const camLens = new THREE.Mesh(
      new THREE.CylinderGeometry(0.018, 0.020, 0.022, 18),
      new THREE.MeshStandardMaterial({ color: 0x06b6d4, emissive: 0x0891b2, emissiveIntensity: 0.5 })
    );
    camLens.rotation.x = Math.PI / 2;
    camLens.position.set(0.38, 0.20, 0.312);

    this.visionConeMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.14,
      side: THREE.DoubleSide
    });
    const scanCone = new THREE.Mesh(new THREE.ConeGeometry(0.095, 0.28, 24, 1, true), this.visionConeMat);
    scanCone.rotation.x = Math.PI / 2;
    scanCone.position.set(0.38, 0.20, 0.165);

    const visLbl = makeLabelSprite('VISION CAM (TCP:5000)', 'rgba(6,78,59,0.92)', '#6EE7B7', 0.22);
    visLbl.position.set(0.38, 0.20, 0.465);
    this.visionGroup.add(gPost, gArm, camBody, camLens, scanCone, visLbl);
    this.visionGroup.visible = false;
    this.robotRoot.add(this.visionGroup);

    // ------------------------------------------------------------------
    // MODULE H: Precision Sealing & Force-Control Surface Plate (380, 0)
    // ------------------------------------------------------------------
    this.sealingGroup = new THREE.Group();
    const plate = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.24, 0.024),
      new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4, metalness: 0.6 })
    );
    plate.position.set(0.38, 0.0, 0.012);
    plate.receiveShadow = true;

    // Machined cylindrical aluminum housing for arc/spiral sealing & force press
    const housing = new THREE.Mesh(
      new THREE.CylinderGeometry(0.072, 0.078, 0.036, 32),
      new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.3, metalness: 0.78 })
    );
    housing.rotation.x = Math.PI / 2;
    housing.position.set(0.38, 0.0, 0.042);
    housing.castShadow = true;
    housing.receiveShadow = true;

    // Gold sealing groove ring (R = 55mm)
    const grooveRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.055, 0.0028, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b })
    );
    grooveRing.position.set(0.38, 0.0, 0.062);

    // Center press-fit bore ring
    const boreRing = new THREE.Mesh(
      new THREE.TorusGeometry(0.022, 0.003, 10, 28),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    boreRing.position.set(0.38, 0.0, 0.062);

    const sealLbl = makeLabelSprite('PRECISION JIG (SEAL / F/T)', 'rgba(30,41,59,0.92)', '#FDE68A', 0.23);
    sealLbl.position.set(0.38, 0.0, 0.165);
    this.sealingGroup.add(plate, housing, grooveRing, boreRing, sealLbl);
    this.sealingGroup.visible = false;
    this.robotRoot.add(this.sealingGroup);

    // ------------------------------------------------------------------
    // MODULE I: CNC Machine Tending Booths (OP10 + OP20) & IN/OUT Buffers
    // ------------------------------------------------------------------
    this.tendingCommonGroup = new THREE.Group();
    const inPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.13, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.5, metalness: 0.3 })
    );
    inPad.position.set(0.18, 0.31, 0.008);
    const inLbl = makeLabelSprite('IN BUFFER (RAW)', 'rgba(30,64,175,0.9)', '#BFDBFE', 0.17);
    inLbl.position.set(0.18, 0.31, 0.135);

    const outPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.13, 0.13, 0.016),
      new THREE.MeshStandardMaterial({ color: 0x047857, roughness: 0.5, metalness: 0.3 })
    );
    outPad.position.set(0.18, -0.31, 0.008);
    const outLbl = makeLabelSprite('OUT BUFFER (FIN)', 'rgba(6,95,70,0.9)', '#A7F3D0', 0.17);
    outLbl.position.set(0.18, -0.31, 0.135);

    this.tendingCommonGroup.add(inPad, inLbl, outPad, outLbl);
    this.tendingCommonGroup.visible = false;
    this.robotRoot.add(this.tendingCommonGroup);

    this.cncBooth1 = this._createCncBooth(0.41, 0.16, 'CNC OP10', 1);
    this.cncBooth1.group.visible = false;
    this.robotRoot.add(this.cncBooth1.group);

    this.cncBooth2 = this._createCncBooth(0.41, -0.16, 'CNC OP20', 2);
    this.cncBooth2.group.visible = false;
    this.robotRoot.add(this.cncBooth2.group);
  }

  _createCncBooth(cx, cy, label, unitId) {
    const group = new THREE.Group();
    const bodyMat = new THREE.MeshStandardMaterial({ color: 0x263245, roughness: 0.45, metalness: 0.55 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.4, metalness: 0.7 });

    // Base pedestal inside CNC
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.052), bodyMat);
    base.position.set(cx, cy, 0.026);
    base.receiveShadow = true;

    // Back wall (+X side) & Side walls (+Y, -Y) — front (-X facing robot) stays open for sliding door!
    const backWall = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.22, 0.24), bodyMat);
    backWall.position.set(cx + 0.102, cy, 0.17);
    const sideL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.24), bodyMat);
    sideL.position.set(cx, cy + 0.102, 0.17);
    const sideR = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.016, 0.24), bodyMat);
    sideR.position.set(cx, cy - 0.102, 0.17);
    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.018), trimMat);
    roof.position.set(cx, cy, 0.295);

    // Rotary CNC Chuck inside booth at (cx - 0.02, cy, z=0.068)
    const chuck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.036, 0.042, 0.032, 24),
      new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.85, roughness: 0.25 })
    );
    chuck.rotation.x = Math.PI / 2;
    chuck.position.set(cx - 0.02, cy, 0.068);

    // Animated Translucent Sliding Safety Door on front (-X face)
    const doorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.36,
      roughness: 0.2,
      metalness: 0.3
    });
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.010, 0.18, 0.22), doorMat);
    door.position.set(cx - 0.105, cy, 0.17);

    // Status Beacon on roof
    const beaconMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.7
    });
    const beacon = new THREE.Mesh(new THREE.CylinderGeometry(0.020, 0.022, 0.036, 16), beaconMat);
    beacon.rotation.x = Math.PI / 2;
    beacon.position.set(cx, cy, 0.322);

    const lbl = makeLabelSprite(label, unitId === 1 ? 'rgba(30,58,138,0.92)' : 'rgba(88,28,135,0.92)', '#F8FAFC', 0.16);
    lbl.position.set(cx, cy, 0.39);

    group.add(base, backWall, sideL, sideR, roof, chuck, door, beacon, lbl);
    return { group, door, beaconMat, baseCy: cy, unitId };
  }

  _buildRobot() {
    const { L0, L1, L2, L3, L4, L5 } = ROBOT_LINKS;
    const matShell = new THREE.MeshStandardMaterial({ color: 0xe6ebf2, roughness: 0.34, metalness: 0.22 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.55 });
    const matAccent = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.35 });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.78 });

    const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.055, 28), matDark);
    basePed.rotation.x = Math.PI / 2;
    basePed.position.z = 0.0275;
    basePed.castShadow = true;
    this.robotRoot.add(basePed);

    this.j1Group = new THREE.Group();
    this.robotRoot.add(this.j1Group);
    const j1Col = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, (L0 - 45) * MM, 24), matShell);
    j1Col.rotation.x = Math.PI / 2;
    j1Col.position.z = (0.045 + (L0 - 45) * MM / 2);
    j1Col.castShadow = true;
    this.j1Group.add(j1Col);

    this.j2Group = new THREE.Group();
    this.j2Group.position.z = L0 * MM;
    this.j1Group.add(this.j2Group);

    const j2Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.135, 24), matDark);
    j2Drum.castShadow = true;
    this.j2Group.add(j2Drum);
    const j2Cap = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.142, 24), matAccent);
    this.j2Group.add(j2Cap);

    const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, L1 * MM, 20), matShell);
    upperArm.rotation.x = Math.PI / 2;
    upperArm.position.z = (L1 * MM) / 2;
    upperArm.castShadow = true;
    this.j2Group.add(upperArm);

    this.j3Group = new THREE.Group();
    this.j3Group.position.z = L1 * MM;
    this.j2Group.add(this.j3Group);

    const j3Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.115, 22), matDark);
    j3Drum.castShadow = true;
    this.j3Group.add(j3Drum);

    const foreArm1 = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.040, L2 * MM, 20), matShell);
    foreArm1.rotation.x = Math.PI / 2;
    foreArm1.position.z = (L2 * MM) / 2;
    foreArm1.castShadow = true;
    this.j3Group.add(foreArm1);

    this.j4Group = new THREE.Group();
    this.j4Group.position.z = L2 * MM;
    this.j3Group.add(this.j4Group);

    const j4Collar = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.039, 0.022, 20), matDark);
    j4Collar.rotation.x = Math.PI / 2;
    this.j4Group.add(j4Collar);

    const foreArm2 = new THREE.Mesh(new THREE.CylinderGeometry(0.031, 0.035, L3 * MM, 18), matShell);
    foreArm2.rotation.x = Math.PI / 2;
    foreArm2.position.z = (L3 * MM) / 2;
    foreArm2.castShadow = true;
    this.j4Group.add(foreArm2);

    this.j5Group = new THREE.Group();
    this.j5Group.position.z = L3 * MM;
    this.j4Group.add(this.j5Group);

    const j5Drum = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.082, 20), matDark);
    j5Drum.castShadow = true;
    this.j5Group.add(j5Drum);

    this.statusRingMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
    const statusRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.0045, 10, 28), this.statusRingMat);
    statusRing.rotation.x = Math.PI / 2;
    statusRing.position.z = 0.022;
    this.j5Group.add(statusRing);

    const wristLink = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, L4 * MM, 18), matShell);
    wristLink.rotation.x = Math.PI / 2;
    wristLink.position.z = (L4 * MM) / 2;
    this.j5Group.add(wristLink);

    this.j6Group = new THREE.Group();
    this.j6Group.position.z = L4 * MM;
    this.j5Group.add(this.j6Group);

    // Flange + F/T Sensor glowing collar
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.016, 20), matMetal);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = 0.008;
    this.j6Group.add(flange);

    this.ftRingMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.0 });
    const ftRing = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.0045, 10, 28), this.ftRingMat);
    ftRing.position.z = 0.015;
    this.j6Group.add(ftRing);

    // Parallel Gripper Body (Primary Gripper #1)
    const gripBody = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.038, 0.038), matDark);
    gripBody.position.z = 0.034;
    gripBody.castShadow = true;
    this.j6Group.add(gripBody);

    const fingerGeo = new THREE.BoxGeometry(0.010, 0.018, 0.054);
    this.fingerL = new THREE.Mesh(fingerGeo, matMetal);
    this.fingerR = new THREE.Mesh(fingerGeo, matMetal);
    this.fingerL.position.set(-0.026, 0, 0.078);
    this.fingerR.position.set(0.026, 0, 0.078);
    this.fingerL.castShadow = true;
    this.fingerR.castShadow = true;
    this.j6Group.add(this.fingerL, this.fingerR);

    // Optional Secondary Side Gripper (#2) for Double-Gripper Machine Tending (#15)
    this.doubleGripperMount = new THREE.Group();
    const mountBar = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.068, 0.020), matAccent);
    mountBar.position.set(0, 0.044, 0.030);
    const grip2Body = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.032, 0.032), matDark);
    grip2Body.position.set(0, 0.068, 0.046);
    const f2L = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.014, 0.044), new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.6 }));
    const f2R = f2L.clone();
    f2L.position.set(-0.020, 0.068, 0.078);
    f2R.position.set(0.020, 0.068, 0.078);
    this.doubleGripperMount.add(mountBar, grip2Body, f2L, f2R);
    this.doubleGripperMount.visible = false;
    this.j6Group.add(this.doubleGripperMount);

    // TCP Frame at z = L5
    this.tcpGroup = new THREE.Group();
    this.tcpGroup.position.z = L5 * MM;
    this.j6Group.add(this.tcpGroup);
    this.tcpGroup.add(createAxisTriad(0.068));
  }

  setStatusColor(hex) {
    if (this.statusRingMat) this.statusRingMat.color.setHex(hex);
  }

  setTheme(theme) {
    const isLight = theme === 'light';
    const bgHex = isLight ? 0xe7edf5 : 0x0b0f17;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, isLight ? 0.14 : 0.22);
    if (this.floorMat) this.floorMat.color.setHex(isLight ? 0xdce4ef : 0x0d121c);
    if (this.benchMat) this.benchMat.color.setHex(isLight ? 0xcbd5e1 : 0x151d2b);
    if (this.hemiLight) {
      this.hemiLight.color.setHex(isLight ? 0xffffff : 0xdbeafe);
      this.hemiLight.groundColor.setHex(isLight ? 0x94a3b8 : 0x1e293b);
      this.hemiLight.intensity = isLight ? 1.15 : 0.85;
    }
    if (this.gridHelper) {
      this.scene.remove(this.gridHelper);
      this.gridHelper = new THREE.GridHelper(3.6, 36, isLight ? 0x94a3b8 : 0x263449, isLight ? 0xcbd5e1 : 0x161f2e);
      this.gridHelper.position.y = -0.001;
      this.scene.add(this.gridHelper);
    }
  }

  setObstacleVisible(visible) {
    if (this.obstaclePillar) this.obstaclePillar.visible = Boolean(visible);
  }

  setConveyorRunning(running) {
    this.conveyorRunning = Boolean(running);
  }

  setDoubleGripper(enabled) {
    this.doubleGripperEnabled = Boolean(enabled);
    if (this.doubleGripperMount) this.doubleGripperMount.visible = this.doubleGripperEnabled;
  }

  flashVisionScan() {
    this._visionFlash = 1.0;
  }

  setForceActive(active) {
    this._forceActive = Boolean(active);
  }

  setCncDoor(unitId, open) {
    const st = this._cncState[unitId];
    if (st) st.doorOpen = Boolean(open);
  }

  setCncStatus(unitId, status) {
    const st = this._cncState[unitId];
    if (!st) return;
    st.status = status; // 'idle' | 'machining' | 'done'
    const booth = unitId === 1 ? this.cncBooth1 : this.cncBooth2;
    if (!booth) return;
    if (status === 'machining') {
      booth.beaconMat.color.setHex(0xf59e0b);
      booth.beaconMat.emissive.setHex(0xd97706);
    } else if (status === 'done') {
      booth.beaconMat.color.setHex(0x10b981);
      booth.beaconMat.emissive.setHex(0x059669);
    } else {
      booth.beaconMat.color.setHex(0x38bdf8);
      booth.beaconMat.emissive.setHex(0x0284c7);
    }
  }

  _clearWorkpieces() {
    for (const wp of this.workpieces) {
      if (wp.mesh.parent) wp.mesh.parent.remove(wp.mesh);
    }
    this.workpieces = [];
    this.heldWorkpiece = null;
  }

  _createWorkpiece(xMm, yMm, zMm, colorHex = 0x3b82f6, opts = {}) {
    const isCyl = Boolean(opts.cylinder);
    const geo = isCyl
      ? new THREE.CylinderGeometry(0.022, 0.022, 0.048, 22)
      : new THREE.BoxGeometry(0.048, 0.048, 0.048);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: isCyl ? 0.55 : 0.2 });
    const mesh = new THREE.Mesh(geo, mat);
    if (isCyl) mesh.rotation.x = Math.PI / 2;
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Top orientation stripe so 90-deg cross-layer rotation & vision alignment are immediately visible
    if (!isCyl) {
      const topCap = new THREE.Mesh(
        new THREE.BoxGeometry(0.042, 0.012, 0.003),
        new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 })
      );
      topCap.position.z = 0.025;
      mesh.add(topCap);
    }

    mesh.position.set(xMm * MM, yMm * MM, zMm * MM);
    if (opts.rzDeg) mesh.rotation.z = opts.rzDeg * DEG2RAD;
    this.robotRoot.add(mesh);

    const wp = {
      mesh,
      onConveyor: Boolean(opts.onConveyor),
      picked: false,
      placed: false,
      autoFeed: Boolean(opts.autoFeed),
      isCyl
    };
    this.workpieces.push(wp);
    return wp;
  }

  setWorkcellMode(mode) {
    this.workcellMode = mode in WORKCELL_META ? mode : 'standard';
    this._clearWorkpieces();
    this.clearTrails();
    this.conveyorRunning = false;
    this._forceActive = false;
    this.setDoubleGripper(this.workcellMode === 'tending_double');
    this.setCncDoor(1, true);
    this.setCncDoor(2, true);
    this.setCncStatus(1, 'idle');
    this.setCncStatus(2, 'idle');

    // Toggle all 8 modular hardware groups cleanly
    const m = this.workcellMode;
    const isTending = m === 'tending_single' || m === 'tending_dual' || m === 'tending_double';

    this.pickStationGroup.visible   = ['standard', 'pallet', 'sorting', 'obstacle', 'vision', 'sealing'].includes(m);
    this.placePalletGroup.visible   = ['standard', 'pallet', 'conveyor', 'obstacle', 'vision'].includes(m);
    this.uf1MarkerGroup.visible     = m === 'pallet';
    this.towerLampGroup.visible     = m === 'standard';
    this.conveyorGroup.visible      = m === 'conveyor';
    this.sortingGroup.visible       = m === 'sorting';
    this.obstaclePillar.visible     = m === 'obstacle';
    this.visionGroup.visible        = m === 'vision';
    this.sealingGroup.visible       = m === 'sealing';
    this.tendingCommonGroup.visible = isTending;
    this.cncBooth1.group.visible    = isTending;
    this.cncBooth2.group.visible    = m === 'tending_dual';

    // Spawn authentic workpieces per workcell layout
    if (m === 'conveyor') {
      this._createWorkpiece(-160, 400, 80, 0xf59e0b, { onConveyor: true });
      this._createWorkpiece(-290, 400, 80, 0x38bdf8, { onConveyor: true });
    } else if (m === 'pallet') {
      const colors = [0x3b82f6, 0x06b6d4, 0x8b5cf6, 0x10b981, 0xf59e0b, 0xec4899, 0x6366f1, 0x14b8a6];
      for (let i = 0; i < 8; i++) {
        const wp = this._createWorkpiece(380, 200, 40, colors[i], { autoFeed: true });
        wp.mesh.visible = i === 0;
      }
    } else if (m === 'sorting') {
      const colors = [0x3b82f6, 0x10b981, 0xf59e0b];
      for (let i = 0; i < 3; i++) {
        const wp = this._createWorkpiece(380, 200, 40, colors[i], { autoFeed: true });
        wp.mesh.visible = i === 0;
      }
    } else if (m === 'vision') {
      // Slightly shifted & 15-deg rotated part on Vision Stage (matching TCP socket "OK,12.0,14.0,15.0")
      this._createWorkpiece(392, 214, 40, 0x06b6d4, { rzDeg: 15 });
    } else if (m === 'sealing') {
      // Press-fit pin on PICK pad for Force Control / Electric Gripper demos
      this._createWorkpiece(380, 200, 40, 0xf59e0b, { cylinder: true });
    } else if (m === 'tending_single' || m === 'tending_dual') {
      // 2 raw metallic billets on IN BUFFER (180, 310)
      const wp1 = this._createWorkpiece(180, 310, 40, 0x60a5fa, { cylinder: true, autoFeed: true });
      const wp2 = this._createWorkpiece(180, 310, 40, 0x34d399, { cylinder: true, autoFeed: true });
      wp1.mesh.visible = true;
      wp2.mesh.visible = false;
    } else if (m === 'tending_double') {
      // Raw billet on IN BUFFER + Finished machined billet already waiting inside CNC OP10 chuck!
      this._createWorkpiece(180, 310, 40, 0x60a5fa, { cylinder: true });
      this._createWorkpiece(390, 160, 92, 0x10b981, { cylinder: true });
    } else {
      this._createWorkpiece(380, 200, 40, 0x3b82f6);
    }

    this._updateConveyorSensor();
  }

  resetWorkcell() {
    this.setGripper(false);
    this.setWorkcellMode(this.workcellMode);
  }

  applyJoints(jointsDeg) {
    this.joints = [...jointsDeg];
    this.j1Group.rotation.z = jointsDeg[0] * DEG2RAD;
    this.j2Group.rotation.y = jointsDeg[1] * DEG2RAD;
    this.j3Group.rotation.y = jointsDeg[2] * DEG2RAD;
    this.j4Group.rotation.z = jointsDeg[3] * DEG2RAD;
    this.j5Group.rotation.y = jointsDeg[4] * DEG2RAD;
    this.j6Group.rotation.z = jointsDeg[5] * DEG2RAD;
  }

  setGripper(closed) {
    const wasClosed = this.gripperClosed;
    this.gripperClosed = Boolean(closed);

    const fk = forwardKinematics(this.joints);
    const tcpX = fk.tcp.x * MM;
    const tcpY = fk.tcp.y * MM;
    const tcpZ = fk.tcp.z * MM;

    if (this.gripperClosed && !wasClosed && !this.heldWorkpiece) {
      let best = null;
      let bestDist = 0.095;
      for (const wp of this.workpieces) {
        if (!wp.mesh.visible || wp.picked) continue;
        const p = wp.mesh.position;
        const d = Math.hypot(p.x - tcpX, p.y - tcpY, p.z - (tcpZ - 0.022));
        if (d < bestDist) {
          bestDist = d;
          best = wp;
        }
      }
      if (best) {
        this.heldWorkpiece = best;
        best.picked = true;
        best.onConveyor = false;
        this.tcpGroup.add(best.mesh);
        best.mesh.position.set(0, 0, -0.015);
        best.mesh.rotation.set(best.isCyl ? Math.PI / 2 : 0, 0, 0);

        if (best.autoFeed) {
          const next = this.workpieces.find((w) => !w.picked && !w.mesh.visible && w.autoFeed);
          if (next) next.mesh.visible = true;
        }
        this._updateConveyorSensor();
      }
    } else if (!this.gripperClosed && this.heldWorkpiece) {
      const wp = this.heldWorkpiece;
      this.heldWorkpiece = null;
      wp.picked = false;
      wp.placed = true;

      // Compute realistic physical surface / multi-layer stack Z height
      let dropZ = 0.040;
      if (this.workcellMode === 'conveyor' && tcpY > 0.31 && tcpX < 0.25) {
        dropZ = 0.080;
      } else if (
        (this.workcellMode === 'tending_single' || this.workcellMode === 'tending_dual' || this.workcellMode === 'tending_double') &&
        tcpX > 0.31 && Math.abs(tcpY) < 0.24
      ) {
        dropZ = 0.092; // CNC rotary chuck surface
      } else if (this.workcellMode === 'sealing' && Math.hypot(tcpX - 0.38, tcpY) < 0.09) {
        dropZ = 0.084; // Precision machined housing top
      } else {
        // Multi-layer stacking detection: check highest placed workpiece right beneath (tcpX, tcpY)
        let stackTop = 0.016;
        for (const other of this.workpieces) {
          if (other === wp || other.picked || !other.mesh.visible) continue;
          const op = other.mesh.position;
          if (Math.hypot(op.x - tcpX, op.y - tcpY) < 0.038) {
            stackTop = Math.max(stackTop, op.z + 0.024);
          }
        }
        dropZ = stackTop + 0.024;
      }

      this.robotRoot.add(wp.mesh);
      wp.mesh.position.set(tcpX, tcpY, dropZ);
      if (wp.isCyl) {
        wp.mesh.rotation.set(Math.PI / 2, 0, 0);
      } else {
        // Preserve robot Rz yaw so 90-deg cross-layer rotation & vision orientation align visibly!
        wp.mesh.rotation.set(0, 0, ((fk.tcp.rz || 0) - 180) * DEG2RAD);
      }
    }
  }

  beginTrail(moveType = 'MoveJ') {
    const colorMap = {
      MoveJ: 0x38bdf8,
      MoveL: 0x10b981,
      MoveC: 0xf59e0b,
      MoveSpiral: 0xa855f7
    };
    const color = colorMap[moveType] || 0x38bdf8;
    const pts = [];
    const geo = new THREE.BufferGeometry();
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.92 });
    const line = new THREE.Line(geo, mat);
    this.trailGroup.add(line);
    this.currentTrail = { line, geo, pts };
    this.trails.push(this.currentTrail);
    if (this.trails.length > 36) {
      const old = this.trails.shift();
      this.trailGroup.remove(old.line);
      old.geo.dispose();
    }
  }

  pushTrailPoint(tcp) {
    if (!this.currentTrail) return;
    this.currentTrail.pts.push(new THREE.Vector3(tcp.x * MM, tcp.y * MM, tcp.z * MM));
    this.currentTrail.geo.setFromPoints(this.currentTrail.pts);
  }

  clearTrails() {
    for (const t of this.trails) {
      this.trailGroup.remove(t.line);
      t.geo.dispose();
    }
    this.trails = [];
    this.currentTrail = null;
  }

  setCameraPreset(preset) {
    const t = new THREE.Vector3(0.26, 0.20, -0.02);
    if (preset === 'iso') this.camera.position.set(1.18, 0.92, 1.05);
    else if (preset === 'top') this.camera.position.set(0.26, 1.55, 0.02);
    else if (preset === 'front') this.camera.position.set(1.45, 0.42, 0.0);
    else if (preset === 'side') this.camera.position.set(0.28, 0.42, 1.35);
    this.controls.target.copy(t);
    this.controls.update();
  }

  _updateConveyorSensor() {
    let detected = false;
    for (const wp of this.workpieces) {
      if (!wp.mesh.visible || wp.picked) continue;
      const p = wp.mesh.position;
      if (Math.abs(p.x - 0.17) < 0.032 && Math.abs(p.y - 0.40) < 0.06) {
        detected = true;
        break;
      }
    }
    if (this.sensorBeamMat) {
      this.sensorBeamMat.color.setHex(detected ? 0x22c55e : 0xef4444);
    }
    if (detected !== this._lastSensorState) {
      this._lastSensorState = detected;
      if (this.onSensorChange) this.onSensorChange(detected);
    }
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());

    // Gripper animation
    const targetG = this.gripperClosed ? 1 : 0;
    this.gripperAnim += (targetG - this.gripperAnim) * 0.22;
    const fingerX = 0.027 - this.gripperAnim * 0.011;
    this.fingerL.position.x = -fingerX;
    this.fingerR.position.x = fingerX;

    // Vision scan laser flash decay
    if (this.visionConeMat) {
      if (this._visionFlash > 0.01) {
        this._visionFlash *= 0.92;
        this.visionConeMat.opacity = 0.14 + this._visionFlash * 0.48;
      } else {
        this.visionConeMat.opacity = 0.12;
      }
    }

    // Force Control F/T wrist ring pulse
    if (this.ftRingMat) {
      if (this._forceActive) {
        this._forcePulse += 0.14;
        this.ftRingMat.opacity = 0.55 + Math.sin(this._forcePulse) * 0.35;
      } else {
        this.ftRingMat.opacity = 0;
      }
    }

    // CNC Sliding Door animations (OP10 & OP20)
    for (const [idStr, booth] of [[1, this.cncBooth1], [2, this.cncBooth2]]) {
      const st = this._cncState[idStr];
      if (!st || !booth) continue;
      const tgt = st.doorOpen ? 1 : 0;
      st.doorAnim += (tgt - st.doorAnim) * 0.14;
      // Slide door sideways (+Y for OP10, -Y for OP20) when open
      const dir = idStr === 1 ? 1 : -1;
      booth.door.position.y = booth.baseCy + dir * st.doorAnim * 0.15;
    }

    // Conveyor animation & workpiece transport
    if (this.conveyorRunning) {
      const dt = 0.016;
      const speed = 0.18;
      this.conveyorOffset = (this.conveyorOffset + speed * dt) % 0.045;
      this.beltSlats.forEach((s, i) => {
        s.position.x = -0.27 + i * 0.045 + this.conveyorOffset;
      });
      const convBoxes = this.workpieces
        .filter((wp) => wp.onConveyor && !wp.picked)
        .sort((a, b) => b.mesh.position.x - a.mesh.position.x);
      for (let i = 0; i < convBoxes.length; i++) {
        const wp = convBoxes[i];
        const maxX = i === 0 ? 0.17 : Math.min(0.17, convBoxes[i - 1].mesh.position.x - 0.075);
        if (wp.mesh.position.x < maxX) {
          wp.mesh.position.x = Math.min(maxX, wp.mesh.position.x + speed * dt);
        }
      }
      this._updateConveyorSensor();
    }

    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }

  dispose() {
    this.disposed = true;
    window.removeEventListener('resize', this._onResize);
    if (this._ro) this._ro.disconnect();
    this.renderer.dispose();
  }
}
