export { SeasonsEngine } from './core/Engine';
export type { EngineOptions } from './core/Engine';
export type { ThemePlugin, ThemeContext, AgentState, EngineConfig } from './themes/types';

export { springTheme } from './themes/spring';
export { summerTheme } from './themes/summer';
export { autumnTheme } from './themes/autumn';
export { winterTheme } from './themes/winter';
export {
  christmasTheme,
  CHRISTMAS_THEMES,
  CHRISTMAS_VARIANTS,
  CHRISTMAS_VARIANT_ORDER,
  createChristmasTheme,
} from './themes/christmas';
export type { ChristmasVariant, ChristmasVariantMeta } from './themes/christmas';

import { springTheme } from './themes/spring';
import { summerTheme } from './themes/summer';
import { autumnTheme } from './themes/autumn';
import { winterTheme } from './themes/winter';
import { christmasTheme } from './themes/christmas';

export const BUILTIN_THEMES = {
  spring: springTheme,
  summer: summerTheme,
  autumn: autumnTheme,
  winter: winterTheme,
  christmas: christmasTheme,
} as const;
