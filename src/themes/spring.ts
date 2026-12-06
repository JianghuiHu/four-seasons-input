import type { ThemePlugin, ThemeContext } from './types';

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  rot: number,
  scaleY: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.22, Math.abs(scaleY)));
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(0, -len * 0.55);
  ctx.bezierCurveTo(len * 0.55, -len * 0.35, len * 0.48, len * 0.45, 0, len * 0.55);
  ctx.bezierCurveTo(-len * 0.48, len * 0.45, -len * 0.55, -len * 0.35, 0, -len * 0.55);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawSpringLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  rot: number,
  scaleY: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.25, Math.abs(scaleY)));
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.moveTo(-len * 0.65, 0);
  ctx.quadraticCurveTo(0, -len * 0.42, len * 0.65, 0);
  ctx.quadraticCurveTo(0, len * 0.42, -len * 0.65, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawTinySpringFlower(
  ctx: CanvasRenderingContext2D,
  x0: number,
  baseY: number,
  tipX: number,
  tipY: number,
  ctrlX: number,
  ctrlY: number,
  petalR: number,
  petalColor: string,
  alpha: number
) {
  ctx.save();
  ctx.globalAlpha = alpha;

  ctx.beginPath();
  ctx.moveTo(x0, baseY);
  ctx.quadraticCurveTo(ctrlX, ctrlY, tipX, tipY);
  ctx.strokeStyle = 'rgba(190, 242, 100, 0.78)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  ctx.translate(tipX, tipY);
  for (let i = 0; i < 5; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / 5 - Math.PI / 2);
    ctx.beginPath();
    ctx.ellipse(0, -petalR * 0.95, petalR * 0.58, petalR * 0.88, 0, 0, Math.PI * 2);
    ctx.fillStyle = petalColor;
    ctx.fill();
    ctx.restore();
  }

  ctx.beginPath();
  ctx.arc(0, 0, petalR * 0.45, 0, Math.PI * 2);
  ctx.fillStyle = '#fde047';
  ctx.fill();

  ctx.restore();
}

function drawBotanicalVine(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  baseAngle: number,
  segs: number,
  segLen: number,
  colorRgba: string
) {
  let cx = sx;
  let cy = sy;
  let ang = baseAngle;
  ctx.save();
  ctx.strokeStyle = colorRgba;
  ctx.lineCap = 'round';

  for (let i = 0; i < segs; i++) {
    ang += (Math.random() - 0.5) * 0.45;
    const nx = cx + Math.cos(ang) * segLen;
    const ny = cy + Math.sin(ang) * segLen;
    const mx = (cx + nx) / 2 + (Math.random() - 0.5) * 4;
    const my = (cy + ny) / 2 + (Math.random() - 0.5) * 4;

    ctx.lineWidth = Math.max(0.35, (1 - i / segs) * 0.9);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.quadraticCurveTo(mx, my, nx, ny);
    ctx.stroke();

    if (i > 0 && i < segs - 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const la = ang + side * 0.72;
      const ll = segLen * 0.72;
      ctx.save();
      ctx.translate(nx, ny);
      ctx.rotate(la);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(ll * 0.5, -ll * 0.34, ll, 0);
      ctx.quadraticCurveTo(ll * 0.5, ll * 0.34, 0, 0);
      ctx.strokeStyle = colorRgba;
      ctx.lineWidth = 0.4;
      ctx.stroke();
      ctx.restore();
    }
    cx = nx;
    cy = ny;
  }
  ctx.restore();
}

function createSpringParticle(ctx: ThemeContext, randomY = false) {
  const w = ctx.width;
  const h = ctx.height;
  const topY = ctx.getSpawnTopY();
  const spanY = Math.max(120, h - topY);
  const startY = randomY
    ? topY + Math.random() * spanY
    : topY + Math.random() * Math.min(28, ctx.fallHeight * 0.14);

  const isLeaf = Math.random() < 0.25;
  const baseVy = 0.34 + Math.random() * 0.68;
  const delay = randomY ? 0 : Math.random() * 2.4;

  if (isLeaf) {
    const leafColors = ['#bef264', '#d9f99d', '#a3e635'];
    return {
      kind: 'spring-leaf',
      x: Math.random() * w,
      y: startY,
      len: 4.5 + Math.random() * 2.8,
      color: leafColors[Math.floor(Math.random() * leafColors.length)],
      alpha: 0.52 + Math.random() * 0.36,
      vy: baseVy,
      baseVy,
      delay,
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 0.035,
      tumblePhase: Math.random() * Math.PI * 2,
      tumbleSpeed: 0.025 + Math.random() * 0.035,
      swayPhase: Math.random() * Math.PI * 2,
      swaySpeed: 0.012 + Math.random() * 0.02,
      swayAmp: 0.35 + Math.random() * 0.85,
    };
  }

  const petalColors = ['#ffb3cc', '#ffd6e5', '#ffc4d9'];
  return {
    kind: 'petal',
    x: Math.random() * w,
    y: startY,
    len: 4.5 + Math.random() * 3.3,
    color: petalColors[Math.floor(Math.random() * petalColors.length)],
    alpha: 0.5 + Math.random() * 0.38,
    vy: baseVy,
    baseVy,
    delay,
    rot: Math.random() * Math.PI * 2,
    rotSpeed: (Math.random() - 0.5) * 0.035,
    tumblePhase: Math.random() * Math.PI * 2,
    tumbleSpeed: 0.025 + Math.random() * 0.035,
    swayPhase: Math.random() * Math.PI * 2,
    swaySpeed: 0.012 + Math.random() * 0.02,
    swayAmp: 0.35 + Math.random() * 0.85,
  };
}

export const springTheme: ThemePlugin = {
  id: 'spring',
  name: '春 · 盎然',
  ambient:
    'radial-gradient(ellipse 56% 30% at 50% 76%, rgba(163, 230, 53, 0.032) 0%, rgba(190, 242, 100, 0.01) 48%, transparent 100%)',
  rim: 'linear-gradient(180deg, rgba(190, 242, 100, 0.065) 0%, transparent 100%)',

  createState() {
    const springBlades: any[] = [];
    const springFlowers: any[] = [];
    const clusters = [
      { t: 0.065, bladeCount: 5, hasFlower: true, flowerColor: '#fff5f7', scale: 1.0 },
      { t: 0.78, bladeCount: 3, hasFlower: false, flowerColor: '#ffffff', scale: 0.85 },
      { t: 0.935, bladeCount: 5, hasFlower: true, flowerColor: '#ffdce8', scale: 0.95 },
    ];
    const greens = ['#bef264', '#a3e635', '#d9f99d', '#9ae04c'];

    for (const c of clusters) {
      for (let i = 0; i < c.bladeCount; i++) {
        const offset = (i - (c.bladeCount - 1) / 2) * 0.0085 + (Math.random() - 0.5) * 0.004;
        const t = Math.max(0.03, Math.min(0.97, c.t + offset));
        const h = (7.5 + Math.random() * 8.5) * c.scale;
        const lean = (Math.random() - 0.5) * 9 + (offset > 0 ? 2.5 : -2.5);
        springBlades.push({
          t,
          h,
          lean,
          baseWidth: 1.5 + Math.random() * 0.5,
          color: greens[Math.floor(Math.random() * greens.length)],
          alpha: 0.72 + Math.random() * 0.22,
          phase: Math.random() * Math.PI * 2,
          swaySpeed: 1.3 + Math.random() * 0.9,
        });
      }
      if (c.hasFlower) {
        const offset = (c.t < 0.5 ? 0.011 : -0.011) + (Math.random() - 0.5) * 0.003;
        springFlowers.push({
          t: Math.max(0.035, Math.min(0.965, c.t + offset)),
          stemH: (11 + Math.random() * 4.5) * c.scale,
          lean: (c.t < 0.5 ? 2.5 : -2.5) + (Math.random() - 0.5) * 3,
          petalR: (2.3 + Math.random() * 0.55) * c.scale,
          petalColor: c.flowerColor,
          alpha: 0.9,
          phase: Math.random() * Math.PI * 2,
          swaySpeed: 1.15 + Math.random() * 0.6,
        });
      }
    }

    return {
      particles: [] as any[],
      restingPetals: [] as any[],
      springBlades,
      springFlowers,
      springBreezeTimer: 0,
      nextSpringBreeze: 3.2,
    };
  },

  init(ctx: ThemeContext, state: any) {
    state.particles = [];
    state.restingPetals = [];
    const n = Math.max(10, Math.round(42 * ctx.densityScale));
    for (let i = 0; i < n; i++) state.particles.push(createSpringParticle(ctx, true));
  },

  onSyncParticleCount(ctx: ThemeContext, state: any) {
    const n = Math.max(10, Math.round(42 * ctx.densityScale));
    while (state.particles.length < n) state.particles.push(createSpringParticle(ctx, true));
    if (state.particles.length > n + 14) state.particles.length = n;
  },

  onFallHeightChange(ctx: ThemeContext, state: any) {
    const topY = ctx.getSpawnTopY();
    for (const p of state.particles) {
      if (p.y < topY) {
        p.y = topY + Math.random() * Math.min(80, ctx.fallHeight * 0.4);
      }
    }
  },

  onTriggerBreeze(ctx: ThemeContext, state: any, clientX: number | null, strength: number) {
    const relX = clientX !== null ? clientX - ctx.rect.left : Math.random() * ctx.rect.width;
    let lifted = 0;
    const maxLift = clientX !== null ? 4 : 2;
    for (let i = state.restingPetals.length - 1; i >= 0 && lifted < maxLift; i--) {
      const p = state.restingPetals[i];
      if (clientX === null || Math.abs(p.x - (ctx.topPadX + relX)) < 85) {
        if (Math.random() < 0.45 * strength) {
          state.restingPetals.splice(i, 1);
          const targetCount = Math.max(10, Math.round(42 * ctx.densityScale));
          if (state.particles.length < targetCount + 8) {
            const np: any = createSpringParticle(ctx, false);
            np.x = ctx.rect.left + (p.x - ctx.topPadX);
            np.y = ctx.rect.top - 4;
            np.delay = 0;
            np.color = p.color;
            np.vy = -(1.0 + Math.random() * 1.1);
            np.transient = true;
            state.particles.push(np);
          }
          lifted++;
        }
      }
    }
  },

  onResetTopEdge(_ctx: ThemeContext, state: any) {
    state.restingPetals = [];
    return '已重置顶边效果';
  },

  update(ctx: ThemeContext, state: any) {
    const w = ctx.width;
    const h = ctx.height;
    const shellRect = ctx.rect;

    state.springBreezeTimer += 0.016;
    if (state.springBreezeTimer > state.nextSpringBreeze) {
      state.springBreezeTimer = 0;
      state.nextSpringBreeze = 2.4 + Math.random() * 3.8;
      if (state.restingPetals.length > 0) {
        this.onTriggerBreeze?.(ctx, state, null, 0.55);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      if (p.delay > 0) {
        p.delay -= 0.016;
        continue;
      }
      p.tumblePhase += p.tumbleSpeed;
      p.swayPhase += p.swaySpeed;
      p.rot += p.rotSpeed;
      if (p.vy < p.baseVy) {
        p.vy = Math.min(p.baseVy, p.vy + 0.025);
      }
      p.x += Math.sin(p.swayPhase) * p.swayAmp + ctx.wind * 0.95;
      p.y += p.vy * ctx.speedMult;

      if (p.x > w + 16) p.x = -16;
      if (p.x < -16) p.x = w + 16;

      if (
        p.kind === 'petal' &&
        p.vy > 0 &&
        state.restingPetals.length < 22 &&
        p.x >= shellRect.left + 16 &&
        p.x <= shellRect.left + shellRect.width - 16 &&
        p.y >= shellRect.top - 5 &&
        p.y <= shellRect.top + 5 &&
        Math.random() < 0.35
      ) {
        state.restingPetals.push({
          x: ctx.topPadX + (p.x - shellRect.left),
          y: ctx.topBaseY - 1.5 - Math.random() * 5,
          len: p.len * 0.85,
          rot: (Math.random() - 0.5) * 1.4,
          color: p.color,
          alpha: p.alpha,
        });
        state.particles[i] = createSpringParticle(ctx, false);
        continue;
      }

      if (p.y > h + 16) {
        const targetCount = Math.max(10, Math.round(42 * ctx.densityScale));
        if (p.transient || state.particles.length > targetCount) {
          state.particles.splice(i, 1);
        } else {
          state.particles[i] = createSpringParticle(ctx, false);
        }
      }
    }
  },

  renderBg(c: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    for (const p of state.particles) {
      if (p.delay > 0) continue;
      const drawAlpha = ctx.getFadeAlpha(p.y, p.alpha);
      if (drawAlpha <= 0.005) continue;
      if (p.kind === 'petal') {
        drawSakuraPetal(c, p.x, p.y, p.len, p.rot, Math.cos(p.tumblePhase), p.color, drawAlpha);
      } else {
        drawSpringLeaf(c, p.x, p.y, p.len, p.rot, Math.cos(p.tumblePhase), p.color, drawAlpha);
      }
    }
  },

  renderTopEdge(c: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    const startX = ctx.topPadX + 12;
    const usableW = ctx.rect.width - 24;
    const baseY = ctx.topBaseY + 0.6;
    const wind = ctx.wind;

    for (const b of state.springBlades) {
      const x0 = startX + b.t * usableW;
      const sway =
        Math.sin(ctx.time * b.swaySpeed + b.phase) * (1.6 + Math.abs(wind) * 1.2) +
        wind * 2.0 +
        ctx.typingImpulse * Math.sin(b.phase * 3) * 3.2;

      const tipX = x0 + b.lean + sway;
      const tipY = baseY - b.h;
      const ctrlX = x0 + (b.lean + sway) * 0.42;
      const ctrlY = baseY - b.h * 0.56;
      const hw = b.baseWidth * 0.5;

      c.save();
      c.globalAlpha = b.alpha;
      c.beginPath();
      c.moveTo(x0 - hw, baseY);
      c.quadraticCurveTo(ctrlX - hw * 0.42, ctrlY, tipX, tipY);
      c.quadraticCurveTo(ctrlX + hw * 0.42, ctrlY, x0 + hw, baseY);
      c.closePath();

      const grad = c.createLinearGradient(x0, baseY, tipX, tipY);
      grad.addColorStop(0, 'rgba(132, 204, 22, 0.34)');
      grad.addColorStop(0.55, b.color);
      grad.addColorStop(1, '#ecfccb');
      c.fillStyle = grad;
      c.fill();
      c.restore();
    }

    for (const f of state.springFlowers) {
      const x0 = startX + f.t * usableW;
      const sway =
        Math.sin(ctx.time * f.swaySpeed + f.phase) * (1.3 + Math.abs(wind) * 1.1) +
        wind * 1.8 +
        ctx.typingImpulse * Math.sin(f.phase * 2.5) * 2.8;

      const tipX = x0 + f.lean + sway;
      const tipY = baseY - f.stemH;
      const ctrlX = x0 + (f.lean + sway) * 0.45;
      const ctrlY = baseY - f.stemH * 0.52;

      drawTinySpringFlower(c, x0, baseY, tipX, tipY, ctrlX, ctrlY, f.petalR, f.petalColor, f.alpha);
    }

    for (const p of state.restingPetals) {
      drawSakuraPetal(c, p.x, p.y, p.len, p.rot, 0.56, p.color, p.alpha);
    }
  },

  renderInnerTexture(innerCtx: CanvasRenderingContext2D, w: number, h: number) {
    innerCtx.clearRect(0, 0, w, h);

    const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.25, 2, w * 0.92, h * 0.35, w * 0.24);
    gR.addColorStop(0, 'rgba(190, 242, 100, 0.16)');
    gR.addColorStop(1, 'rgba(190, 242, 100, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.03, h * 0.88, 2, w * 0.05, h * 0.85, w * 0.18);
    gL.addColorStop(0, 'rgba(217, 249, 157, 0.15)');
    gL.addColorStop(1, 'rgba(217, 249, 157, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    drawBotanicalVine(innerCtx, w - 4, 8, Math.PI * 0.82, 7, 13, 'rgba(217, 249, 157, 0.28)');
    drawBotanicalVine(innerCtx, w - 28, 2, Math.PI * 0.68, 5, 11, 'rgba(190, 242, 100, 0.22)');
    drawBotanicalVine(innerCtx, 6, h - 4, -Math.PI * 0.18, 6, 12, 'rgba(217, 249, 157, 0.26)');
    drawBotanicalVine(innerCtx, 2, h - 22, -Math.PI * 0.08, 4, 10, 'rgba(190, 242, 100, 0.2)');

    for (let i = 0; i < 42; i++) {
      const x =
        Math.random() < 0.6
          ? w - Math.pow(Math.random(), 2.1) * (w * 0.22)
          : Math.pow(Math.random(), 2.0) * (w * 0.17);
      const y = Math.random() * h;
      const r = 0.8 + Math.random() * 1.45;

      innerCtx.beginPath();
      innerCtx.arc(x, y, r, 0, Math.PI * 2);
      innerCtx.fillStyle = 'rgba(236, 252, 203, 0.16)';
      innerCtx.fill();

      innerCtx.beginPath();
      innerCtx.arc(x - r * 0.32, y - r * 0.32, Math.max(0.35, r * 0.38), 0, Math.PI * 2);
      innerCtx.fillStyle = 'rgba(255, 255, 255, 0.68)';
      innerCtx.fill();
    }
  },
};
