<div align="center">

# 🌸 Four-Seasons AI Input

[简体中文](./README.md) | [English](./README.en.md) | **日本語**

AI チャット入力欄向けの軽量・ゼロ依存の**四季エフェクトエンジン**。**Antigravity** デスクトップアプリや任意の Web チャット画面へ非侵襲にマウントできます。

[![License: MIT](https://img.shields.io/badge/License-MIT-a3e635.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-38bdf8.svg)](https://jianghuihu.github.io/four-seasons-input/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178c6.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-6.0-646cff.svg)](https://vitejs.dev/)

<br />

![Four-Seasons AI Input Demo](./docs/four-seasons-demo.gif)

</div>

---

## ✨ 主な機能

- **4 つのプロシージャル Canvas テーマ（外部画像なし）**：
  - 🌸 **春 · 桜風**：舞い散る桜の花びらと若葉、入力欄上辺の揺れる草花、蔓と朝露の縁テクスチャ
  - 🌧️ **夏 · 夕立**：斜めの雨粒と遠雷の閃光、上辺の水紋と水しぶき、結露と水滴のガラス質感
  - 🍁 **秋 · 落葉**：楓・銀杏・柳の落葉、自動の秋風でバランスを保つ上辺の落ち葉、葉脈テクスチャ
  - ❄️ **冬 · 寒霜**：降り積もる雪、上辺のリアルタイム積雪とつらら、氷結晶の霜テクスチャ
- **フローティング設定パネル（Shadow DOM で完全分離）**：
  - 右下の半透明ピルボタンから**クリックで開閉、ドラッグで好きな位置へ移動・記憶**
  - **中文 / English / 日本語** の 3 言語切り替えを内蔵
  - **パーティクル密度、風速、縁の質感濃度、落下開始高さ（最大 1080px）**、上辺リセット、AI 思考デモ、有効/一時停止、初期値リセットに対応
  - すべての設定を `localStorage` に自動保存し、再起動後も維持
  - ショートカット `Ctrl + Alt + S` で四季を素早く切り替え
- **Antigravity デスクトップ最適化**：
  - 会話切替やウィンドウリサイズ時に入力欄へ自動再追従
  - 入力欄内部を `evenodd` クリッピングで抜くため、**文字の視認性やクリック操作を一切妨げません**
  - Antigravity 標準の 12 月雪エフェクト（`hidesnow`）を非表示にするトグルを内蔵
  - `Antigravity2-cn` などのパッチとも共存でき、アンインストール時は本エフェクトのみを安全に除去

---

## 🚀 Antigravity への導入方法

### 方法 1：GitHub Release のビルド済み ZIP を使う（おすすめ）
1. リポジトリの **Releases** から最新の ZIP をダウンロードして展開します（[Node.js](https://nodejs.org/) が必要です）。
2. Antigravity を**完全に終了**します（システムトレイのアイコンも含む）。
3. **Windows**：`安装到Antigravity.bat` をダブルクリック / **macOS**：`安装到Antigravity.command` をダブルクリック。
4. Antigravity を再起動すると、右下に四季コントロールボタンが表示されます。

### 方法 2：ソースからビルドして注入する
```bash
git clone https://github.com/JianghuiHu/four-seasons-input.git
cd four-seasons-input
npm install
npm run build:bundle

# Antigravity を完全に終了してから実行してください
npm run patch:install
```

### アンインストール・復元
- **エフェクトのみ削除**：Antigravity を終了後、`从Antigravity卸载.bat`（macOS は `从Antigravity卸载.command`）を実行、または `npm run patch:uninstall`。
- **状態確認**：`npm run patch:status`。
- **バックアップから復元**：初回注入時に `app.asar.fourseasons.bak` が自動作成されます。以下で直接復元可能です：
  ```bash
  node scripts/antigravity-patch.mjs uninstall --restore-backup
  ```

> **補足**：Antigravity 本体の自動アップデートにより `app.asar` が上書きされた場合は、再度インストールスクリプトを実行するだけで復活します。

---

## 💻 ローカル開発と Web 埋め込み

```bash
# Playground プレビューを起動
npm run dev

# 型チェック
npm run typecheck

# 単一 IIFE スクリプトをビルド -> dist/four-seasons-inject.iife.js
npm run build:bundle

# GitHub Pages 用静的デモをビルド -> dist-playground/
npm run build:playground
```

### 任意の Web ページで使用する
`dist/four-seasons-inject.iife.js` を読み込むだけで自動マウントされます。ES モジュールとしても利用可能です：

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

ctrl?.setSeason('autumn');
ctrl?.setThinking(true);
```

DevTools コンソール（`Ctrl + Shift + I`）からの直接操作にも対応しています：
```js
__FOUR_SEASONS_CTRL__.setSeason('spring') // 'spring' | 'summer' | 'autumn' | 'winter'
```

---

## ⚠️ 免責事項
本プロジェクトは Antigravity のローカル `app.asar` 内 `dist/preload.js` にエフェクトを追加する非公式オープンソースツールです。Google および Antigravity 開発チームとは無関係です。実行前に自動バックアップが作成されます。

## 📄 License
[MIT](./LICENSE)
