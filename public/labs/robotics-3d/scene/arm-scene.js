/**
 * Three.js 3D 6-Axis BRILS-Inspired Cobot Workcell Renderer
 * Framework-agnostic ES Module — mount into any DOM container (or React useEffect ref).
 *
 * Inside `robotRoot` (rotated -90 deg around X), all coordinates are exact Robot Z-Up in meters (mm / 1000).
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { ROBOT_LINKS, forwardKinematics } from '../engine/kinematics.js';

const MM = 0.001;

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

function makeLabelSprite(text, bgColor = 'rgba(15,23,42,0.85)', textColor = '#E2E8F0') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = bgColor;
  ctx.beginPath();
  ctx.roundRect(6, 8, 244, 48, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = textColor;
  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(0.18, 0.045, 1);
  return sprite;
}

export class ArmScene3D {
  constructor(container) {
    this.container = container;
    this.disposed = false;
    this.joints = [0, 18, 76, 0, 86, 0];
    this.gripperClosed = false;
    this.gripperAnim = 0; // 0 = open, 1 = closed
    this.workcellMode = 'standard';
    this.conveyorRunning = false;
    this.conveyorOffset = 0;
    this.workpieces = [];
    this.heldWorkpiece = null;
    this.trails = [];
    this.currentTrail = null;
    this.onSensorChange = null;
    this._lastSensorState = false;

    this._initScene();
    this._buildWorkcell();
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

    // Industrial studio lights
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

  _buildWorkcell() {
    // Ground studio plane & grid (in Three.js Y-up space)
    this.floorMat = new THREE.MeshStandardMaterial({ color: 0x0d121c, roughness: 0.9, metalness: 0.1 });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), this.floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.002;
    floor.receiveShadow = true;
    this.scene.add(floor);

    this.gridHelper = new THREE.GridHelper(3.6, 36, 0x263449, 0x161f2e);
    this.gridHelper.position.y = -0.001;
    this.scene.add(this.gridHelper);

    // Subtle workspace reachability ring (720mm radius) inside robotRoot (Z=0 plane)
    const ringGeo = new THREE.RingGeometry(0.715, 0.722, 72);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x2563eb, transparent: true, opacity: 0.32, side: THREE.DoubleSide });
    const reachRing = new THREE.Mesh(ringGeo, ringMat);
    reachRing.position.z = 0.001;
    this.robotRoot.add(reachRing);

    // Base world triad
    const baseTriad = createAxisTriad(0.11);
    baseTriad.position.z = 0.003;
    this.robotRoot.add(baseTriad);

    // Industrial Workbench Table Pad under robot & stations
    this.benchMat = new THREE.MeshStandardMaterial({ color: 0x151d2b, roughness: 0.7, metalness: 0.25 });
    const bench = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.1, 0.02), this.benchMat);
    bench.position.set(0.22, 0.05, -0.01);
    bench.receiveShadow = true;
    this.robotRoot.add(bench);

    // PICK Station (x=380, y=200)
    const padMatPick = new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.5, metalness: 0.3 });
    const pickPad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.016), padMatPick);
    pickPad.position.set(0.38, 0.20, 0.008);
    pickPad.receiveShadow = true;
    this.robotRoot.add(pickPad);
    const pickLbl = makeLabelSprite('PICK STATION', 'rgba(30,58,138,0.85)', '#93C5FD');
    pickLbl.position.set(0.38, 0.20, 0.14);
    this.robotRoot.add(pickLbl);

    // PLACE / 2x2 PALLET Station (center x=382, y=-202)
    const padMatPlace = new THREE.MeshStandardMaterial({ color: 0x14382c, roughness: 0.5, metalness: 0.3 });
    const placePad = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.19, 0.016), padMatPlace);
    placePad.position.set(0.382, -0.202, 0.008);
    placePad.receiveShadow = true;
    this.robotRoot.add(placePad);

    // 2x2 Pallet slot outline markers
    const slotMat = new THREE.LineBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.55 });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const sx = 0.345 + r * 0.075;
        const sy = -0.165 - c * 0.075;
        const edges = new THREE.EdgesGeometry(new THREE.BoxGeometry(0.056, 0.056, 0.002));
        const slot = new THREE.LineSegments(edges, slotMat);
        slot.position.set(sx, sy, 0.017);
        this.robotRoot.add(slot);
      }
    }
    const placeLbl = makeLabelSprite('PLACE / PALLET', 'rgba(6,78,59,0.85)', '#6EE7B7');
    placeLbl.position.set(0.382, -0.202, 0.14);
    this.robotRoot.add(placeLbl);

    // 3D Conveyor Belt Assembly at Y = 400mm, X = [-280mm .. +230mm]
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

    // Moving belt slats
    this.beltSlats = [];
    const slatMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 });
    for (let i = 0; i < 12; i++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.105, 0.003), slatMat);
      slat.position.set(-0.27 + i * 0.045, 0.40, 0.057);
      this.conveyorGroup.add(slat);
      this.beltSlats.push(slat);
    }

    // Photo-eye sensor posts at X = 170mm, Y = 400mm
    const postMat = new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.4, metalness: 0.5 });
    const postL = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.085), postMat);
    postL.position.set(0.17, 0.475, 0.068);
    const postR = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.016, 0.085), postMat);
    postR.position.set(0.17, 0.325, 0.068);
    this.conveyorGroup.add(postL, postR);

    this.sensorBeamMat = new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.65 });
    this.sensorBeam = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.14, 8), this.sensorBeamMat);
    this.sensorBeam.position.set(0.17, 0.40, 0.084);
    this.conveyorGroup.add(this.sensorBeam);

    const convLbl = makeLabelSprite('CONVEYOR + DI_4', 'rgba(120,53,15,0.88)', '#FCD34D');
    convLbl.position.set(0.02, 0.40, 0.165);
    this.conveyorGroup.add(convLbl);

    this.robotRoot.add(this.conveyorGroup);

    // Center Obstacle Pillar (shown in 'obstacle' mode or toggleable)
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
    const pilLbl = makeLabelSprite('OBSTACLE', 'rgba(127,29,29,0.9)', '#FCA5A5');
    pilLbl.position.set(0.38, 0.0, 0.285);
    this.obstaclePillar.add(pilMesh, pilTop, pilLbl);
    this.obstaclePillar.visible = false;
    this.robotRoot.add(this.obstaclePillar);

    // Trail container
    this.trailGroup = new THREE.Group();
    this.robotRoot.add(this.trailGroup);
  }

  _buildRobot() {
    const { L0, L1, L2, L3, L4, L5 } = ROBOT_LINKS;
    const matShell = new THREE.MeshStandardMaterial({ color: 0xe6ebf2, roughness: 0.34, metalness: 0.22 });
    const matDark = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.42, metalness: 0.55 });
    const matAccent = new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.35 });
    const matMetal = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.28, metalness: 0.78 });

    // Base pedestal
    const basePed = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.10, 0.055, 28), matDark);
    basePed.rotation.x = Math.PI / 2;
    basePed.position.z = 0.0275;
    basePed.castShadow = true;
    this.robotRoot.add(basePed);

    // J1 (Z yaw)
    this.j1Group = new THREE.Group();
    this.robotRoot.add(this.j1Group);
    const j1Col = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.076, (L0 - 45) * MM, 24), matShell);
    j1Col.rotation.x = Math.PI / 2;
    j1Col.position.z = (0.045 + (L0 - 45) * MM / 2);
    j1Col.castShadow = true;
    this.j1Group.add(j1Col);

    // J2 (Y pitch at z = L0)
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

    // J3 (Y pitch at z = L1)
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

    // J4 (Z roll at z = L2)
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

    // J5 (Y pitch at z = L3) + Status LED ring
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

    // J6 (Z flange roll at z = L4)
    this.j6Group = new THREE.Group();
    this.j6Group.position.z = L4 * MM;
    this.j5Group.add(this.j6Group);

    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.030, 0.030, 0.016, 20), matMetal);
    flange.rotation.x = Math.PI / 2;
    flange.position.z = 0.008;
    this.j6Group.add(flange);

    // Parallel Gripper Body
    const gripBody = new THREE.Mesh(new THREE.BoxGeometry(0.072, 0.038, 0.038), matDark);
    gripBody.position.z = 0.034;
    gripBody.castShadow = true;
    this.j6Group.add(gripBody);

    // Animated Fingers
    const fingerGeo = new THREE.BoxGeometry(0.010, 0.018, 0.054);
    this.fingerL = new THREE.Mesh(fingerGeo, matMetal);
    this.fingerR = new THREE.Mesh(fingerGeo, matMetal);
    this.fingerL.position.set(-0.026, 0, 0.078);
    this.fingerR.position.set(0.026, 0, 0.078);
    this.fingerL.castShadow = true;
    this.fingerR.castShadow = true;
    this.j6Group.add(this.fingerL, this.fingerR);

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

  _clearWorkpieces() {
    for (const wp of this.workpieces) {
      if (wp.mesh.parent) wp.mesh.parent.remove(wp.mesh);
    }
    this.workpieces = [];
    this.heldWorkpiece = null;
  }

  _createWorkpiece(xMm, yMm, zMm, colorHex = 0x3b82f6, onConveyor = false) {
    const geo = new THREE.BoxGeometry(0.048, 0.048, 0.048);
    const mat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.35, metalness: 0.2 });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;

    // Subtle metallic top stripe for orientation clarity
    const topCap = new THREE.Mesh(
      new THREE.BoxGeometry(0.042, 0.012, 0.003),
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 })
    );
    topCap.position.z = 0.025;
    mesh.add(topCap);

    mesh.position.set(xMm * MM, yMm * MM, zMm * MM);
    this.robotRoot.add(mesh);

    const wp = { mesh, onConveyor, picked: false, placed: false };
    this.workpieces.push(wp);
    return wp;
  }

  setWorkcellMode(mode) {
    this.workcellMode = mode;
    this._clearWorkpieces();
    this.clearTrails();
    this.setObstacleVisible(mode === 'obstacle');
    this.conveyorRunning = false;

    if (mode === 'conveyor') {
      this._createWorkpiece(-160, 400, 80, 0xf59e0b, true);
      this._createWorkpiece(-290, 400, 80, 0x38bdf8, true);
    } else if (mode === 'pallet') {
      // Queue 4 boxes cleanly (first on PICK, rest staged just behind and auto-fed when picked)
      const colors = [0x3b82f6, 0x06b6d4, 0x8b5cf6, 0x10b981];
      for (let i = 0; i < 4; i++) {
        const wp = this._createWorkpiece(380, 200, 40, colors[i], false);
        wp.queuedIndex = i;
        wp.mesh.visible = i === 0;
      }
    } else {
      this._createWorkpiece(380, 200, 40, 0x3b82f6, false);
    }
    this._updateConveyorSensor();
  }

  resetWorkcell() {
    this.setGripper(false);
    this.setWorkcellMode(this.workcellMode);
  }

  applyJoints(jointsDeg) {
    this.joints = [...jointsDeg];
    const D2R = Math.PI / 180;
    this.j1Group.rotation.z = jointsDeg[0] * D2R;
    this.j2Group.rotation.y = jointsDeg[1] * D2R;
    this.j3Group.rotation.y = jointsDeg[2] * D2R;
    this.j4Group.rotation.z = jointsDeg[3] * D2R;
    this.j5Group.rotation.y = jointsDeg[4] * D2R;
    this.j6Group.rotation.z = jointsDeg[5] * D2R;
  }

  setGripper(closed) {
    const wasClosed = this.gripperClosed;
    this.gripperClosed = Boolean(closed);

    const fk = forwardKinematics(this.joints);
    const tcpX = fk.tcp.x * MM;
    const tcpY = fk.tcp.y * MM;
    const tcpZ = fk.tcp.z * MM;

    if (this.gripperClosed && !wasClosed && !this.heldWorkpiece) {
      // Find nearest visible unpicked workpiece within 75mm of TCP
      let best = null;
      let bestDist = 0.082;
      for (const wp of this.workpieces) {
        if (!wp.mesh.visible || wp.picked) continue;
        const p = wp.mesh.position;
        const d = Math.hypot(p.x - tcpX, p.y - tcpY, p.z - (tcpZ - 0.02));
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
        best.mesh.rotation.set(0, 0, 0);

        // If palletizing mode, feed next queued workpiece onto PICK station
        if (this.workcellMode === 'pallet') {
          const next = this.workpieces.find((w) => !w.picked && !w.mesh.visible);
          if (next) next.mesh.visible = true;
        }
        this._updateConveyorSensor();
      }
    } else if (!this.gripperClosed && this.heldWorkpiece) {
      const wp = this.heldWorkpiece;
      this.heldWorkpiece = null;
      wp.picked = false;
      wp.placed = true;
      // Drop cleanly onto table/pallet pad level (z = 40mm) or conveyor height
      const dropZ = (tcpY > 0.31 && tcpX < 0.25) ? 0.080 : 0.040;
      this.robotRoot.add(wp.mesh);
      wp.mesh.position.set(tcpX, tcpY, dropZ);
      wp.mesh.rotation.set(0, 0, 0);
    }
  }

  beginTrail(moveType = 'MoveJ') {
    const color = moveType === 'MoveL' ? 0x10b981 : 0x38bdf8;
    const pts = [];
    const geo = new THREE.BufferGeometry();
    const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity: 0.9 });
    const line = new THREE.Line(geo, mat);
    this.trailGroup.add(line);
    this.currentTrail = { line, geo, pts };
    this.trails.push(this.currentTrail);
    if (this.trails.length > 26) {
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

    // Smooth gripper finger animation
    const targetG = this.gripperClosed ? 1 : 0;
    this.gripperAnim += (targetG - this.gripperAnim) * 0.22;
    const fingerX = 0.027 - this.gripperAnim * 0.011;
    this.fingerL.position.x = -fingerX;
    this.fingerR.position.x = fingerX;

    // Conveyor animation & workpiece transport
    if (this.conveyorRunning) {
      const dt = 0.016;
      const speed = 0.18; // m/s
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
