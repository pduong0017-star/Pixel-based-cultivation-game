import type { PlayableZoneId } from './types';

export type WildlifeKind =
  | 'crane'
  | 'deer'
  | 'koi'
  | 'butterfly'
  | 'snow_fox'
  | 'snow_owl';

export interface AmbientCritter {
  id: string;
  kind: WildlifeKind;
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  vx: number;
  vy: number;
  facingLeft: boolean;
  phase: number;
  state: 'idle' | 'wander' | 'flee' | 'fly';
  stateTimer: number;
  altitude: number; // > 0 for flying cranes / butterflies
  accentColor: string;
  orbitRadius: number;
}

/**
 * Purely atmospheric wildlife living across Thanh Vân Châu and Huyền Băng Cốc.
 * Completely decoupled from combat enemies so players can NEVER target or attack them.
 */
export class AmbientWildlifeManager {
  public critters: AmbientCritter[] = [];
  private zoneId: PlayableZoneId = 'thanh_van_chau';

  constructor(zoneId: PlayableZoneId = 'thanh_van_chau') {
    this.loadZone(zoneId);
  }

  public loadZone(zoneId: PlayableZoneId): void {
    this.zoneId = zoneId;
    this.critters = [];

    if (zoneId === 'thanh_van_chau') {
      // 1. White Spirit Cranes (Tiên Hạc) — near Hồ Sen & soaring over Thanh Vân Trấn!
      const cranes: Array<{ x: number; y: number; fly: boolean; phase: number }> = [
        { x: 1938, y: 2292, fly: false, phase: 0.4 },
        { x: 1836, y: 2338, fly: false, phase: 2.1 },
        { x: 2180, y: 2020, fly: true, phase: 1.2 },
        { x: 2340, y: 1860, fly: true, phase: 4.5 },
      ];
      cranes.forEach((c, idx) => {
        this.critters.push({
          id: `tv_crane_${idx}`,
          kind: 'crane',
          x: c.x,
          y: c.y,
          homeX: c.x,
          homeY: c.y,
          vx: c.fly ? 46 : 0,
          vy: c.fly ? -14 : 0,
          facingLeft: false,
          phase: c.phase,
          state: c.fly ? 'fly' : 'idle',
          stateTimer: 4 + idx * 1.8,
          altitude: c.fly ? 58 + idx * 10 : 0,
          accentColor: '#f8fafc',
          orbitRadius: 340,
        });
      });

      // 2. White Spirit Deer (Linh Lộc) strolling near forest edges & quiet town gardens
      const deerSpots: Array<[number, number]> = [
        [1520, 1890],
        [1460, 2220],
        [2840, 1880],
        [2790, 2240],
        [1940, 1490],
      ];
      deerSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `tv_deer_${idx}`,
          kind: 'deer',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.3,
          state: 'idle',
          stateTimer: 1.5 + idx * 0.7,
          altitude: 0,
          accentColor: '#f8fafc',
          orbitRadius: 150,
        });
      });

      // 3. Red-White Koi Fish (Cá Chép Koi) swimming inside Hồ Sen & eastern mountain stream
      const koiColors = ['#ef4444', '#fb923c', '#f8fafc', '#f43f5e', '#facc15', '#ef4444'];
      for (let i = 0; i < 4; i++) {
        this.critters.push({
          id: `tv_koi_pond_${i}`,
          kind: 'koi',
          x: 1882 + Math.cos(i * 1.6) * 14,
          y: 2270 + Math.sin(i * 1.6) * 6,
          homeX: 1882,
          homeY: 2270,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: i * 1.57,
          state: 'wander',
          stateTimer: 99,
          altitude: 0,
          accentColor: koiColors[i],
          orbitRadius: 15,
        });
      }
      // Stream koi near the main eastern bamboo bridge
      for (let i = 0; i < 2; i++) {
        this.critters.push({
          id: `tv_koi_stream_${i}`,
          kind: 'koi',
          x: 3648,
          y: 1990 + i * 120,
          homeX: 3648,
          homeY: 1990 + i * 120,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: i * 2.5,
          state: 'wander',
          stateTimer: 99,
          altitude: 0,
          accentColor: koiColors[4 + i],
          orbitRadius: 22,
        });
      }

      // 4. Glowing Spirit Butterflies / Fireflies around Đào Tiên peach trees & town garden
      const butterflySpots: Array<[number, number, string]> = [
        [1834, 1756, '#f9a8d4'],
        [2486, 1756, '#5eead4'],
        [1982, 2224, '#fef08a'],
        [1742, 2248, '#f9a8d4'],
        [2160, 2048, '#5eead4'],
        [2346, 2354, '#fef08a'],
        [2616, 2170, '#f472b6'],
        [2040, 1940, '#67e8f9'],
      ];
      butterflySpots.forEach(([x, y, color], idx) => {
        this.critters.push({
          id: `tv_butterfly_${idx}`,
          kind: 'butterfly',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: false,
          phase: idx * 0.9,
          state: 'fly',
          stateTimer: 99,
          altitude: 16 + (idx % 3) * 6,
          accentColor: color,
          orbitRadius: 42,
        });
      });
    } else {
      // Zone 2: Huyền Băng Cốc — Snow Foxes (Tuyết Hồ) & Snow Owls (Cú Tuyết)
      const foxSpots: Array<[number, number]> = [
        [1020, 1620],
        [1360, 1390],
        [1620, 1480],
        [2180, 1280],
        [2620, 1560],
      ];
      foxSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `hb_fox_${idx}`,
          kind: 'snow_fox',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 0,
          phase: idx * 1.4,
          state: 'idle',
          stateTimer: 1.2 + idx * 0.5,
          altitude: 0,
          accentColor: '#f8fafc',
          orbitRadius: 120,
        });
      });

      const owlSpots: Array<[number, number]> = [
        [1050, 1365],
        [1270, 1370],
        [1960, 1085],
        [2138, 1085],
      ];
      owlSpots.forEach(([x, y], idx) => {
        this.critters.push({
          id: `hb_owl_${idx}`,
          kind: 'snow_owl',
          x,
          y,
          homeX: x,
          homeY: y,
          vx: 0,
          vy: 0,
          facingLeft: idx % 2 === 1,
          phase: idx * 1.9,
          state: 'idle',
          stateTimer: 2.5 + idx,
          altitude: 0,
          accentColor: '#e0f2fe',
          orbitRadius: 40,
        });
      });
    }
  }

  public getZoneId(): PlayableZoneId {
    return this.zoneId;
  }

  public update(dt: number, playerX: number, playerY: number, time: number): void {
    const safeDt = Math.min(0.05, Math.max(0.001, dt));

    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      c.phase += safeDt * 3.4;

      if (c.kind === 'koi') {
        const ang = time * 0.72 + c.phase * 0.28;
        const prevX = c.x;
        c.x = c.homeX + Math.cos(ang) * c.orbitRadius;
        c.y = c.homeY + Math.sin(ang * 1.35) * (c.orbitRadius * 0.44);
        c.facingLeft = c.x < prevX;
        continue;
      }

      if (c.kind === 'butterfly') {
        const ang = time * 1.15 + c.phase * 0.35;
        const prevX = c.x;
        c.x = c.homeX + Math.cos(ang) * c.orbitRadius * Math.cos(ang * 0.5);
        c.y = c.homeY + Math.sin(ang * 1.2) * (c.orbitRadius * 0.65);
        c.altitude = 16 + Math.sin(time * 4.5 + c.phase) * 5;
        c.facingLeft = c.x < prevX;
        continue;
      }

      if (c.kind === 'crane') {
        if (c.state === 'fly') {
          const ang = time * 0.24 + c.phase * 0.2;
          const prevX = c.x;
          c.x = c.homeX + Math.cos(ang) * c.orbitRadius;
          c.y = c.homeY + Math.sin(ang * 0.85) * (c.orbitRadius * 0.6);
          c.altitude = 56 + Math.sin(time * 2.2 + c.phase) * 8;
          c.facingLeft = c.x < prevX;
        } else {
          // Grounded crane gently steps near the pond, occasionally taking brief flight if startled
          const distP = Math.hypot(playerX - c.x, playerY - c.y);
          c.stateTimer -= safeDt;
          if (distP < 72) {
            // Gently hop/glide away from player
            const ang = Math.atan2(c.y - playerY, c.x - playerX);
            c.vx = Math.cos(ang) * 56;
            c.vy = Math.sin(ang) * 56;
            c.x += c.vx * safeDt;
            c.y += c.vy * safeDt;
            c.altitude = Math.min(18, c.altitude + safeDt * 45);
            c.facingLeft = c.vx < 0;
          } else {
            c.altitude = Math.max(0, c.altitude - safeDt * 40);
            if (c.stateTimer <= 0) {
              const targetX = c.homeX + Math.cos(c.phase) * 28;
              const targetY = c.homeY + Math.sin(c.phase * 0.7) * 18;
              const dx = targetX - c.x;
              const dy = targetY - c.y;
              const d = Math.hypot(dx, dy);
              c.vx = d > 4 ? (dx / d) * 22 : 0;
              c.vy = d > 4 ? (dy / d) * 22 : 0;
              c.stateTimer = 2.4;
            }
            c.x += c.vx * safeDt;
            c.y += c.vy * safeDt;
            if (Math.abs(c.vx) > 2) c.facingLeft = c.vx < 0;
          }
        }
        continue;
      }

      if (c.kind === 'deer' || c.kind === 'snow_fox') {
        const distP = Math.hypot(playerX - c.x, playerY - c.y);
        const fleeRadius = c.kind === 'deer' ? 118 : 104;
        const fleeSpeed = c.kind === 'deer' ? 105 : 96;

        if (distP < fleeRadius) {
          c.state = 'flee';
          c.stateTimer = 1.4;
          const awayAng = Math.atan2(c.y - playerY, c.x - playerX);
          c.vx = Math.cos(awayAng) * fleeSpeed;
          c.vy = Math.sin(awayAng) * fleeSpeed;
        } else {
          c.stateTimer -= safeDt;
          if (c.state === 'flee' && c.stateTimer <= 0) {
            c.state = 'idle';
            c.vx = 0;
            c.vy = 0;
            c.stateTimer = 2.0;
          } else if (c.state !== 'flee' && c.stateTimer <= 0) {
            const distHome = Math.hypot(c.homeX - c.x, c.homeY - c.y);
            if (distHome > c.orbitRadius) {
              const backAng = Math.atan2(c.homeY - c.y, c.homeX - c.x);
              c.state = 'wander';
              c.vx = Math.cos(backAng) * 34;
              c.vy = Math.sin(backAng) * 34;
              c.stateTimer = 2.5;
            } else if (c.state === 'idle') {
              const wanderAng = (c.phase * 1.7) % (Math.PI * 2);
              c.state = 'wander';
              c.vx = Math.cos(wanderAng) * 28;
              c.vy = Math.sin(wanderAng) * 28;
              c.stateTimer = 1.8;
            } else {
              c.state = 'idle';
              c.vx = 0;
              c.vy = 0;
              c.stateTimer = 2.4;
            }
          }
        }

        c.x += c.vx * safeDt;
        c.y += c.vy * safeDt;
        if (Math.abs(c.vx) > 2) c.facingLeft = c.vx < 0;
        continue;
      }

      if (c.kind === 'snow_owl') {
        c.stateTimer -= safeDt;
        if (c.stateTimer <= 0) {
          c.facingLeft = !c.facingLeft;
          c.stateTimer = 2.6 + (i % 3) * 0.9;
        }
      }
    }
  }

  public drawWaterCritters(
    ctx: CanvasRenderingContext2D,
    time: number,
    filter: 'pond' | 'stream' | 'all' = 'all'
  ): void {
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (c.kind !== 'koi') continue;
      if (filter === 'pond' && !c.id.includes('pond')) continue;
      if (filter === 'stream' && !c.id.includes('stream')) continue;
      const rx = Math.round(c.x);
      const ry = Math.round(c.y);
      const wiggle = Math.sin(time * 9 + c.phase) * 1.5;

      ctx.save();
      ctx.translate(rx, ry);
      if (c.facingLeft) ctx.scale(-1, 1);
      // Soft underwater ripple ring
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 1, 7 + Math.sin(time * 4 + c.phase) * 1.5, 3, 0, 0, Math.PI * 2);
      ctx.stroke();
      // Koi body (white + crimson/orange dorsal markings)
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4, -2, 8, 4);
      ctx.fillStyle = c.accentColor;
      ctx.fillRect(-2, -2, 5, 3);
      // Wagging tail fin
      ctx.fillStyle = c.accentColor;
      ctx.fillRect(-7, Math.round(-1 + wiggle), 3, 2);
      ctx.restore();
    }
  }

  public drawGroundCritter(ctx: CanvasRenderingContext2D, c: AmbientCritter, time: number): void {
    const rx = Math.round(c.x);
    const ry = Math.round(c.y);

    if (c.kind === 'crane') {
      // Ground shadow
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3.5, 0, 0, Math.PI * 2);
      ctx.fill();

      const yOff = -Math.round(c.altitude);
      const wingFlap = c.altitude > 2 ? Math.sin(time * 13 + c.phase) * 4 : 0;
      ctx.save();
      ctx.translate(rx, ry + yOff);
      if (c.facingLeft) ctx.scale(-1, 1);
      // Slender dark legs
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-2, -6, 1, 7);
      ctx.fillRect(2, -6, 1, 7);
      // Graceful white crane body + black tail tip
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-7, -11, 4, 4);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-5, -13, 11, 7);
      // Wing accent
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(-4, Math.round(-13 - wingFlap), 8, 4);
      // Slender S-neck, red crown & golden beak
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(4, -20, 3, 9);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(4, -21, 3, 2);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(7, -19, 4, 2);
      ctx.restore();
      return;
    }

    if (c.kind === 'deer') {
      const moving = Math.hypot(c.vx, c.vy) > 5;
      const stride = moving ? Math.sin(time * (c.state === 'flee' ? 16 : 8) + c.phase) * 2.5 : 0;
      ctx.fillStyle = 'rgba(0,0,0,0.24)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 11, 4.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, ry);
      if (c.facingLeft) ctx.scale(-1, 1);
      // Legs
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(Math.round(-6 + stride), -6, 2, 7);
      ctx.fillRect(Math.round(-2 - stride), -6, 2, 7);
      ctx.fillRect(Math.round(3 + stride), -6, 2, 7);
      ctx.fillRect(Math.round(6 - stride), -6, 2, 7);
      // Luminous white Spirit Deer body
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-8, -14, 16, 9);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-7, -13, 14, 7);
      // Soft jade spirit sheen on flank
      ctx.fillStyle = '#ccfbf1';
      ctx.fillRect(-4, -12, 8, 3);
      // Tail
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-9, -13, 2, 3);
      // Neck, head & golden antlers!
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(5, -20, 4, 8);
      ctx.fillRect(6, -21, 6, 4);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(9, -20, 1, 1);
      ctx.fillStyle = '#facc15';
      ctx.fillRect(6, -25, 2, 4);
      ctx.fillRect(4, -26, 2, 2);
      ctx.fillRect(8, -26, 2, 2);
      ctx.restore();
      return;
    }

    if (c.kind === 'snow_fox') {
      const moving = Math.hypot(c.vx, c.vy) > 4;
      const hop = moving ? Math.abs(Math.sin(time * 12 + c.phase)) * 4 : 0;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 2, 8, 3, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry - hop));
      if (c.facingLeft) ctx.scale(-1, 1);
      // Fluffy snow fox tail
      ctx.fillStyle = '#bae6fd';
      ctx.fillRect(-10, -8, 6, 4);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9, -7, 4, 2);
      // Body & paws
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(-5, -8, 10, 6);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-4, -7, 8, 4);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(-4, -2, 2, 3);
      ctx.fillRect(3, -2, 2, 3);
      // Pointy ears & snout
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(4, -11, 5, 5);
      ctx.fillRect(4, -13, 2, 2);
      ctx.fillRect(7, -13, 2, 2);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(7, -9, 1, 1);
      ctx.fillRect(9, -8, 1, 1);
      ctx.restore();
      return;
    }

    if (c.kind === 'snow_owl') {
      const bob = Math.sin(time * 2.5 + c.phase) * 0.8;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.beginPath();
      ctx.ellipse(rx, ry + 1, 6, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(rx, Math.round(ry + bob));
      if (c.facingLeft) ctx.scale(-1, 1);
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(-5, -13, 10, 12);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-4, -12, 8, 10);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(-4, -8, 3, 5);
      ctx.fillRect(1, -8, 3, 5);
      // Golden owl eyes & beak
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-3, -11, 2, 2);
      ctx.fillRect(1, -11, 2, 2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-1, -9, 2, 2);
      ctx.restore();
    }
  }

  public drawSkyCritters(ctx: CanvasRenderingContext2D, time: number): void {
    for (let i = 0; i < this.critters.length; i++) {
      const c = this.critters[i];
      if (c.kind === 'crane' && c.state === 'fly') {
        const rx = Math.round(c.x);
        const ry = Math.round(c.y);
        // Distant shadow on the ground beneath the soaring crane!
        ctx.fillStyle = 'rgba(0, 0, 0, 0.16)';
        ctx.beginPath();
        ctx.ellipse(rx, ry + 12, 12, 5, 0, 0, Math.PI * 2);
        ctx.fill();

        const wingBeat = Math.sin(time * 7.5 + c.phase) * 6;
        ctx.save();
        ctx.translate(rx, Math.round(ry - c.altitude));
        if (c.facingLeft) ctx.scale(-1, 1);
        // Spread white wings with ink-black feather tips
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(-10, -2, 18, 4);
        ctx.fillRect(-5, Math.round(-8 - wingBeat), 8, Math.max(4, Math.round(7 + wingBeat)));
        ctx.fillRect(-4, Math.round(2), 7, Math.max(3, Math.round(6 - wingBeat * 0.6)));
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(-6, Math.round(-9 - wingBeat), 5, 2);
        ctx.fillRect(-11, -1, 3, 2);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(6, -3, 2, 2);
        ctx.fillStyle = '#facc15';
        ctx.fillRect(8, -2, 4, 2);
        ctx.restore();
      } else if (c.kind === 'butterfly') {
        const rx = Math.round(c.x);
        const ry = Math.round(c.y - c.altitude);
        const flutter = Math.abs(Math.sin(time * 16 + c.phase));
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.fillStyle = c.accentColor;
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(rx, ry, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 0.95;
        const wingW = Math.max(1, Math.round(2 + flutter * 2));
        ctx.fillRect(rx - wingW, ry - 2, wingW, 3);
        ctx.fillRect(rx + 1, ry - 2, wingW, 3);
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(rx, ry - 1, 1, 2);
        ctx.restore();
      }
    }
  }
}
