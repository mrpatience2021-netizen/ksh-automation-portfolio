/**
 * 6-DOF Articulated Cobot Kinematics Engine (BRILS-inspired spherical wrist)
 * Framework-agnostic ES Module — directly portable to Next.js / React.
 *
 * Coordinate Convention (ISO / ROS REP-103 Z-Up, millimeters & degrees):
 *   +X: Forward | +Y: Left | +Z: Up
 *   RPY: Extrinsic XYZ (Roll=Rx, Pitch=Ry, Yaw=Rz) in degrees
 *
 * Kinematic Chain:
 *   Base -> Rz(J1) -> Tz(L0) -> Ry(J2) -> Tz(L1) -> Ry(J3) -> Tz(L2)
 *        -> Rz(J4) -> Tz(L3) -> Ry(J5) -> Tz(L4) -> Rz(J6) -> Tz(L5) -> TCP
 */

export const ROBOT_LINKS = {
  L0: 160, // Base to Shoulder J2
  L1: 360, // Upper arm J2 -> J3
  L2: 220, // Forearm J3 -> J4
  L3: 120, // Wrist roll J4 -> J5
  L4: 75,  // Wrist pitch J5 -> J6
  L5: 105  // Flange J6 -> Gripper TCP tip
};

export const JOINT_LIMITS = [
  { name: 'J1', min: -180, max: 180, label: 'Base Yaw' },
  { name: 'J2', min: -125, max: 125, label: 'Shoulder' },
  { name: 'J3', min: -145, max: 145, label: 'Elbow' },
  { name: 'J4', min: -180, max: 180, label: 'Wrist Roll' },
  { name: 'J5', min: -135, max: 135, label: 'Wrist Pitch' },
  { name: 'J6', min: -360, max: 360, label: 'Tool Flange' }
];

export const MAX_REACH_MM = 720;
export const SINGULARITY_J5_THRESHOLD_DEG = 8;

const DEG2RAD = Math.PI / 180;
const RAD2DEG = 180 / Math.PI;

// ---------- 4x4 Column/Row-Major Matrix Helpers (Row-Major 16-float arrays) ----------

export function matIdentity() {
  return [
    1, 0, 0, 0,
    0, 1, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ];
}

export function matMul(a, b) {
  const out = new Array(16);
  for (let r = 0; r < 4; r++) {
    const r4 = r * 4;
    for (let c = 0; c < 4; c++) {
      out[r4 + c] =
        a[r4 + 0] * b[0 + c] +
        a[r4 + 1] * b[4 + c] +
        a[r4 + 2] * b[8 + c] +
        a[r4 + 3] * b[12 + c];
    }
  }
  return out;
}

export function matTrans(x, y, z) {
  return [
    1, 0, 0, x,
    0, 1, 0, y,
    0, 0, 1, z,
    0, 0, 0, 1
  ];
}

export function matRotX(deg) {
  const r = deg * DEG2RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    1, 0, 0, 0,
    0, c, -s, 0,
    0, s, c, 0,
    0, 0, 0, 1
  ];
}

export function matRotY(deg) {
  const r = deg * DEG2RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    c, 0, s, 0,
    0, 1, 0, 0,
    -s, 0, c, 0,
    0, 0, 0, 1
  ];
}

export function matRotZ(deg) {
  const r = deg * DEG2RAD;
  const c = Math.cos(r);
  const s = Math.sin(r);
  return [
    c, -s, 0, 0,
    s, c, 0, 0,
    0, 0, 1, 0,
    0, 0, 0, 1
  ];
}

/**
 * RPY (Rx, Ry, Rz in deg) -> 4x4 homogeneous transform: T * Rz(rz) * Ry(ry) * Rx(rx)
 */
export function poseToMatrix(pose) {
  const r = matMul(matMul(matRotZ(pose.rz || 0), matRotY(pose.ry || 0)), matRotX(pose.rx || 0));
  r[3] = pose.x || 0;
  r[7] = pose.y || 0;
  r[11] = pose.z || 0;
  return r;
}

/**
 * 4x4 homogeneous transform -> { x, y, z, rx, ry, rz } (mm & deg)
 */
export function matrixToPose(m) {
  const x = m[3];
  const y = m[7];
  const z = m[11];

  const r20 = Math.max(-1, Math.min(1, m[8]));
  const ry = Math.asin(-r20);
  let rx = 0;
  let rz = 0;

  if (Math.abs(Math.cos(ry)) > 1e-5) {
    rx = Math.atan2(m[9], m[10]);
    rz = Math.atan2(m[4], m[0]);
  } else {
    // Gimbal lock fallback
    rx = 0;
    rz = Math.atan2(-m[1], m[5]);
  }

  return {
    x: round1(x),
    y: round1(y),
    z: round1(z),
    rx: round1(rx * RAD2DEG),
    ry: round1(ry * RAD2DEG),
    rz: round1(rz * RAD2DEG)
  };
}

function round1(v) {
  return Math.round(v * 10) / 10;
}

export function clampJoints(joints) {
  return joints.map((val, i) => {
    const lim = JOINT_LIMITS[i];
    return Math.max(lim.min, Math.min(lim.max, val));
  });
}

/**
 * Forward Kinematics: jointsDeg[6] -> { tcp, matrix, frames, singularity, warning }
 */
export function forwardKinematics(jointsDeg) {
  const [j1, j2, j3, j4, j5, j6] = jointsDeg;
  const { L0, L1, L2, L3, L4, L5 } = ROBOT_LINKS;

  const m0 = matIdentity();
  const m1 = matMul(m0, matMul(matRotZ(j1), matTrans(0, 0, L0)));
  const m2 = matMul(m1, matMul(matRotY(j2), matTrans(0, 0, L1)));
  const m3 = matMul(m2, matMul(matRotY(j3), matTrans(0, 0, L2)));
  const m4 = matMul(m3, matMul(matRotZ(j4), matTrans(0, 0, L3)));
  const m5 = matMul(m4, matMul(matRotY(j5), matTrans(0, 0, L4)));
  const m6 = matMul(m5, matMul(matRotZ(j6), matTrans(0, 0, L5)));

  const tcp = matrixToPose(m6);
  const radialReach = Math.hypot(tcp.x, tcp.y, tcp.z - L0);
  const wristSingularity = Math.abs(j5) < SINGULARITY_J5_THRESHOLD_DEG;
  const reachLimit = radialReach > MAX_REACH_MM;
  const floorCollision = tcp.z < 12;

  let warning = null;
  if (floorCollision) warning = '테이블 충돌 경고 (TCP Z < 12mm)';
  else if (wristSingularity) warning = `손목 특이점 경고 (|J5| = ${Math.abs(j5).toFixed(1)}° < ${SINGULARITY_J5_THRESHOLD_DEG}°)`;
  else if (reachLimit) warning = `작업 반경 한계 근접 (${Math.round(radialReach)}mm)`;

  return {
    tcp,
    matrix: m6,
    frames: [m0, m1, m2, m3, m4, m5, m6],
    radialReach,
    wristSingularity,
    reachLimit,
    floorCollision,
    warning
  };
}

/**
 * Orientation error vector (axis-angle in radians) from current R to target R
 */
function rotationErrorVec(mCur, mTgt) {
  // Using skew-symmetric part of R_err = R_tgt * R_cur^T
  // e = 0.5 * (n_c x n_t + s_c x s_t + a_c x a_t)
  const cross = (ax, ay, az, bx, by, bz) => [
    ay * bz - az * by,
    az * bx - ax * bz,
    ax * by - ay * bx
  ];

  const c1 = cross(mCur[0], mCur[4], mCur[8], mTgt[0], mTgt[4], mTgt[8]);
  const c2 = cross(mCur[1], mCur[5], mCur[9], mTgt[1], mTgt[5], mTgt[9]);
  const c3 = cross(mCur[2], mCur[6], mCur[10], mTgt[2], mTgt[6], mTgt[10]);

  return [
    0.5 * (c1[0] + c2[0] + c3[0]),
    0.5 * (c1[1] + c2[1] + c3[1]),
    0.5 * (c1[2] + c2[2] + c3[2])
  ];
}

/**
 * Solve linear system A * x = b (6x6 Gaussian elimination with partial pivoting)
 */
function solve6x6(A, b) {
  const n = 6;
  const M = A.map((row, i) => [...row, b[i]]);

  for (let col = 0; col < n; col++) {
    let pivot = col;
    let maxVal = Math.abs(M[col][col]);
    for (let r = col + 1; r < n; r++) {
      const v = Math.abs(M[r][col]);
      if (v > maxVal) {
        maxVal = v;
        pivot = r;
      }
    }
    if (maxVal < 1e-10) return new Array(n).fill(0);
    if (pivot !== col) {
      const tmp = M[col];
      M[col] = M[pivot];
      M[pivot] = tmp;
    }

    const diag = M[col][col];
    for (let c = col; c <= n; c++) M[col][c] /= diag;

    for (let r = 0; r < n; r++) {
      if (r === col) continue;
      const factor = M[r][col];
      for (let c = col; c <= n; c++) {
        M[r][c] -= factor * M[col][c];
      }
    }
  }
  return M.map((row) => row[n]);
}

/**
 * 6-DOF Damped Least Squares Numerical Inverse Kinematics
 * Solves targetPose { x, y, z, rx, ry, rz } starting from seedJoints[6]
 */
export function inverseKinematics(targetPose, seedJoints, options = {}) {
  const maxIter = options.maxIter || 95;
  const posTol = options.posTol || 0.5; // mm
  const rotTol = options.rotTol || 0.01; // rad (~0.57 deg)
  const baseLambda = options.damping || 6.5; // crisp convergence while staying singularity-safe
  const oriWeight = options.oriWeight || 180; // scales radians to ~mm units

  const mTgt = poseToMatrix(targetPose);
  let q = clampJoints([...seedJoints]);
  const epsDeg = 0.05;

  let lastPosErr = Infinity;
  let lastRotErr = Infinity;

  for (let iter = 0; iter < maxIter; iter++) {
    const fk = forwardKinematics(q);
    const mCur = fk.matrix;

    const ex = targetPose.x - mCur[3];
    const ey = targetPose.y - mCur[7];
    const ez = targetPose.z - mCur[11];
    const rotErr = rotationErrorVec(mCur, mTgt);

    lastPosErr = Math.hypot(ex, ey, ez);
    lastRotErr = Math.hypot(rotErr[0], rotErr[1], rotErr[2]);

    if (lastPosErr < posTol && lastRotErr < rotTol) {
      return {
        ok: true,
        joints: q,
        posErr: lastPosErr,
        rotErrDeg: lastRotErr * RAD2DEG,
        fk
      };
    }

    // Adaptive damping: stronger near wrist singularity, tighter when close to target
    const lambda = Math.abs(q[4]) < 10 ? Math.max(baseLambda, 16) : (lastPosErr < 15 ? 3.5 : baseLambda);

    const err = [
      ex, ey, ez,
      rotErr[0] * oriWeight,
      rotErr[1] * oriWeight,
      rotErr[2] * oriWeight
    ];

    // Numerical 6x6 Jacobian J (rows: 6 task dims, cols: 6 joints in deg)
    const J = Array.from({ length: 6 }, () => new Array(6).fill(0));
    for (let j = 0; j < 6; j++) {
      const qPert = [...q];
      qPert[j] += epsDeg;
      const fkP = forwardKinematics(qPert);
      const mP = fkP.matrix;

      J[0][j] = (mP[3] - mCur[3]) / epsDeg;
      J[1][j] = (mP[7] - mCur[7]) / epsDeg;
      J[2][j] = (mP[11] - mCur[11]) / epsDeg;

      const dRot = rotationErrorVec(mCur, mP);
      J[3][j] = (dRot[0] * oriWeight) / epsDeg;
      J[4][j] = (dRot[1] * oriWeight) / epsDeg;
      J[5][j] = (dRot[2] * oriWeight) / epsDeg;
    }

    // Normal equations: (J^T J + lambda^2 I) dq = J^T err
    const JTJ = Array.from({ length: 6 }, () => new Array(6).fill(0));
    const JTe = new Array(6).fill(0);
    const lam2 = lambda * lambda;

    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 6; c++) {
        let sum = 0;
        for (let k = 0; k < 6; k++) sum += J[k][r] * J[k][c];
        JTJ[r][c] = sum + (r === c ? lam2 : 0);
      }
      let sumE = 0;
      for (let k = 0; k < 6; k++) sumE += J[k][r] * err[k];
      JTe[r] = sumE;
    }

    const dq = solve6x6(JTJ, JTe);

    // Clamp max single-step delta for stability
    let maxStep = 0;
    for (let i = 0; i < 6; i++) maxStep = Math.max(maxStep, Math.abs(dq[i]));
    const scale = maxStep > 18 ? 18 / maxStep : 1;

    for (let i = 0; i < 6; i++) {
      q[i] += dq[i] * scale;
    }
    q = clampJoints(q);
  }

  const finalFk = forwardKinematics(q);
  const ok = lastPosErr < 8 && lastRotErr < 0.14;
  return {
    ok,
    joints: q,
    posErr: lastPosErr,
    rotErrDeg: lastRotErr * RAD2DEG,
    fk: finalFk
  };
}

function isLua6Array(obj) {
  return Boolean(obj && typeof obj === 'object' && !Array.isArray(obj) && obj[1] !== undefined);
}

/**
 * Normalizes either a named mm/deg pose {x,y,z,rx,ry,rz} OR a BR_Studio 6-element Lua array
 * {x_m, y_m, z_m, rx_rad, ry_rad, rz_rad} into internal mm/deg pose object.
 */
export function normalizeBrilsPose(raw) {
  if (!raw || typeof raw !== 'object') return raw;
  if (isLua6Array(raw) || Array.isArray(raw)) {
    const a = Array.isArray(raw)
      ? raw
      : [raw[1] || 0, raw[2] || 0, raw[3] || 0, raw[4] || 0, raw[5] || 0, raw[6] || 0];
    const maxPos = Math.max(Math.abs(a[0] || 0), Math.abs(a[1] || 0), Math.abs(a[2] || 0));
    const maxRot = Math.max(Math.abs(a[3] || 0), Math.abs(a[4] || 0), Math.abs(a[5] || 0));
    const posScale = maxPos <= 5.0 ? 1000 : 1; // meters -> mm
    const rotScale = maxRot <= 6.5 ? RAD2DEG : 1; // rad -> deg
    return {
      x: round1((a[0] || 0) * posScale),
      y: round1((a[1] || 0) * posScale),
      z: round1((a[2] || 0) * posScale),
      rx: round1((a[3] || 0) * rotScale),
      ry: round1((a[4] || 0) * rotScale),
      rz: round1((a[5] || 0) * rotScale)
    };
  }
  return raw;
}

/**
 * BRILS / DUCO official pose_trans(arg1, arg2, frame)
 * Supports all 3 real & educational forms seamlessly:
 * 1) User Frame (uf1) pre-multiply: pose_trans({dx_m, dy_m, dz_m, 0, 0, 0}, basePose) -> Base/UF +Z is UP
 * 2) Tool Frame post-multiply:      pose_trans(basePose, {dx_m, dy_m, dz_m, 0, 0, 0}) -> 4x4 Tool matMul (-Z lifts UP when gripper faces down!)
 * 3) Legacy named mm offset:        pose_trans(P_PICK, {x=0, y=0, z=80})              -> World mm offset
 */
export function poseTrans(arg1, arg2 = {}, frame = 'world') {
  const arg1IsArr = isLua6Array(arg1) || Array.isArray(arg1);
  const arg2IsArr = isLua6Array(arg2) || Array.isArray(arg2);

  // Case 1: BRILS uf1 pre-multiplication -> pose_trans({dx, dy, dz, 0, 0, 0}, basePose)
  if (arg1IsArr && arg2 && typeof arg2 === 'object' && !arg2IsArr) {
    const off = normalizeBrilsPose(arg1);
    const base = normalizeBrilsPose(arg2);
    return {
      x: round1((base.x || 0) + (off.x || 0)),
      y: round1((base.y || 0) + (off.y || 0)),
      z: round1((base.z || 0) + (off.z || 0)),
      rx: round1((base.rx || 0) + (off.rx || 0)),
      ry: round1((base.ry || 0) + (off.ry || 0)),
      rz: round1((base.rz || 0) + (off.rz || 0))
    };
  }

  // Case 2: BRILS Tool post-multiplication -> pose_trans(basePose, {0, 0, -0.05, 0, 0, 0})
  if (!arg1IsArr && arg2IsArr) {
    const base = normalizeBrilsPose(arg1);
    const off = normalizeBrilsPose(arg2);
    const mBase = poseToMatrix(base);
    const mOff = poseToMatrix(off);
    return matrixToPose(matMul(mBase, mOff));
  }

  // Case 2b: Both are 6-element arrays (treat as true 4x4 matrix multiply base * offset)
  if (arg1IsArr && arg2IsArr) {
    const base = normalizeBrilsPose(arg1);
    const off = normalizeBrilsPose(arg2);
    return matrixToPose(matMul(poseToMatrix(base), poseToMatrix(off)));
  }

  // Case 3: Named table offset (legacy 3D lab {z=80} or explicit frame='tool')
  const basePose = normalizeBrilsPose(arg1 || {});
  const offset = arg2 || {};
  const ox = offset.x || 0;
  const oy = offset.y || 0;
  const oz = offset.z || 0;
  const orx = offset.rx || 0;
  const ory = offset.ry || 0;
  const orz = offset.rz || 0;

  if (frame === 'tool') {
    const mBase = poseToMatrix(basePose);
    const mOff = poseToMatrix({ x: ox, y: oy, z: oz, rx: orx, ry: ory, rz: orz });
    return matrixToPose(matMul(mBase, mOff));
  }

  return {
    x: round1((basePose.x || 0) + ox),
    y: round1((basePose.y || 0) + oy),
    z: round1((basePose.z || 0) + oz),
    rx: round1((basePose.rx || 0) + orx),
    ry: round1((basePose.ry || 0) + ory),
    rz: round1((basePose.rz || 0) + orz)
  };
}

export function lerpAngleDeg(a, b, t) {
  let diff = ((b - a + 540) % 360) - 180;
  return a + diff * t;
}

export function lerpPose(pA, pB, t) {
  return {
    x: pA.x + (pB.x - pA.x) * t,
    y: pA.y + (pB.y - pA.y) * t,
    z: pA.z + (pB.z - pA.z) * t,
    rx: lerpAngleDeg(pA.rx, pB.rx, t),
    ry: lerpAngleDeg(pA.ry, pB.ry, t),
    rz: lerpAngleDeg(pA.rz, pB.rz, t)
  };
}

/**
 * Generates smooth 3D circular arc poses passing through pStart -> pVia -> pEnd (for BRILS movec)
 */
export function sampleArc3D(pStart, pVia, pEnd, steps = 32) {
  const A = [pStart.x, pStart.y, pStart.z];
  const B = [pVia.x, pVia.y, pVia.z];
  const C = [pEnd.x, pEnd.y, pEnd.z];

  const sub = (u, v) => [u[0] - v[0], u[1] - v[1], u[2] - v[2]];
  const dot = (u, v) => u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
  const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const norm = (u) => Math.hypot(u[0], u[1], u[2]);

  const ab = sub(B, A);
  const ac = sub(C, A);
  const abXac = cross(ab, ac);
  const denom = 2 * dot(abXac, abXac);

  const poses = [];
  if (denom < 1e-4) {
    // Nearly collinear: fall back to smooth quadratic interpolation
    for (let s = 1; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      poses.push({
        x: omt * omt * A[0] + 2 * omt * t * B[0] + t * t * C[0],
        y: omt * omt * A[1] + 2 * omt * t * B[1] + t * t * C[1],
        z: omt * omt * A[2] + 2 * omt * t * B[2] + t * t * C[2],
        rx: lerpAngleDeg(pStart.rx, pEnd.rx, t),
        ry: lerpAngleDeg(pStart.ry, pEnd.ry, t),
        rz: lerpAngleDeg(pStart.rz, pEnd.rz, t)
      });
    }
    return poses;
  }

  // 3D Circumcenter O = A + (|ac|^2 (ab x ac) x ab + |ab|^2 ac x (ab x ac)) / (2 |ab x ac|^2)
  const ac2 = dot(ac, ac);
  const ab2 = dot(ab, ab);
  const term1 = cross(abXac, ab);
  const term2 = cross(ac, abXac);
  const O = [
    A[0] + (ac2 * term1[0] + ab2 * term2[0]) / denom,
    A[1] + (ac2 * term1[1] + ab2 * term2[1]) / denom,
    A[2] + (ac2 * term1[2] + ab2 * term2[2]) / denom
  ];

  const vA = sub(A, O);
  const R = norm(vA);
  const uAxis = [vA[0] / R, vA[1] / R, vA[2] / R];
  const nLen = norm(abXac);
  const nAxis = [abXac[0] / nLen, abXac[1] / nLen, abXac[2] / nLen];
  const vAxis = cross(nAxis, uAxis);

  const angleOf = (P) => {
    const v = sub(P, O);
    let ang = Math.atan2(dot(v, vAxis), dot(v, uAxis));
    if (ang < 0) ang += Math.PI * 2;
    return ang;
  };

  let angB = angleOf(B);
  let angC = angleOf(C);
  // Ensure sweep goes from 0 through angB to angC
  if (angC < angB) {
    angC = Math.PI * 2 - (Math.PI * 2 - angC);
    if (angC < angB) angC += Math.PI * 2;
  }

  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const theta = angC * t;
    const c = Math.cos(theta);
    const sn = Math.sin(theta);
    poses.push({
      x: O[0] + R * (c * uAxis[0] + sn * vAxis[0]),
      y: O[1] + R * (c * uAxis[1] + sn * vAxis[1]),
      z: O[2] + R * (c * uAxis[2] + sn * vAxis[2]),
      rx: lerpAngleDeg(pStart.rx, pEnd.rx, t),
      ry: lerpAngleDeg(pStart.ry, pEnd.ry, t),
      rz: lerpAngleDeg(pStart.rz, pEnd.rz, t)
    });
  }
  return poses;
}

/**
 * Generates planar XY Archimedean spiral poses around centerPose (for BRILS move_spiral)
 */
export function sampleSpiral3D(centerPose, maxRadiusMm = 45, turns = 2.5, steps = 64) {
  const poses = [];
  for (let s = 1; s <= steps; s++) {
    const t = s / steps;
    const r = maxRadiusMm * t;
    const theta = Math.PI * 2 * turns * t;
    poses.push({
      x: centerPose.x + r * Math.cos(theta),
      y: centerPose.y + r * Math.sin(theta),
      z: centerPose.z,
      rx: centerPose.rx,
      ry: centerPose.ry,
      rz: centerPose.rz
    });
  }
  return poses;
}
