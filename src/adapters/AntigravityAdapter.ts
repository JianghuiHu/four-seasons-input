import { SeasonsEngine } from '../core/Engine';
import type { EngineConfig, ThemePlugin } from '../themes/types';
import { BUILTIN_THEMES, CHRISTMAS_THEMES, type ChristmasVariant } from '../index';
import {
  createControlPanel,
  loadSavedPrefs,
  type ControlPanelHandle,
} from './ControlPanel';

export type SeasonKey = keyof typeof BUILTIN_THEMES;

export interface AntigravityMountOptions extends Partial<EngineConfig> {
  /** 指定季节/主题，默认优先读取本地记忆，否则按当前日期自动匹配（12/20-12/26 自动启用圣诞限定） */
  season?: SeasonKey | 'auto';
  /** 圣诞主题子氛围：'pine' | 'hearth' | 'starfall' | 'aurora' */
  christmasVariant?: ChristmasVariant;
  /** 自定义输入框容器选择器 */
  selector?: string;
  /** 是否显示可操控悬浮按钮与参数面板，默认 true */
  showControls?: boolean;
}

const DEFAULT_SELECTORS = [
  '#inputOuterShell',
  '.input-outer-shell',
  '[data-testid="chat-input-container"]',
  '[data-testid="composer-background"]',
  '[data-testid*="composer"]',
  '[data-testid*="chat-input"]',
  'form:has(textarea)',
  'form:has([contenteditable="true"])',
  '.chat-input-container',
  '.composer-container',
  '.input-area',
];

const NATIVE_SNOW_STYLE_ID = 'four-seasons-hide-native-snow-style';

export function detectSeasonByMonth(date = new Date()): SeasonKey {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  if (m === 12 && d >= 20 && d <= 26) return 'christmas';
  if (m >= 3 && m <= 5) return 'spring';
  if (m >= 6 && m <= 8) return 'summer';
  if (m >= 9 && m <= 11) return 'autumn';
  return 'winter';
}

function resolveTheme(season: SeasonKey, christmasVariant: ChristmasVariant): ThemePlugin {
  if (season === 'christmas') {
    return CHRISTMAS_THEMES[christmasVariant] || CHRISTMAS_THEMES.pine;
  }
  return BUILTIN_THEMES[season];
}

function isVisibleInputRect(rect: DOMRect): boolean {
  return (
    rect.width >= 200 &&
    rect.height >= 28 &&
    rect.height <= 420 &&
    rect.bottom > 0 &&
    rect.top < window.innerHeight
  );
}

function walkUpToRoundedShell(editable: HTMLElement): HTMLElement {
  let curr: HTMLElement | null = editable;
  let best: HTMLElement = editable.parentElement || editable;
  for (let i = 0; i < 7 && curr && curr.parentElement; i++) {
    const style = getComputedStyle(curr);
    const radius = parseFloat(style.borderRadius || '0');
    const rect = curr.getBoundingClientRect();
    const hasBgOrBorder =
      (style.backgroundColor && style.backgroundColor !== 'rgba(0, 0, 0, 0)' && style.backgroundColor !== 'transparent') ||
      parseFloat(style.borderTopWidth || '0') > 0;
    if (radius >= 8 && rect.width >= 260 && rect.height >= 44 && rect.height <= 420) {
      best = curr;
      if (hasBgOrBorder) return curr;
    }
    curr = curr.parentElement;
  }
  return best;
}

function findInputShell(customSelector?: string): HTMLElement | null {
  if (customSelector) {
    const el = document.querySelector<HTMLElement>(customSelector);
    if (el && isVisibleInputRect(el.getBoundingClientRect())) return el;
  }

  // 1. 优先从所有可见的可编辑输入框中，挑选最靠下且宽度最大的聊天输入框外框
  const editables = Array.from(
    document.querySelectorAll<HTMLElement>(
      'textarea:not([disabled]), [contenteditable="true"][role="textbox"], [contenteditable="true"]'
    )
  ).filter((el) => {
    if (el.closest('#four-seasons-control-host')) return false;
    const style = getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return false;
    }
    const r = el.getBoundingClientRect();
    return r.width >= 160 && r.height >= 20 && r.bottom > 0 && r.top < window.innerHeight;
  });

  if (editables.length > 0) {
    // 聊天输入框通常位于页面偏下方且较宽
    editables.sort((a, b) => {
      const ra = a.getBoundingClientRect();
      const rb = b.getBoundingClientRect();
      const scoreA = ra.top * 1.4 + ra.width * 0.6;
      const scoreB = rb.top * 1.4 + rb.width * 0.6;
      return scoreB - scoreA;
    });
    const shell = walkUpToRoundedShell(editables[0]);
    if (isVisibleInputRect(shell.getBoundingClientRect())) {
      return shell;
    }
  }

  // 2. 兜底匹配常见选择器
  for (const sel of DEFAULT_SELECTORS) {
    try {
      const list = Array.from(document.querySelectorAll<HTMLElement>(sel));
      for (const el of list) {
        if (el.closest('#four-seasons-control-host')) continue;
        if (isVisibleInputRect(el.getBoundingClientRect())) return el;
      }
    } catch {
      // 忽略旧内核不支持 :has() 的情况
    }
  }

  return null;
}

let lastHideSnowClickAt = 0;

/**
 * 屏蔽 Antigravity 原生 12 月冬季下雪特效（hidesnow）：
 * 1. 自动点击官方自带的 "Hide snow" / "隐藏飘雪" 按钮（从根源卸载原生雪花背景）
 * 2. 兜底隐藏非本插件的雪花类 DOM 与装饰性 pointer-events:none 画布（排除终端/代码编辑器）
 */
function setHideNativeSnow(hide: boolean): void {
  let styleEl = document.getElementById(NATIVE_SNOW_STYLE_ID) as HTMLStyleElement | null;
  if (!hide) {
    styleEl?.remove();
    document.querySelectorAll<HTMLElement>('[data-fs-hidden-snow="1"]').forEach((el) => {
      el.style.removeProperty('display');
      delete el.dataset.fsHiddenSnow;
    });
    return;
  }

  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = NATIVE_SNOW_STYLE_ID;
    styleEl.textContent = `
      canvas[class*="snow" i]:not([data-four-seasons]),
      canvas[id*="snow" i]:not([data-four-seasons]),
      svg[class*="snow" i]:not([data-four-seasons]),
      [data-testid*="snow" i]:not([data-four-seasons]),
      [class*="snowfall" i]:not([data-four-seasons]),
      [class*="snow-overlay" i]:not([data-four-seasons]),
      [class*="snowOverlay" i]:not([data-four-seasons]),
      [class*="snow-bg" i]:not([data-four-seasons]),
      [class*="snowBg" i]:not([data-four-seasons]),
      [class*="winter-snow" i]:not([data-four-seasons]) {
        display: none !important;
        visibility: hidden !important;
        opacity: 0 !important;
      }
    `;
    document.head.appendChild(styleEl);
  }

  // 1. 检测并自动触发 Antigravity 原生 "Hide snow" 按钮（冷却 1.5s 避免重复点击）
  const now = performance.now();
  if (now - lastHideSnowClickAt > 1500) {
    const buttons = document.querySelectorAll<HTMLElement>('button, [role="button"], a');
    for (const btn of buttons) {
      if (btn.closest('#four-seasons-control-host')) continue;
      const text = (btn.textContent || '').trim();
      const aria = (btn.getAttribute('aria-label') || '').trim();
      if (
        /^(hide\s*snow|hidesnow|隐藏下雪|隐藏飘雪|隐藏雪花|关闭下雪|关闭飘雪)$/i.test(text) ||
        /^(hide\s*snow|hidesnow)$/i.test(aria)
      ) {
        const r = btn.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          lastHideSnowClickAt = now;
          btn.click();
          break;
        }
      }
    }
  }

  // 2. 兜底扫描聊天区/输入框附近非本插件的装饰性飘雪 canvas（不限制必须占满 70% 屏幕）
  document.querySelectorAll<HTMLCanvasElement>('canvas:not([data-four-seasons])').forEach((cv) => {
    if (
      cv.closest('#four-seasons-control-host') ||
      cv.closest('.xterm') ||
      cv.closest('.monaco-editor') ||
      cv.closest('.cm-editor')
    ) {
      return;
    }
    const style = getComputedStyle(cv);
    const rect = cv.getBoundingClientRect();
    const isDecorativeOverlay =
      style.pointerEvents === 'none' &&
      (style.position === 'fixed' || style.position === 'absolute') &&
      rect.width >= 120 &&
      rect.height >= 40;
    if (isDecorativeOverlay) {
      cv.dataset.fsHiddenSnow = '1';
      cv.style.setProperty('display', 'none', 'important');
    }
  });
}

export interface MountedController {
  engine: SeasonsEngine;
  setSeason: (season: SeasonKey) => void;
  setChristmasVariant: (variant: ChristmasVariant) => void;
  updateOptions: (opts: Partial<EngineConfig>) => void;
  setThinking: (thinking: boolean) => void;
  resetTopEdge: () => string;
  destroy: () => void;
}

export function mountAntigravity(options: AntigravityMountOptions = {}): MountedController | null {
  const w = window as any;
  if (w.__FOUR_SEASONS__?.destroy) {
    w.__FOUR_SEASONS__.destroy();
  }

  const saved = loadSavedPrefs();
  let currentSeasonKey: SeasonKey =
    options.season && options.season !== 'auto'
      ? options.season
      : saved.season ?? detectSeasonByMonth();
  let currentChristmasVariant: ChristmasVariant =
    options.christmasVariant ?? saved.christmasVariant ?? 'pine';

  const initialDensity = options.densityScale ?? saved.densityScale;
  const initialWind = options.baseWind ?? saved.baseWind;
  const initialTexture = options.textureOpacity ?? saved.textureOpacity;
  const initialFallHeight = options.fallHeight ?? saved.fallHeight;
  let hideNativeSnow = saved.hideNativeSnow;

  let engine: SeasonsEngine | null = null;
  let currentShell: HTMLElement | null = null;
  let boundInput: HTMLElement | null = null;
  let observer: MutationObserver | null = null;
  let snowObserver: MutationObserver | null = null;
  let snowRafPending = false;
  let watchTimer: number | null = null;
  let panel: ControlPanelHandle | null = null;

  if (hideNativeSnow) {
    setHideNativeSnow(true);
  }

  const scheduleHideSnow = () => {
    if (!hideNativeSnow || snowRafPending) return;
    snowRafPending = true;
    requestAnimationFrame(() => {
      snowRafPending = false;
      if (hideNativeSnow) setHideNativeSnow(true);
    });
  };

  snowObserver = new MutationObserver(scheduleHideSnow);
  snowObserver.observe(document.documentElement, { childList: true, subtree: true });

  const onInput = () => {
    engine?.notifyTyping();
  };

  const bindInputListener = (shell: HTMLElement) => {
    if (boundInput) {
      boundInput.removeEventListener('input', onInput);
      boundInput = null;
    }
    boundInput = shell.querySelector<HTMLElement>('textarea, [contenteditable="true"]');
    if (boundInput) {
      boundInput.addEventListener('input', onInput);
    }
  };

  const recheckTarget = () => {
    if (hideNativeSnow) {
      setHideNativeSnow(true);
    }
    if (!engine) return;
    const shellAlive =
      currentShell &&
      currentShell.isConnected &&
      isVisibleInputRect(currentShell.getBoundingClientRect());
    if (!shellAlive) {
      const nextShell = findInputShell(options.selector);
      if (nextShell && nextShell !== currentShell) {
        currentShell = nextShell;
        engine.setTarget(nextShell);
        bindInputListener(nextShell);
      } else {
        engine.syncLayout();
      }
    }
  };

  const attachToTarget = (shell: HTMLElement) => {
    currentShell = shell;
    const initialTheme = resolveTheme(currentSeasonKey, currentChristmasVariant);
    engine = new SeasonsEngine(shell, {
      theme: initialTheme,
      densityScale: initialDensity,
      baseWind: initialWind,
      textureOpacity: initialTexture,
      fallHeight: initialFallHeight,
    });
    if (saved.enabled) {
      engine.start();
    } else {
      engine.setEnabled(false);
    }

    bindInputListener(shell);
    setHideNativeSnow(hideNativeSnow);

    if (options.showControls !== false) {
      panel = createControlPanel({
        initialSeason: currentSeasonKey,
        initialChristmasVariant: currentChristmasVariant,
        initialPrefs: {
          ...saved,
          season: currentSeasonKey,
          christmasVariant: currentChristmasVariant,
          densityScale: initialDensity,
          baseWind: initialWind,
          textureOpacity: initialTexture,
          fallHeight: initialFallHeight,
          hideNativeSnow,
        },
        onSeasonChange(next) {
          if (BUILTIN_THEMES[next]) {
            currentSeasonKey = next;
            engine?.setTheme(resolveTheme(next, currentChristmasVariant));
          }
        },
        onChristmasVariantChange(variant) {
          if (CHRISTMAS_THEMES[variant]) {
            currentChristmasVariant = variant;
            currentSeasonKey = 'christmas';
            engine?.setTheme(CHRISTMAS_THEMES[variant]);
          }
        },
        onOptionsChange(opts) {
          engine?.updateOptions(opts);
        },
        onResetTopEdge() {
          return engine ? engine.resetTopEdge() : '';
        },
        onThinkingChange(active) {
          engine?.setAgentState(active ? 'thinking' : 'idle');
        },
        onEnabledChange(enabled) {
          engine?.setEnabled(enabled);
        },
        onHideNativeSnowChange(hide) {
          hideNativeSnow = hide;
          setHideNativeSnow(hide);
        },
      });
    }

    // 持续监测会话切换 / React 重渲染导致输入框 DOM 重建的情况
    watchTimer = window.setInterval(recheckTarget, 900);

    const controller: MountedController = {
      engine,
      setSeason(next: SeasonKey) {
        if (BUILTIN_THEMES[next]) {
          currentSeasonKey = next;
          engine?.setTheme(resolveTheme(next, currentChristmasVariant));
          panel?.syncSeason(next);
        }
      },
      setChristmasVariant(variant: ChristmasVariant) {
        if (CHRISTMAS_THEMES[variant]) {
          currentChristmasVariant = variant;
          currentSeasonKey = 'christmas';
          engine?.setTheme(CHRISTMAS_THEMES[variant]);
          panel?.syncSeason('christmas');
          panel?.syncChristmasVariant(variant);
        }
      },
      updateOptions(opts: Partial<EngineConfig>) {
        engine?.updateOptions(opts);
        panel?.syncOptions(opts);
      },
      setThinking(thinking: boolean) {
        engine?.setAgentState(thinking ? 'thinking' : 'idle');
      },
      resetTopEdge() {
        return engine ? engine.resetTopEdge() : '';
      },
      destroy() {
        observer?.disconnect();
        snowObserver?.disconnect();
        if (watchTimer !== null) {
          clearInterval(watchTimer);
          watchTimer = null;
        }
        if (boundInput) boundInput.removeEventListener('input', onInput);
        setHideNativeSnow(false);
        panel?.destroy();
        panel = null;
        engine?.destroy();
        engine = null;
        currentShell = null;
        delete w.__FOUR_SEASONS__;
      },
    };

    w.__FOUR_SEASONS__ = controller;
    console.log(
      `%c[Four-Seasons] 已挂载 (${initialTheme.name}) · 可点击右下角悬浮按钮或按 Ctrl+Alt+S 切换主题`,
      'color: #a3e635; font-weight: bold;'
    );
    return controller;
  };

  const target = findInputShell(options.selector);
  if (target) {
    return attachToTarget(target);
  }

  // 若宿主应用是异步渲染，监听 DOM 变化直到输入框出现
  observer = new MutationObserver(() => {
    const found = findInputShell(options.selector);
    if (found) {
      observer?.disconnect();
      attachToTarget(found);
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
  console.log('[Four-Seasons] 等待输入框挂载...');
  return null;
}
