import { SeasonsEngine, BUILTIN_THEMES, springTheme, summerTheme, autumnTheme, winterTheme } from './index';
import { mountAntigravity, detectSeasonByMonth } from './adapters/AntigravityAdapter';

export {
  SeasonsEngine,
  BUILTIN_THEMES,
  springTheme,
  summerTheme,
  autumnTheme,
  winterTheme,
  mountAntigravity,
  detectSeasonByMonth,
};

// 作为单文件脚本注入时自动挂载（可通过 window.__FOUR_SEASONS_NO_AUTO__ = true 关闭自动挂载）
if (typeof window !== 'undefined' && !(window as any).__FOUR_SEASONS_NO_AUTO__) {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => mountAntigravity());
  } else {
    mountAntigravity();
  }
}
