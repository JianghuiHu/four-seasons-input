import { SeasonsEngine, BUILTIN_THEMES, CHRISTMAS_THEMES, type ChristmasVariant } from '../src/index';

type SeasonKey = keyof typeof BUILTIN_THEMES;

const inputOuterShell = document.getElementById('inputOuterShell')!;
const promptInput = document.getElementById('promptInput') as HTMLTextAreaElement;
const statusToast = document.getElementById('statusToast')!;
const toastSpinner = document.getElementById('toastSpinner')!;
const toastText = document.getElementById('toastText')!;
const sendIcon = document.getElementById('sendIcon')!;
const stopIcon = document.getElementById('stopIcon')!;
const xmasSubNav = document.getElementById('xmasSubNav')!;

let currentChristmasVariant: ChristmasVariant = 'pine';

const engine = new SeasonsEngine(inputOuterShell, {
  theme: CHRISTMAS_THEMES[currentChristmasVariant],
  densityScale: 1.0,
  baseWind: 0.3,
  textureOpacity: 0.78,
  fallHeight: 280,
});
engine.start();

// 轻量悬浮提示
let toastTimer: number | undefined;
let thinkingTimer: number | undefined;
let isThinking = false;

function showToast(text: string, showSpinner = false, duration = 2200) {
  toastText.textContent = text;
  toastSpinner.classList.toggle('hidden', !showSpinner);
  statusToast.classList.remove('opacity-0', 'translate-y-2');
  statusToast.classList.add('opacity-100', 'translate-y-0');

  clearTimeout(toastTimer);
  if (!showSpinner) {
    toastTimer = window.setTimeout(() => {
      statusToast.classList.add('opacity-0', 'translate-y-2');
      statusToast.classList.remove('opacity-100', 'translate-y-0');
    }, duration);
  }
}

function setThinkingState(active: boolean, promptText = '') {
  isThinking = active;
  engine.setAgentState(active ? 'thinking' : 'idle');
  clearTimeout(thinkingTimer);
  if (active) {
    sendIcon.classList.add('hidden');
    stopIcon.classList.remove('hidden');
    showToast(
      promptText
        ? `AI 思考中：「${promptText.slice(0, 14)}${promptText.length > 14 ? '...' : ''}」`
        : 'AI 思考中 · 风速与粒子已增强',
      true
    );
    thinkingTimer = window.setTimeout(() => {
      setThinkingState(false);
      showToast('生成完成', false, 1500);
    }, 3000);
  } else {
    sendIcon.classList.remove('hidden');
    stopIcon.classList.add('hidden');
    statusToast.classList.add('opacity-0', 'translate-y-2');
    statusToast.classList.remove('opacity-100', 'translate-y-0');
  }
}

// 顶部四季 + 圣诞切换胶囊
const seasonBtns = document.querySelectorAll<HTMLButtonElement>('.season-btn');
const xmasSubBtns = document.querySelectorAll<HTMLButtonElement>('.xmas-sub-btn');

seasonBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const mode = btn.dataset.mode as SeasonKey;
    if (!mode || !BUILTIN_THEMES[mode]) return;
    seasonBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === mode));
    xmasSubNav.classList.toggle('hidden', mode !== 'christmas');
    if (mode === 'christmas') {
      engine.setTheme(CHRISTMAS_THEMES[currentChristmasVariant]);
    } else {
      engine.setTheme(BUILTIN_THEMES[mode]);
    }
  });
});

xmasSubBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const variant = btn.dataset.xmas as ChristmasVariant;
    if (!variant || !CHRISTMAS_THEMES[variant]) return;
    currentChristmasVariant = variant;
    xmasSubBtns.forEach((b) => b.classList.toggle('active', b.dataset.xmas === variant));
    seasonBtns.forEach((b) => b.classList.toggle('active', b.dataset.mode === 'christmas'));
    xmasSubNav.classList.remove('hidden');
    engine.setTheme(CHRISTMAS_THEMES[variant]);
  });
});

// 右上角参数抽屉
const toggleDrawerBtn = document.getElementById('toggleDrawerBtn')!;
const controlDrawer = document.getElementById('controlDrawer')!;
toggleDrawerBtn.addEventListener('click', () => {
  controlDrawer.classList.toggle('hidden');
});

document.getElementById('densitySlider')!.addEventListener('input', (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  document.getElementById('densityVal')!.textContent = `${v}%`;
  engine.updateOptions({ densityScale: v / 100 });
});

document.getElementById('windSlider')!.addEventListener('input', (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  document.getElementById('windVal')!.textContent = v.toFixed(1);
  engine.updateOptions({ baseWind: v });
});

document.getElementById('textureSlider')!.addEventListener('input', (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  document.getElementById('textureVal')!.textContent = `${v}%`;
  engine.updateOptions({ textureOpacity: v / 100 });
});

document.getElementById('fallHeightSlider')!.addEventListener('input', (e) => {
  const v = Number((e.target as HTMLInputElement).value);
  document.getElementById('fallHeightVal')!.textContent = `${v}px`;
  engine.updateOptions({ fallHeight: v });
});

document.getElementById('resetTopBtn')!.addEventListener('click', () => {
  const msg = engine.resetTopEdge();
  showToast(msg);
});

document.getElementById('simThinkingBtn')!.addEventListener('click', () => {
  setThinkingState(true);
});

// 打字联动
promptInput.addEventListener('input', () => {
  promptInput.style.height = 'auto';
  promptInput.style.height = Math.min(promptInput.scrollHeight, 130) + 'px';
  engine.notifyTyping();
});

function handleSubmitOrStop() {
  if (isThinking) {
    setThinkingState(false);
    showToast('已停止生成');
    return;
  }
  const text = promptInput.value.trim();
  promptInput.value = '';
  promptInput.style.height = 'auto';
  engine.syncLayout();
  setThinkingState(true, text);
}

document.getElementById('sendStopBtn')!.addEventListener('click', handleSubmitOrStop);
promptInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleSubmitOrStop();
  }
});

document.getElementById('modelBtn')!.addEventListener('click', () => showToast('Gemini 4 Neon Medium'));
document.getElementById('turboBtn')!.addEventListener('click', () => showToast('极速 (Turbo) 模式已开启'));
document.getElementById('voiceBtn')!.addEventListener('click', () => showToast('实时语音已就绪'));
