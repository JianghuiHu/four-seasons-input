export { SeasonsEngine } from './core/Engine';
export type { EngineOptions } from './core/Engine';
export type { ThemePlugin, ThemeContext, AgentState, EngineConfig } from './themes/types';

export { springTheme } from './themes/spring';
export { summerTheme } from './themes/summer';
export { autumnTheme } from './themes/autumn';
export { winterTheme } from './themes/winter';

import { springTheme } from './themes/spring';
import { summerTheme } from './themes/summer';
import { autumnTheme } from './themes/autumn';
import { winterTheme } from './themes/winter';

export const BUILTIN_THEMES = {
  spring: springTheme,
  summer: summerTheme,
  autumn: autumnTheme,
  winter: winterTheme,
} as const;
