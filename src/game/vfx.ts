import type { CharacterRenderer } from './characterRenderer';

export type DustBiome = 'earth' | 'snow' | 'stone' | 'altar';
export type SlashStyle = 'left' | 'right' | 'spin360';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  z: number; // height off ground for 2.5D feel
  vx: number;
  vy: number;
  vz: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  additive: boolean;
}

interface CrescentSlash {
  x: number;
  y: number;
  angle: number;
  radius: number;
  color: string;
  secondary: string;
  life: number;
  maxLife: number;
  style: SlashStyle;
}

interface GroundRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  color: string;
  life: number;
  maxLife: number;
  fillAlpha?: number;
}

interface PoseAfterimage {
  x: number;
  y: number;
  leanRad: number;
  scaleX: number;
  scaleY: number;
  color: string;
  life: number;
  maxLife: number;
}

interface LightningStrike {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  life: number;
  maxLife: number;
  seed: number;
  thick: boolean;
}

interface FallingGiantSword {
  x: number;
  y: number;
  z: number;
  vz: number;
  color: string;
  damage: number;
  fromPlayer: boolean;
  impacted: boolean;
  life: number;
}

interface FloatingNumber {
  x: number;
  y: number;
  vx: number;
  vy: number;
  gravity: number;
  text: string;
  color: string;
  strokeColor: string;
  size: number;
  crit: boolean;
  life: number;
  maxLife: number;
}

export interface SwordRainZone {
  x: number;
  y: number;
  radius: number;
  duration: number;
  maxDuration: number;
  spawnTick: number;
  damagePerSword: number;
  fromPlayer: boolean;
  color: string;
}

interface IcePillarEffect {
  x: number;
  y: number;
  life: number;
  maxLife: number;
}

interface BreathWaveEffect {
  x: number;
  y: number;
  angle: number;
  length: number;
  width: number;
  shape: 'line' | 'cone';
  isFrost: boolean;
  life: number;
  maxLife: number;
}

const MAX_PARTICLES = 340;

const DUST_PALETTE: Record<DustBiome, [string, string]> = {
  earth: ['rgba(214, 196, 156, 0.72)', 'rgba(168, 152, 120, 0.58)'],
  stone: ['rgba(216, 224, 234, 0.62)', 'rgba(168, 180, 196, 0.5)'],
  altar: ['rgba(180, 160, 175, 0.62)', 'rgba(244, 114, 148, 0.42)'],
  snow: ['rgba(240, 249, 255, 0.88)', 'rgba(186, 230, 253, 0.72)'],
};

export class TopDownVfx {
  private particles: Particle[] = [];
  private slashes: CrescentSlash[] = [];
  private rings: GroundRing[] = [];
  private afterimages: PoseAfterimage[] = [];
  private lightnings: LightningStrike[] = [];
  private texts: FloatingNumber[] = [];
  private icePillars: IcePillarEffect[] = [];
  private breathWaves: BreathWaveEffect[] = [];
  public swordZones: SwordRainZone[] = [];
  public fallingSwords: FallingGiantSword[] = [];

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        size: 3,
        color: '#5eead4',
        life: 0,
        maxLife: 0.4,
        additive: true,
      });
    }
  }

  public clear(): void {
    for (let i = 0; i < MAX_PARTICLES; i++) this.particles[i].active = false;
    this.slashes = [];
    this.rings = [];
    this.afterimages = [];
    this.lightnings = [];
    this.texts = [];
    this.icePillars = [];
    this.breathWaves = [];
    this.swordZones = [];
    this.fallingSwords = [];
  }

  public spawnParticle(
    x: number,
    y: number,
    vx: number,
    vy: number,
    size: number,
    color: string,
    life: number,
    additive = true,
    z = 8,
    vz = 0
  ): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) {
        p.active = true;
        p.x = x;
        p.y = y;
        p.z = z;
        p.vx = vx;
        p.vy = vy;
        p.vz = vz;
        p.size = size;
        p.color = color;
        p.life = life;
        p.maxLife = life;
        p.additive = additive;
        return;
      }
    }
  }

  public burst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    minSpeed: number,
    maxSpeed: number,
    size = 3,
    additive = true
  ): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = minSpeed + Math.random() * (maxSpeed - minSpeed);
      const c = colors[i % colors.length];
      this.spawnParticle(
        x,
        y,
        Math.cos(ang) * spd,
        Math.sin(ang) * spd * 0.78,
        size,
        c,
        0.24 + Math.random() * 0.28,
        additive,
        10,
        35 + Math.random() * 65
      );
    }
  }

  /** Biome-aware footstep dust (earth/stone in Zone 1, powdery white-blue snow in Zone 2!) */
  public addDust(x: number, y: number, biome: DustBiome = 'earth'): void {
    const [c1, c2] = DUST_PALETTE[biome];
    for (let i = 0; i < 2; i++) {
      this.spawnParticle(
        x + (Math.random() - 0.5) * 12,
        y + (Math.random() - 0.5) * 4,
        (Math.random() - 0.5) * 24,
        -4 - Math.random() * 14,
        biome === 'snow' ? 3.5 : 3,
        i === 0 ? c1 : c2,
        biome === 'snow' ? 0.34 : 0.28,
        false,
        2,
        12 + Math.random() * 10
      );
    }
  }

  public addSlash(
    x: number,
    y: number,
    angle: number,
    radius: number,
    color: string,
    secondary: string,
    style: SlashStyle = 'left'
  ): void {
    const duration = style === 'spin360' ? 0.26 : 0.19;
    this.slashes.push({
      x,
      y,
      angle,
      radius,
      color,
      secondary,
      life: duration,
      maxLife: duration,
      style,
    });
  }

  public addRing(
    x: number,
    y: number,
    maxRadius: number,
    color: string,
    life = 0.38,
    fillAlpha = 0
  ): void {
    this.rings.push({
      x,
      y,
      radius: 8,
      maxRadius,
      color,
      life,
      maxLife: life,
      fillAlpha,
    });
  }

  public addPoseAfterimage(
    x: number,
    y: number,
    leanRad: number,
    scaleX: number,
    scaleY: number,
    color: string,
    life = 0.24
  ): void {
    this.afterimages.push({
      x,
      y,
      leanRad,
      scaleX,
      scaleY,
      color,
      life,
      maxLife: life,
    });
  }

  public addLightning(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: string,
    thick = false,
    life = 0.34
  ): void {
    this.lightnings.push({
      x1,
      y1,
      x2,
      y2,
      color,
      life,
      maxLife: life,
      seed: Math.random() * 100,
      thick,
    });
  }

  /** Crystalline ice pillar slamming from above (Băng Phượng Skill 1: Mưa Băng Trụ!) */
  public addIcePillar(x: number, y: number, life = 0.55): void {
    this.icePillars.push({ x, y, life, maxLife: life });
  }

  /** Sweeping Blood Flame or Frost Breath torrent (Boss Skill 2!) */
  public addBreathWave(
    x: number,
    y: number,
    angle: number,
    length: number,
    width: number,
    shape: 'line' | 'cone',
    isFrost: boolean,
    life = 0.45
  ): void {
    this.breathWaves.push({ x, y, angle, length, width, shape, isFrost, life, maxLife: life });
  }

  public addSwordRainZone(
    x: number,
    y: number,
    radius: number,
    damagePerSword: number,
    fromPlayer: boolean,
    color = '#38bdf8'
  ): void {
    this.swordZones.push({
      x,
      y,
      radius,
      duration: 2.1,
      maxDuration: 2.1,
      spawnTick: 0.05,
      damagePerSword,
      fromPlayer,
      color,
    });
  }

  public spawnFallingSword(
    x: number,
    y: number,
    damage: number,
    fromPlayer: boolean,
    color: string
  ): void {
    this.fallingSwords.push({
      x,
      y,
      z: 210,
      vz: -680,
      color,
      damage,
      fromPlayer,
      impacted: false,
      life: 0.55,
    });
  }

  /** General floating status / pickup text */
  public addText(x: number, y: number, text: string, color: string, size = 12): void {
    this.texts.push({
      x: x + (Math.random() - 0.5) * 14,
      y,
      vx: (Math.random() - 0.5) * 12,
      vy: -38,
      gravity: 22,
      text,
      color,
      strokeColor: 'rgba(5, 8, 16, 0.94)',
      size,
      crit: false,
      life: 0.82,
      maxLife: 0.82,
    });
  }

  /** Juicy bouncing combat damage numbers (distinguishes Normal vs Critical hits!) */
  public addDamageNumber(x: number, y: number, amount: number, crit: boolean): void {
    const spreadVx = (Math.random() - 0.5) * (crit ? 42 : 26);
    this.texts.push({
      x: x + (Math.random() - 0.5) * 12,
      y: y - (crit ? 6 : 0),
      vx: spreadVx,
      vy: crit ? -96 : -66,
      gravity: crit ? 155 : 110,
      text: crit ? `✦ ${amount}!` : `${amount}`,
      color: crit ? '#fb923c' : '#e6fffa',
      strokeColor: crit ? 'rgba(67, 20, 7, 0.96)' : 'rgba(5, 10, 20, 0.95)',
      size: crit ? 18 : 13,
      crit,
      life: crit ? 0.94 : 0.72,
      maxLife: crit ? 0.94 : 0.72,
    });
  }

  public update(dt: number): void {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vz -= 210 * dt;
      p.z = Math.max(0, p.z + p.vz * dt);
      p.vx *= 0.94;
      p.vy *= 0.94;
    }

    for (let i = this.slashes.length - 1; i >= 0; i--) {
      this.slashes[i].life -= dt;
      if (this.slashes[i].life <= 0) this.slashes.splice(i, 1);
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.life -= dt;
      const t = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = r.maxRadius * (1 - Math.pow(1 - t, 3));
      if (r.life <= 0) this.rings.splice(i, 1);
    }

    for (let i = this.afterimages.length - 1; i >= 0; i--) {
      this.afterimages[i].life -= dt;
      if (this.afterimages[i].life <= 0) this.afterimages.splice(i, 1);
    }

    for (let i = this.lightnings.length - 1; i >= 0; i--) {
      this.lightnings[i].life -= dt;
      if (this.lightnings[i].life <= 0) this.lightnings.splice(i, 1);
    }

    for (let i = this.icePillars.length - 1; i >= 0; i--) {
      this.icePillars[i].life -= dt;
      if (this.icePillars[i].life <= 0) this.icePillars.splice(i, 1);
    }

    for (let i = this.breathWaves.length - 1; i >= 0; i--) {
      this.breathWaves[i].life -= dt;
      if (this.breathWaves[i].life <= 0) this.breathWaves.splice(i, 1);
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.x += t.vx * dt;
      t.y += t.vy * dt;
      t.vy += t.gravity * dt;
      t.vx *= 0.94;
      if (t.life <= 0) this.texts.splice(i, 1);
    }
  }

  /** Drawn directly onto the ground BEFORE Y-sorted characters */
  public renderGroundEffects(
    ctx: CanvasRenderingContext2D,
    time: number,
    charRenderer?: CharacterRenderer
  ): void {
    // 1. Active Vạn Kiếm Quy Tông ground formations
    for (let i = 0; i < this.swordZones.length; i++) {
      const z = this.swordZones[i];
      const alpha = Math.min(1, z.duration / 0.45);
      ctx.save();
      ctx.translate(Math.round(z.x), Math.round(z.y));
      ctx.scale(1, 0.72);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = 0.72 * alpha;

      ctx.strokeStyle = z.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
      ctx.stroke();

      ctx.rotate(time * 2.2);
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        const px = Math.cos(a) * z.radius * 0.86;
        const py = Math.sin(a) * z.radius * 0.86;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();

      ctx.fillStyle = z.color;
      ctx.globalAlpha = 0.16 * alpha;
      ctx.beginPath();
      ctx.arc(0, 0, z.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 2. Shockwave rings
    for (let i = 0; i < this.rings.length; i++) {
      const r = this.rings[i];
      const alpha = Math.max(0, r.life / r.maxLife);
      ctx.save();
      ctx.translate(Math.round(r.x), Math.round(r.y));
      ctx.scale(1, 0.72);
      ctx.globalCompositeOperation = 'lighter';
      if (r.fillAlpha && r.fillAlpha > 0) {
        ctx.globalAlpha = alpha * r.fillAlpha;
        ctx.fillStyle = r.color;
        ctx.beginPath();
        ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(0, 0, r.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // 3. Qi-tinted Thuấn Bộ (Dash) pose afterimages
    if (charRenderer) {
      for (let i = 0; i < this.afterimages.length; i++) {
        const a = this.afterimages[i];
        const ratio = Math.max(0, a.life / a.maxLife);
        charRenderer.drawDashSilhouette(
          ctx,
          a.x,
          a.y,
          a.leanRad,
          a.scaleX,
          a.scaleY,
          a.color,
          ratio * 0.56
        );
      }
    }
  }

  /** Drawn AFTER Y-sorted characters (glowing 3-combo slashes, giant swords, lightning, bouncing damage numbers) */
  public renderForegroundEffects(
    ctx: CanvasRenderingContext2D,
    giantSwordSprite: HTMLCanvasElement
  ): void {
    // 1. Distinct 3-Hit Combo Sword Arcs (left sweep / right reverse sweep / 360° golden whirlwind!)
    for (let i = 0; i < this.slashes.length; i++) {
      const s = this.slashes[i];
      const t = 1 - s.life / s.maxLife;
      const alpha = Math.max(0, 1 - t * 0.95);
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y - 12));
      ctx.rotate(s.angle);
      if (s.style === 'right') ctx.scale(1, -1);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      if (s.style === 'spin360') {
        // Dramatic 360° golden-jade circular finisher arc!
        ctx.rotate(t * 2.2);
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 12 * (1 - t * 0.45);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, s.radius * (0.92 + t * 0.16), -Math.PI * 0.85, Math.PI * 0.95);
        ctx.stroke();

        ctx.strokeStyle = s.secondary;
        ctx.lineWidth = 4.5 * (1 - t * 0.35);
        ctx.beginPath();
        ctx.arc(0, 0, s.radius * (0.8 + t * 0.14), -Math.PI * 0.72, Math.PI * 0.8);
        ctx.stroke();
      } else {
        // Sweeping directional crescent arc (Hit 1 left-to-right, Hit 2 mirrored right-to-left)
        const sweepStart = -1.15 + t * 0.45;
        const sweepEnd = 1.15;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 10 * (1 - t * 0.55);
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(0, 0, s.radius, sweepStart, sweepEnd);
        ctx.stroke();

        ctx.strokeStyle = s.secondary;
        ctx.lineWidth = 4 * (1 - t * 0.4);
        ctx.beginPath();
        ctx.arc(0, 0, s.radius * 0.91, sweepStart + 0.12, sweepEnd - 0.08);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 2. Falling Giant Swords (Vạn Kiếm Quy Tông!)
    for (let i = 0; i < this.fallingSwords.length; i++) {
      const fs = this.fallingSwords[i];
      const alpha = fs.impacted ? Math.max(0, fs.life / 0.55) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(fs.x, fs.y, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.translate(Math.round(fs.x), Math.round(fs.y - fs.z));
      ctx.rotate(Math.PI);
      ctx.drawImage(giantSwordSprite, -giantSwordSprite.width / 2, -giantSwordSprite.height + 6);
      ctx.restore();
    }

    // 3. Lightning bolts (Lôi Độn & Thiên Lôi Đột Phá!)
    for (let i = 0; i < this.lightnings.length; i++) {
      const l = this.lightnings[i];
      const ratio = Math.max(0, l.life / l.maxLife);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      const segs = 10;
      const pts: Array<{ x: number; y: number }> = [];
      for (let s = 0; s <= segs; s++) {
        const p = s / segs;
        const jitter =
          s === 0 || s === segs
            ? 0
            : Math.sin(l.seed * 13 + s * 5.2) * (l.thick ? 22 : 11);
        pts.push({
          x: l.x1 + (l.x2 - l.x1) * p + jitter,
          y: l.y1 + (l.y2 - l.y1) * p + jitter * 0.35,
        });
      }

      if (l.thick) {
        ctx.globalAlpha = ratio * 0.3;
        ctx.fillStyle = l.color;
        ctx.fillRect(l.x2 - 22, l.y1, 44, l.y2 - l.y1);
      }

      ctx.globalAlpha = Math.min(1, ratio * 1.5);
      ctx.strokeStyle = l.color;
      ctx.lineWidth = (l.thick ? 9 : 4.5) * ratio + 2;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = (l.thick ? 4 : 2) * ratio + 1;
      ctx.beginPath();
      pts.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();
      ctx.restore();
    }

    // 3b. Boss Mưa Băng Trụ (Giant crystalline ice pillars!)
    for (let i = 0; i < this.icePillars.length; i++) {
      const ip = this.icePillars[i];
      const elapsed = 1 - ip.life / ip.maxLife;
      const dropY = elapsed < 0.22 ? (1 - elapsed / 0.22) * -170 : 0;
      const alpha = Math.min(1, (ip.life / ip.maxLife) * 1.8);
      ctx.save();
      ctx.translate(Math.round(ip.x), Math.round(ip.y + dropY));
      ctx.globalAlpha = alpha;
      // Outer dark ice crystal silhouette
      ctx.fillStyle = '#0369a1';
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.lineTo(-14, -14);
      ctx.lineTo(-10, -72);
      ctx.lineTo(0, -86);
      ctx.lineTo(10, -72);
      ctx.lineTo(14, -14);
      ctx.closePath();
      ctx.fill();
      // Luminous frost core
      ctx.fillStyle = '#7dd3fc';
      ctx.fillRect(-7, -68, 14, 58);
      ctx.fillStyle = '#f0f9ff';
      ctx.fillRect(-3, -76, 6, 64);
      ctx.restore();
    }

    // 3c. Boss Sweeping Blood Flame / Frost Breath Waves!
    for (let i = 0; i < this.breathWaves.length; i++) {
      const bw = this.breathWaves[i];
      const elapsed = 1 - bw.life / bw.maxLife;
      const alpha = Math.max(0, 1 - elapsed * 0.95);
      const reach = bw.length * Math.min(1, elapsed * 3.5 + 0.35);
      ctx.save();
      ctx.translate(Math.round(bw.x), Math.round(bw.y - 10));
      ctx.rotate(bw.angle);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha * 0.85;

      const grad = ctx.createLinearGradient(0, 0, reach, 0);
      if (bw.isFrost) {
        grad.addColorStop(0, '#f0f9ff');
        grad.addColorStop(0.45, '#38bdf8');
        grad.addColorStop(1, 'rgba(56, 189, 248, 0)');
      } else {
        grad.addColorStop(0, '#fef08a');
        grad.addColorStop(0.4, '#ef4444');
        grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
      }
      ctx.fillStyle = grad;

      if (bw.shape === 'line') {
        ctx.fillRect(0, -bw.width * 0.5, reach, bw.width);
        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha * 0.55;
        ctx.fillRect(0, -bw.width * 0.18, reach * 0.85, bw.width * 0.36);
      } else {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, reach, -bw.width, bw.width);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.globalAlpha = alpha * 0.42;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.arc(0, 0, reach * 0.72, -bw.width * 0.45, bw.width * 0.45);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 4. Particles (biome footstep dust & luminous Qi sparks)
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      ctx.save();
      if (p.additive) ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x - p.size / 2), Math.round(p.y - p.z - p.size / 2), p.size, p.size);
      ctx.restore();
    }

    // 5. Bouncing Floating Damage & Status Numbers (Pop scale on Crits!)
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      const elapsed = 1 - t.life / t.maxLife;
      const alpha = Math.min(1, (t.life / t.maxLife) * 1.65);

      // Juicy elastic pop scale: crits jump up to 1.42x then settle crisply to 1.0x
      let popScale = 1;
      if (t.crit) {
        if (elapsed < 0.16) {
          popScale = 0.85 + (elapsed / 0.16) * 0.58;
        } else if (elapsed < 0.34) {
          popScale = 1.43 - ((elapsed - 0.16) / 0.18) * 0.43;
        }
      } else if (elapsed < 0.14) {
        popScale = 0.9 + (elapsed / 0.14) * 0.2;
      }

      ctx.save();
      ctx.translate(Math.round(t.x), Math.round(t.y));
      if (popScale !== 1) ctx.scale(popScale, popScale);
      ctx.globalAlpha = alpha;
      ctx.font = `${t.crit ? 900 : 800} ${t.size}px "Be Vietnam Pro", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = t.crit ? 4 : 3;
      ctx.strokeStyle = t.strokeColor;
      ctx.strokeText(t.text, 0, 0);
      ctx.fillStyle = t.crit ? '#fde047' : t.color;
      ctx.fillText(t.text, 0, 0);
      if (t.crit) {
        // Warm amber-orange inner glow highlight for Crits
        ctx.fillStyle = t.color;
        ctx.globalAlpha = alpha * 0.55;
        ctx.fillText(t.text, 0, 1);
      }
      ctx.restore();
    }
  }
}

/**
 * Draws the Ultimate "Mở Kiếm Vực — Thái Cực Trận" directly on the top-down ground
 * with glowing additive Taiji Yin-Yang + rotating 8 Bagua Trigrams!
 */
export function drawTaijiGroundDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  intensity: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(1, 0.74);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = intensity * 0.85;

  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
  grad.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
  grad.addColorStop(0.55, 'rgba(94, 234, 212, 0.2)');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.rotate(time * 0.85);
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.82, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 8; i++) {
    ctx.save();
    ctx.rotate((i / 8) * Math.PI * 2);
    const ty = -radius * 0.91;
    ctx.fillStyle = '#fef08a';
    for (let bar = 0; bar < 3; bar++) {
      const broken = ((i >> bar) & 1) === 1;
      const by = ty + bar * 5;
      if (broken) {
        ctx.fillRect(-10, by, 8, 2.5);
        ctx.fillRect(2, by, 8, 2.5);
      } else {
        ctx.fillRect(-10, by, 20, 2.5);
      }
    }
    ctx.restore();
  }
  ctx.restore();

  ctx.save();
  ctx.rotate(-time * 1.3);
  const r = radius * 0.44;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, -r / 2, r / 2, -Math.PI / 2, Math.PI / 2, false);
  ctx.arc(0, r / 2, r / 2, -Math.PI / 2, Math.PI / 2, true);
  ctx.stroke();

  ctx.fillStyle = '#facc15';
  ctx.beginPath();
  ctx.arc(0, -r / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5eead4';
  ctx.beginPath();
  ctx.arc(0, r / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.restore();
}

/** Draws glowing golden sealing chains around a stunned/rooted enemy */
export function drawSealingChains(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 12));
  ctx.globalCompositeOperation = 'lighter';
  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(0, 4, radius + 6, radius * 0.65, 0, 0, Math.PI * 2);
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + time * 1.6;
    const cx = Math.cos(a) * (radius + 6);
    const cy = Math.sin(a) * (radius * 0.65) + 4;
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(cx - 2, cy - 2, 4, 4);
  }
  ctx.restore();
}

/**
 * Lôi Tu Ultimate: "Lôi Trì Lãnh Địa" — blazing violet-gold thunder pool formation on the ground!
 */
export function drawThunderDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  intensity: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(1, 0.74);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = intensity * 0.88;

  const grad = ctx.createRadialGradient(0, 0, 14, 0, 0, radius);
  grad.addColorStop(0, 'rgba(192, 132, 252, 0.42)');
  grad.addColorStop(0.55, 'rgba(124, 58, 237, 0.25)');
  grad.addColorStop(1, 'rgba(88, 28, 135, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Outer electric thunder ring & rotating 8-point lightning star
  ctx.save();
  ctx.rotate(time * 1.15);
  ctx.strokeStyle = '#c084fc';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#facc15';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? radius * 0.92 : radius * 0.56;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Crackling radial lightning veins across the ground pool
  ctx.strokeStyle = '#e9d5ff';
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.floor(time * 8) * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(
      Math.cos(a + 0.14) * radius * 0.48,
      Math.sin(a + 0.14) * radius * 0.48
    );
    ctx.lineTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9);
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Đao Tu Ultimate: "Huyết Ma Lãnh Địa" — crimson hellfire blood-blade formation on the ground!
 */
export function drawBloodBladeDomain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  time: number,
  intensity: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(1, 0.74);
  ctx.globalCompositeOperation = 'lighter';
  ctx.globalAlpha = intensity * 0.88;

  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
  grad.addColorStop(0, 'rgba(251, 146, 60, 0.42)');
  grad.addColorStop(0.55, 'rgba(220, 38, 38, 0.28)');
  grad.addColorStop(1, 'rgba(127, 29, 29, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Spinning crimson blade-tooth outer circle
  ctx.save();
  ctx.rotate(-time * 1.1);
  ctx.strokeStyle = '#ef4444';
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fb923c';
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.76, a, a + 0.55);
    ctx.stroke();
  }
  ctx.restore();

  // Inner fiery pentagram rune
  ctx.save();
  ctx.rotate(time * 0.7);
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const a = ((i * 2) % 5) * ((Math.PI * 2) / 5);
    const px = Math.cos(a) * radius * 0.52;
    const py = Math.sin(a) * radius * 0.52;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

/**
 * Đao Tu Skill 3 (Bá Thể Xung Phong) protective Qi Shield dome around cultivator!
 */
export function drawQiShield(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
  ratio: number
): void {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y - 14));
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 22 + Math.sin(time * 9) * 1.6;
  ctx.fillStyle = 'rgba(251, 146, 60, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, pulse, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#fb923c';
  ctx.globalAlpha = 0.55 + ratio * 0.35;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, pulse, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, pulse - 3, time * 2, time * 2 + Math.PI * 1.15);
  ctx.stroke();
  ctx.restore();
}
