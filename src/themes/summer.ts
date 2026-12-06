import type { ThemePlugin, ThemeContext } from './types';

function createRainParticle(ctx: ThemeContext, randomY = false) {
  const w = ctx.width;
  const h = ctx.height;
  const topY = ctx.getSpawnTopY();
  const spanY = Math.max(120, h - topY);
  const startY = randomY
    ? topY + Math.random() * spanY
    : topY + Math.random() * Math.min(28, ctx.fallHeight * 0.14);

  const depth = Math.random();
  return {
    kind: 'rain',
    x: Math.random() * (w + 200) - 100,
    y: startY,
    len: 10 + depth * 10,
    width: 0.6 + depth * 0.5,
    vy: 10 + depth * 7,
    alpha: 0.14 + depth * 0.26,
  };
}

function spawnSideWaterDrop(state: any, side: 'left' | 'right' | null = null) {
  if (state.cornerDroplets.length >= 14) return;
  const onLeft = side === 'left' ? true : side === 'right' ? false : Math.random() < 0.5;
  state.cornerDroplets.push({
    side: onLeft ? -1 : 1,
    progress: 0,
    speed: 0.022 + Math.random() * 0.018,
    r: 1.05 + Math.random() * 0.65,
    alpha: 0.62 + Math.random() * 0.25,
  });
}

function addSummerRipple(state: any, localX: number, amp = 1.6) {
  if (state.summerRipples.length > 18) state.summerRipples.shift();
  state.summerRipples.push({
    x: localX,
    radius: 2,
    amp,
    life: 1.0,
  });
}

function spawnMicroLightning(ctx: ThemeContext, state: any) {
  const w = ctx.width;
  const startX = w * (0.16 + Math.random() * 0.68);
  const topZone = ctx.getSpawnTopY();
  const startY = topZone + Math.random() * Math.max(25, ctx.fallHeight * 0.25);
  const maxSteps = 7 + Math.floor(Math.random() * 5);
  const segments: Array<{ x1: number; y1: number; x2: number; y2: number; width: number }> = [];

  let cx = startX;
  let cy = startY;
  for (let i = 0; i < maxSteps; i++) {
    const nx = cx + (Math.random() - 0.5) * 26;
    const ny = cy + 12 + Math.random() * 18;
    segments.push({ x1: cx, y1: cy, x2: nx, y2: ny, width: 1.05 - i * 0.06 });

    if (i >= 1 && i < maxSteps - 1 && Math.random() < 0.45) {
      let bx = nx;
      let by = ny;
      const dir = Math.random() < 0.5 ? -1 : 1;
      const subSteps = 2 + Math.floor(Math.random() * 2);
      for (let j = 0; j < subSteps; j++) {
        const bnx = bx + dir * (7 + Math.random() * 12);
        const bny = by + 8 + Math.random() * 12;
        segments.push({ x1: bx, y1: by, x2: bnx, y2: bny, width: 0.55 - j * 0.12 });
        bx = bnx;
        by = bny;
      }
    }
    cx = nx;
    cy = ny;
  }

  state.lightningBolts.push({
    segments,
    life: 1.0,
    decay: 0.06 + Math.random() * 0.035,
  });
  state.lightningGlint = Math.min(1, state.lightningGlint + 0.85);
}

export const summerTheme: ThemePlugin = {
  id: 'summer',
  name: '夏 · 阵雨',
  ambient:
    'radial-gradient(ellipse 58% 34% at 50% 76%, rgba(99, 142, 216, 0.075) 0%, rgba(71, 85, 105, 0.02) 50%, transparent 100%)',
  rim: 'linear-gradient(180deg, rgba(186, 220, 255, 0.08) 0%, transparent 100%)',

  createState() {
    return {
      particles: [] as any[],
      lightningBolts: [] as any[],
      cornerDroplets: [] as any[],
      summerRipples: [] as any[],
      rainSplashes: [] as any[],
      nextLightningTime: 2.6,
      sideOverflowTimer: 0,
      lightningGlint: 0,
    };
  },

  init(ctx: ThemeContext, state: any) {
    state.particles = [];
    state.lightningBolts = [];
    state.cornerDroplets = [];
    state.summerRipples = [];
    state.rainSplashes = [];
    state.lightningGlint = 0;
    const n = Math.max(10, Math.round(115 * ctx.densityScale));
    for (let i = 0; i < n; i++) state.particles.push(createRainParticle(ctx, true));
  },

  onSyncParticleCount(ctx: ThemeContext, state: any) {
    const n = Math.max(10, Math.round(115 * ctx.densityScale));
    while (state.particles.length < n) state.particles.push(createRainParticle(ctx, true));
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
    const burstCenters = clientX !== null ? 1 : 2;
    for (let b = 0; b < burstCenters; b++) {
      const bx =
        clientX !== null
          ? Math.max(22, Math.min(ctx.rect.width - 22, relX))
          : 28 + Math.random() * (ctx.rect.width - 56);
      const localX = ctx.topPadX + bx;
      addSummerRipple(state, localX, 2.2 * strength);

      const splashCount = Math.floor((4 + Math.random() * 4) * strength);
      for (let s = 0; s < splashCount; s++) {
        state.rainSplashes.push({
          x: localX + (Math.random() - 0.5) * 14,
          y: ctx.topBaseY - 1.5,
          vx: (Math.random() - 0.5) * 3.1,
          vy: -(1.6 + Math.random() * 2.6 * strength),
          r: 0.75 + Math.random() * 0.7,
          alpha: 0.72 + Math.random() * 0.22,
        });
      }
    }
    if (Math.random() < 0.75) spawnSideWaterDrop(state);
  },

  onResetTopEdge(_ctx: ThemeContext, state: any) {
    state.rainSplashes = [];
    state.cornerDroplets = [];
    state.summerRipples = [];
    return '已重置顶边效果';
  },

  update(ctx: ThemeContext, state: any) {
    const w = ctx.width;
    const h = ctx.height;
    const shellRect = ctx.rect;
    const wx = ctx.wind * 1.8 + 1.1;

    state.nextLightningTime -= 0.016 * (1 + ctx.thinkingBoost * 0.6);
    if (state.nextLightningTime <= 0) {
      spawnMicroLightning(ctx, state);
      state.nextLightningTime = 3.2 + Math.random() * 4.2;
    }
    state.lightningGlint *= 0.88;

    for (let i = state.lightningBolts.length - 1; i >= 0; i--) {
      state.lightningBolts[i].life -= state.lightningBolts[i].decay;
      if (state.lightningBolts[i].life <= 0) state.lightningBolts.splice(i, 1);
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.x += wx * ctx.speedMult;
      p.y += p.vy * ctx.speedMult;

      if (
        p.x >= shellRect.left + 10 &&
        p.x <= shellRect.left + shellRect.width - 10 &&
        p.y >= shellRect.top - 2 &&
        p.y <= shellRect.top + 12
      ) {
        const lx = ctx.topPadX + (p.x - shellRect.left);
        if (Math.random() < 0.35) addSummerRipple(state, lx, 1.15);
        const n = 2 + Math.floor(Math.random() * 2);
        for (let s = 0; s < n; s++) {
          state.rainSplashes.push({
            x: lx,
            y: ctx.topBaseY - 1,
            vx: (Math.random() - 0.5) * 1.8,
            vy: -(1.0 + Math.random() * 1.6),
            r: 0.85,
            alpha: 0.65,
          });
        }
        if (Math.random() < 0.06) spawnSideWaterDrop(state);
        state.particles[i] = createRainParticle(ctx, false);
        continue;
      }

      if (p.y > h + 20 || p.x > w + 100 || p.x < -120) {
        state.particles[i] = createRainParticle(ctx, false);
      }
    }
  },

  renderBg(bgCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    // 1) 微闪电
    for (const bolt of state.lightningBolts) {
      const flicker = bolt.life > 0.65 || (bolt.life > 0.25 && bolt.life < 0.4) ? 1 : 0.45;
      const alpha = bolt.life * flicker;
      bgCtx.save();
      bgCtx.lineCap = 'round';
      bgCtx.shadowColor = `rgba(186, 224, 255, ${alpha * 0.7})`;
      bgCtx.shadowBlur = 8;
      for (const seg of bolt.segments) {
        bgCtx.beginPath();
        bgCtx.moveTo(seg.x1, seg.y1);
        bgCtx.lineTo(seg.x2, seg.y2);
        bgCtx.strokeStyle = `rgba(226, 242, 255, ${alpha * 0.78})`;
        bgCtx.lineWidth = Math.max(0.35, seg.width);
        bgCtx.stroke();
      }
      bgCtx.restore();
    }

    // 2) 雨丝
    const wx = ctx.wind * 1.8 + 1.1;
    for (const p of state.particles) {
      const drawAlpha = ctx.getFadeAlpha(p.y, p.alpha);
      if (drawAlpha <= 0.005) continue;
      bgCtx.beginPath();
      bgCtx.moveTo(p.x, p.y);
      bgCtx.lineTo(p.x - wx * 0.65, p.y - p.len);
      bgCtx.strokeStyle = `rgba(195, 228, 255, ${drawAlpha})`;
      bgCtx.lineWidth = p.width;
      bgCtx.stroke();
    }
  },

  renderTopEdge(topCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    const leftX = ctx.topPadX + 18;
    const rightX = ctx.topPadX + ctx.rect.width - 18;
    const usableW = rightX - leftX;
    const baseY = ctx.topBaseY + 0.4;
    const glint = state.lightningGlint;

    state.sideOverflowTimer += 0.016 * (1 + ctx.thinkingBoost * 0.8);
    if (state.sideOverflowTimer > 0.42) {
      state.sideOverflowTimer = 0;
      spawnSideWaterDrop(state);
    }

    for (let i = state.summerRipples.length - 1; i >= 0; i--) {
      const rp = state.summerRipples[i];
      rp.radius += 1.45;
      rp.life -= 0.038;
      if (rp.life <= 0) state.summerRipples.splice(i, 1);
    }

    // 1) 顶边流动薄水面
    const steps = 64;
    topCtx.beginPath();
    topCtx.moveTo(leftX - 8, baseY + 3.2);
    topCtx.quadraticCurveTo(leftX - 3, baseY, leftX, baseY);

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = leftX + t * usableW;
      const edgeMask = Math.pow(Math.sin(t * Math.PI), 0.32);
      const dirFromCenter = t < 0.5 ? -1 : 1;
      const flowWave =
        Math.sin(t * 24 - ctx.time * 4.2 * dirFromCenter) * 0.35 +
        Math.cos(t * 42 + ctx.time * 3.1) * 0.2;

      let rippleOffset = 0;
      for (const rp of state.summerRipples) {
        const dist = Math.abs(x - rp.x);
        if (Math.abs(dist - rp.radius) < 12) {
          rippleOffset += Math.cos(((dist - rp.radius) / 12) * Math.PI) * rp.amp * rp.life;
        }
      }

      const thickness = Math.max(0.5, (2.3 + flowWave + rippleOffset) * edgeMask);
      topCtx.lineTo(x, baseY - thickness);
    }

    topCtx.quadraticCurveTo(rightX + 3, baseY, rightX + 8, baseY + 3.2);
    topCtx.lineTo(rightX + 6, baseY + 1.2);
    topCtx.lineTo(leftX - 6, baseY + 1.2);
    topCtx.closePath();

    const waterGrad = topCtx.createLinearGradient(0, baseY - 4, 0, baseY + 3);
    waterGrad.addColorStop(0, `rgba(224, 242, 254, ${0.42 + glint * 0.38})`);
    waterGrad.addColorStop(0.55, `rgba(147, 197, 253, ${0.26 + glint * 0.22})`);
    waterGrad.addColorStop(1, 'rgba(96, 165, 250, 0.08)');
    topCtx.fillStyle = waterGrad;
    topCtx.fill();

    // 水面顶部高光线
    topCtx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = leftX + t * usableW;
      const edgeMask = Math.pow(Math.sin(t * Math.PI), 0.32);
      const dirFromCenter = t < 0.5 ? -1 : 1;
      const flowWave = Math.sin(t * 24 - ctx.time * 4.2 * dirFromCenter) * 0.35;
      const y = baseY - (2.3 + flowWave) * edgeMask;
      if (i === 0) topCtx.moveTo(x, y);
      else topCtx.lineTo(x, y);
    }
    topCtx.strokeStyle = `rgba(240, 249, 255, ${0.38 + glint * 0.45})`;
    topCtx.lineWidth = 0.85;
    topCtx.stroke();

    // 2) 左右圆角流淌细水痕与滑落水珠
    const cornerR = 20;
    for (let i = state.cornerDroplets.length - 1; i >= 0; i--) {
      const d = state.cornerDroplets[i];
      d.progress += d.speed;
      d.speed += 0.0012;

      let x: number;
      let y: number;
      if (d.progress < 0.45) {
        const arcT = d.progress / 0.45;
        const angle = (Math.PI / 2) * arcT;
        const cx = d.side < 0 ? leftX + 2 : rightX - 2;
        const cy = baseY + cornerR;
        x = cx + d.side * Math.sin(angle) * (cornerR - 1.5);
        y = cy - Math.cos(angle) * (cornerR - 1.5);
      } else {
        const dropY = (d.progress - 0.45) * 42;
        x = d.side < 0 ? ctx.topPadX + 1.5 : ctx.topPadX + ctx.rect.width - 1.5;
        y = baseY + cornerR + dropY;
      }

      d.alpha -= 0.011;
      if (d.alpha <= 0 || y > 74) {
        state.cornerDroplets.splice(i, 1);
        continue;
      }

      topCtx.beginPath();
      topCtx.moveTo(x, y - d.r * 3.2);
      topCtx.lineTo(x, y);
      topCtx.strokeStyle = `rgba(195, 228, 255, ${d.alpha * 0.45})`;
      topCtx.lineWidth = d.r * 0.85;
      topCtx.stroke();

      topCtx.beginPath();
      topCtx.arc(x, y, d.r, 0, Math.PI * 2);
      topCtx.fillStyle = `rgba(218, 240, 255, ${d.alpha})`;
      topCtx.fill();
    }

    // 3) 雨滴与打字炸开的微水花
    for (let i = state.rainSplashes.length - 1; i >= 0; i--) {
      const s = state.rainSplashes[i];
      s.x += s.vx;
      s.y += s.vy;
      s.vy += 0.14;
      s.alpha -= 0.042;
      if (s.alpha <= 0) {
        state.rainSplashes.splice(i, 1);
        continue;
      }
      topCtx.beginPath();
      topCtx.arc(s.x, s.y, s.r || 0.9, 0, Math.PI * 2);
      topCtx.fillStyle = `rgba(218, 242, 255, ${s.alpha})`;
      topCtx.fill();
    }
  },

  renderInnerTexture(innerCtx: CanvasRenderingContext2D, w: number, h: number) {
    innerCtx.clearRect(0, 0, w, h);

    const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.45, 2, w * 0.92, h * 0.48, w * 0.25);
    gR.addColorStop(0, 'rgba(186, 224, 255, 0.22)');
    gR.addColorStop(1, 'rgba(186, 224, 255, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 460; i++) {
      const x =
        Math.random() < 0.66
          ? w - Math.pow(Math.random(), 2.2) * (w * 0.24)
          : Math.pow(Math.random(), 2.1) * (w * 0.16);
      const y = Math.random() * h;
      innerCtx.fillStyle = `rgba(215, 238, 255, ${0.04 + Math.random() * 0.16})`;
      innerCtx.fillRect(x, y, 0.9, 0.9);
    }

    const trails = [w - 16, w - 38, w - 62, 15, 32];
    for (const tx of trails) {
      const y0 = 4 + Math.random() * 14;
      const y1 = y0 + 26 + Math.random() * (h * 0.48);
      const bend = (Math.random() - 0.5) * 6;
      const tg = innerCtx.createLinearGradient(tx, y0, tx, y1);
      tg.addColorStop(0, 'rgba(210, 238, 255, 0)');
      tg.addColorStop(0.75, 'rgba(210, 238, 255, 0.16)');
      tg.addColorStop(1, 'rgba(235, 248, 255, 0.34)');
      innerCtx.beginPath();
      innerCtx.moveTo(tx, y0);
      innerCtx.quadraticCurveTo(tx + bend, (y0 + y1) * 0.5, tx + bend * 0.4, y1);
      innerCtx.strokeStyle = tg;
      innerCtx.lineWidth = 0.9;
      innerCtx.stroke();

      innerCtx.beginPath();
      innerCtx.arc(tx + bend * 0.4, y1, 1.5, 0, Math.PI * 2);
      innerCtx.fillStyle = 'rgba(230, 245, 255, 0.44)';
      innerCtx.fill();
    }

    for (let i = 0; i < 44; i++) {
      const x =
        Math.random() < 0.65
          ? w - Math.pow(Math.random(), 1.9) * (w * 0.23)
          : Math.pow(Math.random(), 1.9) * (w * 0.16);
      const y = Math.random() * h;
      const r = 0.9 + Math.random() * 1.9;

      innerCtx.beginPath();
      innerCtx.arc(x, y, r, 0, Math.PI * 2);
      innerCtx.fillStyle = 'rgba(190, 228, 255, 0.15)';
      innerCtx.fill();
      innerCtx.strokeStyle = 'rgba(225, 244, 255, 0.22)';
      innerCtx.lineWidth = 0.45;
      innerCtx.stroke();

      innerCtx.beginPath();
      innerCtx.arc(x - r * 0.34, y - r * 0.34, r * 0.32, 0, Math.PI * 2);
      innerCtx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      innerCtx.fill();
    }
  },
};
