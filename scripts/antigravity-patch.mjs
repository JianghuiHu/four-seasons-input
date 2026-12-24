#!/usr/bin/env node
/**
 * Four-Seasons AI Input -> Antigravity 主窗口安全注入/卸载脚本
 *
 * 原理：与 Antigravity2-cn 相同，通过向 app.asar 内的 dist/preload.js 追加独立标记区块，
 * 在不破坏官方原版备份 (app.asar.bak) 与 Antigravity2-cn 汉化的前提下，幂等挂载/更新/卸载特效。
 *
 * 用法：
 *   node scripts/antigravity-patch.mjs install          # 注入或更新特效（需先完全退出 Antigravity）
 *   node scripts/antigravity-patch.mjs uninstall        # 仅移除四季特效，保留汉化
 *   node scripts/antigravity-patch.mjs uninstall --restore-backup  # 直接用本脚本备份还原 app.asar
 *   node scripts/antigravity-patch.mjs status           # 查看当前注入状态（只读）
 */

import { execFileSync, execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PROJECT_ROOT = path.resolve(__dirname, '..');
const BUNDLE_PATH = path.join(PROJECT_ROOT, 'dist', 'four-seasons-inject.iife.js');

const MARKER_START = '/* --- FOUR SEASONS AI INPUT START --- */';
const MARKER_END = '/* --- FOUR SEASONS AI INPUT END --- */';
const CN_MARKER = '/* --- ANTIGRAVITY CHINESE LOCALIZATION START --- */';

function detectDefaultResourcesDir() {
  if (process.env.ANTIGRAVITY_RESOURCES) {
    return process.env.ANTIGRAVITY_RESOURCES;
  }
  if (process.platform === 'darwin') {
    const candidates = [
      '/Applications/Antigravity.app/Contents/Resources',
      path.join(os.homedir(), 'Applications', 'Antigravity.app', 'Contents', 'Resources'),
    ];
    for (const c of candidates) {
      if (fs.existsSync(path.join(c, 'app.asar'))) return c;
    }
    return candidates[0];
  }
  return path.join(process.env.LOCALAPPDATA || '', 'Programs', 'antigravity', 'resources');
}

function parseArgs(argv) {
  const args = argv.slice(2);
  let command = 'install';
  let resourcesDir = detectDefaultResourcesDir();
  let restoreBackup = false;
  let force = false;

  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (['install', 'uninstall', 'status'].includes(a)) {
      command = a;
    } else if (a === '--resources' && args[i + 1]) {
      resourcesDir = args[++i];
    } else if (a === '--restore-backup') {
      restoreBackup = true;
    } else if (a === '--force') {
      force = true;
    }
  }
  return { command, resourcesDir, restoreBackup, force };
}

function isAntigravityRunning() {
  try {
    if (process.platform === 'win32') {
      const out = execSync('tasklist /FI "IMAGENAME eq Antigravity.exe" /NH', {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'ignore'],
      });
      return /antigravity\.exe/i.test(out);
    }
    if (process.platform === 'darwin') {
      execSync('pgrep -x Antigravity', { stdio: 'ignore' });
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

function runNpm(npmArgs, cwd) {
  const isWin = process.platform === 'win32';
  const cmd = isWin ? 'cmd.exe' : 'npm';
  const fullArgs = isWin ? ['/c', 'npm', ...npmArgs] : npmArgs;
  execFileSync(cmd, fullArgs, { cwd, stdio: 'inherit' });
}

function ensureBundleBuilt() {
  if (fs.existsSync(BUNDLE_PATH)) return;
  const pkgPath = path.join(PROJECT_ROOT, 'package.json');
  if (!fs.existsSync(pkgPath)) {
    console.error(`[错误] 未找到打包产物: ${BUNDLE_PATH}`);
    process.exit(1);
  }
  console.log('[准备] 未检测到 dist/four-seasons-inject.iife.js（你可能下载了源码包），正在自动构建...');
  if (!fs.existsSync(path.join(PROJECT_ROOT, 'node_modules'))) {
    console.log('[准备] 首次构建，正在安装依赖 (npm install)...');
    runNpm(['install'], PROJECT_ROOT);
  }
  console.log('[准备] 正在打包注入脚本 (npm run build:bundle)...');
  runNpm(['run', 'build:bundle'], PROJECT_ROOT);
  if (!fs.existsSync(BUNDLE_PATH)) {
    console.error(`[错误] 自动构建完成但仍未找到产物: ${BUNDLE_PATH}`);
    process.exit(1);
  }
  console.log('[准备] 自动构建成功，继续执行注入...\n');
}

function runAsar(asarArgs, cwd) {
  const isWin = process.platform === 'win32';
  const cmd = isWin ? 'cmd.exe' : 'npx';
  const fullArgs = isWin ? ['/c', 'npx', '--yes', '@electron/asar', ...asarArgs] : ['--yes', '@electron/asar', ...asarArgs];
  execFileSync(cmd, fullArgs, { cwd, stdio: 'inherit' });
}

function stripExistingBlock(source) {
  const startIdx = source.indexOf(MARKER_START);
  const endIdx = source.indexOf(MARKER_END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return { cleaned: source, hadBlock: false };
  }
  const before = source.slice(0, startIdx).replace(/\r?\n\s*$/, '');
  const after = source.slice(endIdx + MARKER_END.length).replace(/^\r?\n/, '');
  const joined = after ? `${before}\n${after}` : `${before}\n`;
  return { cleaned: joined, hadBlock: true };
}

function buildInjectedBlock(iifeCode) {
  return [
    '',
    MARKER_START,
    ';(function () {',
    '  try {',
    "    if (typeof window === 'undefined' || typeof document === 'undefined') return;",
    '    // 运行 Four-Seasons AI Input IIFE',
    iifeCode.trim(),
    '',
    '    // 将控制接口安全桥接到 DevTools 主世界（window.__FOUR_SEASONS_CTRL__）',
    '    try {',
    "      const { contextBridge } = require('electron');",
    "      if (contextBridge && typeof contextBridge.exposeInMainWorld === 'function') {",
    "        contextBridge.exposeInMainWorld('__FOUR_SEASONS_CTRL__', {",
    "          setSeason: (s) => window.__FOUR_SEASONS__?.setSeason(s),",
    "          setChristmasVariant: (v) => window.__FOUR_SEASONS__?.setChristmasVariant(v),",
    "          updateOptions: (o) => window.__FOUR_SEASONS__?.updateOptions(o),",
    "          setThinking: (b) => window.__FOUR_SEASONS__?.setThinking(b),",
    "          resetTopEdge: () => window.__FOUR_SEASONS__?.resetTopEdge(),",
    "          destroy: () => window.__FOUR_SEASONS__?.destroy(),",
    "          remount: (o) => typeof FourSeasonsInput !== 'undefined' && FourSeasonsInput.mountAntigravity(o),",
    '        });',
    '      }',
    '    } catch (_) {',
    '      // 若未开启 contextIsolation 或已暴露则忽略',
    '    }',
    '  } catch (err) {',
    "    console.error('[Four-Seasons] 注入执行异常（已隔离，不影响主程序）:', err);",
    '  }',
    '})();',
    MARKER_END,
    '',
  ].join('\n');
}

function readPreloadFromAsar(asarPath) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-fs-status-'));
  try {
    runAsar(['extract-file', asarPath, 'dist/preload.js'], tmpDir);
    return fs.readFileSync(path.join(tmpDir, 'preload.js'), 'utf8');
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

function main() {
  const { command, resourcesDir, restoreBackup, force } = parseArgs(process.argv);
  const asarPath = path.join(resourcesDir, 'app.asar');
  const fsBackupPath = path.join(resourcesDir, 'app.asar.fourseasons.bak');
  const origBackupPath = path.join(resourcesDir, 'app.asar.bak');

  if (!fs.existsSync(asarPath)) {
    console.error(`[错误] 未找到 Antigravity 核心包: ${asarPath}`);
    console.error('请确认 Antigravity 安装目录，或通过 --resources <目录> 指定 resources 路径。');
    process.exit(1);
  }

  if (command === 'status') {
    console.log(`[信息] 目标目录: ${resourcesDir}`);
    const preload = readPreloadFromAsar(asarPath);
    console.log(`[状态] Antigravity2-cn 汉化: ${preload.includes(CN_MARKER) ? '已注入' : '未检测到'}`);
    console.log(`[状态] Four-Seasons 特效  : ${preload.includes(MARKER_START) ? '已注入' : '未注入'}`);
    console.log(`[备份] 官方原版备份 (app.asar.bak)             : ${fs.existsSync(origBackupPath) ? '存在' : '无'}`);
    console.log(`[备份] 特效前备份   (app.asar.fourseasons.bak) : ${fs.existsSync(fsBackupPath) ? '存在' : '无'}`);
    return;
  }

  if (!force && isAntigravityRunning()) {
    console.error('[中止] 检测到 Antigravity.exe 正在运行！');
    console.error('请先完全退出 Antigravity（包括系统托盘图标），再重新运行此脚本。');
    process.exit(1);
  }

  if (command === 'uninstall' && restoreBackup) {
    if (!fs.existsSync(fsBackupPath)) {
      console.error(`[错误] 未找到备份文件: ${fsBackupPath}`);
      process.exit(1);
    }
    fs.copyFileSync(fsBackupPath, asarPath);
    console.log('[完成] 已从 app.asar.fourseasons.bak 完整还原 app.asar。');
    return;
  }

  if (command === 'install') {
    ensureBundleBuilt();
    if (!fs.existsSync(fsBackupPath)) {
      fs.copyFileSync(asarPath, fsBackupPath);
      console.log(`[备份] 已创建注入前备份: ${fsBackupPath}（未改动原版 app.asar.bak）`);
    }
  }

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ag-fs-patch-'));
  const extractDir = path.join(tmpDir, 'extracted');
  const newAsarPath = path.join(tmpDir, 'app.asar.new');

  try {
    console.log('[1/3] 正在解包 app.asar ...');
    runAsar(['extract', asarPath, extractDir], tmpDir);

    const preloadPath = path.join(extractDir, 'dist', 'preload.js');
    if (!fs.existsSync(preloadPath)) {
      throw new Error(`解包后未找到 dist/preload.js（可能 Antigravity 版本结构已变化）`);
    }

    const originalPreload = fs.readFileSync(preloadPath, 'utf8');
    const { cleaned, hadBlock } = stripExistingBlock(originalPreload);

    if (command === 'uninstall') {
      if (!hadBlock) {
        console.log('[提示] 当前 app.asar 中未检测到 Four-Seasons 特效注入，无需卸载。');
        return;
      }
      fs.writeFileSync(preloadPath, cleaned, 'utf8');
      console.log('[2/3] 已从 dist/preload.js 移除 Four-Seasons 特效（已保留原有汉化）...');
    } else {
      const iifeCode = fs.readFileSync(BUNDLE_PATH, 'utf8');
      const patched = cleaned + buildInjectedBlock(iifeCode);
      fs.writeFileSync(preloadPath, patched, 'utf8');
      console.log(
        `[2/3] 已${hadBlock ? '更新' : '注入'} Four-Seasons AI Input 到 dist/preload.js (${(iifeCode.length / 1024).toFixed(1)} KB)...`
      );
    }

    console.log('[3/3] 正在重新打包 app.asar ...');
    runAsar(['pack', extractDir, newAsarPath], tmpDir);

    const stat = fs.statSync(newAsarPath);
    if (stat.size < 100_000) {
      throw new Error(`打包结果异常过小 (${stat.size} bytes)，已中止替换以保护原文件`);
    }

    fs.copyFileSync(newAsarPath, asarPath);
    console.log('');
    console.log(
      command === 'install'
        ? '[成功] Four-Seasons AI Input 已安全挂载！现在可以重新启动 Antigravity。'
        : '[成功] Four-Seasons AI Input 已卸载！现在可以重新启动 Antigravity。'
    );
    if (command === 'install') {
      console.log("提示：打开 DevTools 控制台后可调用 __FOUR_SEASONS_CTRL__.setSeason('spring'|'summer'|'autumn'|'winter'|'christmas') 或 setChristmasVariant('pine'|'hearth'|'starfall'|'aurora') 切换主题。");
    }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

try {
  main();
} catch (err) {
  console.error('[失败]', err?.message || err);
  process.exit(1);
}
