import type { ThemePlugin, ThemeContext, AgentState, EngineConfig } from '../themes/types';

export interface EngineOptions extends Partial<EngineConfig> {
  theme: ThemePlugin;
}

export class SeasonsEngine {
  private target: HTMLElement;
  private theme: ThemePlugin;
  private themeState: any;
  public ctx: ThemeContext;

  private ambientEl: HTMLDivElement;
  private bgCanvas: HTMLCanvasElement;
  private bgCtx: CanvasRenderingContext2D;
  private topCanvas: HTMLCanvasElement;
  private topCtx: CanvasRenderingContext2D;
  private innerCanvas: HTMLCanvasElement;
  private innerCtx: CanvasRenderingContext2D;
  private topRimEl: HTMLDivElement;

  private rafId: number | null = null;
  private resizeObserver: ResizeObserver;
  private isThinking = false;
  private isEnabled = true;
  private lastHover = 0;

  private readonly topPadX = 16;
  private readonly topBaseY = 40;
  private readonly topHeight = 76;

  constructor(target: HTMLElement, options: EngineOptions) {
    this.target = target;
    this.theme = options.theme;

    // 1. 背景季节微光层（高 z-index + pointer-events: none，避免被宿主不透明背景遮挡）
    this.ambientEl = document.createElement('div');
    this.ambientEl.dataset.fourSeasons = 'ambient';
    this.ambientEl.style.cssText = `
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 2147482000;
      transition: background 0.85s cubic-bezier(0.22, 1, 0.36, 1);
    `;
    document.body.appendChild(this.ambientEl);

    // 2. 全屏背景微粒子 + 夏雨微闪电画布（渲染时自动挖空输入框区域，既可见又不遮挡输入文字）
    this.bgCanvas = document.createElement('canvas');
    this.bgCanvas.dataset.fourSeasons = 'bg';
    this.bgCanvas.style.cssText = `
      position: fixed;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      z-index: 2147482001;
    `;
    document.body.appendChild(this.bgCanvas);
    this.bgCtx = this.bgCanvas.getContext('2d')!;

    // 3. 顶部极微弱边缘内反射
    this.topRimEl = document.createElement('div');
    this.topRimEl.dataset.fourSeasons = 'rim';
    this.topRimEl.style.cssText = `
      position: fixed;
      height: 14px;
      pointer-events: none;
      z-index: 2147482002;
      border-radius: 22px 22px 0 0;
      transition: background 0.5s ease;
    `;
    document.body.appendChild(this.topRimEl);

    // 4. 内壁边缘质感画布（screen 混合 + 径向遮罩保护中央文字区）
    this.innerCanvas = document.createElement('canvas');
    this.innerCanvas.dataset.fourSeasons = 'inner';
    this.innerCanvas.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 2147482003;
      mix-blend-mode: screen;
      opacity: ${options.textureOpacity ?? 0.78};
      -webkit-mask-image: radial-gradient(ellipse 68% 62% at 50% 48%, transparent 45%, rgba(0, 0, 0, 0.48) 75%, black 100%);
      mask-image: radial-gradient(ellipse 68% 62% at 50% 48%, transparent 45%, rgba(0, 0, 0, 0.48) 75%, black 100%);
      transition: opacity 0.35s ease;
    `;
    document.body.appendChild(this.innerCanvas);
    this.innerCtx = this.innerCanvas.getContext('2d')!;

    // 5. 顶边物理交互画布
    this.topCanvas = document.createElement('canvas');
    this.topCanvas.dataset.fourSeasons = 'top';
    this.topCanvas.style.cssText = `
      position: fixed;
      pointer-events: none;
      z-index: 2147482004;
    `;
    document.body.appendChild(this.topCanvas);
    this.topCtx = this.topCanvas.getContext('2d')!;

    const r = this.target.getBoundingClientRect();
    const self = this;

    this.ctx = {
      rect: { left: r.left, top: r.top, width: r.width || 760, height: r.height || 100 },
      width: window.innerWidth,
      height: window.innerHeight,
      topPadX: this.topPadX,
      topBaseY: this.topBaseY,
      topHeight: this.topHeight,
      densityScale: options.densityScale ?? 1.0,
      baseWind: options.baseWind ?? 0.3,
      textureOpacity: options.textureOpacity ?? 0.78,
      fallHeight: options.fallHeight ?? 280,
      time: 0,
      wind: options.baseWind ?? 0.3,
      speedMult: 1,
      thinkingBoost: 0,
      typingImpulse: 0,
      getSpawnTopY() {
        return Math.max(0, self.ctx.rect.top - self.ctx.fallHeight);
      },
      getFadeAlpha(y: number, baseAlpha: number) {
        const topY = self.ctx.getSpawnTopY();
        const fadeRange = Math.max(55, self.ctx.fallHeight * 0.48);
        const t = Math.max(0, Math.min(1, (y - topY) / fadeRange));
        const smooth = t * t * (3 - 2 * t);
        return baseAlpha * smooth;
      },
    };

    this.syncLayout();
    this.initTheme(this.theme);

    this.resizeObserver = new ResizeObserver(() => this.syncLayout());
    this.resizeObserver.observe(this.target);
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('scroll', this.handleResize, { passive: true });
    window.addEventListener('mousemove', this.handleMouseMove, { passive: true });
    document.addEventListener('visibilitychange', this.handleVisibility);
  }

  private handleResize = () => {
    this.syncLayout();
  };

  private handleMouseMove = (e: MouseEvent) => {
    const now = performance.now();
    if (now - this.lastHover < 95) return;
    const r = this.ctx.rect;
    const nearTop =
      e.clientX >= r.left &&
      e.clientX <= r.left + r.width &&
      Math.abs(e.clientY - r.top) < 24;
    if (nearTop) {
      this.lastHover = now;
      this.triggerTopBreeze(e.clientX, 1.15);
    }
  };

  private handleVisibility = () => {
    if (document.hidden || !this.isEnabled) {
      this.stop();
    } else {
      this.start();
    }
  };

  public setTarget(newTarget: HTMLElement) {
    if (this.target === newTarget) return;
    this.resizeObserver.unobserve(this.target);
    this.target = newTarget;
    this.resizeObserver.observe(this.target);
    this.syncLayout();
  }

  public syncLayout() {
    const dpr = window.devicePixelRatio || 1;
    const r = this.target.getBoundingClientRect();
    const w = window.innerWidth;
    const h = window.innerHeight;
    const targetVisible =
      this.target.isConnected && r.width >= 120 && r.height >= 24 && r.bottom > 0 && r.top < h;

    const shellDisplay = this.isEnabled && targetVisible ? '' : 'none';
    this.topRimEl.style.display = shellDisplay;
    this.innerCanvas.style.display = shellDisplay;
    this.topCanvas.style.display = shellDisplay;

    this.ctx.rect = targetVisible
      ? { left: r.left, top: r.top, width: r.width, height: r.height }
      : { left: (w - 760) / 2, top: h - 140, width: 760, height: 100 };
    this.ctx.width = w;
    this.ctx.height = h;

    // 同步全屏粒子画布
    this.bgCanvas.width = Math.round(w * dpr);
    this.bgCanvas.height = Math.round(h * dpr);
    this.bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 同步顶边物理画布
    const topW = r.width + this.topPadX * 2;
    this.topCanvas.style.left = `${r.left - this.topPadX}px`;
    this.topCanvas.style.top = `${r.top - this.topBaseY}px`;
    this.topCanvas.style.width = `${topW}px`;
    this.topCanvas.style.height = `${this.topHeight}px`;
    this.topCanvas.width = Math.max(1, Math.round(topW * dpr));
    this.topCanvas.height = Math.round(this.topHeight * dpr);
    this.topCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // 同步内壁纹理画布（内缩 1px 贴合内层圆角盒）
    const innerW = Math.max(1, r.width - 2);
    const innerH = Math.max(1, r.height - 2);
    const radius = getComputedStyle(this.target).borderRadius || '23px';
    const numRadius = Math.max(0, parseFloat(radius) - 1);

    this.topRimEl.style.left = `${r.left + 1}px`;
    this.topRimEl.style.top = `${r.top + 1}px`;
    this.topRimEl.style.width = `${innerW}px`;
    this.topRimEl.style.borderRadius = `${numRadius}px ${numRadius}px 0 0`;

    this.innerCanvas.style.left = `${r.left + 1}px`;
    this.innerCanvas.style.top = `${r.top + 1}px`;
    this.innerCanvas.style.width = `${innerW}px`;
    this.innerCanvas.style.height = `${innerH}px`;
    this.innerCanvas.style.borderRadius = `${numRadius}px`;
    this.innerCanvas.width = Math.round(innerW * dpr);
    this.innerCanvas.height = Math.round(innerH * dpr);
    this.innerCtx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (this.theme && typeof this.theme.renderInnerTexture === 'function') {
      this.theme.renderInnerTexture(this.innerCtx, innerW, innerH);
    }
  }

  private initTheme(theme: ThemePlugin) {
    this.theme = theme;
    this.themeState = theme.createState();
    this.ambientEl.style.background = theme.ambient;
    this.topRimEl.style.background = theme.rim;
    theme.init(this.ctx, this.themeState);

    const innerW = Math.max(1, this.ctx.rect.width - 2);
    const innerH = Math.max(1, this.ctx.rect.height - 2);
    if (typeof theme.renderInnerTexture === 'function') {
      theme.renderInnerTexture(this.innerCtx, innerW, innerH);
    }
  }

  public setTheme(theme: ThemePlugin) {
    this.initTheme(theme);
  }

  public getOptions(): EngineConfig {
    return {
      densityScale: this.ctx.densityScale,
      baseWind: this.ctx.baseWind,
      textureOpacity: this.ctx.textureOpacity,
      fallHeight: this.ctx.fallHeight,
    };
  }

  public updateOptions(opts: Partial<EngineConfig>) {
    if (opts.densityScale !== undefined) {
      this.ctx.densityScale = opts.densityScale;
      this.theme.onSyncParticleCount?.(this.ctx, this.themeState);
    }
    if (opts.baseWind !== undefined) {
      this.ctx.baseWind = opts.baseWind;
    }
    if (opts.textureOpacity !== undefined) {
      this.ctx.textureOpacity = opts.textureOpacity;
      this.innerCanvas.style.opacity = String(opts.textureOpacity);
    }
    if (opts.fallHeight !== undefined) {
      this.ctx.fallHeight = opts.fallHeight;
      this.theme.onFallHeightChange?.(this.ctx, this.themeState);
    }
  }

  public triggerTopBreeze(clientX: number | null = null, strength = 1) {
    this.ctx.typingImpulse = Math.min(1.6, this.ctx.typingImpulse + 0.65 * strength);
    this.theme.onTriggerBreeze?.(this.ctx, this.themeState, clientX, strength);
  }

  public notifyTyping() {
    this.syncLayout();
    this.triggerTopBreeze(null, 0.8);
  }

  public resetTopEdge(): string {
    const msg = this.theme.onResetTopEdge?.(this.ctx, this.themeState);
    return msg || '已重置顶边效果';
  }

  public setAgentState(agentState: AgentState) {
    this.isThinking = agentState === 'thinking';
  }

  public start() {
    if (this.rafId !== null) return;
    const loop = () => {
      // 实时追踪输入框位置/尺寸变化（处理侧边栏展开、滚动、输入换行等位移）
      if (this.target.isConnected) {
        const tr = this.target.getBoundingClientRect();
        const cur = this.ctx.rect;
        if (
          tr.width >= 120 &&
          tr.height >= 24 &&
          (Math.abs(tr.left - cur.left) > 0.5 ||
            Math.abs(tr.top - cur.top) > 0.5 ||
            Math.abs(tr.width - cur.width) > 0.5 ||
            Math.abs(tr.height - cur.height) > 0.5)
        ) {
          this.syncLayout();
        }
      }

      this.ctx.time += 0.016;
      const targetBoost = this.isThinking ? 1 : 0;
      this.ctx.thinkingBoost += (targetBoost - this.ctx.thinkingBoost) * 0.04;
      this.ctx.typingImpulse *= 0.92;

      this.ctx.wind =
        this.ctx.baseWind +
        this.ctx.thinkingBoost * (this.ctx.baseWind >= 0 ? 1.5 : -1.5);
      this.ctx.speedMult = 1 + this.ctx.thinkingBoost * 0.85;

      this.bgCtx.clearRect(0, 0, this.ctx.width, this.ctx.height);
      this.theme.update(this.ctx, this.themeState, 0.016);

      // 挖空输入框内部区域，防止高 z-index 背景粒子遮挡输入框内的文字
      this.bgCtx.save();
      this.bgCtx.beginPath();
      this.bgCtx.rect(0, 0, this.ctx.width, this.ctx.height);
      const rc = this.ctx.rect;
      this.bgCtx.rect(rc.left + 2, rc.top + 2, Math.max(0, rc.width - 4), Math.max(0, rc.height - 4));
      this.bgCtx.clip('evenodd');
      this.theme.renderBg(this.bgCtx, this.ctx, this.themeState);
      this.bgCtx.restore();

      const topW = this.ctx.rect.width + this.topPadX * 2;
      this.topCtx.clearRect(0, 0, topW, this.topHeight);
      this.theme.renderTopEdge(this.topCtx, this.ctx, this.themeState);

      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stop() {
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public setEnabled(enabled: boolean) {
    this.isEnabled = enabled;
    const display = enabled ? '' : 'none';
    this.ambientEl.style.display = display;
    this.bgCanvas.style.display = display;
    this.topRimEl.style.display = display;
    this.innerCanvas.style.display = display;
    this.topCanvas.style.display = display;
    if (enabled) {
      this.syncLayout();
      this.start();
    } else {
      this.stop();
    }
  }

  public destroy() {
    this.stop();
    this.resizeObserver.disconnect();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('scroll', this.handleResize);
    window.removeEventListener('mousemove', this.handleMouseMove);
    document.removeEventListener('visibilitychange', this.handleVisibility);
    this.ambientEl.remove();
    this.bgCanvas.remove();
    this.topRimEl.remove();
    this.innerCanvas.remove();
    this.topCanvas.remove();
  }
}

export default SeasonsEngine;
