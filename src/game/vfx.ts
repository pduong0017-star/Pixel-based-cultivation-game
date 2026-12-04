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
  flip: boolean;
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

interface Afterimage {
  sprite: HTMLCanvasElement;
  x: number;
  y: number;
  flipX: boolean;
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
  vy: number;
  text: string;
  color: string;
  size: number;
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

const MAX_PARTICLES = 320;

export class TopDownVfx {
  private particles: Particle[] = [];
  private slashes: CrescentSlash[] = [];
  private rings: GroundRing[] = [];
  private afterimages: Afterimage[] = [];
  private lightnings: LightningStrike[] = [];
  private texts: FloatingNumber[] = [];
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

  public addDust(x: number, y: number): void {
    this.spawnParticle(
      x + (Math.random() - 0.5) * 10,
      y + (Math.random() - 0.5) * 4,
      (Math.random() - 0.5) * 20,
      -6 - Math.random() * 14,
      3,
      'rgba(226, 232, 240, 0.55)',
      0.28,
      false,
      2,
      8
    );
  }

  public addSlash(
    x: number,
    y: number,
    angle: number,
    radius: number,
    color: string,
    secondary: string,
    flip = false
  ): void {
    this.slashes.push({
      x,
      y,
      angle,
      radius,
      color,
      secondary,
      life: 0.19,
      maxLife: 0.19,
      flip,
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

  public addAfterimage(sprite: HTMLCanvasElement, x: number, y: number, flipX: boolean): void {
    this.afterimages.push({ sprite, x, y, flipX, life: 0.22, maxLife: 0.22 });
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

  public addText(x: number, y: number, text: string, color: string, size = 13): void {
    this.texts.push({
      x: x + (Math.random() - 0.5) * 14,
      y,
      vy: -36,
      text,
      color,
      size,
      life: 0.78,
      maxLife: 0.78,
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

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.life -= dt;
      t.y += t.vy * dt;
      t.vy *= 0.94;
      if (t.life <= 0) this.texts.splice(i, 1);
    }
  }

  /** Drawn directly onto the ground BEFORE Y-sorted characters */
  public renderGroundEffects(ctx: CanvasRenderingContext2D, time: number): void {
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

    // 3. Dash afterimages
    for (let i = 0; i < this.afterimages.length; i++) {
      const a = this.afterimages[i];
      ctx.save();
      ctx.globalAlpha = (a.life / a.maxLife) * 0.48;
      ctx.translate(Math.round(a.x), Math.round(a.y));
      if (a.flipX) ctx.scale(-1, 1);
      ctx.drawImage(a.sprite, -a.sprite.width / 2, -a.sprite.height + 4);
      ctx.restore();
    }
  }

  /** Drawn AFTER Y-sorted characters (glowing slashes, falling giant swords, lightning, damage pops) */
  public renderForegroundEffects(
    ctx: CanvasRenderingContext2D,
    giantSwordSprite: HTMLCanvasElement
  ): void {
    // 1. Crescent sword slashes (glowing lighter blend!)
    for (let i = 0; i < this.slashes.length; i++) {
      const s = this.slashes[i];
      const t = 1 - s.life / s.maxLife;
      const alpha = Math.max(0, 1 - t);
      ctx.save();
      ctx.translate(Math.round(s.x), Math.round(s.y - 12));
      ctx.rotate(s.angle);
      if (s.flip) ctx.scale(1, -1);
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      // Outer glowing crescent arc
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 10 * (1 - t * 0.55);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(0, 0, s.radius, -1.05, 1.05);
      ctx.stroke();

      // Inner bright core crescent
      ctx.strokeStyle = s.secondary;
      ctx.lineWidth = 4 * (1 - t * 0.4);
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * 0.92, -0.92, 0.92);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Falling Giant Swords (Vạn Kiếm Quy Tông!)
    for (let i = 0; i < this.fallingSwords.length; i++) {
      const fs = this.fallingSwords[i];
      const alpha = fs.impacted ? Math.max(0, fs.life / 0.55) : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      // Ground shadow target
      ctx.fillStyle = 'rgba(0,0,0,0.35)';
      ctx.beginPath();
      ctx.ellipse(fs.x, fs.y, 12, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sword body pointing straight down into the ground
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

    // 4. Particles (dust & luminous Qi sparks)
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

    // 5. Floating Damage & Status Numbers
    for (let i = 0; i < this.texts.length; i++) {
      const t = this.texts[i];
      const alpha = Math.min(1, (t.life / t.maxLife) * 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${t.size}px "Be Vietnam Pro", sans-serif`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(5, 8, 16, 0.95)';
      ctx.strokeText(t.text, Math.round(t.x), Math.round(t.y));
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, Math.round(t.x), Math.round(t.y));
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

  // Soft golden-jade ambient floor wash
  const grad = ctx.createRadialGradient(0, 0, 12, 0, 0, radius);
  grad.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
  grad.addColorStop(0.55, 'rgba(94, 234, 212, 0.2)');
  grad.addColorStop(1, 'rgba(14, 165, 233, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Outer rotating Bagua ring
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

  // Inner counter-rotating Taiji Yin-Yang symbol
  ctx.save();
  ctx.rotate(-time * 1.3);
  const r = radius * 0.44;
  ctx.strokeStyle = '#fef08a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  // S-curve divider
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
