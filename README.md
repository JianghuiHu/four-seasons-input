<div align="center">

# 🌸 Four-Seasons AI Input

**简体中文** | [English](./README.en.md) | [日本語](./README.ja.md)

为 AI 对话输入框打造的轻量级**四季动态视觉引擎**，支持无侵入挂载到 **Antigravity** 桌面客户端及任意 Web 聊天界面。

[![License: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-38bdf8.svg)](https://jianghuihu.github.io/four-seasons-input/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646cff.svg)](https://vitejs.dev/)

<br />

![Four-Seasons AI Input Demo](./docs/four-seasons-demo.gif)

</div>

---

## ✨ 特性

- **五套纯程序化 Canvas 主题（零外部图片依赖）**：
  - 🌸 **春 · 盎然**：樱花瓣与嫩叶飘落、顶边摇曳青草与小花、藤蔓露珠边缘质感
  - 🌧️ **夏 · 阵雨**：斜雨丝与远景微闪电、顶边水波纹与雨滴溅射、水汽水痕玻璃质感
  - 🍁 **秋 · 落叶**：枫叶 / 银杏 / 柳叶飘落、顶边动态平衡落叶堆（自动秋风吹散不堆积）、叶脉纹理
  - ❄️ **冬 · 寒霜**：飘雪、顶边实时物理积雪与冰棱、冰晶霜花边缘质感
  - 🎄 **圣诞 · 暗夜限定（内置 4 套圣诞子氛围）**：
    - 🎄 **圣诞松灯**：松针红果、微雪堆积、悬垂呼吸彩灯串与香槟金星尘
    - 🕯️ **暖炉姜饼**：上升暖金炉火星光、糖霜雪顶与烛光星芒
    - ❄️ **平安星雪**：六角晶雪、微闪星芒与悬垂水晶星坠
    - 🌌 **极光驯鹿**：克制暗夜流动极光幕、极光映雪顶边与远景驯鹿雪橇彩蛋
- **可操控悬浮面板（Shadow DOM 隔离）**：
  - 右下角半透明胶囊，**点击展开/收起，按住拖动位置自动记忆**
  - 内置 **中文 / English / 日本語** 三语切换
  - 支持实时调节 **粒子密度、风速、边缘质感浓度、飘落高度（最高 1080px）**，以及重置顶边、模拟 AI 思考、一键启停、恢复默认
  - 所有设置自动持久化到 `localStorage`，重启客户端自动恢复
  - 支持全局快捷键 `Ctrl + Alt + S` 快速循环切换四季/圣诞，`Ctrl + Alt + C` 快速切换 4 套圣诞子氛围
- **深度适配 Antigravity 桌面端**：
  - 自动锁定可见聊天输入框，支持会话切换与窗口缩放实时重吸附
  - 渲染时自动挖空输入框内部区域，**不遮挡文字、不拦截点击**
  - 内置 **屏蔽原生飘雪（`hidesnow`）** 开关，避免与 12 月官方雪花背景重叠
  - 与 `Antigravity2-cn` 中文汉化完全共存，卸载时仅移除特效区块、保留汉化

---

## 🚀 安装到 Antigravity（推荐）

### 方式一：下载 GitHub Release 成品包（即下即用，无需编译）
1. 前往本仓库右侧 **Releases** 下载最新压缩包并解压（需本机已安装 [Node.js](https://nodejs.org/)）。
2. **完全退出** Antigravity（包括系统托盘图标）。
3. **Windows**：双击运行 `安装到Antigravity.bat`；**macOS**：双击运行 `安装到Antigravity.command`。
4. 重新打开 Antigravity，右下角即可看到四季控制悬浮按钮。

### 方式二：从源码构建并注入
```bash
git clone https://github.com/JianghuiHu/four-seasons-input.git
cd four-seasons-input
npm install
npm run build:bundle

# 请先完全退出 Antigravity，再执行注入：
npm run patch:install
```

### 卸载与安全回滚
- **仅卸载特效（保留 `Antigravity2-cn` 汉化）**：完全退出 Antigravity 后双击 `从Antigravity卸载.bat`（macOS 运行 `从Antigravity卸载.command`），或执行 `npm run patch:uninstall`。
- **查看当前注入状态**：运行 `npm run patch:status`。
- **备份还原**：首次注入时脚本会自动备份 `app.asar.fourseasons.bak`（不会覆盖原有 `app.asar.bak`）。如需直接用备份还原，退出客户端后运行：
  ```bash
  node scripts/antigravity-patch.mjs uninstall --restore-backup
  ```

> **提示**：Antigravity 官方版本自动更新或重新运行汉化脚本后，会覆盖 `app.asar`，只需再次退出客户端并重新运行一次安装脚本即可恢复。

---

## 💻 本地预览与二次开发

```bash
# 启动交互式 Playground 演示页
npm run dev

# 类型检查
npm run typecheck

# 打包单文件 IIFE 注入脚本 -> dist/four-seasons-inject.iife.js
npm run build:bundle

# 打包静态演示站（用于 GitHub Pages） -> dist-playground/
npm run build:playground
```

### 在任意 Web 页面中使用
直接引入编译产物 `dist/four-seasons-inject.iife.js` 即可自动识别输入框并挂载；或作为 ES 模块引入：

```ts
import { mountAntigravity } from './dist/four-seasons.es.js';

const ctrl = mountAntigravity({
  season: 'auto',      // 'spring' | 'summer' | 'autumn' | 'winter' | 'auto'
  densityScale: 1.0,
  baseWind: 0.3,
  textureOpacity: 0.78,
  fallHeight: 280,
  showControls: true,
});

// 运行时控制
ctrl?.setSeason('autumn');
ctrl?.setThinking(true);
```

在 Antigravity 开发者工具（`Ctrl + Shift + I`）控制台中也可直接调用桥接接口：
```js
__FOUR_SEASONS_CTRL__.setSeason('christmas') // 'spring' | 'summer' | 'autumn' | 'winter' | 'christmas'
__FOUR_SEASONS_CTRL__.setChristmasVariant('aurora') // 'pine' | 'hearth' | 'starfall' | 'aurora'
```

---

## ⚠️ 免责声明
本项目为第三方开源前端视觉增强脚本，通过本地修改 Electron 应用包 `app.asar` 的 `dist/preload.js` 实现界面挂载，与 Google / Antigravity 官方无关联。注入前会自动备份，请在使用前知悉并按需备份重要数据。

## 📄 License
[MIT](./LICENSE)
