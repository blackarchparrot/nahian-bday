export function computeBootProgress(stepIndex: number, totalSteps: number): number {
  if (!Number.isFinite(stepIndex) || !Number.isFinite(totalSteps) || totalSteps <= 0) {
    return 0;
  }
  const clamped = Math.max(0, Math.min(totalSteps, stepIndex));
  return Math.round((clamped / totalSteps) * 100);
}

export function clampScore(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function computeRadarPolygonPoints(
  scores: number[],
  centerX: number,
  centerY: number,
  radius: number,
): {x: number; y: number; pointsAttr: string}[] {
  const total = scores.length;
  if (total === 0) return [];

  return scores.map((score, index) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const ratio = clampScore(score) / 100;
    const x = centerX + Math.cos(angle) * radius * ratio;
    const y = centerY + Math.sin(angle) * radius * ratio;
    return {
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      pointsAttr: `${x.toFixed(2)},${y.toFixed(2)}`,
    };
  });
}

export function formatTimeStamp(date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function formatLiveClock12h(date = new Date()): {
  time: string;
  period: string;
  dateStr: string;
} {
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const hh = String(hours12).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  const ss = String(date.getSeconds()).padStart(2, '0');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const dateStr = `${String(date.getDate()).padStart(2, '0')} ${months[date.getMonth()]} ${date.getFullYear()}`;
  return {
    time: `${hh}:${mm}:${ss}`,
    period,
    dateStr,
  };
}

export function getDaysUntilBirthday(
  now = new Date(),
  targetMonth = 12,
  targetDay = 12,
): number {
  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let nextBday = new Date(now.getFullYear(), targetMonth - 1, targetDay);
  if (nextBday.getTime() < todayMidnight.getTime()) {
    nextBday = new Date(now.getFullYear() + 1, targetMonth - 1, targetDay);
  }
  const diffMs = nextBday.getTime() - todayMidnight.getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

/**
 * Computes 0..1 zoom inspection factor for the 3D hologram:
 * 0 at default/far camera distance, 1 when zoomed closely in to inspect
 * micro tech dots, binary matrices, and PCB circuit traces.
 */
export function computeZoomDetailFactor(
  distance: number,
  minDistance = 0.85,
  maxDistance = 2.65,
): number {
  if (!Number.isFinite(distance) || maxDistance <= minDistance) return 0;
  const normalized = (maxDistance - distance) / (maxDistance - minDistance);
  return Math.max(0, Math.min(1, Number(normalized.toFixed(4))));
}

/**
 * Computes a smooth elliptical mask (0..1) for cropping a portrait cleanly
 * around head/jawline without collar artifacts.
 */
export function computeEllipticalFaceMask(nx: number, ny: number): number {
  const dx = (nx - 0.5) / 0.34;
  const dy = (ny - 0.48) / 0.44;
  const distSq = dx * dx + dy * dy;
  if (distSq >= 1) return 0;
  if (distSq <= 0.55) return 1;
  const t = (1 - distSq) / (1 - 0.55);
  return Number((t * t * (3 - 2 * t)).toFixed(4));
}

/**
 * Sculpted anatomical radius profile for the 3D male torso lathe/mesh.
 * t=0 is lower waist, t=1 is collarbone/neck junction.
 */
export function computeSculptedTorsoRadius(t: number, angle: number): number {
  const clampedT = Math.max(0, Math.min(1, t));
  // t=0: lower waist (y=0.22), t=0.62: chest/pectorals, t=0.88: shoulder/collarbone, t=1: neck base
  let halfWidth: number;
  if (clampedT < 0.62) {
    // Slim waist (0.165) tapering up to athletic chest (0.225)
    halfWidth = 0.165 + 0.06 * Math.pow(clampedT / 0.62, 1.15);
  } else if (clampedT < 0.88) {
    // Broad upper chest & collarbone ridge (0.225 -> 0.238 -> 0.215)
    const u = (clampedT - 0.62) / 0.26;
    halfWidth = 0.225 + 0.015 * Math.sin(u * Math.PI) - 0.012 * u;
  } else {
    // Smooth trapezius taper into neck base (0.213 -> 0.078)
    const u = (clampedT - 0.88) / 0.12;
    halfWidth = 0.213 - 0.135 * Math.pow(u, 0.85);
  }

  // Elliptical human cross-section: wider laterally (cos^2), slimmer front-to-back (sin^2)
  const cosA = Math.cos(angle);
  const sinA = Math.sin(angle);
  const depthRatio = 0.56;
  const rx = halfWidth;
  const rz = halfWidth * depthRatio;
  const baseR = (rx * rz) / Math.sqrt(rx * rx * sinA * sinA + rz * rz * cosA * cosA);

  // Subtle pectoral muscle fullness on front chest (+Z = sinA > 0)
  const pecBump =
    clampedT > 0.48 && clampedT < 0.82 && sinA > 0.2
      ? 0.016 * sinA * Math.sin(((clampedT - 0.48) / 0.34) * Math.PI)
      : 0;

  return Math.max(0.05, baseR + pecBump);
}
