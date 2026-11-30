/**
 * 3D AMR (Autonomous Mobile Robot) Simulation Engine
 * Includes A* Grid Pathfinding, 360-deg Raycast LiDAR, Keepout Zone, and Battery/Dock logic.
 * Coordinate system: Robot Map X ∈ [-5, 5]m, Y ∈ [-3.5, 3.5]m (Z-Up meters)
 */

export const MAP_BOUNDS = { minX: -5, maxX: 5, minY: -3.5, maxY: 3.5 };

export const MAP_OBSTACLES = [
  { id: 'rack-a', label: 'RACK A', x: -2.2, y: 1.5, w: 1.8, h: 0.9, height: 1.7 },
  { id: 'rack-b', label: 'RACK B', x: 2.0, y: 1.5, w: 1.8, h: 0.9, height: 1.7 },
  { id: 'station-b', label: 'STATION B', x: 2.3, y: -1.7, w: 1.5, h: 1.0, height: 0.95 },
  { id: 'pillar-c', label: 'PILLAR', x: -0.2, y: -0.3, w: 0.65, h: 0.65, height: 1.4 }
];

export const KEEPOUT_ZONE = {
  x: -0.1,
  y: 1.15,
  w: 1.9,
  h: 1.6
};

export const AMR_WAYPOINTS = {
  DOCK: { x: -3.8, y: -2.3, yaw: 0, label: 'CHARGING DOCK' },
  RACK_A: { x: -2.2, y: 0.35, yaw: 90, label: 'RACK A PICK' },
  RACK_B: { x: 2.0, y: 0.35, yaw: 90, label: 'RACK B PICK' },
  STATION_B: { x: 0.9, y: -1.7, yaw: 0, label: 'STATION B DROP' }
};

function pointInBox(px, py, box, margin = 0) {
  return (
    px >= box.x - box.w / 2 - margin &&
    px <= box.x + box.w / 2 + margin &&
    py >= box.y - box.h / 2 - margin &&
    py <= box.y + box.h / 2 + margin
  );
}

/**
 * Ray vs AABB intersection in 2D -> distance or null
 */
function rayBoxDist(ox, oy, dx, dy, box) {
  const minX = box.x - box.w / 2;
  const maxX = box.x + box.w / 2;
  const minY = box.y - box.h / 2;
  const maxY = box.y + box.h / 2;

  let tmin = -Infinity;
  let tmax = Infinity;

  if (Math.abs(dx) > 1e-8) {
    const tx1 = (minX - ox) / dx;
    const tx2 = (maxX - ox) / dx;
    tmin = Math.max(tmin, Math.min(tx1, tx2));
    tmax = Math.min(tmax, Math.max(tx1, tx2));
  } else if (ox < minX || ox > maxX) {
    return null;
  }

  if (Math.abs(dy) > 1e-8) {
    const ty1 = (minY - oy) / dy;
    const ty2 = (maxY - oy) / dy;
    tmin = Math.max(tmin, Math.min(ty1, ty2));
    tmax = Math.min(tmax, Math.max(ty1, ty2));
  } else if (oy < minY || oy > maxY) {
    return null;
  }

  if (tmax >= Math.max(0, tmin) && tmin > 0) return tmin;
  return null;
}

export class AmrSimulator {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = AMR_WAYPOINTS.DOCK.x;
    this.y = AMR_WAYPOINTS.DOCK.y;
    this.yaw = 0; // degrees
    this.battery = 86;
    this.keepoutEnabled = false;
    this.localized = true;
    this.path = [];
    this.goal = null;
    this.speed = 1.45; // m/s
    this.status = 'IDLE';
    this.lidarPoints = [];
    this.updateLidar();
  }

  isBlocked(x, y, margin = 0.36) {
    if (
      x < MAP_BOUNDS.minX + margin ||
      x > MAP_BOUNDS.maxX - margin ||
      y < MAP_BOUNDS.minY + margin ||
      y > MAP_BOUNDS.maxY - margin
    ) {
      return true;
    }
    for (const obs of MAP_OBSTACLES) {
      if (pointInBox(x, y, obs, margin)) return true;
    }
    if (this.keepoutEnabled && pointInBox(x, y, KEEPOUT_ZONE, margin)) return true;
    return false;
  }

  /**
   * 360-deg LiDAR Raycast against walls and obstacles
   */
  updateLidar(beamCount = 96, maxRange = 6.5) {
    const pts = [];
    for (let i = 0; i < beamCount; i++) {
      const ang = (i / beamCount) * Math.PI * 2;
      const dx = Math.cos(ang);
      const dy = Math.sin(ang);
      let best = maxRange;

      // Perimeter walls
      if (dx > 1e-6) best = Math.min(best, (MAP_BOUNDS.maxX - this.x) / dx);
      if (dx < -1e-6) best = Math.min(best, (MAP_BOUNDS.minX - this.x) / dx);
      if (dy > 1e-6) best = Math.min(best, (MAP_BOUNDS.maxY - this.y) / dy);
      if (dy < -1e-6) best = Math.min(best, (MAP_BOUNDS.minY - this.y) / dy);

      // Obstacles
      for (const obs of MAP_OBSTACLES) {
        const d = rayBoxDist(this.x, this.y, dx, dy, obs);
        if (d !== null && d < best) best = d;
      }

      pts.push({
        x: this.x + dx * best,
        y: this.y + dy * best,
        dist: best
      });
    }
    this.lidarPoints = pts;
    return pts;
  }

  /**
   * A* Grid Pathfinding (0.25m resolution)
   */
  planPath(gx, gy) {
    const res = 0.25;
    const cols = Math.round((MAP_BOUNDS.maxX - MAP_BOUNDS.minX) / res);
    const rows = Math.round((MAP_BOUNDS.maxY - MAP_BOUNDS.minY) / res);

    const toCell = (x, y) => [
      Math.max(0, Math.min(cols - 1, Math.round((x - MAP_BOUNDS.minX) / res))),
      Math.max(0, Math.min(rows - 1, Math.round((y - MAP_BOUNDS.minY) / res)))
    ];
    const toWorld = (cx, cy) => ({
      x: MAP_BOUNDS.minX + cx * res,
      y: MAP_BOUNDS.minY + cy * res
    });

    const [sx, sy] = toCell(this.x, this.y);
    const [tx, ty] = toCell(gx, gy);

    if (this.isBlocked(gx, gy, 0.25)) return null;

    const key = (cx, cy) => `${cx},${cy}`;
    const open = new Map();
    const closed = new Set();
    const gScore = new Map();
    const cameFrom = new Map();

    const startKey = key(sx, sy);
    gScore.set(startKey, 0);
    open.set(startKey, { cx: sx, cy: sy, f: Math.hypot(tx - sx, ty - sy) });

    const dirs = [
      [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1],
      [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]
    ];

    while (open.size > 0) {
      let bestKey = null;
      let bestNode = null;
      for (const [k, node] of open.entries()) {
        if (!bestNode || node.f < bestNode.f) {
          bestNode = node;
          bestKey = k;
        }
      }

      if (bestNode.cx === tx && bestNode.cy === ty) {
        const raw = [];
        let cur = bestKey;
        while (cur) {
          const [cx, cy] = cur.split(',').map(Number);
          raw.push(toWorld(cx, cy));
          cur = cameFrom.get(cur);
        }
        raw.reverse();
        if (raw.length > 0) raw[raw.length - 1] = { x: gx, y: gy };
        return raw;
      }

      open.delete(bestKey);
      closed.add(bestKey);

      for (const [dx, dy, cost] of dirs) {
        const nx = bestNode.cx + dx;
        const ny = bestNode.cy + dy;
        if (nx < 0 || nx >= cols || ny < 0 || ny >= rows) continue;
        const nk = key(nx, ny);
        if (closed.has(nk)) continue;

        const wPos = toWorld(nx, ny);
        if (!(nx === sx && ny === sy) && !(nx === tx && ny === ty) && this.isBlocked(wPos.x, wPos.y, 0.34)) {
          continue;
        }

        const tentativeG = (gScore.get(bestKey) ?? Infinity) + cost;
        if (tentativeG < (gScore.get(nk) ?? Infinity)) {
          cameFrom.set(nk, bestKey);
          gScore.set(nk, tentativeG);
          open.set(nk, { cx: nx, cy: ny, f: tentativeG + Math.hypot(tx - nx, ty - ny) });
        }
      }
    }

    return null;
  }

  setGoal(gx, gy, targetYaw = null) {
    const path = this.planPath(gx, gy);
    if (!path) {
      this.status = 'PATH_BLOCKED';
      return false;
    }
    this.path = path;
    this.goal = { x: gx, y: gy, yaw: targetYaw };
    this.status = 'NAVIGATING';
    return true;
  }

  manualDrive(linearV, angularDegPerSec, dt) {
    this.path = [];
    this.goal = null;
    this.yaw = ((this.yaw + angularDegPerSec * dt + 540) % 360) - 180;
    const rad = (this.yaw * Math.PI) / 180;
    const nx = this.x + Math.cos(rad) * linearV * dt;
    const ny = this.y + Math.sin(rad) * linearV * dt;
    if (!this.isBlocked(nx, ny, 0.34)) {
      this.x = nx;
      this.y = ny;
      this.battery = Math.max(5, this.battery - Math.abs(linearV) * dt * 0.45);
      this.status = Math.abs(linearV) > 0.01 ? 'MANUAL' : 'IDLE';
    } else {
      this.status = 'OBSTACLE_STOP';
    }
    this.updateLidar();
  }

  step(dt, speedMult = 1) {
    const distToDock = Math.hypot(this.x - AMR_WAYPOINTS.DOCK.x, this.y - AMR_WAYPOINTS.DOCK.y);

    if (this.path.length > 0) {
      const target = this.path[0];
      const dx = target.x - this.x;
      const dy = target.y - this.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = this.speed * speedMult * dt;

      if (dist > 0.02) {
        const desiredYaw = (Math.atan2(dy, dx) * 180) / Math.PI;
        let diff = ((desiredYaw - this.yaw + 540) % 360) - 180;
        const maxTurn = 260 * speedMult * dt;
        this.yaw += Math.max(-maxTurn, Math.min(maxTurn, diff));
      }

      if (dist <= stepDist) {
        this.x = target.x;
        this.y = target.y;
        this.path.shift();
      } else {
        this.x += (dx / dist) * stepDist;
        this.y += (dy / dist) * stepDist;
      }

      this.battery = Math.max(5, this.battery - stepDist * 0.6);
      this.status = 'NAVIGATING';

      if (this.path.length === 0) {
        if (this.goal && this.goal.yaw !== null && this.goal.yaw !== undefined) {
          this.yaw = this.goal.yaw;
        }
        this.status = distToDock < 0.45 ? 'CHARGING' : 'ARRIVED';
      }
      this.updateLidar();
    } else if (distToDock < 0.45 && this.battery < 100) {
      this.battery = Math.min(100, this.battery + dt * 4.5 * speedMult);
      if (this.status !== 'MANUAL') this.status = 'CHARGING';
    }
  }
}
