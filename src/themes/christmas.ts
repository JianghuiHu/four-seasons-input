import type { ThemePlugin, ThemeContext } from './types';

export type ChristmasVariant = 'pine' | 'hearth' | 'starfall' | 'aurora';

export interface ChristmasVariantMeta {
  id: ChristmasVariant;
  icon: string;
  ambient: string;
  rim: string;
  name: string;
}

export const CHRISTMAS_VARIANTS: Record<ChristmasVariant, ChristmasVariantMeta> = {
  pine: {
    id: 'pine',
    icon: '🎄',
    name: '圣诞 · 松灯',
    ambient:
      'radial-gradient(ellipse 68% 42% at 50% 76%, rgba(212, 175, 110, 0.085) 0%, rgba(22, 92, 62, 0.075) 52%, transparent 100%)',
    rim: 'linear-gradient(180deg, rgba(248, 224, 172, 0.14) 0%, transparent 100%)',
  },
  hearth: {
    id: 'hearth',
    icon: '🕯️',
    name: '圣诞 · 暖炉姜饼',
    ambient:
      'radial-gradient(ellipse 66% 42% at 50% 78%, rgba(242, 158, 76, 0.095) 0%, rgba(178, 68, 40, 0.055) 56%, transparent 100%)',
    rim: 'linear-gradient(180deg, rgba(255, 214, 158, 0.15) 0%, transparent 100%)',
  },
  starfall: {
    id: 'starfall',
    icon: '❄️',
    name: '圣诞 · 平安星雪',
    ambient:
      'radial-gradient(ellipse 68% 42% at 50% 74%, rgba(165, 202, 250, 0.085) 0%, rgba(236, 212, 166, 0.048) 56%, transparent 100%)',
    rim: 'linear-gradient(180deg, rgba(232, 242, 255, 0.14) 0%, transparent 100%)',
  },
  aurora: {
    id: 'aurora',
    icon: '🌌',
    name: '圣诞 · 极光驯鹿',
    ambient:
      'radial-gradient(ellipse 72% 46% at 50% 66%, rgba(52, 211, 153, 0.082) 0%, rgba(129, 140, 248, 0.068) 56%, transparent 100%)',
    rim: 'linear-gradient(180deg, rgba(167, 243, 208, 0.13) 0%, transparent 100%)',
  },
};

export const CHRISTMAS_VARIANT_ORDER: ChristmasVariant[] = [
  'pine',
  'hearth',
  'starfall',
  'aurora',
];

const SNOW_COLS = 180;

// ─── Shared procedural drawing primitives ─────────────────────────────────────

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
  rot = 0
) {
  if (alpha <= 0.005 || r <= 0.3) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  const inner = r * 0.24;
  for (let i = 0; i < 8; i++) {
    const rad = i % 2 === 0 ? r : inner;
    const ang = (i * Math.PI) / 4;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCrystalSnowflake(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot: number,
  color: string,
  alpha: number
) {
  if (alpha <= 0.005) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.6, r * 0.16);
  ctx.lineCap = 'round';

  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(ca * r, sa * r);
    const bx = ca * r * 0.56;
    const by = sa * r * 0.56;
    const bl = r * 0.36;
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a + 0.62) * bl, by + Math.sin(a + 0.62) * bl);
    ctx.moveTo(bx, by);
    ctx.lineTo(bx + Math.cos(a - 0.62) * bl, by + Math.sin(a - 0.62) * bl);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGlowDot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rgb: string,
  intensity: number
) {
  const glowR = r * 3.8;
  const rg = ctx.createRadialGradient(x, y, 0.3, x, y, glowR);
  rg.addColorStop(0, `rgba(${rgb}, ${0.48 * intensity})`);
  rg.addColorStop(0.5, `rgba(${rgb}, ${0.15 * intensity})`);
  rg.addColorStop(1, `rgba(${rgb}, 0)`);
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(${rgb}, ${0.78 + 0.22 * intensity})`;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(x, y, r * 0.42, 0, Math.PI * 2);
  ctx.fillStyle = `rgba(255, 252, 240, ${0.85 * intensity})`;
  ctx.fill();
}

function drawBauble(
  ctx: CanvasRenderingContext2D,
  ax: number,
  ay: number,
  stringLen: number,
  r: number,
  swayX: number,
  baseColor: string,
  highlightColor: string,
  glowRgb: string,
  alpha = 0.92
) {
  const bx = ax + swayX;
  const by = ay + stringLen + r;

  ctx.save();
  ctx.globalAlpha = alpha;

  // Fine gold thread
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(ax + swayX * 0.45, ay + stringLen * 0.5, bx, by - r);
  ctx.strokeStyle = 'rgba(248, 224, 172, 0.55)';
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Soft ambient halo
  const halo = ctx.createRadialGradient(bx, by, r * 0.3, bx, by, r * 2.5);
  halo.addColorStop(0, `rgba(${glowRgb}, 0.28)`);
  halo.addColorStop(1, `rgba(${glowRgb}, 0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(bx, by, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Gold cap
  ctx.fillStyle = '#e5c17b';
  ctx.fillRect(bx - r * 0.32, by - r - 1.6, r * 0.64, 2.2);

  // Spherical bauble gradient
  const grad = ctx.createRadialGradient(bx - r * 0.32, by - r * 0.32, r * 0.12, bx, by, r);
  grad.addColorStop(0, highlightColor);
  grad.addColorStop(0.55, baseColor);
  grad.addColorStop(1, '#1f161a');
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();

  // Subtle metallic ring & specular glint
  ctx.beginPath();
  ctx.arc(bx - r * 0.28, by - r * 0.28, r * 0.22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255, 250, 240, 0.72)';
  ctx.fill();

  ctx.restore();
}

function drawRibbonBow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number,
  fillMain = '#b93842',
  fillLight = '#e05a64'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  // Hanging ribbon tails
  ctx.fillStyle = fillMain;
  ctx.beginPath();
  ctx.moveTo(-2, 2);
  ctx.lineTo(-9, 16);
  ctx.lineTo(-5, 14);
  ctx.lineTo(-2, 18);
  ctx.lineTo(1, 3);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(2, 2);
  ctx.lineTo(9, 16);
  ctx.lineTo(5, 14);
  ctx.lineTo(2, 18);
  ctx.lineTo(-1, 3);
  ctx.closePath();
  ctx.fill();

  // Left & right bow loops
  const grad = ctx.createLinearGradient(-12, -8, 12, 6);
  grad.addColorStop(0, fillLight);
  grad.addColorStop(0.5, fillMain);
  grad.addColorStop(1, '#8c232c');
  ctx.fillStyle = grad;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-9, -11, -17, -4, -12, 4);
  ctx.bezierCurveTo(-8, 8, -3, 3, 0, 1);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(9, -11, 17, -4, 12, 4);
  ctx.bezierCurveTo(8, 8, 3, 3, 0, 1);
  ctx.closePath();
  ctx.fill();

  // Gold-rimmed center knot
  ctx.beginPath();
  ctx.arc(0, 0.5, 2.8, 0, Math.PI * 2);
  ctx.fillStyle = '#f3d18c';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0.5, 1.8, 0, Math.PI * 2);
  ctx.fillStyle = fillLight;
  ctx.fill();

  ctx.restore();
}

function drawGoldenBell(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);

  const grad = ctx.createLinearGradient(-6, -2, 6, 10);
  grad.addColorStop(0, '#fef3c7');
  grad.addColorStop(0.45, '#eab354');
  grad.addColorStop(1, '#9a6b24');

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(4.5, 0, 5.5, 6.5, 7.5, 9.5);
  ctx.quadraticCurveTo(0, 11.5, -7.5, 9.5);
  ctx.bezierCurveTo(-5.5, 6.5, -4.5, 0, 0, 0);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Clapper
  ctx.beginPath();
  ctx.arc(0, 10.6, 1.7, 0, Math.PI * 2);
  ctx.fillStyle = '#fde68a';
  ctx.fill();

  ctx.restore();
}

function drawCandyCane(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';

  // White base cane
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, 0);
  ctx.arc(5.5, 0, 5.5, Math.PI, 0, false);
  ctx.strokeStyle = 'rgba(255, 249, 242, 0.92)';
  ctx.lineWidth = 4.2;
  ctx.stroke();

  // Crisp crimson candy stripes
  ctx.beginPath();
  ctx.moveTo(0, 20);
  ctx.lineTo(0, 0);
  ctx.arc(5.5, 0, 5.5, Math.PI, 0, false);
  ctx.strokeStyle = 'rgba(210, 58, 66, 0.9)';
  ctx.lineWidth = 3.8;
  ctx.setLineDash([3.6, 4.2]);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.restore();
}

function drawMiniPineTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number,
  style: 'classic' | 'crystal' | 'aurora'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Trunk
  if (style === 'classic') {
    ctx.fillStyle = 'rgba(116, 74, 48, 0.85)';
    ctx.fillRect(-2.6, -4, 5.2, 6);
  }

  const tiers = [
    { topY: -44, botY: -26, halfW: 11 },
    { topY: -33, botY: -14, halfW: 16 },
    { topY: -21, botY: -3, halfW: 21 },
  ];

  for (let i = 0; i < tiers.length; i++) {
    const t = tiers[i];
    ctx.beginPath();
    ctx.moveTo(0, t.topY);
    ctx.lineTo(t.halfW, t.botY);
    ctx.quadraticCurveTo(0, t.botY + 3.2, -t.halfW, t.botY);
    ctx.closePath();

    if (style === 'classic') {
      const g = ctx.createLinearGradient(-t.halfW, t.topY, t.halfW, t.botY);
      g.addColorStop(0, '#1e5f43');
      g.addColorStop(0.55, '#154a34');
      g.addColorStop(1, '#0d3223');
      ctx.fillStyle = g;
      ctx.fill();
      // Delicate snow trim on tier edge
      ctx.strokeStyle = 'rgba(236, 246, 255, 0.52)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(-t.halfW + 1, t.botY);
      ctx.quadraticCurveTo(0, t.botY + 2.8, t.halfW - 1, t.botY);
      ctx.stroke();
    } else if (style === 'crystal') {
      const g = ctx.createLinearGradient(0, t.topY, 0, t.botY);
      g.addColorStop(0, 'rgba(224, 242, 254, 0.34)');
      g.addColorStop(1, 'rgba(147, 197, 253, 0.1)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(226, 240, 255, 0.55)';
      ctx.lineWidth = 0.85;
      ctx.stroke();
    } else {
      const g = ctx.createLinearGradient(0, t.topY, 0, t.botY);
      g.addColorStop(0, 'rgba(52, 211, 153, 0.28)');
      g.addColorStop(1, 'rgba(22, 62, 68, 0.52)');
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }
  }

  // Tiny twinkling fairy lights on the mini tree
  const lights = [
    { lx: -4, ly: -31, rgb: '253, 224, 152', ph: 0.4 },
    { lx: 5, ly: -28, rgb: '248, 128, 128', ph: 1.9 },
    { lx: -8, ly: -18, rgb: '134, 239, 172', ph: 3.1 },
    { lx: 2, ly: -16, rgb: '253, 224, 152', ph: 4.2 },
    { lx: 10, ly: -15, rgb: '219, 234, 254', ph: 0.9 },
    { lx: -11, ly: -7, rgb: '248, 128, 128', ph: 2.5 },
    { lx: 0, ly: -6, rgb: '253, 224, 152', ph: 5.0 },
    { lx: 12, ly: -7, rgb: '167, 243, 208', ph: 1.4 },
  ];
  for (const l of lights) {
    const pulse = 0.55 + 0.45 * Math.sin(time * 2.2 + l.ph);
    const rgb =
      style === 'crystal'
        ? l.ph > 2.5
          ? '253, 230, 138'
          : '196, 226, 255'
        : style === 'aurora'
        ? l.ph > 2.5
          ? '167, 243, 208'
          : '199, 210, 254'
        : l.rgb;
    drawGlowDot(ctx, l.lx, l.ly, 1.05, rgb, pulse * 0.85);
  }

  // Tree topper star
  const starPulse = 0.72 + 0.28 * Math.sin(time * 2.6);
  const starGlow = ctx.createRadialGradient(0, -47, 0.5, 0, -47, 9);
  starGlow.addColorStop(0, `rgba(254, 240, 168, ${0.55 * starPulse})`);
  starGlow.addColorStop(1, 'rgba(254, 240, 168, 0)');
  ctx.fillStyle = starGlow;
  ctx.beginPath();
  ctx.arc(0, -47, 9, 0, Math.PI * 2);
  ctx.fill();
  drawFourPointStar(ctx, 0, -47, 4.8, '#fef9c3', 0.95 * starPulse, 0);

  ctx.restore();
}

function drawStocking(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  sway: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(sway);
  ctx.scale(scale, scale);

  // Hanging loop
  ctx.beginPath();
  ctx.arc(-3, -2, 2.6, 0, Math.PI * 2);
  ctx.strokeStyle = '#f3d18c';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Velvet red stocking body
  const g = ctx.createLinearGradient(-8, 0, 10, 24);
  g.addColorStop(0, '#c83e48');
  g.addColorStop(1, '#7f1d27');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-5, 3);
  ctx.lineTo(5, 3);
  ctx.lineTo(5, 16);
  ctx.quadraticCurveTo(5, 22, -2, 23);
  ctx.lineTo(-9, 23);
  ctx.arc(-9, 18.5, 4.5, Math.PI * 0.5, Math.PI * 1.5, false);
  ctx.lineTo(-5, 14);
  ctx.closePath();
  ctx.fill();

  // Heel & toe cream accents
  ctx.fillStyle = 'rgba(254, 243, 220, 0.25)';
  ctx.beginPath();
  ctx.arc(-10, 18.5, 3.2, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy cream cuff
  ctx.fillStyle = '#f8efe2';
  ctx.beginPath();
  ctx.roundRect(-6.5, -0.5, 13, 5.2, 2.6);
  ctx.fill();

  // Tiny gold star emblem
  drawFourPointStar(ctx, 0, 11, 2.4, '#fde68a', 0.85, 0);

  ctx.restore();
}

function drawWarmLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number
) {
  const flicker = 0.78 + 0.16 * Math.sin(time * 3.8) + 0.06 * Math.sin(time * 9.1);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Warm ambient aura
  const aura = ctx.createRadialGradient(0, -10, 2, 0, -10, 26);
  aura.addColorStop(0, `rgba(253, 186, 116, ${0.42 * flicker})`);
  aura.addColorStop(0.55, `rgba(234, 128, 48, ${0.14 * flicker})`);
  aura.addColorStop(1, 'rgba(234, 128, 48, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, 26, 0, Math.PI * 2);
  ctx.fill();

  // Lantern top ring & cap
  ctx.strokeStyle = '#d4a66a';
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, -24, 2.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#3c2c24';
  ctx.beginPath();
  ctx.moveTo(-7, -19);
  ctx.lineTo(0, -23);
  ctx.lineTo(7, -19);
  ctx.closePath();
  ctx.fill();

  // Glowing glass chamber
  const glass = ctx.createRadialGradient(0, -10, 1, 0, -10, 8);
  glass.addColorStop(0, `rgba(255, 248, 214, ${0.95 * flicker})`);
  glass.addColorStop(0.6, `rgba(251, 178, 92, ${0.65 * flicker})`);
  glass.addColorStop(1, 'rgba(180, 92, 36, 0.35)');
  ctx.fillStyle = glass;
  ctx.fillRect(-5.5, -19, 11, 15);

  // Frame bars & base
  ctx.strokeStyle = 'rgba(196, 150, 98, 0.72)';
  ctx.lineWidth = 1.05;
  ctx.strokeRect(-5.5, -19, 11, 15);
  ctx.fillStyle = '#3c2c24';
  ctx.fillRect(-7, -4, 14, 3);

  ctx.restore();
}

function drawGiftBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  boxColor: string,
  ribbonColor: string
) {
  ctx.save();
  ctx.translate(x, y);

  // Box body
  ctx.fillStyle = boxColor;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, 2.5);
  ctx.fill();

  // Lid
  ctx.fillStyle = boxColor;
  ctx.beginPath();
  ctx.roundRect(-w / 2 - 1.2, -h - 2, w + 2.4, 4.2, 1.5);
  ctx.fill();

  // Ribbon cross
  ctx.fillStyle = ribbonColor;
  ctx.fillRect(-1.8, -h - 2, 3.6, h + 2);
  ctx.fillRect(-w / 2, -h * 0.52, w, 3);

  // Mini bow on top
  ctx.strokeStyle = ribbonColor;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-3.2, -h - 3.6, 3.2, 1.8, -0.35, 0, Math.PI * 2);
  ctx.ellipse(3.2, -h - 3.6, 3.2, 1.8, 0.35, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawCrescentMoon(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft silver-gold moon aura
  const aura = ctx.createRadialGradient(0, 0, r * 0.3, 0, 0, r * 2.5);
  aura.addColorStop(0, 'rgba(253, 230, 138, 0.22)');
  aura.addColorStop(0.6, 'rgba(186, 220, 255, 0.08)');
  aura.addColorStop(1, 'rgba(186, 220, 255, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 0, r * 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Crescent shape
  ctx.beginPath();
  ctx.arc(0, 0, r, 0.35, Math.PI * 1.72, false);
  ctx.arc(r * 0.42, -r * 0.12, r * 0.78, Math.PI * 1.62, 0.45, true);
  ctx.closePath();
  const mg = ctx.createLinearGradient(-r, -r, r, r);
  mg.addColorStop(0, '#fef9c3');
  mg.addColorStop(0.6, '#e2efff');
  mg.addColorStop(1, '#93c5fd');
  ctx.fillStyle = mg;
  ctx.fill();

  // Hanging star from lower crescent tip
  const sway = Math.sin(time * 1.7) * 1.8;
  const tipX = r * 0.72;
  const tipY = r * 0.56;
  ctx.beginPath();
  ctx.moveTo(tipX, tipY);
  ctx.lineTo(tipX + sway, tipY + 14);
  ctx.strokeStyle = 'rgba(253, 230, 138, 0.48)';
  ctx.lineWidth = 0.75;
  ctx.stroke();
  drawFourPointStar(
    ctx,
    tipX + sway,
    tipY + 16,
    3.6,
    '#fef3c7',
    0.72 + 0.25 * Math.sin(time * 2.5),
    0
  );

  ctx.restore();
}

function drawStandingReindeer(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);

  // Subtle aurora halo behind reindeer
  const halo = ctx.createRadialGradient(0, -18, 2, 0, -18, 28);
  halo.addColorStop(0, 'rgba(167, 243, 208, 0.22)');
  halo.addColorStop(0.6, 'rgba(165, 180, 252, 0.1)');
  halo.addColorStop(1, 'rgba(165, 180, 252, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, -18, 28, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(224, 248, 242, 0.82)';
  ctx.fillStyle = 'rgba(204, 242, 236, 0.68)';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Legs
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.lineTo(-8, 0);
  ctx.moveTo(-3, -12);
  ctx.lineTo(-2, 0);
  ctx.moveTo(5, -12);
  ctx.lineTo(4, 0);
  ctx.moveTo(7, -12);
  ctx.lineTo(10, 0);
  ctx.stroke();

  // Body
  ctx.beginPath();
  ctx.ellipse(0.5, -14.5, 9.5, 4.4, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Tail
  ctx.beginPath();
  ctx.moveTo(9.5, -16);
  ctx.lineTo(12.2, -18.2);
  ctx.stroke();

  // Graceful neck & head looking left/up toward the aurora
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-6.5, -16);
  ctx.lineTo(-10.5, -26.5);
  ctx.stroke();

  ctx.beginPath();
  ctx.ellipse(-12.5, -28.2, 4.4, 2.3, -0.25, 0, Math.PI * 2);
  ctx.fill();

  // Antlers
  ctx.lineWidth = 1.15;
  ctx.strokeStyle = 'rgba(248, 236, 200, 0.82)';
  ctx.beginPath();
  ctx.moveTo(-10.5, -29.8);
  ctx.quadraticCurveTo(-8, -37, -11.5, -40);
  ctx.moveTo(-9.3, -34.2);
  ctx.lineTo(-6.2, -36.8);
  ctx.moveTo(-11.5, -30);
  ctx.quadraticCurveTo(-14.5, -36.5, -17, -38.5);
  ctx.moveTo(-13.8, -34.2);
  ctx.lineTo(-12.2, -37.2);
  ctx.stroke();

  // Tiny warm nose glow
  const nosePulse = 0.72 + 0.28 * Math.sin(time * 3.1);
  drawGlowDot(ctx, -16.6, -27.5, 1.35, '252, 165, 165', nosePulse);

  ctx.restore();
}

function drawSidePineCluster(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  flipX: number,
  time: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flipX, 1);

  const sway = Math.sin(time * 1.4) * 0.03;
  const sprigs = [
    { ang: -0.55 + sway, len: 24 },
    { ang: -0.15 + sway, len: 28 },
    { ang: 0.35 + sway, len: 26 },
    { ang: 0.92 + sway, len: 30 },
    { ang: 1.35 + sway, len: 22 },
  ];

  ctx.lineCap = 'round';
  for (const s of sprigs) {
    ctx.save();
    ctx.rotate(s.ang);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(s.len, 0);
    ctx.strokeStyle = 'rgba(22, 84, 56, 0.9)';
    ctx.lineWidth = 1.4;
    ctx.stroke();

    const steps = Math.floor(s.len / 3.2);
    for (let i = 1; i <= steps; i++) {
      const px = (i / steps) * s.len;
      const nl = 4.2 + Math.sin((i / steps) * Math.PI) * 4.5;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(68, 164, 114, 0.85)' : 'rgba(28, 108, 72, 0.88)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(px, 0);
      ctx.lineTo(px + nl * 0.45, -nl * 0.85);
      ctx.moveTo(px, 0);
      ctx.lineTo(px + nl * 0.45, nl * 0.85);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Holly berries tucked in
  const berries = [
    { bx: 5, by: 3, r: 2.1 },
    { bx: 8.5, by: 0.5, r: 1.9 },
    { bx: 6.5, by: 6.5, r: 1.85 },
  ];
  for (const b of berries) {
    ctx.beginPath();
    ctx.arc(b.bx, b.by, b.r, 0, Math.PI * 2);
    ctx.fillStyle = '#c83a44';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(b.bx - 0.6, b.by - 0.6, b.r * 0.35, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 232, 234, 0.8)';
    ctx.fill();
  }

  ctx.restore();
}

function drawFineFrostBranch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  len: number,
  depth: number,
  colorRgba: string,
  lineScale = 0.26
) {
  if (depth <= 0 || len < 2.4) return;
  const ex = x + Math.cos(angle) * len;
  const ey = y + Math.sin(angle) * len;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(ex, ey);
  ctx.strokeStyle = colorRgba;
  ctx.lineWidth = Math.max(0.35, depth * lineScale);
  ctx.stroke();

  const nextLen = len * (0.58 + Math.random() * 0.16);
  drawFineFrostBranch(
    ctx,
    ex,
    ey,
    angle + 0.48 + (Math.random() - 0.5) * 0.22,
    nextLen,
    depth - 1,
    colorRgba,
    lineScale
  );
  drawFineFrostBranch(
    ctx,
    ex,
    ey,
    angle - 0.48 + (Math.random() - 0.5) * 0.22,
    nextLen,
    depth - 1,
    colorRgba,
    lineScale
  );
}

function drawPineSprig(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  angle: number,
  length: number,
  needleColor: string,
  highlightColor: string
) {
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(angle);
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(length, 0);
  ctx.strokeStyle = needleColor;
  ctx.lineWidth = 0.9;
  ctx.stroke();

  const steps = Math.max(5, Math.floor(length / 3.4));
  for (let i = 1; i <= steps; i++) {
    const px = (i / steps) * length;
    const nLen = (3.5 + Math.sin((i / steps) * Math.PI) * 3.8) * (0.85 + Math.random() * 0.25);
    ctx.strokeStyle = i % 3 === 0 ? highlightColor : needleColor;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px + nLen * 0.55, -nLen * 0.85);
    ctx.moveTo(px, 0);
    ctx.lineTo(px + nLen * 0.55, nLen * 0.85);
    ctx.stroke();
  }
  ctx.restore();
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

// ─── Side Flank Ornaments (Left & Right of Input Box, rendered in bgCanvas) ───

function renderSideDecorations(
  variant: ChristmasVariant,
  bgCtx: CanvasRenderingContext2D,
  ctx: ThemeContext
) {
  const rc = ctx.rect;
  // Only render flanks when there's room around the input box
  if (rc.width < 220) return;

  const leftX = rc.left;
  const rightX = rc.left + rc.width;
  const topY = rc.top;
  const botY = rc.top + rc.height;
  const t = ctx.time;
  const sway = Math.sin(t * 1.55) * (1.8 + ctx.typingImpulse * 3.2) + ctx.wind * 1.6;

  bgCtx.save();

  if (variant === 'pine') {
    // ── Left Flank: Pine corner cluster + Ribbon Bow + Hanging Baubles + Mini Tree ──
    drawSidePineCluster(bgCtx, leftX + 2, topY + 12, -1, t);
    drawRibbonBow(bgCtx, leftX - 4, topY + 11, 0.92, -0.22);

    // Two swaying baubles hanging along the left outer edge
    drawBauble(
      bgCtx,
      leftX - 11,
      topY + 18,
      16,
      5.8,
      sway * 0.85,
      '#c8323e',
      '#fda4af',
      '248, 113, 113'
    );
    drawBauble(
      bgCtx,
      leftX - 24,
      topY + 14,
      28,
      4.6,
      sway * 1.15,
      '#d9a441',
      '#fef08a',
      '253, 224, 152'
    );

    // Classic lit mini Christmas tree standing beside the bottom-left flank
    if (leftX > 46) {
      drawMiniPineTree(bgCtx, leftX - 26, botY - 2, 0.95, t, 'classic');
      drawGiftBox(bgCtx, leftX - 42, botY - 1, 12, 10, '#991b27', '#f3d18c');
    }

    // ── Right Flank: Pine corner cluster + Bow + Candy Cane + Golden Bell + Bauble ──
    drawSidePineCluster(bgCtx, rightX - 2, topY + 12, 1, t);
    drawRibbonBow(bgCtx, rightX + 4, topY + 11, 0.92, 0.22);
    drawCandyCane(bgCtx, rightX + 16, topY + 18, 0.95, 0.24 + sway * 0.012);
    drawGoldenBell(bgCtx, rightX + 9, topY + 22, 0.88, -0.18 + sway * 0.025);
    drawBauble(
      bgCtx,
      rightX + 27,
      topY + 15,
      26,
      5.2,
      sway * 1.05,
      '#1e7a52',
      '#86efac',
      '134, 239, 172'
    );

    // Festive gift boxes resting beside bottom-right
    if (ctx.width - rightX > 48) {
      drawGiftBox(bgCtx, rightX + 20, botY - 1, 15, 13, '#175e42', '#f3d18c');
      drawGiftBox(bgCtx, rightX + 35, botY - 1, 11, 9, '#a62632', '#fef3c7');
    }
  } else if (variant === 'hearth') {
    // ── Left Flank: Hanging Velvet Stocking + Glowing Warm Lantern ──
    drawSidePineCluster(bgCtx, leftX + 2, topY + 14, -1, t);
    drawStocking(bgCtx, leftX - 14, topY + 16, 1.15, sway * 0.028);

    if (leftX > 48) {
      drawWarmLantern(bgCtx, leftX - 26, botY - 1, 1.08, t);
    }

    // ── Right Flank: Candy Cane + Bauble + Warm Gift Boxes ──
    drawSidePineCluster(bgCtx, rightX - 2, topY + 14, 1, t);
    drawCandyCane(bgCtx, rightX + 14, topY + 18, 1.15, 0.22 + sway * 0.012);
    drawBauble(
      bgCtx,
      rightX + 27,
      topY + 16,
      20,
      5.2,
      sway * 0.95,
      '#d97706',
      '#fde68a',
      '253, 186, 116'
    );

    if (ctx.width - rightX > 52) {
      drawGiftBox(bgCtx, rightX + 21, botY - 1, 16, 14, '#9a3412', '#fde68a');
      drawGiftBox(bgCtx, rightX + 36, botY - 1, 11, 9, '#b91c1c', '#fef3c7');
    }
  } else if (variant === 'starfall') {
    // ── Left Flank: Silver-Gold Crescent Moon + Hanging Crystal Snowflakes ──
    if (leftX > 46) {
      drawCrescentMoon(bgCtx, leftX - 24, topY + 18, 12.5, t);
    }
    // Hanging crystal snowflake ornament
    const flkX = leftX - 10 + sway * 0.9;
    const flkY = topY + 52;
    bgCtx.beginPath();
    bgCtx.moveTo(leftX - 10, topY + 16);
    bgCtx.lineTo(flkX, flkY - 7);
    bgCtx.strokeStyle = 'rgba(226, 240, 255, 0.42)';
    bgCtx.lineWidth = 0.7;
    bgCtx.stroke();
    drawCrystalSnowflake(bgCtx, flkX, flkY, 7.5, t * 0.4, '#e0f2fe', 0.85);

    // ── Right Flank: Translucent Crystal Starlight Tree + Hanging Star ──
    if (ctx.width - rightX > 48) {
      drawMiniPineTree(bgCtx, rightX + 26, botY - 2, 1.02, t, 'crystal');
    }
    drawBauble(
      bgCtx,
      rightX + 12,
      topY + 14,
      18,
      4.8,
      sway * 0.9,
      '#60a5fa',
      '#f0f9ff',
      '186, 230, 253'
    );
  } else {
    // ── Aurora: Left Nordic Snow-Pine Trio + Right Glowing Standing Reindeer & Pine ──
    if (leftX > 52) {
      drawMiniPineTree(bgCtx, leftX - 38, botY - 1, 0.72, t + 1.2, 'aurora');
      drawMiniPineTree(bgCtx, leftX - 20, botY - 1, 0.98, t, 'aurora');
    }
    // Hanging aurora crystal bauble on top-left corner
    drawBauble(
      bgCtx,
      leftX - 10,
      topY + 12,
      16,
      4.4,
      sway * 0.85,
      '#10b981',
      '#d1fae5',
      '110, 231, 183'
    );

    if (ctx.width - rightX > 56) {
      drawMiniPineTree(bgCtx, rightX + 42, botY - 1, 0.76, t + 0.6, 'aurora');
      drawStandingReindeer(bgCtx, rightX + 22, botY - 1, 1.0, t);
    }
  }

  bgCtx.restore();
}

// ─── Particle factories per variant (upgraded with crisp Starfall snow!) ──────

function createParticle(variant: ChristmasVariant, ctx: ThemeContext, randomY = false) {
  const w = ctx.width;
  const h = ctx.height;
  const topY = ctx.getSpawnTopY();
  const spanY = Math.max(120, h - topY);

  // Hearth rising warm embers (~36% of particles)
  if (variant === 'hearth' && Math.random() < 0.36) {
    const startY = randomY
      ? topY + Math.random() * spanY
      : ctx.rect.top + Math.random() * 52;
    const side = Math.random() < 0.5 ? -1 : 1;
    const spreadX =
      Math.random() < 0.75
        ? ctx.rect.left +
          ctx.rect.width * (side < 0 ? Math.random() * 0.22 : 0.78 + Math.random() * 0.22) +
          (Math.random() - 0.5) * 95
        : Math.random() * w;
    return {
      kind: 'ember',
      x: Math.max(8, Math.min(w - 8, spreadX)),
      y: startY,
      r: 0.8 + Math.random() * 1.5,
      alpha: 0.28 + Math.random() * 0.56,
      vy: -(0.3 + Math.random() * 0.48),
      phase: Math.random() * Math.PI * 2,
      swaySpeed: 0.02 + Math.random() * 0.025,
      swayAmp: 0.22 + Math.random() * 0.42,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.05 + Math.random() * 0.06,
      color: Math.random() < 0.65 ? '#fbbf24' : '#fb923c',
    };
  }

  const startY = randomY
    ? topY + Math.random() * spanY
    : topY + Math.random() * Math.min(28, ctx.fallHeight * 0.14);

  const roll = Math.random();

  // Bring the beloved crisp 6-point crystal snowflakes across all 4 variants!
  const crystalChance =
    variant === 'starfall' ? 0.28 : variant === 'pine' ? 0.18 : variant === 'aurora' ? 0.18 : 0.14;
  if (roll < crystalChance) {
    const color =
      variant === 'hearth'
        ? Math.random() < 0.6
          ? '#fff3db'
          : '#fde68a'
        : variant === 'aurora'
        ? Math.random() < 0.5
          ? '#d1fae5'
          : '#e0f2fe'
        : Math.random() < 0.72
        ? '#e8f4ff'
        : '#fde68a';
    return {
      kind: 'crystal',
      x: Math.random() * w,
      y: startY,
      r: 2.5 + Math.random() * (variant === 'starfall' ? 2.6 : 2.0),
      alpha: 0.28 + Math.random() * 0.48,
      vy: 0.26 + Math.random() * 0.34,
      rot: Math.random() * Math.PI,
      rotSpeed: (Math.random() - 0.5) * 0.02,
      phase: Math.random() * Math.PI * 2,
      swaySpeed: 0.01 + Math.random() * 0.012,
      swayAmp: 0.2 + Math.random() * 0.34,
      color,
    };
  }

  // Twinkling 4-point micro stars
  const starChance = crystalChance + (variant === 'starfall' ? 0.22 : 0.18);
  if (roll < starChance) {
    const auroraPalette = ['#a7f3d0', '#bae6fd', '#ddd6fe', '#fde68a'];
    const color =
      variant === 'aurora'
        ? auroraPalette[Math.floor(Math.random() * auroraPalette.length)]
        : variant === 'pine'
        ? Math.random() < 0.76
          ? '#fde68a'
          : '#e0f2fe'
        : variant === 'hearth'
        ? '#fde68a'
        : Math.random() < 0.55
        ? '#fde68a'
        : '#dbeafe';
    return {
      kind: 'star',
      x: Math.random() * w,
      y: startY,
      r: 1.7 + Math.random() * 1.9,
      alpha: 0.26 + Math.random() * 0.52,
      vy: 0.18 + Math.random() * 0.26,
      phase: Math.random() * Math.PI * 2,
      swaySpeed: 0.009 + Math.random() * 0.013,
      swayAmp: 0.14 + Math.random() * 0.26,
      twinkle: Math.random() * Math.PI * 2,
      twinkleSpeed: 0.045 + Math.random() * 0.055,
      color,
    };
  }

  // Fine soft winter snow
  const r = 0.75 + Math.random() * 1.55;
  return {
    kind: 'snow',
    x: Math.random() * w,
    y: startY,
    r,
    alpha: 0.2 + Math.random() * 0.62,
    vy: r * 0.3 + 0.22 + Math.random() * 0.32,
    phase: Math.random() * Math.PI * 2,
    swaySpeed: 0.009 + Math.random() * 0.014,
    swayAmp: 0.15 + Math.random() * 0.34,
  };
}

// ─── Aurora Curtain & Distant Sleigh (Aurora variant) ─────────────────────────

function drawAuroraCurtain(bgCtx: CanvasRenderingContext2D, ctx: ThemeContext) {
  const w = ctx.width;
  const topY = ctx.getSpawnTopY();
  const curtainH = Math.min(230, Math.max(105, ctx.fallHeight * 0.65));
  const baseOpacity = 0.072 + ctx.thinkingBoost * 0.048;

  bgCtx.save();
  bgCtx.globalCompositeOperation = 'lighter';

  const bands = [
    {
      yOff: 0.24,
      amp: 20,
      freq: 2.1,
      speed: 0.38,
      c0: `rgba(52, 211, 153, ${baseOpacity})`,
      c1: `rgba(56, 189, 248, ${baseOpacity * 0.78})`,
    },
    {
      yOff: 0.44,
      amp: 15,
      freq: 2.8,
      speed: -0.28,
      c0: `rgba(129, 140, 248, ${baseOpacity * 0.88})`,
      c1: `rgba(167, 243, 208, ${baseOpacity * 0.6})`,
    },
  ];

  for (const band of bands) {
    const segs = 28;
    const bandCenterY = topY + curtainH * band.yOff;
    const grad = bgCtx.createLinearGradient(0, bandCenterY - 48, 0, bandCenterY + 58);
    grad.addColorStop(0, 'rgba(0,0,0,0)');
    grad.addColorStop(0.38, band.c0);
    grad.addColorStop(0.72, band.c1);
    grad.addColorStop(1, 'rgba(0,0,0,0)');

    bgCtx.beginPath();
    for (let i = 0; i <= segs; i++) {
      const t = i / segs;
      const x = t * w;
      const wave =
        Math.sin(t * Math.PI * band.freq + ctx.time * band.speed) * band.amp +
        Math.cos(t * Math.PI * (band.freq * 1.9) - ctx.time * band.speed * 0.7) * (band.amp * 0.45);
      const y = bandCenterY - 40 + wave;
      if (i === 0) bgCtx.moveTo(x, y);
      else bgCtx.lineTo(x, y);
    }
    for (let i = segs; i >= 0; i--) {
      const t = i / segs;
      const x = t * w;
      const wave =
        Math.sin(t * Math.PI * band.freq + ctx.time * band.speed) * band.amp +
        Math.cos(t * Math.PI * (band.freq * 1.9) - ctx.time * band.speed * 0.7) * (band.amp * 0.45);
      const y = bandCenterY + 48 + wave * 0.7;
      bgCtx.lineTo(x, y);
    }
    bgCtx.closePath();
    bgCtx.fillStyle = grad;
    bgCtx.fill();
  }
  bgCtx.restore();
}

function drawDistantSleigh(
  bgCtx: CanvasRenderingContext2D,
  x: number,
  y: number,
  dir: number,
  alpha: number,
  time: number
) {
  if (alpha <= 0.005) return;
  bgCtx.save();
  bgCtx.translate(x, y);
  bgCtx.scale(dir * 0.92, 0.92);
  bgCtx.globalAlpha = alpha;

  bgCtx.strokeStyle = 'rgba(248, 232, 196, 0.9)';
  bgCtx.fillStyle = 'rgba(248, 232, 196, 0.82)';
  bgCtx.lineWidth = 1.2;
  bgCtx.lineCap = 'round';
  bgCtx.lineJoin = 'round';

  // Sleigh runner
  bgCtx.beginPath();
  bgCtx.moveTo(-24, 5);
  bgCtx.lineTo(-4, 5);
  bgCtx.quadraticCurveTo(0, 5, 1.5, 1.5);
  bgCtx.stroke();

  // Sleigh body
  bgCtx.beginPath();
  bgCtx.moveTo(-22, 4);
  bgCtx.lineTo(-19.5, -3.5);
  bgCtx.quadraticCurveTo(-12, -2, -6, -1);
  bgCtx.lineTo(-4, 4);
  bgCtx.closePath();
  bgCtx.fill();

  // Reins
  bgCtx.beginPath();
  bgCtx.moveTo(-6, -1);
  bgCtx.quadraticCurveTo(5, 1.2, 15, -1.5);
  bgCtx.lineTo(39, -2.5);
  bgCtx.strokeStyle = 'rgba(248, 232, 196, 0.5)';
  bgCtx.lineWidth = 0.7;
  bgCtx.stroke();

  // Three leaping reindeer
  const deerOffsets = [13, 26, 39];
  for (let d = 0; d < deerOffsets.length; d++) {
    const ox = deerOffsets[d];
    const bob = Math.sin(time * 7 + d * 1.4) * 1.8;
    bgCtx.save();
    bgCtx.translate(ox, -1 + bob);
    bgCtx.fillStyle = 'rgba(248, 232, 196, 0.88)';
    bgCtx.strokeStyle = 'rgba(248, 232, 196, 0.88)';
    bgCtx.lineWidth = 1.1;

    bgCtx.beginPath();
    bgCtx.ellipse(0, 0, 4.4, 1.8, -0.15, 0, Math.PI * 2);
    bgCtx.fill();

    bgCtx.beginPath();
    bgCtx.moveTo(2.8, -0.8);
    bgCtx.lineTo(5.6, -4.2);
    bgCtx.lineTo(7.4, -3.6);
    bgCtx.stroke();

    bgCtx.lineWidth = 0.7;
    bgCtx.beginPath();
    bgCtx.moveTo(5.2, -4.1);
    bgCtx.lineTo(4.6, -6.8);
    bgCtx.moveTo(5.6, -4.3);
    bgCtx.lineTo(6.6, -6.4);
    bgCtx.stroke();

    if (d === 2) {
      bgCtx.beginPath();
      bgCtx.arc(7.7, -3.6, 1.3, 0, Math.PI * 2);
      bgCtx.fillStyle = '#fca5a5';
      bgCtx.fill();
    }
    bgCtx.restore();
  }

  bgCtx.restore();
}

// ─── Top Edge Renderers ───────────────────────────────────────────────────────

function renderSnowRidge(
  topCtx: CanvasRenderingContext2D,
  startX: number,
  usableW: number,
  baseY: number,
  snowHeight: Float32Array,
  shadowRgba: string,
  stops: [string, string, string]
) {
  topCtx.beginPath();
  topCtx.moveTo(startX, baseY + 1.4);
  for (let i = 0; i < SNOW_COLS; i++) {
    const x = startX + (i / (SNOW_COLS - 1)) * usableW;
    const h = snowHeight[i];
    const overhang = h > 4.2 ? Math.min(1.5, (h - 4.2) * 0.32) : 0;
    topCtx.lineTo(x, baseY - h * 0.85 + overhang);
  }
  topCtx.lineTo(startX + usableW, baseY + 1.4);
  topCtx.closePath();
  topCtx.fillStyle = shadowRgba;
  topCtx.fill();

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

  const grad = topCtx.createLinearGradient(0, baseY - 11, 0, baseY + 2);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.62, stops[1]);
  grad.addColorStop(1, stops[2]);
  topCtx.fillStyle = grad;
  topCtx.fill();
}

function renderIcicles(
  topCtx: CanvasRenderingContext2D,
  startX: number,
  usableW: number,
  baseY: number,
  snowHeight: Float32Array,
  icicles: Array<{ t: number; len: number; width: number }>,
  topColor: string,
  tipColor: string
) {
  for (const ic of icicles) {
    const col = Math.floor(ic.t * (SNOW_COLS - 1));
    if (snowHeight[col] < 1.8) continue;
    const x = startX + ic.t * usableW;
    const len = ic.len * Math.min(1, snowHeight[col] / 5.0);
    topCtx.beginPath();
    topCtx.moveTo(x - ic.width * 0.5, baseY + 0.5);
    topCtx.lineTo(x + ic.width * 0.5, baseY + 0.5);
    topCtx.lineTo(x, baseY + len);
    topCtx.closePath();
    const ig = topCtx.createLinearGradient(x, baseY, x, baseY + len);
    ig.addColorStop(0, topColor);
    ig.addColorStop(1, tipColor);
    topCtx.fillStyle = ig;
    topCtx.fill();
  }
}

function renderFairyGarland(
  topCtx: CanvasRenderingContext2D,
  startX: number,
  usableW: number,
  baseY: number,
  ctx: ThemeContext,
  bulbs: Array<{ rgb: string; phase: number }>,
  sagBase = 8.2,
  bulbsPerScallop = 4
) {
  const sway = Math.sin(ctx.time * 1.4) * (0.7 + ctx.typingImpulse * 1.6) + ctx.wind * 0.8;
  const scallops = Math.max(3, Math.min(6, Math.round(usableW / 138)));
  const segW = usableW / scallops;
  const sag = sagBase + Math.abs(ctx.typingImpulse) * 1.5;

  topCtx.save();
  topCtx.beginPath();
  for (let s = 0; s < scallops; s++) {
    const x0 = startX + s * segW;
    const x1 = x0 + segW;
    const mx = (x0 + x1) * 0.5 + sway * 0.5;
    const my = baseY + sag;
    if (s === 0) topCtx.moveTo(x0, baseY + 0.6);
    topCtx.quadraticCurveTo(mx, my, x1, baseY + 0.6);
  }
  topCtx.strokeStyle = 'rgba(136, 156, 148, 0.44)';
  topCtx.lineWidth = 0.95;
  topCtx.stroke();

  const totalBulbs = scallops * bulbsPerScallop;
  for (let i = 0; i < totalBulbs; i++) {
    const s = Math.floor(i / bulbsPerScallop);
    const localIdx = i % bulbsPerScallop;
    const u = (localIdx + 0.5) / bulbsPerScallop;
    const x0 = startX + s * segW;
    const x1 = x0 + segW;
    const mx = (x0 + x1) * 0.5 + sway * 0.5;
    const my = baseY + sag;

    const inv = 1 - u;
    const bx = inv * inv * x0 + 2 * inv * u * mx + u * u * x1;
    const by = inv * inv * (baseY + 0.6) + 2 * inv * u * my + u * u * (baseY + 0.6) + 1.6;

    const bulbMeta = bulbs[i % bulbs.length];
    const waveSpeed = 1.7 + ctx.thinkingBoost * 2.5;
    const pulse =
      0.58 +
      0.42 *
        Math.sin(
          ctx.time * waveSpeed + bulbMeta.phase - i * (0.45 + ctx.thinkingBoost * 0.35)
        );
    drawGlowDot(topCtx, bx, by, 1.85, bulbMeta.rgb, pulse * (1 + ctx.typingImpulse * 0.14));
  }
  topCtx.restore();
}

function renderPineGarlandTopEdge(
  topCtx: CanvasRenderingContext2D,
  ctx: ThemeContext,
  state: any
) {
  const startX = ctx.topPadX + 14;
  const usableW = ctx.rect.width - 28;
  const baseY = ctx.topBaseY + 0.5;

  // 1) Fuller evergreen pine bough clusters along the top lip
  for (const bough of state.boughs) {
    const bx = startX + bough.t * usableW;
    const by = baseY - 1.2;
    const localSway = Math.sin(ctx.time * 1.6 + bough.phase) * 0.035 + ctx.typingImpulse * 0.04;

    topCtx.save();
    topCtx.translate(bx, by);
    topCtx.rotate(bough.angle + localSway);
    topCtx.lineCap = 'round';
    for (let n = 0; n < bough.needles.length; n++) {
      const nd = bough.needles[n];
      topCtx.beginPath();
      topCtx.moveTo(nd.ox, nd.oy);
      topCtx.lineTo(nd.ox + Math.cos(nd.a) * nd.len, nd.oy + Math.sin(nd.a) * nd.len);
      topCtx.strokeStyle = nd.color;
      topCtx.lineWidth = nd.w;
      topCtx.stroke();
    }
    topCtx.restore();
  }

  // 2) Soft physical snow dusting resting on top
  renderSnowRidge(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    'rgba(148, 178, 176, 0.44)',
    ['#fffdf9', '#eef4f1', '#c7dad4']
  );

  // 3) Holly berry clusters + tiny golden bell accents along the pine ridge
  for (const berry of state.berries) {
    const x = startX + berry.t * usableW;
    const col = Math.floor(berry.t * (SNOW_COLS - 1));
    const y = baseY - Math.min(3.8, state.snowHeight[col] * 0.6) - 0.8;
    for (const off of berry.offsets) {
      topCtx.beginPath();
      topCtx.arc(x + off.dx, y + off.dy, off.r, 0, Math.PI * 2);
      topCtx.fillStyle = 'rgba(202, 54, 64, 0.92)';
      topCtx.fill();
      topCtx.beginPath();
      topCtx.arc(x + off.dx - 0.5, y + off.dy - 0.5, off.r * 0.35, 0, Math.PI * 2);
      topCtx.fillStyle = 'rgba(255, 232, 234, 0.82)';
      topCtx.fill();
    }
  }

  // Subtle center twin golden bells on top edge
  const bellSway = Math.sin(ctx.time * 1.8) * 0.08 + ctx.typingImpulse * 0.1;
  const centerX = startX + usableW * 0.5;
  drawGoldenBell(topCtx, centerX - 3.5, baseY - 1, 0.62, 0.24 + bellSway);
  drawGoldenBell(topCtx, centerX + 3.5, baseY - 1, 0.62, -0.24 + bellSway);
  drawRibbonBow(topCtx, centerX, baseY - 2.5, 0.56, 0);

  // 4) Draped festive fairy-light garland
  renderFairyGarland(topCtx, startX, usableW, baseY, ctx, state.bulbs, 8.6, 4);
}

function renderHearthTopEdge(
  topCtx: CanvasRenderingContext2D,
  ctx: ThemeContext,
  state: any
) {
  const startX = ctx.topPadX + 14;
  const usableW = ctx.rect.width - 28;
  const baseY = ctx.topBaseY + 0.5;

  // 1) Warm-lit gingerbread cream icing snow lip
  renderSnowRidge(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    'rgba(186, 134, 92, 0.42)',
    ['#fff9ef', '#f7e6cf', '#dfbe96']
  );

  // 2) Scalloped cream icing drips along rim
  topCtx.save();
  topCtx.fillStyle = 'rgba(248, 232, 210, 0.68)';
  for (const drop of state.icingDrops) {
    const x = startX + drop.t * usableW;
    const col = Math.floor(drop.t * (SNOW_COLS - 1));
    if (state.snowHeight[col] < 1.3) continue;
    topCtx.beginPath();
    topCtx.moveTo(x - drop.w, baseY + 0.4);
    topCtx.quadraticCurveTo(x, baseY + drop.len, x + drop.w, baseY + 0.4);
    topCtx.closePath();
    topCtx.fill();
  }
  topCtx.restore();

  // 3) Warm amber fairy-light string draped gently under the icing
  renderFairyGarland(topCtx, startX, usableW, baseY, ctx, state.hearthBulbs, 7.2, 3);

  // 4) Cozy candle-star glow orbs along the ridge
  for (const orb of state.hearthOrbs) {
    const x = startX + orb.t * usableW;
    const col = Math.floor(orb.t * (SNOW_COLS - 1));
    const y = baseY - state.snowHeight[col] - 2.2;
    const flicker =
      0.7 +
      0.2 * Math.sin(ctx.time * orb.speed + orb.phase) +
      0.1 * Math.sin(ctx.time * orb.speed * 2.4 + orb.phase);
    const r = (9 + flicker * 4) * (1 + ctx.thinkingBoost * 0.25);

    const rg = topCtx.createRadialGradient(x, y, 0.4, x, y, r);
    rg.addColorStop(0, `rgba(253, 212, 138, ${0.46 * flicker})`);
    rg.addColorStop(0.55, `rgba(245, 158, 72, ${0.15 * flicker})`);
    rg.addColorStop(1, 'rgba(245, 158, 72, 0)');
    topCtx.fillStyle = rg;
    topCtx.beginPath();
    topCtx.arc(x, y, r, 0, Math.PI * 2);
    topCtx.fill();

    drawFourPointStar(topCtx, x, y, 2.8 + flicker * 0.8, '#fef3c7', 0.9 * flicker, 0);
  }
}

function renderStarfallTopEdge(
  topCtx: CanvasRenderingContext2D,
  ctx: ThemeContext,
  state: any
) {
  const startX = ctx.topPadX + 14;
  const usableW = ctx.rect.width - 28;
  const baseY = ctx.topBaseY + 0.5;

  // 1) Crystal icicles
  renderIcicles(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    state.icicles,
    'rgba(226, 240, 255, 0.58)',
    'rgba(196, 222, 255, 0.1)'
  );

  // 2) Sculpted midnight-silver snow ridge
  renderSnowRidge(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    'rgba(148, 178, 220, 0.48)',
    ['#ffffff', '#edf4ff', '#c6d8f2']
  );

  // 3) Hanging crystal star & mini-snowflake pendants along the top lip
  for (const p of state.pendants) {
    const x = startX + p.t * usableW;
    const swayX =
      Math.sin(ctx.time * 1.5 + p.phase) * (1.3 + ctx.typingImpulse * 2.4) + ctx.wind * 1.1;
    const endX = x + swayX;
    const endY = baseY + p.len;

    topCtx.beginPath();
    topCtx.moveTo(x, baseY + 0.5);
    topCtx.lineTo(endX, endY);
    topCtx.strokeStyle = 'rgba(226, 236, 252, 0.42)';
    topCtx.lineWidth = 0.7;
    topCtx.stroke();

    const twinkle = 0.58 + 0.42 * Math.sin(ctx.time * 2.4 + p.phase);
    const rg = topCtx.createRadialGradient(endX, endY, 0.3, endX, endY, 7.5);
    rg.addColorStop(0, `rgba(253, 230, 138, ${0.38 * twinkle})`);
    rg.addColorStop(1, 'rgba(253, 230, 138, 0)');
    topCtx.fillStyle = rg;
    topCtx.beginPath();
    topCtx.arc(endX, endY, 7.5, 0, Math.PI * 2);
    topCtx.fill();

    if (p.isSnowflake) {
      drawCrystalSnowflake(topCtx, endX, endY, p.starR + 0.8, ctx.time * 0.5 + p.phase, '#e0f2fe', 0.85);
    } else {
      drawFourPointStar(topCtx, endX, endY, p.starR, '#fef9c3', 0.78 + 0.22 * twinkle, 0);
    }
  }

  // 4) Micro starlight glints along the snow crest
  for (const g of state.crestGlints) {
    const col = Math.floor(g.t * (SNOW_COLS - 1));
    if (state.snowHeight[col] < 1.6) continue;
    const x = startX + g.t * usableW;
    const y = baseY - state.snowHeight[col];
    const pulse = Math.max(0, Math.sin(ctx.time * g.speed + g.phase));
    if (pulse > 0.3) {
      drawFourPointStar(topCtx, x, y, 1.8 + pulse * 1.6, '#ffffff', (pulse - 0.3) * 1.2, 0);
    }
  }
}

function renderAuroraTopEdge(
  topCtx: CanvasRenderingContext2D,
  ctx: ThemeContext,
  state: any
) {
  const startX = ctx.topPadX + 14;
  const usableW = ctx.rect.width - 28;
  const baseY = ctx.topBaseY + 0.5;

  // 1) Aurora-tinted icicles
  renderIcicles(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    state.icicles,
    'rgba(186, 246, 224, 0.55)',
    'rgba(165, 180, 252, 0.1)'
  );

  // 2) Arctic snow ridge catching emerald-violet aurora reflections
  renderSnowRidge(
    topCtx,
    startX,
    usableW,
    baseY,
    state.snowHeight,
    'rgba(116, 178, 176, 0.46)',
    ['#f5fffb', '#def7f2', '#b8d8e8']
  );

  // 3) Shifting aurora rim highlight along the snow crest
  const shift = 0.5 + 0.5 * Math.sin(ctx.time * 0.85);
  const rimGrad = topCtx.createLinearGradient(startX, baseY, startX + usableW, baseY);
  rimGrad.addColorStop(0, 'rgba(52, 211, 153, 0)');
  rimGrad.addColorStop(0.24 + shift * 0.12, 'rgba(110, 231, 183, 0.52)');
  rimGrad.addColorStop(0.62 - shift * 0.1, 'rgba(165, 180, 252, 0.44)');
  rimGrad.addColorStop(1, 'rgba(129, 140, 248, 0)');

  topCtx.beginPath();
  for (let i = 0; i < SNOW_COLS; i++) {
    const x = startX + (i / (SNOW_COLS - 1)) * usableW;
    const y = baseY - state.snowHeight[i];
    if (i === 0) topCtx.moveTo(x, y);
    else topCtx.lineTo(x, y);
  }
  topCtx.strokeStyle = rimGrad;
  topCtx.lineWidth = 1.45;
  topCtx.stroke();

  // 4) Delicate Nordic mint/ice micro fairy lights along the top rim
  renderFairyGarland(topCtx, startX, usableW, baseY, ctx, state.auroraBulbs, 6.8, 3);
}

// ─── Inner Edge Texture Renderers ─────────────────────────────────────────────

function renderVariantInnerTexture(
  variant: ChristmasVariant,
  innerCtx: CanvasRenderingContext2D,
  w: number,
  h: number
) {
  innerCtx.clearRect(0, 0, w, h);

  if (variant === 'pine') {
    const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.34, 2, w * 0.92, h * 0.44, w * 0.24);
    gR.addColorStop(0, 'rgba(248, 224, 172, 0.26)');
    gR.addColorStop(0.55, 'rgba(52, 148, 104, 0.14)');
    gR.addColorStop(1, 'rgba(52, 148, 104, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.03, h * 0.9, 2, w * 0.05, h * 0.86, w * 0.18);
    gL.addColorStop(0, 'rgba(248, 224, 172, 0.22)');
    gL.addColorStop(1, 'rgba(248, 224, 172, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 7; i++) {
      drawPineSprig(
        innerCtx,
        w - Math.random() * 62,
        Math.random() * 14,
        Math.PI * 0.62 + (Math.random() - 0.5) * 0.45,
        18 + Math.random() * 18,
        'rgba(110, 198, 152, 0.28)',
        'rgba(248, 228, 184, 0.24)'
      );
    }
    for (let i = 0; i < 5; i++) {
      drawPineSprig(
        innerCtx,
        Math.random() * 18,
        h - Math.random() * 14,
        -Math.PI * 0.24 + (Math.random() - 0.5) * 0.4,
        16 + Math.random() * 16,
        'rgba(110, 198, 152, 0.26)',
        'rgba(248, 228, 184, 0.22)'
      );
    }
    for (let i = 0; i < 20; i++) {
      const rightSide = Math.random() < 0.65;
      const x = rightSide ? w - Math.random() * (w * 0.2) : Math.random() * (w * 0.15);
      const y = Math.random() * h;
      drawFourPointStar(innerCtx, x, y, 1.5 + Math.random() * 1.9, '#fde68a', 0.16 + Math.random() * 0.24);
    }
    return;
  }

  if (variant === 'hearth') {
    const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.42, 2, w * 0.92, h * 0.48, w * 0.25);
    gR.addColorStop(0, 'rgba(253, 186, 116, 0.28)');
    gR.addColorStop(0.6, 'rgba(217, 119, 6, 0.1)');
    gR.addColorStop(1, 'rgba(217, 119, 6, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.03, h * 0.88, 2, w * 0.06, h * 0.85, w * 0.18);
    gL.addColorStop(0, 'rgba(253, 186, 116, 0.24)');
    gL.addColorStop(1, 'rgba(253, 186, 116, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 9; i++) {
      const x = w - Math.random() * (w * 0.18);
      const y = Math.random() * h;
      drawCrystalSnowflake(innerCtx, x, y, 3.4 + Math.random() * 3.8, Math.random() * Math.PI, 'rgba(254, 226, 182, 0.26)', 1);
    }
    for (let i = 0; i < 6; i++) {
      const x = Math.random() * (w * 0.13);
      const y = h - Math.random() * (h * 0.65);
      drawFourPointStar(innerCtx, x, y, 1.8 + Math.random() * 2.2, '#fde68a', 0.2 + Math.random() * 0.24);
    }
    return;
  }

  if (variant === 'starfall') {
    const gR = innerCtx.createRadialGradient(w * 0.97, h * 0.36, 2, w * 0.93, h * 0.44, w * 0.24);
    gR.addColorStop(0, 'rgba(220, 236, 255, 0.3)');
    gR.addColorStop(1, 'rgba(220, 236, 255, 0)');
    innerCtx.fillStyle = gR;
    innerCtx.fillRect(0, 0, w, h);

    const gL = innerCtx.createRadialGradient(w * 0.02, h * 0.9, 2, w * 0.05, h * 0.88, w * 0.16);
    gL.addColorStop(0, 'rgba(253, 230, 138, 0.2)');
    gL.addColorStop(1, 'rgba(253, 230, 138, 0)');
    innerCtx.fillStyle = gL;
    innerCtx.fillRect(0, 0, w, h);

    for (let i = 0; i < 11; i++) {
      drawFineFrostBranch(
        innerCtx,
        w - Math.random() * 82,
        Math.random() * 10,
        Math.PI * 0.58 + (Math.random() - 0.5) * 0.7,
        10 + Math.random() * 14,
        3,
        'rgba(226, 240, 255, 0.26)',
        0.25
      );
    }
    for (let i = 0; i < 14; i++) {
      const rightSide = Math.random() < 0.68;
      const x = rightSide ? w - Math.random() * (w * 0.2) : Math.random() * (w * 0.14);
      const y = Math.random() * h;
      drawFourPointStar(
        innerCtx,
        x,
        y,
        1.6 + Math.random() * 2.2,
        Math.random() < 0.5 ? '#fde68a' : '#e0f2fe',
        0.18 + Math.random() * 0.28
      );
    }
    return;
  }

  // aurora
  const gR = innerCtx.createRadialGradient(w * 0.96, h * 0.36, 2, w * 0.92, h * 0.46, w * 0.25);
  gR.addColorStop(0, 'rgba(110, 231, 183, 0.26)');
  gR.addColorStop(0.55, 'rgba(165, 180, 252, 0.14)');
  gR.addColorStop(1, 'rgba(165, 180, 252, 0)');
  innerCtx.fillStyle = gR;
  innerCtx.fillRect(0, 0, w, h);

  const gL = innerCtx.createRadialGradient(w * 0.03, h * 0.88, 2, w * 0.06, h * 0.86, w * 0.18);
  gL.addColorStop(0, 'rgba(165, 180, 252, 0.22)');
  gL.addColorStop(1, 'rgba(165, 180, 252, 0)');
  innerCtx.fillStyle = gL;
  innerCtx.fillRect(0, 0, w, h);

  for (let i = 0; i < 12; i++) {
    drawFineFrostBranch(
      innerCtx,
      w - Math.random() * 82,
      Math.random() * 10,
      Math.PI * 0.58 + (Math.random() - 0.5) * 0.72,
      10 + Math.random() * 15,
      3,
      i % 2 === 0 ? 'rgba(167, 243, 208, 0.26)' : 'rgba(199, 210, 254, 0.24)',
      0.24
    );
  }
  for (let i = 0; i < 6; i++) {
    drawFineFrostBranch(
      innerCtx,
      Math.random() * 18,
      h - Math.random() * 10,
      -Math.PI * 0.26 + (Math.random() - 0.5) * 0.7,
      9 + Math.random() * 13,
      3,
      'rgba(167, 243, 208, 0.24)',
      0.24
    );
  }
}

// ─── Main Theme Factory ───────────────────────────────────────────────────────

export function createChristmasTheme(variant: ChristmasVariant = 'pine'): ThemePlugin {
  const meta = CHRISTMAS_VARIANTS[variant] || CHRISTMAS_VARIANTS.pine;

  return {
    id: `christmas-${variant}`,
    name: meta.name,
    ambient: meta.ambient,
    rim: meta.rim,

    createState() {
      const snowHeight = new Float32Array(SNOW_COLS);
      const snowMaxProfile = new Float32Array(SNOW_COLS);

      const heightScale = variant === 'pine' ? 0.82 : variant === 'hearth' ? 0.76 : 0.98;
      for (let i = 0; i < SNOW_COLS; i++) {
        const t = i / (SNOW_COLS - 1);
        const edgeFade = Math.pow(Math.sin(t * Math.PI), 0.42);
        const wave =
          5.4 * heightScale +
          Math.sin(t * Math.PI * 2.2 - 0.4) * 1.9 * heightScale +
          Math.cos(t * Math.PI * 5.6 + 0.9) * 0.95 * heightScale +
          Math.sin(t * Math.PI * 10.8) * 0.38 * heightScale;
        snowMaxProfile[i] = Math.max(1.2, wave) * edgeFade;
        snowHeight[i] = snowMaxProfile[i] * 0.76;
      }

      const icicles = [0.12, 0.26, 0.44, 0.66, 0.84].map((s) => ({
        t: s + (Math.random() - 0.5) * 0.03,
        len: 4.5 + Math.random() * 5.5,
        width: 1.5 + Math.random() * 1.1,
      }));

      // Fuller pine boughs along the top edge (for 'pine')
      const boughSlots = [0.05, 0.13, 0.22, 0.31, 0.41, 0.5, 0.6, 0.7, 0.79, 0.88, 0.95];
      const pineGreens = [
        'rgba(34, 122, 82, 0.88)',
        'rgba(22, 96, 66, 0.9)',
        'rgba(58, 152, 104, 0.8)',
      ];
      const boughs = boughSlots.map((slot) => {
        const needles = [];
        for (let k = 0; k < 14; k++) {
          const spread = -Math.PI * 0.94 + (k / 13) * Math.PI * 0.88;
          needles.push({
            ox: (Math.random() - 0.5) * 12,
            oy: (Math.random() - 0.5) * 1.8,
            a: spread + (Math.random() - 0.5) * 0.18,
            len: 5.5 + Math.random() * 6.8,
            w: 0.85 + Math.random() * 0.55,
            color: pineGreens[k % pineGreens.length],
          });
        }
        return {
          t: slot + (Math.random() - 0.5) * 0.02,
          angle: (Math.random() - 0.5) * 0.12,
          phase: Math.random() * Math.PI * 2,
          needles,
        };
      });

      // Holly berry clusters (for 'pine')
      const berries = [0.14, 0.33, 0.68, 0.86].map((s) => ({
        t: s + (Math.random() - 0.5) * 0.02,
        offsets: [
          { dx: -1.8, dy: 0, r: 1.75 },
          { dx: 1.6, dy: -0.8, r: 1.65 },
          { dx: 0.1, dy: 1.4, r: 1.55 },
        ],
      }));

      // Fairy-light palettes
      const bulbColors = [
        '253, 224, 152', // champagne gold
        '248, 113, 113', // ruby red
        '110, 231, 183', // pine mint
        '253, 224, 152', // champagne gold
        '196, 226, 255', // ice frost
      ];
      const bulbs = Array.from({ length: 24 }, (_, idx) => ({
        rgb: bulbColors[idx % bulbColors.length],
        phase: Math.random() * Math.PI * 2,
      }));

      const hearthBulbColors = ['253, 212, 138', '251, 168, 86', '254, 240, 186'];
      const hearthBulbs = Array.from({ length: 18 }, (_, idx) => ({
        rgb: hearthBulbColors[idx % hearthBulbColors.length],
        phase: Math.random() * Math.PI * 2,
      }));

      const auroraBulbColors = ['167, 243, 208', '186, 230, 253', '199, 210, 254'];
      const auroraBulbs = Array.from({ length: 18 }, (_, idx) => ({
        rgb: auroraBulbColors[idx % auroraBulbColors.length],
        phase: Math.random() * Math.PI * 2,
      }));

      // Hearth icing scallops & warm glow orbs
      const icingDrops = [0.1, 0.21, 0.33, 0.46, 0.58, 0.71, 0.82, 0.9].map((s) => ({
        t: s + (Math.random() - 0.5) * 0.02,
        w: 3.8 + Math.random() * 3.2,
        len: 3.6 + Math.random() * 4.2,
      }));
      const hearthOrbs = [0.18, 0.5, 0.82].map((s) => ({
        t: s + (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2,
        speed: 2.2 + Math.random() * 1.4,
      }));

      // Starfall crystal star & snowflake pendants
      const pendants = [0.16, 0.34, 0.52, 0.7, 0.86].map((s, idx) => ({
        t: s + (Math.random() - 0.5) * 0.025,
        len: 8 + (idx % 2 === 0 ? 5.5 : 1.5) + Math.random() * 3.5,
        starR: 2.5 + Math.random() * 1.1,
        phase: Math.random() * Math.PI * 2,
        isSnowflake: idx % 2 === 1,
      }));
      const crestGlints = Array.from({ length: 12 }, (_, idx) => ({
        t: 0.07 + (idx / 11) * 0.86 + (Math.random() - 0.5) * 0.03,
        phase: Math.random() * Math.PI * 2,
        speed: 1.6 + Math.random() * 1.8,
      }));

      return {
        particles: [] as any[],
        microPuffs: [] as any[],
        snowHeight,
        snowMaxProfile,
        icicles,
        boughs,
        berries,
        bulbs,
        hearthBulbs,
        auroraBulbs,
        icingDrops,
        hearthOrbs,
        pendants,
        crestGlints,
        sleigh: {
          active: false,
          x: -80,
          y: 80,
          dir: 1,
          speed: 1.15,
          cooldown: 1.4,
          trail: [] as Array<{ x: number; y: number; alpha: number; r: number }>,
        },
      };
    },

    init(ctx: ThemeContext, state: any) {
      state.particles = [];
      state.microPuffs = [];
      const baseCount = variant === 'starfall' ? 112 : 102;
      const n = Math.max(14, Math.round(baseCount * ctx.densityScale));
      for (let i = 0; i < n; i++) state.particles.push(createParticle(variant, ctx, true));
    },

    onSyncParticleCount(ctx: ThemeContext, state: any) {
      const baseCount = variant === 'starfall' ? 112 : 102;
      const n = Math.max(14, Math.round(baseCount * ctx.densityScale));
      while (state.particles.length < n) state.particles.push(createParticle(variant, ctx, true));
      if (state.particles.length > n + 14) state.particles.length = n;
    },

    onFallHeightChange(ctx: ThemeContext, state: any) {
      const topY = ctx.getSpawnTopY();
      for (const p of state.particles) {
        if (p.kind !== 'ember' && p.y < topY) {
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
        if (state.snowHeight[col] > 1.2) {
          state.snowHeight[col] = Math.max(0.4, state.snowHeight[col] - 0.14);
        }
        const puffColor =
          variant === 'hearth'
            ? '253, 200, 118'
            : variant === 'aurora'
            ? '167, 243, 208'
            : variant === 'pine' && Math.random() < 0.45
            ? '253, 230, 138'
            : '232, 244, 255';
        state.microPuffs.push({
          x: ctx.topPadX + x,
          y: ctx.topBaseY - state.snowHeight[col],
          vx: (Math.random() - 0.5) * 1.3 + ctx.baseWind * 0.5,
          vy: -(0.65 + Math.random() * 1.15),
          r: 0.75 + Math.random() * 0.95,
          alpha: 0.82,
          rgb: puffColor,
          floatUp: variant === 'hearth',
        });
      }
    },

    onResetTopEdge(_ctx: ThemeContext, state: any) {
      state.snowHeight.fill(0);
      if (variant === 'aurora') {
        state.sleigh.active = false;
        state.sleigh.cooldown = 0.8;
      }
      return '圣诞顶边积雪已重置，正在重新飘落...';
    },

    update(ctx: ThemeContext, state: any, dt: number) {
      const w = ctx.width;
      const h = ctx.height;
      const shellRect = ctx.rect;
      const topY = ctx.getSpawnTopY();

      for (let i = state.particles.length - 1; i >= 0; i--) {
        const p = state.particles[i];
        p.phase += p.swaySpeed;
        if (p.twinkle !== undefined) p.twinkle += p.twinkleSpeed;
        if (p.rot !== undefined) p.rot += p.rotSpeed;

        p.x += Math.sin(p.phase) * p.swayAmp + ctx.wind * (p.kind === 'ember' ? 0.45 : 1);
        p.y += p.vy * ctx.speedMult;

        if (p.x > w + 12) p.x = -12;
        if (p.x < -12) p.x = w + 12;

        if (p.kind === 'ember') {
          if (p.y < topY - 10) {
            state.particles[i] = createParticle(variant, ctx, false);
          }
          continue;
        }

        if (
          p.x >= shellRect.left + 12 &&
          p.x <= shellRect.left + shellRect.width - 12 &&
          p.y >= shellRect.top - 4 &&
          p.y <= shellRect.top + 6
        ) {
          if (p.kind === 'snow' || p.kind === 'crystal') {
            addSnowAt(ctx, state, p.x, (p.r || 1) * 0.11);
          }
          state.particles[i] = createParticle(variant, ctx, false);
          continue;
        }

        if (p.y > h + 12) {
          state.particles[i] = createParticle(variant, ctx, false);
        }
      }

      if (variant === 'aurora') {
        const s = state.sleigh;
        if (!s.active) {
          s.cooldown -= dt * (1 + ctx.thinkingBoost * 2.5);
          if (s.cooldown <= 0) {
            s.active = true;
            s.dir = ctx.baseWind >= 0 ? 1 : -1;
            s.x = s.dir > 0 ? -70 : w + 70;
            s.y = topY + Math.min(96, Math.max(48, ctx.fallHeight * 0.34));
            s.speed = 1.15 + Math.random() * 0.45;
            s.trail = [];
          }
        } else {
          s.x += s.dir * s.speed * (1 + ctx.thinkingBoost * 0.65);
          s.y += Math.sin(ctx.time * 1.4) * 0.16;

          if (Math.random() < 0.5) {
            s.trail.push({
              x: s.x - s.dir * 20 + (Math.random() - 0.5) * 4,
              y: s.y + 2 + (Math.random() - 0.5) * 4,
              alpha: 0.65,
              r: 0.8 + Math.random() * 0.95,
            });
          }

          if ((s.dir > 0 && s.x > w + 95) || (s.dir < 0 && s.x < -95)) {
            s.active = false;
            s.cooldown = 14 + Math.random() * 8;
          }
        }

        for (let i = s.trail.length - 1; i >= 0; i--) {
          const tr = s.trail[i];
          tr.y += 0.14;
          tr.alpha -= 0.013;
          if (tr.alpha <= 0) s.trail.splice(i, 1);
        }
      }
    },

    renderBg(bgCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
      if (variant === 'aurora') {
        drawAuroraCurtain(bgCtx, ctx);

        const s = state.sleigh;
        for (const tr of s.trail) {
          const drawA = ctx.getFadeAlpha(tr.y, tr.alpha);
          if (drawA <= 0.005) continue;
          bgCtx.beginPath();
          bgCtx.arc(tr.x, tr.y, tr.r, 0, Math.PI * 2);
          bgCtx.fillStyle = `rgba(253, 230, 138, ${drawA})`;
          bgCtx.fill();
        }
        if (s.active) {
          const edgeFade = Math.min(1, Math.min(s.x + 55, ctx.width - s.x + 55) / 140);
          const sleighAlpha = ctx.getFadeAlpha(s.y, 0.5 * Math.max(0, edgeFade));
          drawDistantSleigh(bgCtx, s.x, s.y, s.dir, sleighAlpha, ctx.time);
        }
      }

      // Falling snow, crystal flakes, stars & rising embers
      for (const p of state.particles) {
        const baseA =
          p.twinkle !== undefined ? p.alpha * (0.52 + 0.48 * Math.sin(p.twinkle)) : p.alpha;
        const drawAlpha = ctx.getFadeAlpha(p.y, baseA);
        if (drawAlpha <= 0.005) continue;

        if (p.kind === 'crystal') {
          drawCrystalSnowflake(bgCtx, p.x, p.y, p.r, p.rot, p.color, drawAlpha);
        } else if (p.kind === 'star') {
          drawFourPointStar(bgCtx, p.x, p.y, p.r, p.color, drawAlpha);
        } else if (p.kind === 'ember') {
          const rg = bgCtx.createRadialGradient(p.x, p.y, 0.2, p.x, p.y, p.r * 3.4);
          rg.addColorStop(0, `rgba(253, 224, 152, ${drawAlpha})`);
          rg.addColorStop(0.5, `rgba(251, 146, 60, ${drawAlpha * 0.38})`);
          rg.addColorStop(1, 'rgba(251, 146, 60, 0)');
          bgCtx.fillStyle = rg;
          bgCtx.beginPath();
          bgCtx.arc(p.x, p.y, p.r * 3.4, 0, Math.PI * 2);
          bgCtx.fill();
        } else {
          bgCtx.beginPath();
          bgCtx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          bgCtx.fillStyle =
            variant === 'hearth'
              ? `rgba(255, 246, 232, ${drawAlpha})`
              : `rgba(232, 244, 255, ${drawAlpha})`;
          bgCtx.fill();
        }
      }

      // Rich left & right side ornaments framing the input box (clipped outside input interior)
      renderSideDecorations(variant, bgCtx, ctx);
    },

    renderTopEdge(topCtx: CanvasRenderingContext2D, ctx: ThemeContext, state: any) {
      if (variant === 'pine') {
        renderPineGarlandTopEdge(topCtx, ctx, state);
      } else if (variant === 'hearth') {
        renderHearthTopEdge(topCtx, ctx, state);
      } else if (variant === 'starfall') {
        renderStarfallTopEdge(topCtx, ctx, state);
      } else {
        renderAuroraTopEdge(topCtx, ctx, state);
      }

      for (let i = state.microPuffs.length - 1; i >= 0; i--) {
        const d = state.microPuffs[i];
        d.x += d.vx;
        d.y += d.vy;
        d.vy += d.floatUp ? -0.015 : 0.048;
        d.alpha -= 0.028;
        if (d.alpha <= 0) {
          state.microPuffs.splice(i, 1);
          continue;
        }
        topCtx.beginPath();
        topCtx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
        topCtx.fillStyle = `rgba(${d.rgb}, ${d.alpha})`;
        topCtx.fill();
      }
    },

    renderInnerTexture(innerCtx: CanvasRenderingContext2D, w: number, h: number) {
      renderVariantInnerTexture(variant, innerCtx, w, h);
    },
  };
}

export const CHRISTMAS_THEMES: Record<ChristmasVariant, ThemePlugin> = {
  pine: createChristmasTheme('pine'),
  hearth: createChristmasTheme('hearth'),
  starfall: createChristmasTheme('starfall'),
  aurora: createChristmasTheme('aurora'),
};

export const christmasTheme: ThemePlugin = CHRISTMAS_THEMES.pine;
export const ChristmasTheme = christmasTheme;
export default christmasTheme;
