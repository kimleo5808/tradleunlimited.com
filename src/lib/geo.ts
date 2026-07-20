/**
 * 地理计算：距离 / 方位 / 接近度 / 分享方块
 * 参数与官方 Tradle（MIT, alexandersimoes/tradle）保持一致：
 * MAX_DISTANCE=20,000km、接近度未猜中封顶 99%、8 方向恒向线方位。
 */

export type Direction = "N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW";

export const MAX_DISTANCE_ON_EARTH = 20_000_000; // 米

export const DIRECTION_ARROWS: Record<Direction, string> = {
  N: "⬆️",
  NE: "↗️",
  E: "➡️",
  SE: "↘️",
  S: "⬇️",
  SW: "↙️",
  W: "⬅️",
  NW: "↖️",
};

const R = 6_371_000; // 地球半径（米）
const toRad = (deg: number) => (deg * Math.PI) / 180;

/** 哈弗辛大圆距离（米） */
export function getDistance(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): number {
  const φ1 = toRad(from.lat);
  const φ2 = toRad(to.lat);
  const Δφ = toRad(to.lat - from.lat);
  const Δλ = toRad(to.lng - from.lng);
  const a =
    Math.sin(Δφ / 2) ** 2 +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(a)));
}

/** 恒向线（rhumb line）方位角 → 8 方向（官方同款算法） */
export function getCompassDirection(
  from: { lat: number; lng: number },
  to: { lat: number; lng: number }
): Direction {
  const φ1 = toRad(from.lat);
  const φ2 = toRad(to.lat);
  let Δλ = toRad(to.lng - from.lng);
  // 跨日界线取短边
  if (Math.abs(Δλ) > Math.PI) {
    Δλ = Δλ > 0 ? Δλ - 2 * Math.PI : Δλ + 2 * Math.PI;
  }
  const Δψ = Math.log(
    Math.tan(Math.PI / 4 + φ2 / 2) / Math.tan(Math.PI / 4 + φ1 / 2)
  );
  const θ = Math.atan2(Δλ, Δψ);
  const bearing = ((θ * 180) / Math.PI + 360) % 360;
  const dirs: Direction[] = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(bearing / 45) % 8]!;
}

/** 接近度百分比：未猜中封顶 99 */
export function computeProximityPercent(distance: number): number {
  const proximity = Math.max(MAX_DISTANCE_ON_EARTH - distance, 0);
  const percent = Math.floor((proximity / MAX_DISTANCE_ON_EARTH) * 100);
  return distance > 0 ? Math.min(percent, 99) : 100;
}

/** 分享方块：🟩=每 20%，余 ≥10% 补 🟨，⬜/⬛ 填满 5 格 */
export function generateSquareCharacters(
  proximity: number,
  theme: "light" | "dark"
): string[] {
  const characters: string[] = [];
  const greens = Math.floor(proximity / 20);
  for (let i = 0; i < greens; i++) characters.push("🟩");
  if (proximity - greens * 20 >= 10) characters.push("🟨");
  while (characters.length < 5) {
    characters.push(theme === "light" ? "⬜" : "⬛");
  }
  return characters;
}

/** 距离格式化：km / mi，千分位分隔 */
export function formatDistance(
  distanceMeters: number,
  unit: "km" | "miles"
): string {
  const value =
    unit === "km" ? distanceMeters / 1000 : distanceMeters / 1609.344;
  return `${Math.round(value).toLocaleString("en-US")}${
    unit === "km" ? "km" : "mi"
  }`;
}
