import type { ThemePlugin, ThemeContext } from './types';

function drawMapleLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  scaleY: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.28, Math.abs(scaleY)));
  ctx.globalAlpha = alpha;
  const s = size;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.48);
  ctx.lineTo(s * 0.16, s * 0.25);
  ctx.lineTo(s * 0.72, s * 0.32);
  ctx.lineTo(s * 0.42, s * 0.02);
  ctx.lineTo(s * 0.82, -s * 0.26);
  ctx.lineTo(s * 0.32, -s * 0.24);
  ctx.lineTo(0, -s * 0.92);
  ctx.lineTo(-s * 0.32, -s * 0.24);
  ctx.lineTo(-s * 0.82, -s * 0.26);
  ctx.lineTo(-s * 0.42, s * 0.02);
  ctx.lineTo(-s * 0.72, s * 0.32);
  ctx.lineTo(-s * 0.16, s * 0.25);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.lineTo(0, s * 0.88);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.65;
  ctx.stroke();
  ctx.restore();
}

function drawGinkgoLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  scaleY: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.28, Math.abs(scaleY)));
  ctx.globalAlpha = alpha;
  const s = size;

  ctx.beginPath();
  ctx.moveTo(0, s * 0.42);
  ctx.quadraticCurveTo(s * 0.55, s * 0.12, s * 0.72, -s * 0.45);
  ctx.quadraticCurveTo(s * 0.35, -s * 0.72, s * 0.08, -s * 0.56);
  ctx.lineTo(0, -s * 0.36);
  ctx.lineTo(-s * 0.08, -s * 0.56);
  ctx.quadraticCurveTo(-s * 0.35, -s * 0.72, -s * 0.72, -s * 0.45);
  ctx.quadraticCurveTo(-s * 0.55, s * 0.12, 0, s * 0.42);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, s * 0.4);
  ctx.lineTo(0, s * 0.85);
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.6;
  ctx.stroke();
  ctx.restore();
}

function drawSlenderLeaf(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  scaleY: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(1, Math.max(0.28, Math.abs(scaleY)));
  ctx.globalAlpha = alpha;
  const s = size;
  ctx.beginPath();
  ctx.moveTo(-s * 0.85, 0);
  ctx.quadraticCurveTo(0, -s * 0.28, s * 0.85, 0);
  ctx.quadraticCurveTo(0, s * 0.28, -s * 0.85, 0);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawSkeletonLeafVeins(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  angle: number,
  length: number,
  colorRgba: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.strokeStyle = colorRgba;
  ctx.lineCap = 'round';

  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(length * 0.5, -length * 0.06, length, 0);
  ctx.stroke();

  const pairs = 6;
  for (let i = 1; i <= pairs; i++) {
    const t = i / (pairs + 1);
    const px = length * t;
    const span = Math.sin(t * Math.PI) * length * 0.36;
    for (const dir of [-1, 1]) {
      const ex = px + span * 0.65;
      const ey = dir * span;
      ctx.lineWidth = 0.42;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.quadraticCurveTo(px + span * 0.28, dir * span * 0.55, ex, ey);
      ctx.stroke();

      ctx.lineWidth = 0.25;
      ctx.beginPath();
      ctx.moveTo(px + span * 0.32, dir * span * 0.45);
      ctx.lineTo(px + span * 0.55, dir * span * 0.2);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function createLeafParticle(ctx: ThemeContext, randomY = false) {
  const w = ctx.width;
  const h = ctx.height;
  const topY = ctx.getSpawnTopY();
  const spanY = Math.max(120, h - topY);
  const startY = randomY
    ? topY + Math.random() * spanY
    : topY + Math.random() * Math.min(28, ctx.fallHeight * 0.14);

  const roll = Math.random();
  const leafType = roll < 0.46 ? 'maple' : roll < 0.82 ? 'ginkgo' : 'slender';
  const palette =
    leafType === 'ginkgo' ? ['#e5b242', '#d49a2a'] : ['#c43e2d', '#d96b27', '#a85828'];
  const baseVy = 0.42 + Math.random() * 0.52;

  return {
    kind: 'leaf',
    leafType,
    x: Math.random() * w,
    y: startY,
    size: 4.5 + Math.random() * 3.0,
    color: palette[Math.floor(Math.random() * palette.length)],
    alpha: 0.62 + Math.random() * 0.3,
    vy: baseVy,
    baseVy,
    glidePhase: Math.random() * Math.PI * 2,
    glideSpeed: 0.016 + Math.random() * 0.014,
    glideAmp: 1.05 + Math.random() * 1.15,
    flipPhase: Math.random() * Math.PI * 2,
    rot: Math.random() * Math.PI * 2,
  };
}

const MAX_RESTING_LEAVES = 24;
const INITIAL_RESTING_LEAVES = 14;

function addAutumnLeafToPile(
  ctx: ThemeContext,
  state: any,
  localX: number,
  size: number,
  color: string,
  leafType: string,
  alpha: number
) {
  if (state.restingLeaves.length >= MAX_RESTING_LEAVES) return;
  let localCount = 0;
  for (const lf of state.restingLeaves) {
    if (Math.abs(lf.x - localX) < 22) localCount++;
  }
  if (localCount >= 3) return;
  const stackOffset = Math.min(5.5, localCount * 1.45 + Math.random() * 1.1);
  state.restingLeaves.push({
    x: localX,
    y: ctx.topBaseY - 1.2 - stackOffset,
    size,
    rot: (Math.random() - 0.5) * 2.2,
    scaleY: 0.52 + Math.random() * 0.34,
    color,
    leafType,
    alpha: Math.min(0.95, alpha + 0.1),
  });
}

function seedAutumnLeafPile(ctx: ThemeContext, state: any) {
  state.restingLeaves = [];
  const usableW = ctx.rect.width - 36;
  const clusters = [0.1, 0.28, 0.5, 0.74, 0.88];
  for (let i = 0; i < INITIAL_RESTING_LEAVES; i++) {
    const center = clusters[Math.floor(Math.random() * clusters.length)];
    const t = Math.max(0.03, Math.min(0.97, center + (Math.random() - 0.5) * 0.16));
    const localX = ctx.topPadX + 18 + t * usableW;
    const roll = Math.random();
    const leafType = roll < 0.46 ? 'maple' : roll < 0.82 ? 'ginkgo' : 'slender';
    const palette =
      leafType === 'ginkgo' ? ['#e5b242', '#d49a2a'] : ['#c43e2d', '#d96b27', '#a85828'];
    const color = palette[Math.floor(Math.random() * palette.length)];
    const size = 4.5 + Math.random() * 3.0;
    addAutumnLeafToPile(ctx, state, localX, size, color, leafType, 0.75 + Math.random() * 0.2);
  }
}

export const autumnTheme: ThemePlugin = {
  id: 'autumn',
  name: '秋 · 落叶',
  ambient:
    'radial-gradient(ellipse 60% 34% at 50% 76%, rgba(217, 138, 60, 0.07) 0%, rgba(180, 83, 9, 0.02) 50%, transparent 100%)',
  rim: 'linear-gradient(180deg, rgba(235, 195, 145, 0.09) 0%, transparent 100%)',

  createState() {
    return {
      particles: [] as any[],
      restingLeaves: [] as any[],
      breezeTimer: 0,
      nextBreeze: 4.5,
    };
  },

  init(ctx: ThemeContext, state: any) {
    state.particles = [];
    state.breezeTimer = 0;
    state.nextBreeze = 4.5;
    const n = Math.max(10, Math.round(32 * ctx.densityScale));
    for (let i = 0; i < n; i++) state.particles.push(createLeafParticle(ctx, true));
    seedAutumnLeafPile(ctx, state);
  },

  onSyncParticleCount(ctx: ThemeContext, state: any) {
    const n = Math.max(10, Math.round(32 * ctx.densityScale));
    while (state.particles.length < n) state.particles.push(createLeafParticle(ctx, true));
    if (state.particles.length > n + 8) state.particles.length = n;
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
    const targetCount = Math.max(10, Math.round(32 * ctx.densityScale));
    const relX = clientX !== null ? clientX - ctx.rect.left : Math.random() * ctx.rect.width;
    let lifted = 0;
    const maxLift = clientX !== null ? 3 : 2;
    for (let i = state.restingLeaves.length - 1; i >= 0 && lifted < maxLift; i--) {
      const lf = state.restingLeaves[i];
      if (clientX === null || Math.abs(lf.x - (ctx.topPadX + relX)) < 70) {
        if (Math.random() < 0.7 * strength) {
          state.restingLeaves.splice(i, 1);
          // 防止打字/悬停吹起的临时落叶无限累积导致飘落叶子越来越多
          if (state.particles.length < targetCount + 8) {
            const np: any = createLeafParticle(ctx, false);
            np.x = ctx.rect.left + (lf.x - ctx.topPadX);
            np.y = ctx.rect.top - 5;
            np.color = lf.color;
            np.leafType = lf.leafType;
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
    state.restingLeaves = [];
    return '顶边落叶已清空，正在重新飘落堆叠...';
  },

  update(ctx: ThemeContext, state: any) {
    const w = ctx.width;
    const h = ctx.height;
    const shellRect = ctx.rect;
    const targetCount = Math.max(10, Math.round(32 * ctx.densityScale));

    // 定期秋风自然吹散多余积叶，维持动态平衡不越积越多
    state.breezeTimer += 0.016;
    if (state.breezeTimer > state.nextBreeze) {
      state.breezeTimer = 0;
      state.nextBreeze = 4.2 + Math.random() * 3.2;
      if (state.restingLeaves.length > INITIAL_RESTING_LEAVES) {
        this.onTriggerBreeze?.(ctx, state, null, 0.75);
      }
    }

    for (let i = state.particles.length - 1; i >= 0; i--) {
      const p = state.particles[i];
      p.glidePhase += p.glideSpeed;
      p.flipPhase += 0.026;
      if (p.vy < p.baseVy) {
        p.vy = Math.min(p.baseVy, p.vy + 0.025);
      }
      p.x += Math.sin(p.glidePhase) * p.glideAmp + ctx.wind * 0.85;
      p.y += p.vy * ctx.speedMult;
      p.rot = Math.sin(p.glidePhase) * 0.65;

      if (p.x > w + 18) p.x = -18;
      if (p.x < -18) p.x = w + 18;

      if (
        p.vy > 0 &&
        !p.transient &&
        state.restingLeaves.length < MAX_RESTING_LEAVES &&
        p.x >= shellRect.left + 16 &&
        p.x <= shellRect.left + shellRect.width - 16 &&
        p.y >= shellRect.top - 5 &&
        p.y <= shellRect.top + 6 &&
        Math.random() < 0.28
      ) {
        addAutumnLeafToPile(
          ctx,
          state,
          ctx.topPadX + (p.x - shellRect.left),
          p.size,
          p.color,
          p.leafType,
          p.alpha
        );
        if (state.particles.length > targetCount) {
          state.particles.splice(i, 1);
        } else {
          state.particles[i] = createLeafParticle(ctx, false);
        }
        continue;
      }

      if (p.y > h + 18) {
        if (p.transient || state.particles.length > targetCount) {
          state.particles.splice(i, 1);
        } else {
          state.particles[i] = createLeafParticle(ctx, false);
        }
      }
    }
  },

  renderBg(bgCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
    for (const p of state.particles) {
      const drawAlpha = ctx.getFadeAlpha(p.y, p.alpha);
      if (drawAlpha <= 0.005) continue;
      const sy = Math.cos(p.flipPhase);
      if (p.leafType === 'maple') drawMapleLeaf(bgCtx, p.x, p.y, p.size, p.rot, sy, p.color, drawAlpha);
      else if (p.leafType === 'ginkgo') drawGinkgoLeaf(bgCtx, p.x, p.y, p.size, p.rot, sy, p.color, drawAlpha);
      else drawSlenderLeaf(bgCtx, p.x, p.y, p.size, p.rot, sy, p.color, drawAlpha);
    }
  },

  renderTopEdge(topCtx: CanvasRenderingContext2D, _ctx: ThemeContext, state: any) {
    for (const lf of state.restingLeaves) {
      if (lf.leafType === 'maple') drawMapleLeaf(topCtx, lf.x, lf.y, lf.size, lf.rot, lf.scaleY, lf.color, lf.alpha);
      else if (lf.leafType === 'ginkgo') drawGinkgoLeaf(topCtx, lf.x, lf.y, lf.size, lf.rot, lf.scaleY, lf.color, lf.alpha);
      else drawSlenderLeaf(topCtx, lf.x, lf.y, lf.size, lf.rot, lf.scaleY, lf.color, lf.alpha);
    }
  },

  renderInnerTexture(innerCtx: CanvasRenderingContext2D, w: number, h: number) {
    innerCtx.clearRect(0, 0, w, h);

    const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.42, 2, w * 0.92, h * 0.48, w * 0.24);
    gR.addColorStop(0, 'rgba(217, 155, 76, 0.22)');
    gR.addColorStop(1, 'rgba(217, 155, 76, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.02, h * 0.88, 2, w * 0.05, h * 0.86, w * 0.16);
    gL.addColorStop(0, 'rgba(217, 155, 76, 0.18)');
    gL.addColorStop(1, 'rgba(217, 155, 76, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    drawSkeletonLeafVeins(innerCtx, w - 8, 10, Math.PI * 0.78, 72, 'rgba(218, 165, 92, 0.28)');
    drawSkeletonLeafVeins(innerCtx, w - 4, h * 0.58, Math.PI * 0.92, 56, 'rgba(232, 192, 134, 0.22)');
    drawSkeletonLeafVeins(innerCtx, 8, h - 6, -Math.PI * 0.22, 62, 'rgba(218, 165, 92, 0.26)');

    for (let i = 0; i < 240; i++) {
      const x =
        Math.random() < 0.62
          ? w - Math.pow(Math.random(), 2.2) * (w * 0.24)
          : Math.pow(Math.random(), 2.1) * (w * 0.16);
      const y = Math.random() * h;
      innerCtx.fillStyle = `rgba(235, 188, 118, ${0.06 + Math.random() * 0.26})`;
      innerCtx.fillRect(x, y, 1.0, 1.0);
    }
  },
};
