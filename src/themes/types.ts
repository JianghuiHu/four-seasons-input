export type AgentState = 'idle' | 'thinking' | 'error' | 'done';

export interface EngineConfig {
  densityScale: number;    // 0.3 ~ 1.8
  baseWind: number;        // -1.8 ~ 1.8
  textureOpacity: number;  // 0 ~ 1.0
  fallHeight: number;      // 110 ~ 560
}

export interface ThemeContext extends EngineConfig {
  rect: { left: number; top: number; width: number; height: number };
  width: number;
  height: number;
  topPadX: number;
  topBaseY: number;
  topHeight: number;
  time: number;
  wind: number;
  speedMult: number;
  thinkingBoost: number;
  typingImpulse: number;
  getSpawnTopY(): number;
  getFadeAlpha(y: number, baseAlpha: number): number;
}

export interface ThemePlugin {
  id: string;
  name: string;
  ambient: string;
  rim: string;
  createState(): any;
  init(ctx: ThemeContext, state: any): void;
  update(ctx: ThemeContext, state: any, dt: number): void;
  renderBg(c: CanvasRenderingContext2D, ctx: ThemeContext, state: any): void;
  renderTopEdge(c: CanvasRenderingContext2D, ctx: ThemeContext, state: any): void;
  renderInnerTexture(c: CanvasRenderingContext2D, w: number, h: number): void;
  onSyncParticleCount?(ctx: ThemeContext, state: any): void;
  onFallHeightChange?(ctx: ThemeContext, state: any): void;
  onTriggerBreeze?(ctx: ThemeContext, state: any, clientX: number | null, strength: number): void;
  onResetTopEdge?(ctx: ThemeContext, state: any): string | void;
}
