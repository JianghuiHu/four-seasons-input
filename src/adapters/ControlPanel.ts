import type { EngineConfig } from '../themes/types';
import {
  CHRISTMAS_VARIANT_ORDER,
  CHRISTMAS_VARIANTS,
  type ChristmasVariant,
} from '../themes/christmas';
import type { SeasonKey } from './AntigravityAdapter';

export type LangKey = 'zh' | 'en' | 'ja';

export interface SavedPrefs {
  season?: SeasonKey;
  christmasVariant?: ChristmasVariant;
  lang: LangKey;
  densityScale: number;
  baseWind: number;
  textureOpacity: number;
  fallHeight: number;
  enabled: boolean;
  hideNativeSnow: boolean;
  pos?: { right: number; bottom: number };
}

export const STORAGE_KEY = 'four_seasons_ai_input_prefs_v1';

export const DEFAULT_PREFS: SavedPrefs = {
  christmasVariant: 'pine',
  lang: 'zh',
  densityScale: 1.0,
  baseWind: 0.3,
  textureOpacity: 0.78,
  fallHeight: 280,
  enabled: true,
  hideNativeSnow: true,
};

interface I18nDict {
  title: string;
  enabledOn: string;
  enabledOff: string;
  seasons: Record<SeasonKey, { short: string; label: string }>;
  christmasSubLabel: string;
  christmasVariants: Record<ChristmasVariant, { short: string; label: string }>;
  density: string;
  wind: string;
  texture: string;
  fallHeight: string;
  resetTop: string;
  simThinking: string;
  stopThinking: string;
  hideNativeSnow: string;
  language: string;
  shortcutHint: string;
  resetDefaults: string;
  pillTitle: string;
  toastSwitched: (icon: string, label: string) => string;
  toastEnabled: string;
  toastPaused: string;
  toastResetTop: string;
  toastThinking: string;
  toastThinkingEnd: string;
  toastHideSnowOn: string;
  toastHideSnowOff: string;
  toastDefaults: string;
}

const I18N: Record<LangKey, I18nDict> = {
  zh: {
    title: '四季特效控制',
    enabledOn: '● 已开启',
    enabledOff: '○ 已暂停',
    seasons: {
      spring: { short: '春', label: '春 · 盎然' },
      summer: { short: '夏', label: '夏 · 阵雨' },
      autumn: { short: '秋', label: '秋 · 落叶' },
      winter: { short: '冬', label: '冬 · 寒霜' },
      christmas: { short: '圣诞', label: '圣诞 · 暗夜限定' },
    },
    christmasSubLabel: '圣诞氛围',
    christmasVariants: {
      pine: { short: '松灯', label: '圣诞松灯' },
      hearth: { short: '暖炉', label: '暖炉姜饼' },
      starfall: { short: '星雪', label: '平安星雪' },
      aurora: { short: '极光', label: '极光驯鹿' },
    },
    density: '粒子密度',
    wind: '风速',
    texture: '边缘质感浓度',
    fallHeight: '飘落高度',
    resetTop: '重置顶边效果',
    simThinking: '模拟 AI 思考',
    stopThinking: '停止思考模拟',
    hideNativeSnow: '屏蔽原生飘雪 (hidesnow)',
    language: '界面语言',
    shortcutHint: '快捷键 Ctrl+Alt+S 切季',
    resetDefaults: '恢复默认参数',
    pillTitle: '点击展开四季控制面板 · 按住可拖动位置',
    toastSwitched: (icon, label) => `已切换：${icon} ${label}`,
    toastEnabled: '四季特效已开启',
    toastPaused: '四季特效已暂停',
    toastResetTop: '已重置顶边效果',
    toastThinking: 'AI 思考中 · 风速与粒子已增强',
    toastThinkingEnd: '思考模拟结束',
    toastHideSnowOn: '已屏蔽原生飘雪',
    toastHideSnowOff: '已恢复原生飘雪',
    toastDefaults: '已恢复默认参数',
  },
  en: {
    title: 'Four-Seasons Control',
    enabledOn: '● Active',
    enabledOff: '○ Paused',
    seasons: {
      spring: { short: 'Spring', label: 'Spring · Bloom' },
      summer: { short: 'Summer', label: 'Summer · Rain' },
      autumn: { short: 'Autumn', label: 'Autumn · Leaves' },
      winter: { short: 'Winter', label: 'Winter · Frost' },
      christmas: { short: 'Xmas', label: 'Christmas · Limited' },
    },
    christmasSubLabel: 'Christmas Mood',
    christmasVariants: {
      pine: { short: 'Pine', label: 'Pine & Lights' },
      hearth: { short: 'Hearth', label: 'Warm Hearth' },
      starfall: { short: 'Starfall', label: 'Silent Starfall' },
      aurora: { short: 'Aurora', label: 'Aurora Night' },
    },
    density: 'Particle Density',
    wind: 'Wind Speed',
    texture: 'Edge Texture',
    fallHeight: 'Fall Height',
    resetTop: 'Reset Top Edge',
    simThinking: 'Simulate Thinking',
    stopThinking: 'Stop Simulation',
    hideNativeSnow: 'Hide Native Snow',
    language: 'Language',
    shortcutHint: 'Ctrl+Alt+S to cycle',
    resetDefaults: 'Reset Defaults',
    pillTitle: 'Click to toggle controls · Drag to move',
    toastSwitched: (icon, label) => `Switched: ${icon} ${label}`,
    toastEnabled: 'Effects enabled',
    toastPaused: 'Effects paused',
    toastResetTop: 'Top edge reset',
    toastThinking: 'AI Thinking · Wind & speed boosted',
    toastThinkingEnd: 'Simulation ended',
    toastHideSnowOn: 'Native snow hidden',
    toastHideSnowOff: 'Native snow restored',
    toastDefaults: 'Defaults restored',
  },
  ja: {
    title: '四季エフェクト設定',
    enabledOn: '● 有効',
    enabledOff: '○ 一時停止',
    seasons: {
      spring: { short: '春', label: '春 · 桜風' },
      summer: { short: '夏', label: '夏 · 夕立' },
      autumn: { short: '秋', label: '秋 · 落葉' },
      winter: { short: '冬', label: '冬 · 寒霜' },
      christmas: { short: '聖夜', label: '聖夜 · 限定' },
    },
    christmasSubLabel: 'クリスマス演出',
    christmasVariants: {
      pine: { short: '松灯', label: 'もみの木灯り' },
      hearth: { short: '暖炉', label: '暖炉とジンジャー' },
      starfall: { short: '星雪', label: '聖夜の星雪' },
      aurora: { short: '極光', label: 'オーロラ聖夜' },
    },
    density: 'パーティクル密度',
    wind: '風速',
    texture: '縁の質感濃度',
    fallHeight: '落下開始高さ',
    resetTop: '上辺をリセット',
    simThinking: 'AI 思考デモ',
    stopThinking: 'デモを停止',
    hideNativeSnow: '標準の雪を非表示',
    language: '表示言語',
    shortcutHint: 'Ctrl+Alt+S で季節切替',
    resetDefaults: '初期値に戻す',
    pillTitle: 'クリックで設定を開閉・ドラッグで移動',
    toastSwitched: (icon, label) => `切替完了：${icon} ${label}`,
    toastEnabled: 'エフェクトを有効にしました',
    toastPaused: 'エフェクトを一時停止しました',
    toastResetTop: '上辺エフェクトをリセットしました',
    toastThinking: 'AI 思考中・風速と速度を強化',
    toastThinkingEnd: '思考デモを終了しました',
    toastHideSnowOn: '標準の雪を非表示にしました',
    toastHideSnowOff: '標準の雪を再表示しました',
    toastDefaults: '初期設定に戻しました',
  },
};

const SEASON_ICONS: Record<SeasonKey, string> = {
  spring: '🌸',
  summer: '🌧️',
  autumn: '🍁',
  winter: '❄️',
  christmas: '🎄',
};

const SEASON_ORDER: SeasonKey[] = ['spring', 'summer', 'autumn', 'winter', 'christmas'];
const LANG_ORDER: { key: LangKey; label: string }[] = [
  { key: 'zh', label: '中文' },
  { key: 'en', label: 'EN' },
  { key: 'ja', label: '日本語' },
];

export function loadSavedPrefs(): SavedPrefs {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PREFS };
    const parsed = JSON.parse(raw) as Partial<SavedPrefs>;
    return {
      season:
        parsed.season && ['spring', 'summer', 'autumn', 'winter', 'christmas'].includes(parsed.season)
          ? parsed.season
          : undefined,
      christmasVariant:
        parsed.christmasVariant &&
        CHRISTMAS_VARIANT_ORDER.includes(parsed.christmasVariant)
          ? parsed.christmasVariant
          : DEFAULT_PREFS.christmasVariant,
      lang:
        parsed.lang && ['zh', 'en', 'ja'].includes(parsed.lang)
          ? parsed.lang
          : DEFAULT_PREFS.lang,
      densityScale:
        typeof parsed.densityScale === 'number' && Number.isFinite(parsed.densityScale)
          ? Math.max(0.3, Math.min(1.8, parsed.densityScale))
          : DEFAULT_PREFS.densityScale,
      baseWind:
        typeof parsed.baseWind === 'number' && Number.isFinite(parsed.baseWind)
          ? Math.max(-1.8, Math.min(1.8, parsed.baseWind))
          : DEFAULT_PREFS.baseWind,
      textureOpacity:
        typeof parsed.textureOpacity === 'number' && Number.isFinite(parsed.textureOpacity)
          ? Math.max(0, Math.min(1, parsed.textureOpacity))
          : DEFAULT_PREFS.textureOpacity,
      fallHeight:
        typeof parsed.fallHeight === 'number' && Number.isFinite(parsed.fallHeight)
          ? Math.max(110, Math.min(1080, parsed.fallHeight))
          : DEFAULT_PREFS.fallHeight,
      enabled: typeof parsed.enabled === 'boolean' ? parsed.enabled : DEFAULT_PREFS.enabled,
      hideNativeSnow:
        typeof parsed.hideNativeSnow === 'boolean'
          ? parsed.hideNativeSnow
          : DEFAULT_PREFS.hideNativeSnow,
      pos:
        parsed.pos &&
        typeof parsed.pos.right === 'number' &&
        typeof parsed.pos.bottom === 'number'
          ? parsed.pos
          : undefined,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(prefs: SavedPrefs): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // 忽略无痕/受限环境下的存储失败
  }
}

export interface ControlPanelCallbacks {
  initialSeason: SeasonKey;
  initialChristmasVariant?: ChristmasVariant;
  initialPrefs: SavedPrefs;
  onSeasonChange: (season: SeasonKey) => void;
  onChristmasVariantChange?: (variant: ChristmasVariant) => void;
  onOptionsChange: (opts: Partial<EngineConfig>) => void;
  onResetTopEdge: () => string;
  onThinkingChange: (active: boolean) => void;
  onEnabledChange: (enabled: boolean) => void;
  onHideNativeSnowChange: (hide: boolean) => void;
}

export interface ControlPanelHandle {
  syncSeason: (season: SeasonKey) => void;
  syncChristmasVariant: (variant: ChristmasVariant) => void;
  syncOptions: (opts: Partial<EngineConfig>) => void;
  destroy: () => void;
}

export function createControlPanel(cb: ControlPanelCallbacks): ControlPanelHandle {
  let currentSeason: SeasonKey = cb.initialSeason;
  let currentChristmasVariant: ChristmasVariant =
    cb.initialChristmasVariant ?? cb.initialPrefs.christmasVariant ?? 'pine';
  let prefs: SavedPrefs = {
    ...cb.initialPrefs,
    season: currentSeason,
    christmasVariant: currentChristmasVariant,
  };
  let isOpen = false;
  let isThinking = false;
  let thinkingTimer: number | undefined;
  let toastTimer: number | undefined;

  const t = () => I18N[prefs.lang] || I18N.zh;

  const host = document.createElement('div');
  host.id = 'four-seasons-control-host';
  host.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:2147483000;';
  const shadow = host.attachShadow({ mode: 'open' });

  const initialRight = prefs.pos?.right ?? 18;
  const initialBottom = prefs.pos?.bottom ?? 18;

  shadow.innerHTML = `
    <style>
      * { box-sizing: border-box; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans", "Microsoft YaHei", sans-serif; }
      .fs-root {
        position: fixed;
        right: ${initialRight}px;
        bottom: ${initialBottom}px;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 8px;
        pointer-events: none;
        user-select: none;
      }
      .fs-glass {
        background: rgba(16, 18, 24, 0.84);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.11);
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.52);
        color: #e5e7eb;
        pointer-events: auto;
      }
      .fs-toast {
        padding: 5px 12px;
        border-radius: 999px;
        font-size: 11.5px;
        color: #e2e8f0;
        opacity: 0;
        transform: translateY(6px);
        transition: opacity 0.22s ease, transform 0.22s ease;
        pointer-events: none;
        white-space: nowrap;
      }
      .fs-toast.show {
        opacity: 1;
        transform: translateY(0);
      }
      .fs-drawer {
        width: 274px;
        border-radius: 16px;
        padding: 13px 14px;
        font-size: 12px;
        display: none;
        flex-direction: column;
        gap: 10px;
      }
      .fs-drawer.open {
        display: flex;
      }
      .fs-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding-bottom: 6px;
        border-bottom: 1px solid rgba(255, 255, 255, 0.08);
      }
      .fs-title {
        font-size: 12.5px;
        font-weight: 600;
        color: #f8fafc;
        display: flex;
        align-items: center;
        gap: 6px;
      }
      .fs-toggle-switch {
        display: inline-flex;
        align-items: center;
        gap: 5px;
        font-size: 11px;
        color: #94a3b8;
        cursor: pointer;
        background: rgba(255, 255, 255, 0.06);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 999px;
        padding: 2px 8px;
        transition: all 0.18s ease;
      }
      .fs-toggle-switch.on {
        color: #bef264;
        background: rgba(163, 230, 53, 0.12);
        border-color: rgba(163, 230, 53, 0.3);
      }
      .fs-seasons {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6px;
      }
      .fs-season-btn {
        border: 1px solid rgba(255, 255, 255, 0.08);
        background: rgba(255, 255, 255, 0.04);
        color: #cbd5e1;
        border-radius: 10px;
        padding: 6px 6px;
        font-size: 11.5px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 5px;
        transition: all 0.18s ease;
        white-space: nowrap;
      }
      .fs-season-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
      }
      .fs-season-btn.active {
        background: rgba(255, 255, 255, 0.16);
        border-color: rgba(255, 255, 255, 0.28);
        color: #ffffff;
        font-weight: 600;
        box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.16);
      }
      .fs-season-btn[data-season="christmas"] {
        grid-column: 1 / -1;
        border-color: rgba(253, 224, 152, 0.16);
        background: linear-gradient(90deg, rgba(22, 82, 56, 0.22), rgba(146, 64, 52, 0.16));
      }
      .fs-season-btn[data-season="christmas"]:hover {
        border-color: rgba(253, 224, 152, 0.34);
        background: linear-gradient(90deg, rgba(22, 101, 68, 0.34), rgba(168, 72, 58, 0.24));
      }
      .fs-season-btn[data-season="christmas"].active {
        border-color: rgba(253, 224, 152, 0.48);
        background: linear-gradient(90deg, rgba(22, 114, 76, 0.42), rgba(185, 76, 60, 0.3));
        color: #fef3c7;
        box-shadow: inset 0 1px 0 rgba(253, 230, 138, 0.28);
      }
      .fs-sub-wrap {
        display: none;
        flex-direction: column;
        gap: 5px;
        padding: 7px 8px;
        border-radius: 11px;
        background: rgba(255, 255, 255, 0.035);
        border: 1px solid rgba(253, 224, 152, 0.12);
      }
      .fs-sub-wrap.open {
        display: flex;
      }
      .fs-sub-label {
        font-size: 10.5px;
        color: #cbd5e1;
        opacity: 0.78;
      }
      .fs-sub-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 5px;
      }
      .fs-sub-btn {
        border: 1px solid rgba(255, 255, 255, 0.07);
        background: rgba(255, 255, 255, 0.035);
        color: #cbd5e1;
        border-radius: 8px;
        padding: 4.5px 6px;
        font-size: 11px;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: all 0.16s ease;
        white-space: nowrap;
      }
      .fs-sub-btn:hover {
        background: rgba(255, 255, 255, 0.1);
        color: #ffffff;
      }
      .fs-sub-btn.active {
        background: rgba(253, 224, 152, 0.16);
        border-color: rgba(253, 224, 152, 0.38);
        color: #fef3c7;
        font-weight: 600;
      }
      .fs-field {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .fs-field-head {
        display: flex;
        justify-content: space-between;
        font-size: 11.5px;
      }
      .fs-label { color: #94a3b8; }
      .fs-val { color: #e2e8f0; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
      input[type="range"].fs-slider {
        -webkit-appearance: none;
        appearance: none;
        width: 100%;
        height: 4px;
        border-radius: 999px;
        background: rgba(255, 255, 255, 0.15);
        outline: none;
        cursor: pointer;
      }
      input[type="range"].fs-slider::-webkit-slider-thumb {
        -webkit-appearance: none;
        appearance: none;
        width: 13px;
        height: 13px;
        border-radius: 50%;
        background: #f1f5f9;
        border: 2px solid #0f172a;
        transition: transform 0.14s ease;
      }
      input[type="range"].fs-slider::-webkit-slider-thumb:hover {
        transform: scale(1.16);
      }
      .fs-actions {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6px;
        padding-top: 2px;
      }
      .fs-btn {
        border: 1px solid rgba(255, 255, 255, 0.1);
        background: rgba(255, 255, 255, 0.07);
        color: #e2e8f0;
        border-radius: 10px;
        padding: 6px 6px;
        font-size: 11.5px;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.16s ease;
        white-space: nowrap;
      }
      .fs-btn:hover {
        background: rgba(255, 255, 255, 0.14);
        color: #ffffff;
      }
      .fs-btn-think {
        background: rgba(16, 185, 129, 0.16);
        border-color: rgba(52, 211, 153, 0.3);
        color: #a7f3d0;
      }
      .fs-btn-think:hover {
        background: rgba(16, 185, 129, 0.28);
      }
      .fs-btn-think.active {
        background: rgba(239, 68, 68, 0.22);
        border-color: rgba(248, 113, 113, 0.4);
        color: #fecaca;
      }
      .fs-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        font-size: 11.5px;
        color: #94a3b8;
        gap: 8px;
      }
      .fs-lang-group {
        display: inline-flex;
        background: rgba(255, 255, 255, 0.05);
        border: 1px solid rgba(255, 255, 255, 0.09);
        border-radius: 999px;
        padding: 2px;
        gap: 2px;
      }
      .fs-lang-btn {
        border: none;
        background: transparent;
        color: #94a3b8;
        font-size: 10.5px;
        padding: 2px 7px;
        border-radius: 999px;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .fs-lang-btn:hover {
        color: #f8fafc;
      }
      .fs-lang-btn.active {
        background: rgba(255, 255, 255, 0.16);
        color: #ffffff;
        font-weight: 600;
      }
      .fs-footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        font-size: 10.5px;
        color: #64748b;
        padding-top: 2px;
        border-top: 1px solid rgba(255, 255, 255, 0.06);
      }
      .fs-link-btn {
        background: none;
        border: none;
        color: #94a3b8;
        font-size: 10.5px;
        cursor: pointer;
        padding: 0;
      }
      .fs-link-btn:hover {
        color: #e2e8f0;
        text-decoration: underline;
      }
      .fs-pill {
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 12px;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        gap: 6px;
        cursor: grab;
        opacity: 0.72;
        transition: opacity 0.2s ease, transform 0.15s ease, background 0.2s ease;
      }
      .fs-pill:hover, .fs-pill.open {
        opacity: 1;
        background: rgba(22, 25, 34, 0.94);
      }
      .fs-pill:active {
        cursor: grabbing;
      }
      .fs-pill.paused {
        opacity: 0.48;
      }
      .fs-pill-icon {
        font-size: 13px;
        line-height: 1;
      }
    </style>

    <div class="fs-root" id="fsRoot">
      <div class="fs-glass fs-toast" id="fsToast"></div>

      <div class="fs-glass fs-drawer" id="fsDrawer">
        <div class="fs-header">
          <span class="fs-title" id="fsTitle"></span>
          <button type="button" class="fs-toggle-switch ${prefs.enabled ? 'on' : ''}" id="fsEnableBtn"></button>
        </div>

        <div class="fs-seasons" id="fsSeasons">
          ${SEASON_ORDER.map(
            (key) => `
            <button type="button" class="fs-season-btn ${key === currentSeason ? 'active' : ''}" data-season="${key}">
              <span>${SEASON_ICONS[key]}</span>
              <span class="fs-season-text" data-season-text="${key}"></span>
            </button>`
          ).join('')}
        </div>

        <div class="fs-sub-wrap ${currentSeason === 'christmas' ? 'open' : ''}" id="fsChristmasSubWrap">
          <span class="fs-sub-label" id="fsChristmasSubLabel"></span>
          <div class="fs-sub-grid" id="fsChristmasSubGrid">
            ${CHRISTMAS_VARIANT_ORDER.map(
              (v) => `
              <button type="button" class="fs-sub-btn ${v === currentChristmasVariant ? 'active' : ''}" data-xmas="${v}">
                <span>${CHRISTMAS_VARIANTS[v].icon}</span>
                <span data-xmas-text="${v}"></span>
              </button>`
            ).join('')}
          </div>
        </div>

        <div class="fs-field">
          <div class="fs-field-head">
            <span class="fs-label" id="fsDensityLabel"></span>
            <span class="fs-val" id="fsDensityVal">${Math.round(prefs.densityScale * 100)}%</span>
          </div>
          <input id="fsDensity" type="range" min="30" max="180" step="5" value="${Math.round(prefs.densityScale * 100)}" class="fs-slider" />
        </div>

        <div class="fs-field">
          <div class="fs-field-head">
            <span class="fs-label" id="fsWindLabel"></span>
            <span class="fs-val" id="fsWindVal">${prefs.baseWind.toFixed(1)}</span>
          </div>
          <input id="fsWind" type="range" min="-1.8" max="1.8" step="0.1" value="${prefs.baseWind}" class="fs-slider" />
        </div>

        <div class="fs-field">
          <div class="fs-field-head">
            <span class="fs-label" id="fsTextureLabel"></span>
            <span class="fs-val" id="fsTextureVal">${Math.round(prefs.textureOpacity * 100)}%</span>
          </div>
          <input id="fsTexture" type="range" min="0" max="100" step="2" value="${Math.round(prefs.textureOpacity * 100)}" class="fs-slider" />
        </div>

        <div class="fs-field">
          <div class="fs-field-head">
            <span class="fs-label" id="fsFallHeightLabel"></span>
            <span class="fs-val" id="fsFallHeightVal">${Math.round(prefs.fallHeight)}px</span>
          </div>
          <input id="fsFallHeight" type="range" min="110" max="1080" step="10" value="${Math.round(prefs.fallHeight)}" class="fs-slider" />
        </div>

        <div class="fs-actions">
          <button type="button" class="fs-btn" id="fsResetTopBtn"></button>
          <button type="button" class="fs-btn fs-btn-think" id="fsThinkBtn"></button>
        </div>

        <label class="fs-row" style="cursor:pointer;">
          <span id="fsHideSnowLabel"></span>
          <input type="checkbox" id="fsHideNativeSnow" ${prefs.hideNativeSnow ? 'checked' : ''} style="accent-color:#a3e635;cursor:pointer;" />
        </label>

        <div class="fs-row">
          <span id="fsLangLabel"></span>
          <div class="fs-lang-group" id="fsLangGroup">
            ${LANG_ORDER.map(
              (item) =>
                `<button type="button" class="fs-lang-btn ${item.key === prefs.lang ? 'active' : ''}" data-lang="${item.key}">${item.label}</button>`
            ).join('')}
          </div>
        </div>

        <div class="fs-footer">
          <span id="fsShortcutHint"></span>
          <button type="button" class="fs-link-btn" id="fsResetDefaultBtn"></button>
        </div>
      </div>

      <button type="button" class="fs-glass fs-pill ${prefs.enabled ? '' : 'paused'}" id="fsPill">
        <span class="fs-pill-icon" id="fsPillIcon">${SEASON_ICONS[currentSeason]}</span>
        <span id="fsPillLabel"></span>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
          <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
          <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
          <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
          <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
        </svg>
      </button>
    </div>
  `;

  document.body.appendChild(host);

  const root = shadow.getElementById('fsRoot') as HTMLDivElement;
  const drawer = shadow.getElementById('fsDrawer') as HTMLDivElement;
  const pill = shadow.getElementById('fsPill') as HTMLButtonElement;
  const pillIcon = shadow.getElementById('fsPillIcon') as HTMLSpanElement;
  const pillLabel = shadow.getElementById('fsPillLabel') as HTMLSpanElement;
  const toastEl = shadow.getElementById('fsToast') as HTMLDivElement;
  const titleEl = shadow.getElementById('fsTitle') as HTMLSpanElement;
  const enableBtn = shadow.getElementById('fsEnableBtn') as HTMLButtonElement;
  const densityLabel = shadow.getElementById('fsDensityLabel') as HTMLSpanElement;
  const densitySlider = shadow.getElementById('fsDensity') as HTMLInputElement;
  const densityVal = shadow.getElementById('fsDensityVal') as HTMLSpanElement;
  const windLabel = shadow.getElementById('fsWindLabel') as HTMLSpanElement;
  const windSlider = shadow.getElementById('fsWind') as HTMLInputElement;
  const windVal = shadow.getElementById('fsWindVal') as HTMLSpanElement;
  const textureLabel = shadow.getElementById('fsTextureLabel') as HTMLSpanElement;
  const textureSlider = shadow.getElementById('fsTexture') as HTMLInputElement;
  const textureVal = shadow.getElementById('fsTextureVal') as HTMLSpanElement;
  const fallHeightLabel = shadow.getElementById('fsFallHeightLabel') as HTMLSpanElement;
  const fallHeightSlider = shadow.getElementById('fsFallHeight') as HTMLInputElement;
  const fallHeightVal = shadow.getElementById('fsFallHeightVal') as HTMLSpanElement;
  const resetTopBtn = shadow.getElementById('fsResetTopBtn') as HTMLButtonElement;
  const thinkBtn = shadow.getElementById('fsThinkBtn') as HTMLButtonElement;
  const hideSnowLabel = shadow.getElementById('fsHideSnowLabel') as HTMLSpanElement;
  const hideNativeSnowInput = shadow.getElementById('fsHideNativeSnow') as HTMLInputElement;
  const langLabel = shadow.getElementById('fsLangLabel') as HTMLSpanElement;
  const shortcutHint = shadow.getElementById('fsShortcutHint') as HTMLSpanElement;
  const resetDefaultBtn = shadow.getElementById('fsResetDefaultBtn') as HTMLButtonElement;
  const seasonBtns = Array.from(shadow.querySelectorAll<HTMLButtonElement>('.fs-season-btn'));
  const xmasSubWrap = shadow.getElementById('fsChristmasSubWrap') as HTMLDivElement;
  const xmasSubLabel = shadow.getElementById('fsChristmasSubLabel') as HTMLSpanElement;
  const xmasBtns = Array.from(shadow.querySelectorAll<HTMLButtonElement>('.fs-sub-btn'));
  const langBtns = Array.from(shadow.querySelectorAll<HTMLButtonElement>('.fs-lang-btn'));

  function getActivePillIcon(): string {
    return currentSeason === 'christmas'
      ? CHRISTMAS_VARIANTS[currentChristmasVariant].icon
      : SEASON_ICONS[currentSeason];
  }

  function getActivePillText(): string {
    const d = t();
    return currentSeason === 'christmas'
      ? d.christmasVariants[currentChristmasVariant].short
      : d.seasons[currentSeason].short;
  }

  function applyLanguageUI() {
    const d = t();
    titleEl.textContent = d.title;
    enableBtn.textContent = prefs.enabled ? d.enabledOn : d.enabledOff;
    densityLabel.textContent = d.density;
    windLabel.textContent = d.wind;
    textureLabel.textContent = d.texture;
    fallHeightLabel.textContent = d.fallHeight;
    resetTopBtn.textContent = d.resetTop;
    thinkBtn.textContent = isThinking ? d.stopThinking : d.simThinking;
    hideSnowLabel.textContent = d.hideNativeSnow;
    langLabel.textContent = d.language;
    shortcutHint.textContent = d.shortcutHint;
    resetDefaultBtn.textContent = d.resetDefaults;
    pill.title = d.pillTitle;
    pillIcon.textContent = getActivePillIcon();
    pillLabel.textContent = getActivePillText();
    xmasSubLabel.textContent = d.christmasSubLabel;

    for (const key of SEASON_ORDER) {
      const span = shadow.querySelector<HTMLSpanElement>(`[data-season-text="${key}"]`);
      if (span) span.textContent = d.seasons[key].label;
    }
    for (const v of CHRISTMAS_VARIANT_ORDER) {
      const span = shadow.querySelector<HTMLSpanElement>(`[data-xmas-text="${v}"]`);
      if (span) span.textContent = d.christmasVariants[v].label;
    }
    langBtns.forEach((b) => {
      b.classList.toggle('active', b.dataset.lang === prefs.lang);
    });
  }

  function showToast(msg: string, duration = 1800) {
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toastEl.classList.remove('show');
    }, duration);
  }

  function applySeasonUI(season: SeasonKey) {
    currentSeason = season;
    prefs.season = season;
    pillIcon.textContent = getActivePillIcon();
    pillLabel.textContent = getActivePillText();
    seasonBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.season === season);
    });
    xmasSubWrap.classList.toggle('open', season === 'christmas');
  }

  function applyChristmasVariantUI(variant: ChristmasVariant) {
    currentChristmasVariant = variant;
    prefs.christmasVariant = variant;
    xmasBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.xmas === variant);
    });
    if (currentSeason === 'christmas') {
      pillIcon.textContent = getActivePillIcon();
      pillLabel.textContent = getActivePillText();
    }
  }

  function applyOptionsUI(opts: Partial<EngineConfig>) {
    if (opts.densityScale !== undefined) {
      prefs.densityScale = opts.densityScale;
      const pct = Math.round(opts.densityScale * 100);
      densitySlider.value = String(pct);
      densityVal.textContent = `${pct}%`;
    }
    if (opts.baseWind !== undefined) {
      prefs.baseWind = opts.baseWind;
      windSlider.value = String(opts.baseWind);
      windVal.textContent = opts.baseWind.toFixed(1);
    }
    if (opts.textureOpacity !== undefined) {
      prefs.textureOpacity = opts.textureOpacity;
      const pct = Math.round(opts.textureOpacity * 100);
      textureSlider.value = String(pct);
      textureVal.textContent = `${pct}%`;
    }
    if (opts.fallHeight !== undefined) {
      prefs.fallHeight = opts.fallHeight;
      const px = Math.round(opts.fallHeight);
      fallHeightSlider.value = String(px);
      fallHeightVal.textContent = `${px}px`;
    }
  }

  function setDrawerOpen(next: boolean) {
    isOpen = next;
    drawer.classList.toggle('open', isOpen);
    pill.classList.toggle('open', isOpen);
  }

  applyLanguageUI();

  // 拖动悬浮按钮（支持点击展开 + 拖动定位并记忆）
  let dragging = false;
  let moved = false;
  let startX = 0;
  let startY = 0;
  let startRight = initialRight;
  let startBottom = initialBottom;

  const onPointerMove = (e: PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) moved = true;
    const nextRight = Math.max(8, Math.min(window.innerWidth - 90, startRight - dx));
    const nextBottom = Math.max(8, Math.min(window.innerHeight - 44, startBottom - dy));
    root.style.right = `${Math.round(nextRight)}px`;
    root.style.bottom = `${Math.round(nextBottom)}px`;
  };

  const onPointerUp = () => {
    if (!dragging) return;
    dragging = false;
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    if (moved) {
      prefs.pos = {
        right: parseFloat(root.style.right) || initialRight,
        bottom: parseFloat(root.style.bottom) || initialBottom,
      };
      savePrefs(prefs);
    } else {
      setDrawerOpen(!isOpen);
    }
  };

  pill.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = false;
    startX = e.clientX;
    startY = e.clientY;
    startRight = parseFloat(root.style.right) || initialRight;
    startBottom = parseFloat(root.style.bottom) || initialBottom;
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  });

  // 点击面板外部自动收起
  const onDocClick = (e: MouseEvent) => {
    if (!isOpen) return;
    const path = e.composedPath();
    if (!path.includes(host)) {
      setDrawerOpen(false);
    }
  };
  document.addEventListener('mousedown', onDocClick);

  // 语言切换按钮（中 / EN / 日本語）
  langBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang as LangKey;
      if (!next || !I18N[next]) return;
      prefs.lang = next;
      savePrefs(prefs);
      applyLanguageUI();
    });
  });

  // 季节切换按钮
  seasonBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.season as SeasonKey;
      if (!next) return;
      applySeasonUI(next);
      savePrefs(prefs);
      cb.onSeasonChange(next);
      if (next === 'christmas') {
        const vMeta = CHRISTMAS_VARIANTS[currentChristmasVariant];
        showToast(t().toastSwitched(vMeta.icon, t().christmasVariants[currentChristmasVariant].label));
      } else {
        showToast(t().toastSwitched(SEASON_ICONS[next], t().seasons[next].label));
      }
    });
  });

  // 圣诞子氛围切换按钮
  xmasBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const variant = btn.dataset.xmas as ChristmasVariant;
      if (!variant || !CHRISTMAS_VARIANTS[variant]) return;
      applySeasonUI('christmas');
      applyChristmasVariantUI(variant);
      savePrefs(prefs);
      cb.onChristmasVariantChange?.(variant);
      showToast(
        t().toastSwitched(CHRISTMAS_VARIANTS[variant].icon, t().christmasVariants[variant].label)
      );
    });
  });

  // 启停开关
  enableBtn.addEventListener('click', () => {
    prefs.enabled = !prefs.enabled;
    enableBtn.classList.toggle('on', prefs.enabled);
    enableBtn.textContent = prefs.enabled ? t().enabledOn : t().enabledOff;
    pill.classList.toggle('paused', !prefs.enabled);
    savePrefs(prefs);
    cb.onEnabledChange(prefs.enabled);
    showToast(prefs.enabled ? t().toastEnabled : t().toastPaused);
  });

  // 四个参数滑块
  densitySlider.addEventListener('input', () => {
    const v = Number(densitySlider.value) / 100;
    applyOptionsUI({ densityScale: v });
    savePrefs(prefs);
    cb.onOptionsChange({ densityScale: v });
  });

  windSlider.addEventListener('input', () => {
    const v = Number(windSlider.value);
    applyOptionsUI({ baseWind: v });
    savePrefs(prefs);
    cb.onOptionsChange({ baseWind: v });
  });

  textureSlider.addEventListener('input', () => {
    const v = Number(textureSlider.value) / 100;
    applyOptionsUI({ textureOpacity: v });
    savePrefs(prefs);
    cb.onOptionsChange({ textureOpacity: v });
  });

  fallHeightSlider.addEventListener('input', () => {
    const v = Number(fallHeightSlider.value);
    applyOptionsUI({ fallHeight: v });
    savePrefs(prefs);
    cb.onOptionsChange({ fallHeight: v });
  });

  // 重置顶边效果
  resetTopBtn.addEventListener('click', () => {
    cb.onResetTopEdge();
    showToast(t().toastResetTop);
  });

  // 模拟 AI 思考
  const setThinkingUI = (active: boolean) => {
    isThinking = active;
    thinkBtn.classList.toggle('active', active);
    thinkBtn.textContent = active ? t().stopThinking : t().simThinking;
    cb.onThinkingChange(active);
    clearTimeout(thinkingTimer);
    if (active) {
      showToast(t().toastThinking, 3000);
      thinkingTimer = window.setTimeout(() => {
        setThinkingUI(false);
        showToast(t().toastThinkingEnd);
      }, 3000);
    }
  };

  thinkBtn.addEventListener('click', () => {
    setThinkingUI(!isThinking);
  });

  // 屏蔽原生飘雪开关
  hideNativeSnowInput.addEventListener('change', () => {
    prefs.hideNativeSnow = hideNativeSnowInput.checked;
    savePrefs(prefs);
    cb.onHideNativeSnowChange(prefs.hideNativeSnow);
    showToast(prefs.hideNativeSnow ? t().toastHideSnowOn : t().toastHideSnowOff);
  });

  // 恢复默认参数
  resetDefaultBtn.addEventListener('click', () => {
    const defaults: Partial<EngineConfig> = {
      densityScale: DEFAULT_PREFS.densityScale,
      baseWind: DEFAULT_PREFS.baseWind,
      textureOpacity: DEFAULT_PREFS.textureOpacity,
      fallHeight: DEFAULT_PREFS.fallHeight,
    };
    applyOptionsUI(defaults);
    savePrefs(prefs);
    cb.onOptionsChange(defaults);
    showToast(t().toastDefaults);
  });

  // 快捷键 Ctrl + Alt + S 循环切换季节；Ctrl + Alt + C 切换圣诞子氛围
  const onKeyDown = (e: KeyboardEvent) => {
    if (e.ctrlKey && e.altKey && !e.shiftKey && e.key.toLowerCase() === 's') {
      e.preventDefault();
      const idx = SEASON_ORDER.indexOf(currentSeason);
      const next = SEASON_ORDER[(idx + 1) % SEASON_ORDER.length];
      applySeasonUI(next);
      savePrefs(prefs);
      cb.onSeasonChange(next);
      if (next === 'christmas') {
        showToast(
          t().toastSwitched(
            CHRISTMAS_VARIANTS[currentChristmasVariant].icon,
            t().christmasVariants[currentChristmasVariant].label
          )
        );
      } else {
        showToast(t().toastSwitched(SEASON_ICONS[next], t().seasons[next].label));
      }
    } else if (e.ctrlKey && e.altKey && !e.shiftKey && e.key.toLowerCase() === 'c') {
      e.preventDefault();
      const idx = CHRISTMAS_VARIANT_ORDER.indexOf(currentChristmasVariant);
      const nextVar = CHRISTMAS_VARIANT_ORDER[(idx + 1) % CHRISTMAS_VARIANT_ORDER.length];
      applySeasonUI('christmas');
      applyChristmasVariantUI(nextVar);
      savePrefs(prefs);
      cb.onChristmasVariantChange?.(nextVar);
      showToast(
        t().toastSwitched(CHRISTMAS_VARIANTS[nextVar].icon, t().christmasVariants[nextVar].label)
      );
    }
  };
  window.addEventListener('keydown', onKeyDown);

  return {
    syncSeason(season: SeasonKey) {
      applySeasonUI(season);
      savePrefs(prefs);
    },
    syncChristmasVariant(variant: ChristmasVariant) {
      applyChristmasVariantUI(variant);
      savePrefs(prefs);
    },
    syncOptions(opts: Partial<EngineConfig>) {
      applyOptionsUI(opts);
      savePrefs(prefs);
    },
    destroy() {
      clearTimeout(thinkingTimer);
      clearTimeout(toastTimer);
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      host.remove();
    },
  };
}
