/**
 * Three.js 3D AMR & 360-deg Live LiDAR Factory Arena Renderer
 * Supports click-to-set Nav2 Goal, Keepout Zone visualization, and A* 3D path ribbon.
 */

import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { MAP_BOUNDS, MAP_OBSTACLES, KEEPOUT_ZONE, AMR_WAYPOINTS } from '../engine/amr-sim.js';

function makeTag(text, bg = 'rgba(15,23,42,0.88)', fg = '#E2E8F0') {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 64;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(8, 8, 240, 48, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(148,163,184,0.35)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = fg;
  ctx.font = '600 22px Inter, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true }));
  sprite.scale.set(1.25, 0.31, 1);
  return sprite;
}

export class AmrScene3D {
  constructor(container, amrSim) {
    this.container = container;
    this.amrSim = amrSim;
    this.disposed = false;
    this.onFloorClick = null;
    this._raycaster = new THREE.Raycaster();
    this._pointerDownPos = { x: 0, y: 0 };

    this._initScene();
    this._buildFactory();
    this._buildAmr();
    this.syncFromSim();
    this._animate();
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x0b0f17);
    this.scene.fog = new THREE.FogExp2(0x0b0f17, 0.045);

    const w = this.container.clientWidth || 720;
    const h = this.container.clientHeight || 520;
    this.camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 50);
    this.camera.position.set(0, 8.8, 7.6);

    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.container.appendChild(this.renderer.domElement);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.08;
    this.controls.target.set(0, 0, 0);
    this.controls.maxPolarAngle = Math.PI * 0.46;

    this.scene.add(new THREE.HemisphereLight(0xdbeafe, 0x1e293b, 0.95));
    const dir = new THREE.DirectionalLight(0xffffff, 1.2);
    dir.position.set(6, 10, 5);
    dir.castShadow = true;
    this.scene.add(dir);

    // Map Z-Up container (x, y map meters -> Three.js x, -z)
    this.mapRoot = new THREE.Group();
    this.mapRoot.rotation.x = -Math.PI / 2;
    this.scene.add(this.mapRoot);

    // Click-to-set Nav2 Goal on floor
    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      this._pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    this.renderer.domElement.addEventListener('pointerup', (e) => {
      const moved = Math.hypot(e.clientX - this._pointerDownPos.x, e.clientY - this._pointerDownPos.y);
      if (moved > 5 || !this.onFloorClick) return;
      const rect = this.renderer.domElement.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1
      );
      this._raycaster.setFromCamera(ndc, this.camera);
      const hits = this._raycaster.intersectObject(this.floorMesh);
      if (hits.length > 0) {
        const local = this.mapRoot.worldToLocal(hits[0].point.clone());
        this.onFloorClick(local.x, local.y);
      }
    });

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

  _buildFactory() {
    const w = MAP_BOUNDS.maxX - MAP_BOUNDS.minX;
    const h = MAP_BOUNDS.maxY - MAP_BOUNDS.minY;

    this.floorMat = new THREE.MeshStandardMaterial({ color: 0x111826, roughness: 0.85, metalness: 0.15 });
    this.floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), this.floorMat);
    this.floorMesh.receiveShadow = true;
    this.mapRoot.add(this.floorMesh);

    this.gridHelper = new THREE.GridHelper(10, 20, 0x26354d, 0x182234);
    this.gridHelper.rotation.x = Math.PI / 2;
    this.gridHelper.position.z = 0.005;
    this.mapRoot.add(this.gridHelper);

    // Perimeter low factory walls
    const wallMat = new THREE.MeshStandardMaterial({ color: 0x253247, roughness: 0.6, metalness: 0.35 });
    const wallH = 0.42;
    const addWall = (x, y, ww, wh) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(ww, wh, wallH), wallMat);
      m.position.set(x, y, wallH / 2);
      m.castShadow = true;
      this.mapRoot.add(m);
    };
    addWall(0, MAP_BOUNDS.maxY + 0.08, w + 0.32, 0.16);
    addWall(0, MAP_BOUNDS.minY - 0.08, w + 0.32, 0.16);
    addWall(MAP_BOUNDS.maxX + 0.08, 0, 0.16, h);
    addWall(MAP_BOUNDS.minX - 0.08, 0, 0.16, h);

    // Obstacles (Racks, Station, Pillar)
    for (const obs of MAP_OBSTACLES) {
      const color = obs.id.startsWith('rack') ? 0x1e3a5f : obs.id === 'station-b' ? 0x14532d : 0x334155;
      const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(obs.w, obs.h, obs.height),
        new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.3 })
      );
      mesh.position.set(obs.x, obs.y, obs.height / 2);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.mapRoot.add(mesh);

      const tag = makeTag(obs.label);
      tag.position.set(obs.x, obs.y, obs.height + 0.35);
      this.mapRoot.add(tag);
    }

    // Charging Dock pad
    const dock = AMR_WAYPOINTS.DOCK;
    const dockPad = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.85, 0.03),
      new THREE.MeshStandardMaterial({ color: 0x065f46, roughness: 0.4 })
    );
    dockPad.position.set(dock.x, dock.y, 0.015);
    this.mapRoot.add(dockPad);
    const dockTag = makeTag('CHARGING DOCK', 'rgba(6,78,59,0.9)', '#6EE7B7');
    dockTag.position.set(dock.x, dock.y, 0.55);
    this.mapRoot.add(dockTag);

    // Keepout Zone (toggleable red translucent overlay)
    this.keepoutMesh = new THREE.Mesh(
      new THREE.BoxGeometry(KEEPOUT_ZONE.w, KEEPOUT_ZONE.h, 0.06),
      new THREE.MeshBasicMaterial({ color: 0xef4444, transparent: true, opacity: 0.32 })
    );
    this.keepoutMesh.position.set(KEEPOUT_ZONE.x, KEEPOUT_ZONE.y, 0.03);
    const koEdges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(KEEPOUT_ZONE.w, KEEPOUT_ZONE.h, 0.06)),
      new THREE.LineBasicMaterial({ color: 0xf87171 })
    );
    this.keepoutMesh.add(koEdges);
    const koTag = makeTag('KEEPOUT ZONE', 'rgba(127,29,29,0.92)', '#FCA5A5');
    koTag.position.set(0, 0, 0.45);
    this.keepoutMesh.add(koTag);
    this.keepoutMesh.visible = false;
    this.mapRoot.add(this.keepoutMesh);

    // Goal Ring Marker
    this.goalMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.24, 0.34, 32),
      new THREE.MeshBasicMaterial({ color: 0x0ea5e9, side: THREE.DoubleSide })
    );
    this.goalMarker.position.z = 0.03;
    this.goalMarker.visible = false;
    this.mapRoot.add(this.goalMarker);

    // A* Planned Path Line (pre-allocated buffer, frustumCulled=false)
    this.maxPathPts = 256;
    this.pathPositions = new Float32Array(this.maxPathPts * 3);
    this.pathGeo = new THREE.BufferGeometry();
    this.pathGeo.setAttribute('position', new THREE.BufferAttribute(this.pathPositions, 3));
    this.pathGeo.setDrawRange(0, 0);
    this.pathLine = new THREE.Line(
      this.pathGeo,
      new THREE.LineBasicMaterial({ color: 0x0ea5e9, linewidth: 2 })
    );
    this.pathLine.frustumCulled = false;
    this.mapRoot.add(this.pathLine);

    // 360-deg LiDAR Scan Points + Laser Rays (pre-allocated buffers)
    this.maxLidarPts = 128;
    this.lidarPositions = new Float32Array(this.maxLidarPts * 3);
    this.lidarGeo = new THREE.BufferGeometry();
    this.lidarGeo.setAttribute('position', new THREE.BufferAttribute(this.lidarPositions, 3));
    this.lidarGeo.setDrawRange(0, 0);
    this.lidarPointsObj = new THREE.Points(
      this.lidarGeo,
      new THREE.PointsMaterial({ color: 0x10b981, size: 0.16, sizeAttenuation: true })
    );
    this.lidarPointsObj.frustumCulled = false;
    this.mapRoot.add(this.lidarPointsObj);

    this.lidarRayPositions = new Float32Array(this.maxLidarPts * 2 * 3);
    this.lidarRayGeo = new THREE.BufferGeometry();
    this.lidarRayGeo.setAttribute('position', new THREE.BufferAttribute(this.lidarRayPositions, 3));
    this.lidarRayGeo.setDrawRange(0, 0);
    this.lidarRaysObj = new THREE.LineSegments(
      this.lidarRayGeo,
      new THREE.LineBasicMaterial({ color: 0x10b981, transparent: true, opacity: 0.22 })
    );
    this.lidarRaysObj.frustumCulled = false;
    this.mapRoot.add(this.lidarRaysObj);
  }

  _buildAmr() {
    this.amrGroup = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(0.76, 0.58, 0.26),
      new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35, metalness: 0.2 })
    );
    body.position.z = 0.17;
    body.castShadow = true;
    this.amrGroup.add(body);

    // High-contrast industrial blue top accent cover (pops in both Light & Dark mode)
    const topDeck = new THREE.Mesh(
      new THREE.BoxGeometry(0.62, 0.44, 0.04),
      new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.35, metalness: 0.3 })
    );
    topDeck.position.z = 0.31;
    this.amrGroup.add(topDeck);

    const chassis = new THREE.Mesh(
      new THREE.BoxGeometry(0.82, 0.64, 0.10),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.5, metalness: 0.5 })
    );
    chassis.position.z = 0.06;
    this.amrGroup.add(chassis);

    // Front direction LED strip (+X)
    const led = new THREE.Mesh(
      new THREE.BoxGeometry(0.04, 0.40, 0.05),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    led.position.set(0.39, 0, 0.18);
    this.amrGroup.add(led);

    // Spinning LiDAR Turret
    this.lidarTurret = new THREE.Mesh(
      new THREE.CylinderGeometry(0.10, 0.11, 0.13, 20),
      new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.3, metalness: 0.7 })
    );
    this.lidarTurret.rotation.x = Math.PI / 2;
    this.lidarTurret.position.set(0.16, 0, 0.38);
    this.amrGroup.add(this.lidarTurret);

    this.mapRoot.add(this.amrGroup);
  }

  setTheme(theme) {
    const isLight = theme === 'light';
    const bgHex = isLight ? 0xe7edf5 : 0x0b0f17;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, isLight ? 0.025 : 0.045);
    if (this.floorMat) this.floorMat.color.setHex(isLight ? 0xdde5f0 : 0x111826);
    if (this.gridHelper) {
      this.mapRoot.remove(this.gridHelper);
      this.gridHelper = new THREE.GridHelper(10, 20, isLight ? 0x94a3b8 : 0x26354d, isLight ? 0xcbd5e1 : 0x182234);
      this.gridHelper.rotation.x = Math.PI / 2;
      this.gridHelper.position.z = 0.005;
      this.mapRoot.add(this.gridHelper);
    }
  }

  setCameraPreset(preset) {
    if (preset === 'iso') this.camera.position.set(0, 8.8, 7.6);
    else if (preset === 'top') this.camera.position.set(0, 12.2, 0.01);
    else if (preset === 'front') this.camera.position.set(8.2, 4.4, 0);
    else if (preset === 'side') this.camera.position.set(0, 4.4, 8.5);
    this.controls.target.set(0, 0, 0);
    this.controls.update();
  }

  syncFromSim() {
    this.amrGroup.position.set(this.amrSim.x, this.amrSim.y, 0);
    this.amrGroup.rotation.z = (this.amrSim.yaw * Math.PI) / 180;
    this.keepoutMesh.visible = this.amrSim.keepoutEnabled;

    // Update LiDAR hit dots & live rays (zero-allocation)
    const lidarPts = this.amrSim.lidarPoints || [];
    const lCount = Math.min(lidarPts.length, this.maxLidarPts);
    for (let i = 0; i < lCount; i++) {
      const p = lidarPts[i];
      this.lidarPositions[i * 3 + 0] = p.x;
      this.lidarPositions[i * 3 + 1] = p.y;
      this.lidarPositions[i * 3 + 2] = 0.34;

      const ri = i * 6;
      this.lidarRayPositions[ri + 0] = this.amrSim.x;
      this.lidarRayPositions[ri + 1] = this.amrSim.y;
      this.lidarRayPositions[ri + 2] = 0.34;
      this.lidarRayPositions[ri + 3] = p.x;
      this.lidarRayPositions[ri + 4] = p.y;
      this.lidarRayPositions[ri + 5] = 0.34;
    }
    this.lidarGeo.setDrawRange(0, lCount);
    this.lidarGeo.attributes.position.needsUpdate = true;
    this.lidarRayGeo.setDrawRange(0, lCount * 2);
    this.lidarRayGeo.attributes.position.needsUpdate = true;

    // Update A* Path line
    if (this.amrSim.path.length > 0) {
      const total = Math.min(this.amrSim.path.length + 1, this.maxPathPts);
      this.pathPositions[0] = this.amrSim.x;
      this.pathPositions[1] = this.amrSim.y;
      this.pathPositions[2] = 0.06;
      for (let i = 1; i < total; i++) {
        const p = this.amrSim.path[i - 1];
        this.pathPositions[i * 3 + 0] = p.x;
        this.pathPositions[i * 3 + 1] = p.y;
        this.pathPositions[i * 3 + 2] = 0.06;
      }
      this.pathGeo.setDrawRange(0, total);
      this.pathGeo.attributes.position.needsUpdate = true;
      this.pathLine.visible = true;
    } else {
      this.pathGeo.setDrawRange(0, 0);
      this.pathLine.visible = false;
    }

    if (this.amrSim.goal && this.amrSim.path.length > 0) {
      this.goalMarker.position.set(this.amrSim.goal.x, this.amrSim.goal.y, 0.03);
      this.goalMarker.visible = true;
    } else {
      this.goalMarker.visible = false;
    }
  }

  _animate() {
    if (this.disposed) return;
    requestAnimationFrame(() => this._animate());
    if (this.lidarTurret) this.lidarTurret.rotation.y += 0.15;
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
