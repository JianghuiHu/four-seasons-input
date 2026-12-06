import type { ThemePlugin, ThemeContext } from './types';

const SNOW_COLS = 180;

function drawFineBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number,
  colorRgba: string,
  lineScale = 0.28
) {
  if (depth <= 0 || len < 2.5) return;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(ex, ey);
  ctx.strokeStyle = colorRgba;
  ctx.lineWidth = Math.max(0.35, depth * lineScale);
  ctx.stroke();

  const nextLen = len * (0.58 + Math.random() * 0.18);
  drawFineBranch(ctx, ex, ey, angle + 0.45 + (Math.random() - 0.5) * 0.25, nextLen, depth - 1, colorRgba, lineScale);
  drawFineBranch(ctx, ex, ey, angle - 0.45 + (Math.random() - 0.5) * 0.25, nextLen, depth - 1, colorRgba, lineScale);
}

function createSnowParticle(ctx: ThemeContext, randomY = false) {
  const w = ctx.width;
  const h = ctx.height;
  const topY = ctx.getSpawnTopY();
  const spanY = Math.max(120, h - topY);
  const startY = randomY
    ? topY + Math.random() * spanY
    : topY + Math.random() * Math.min(28, ctx.fallHeight * 0.14);

  const r = 0.7 + Math.random() * 1.5;
  return {
    kind: 'snow',
    x: Math.random() * w,
    y: startY,
    r,
    alpha: 0.15 + Math.random() * 0.7,
    vy: r * 0.32 + 0.25 + Math.random() * 0.35,
    phase: Math.random() * Math.PI * 2,
    swaySpeed: 0.009 + Math.random() * 0.015,
    swayAmp: 0.15 + Math.random() * 0.35,
  };
}

function addSnowAt(ctx: ThemeContext, state: any, clientX: number, amount: number) {
  const rel = (clientX - ctx.rect.left) / ctx.rect.width;
  if (rel < 0.02 || rel > 0.98) return;
  const center = Math.floor(rel * (SNOW_COLS - 1));
  const snowHeight: Float32Array = state.snowHeight;
  const snowMaxProfile: Float32Array = state.snowMaxProfile;

  for (let offset = -3; offset <= 3; offset++) {
    const idx = center + offset;
    if (idx > 1 && idx < SNOW_COLS - 2) {
      const weight = Math.cos((offset / 4) * (Math.PI / 2));
      snowHeight[idx] = Math.min(snowMaxProfile[idx], snowHeight[idx] + amount * weight);
    }
  }

  const threshold = 0.65;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 2; i < SNOW_COLS - 2; i++) {
      const diffL = snowHeight[i] - snowHeight[i - 1];
      if (diffL > threshold) {
        const flow = (diffL - threshold) * 0.25;
        snowHeight[i] -= flow;
        snowHeight[i - 1] += flow;
      }
      const diffR = snowHeight[i] - snowHeight[i + 1];
      if (diffR > threshold) {
        const flow = (diffR - threshold) * 0.25;
        snowHeight[i] -= flow;
        snowHeight[i + 1] += flow;
      }
    }
  }
}

export const winterTheme: ThemePlugin = {
  id: 'winter',
  name: '冬 · 寒霜',
  ambient:
    'radial-gradient(ellipse 58% 32% at 50% 76%, rgba(148, 184, 224, 0.06) 0%, transparent 100%)',
  rim: 'linear-gradient(180deg, rgba(220, 236, 255, 0.09) 0%, transparent 100%)',

  createState() {
    const snowHeight = new Float32Array(SNOW_COLS);
    const snowMaxProfile = new Float32Array(SNOW_COLS);

    for (let i = 0; i < SNOW_COLS; i++) {
      const t = i / (SNOW_COLS - 1);
      const edgeFade = Math.pow(Math.sin(t * Math.PI), 0.42);
      const wave =
        5.6 +
        Math.sin(t * Math.PI * 2.1 - 0.5) * 2.1 +
        Math.cos(t * Math.PI * 5.3 + 0.8) * 1.05 +
        Math.sin(t * Math.PI * 11.2) * 0.42;
      snowMaxProfile[i] = Math.max(1.2, wave) * edgeFade;
      snowHeight[i] = snowMaxProfile[i] * 0.72;
    }

    const icicles = [0.14, 0.29, 0.68, 0.83].map((s) => ({
      t: s + (Math.random() - 0.5) * 0.03,
      len: 4 + Math.random() * 5.5,
      width: 1.6 + Math.random() * 1.1,
    }));

    return {
      particles: [] as any[],
      snowHeight,
      snowMaxProfile,
      icicles,
      microPuffs: [] as any[],
    };
  },

  init(ctx: ThemeContext, state: any) {
    state.particles = [];
    state.microPuffs = [];
    const n = Math.max(10, Math.round(95 * ctx.densityScale));
    for (let i = 0; i < n; i++) state.particles.push(createSnowParticle(ctx, true));
  },

  onSyncParticleCount(ctx: ThemeContext, state: any) {
    const n = Math.max(10, Math.round(95 * ctx.densityScale));
    while (state.particles.length < n) state.particles.push(createSnowParticle(ctx, true));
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
    const count = Math.floor(3 * strength);
    for (let i = 0; i < count; i++) {
      const x = Math.max(18, Math.min(ctx.rect.width - 18, relX + (Math.random() - 0.5) * 80));
      const col = Math.floor((x / ctx.rect.width) * (SNOW_COLS - 1));
      if (state.snowHeight[col] > 1.5) {
        state.snowHeight[col] = Math.max(0, state.snowHeight[col] - 0.18);
        state.microPuffs.push({
          x: ctx.topPadX + x,
          y: ctx.topBaseY - state.snowHeight[col],
          vx: (Math.random() - 0.5) * 1.3 + ctx.baseWind * 0.5,
          vy: -(0.6 + Math.random() * 1.1),
          r: 0.7 + Math.random() * 0.9,
          alpha: 0.75,
        });
      }
    }
  },

  onResetTopEdge(_ctx: ThemeContext, state: any) {
    state.snowHeight.fill(0);
    return '积雪已融化，正在重新堆积...';
  },

  update(ctx: ThemeContext, state: any) {
    const w = ctx.width;
    const h = ctx.height;
    const shellRect = ctx.rect;

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.phase += p.swaySpeed;
      p.x += Math.sin(p.phase) * p.swayAmp + ctx.wind;
      p.y += p.vy * ctx.speedMult;

      if (p.x > w + 10) p.x = -10;
      if (p.x < -10) p.x = w + 10;

      if (
        p.x >= shellRect.left + 12 &&
        p.x <= shellRect.left + shellRect.width - 12 &&
        p.y >= shellRect.top - 4 &&
        p.y <= shellRect.top + 6
      ) {
        addSnowAt(ctx, state, p.x, p.r * 0.14);
        state.particles[i] = createSnowParticle(ctx, false);
        continue;
      }

      if (p.y > h + 10) {
        state.particles[i] = createSnowParticle(ctx, false);
      }
    }
  },

  renderBg(bgCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    for (const p of state.particles) {
      const drawAlpha = ctx.getFadeAlpha(p.y, p.alpha);
      if (drawAlpha <= 0.005) continue;
      bgCtx.beginPath();
      bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      bgCtx.fillStyle = `rgba(232, 244, 255, ${drawAlpha})`;
      bgCtx.fill();
    }
  },

  renderTopEdge(topCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    const startX = ctx.topPadX + 14;
    const usableW = ctx.rect.width - 28;
    const baseY = ctx.topBaseY + 0.5;
    const snowHeight: Float32Array = state.snowHeight;

    // 1) 极细小半透明冰凌
    for (const ic of state.icicles) {
      const col = Math.floor(ic.t * (SNOW_COLS - 1));
      if (snowHeight[col] < 2.2) continue;
      const x = startX + ic.t * usableW;
      const len = ic.len * Math.min(1, snowHeight[col] / 5.5);
      topCtx.beginPath();
      topCtx.moveTo(x - ic.width * 0.5, baseY + 0.5);
      topCtx.lineTo(x + ic.width * 0.5, baseY + 0.5);
      topCtx.lineTo(x, baseY + len);
      topCtx.closePath();
      const ig = topCtx.createLinearGradient(x, baseY, x, baseY + len);
      ig.addColorStop(0, 'rgba(218, 238, 255, 0.55)');
      ig.addColorStop(1, 'rgba(186, 220, 255, 0.08)');
      topCtx.fillStyle = ig;
      topCtx.fill();
    }

    // 2) 冷蓝灰底层厚度阴影
    topCtx.beginPath();
    topCtx.moveTo(startX, baseY + 1.5);
    for (let i = 0; i < SNOW_COLS; i++) {
      const x = startX + (i / (SNOW_COLS - 1)) * usableW;
      const h = snowHeight[i];
      const overhang = h > 4.5 ? Math.min(1.6, (h - 4.5) * 0.35) : 0;
      topCtx.lineTo(x, baseY - h * 0.86 + overhang);
    }
    topCtx.lineTo(startX + usableW, baseY + 1.5);
    topCtx.closePath();
    topCtx.fillStyle = 'rgba(162, 194, 224, 0.52)';
    topCtx.fill();

    // 3) 迎光纯白积雪层（二次贝塞尔平滑曲线）
    topCtx.beginPath();
    topCtx.moveTo(startX, baseY + 0.5);
    for (let i = 0; i < SNOW_COLS; i++) {
      const x = startX + (i / (SNOW_COLS - 1)) * usableW;
      const y = baseY - snowHeight[i];
      if (i === 0) {
        topCtx.lineTo(x, y);
      } else {
        const px = startX + ((i - 1) / (SNOW_COLS - 1)) * usableW;
        const py = baseY - snowHeight[i - 1];
        topCtx.quadraticCurveTo(px, py, (px + x) * 0.5, (py + y) * 0.5);
      }
    }
    topCtx.lineTo(startX + usableW, baseY + 0.5);
    topCtx.closePath();

    const grad = topCtx.createLinearGradient(0, baseY - 10, 0, baseY + 2);
    grad.addColorStop(0, '#ffffff');
    grad.addColorStop(0.65, '#edf5fd');
    grad.addColorStop(1, '#c8ddf2');
    topCtx.fillStyle = grad;
    topCtx.fill();

    // 4) 打字/划过抖落的微雪雾
    for (let i = state.microPuffs.length - 1; i >= 0; i--) {
      const d = state.microPuffs[i];
      d.x += d.vx;
      d.y += d.vy;
      d.vy += 0.05;
      d.alpha -= 0.03;
      if (d.alpha <= 0) {
        state.microPuffs.splice(i, 1);
        continue;
      }
      topCtx.beginPath();
      topCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      topCtx.fillStyle = `rgba(232, 244, 255, ${d.alpha})`;
      topCtx.fill();
    }
  },

  renderInnerTexture(innerCtx: CanvasRenderingContext2D, w: number, h: number) {
    innerCtx.clearRect(0, 0, w, h);

    const gR = innerCtx.createRadialGradient(w * 0.97, h * 0.38, 2, w * 0.93, h * 0.45, w * 0.24);
    gR.addColorStop(0, 'rgba(232, 244, 255, 0.32)');
    gR.addColorStop(1, 'rgba(232, 244, 255, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.02, h * 0.9, 2, w * 0.04, h * 0.88, w * 0.16);
    gL.addColorStop(0, 'rgba(232, 244, 255, 0.28)');
    gL.addColorStop(1, 'rgba(232, 244, 255, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    const count = Math.floor((w * h) / 26);
    for (let i = 0; i < count; i++) {
      const z = Math.random();
      let x: number;
      let y: number;
      if (z < 0.6) {
        x = w - Math.pow(Math.random(), 2.3) * (w * 0.25);
        y = Math.random() * h;
      } else if (z < 0.88) {
        x = Math.pow(Math.random(), 2.2) * (w * 0.16);
        y = h - Math.pow(Math.random(), 1.6) * (h * 0.72);
      } else {
        x = Math.random() * w;
        y = Math.random() < 0.5 ? Math.random() * 10 : h - Math.random() * 10;
      }
      innerCtx.fillStyle = `rgba(232, 244, 255, ${0.05 + Math.random() * 0.36})`;
      innerCtx.fillRect(x, y, Math.random() * 1.2 + 0.3, Math.random() * 1.2 + 0.3);
    }

    for (let i = 0; i < 14; i++) {
      drawFineBranch(
        innerCtx,
        w - Math.random() * 90,
        Math.random() * 10,
        Math.PI * 0.58 + (Math.random() - 0.5) * 0.75,
        11 + Math.random() * 16,
        3,
        'rgba(232, 244, 255, 0.28)',
        0.28
      );
    }
    for (let i = 0; i < 11; i++) {
      drawFineBranch(
        innerCtx,
        w - Math.random() * 6,
        Math.random() * h,
        Math.PI + (Math.random() - 0.5) * 0.8,
        10 + Math.random() * 16,
        3,
        'rgba(232, 244, 255, 0.24)',
        0.26
      );
    }
    for (let i = 0; i < 8; i++) {
      drawFineBranch(
        innerCtx,
        Math.random() * 20,
        h - Math.random() * 10,
        -Math.PI * 0.28 + (Math.random() - 0.5) * 0.8,
        9 + Math.random() * 14,
        3,
        'rgba(232, 244, 255, 0.24)',
        0.26
      );
    }
  },
};

export const WinterTheme = winterTheme;
export default winterTheme;
