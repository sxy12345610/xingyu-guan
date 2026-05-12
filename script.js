// ==========================================
// 星隅小馆 —— 平行世界治愈系盲盒小程序
// 技术栈: 纯前端 HTML/CSS/JS
// AI-USAGE-START
// 本文件核心逻辑由人工设计，以下部分使用AI辅助：
// 1. 数据文件(lives.js/jobs.js/actions.js)由智谱AI生成诗意素材并组合
// 2. AI聊天模块Prompt设计与异常处理由AI辅助优化
// 3. UI治愈系文案由AI基于"温暖树洞"风格润色
// AI-USAGE-END
// ==========================================

// ===== 配置区（请在此处填写你的API Key） =====
const ZHIPU_API_KEY = ''; // ← 填入你的智谱AI API Key

// ===== 全局状态 =====
const state = {
  user: { name: '', gender: '', age: 19, stage: '', mood: '' },
  currentDraw: { lives: [], jobs: [], action: '', timestamp: null, stage: '', category: '' },
  favorites: [],
  history: [],
  bottles: [],
  chatHistory: [],
  totalDraws: 0,
  moodHistory: [],
  isJudgeMode: false,
  isDemoMode: false,
  demoStep: 0,
  installEvent: null,
  flippedCount: 0,
};

// ===== 工具函数 =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);
const rand = (n) => Math.floor(Math.random() * n);
const nowStr = () => new Date().toLocaleString('zh-CN', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
const storage = {
  get: (k, def) => {
    try {
      return JSON.parse(localStorage.getItem(k)) || def;
    } catch(e) {
      return def;
    }
  },
  set: (k, v) => localStorage.setItem(k, JSON.stringify(v)),
};

// ===== 常量 =====
const MOOD_SCORE = {
  '开心': 2,
  '疲惫': -1,
  '迷茫': -1,
  '焦虑': -2,
  '生气': -2,
  '': 0
};

const STAGE_ICONS = {
  '大一/大二': '&#127890;',
  '大三/大四': '&#128218;',
  '研一/研二': '&#128300;',
  '毕业一年内': '&#127793;'
};

const STAGE_PRIORITY = {
  '大一/大二': ['学业压力', '社交孤独', '自我认同', '未来迷茫', '情感困惑', '就业焦虑'],
  '大三/大四': ['就业焦虑', '学业压力', '未来迷茫', '情感困惑', '社交孤独', '自我认同'],
  '研一/研二': ['学业压力', '就业焦虑', '未来迷茫', '社交孤独', '自我认同', '情感困惑'],
  '毕业一年内': ['就业焦虑', '未来迷茫', '自我认同', '社交孤独', '情感困惑', '学业压力']
};

// ===== 初始化：加载本地数据 =====
function initStorage() {
  state.favorites = storage.get('xingyu_favorites', []);
  state.history = storage.get('xingyu_history', []);
  state.bottles = storage.get('xingyu_bottles', []);
  state.totalDraws = storage.get('xingyu_totalDraws', 0);
  state.moodHistory = storage.get('xingyu_moodHistory', []);
  state.chatHistory = storage.get('xingyu_chat', []);
  const savedUser = storage.get('xingyu_user', null);
  if (savedUser) state.user = savedUser;
}

// ===== 页面路由 =====
function showPage(name) {
  $$('.page').forEach(p => p.classList.remove('active'));
  $(`#page-${name}`).classList.add('active');
  $$('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.target === name));
  window.scrollTo(0, 0);
  
  // 更新粒子效果
  if (name === 'welcome' || name === 'register') initParticles('welcome');
  else if (name === 'draw') initParticles('draw');
  else destroyParticles();
}

// ===== 评委模式检测 =====
function checkJudgeMode() {
  const params = new URLSearchParams(location.search);
  if (params.get('mode') === 'judge') {
    state.isJudgeMode = true;
    $('#judge-register').classList.remove('hidden');
    document.title = '【评审模式】星隅小馆';
    // 自动填充
    $('#reg-name').value = '评审体验者';
    state.user.gender = '保密';
    state.user.age = 19;
    state.user.stage = '大三/大四';
    const genderBtn = document.querySelector('.gender-btn[data-gender="保密"]');
    if (genderBtn) genderBtn.classList.add('active');
    const stageBtn = document.querySelector('.stage-btn[data-stage="大三/大四"]');
    if (stageBtn) stageBtn.classList.add('active');
  }
}

// ===== 初始化流程 =====
function initApp() {
  // 模拟加载进度
  const bar = $('.loader-bar');
  if (bar) bar.style.width = '100%';
  setTimeout(() => {
    const loader = $('#loader');
    if (loader) loader.classList.add('hidden');
    initStorage();
    checkJudgeMode();
    initRegisterPage();
    initWelcomePage();
    initDrawPage();
    initResultPage();
    initMinePage();
    initChat();
    initNav();
    initPWA();
    initParticles('welcome');
    initEasterEgg();
  }, 1500);
}

// ===== 粒子背景 =====
let particlesInstance = null;
function initParticles(scene) {
  destroyParticles();
  if (!window.tsParticles) return;
  
  const config = scene === 'welcome' ? {
    particles: {
      number: { value: 40 },
      color: { value: '#d4a373' },
      opacity: { value: 0.3 },
      size: { value: 2 },
      move: { speed: 0.5, direction: 'bottom', outModes: 'out' }
    }
  } : {
    particles: {
      number: { value: 60 },
      color: { value: ['#d4a373', '#a89f91', '#e8e0d0'] },
      opacity: { value: 0.2 },
      size: { value: { min: 1, max: 3 } },
      move: { speed: 0.8, direction: 'none', outModes: 'out' }
    }
  };
  
  tsParticles.load('tsparticles', config).then(inst => particlesInstance = inst);
}

function destroyParticles() {
  if (particlesInstance) {
    particlesInstance.destroy();
    particlesInstance = null;
  }
}

// ===== PWA =====
function initPWA() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  }
  
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    state.installEvent = e;
    const prompt = $('#install-prompt');
    if (prompt) prompt.classList.remove('hidden');
  });
  
  const btnInstall = $('#btn-install');
  if (btnInstall) {
    btnInstall.addEventListener('click', () => {
      if (state.installEvent) state.installEvent.prompt();
    });
  }
  
  const btnClose = $('#btn-install-close');
  if (btnClose) {
    btnClose.addEventListener('click', () => {
      const prompt = $('#install-prompt');
      if (prompt) prompt.classList.add('hidden');
    });
  }
}

// ===== 底部导航 =====
function initNav() {
  document.querySelectorAll('.nav-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (target === 'result' && !state.currentDraw.timestamp) {
        alert('先抽一张卡片吧～');
        return;
      }
      if (target === 'mine') renderMinePage();
      showPage(target);
    });
  });
}

// ===== 隐藏菜单：连续点击标题5次 =====
function initEasterEgg() {
  let clicks = 0;
  const title = $('#main-title');
  if (!title) return;
  title.addEventListener('click', () => {
    clicks++;
    if (clicks >= 5) {
      clicks = 0;
      if (confirm('是否启动自动演示模式？')) startDemoMode();
    }
  });
}

// ===== 自动演示模式 =====
function startDemoMode() {
  state.isDemoMode = true;
  $('#demo-bar').classList.remove('hidden');
  updateDemoStep('自动填写注册信息');
  
  showPage('register');
  $('#reg-name').value = '评审体验者';
  state.user.gender = '保密';
  state.user.age = 19;
  state.user.stage = '大三/大四';
  const gBtn = document.querySelector('.gender-btn[data-gender="保密"]');
  if (gBtn) gBtn.classList.add('active');
  const sBtn = document.querySelector('.stage-btn[data-stage="大三/大四"]');
  if (sBtn) sBtn.classList.add('active');
  
  setTimeout(() => {
    updateDemoStep('自动进入欢迎页');
    const regBtn = $('#btn-register');
    if (regBtn) regBtn.click();
    
    setTimeout(() => {
      updateDemoStep('自动选择心情');
      const moodBtn = document.querySelector('.mood-btn[data-mood="迷茫"]');
      if (moodBtn) moodBtn.click();
      
      setTimeout(() => {
        updateDemoStep('自动开始抽卡');
        const startBtn = $('#btn-start');
        if (startBtn) startBtn.click();
        
        setTimeout(() => {
          updateDemoStep('自动翻转卡片');
          const cards = $$('.card');
          cards.forEach((c, i) => {
            setTimeout(() => c.click(), i * 800);
          });
          
          setTimeout(() => {
            updateDemoStep('自动查看结果');
            const gotoBtn = $('#btn-goto-result');
            if (gotoBtn) gotoBtn.click();
            
            setTimeout(() => {
              updateDemoStep('自动发布寄语');
              const msgInput = $('#input-message');
              if (msgInput) msgInput.value = '希望平行世界的我，正在做着自己喜欢的事。';
              const throwBtn = $('#btn-throw-bottle');
              if (throwBtn) throwBtn.click();
              
              setTimeout(() => {
                updateDemoStep('自动打开AI树洞');
                const chatFab = $('#chat-fab');
                if (chatFab) chatFab.click();
                const chatInput = $('#chat-input');
                if (chatInput) chatInput.value = '我有点迷茫，能和我说说话吗？';
                sendChatMessage();
                
                setTimeout(() => {
                  updateDemoStep('演示完成');
                  setTimeout(() => {
                    const bar = $('#demo-bar');
                    if (bar) bar.classList.add('hidden');
                  }, 2000);
                }, 3000);
              }, 1500);
            }, 1500);
          }, 3500);
        }, 1500);
      }, 1000);
    }, 1200);
  }, 1000);
}

function updateDemoStep(text) {
  const step = $('#demo-step');
  if (step) step.textContent = text;
}

// ===== 启动 =====
document.addEventListener('DOMContentLoaded', initApp);

// ===== 注册页逻辑 =====
function initRegisterPage() {
  const ageInput = $('#reg-age');
  const ageDisplay = $('#reg-age-display');
  
  if (ageInput) {
    ageInput.addEventListener('input', () => {
      if (ageDisplay) ageDisplay.textContent = ageInput.value;
    });
  }

  // 性别选择
  document.querySelectorAll('.gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.gender-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.user.gender = btn.dataset.gender;
    });
  });

  // 阶段选择
  document.querySelectorAll('.stage-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.stage-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.user.stage = btn.dataset.stage;
    });
  });

  // 注册按钮
  const regBtn = $('#btn-register');
  if (regBtn) {
    regBtn.addEventListener('click', () => {
      const name = $('#reg-name').value.trim();
      if (!name) {
        alert('请输入昵称再出发～');
        return;
      }
      if (!state.user.gender) {
        alert('请选择性别～');
        return;
      }
      if (!state.user.stage) {
        alert('请选择你目前的阶段～');
        return;
      }
      
      state.user.name = name;
      state.user.age = parseInt(ageInput.value);
      storage.set('xingyu_user', state.user);
      
      updateWelcomeInfo();
      showPage('welcome');
      const nav = $('#bottom-nav');
      if (nav) nav.classList.remove('hidden');
    });
  }
}

// ===== 欢迎页逻辑 =====
function initWelcomePage() {
  // 心情选择
  document.querySelectorAll('.mood-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const isActive = btn.classList.contains('active');
      document.querySelectorAll('.mood-btn').forEach(b => b.classList.remove('active'));
      if (!isActive) {
        btn.classList.add('active');
        state.user.mood = btn.dataset.mood;
      } else {
        state.user.mood = '';
      }
      updatePreviewTags();
    });
  });

  // 修改信息按钮
  const editBtn = $('#btn-edit-info');
  if (editBtn) {
    editBtn.addEventListener('click', () => {
      showPage('register');
      const nav = $('#bottom-nav');
      if (nav) nav.classList.add('hidden');
    });
  }

  // 开始抽卡
  const startBtn = $('#btn-start');
  if (startBtn) {
    startBtn.addEventListener('click', () => {
      showPage('draw');
      initDrawCards();
    });
  }
}

function updateWelcomeInfo() {
  const nameEl = $('#welcome-name');
  const metaEl = $('#welcome-meta');
  const avatarEl = $('#user-avatar');
  
  if (nameEl) nameEl.textContent = state.user.name || '旅行者';
  if (metaEl) metaEl.textContent = `${state.user.age}岁 · ${state.user.stage || '未知阶段'}`;
  
  // 根据阶段设置图标
  let icon = '&#127890;'; // 默认大一/大二
  if (state.user.stage === '大三/大四') icon = '&#128218;';
  else if (state.user.stage === '研一/研二') icon = '&#128300;';
  else if (state.user.stage === '毕业一年内') icon = '&#127793;';
  
  if (avatarEl) avatarEl.innerHTML = icon;
  
  updatePreviewTags();
}

function updatePreviewTags() {
  const container = $('#preview-tags');
  if (!container) return;
  
  const stage = state.user.stage;
  const mood = state.user.mood;
  
  let tags = [];
  if (stage) {
    const priorities = STAGE_PRIORITY[stage] || [];
    tags = priorities.slice(0, 3).map(cat => `&#128204; ${cat}`);
  }
  if (mood) {
    tags.push(`&#128173; ${mood}专属`);
  }
  
  container.innerHTML = tags.map(t => `<span class="preview-tag">${t}</span>`).join('');
}

// ===== 抽卡页逻辑 =====
function initDrawPage() {
  const shakeBtn = $('#btn-shake');
  if (shakeBtn) {
    shakeBtn.addEventListener('click', () => {
      initDrawCards();
    });
  }
  
  const gotoBtn = $('#btn-goto-result');
  if (gotoBtn) {
    gotoBtn.addEventListener('click', () => {
      showPage('result');
      renderResult();
    });
  }
}

function initDrawCards() {
  console.log('=== 开始抽卡 ===');
  console.log('用户阶段:', state.user.stage);
  console.log('用户心情:', state.user.mood);
  console.log('LIVES数据长度:', window.LIVES?.length || '未定义');
  console.log('JOBS数据长度:', window.JOBS?.length || '未定义');
  console.log('ACTIONS数据长度:', window.ACTIONS?.length || '未定义');
  
  const gotoBtn = $('#btn-goto-result');
  if (gotoBtn) gotoBtn.classList.add('hidden');
  state.flippedCount = 0;
  
  // 根据用户阶段和心情筛选内容
  const filtered = filterLivesByUser();
  console.log('筛选后数据长度:', filtered.length);
  
  // 随机抽取3条不重复
  const indices = [];
  while (indices.length < 3 && indices.length < filtered.length) {
    const idx = rand(filtered.length);
    if (!indices.includes(idx)) indices.push(idx);
  }
  
  const selected = indices.map(i => filtered[i]);
  const jobs = indices.map(() => {
  const jobsPool = window.JOBS || [];
  return jobsPool[rand(jobsPool.length)] || '自由探索者';
});
  const action = selectActionByMood();
  
  state.currentDraw = {
    lives: selected.map(s => s.text),
    jobs: jobs,
    action: action,
    timestamp: Date.now(),
    stage: state.user.stage,
    category: selected[0]?.category || '未来迷茫'
  };
  
  // 填充卡片
  console.log('准备填充卡片数据:', selected.length, '条');
  selected.forEach((item, i) => {
    const back = $(`#card-content-${i}`);
    if (back) {
      const catTag = item.category ? 
        `<div style="font-size:10px;color:var(--accent);margin-bottom:4px;opacity:0.7;">${item.category}</div>` : '';
      back.innerHTML = `${catTag}<div style="font-size:11px;color:var(--accent);margin-bottom:6px;">${jobs[i]}</div>${item.text}`;
      console.log(`卡片 ${i} 填充成功:`, item.text.substring(0, 50) + '...');
    } else {
      console.warn(`卡片 ${i} 元素未找到`);
    }
  });
  
  // 重置翻转
  $$('.card').forEach(c => c.classList.remove('flipped'));
  
  // 初始化翻书效果
  initFlipbook();
}

// ===== 智能筛选算法（核心）=====
function filterLivesByUser() {
  const stage = state.user.stage;
  const mood = state.user.mood;
  
  // 如果阶段为空，使用全部数据
  if (!stage) {
    console.warn('用户阶段为空，使用全部数据');
    return window.LIVES;
  }
  
  // 先按阶段筛选
  let filtered = window.LIVES.filter(l => l.stage === stage);
  
  // 如果该阶段数据不足，使用全部数据
  if (filtered.length < 10) {
    console.warn(`阶段 ${stage} 数据不足，使用全部数据`);
    filtered = window.LIVES;
  }
  
  // 如果有心情，优先匹配对应心理问题类别
  if (mood) {
    const moodToCat = {
      '开心': ['自我认同', '学业压力'],
      '疲惫': ['学业压力', '就业焦虑'],
      '迷茫': ['未来迷茫', '自我认同'],
      '焦虑': ['就业焦虑', '学业压力'],
      '生气': ['情感困惑', '自我认同']
    };
    const preferredCats = moodToCat[mood] || [];
    
    // 排序：优先类别在前
    filtered.sort((a, b) => {
      const aPref = preferredCats.indexOf(a.category);
      const bPref = preferredCats.indexOf(b.category);
      if (aPref !== -1 && bPref === -1) return -1;
      if (bPref !== -1 && aPref === -1) return 1;
      return 0;
    });
  }
  
  return filtered.length > 0 ? filtered : window.LIVES;
}

// ===== 根据心情选择温柔挑战 =====
function selectActionByMood() {
  const mood = state.user.mood;
  const actions = window.ACTIONS;
  
  if (!mood) return actions[rand(actions.length)];
  
  const moodOffset = {
    '开心': 0,
    '疲惫': 10,
    '迷茫': 20,
    '焦虑': 30,
    '生气': 40
  };
  const offset = moodOffset[mood] || 0;
  return actions[(offset + rand(10)) % actions.length];
}

// ===== StPageFlip 集成 =====
function initFlipbook() {
  const container = $('#flipbook-container');
  const fallback = $('#cards-fallback');
  
  // 默认使用 CSS 3D 卡片（最稳定）
  if (container) container.classList.remove('active');
  if (fallback) fallback.classList.remove('hidden');
  
  // 绑定卡片点击事件
  $$('.card').forEach((card) => {
    card.onclick = null;
    card.addEventListener('click', function handleCardClick() {
      if (this.classList.contains('flipped')) return;
      this.classList.add('flipped');
      state.flippedCount++;
      if (navigator.vibrate) navigator.vibrate(100);
      if (state.flippedCount >= 3) {
        const gotoBtn = $('#btn-goto-result');
        if (gotoBtn) gotoBtn.classList.remove('hidden');
      }
    });
  });
  
  // 尝试初始化 StPageFlip（可选增强）
  try {
    const PF = (typeof PageFlip !== 'undefined') ? PageFlip :
               (typeof St !== 'undefined' ? St.PageFlip : null);
    if (!PF) return;
    
    if (container) container.classList.add('active');
    if (fallback) fallback.classList.add('hidden');
    
    const flipDiv = $('#flipbook');
    if (!flipDiv) return;
    flipDiv.innerHTML = '';
    
    state.currentDraw.lives.forEach((text, i) => {
      const page = document.createElement('div');
      page.className = 'flip-page';
      page.innerHTML = `<div style="padding:20px;font-size:14px;line-height:1.8;height:100%;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;background:var(--bg-card);border-radius:12px;border:1px solid var(--border);"><div style="font-size:11px;color:var(--accent);margin-bottom:10px;">${state.currentDraw.jobs[i]}</div><div>${text}</div></div>`;
      flipDiv.appendChild(page);
    });
    
    const flipApp = new PF(flipDiv, {
      width: 280, height: 400, size: 'fixed',
      minWidth: 200, maxWidth: 340, minHeight: 300, maxHeight: 460,
      showCover: true, drawShadow: true, flippingTime: 800, startPage: 0, usePortrait: true,
    });
    
    flipDiv.addEventListener('click', () => {
      flipApp.flipNext();
      state.flippedCount = 3;
      const gotoBtn = $('#btn-goto-result');
      if (gotoBtn) gotoBtn.classList.remove('hidden');
    });
  } catch(e) {
    console.log('StPageFlip 加载失败，已回退到 CSS 3D 卡片');
  }
}

// ===== 摇一摇换卡 =====
let lastShake = 0;
if (window.DeviceMotionEvent) {
  window.addEventListener('devicemotion', (e) => {
    const acc = e.accelerationIncludingGravity;
    if (!acc) return;
    const speed = Math.abs(acc.x || 0) + Math.abs(acc.y || 0) + Math.abs(acc.z || 0);
    if (speed > 25 && Date.now() - lastShake > 1500) {
      lastShake = Date.now();
      const drawPage = $('#page-draw');
      if (drawPage && drawPage.classList.contains('active')) {
        if (navigator.vibrate) navigator.vibrate(200);
        initDrawCards();
      }
    }
  });
}

// ===== 结果页逻辑 =====
function initResultPage() {
  // 收藏
  const favBtn = $('#btn-favorite');
  if (favBtn) {
    favBtn.addEventListener('click', () => {
      const draw = state.currentDraw;
      const exists = state.favorites.some(f => f.timestamp === draw.timestamp);
      if (exists) {
        alert('这张卡片已经在收藏夹里啦～');
        return;
      }
      state.favorites.unshift({ ...draw, savedAt: Date.now() });
      storage.set('xingyu_favorites', state.favorites);
      favBtn.innerHTML = '&#10084;&#65039; 已收藏';
      favBtn.disabled = true;
    });
  }
  
  // 保存海报
  const saveBtn = $('#btn-save-poster');
  if (saveBtn) {
    saveBtn.addEventListener('click', async () => {
      const poster = $('#result-poster');
      if (!poster) return;
      try {
        if (!window.html2canvas) {
          alert('海报功能加载中，请截图保存～');
          return;
        }
        const canvas = await html2canvas(poster, { backgroundColor: '#12121f', scale: 2 });
        const link = document.createElement('a');
        link.download = `星隅小馆_${state.user.name}_${nowStr()}.png`;
        link.href = canvas.toDataURL();
        link.click();
      } catch(e) {
        alert('海报保存失败，请截图保存～');
      }
    });
  }
  
  // 分享
  const shareBtn = $('#btn-share');
  if (shareBtn) {
    shareBtn.addEventListener('click', () => {
      const text = `我在星隅小馆抽到了一段平行人生：${state.currentDraw.lives[0]?.substring(0, 50)}...`;
      if (navigator.share) {
        navigator.share({ title: '星隅小馆', text: text, url: location.href });
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(text + ' ' + location.href);
        alert('链接已复制，快去分享给朋友吧～');
      } else {
        alert('请手动复制链接分享～');
      }
    });
  }
  
  // 投漂流瓶
  const throwBtn = $('#btn-throw-bottle');
  if (throwBtn) {
    throwBtn.addEventListener('click', () => {
      const msg = $('#input-message');
      if (!msg) return;
      const text = msg.value.trim();
      if (!text) {
        alert('写点什么再投吧～');
        return;
      }
      state.bottles.unshift({
        text: text,
        author: state.user.name || '匿名',
        stage: state.user.stage,
        time: nowStr(),
        timestamp: Date.now()
      });
      storage.set('xingyu_bottles', state.bottles);
      msg.value = '';
      renderBottles();
      alert('漂流瓶已投入大海～');
    });
  }
  
  // 捞漂流瓶
  const fishBtn = $('#btn-fish-bottle');
  if (fishBtn) {
    fishBtn.addEventListener('click', () => {
      if (state.bottles.length === 0) {
        alert('大海还很安静，做第一个投瓶的人吧～');
        return;
      }
      const others = state.bottles.filter(b => b.author !== state.user.name);
      const pool = others.length > 0 ? others : state.bottles;
      const picked = pool[rand(pool.length)];
      const list = $('#bottle-list');
      if (!list) return;
      const div = document.createElement('div');
      div.className = 'bottle-item animate__animated animate__fadeInUp';
      div.innerHTML = `<div>${picked.text}</div><div class="bottle-meta"><span>来自 ${picked.author} · ${picked.stage}</span><span>${picked.time}</span></div>`;
      list.insertBefore(div, list.firstChild);
    });
  }
  
  // 再抽一次
  const restartBtn = $('#btn-restart');
  if (restartBtn) {
    restartBtn.addEventListener('click', () => {
      showPage('draw');
      initDrawCards();
    });
  }
}

function renderResult() {
  const draw = state.currentDraw;
  
  const stageTag = $('#result-stage-tag');
  if (stageTag) stageTag.textContent = `&#128205; ${draw.stage}`;
  
  const catTag = $('#result-category-tag');
  if (catTag) catTag.textContent = draw.category;
  
  const lifeEl = $('#result-life');
  if (lifeEl) lifeEl.textContent = draw.lives[0] || '';
  
  const jobEl = $('#result-job');
  if (jobEl) jobEl.textContent = `平行职业：${draw.jobs[0] || ''}`;
  
  const actionEl = $('#result-action');
  if (actionEl) actionEl.textContent = draw.action;
  
  const dateEl = $('#poster-date');
  if (dateEl) dateEl.textContent = nowStr();
  
  const userEl = $('#poster-user');
  if (userEl) userEl.textContent = `${state.user.name} · ${state.user.stage}`;
  
  // 收藏按钮状态
  const favBtn = $('#btn-favorite');
  if (favBtn) {
    const exists = state.favorites.some(f => f.timestamp === draw.timestamp);
    favBtn.innerHTML = exists ? '&#10084;&#65039; 已收藏' : '&#129293; 收藏';
    favBtn.disabled = exists;
  }
  
  // 保存历史
  state.history.unshift({ ...draw, viewedAt: Date.now() });
  if (state.history.length > 50) state.history = state.history.slice(0, 50);
  storage.set('xingyu_history', state.history);
  
  // 更新统计
  state.totalDraws++;
  storage.set('xingyu_totalDraws', state.totalDraws);
  
  // 更新心情历史
  state.moodHistory.push({
    mood: state.user.mood || '无',
    score: MOOD_SCORE[state.user.mood || ''] || 0,
    time: Date.now()
  });
  if (state.moodHistory.length > 20) state.moodHistory = state.moodHistory.slice(-20);
  storage.set('xingyu_moodHistory', state.moodHistory);
  
  renderBottles();
}

function renderBottles() {
  const list = $('#bottle-list');
  if (!list) return;
  if (state.bottles.length === 0) {
    list.innerHTML = '<p style="text-align:center;color:var(--text-secondary);padding:20px;">还没有漂流瓶，做第一个投瓶的人吧～</p>';
    return;
  }
  list.innerHTML = state.bottles.slice(0, 10).map(b => `
    <div class="bottle-item">
      <div>${b.text}</div>
      <div class="bottle-meta"><span>来自 ${b.author} · ${b.stage}</span><span>${b.time}</span></div>
    </div>
  `).join('');
}

// ===== 我的页面逻辑 =====
function initMinePage() {
  // 标签切换
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
      const target = $(`#tab-${btn.dataset.tab}`);
      if (target) target.classList.add('active');
    });
  });
  
  // 清空数据
  const clearBtn = $('#btn-clear-all');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      if (!confirm('确定要清空所有数据吗？这将删除你的收藏、历史和成就。')) return;
      localStorage.clear();
      state.favorites = [];
      state.history = [];
      state.bottles = [];
      state.totalDraws = 0;
      state.moodHistory = [];
      renderMinePage();
      alert('所有数据已清空，重新开始你的星隅之旅吧～');
    });
  }
  
  // 返回首页
  const backBtn = $('#btn-back-welcome');
  if (backBtn) {
    backBtn.addEventListener('click', () => {
      showPage('welcome');
    });
  }
}

function renderMinePage() {
  const nameEl = $('#profile-name');
  const metaEl = $('#profile-meta');
  const avatarEl = $('#profile-avatar');
  const statEl = $('#stat-count');
  
  if (nameEl) nameEl.textContent = state.user.name || '旅行者';
  if (metaEl) metaEl.textContent = `${state.user.age}岁 · ${state.user.stage || '未知阶段'}`;
  
  let icon = '&#127890;';
  if (state.user.stage === '大三/大四') icon = '&#128218;';
  else if (state.user.stage === '研一/研二') icon = '&#128300;';
  else if (state.user.stage === '毕业一年内') icon = '&#127793;';
  if (avatarEl) avatarEl.innerHTML = icon;
  
  if (statEl) statEl.textContent = state.totalDraws;
  
  // 收藏列表
  const favList = $('#fav-list');
  const favEmpty = $('#fav-empty');
  if (favList && favEmpty) {
    if (state.favorites.length === 0) {
      favList.innerHTML = '';
      favEmpty.classList.remove('hidden');
    } else {
      favEmpty.classList.add('hidden');
      favList.innerHTML = state.favorites.map(f => `
        <div class="fav-item">
          <div style="font-size:11px;color:var(--accent);margin-bottom:4px;">${f.stage} · ${f.category}</div>
          <div>${f.lives[0]?.substring(0, 80)}...</div>
          <div class="fav-time">${new Date(f.savedAt).toLocaleString('zh-CN')}</div>
        </div>
      `).join('');
    }
  }
  
  // 历史列表
  const histList = $('#history-list');
  const histEmpty = $('#history-empty');
  if (histList && histEmpty) {
    if (state.history.length === 0) {
      histList.innerHTML = '';
      histEmpty.classList.remove('hidden');
    } else {
      histEmpty.classList.add('hidden');
      histList.innerHTML = state.history.slice(0, 20).map(h => `
        <div class="history-item">
          <div style="font-size:11px;color:var(--accent);margin-bottom:4px;">${h.stage} · ${h.category}</div>
          <div>${h.lives[0]?.substring(0, 80)}...</div>
          <div class="hist-time">${new Date(h.viewedAt).toLocaleString('zh-CN')}</div>
        </div>
      `).join('');
    }
  }
  
  // 成就
  renderAchievements();
  
  // 情绪曲线
  drawMoodChart();
}

function renderAchievements() {
  const milestones = [
    { name: '初探者', desc: '首次抽卡', check: () => state.totalDraws >= 1 },
    { name: '漫游者', desc: '抽卡10次', check: () => state.totalDraws >= 10 },
    { name: '织梦人', desc: '抽卡50次', check: () => state.totalDraws >= 50 },
    { name: '收藏家', desc: '收藏5张', check: () => state.favorites.length >= 5 },
    { name: '守护者', desc: '收藏20张', check: () => state.favorites.length >= 20 },
    { name: '行动派', desc: '完成10次挑战', check: () => state.totalDraws >= 10 },
  ];
  
  const list = $('#milestone-list');
  if (list) {
    list.innerHTML = milestones.map(m => {
      const unlocked = m.check();
      return `<div class="milestone-tag ${unlocked ? 'unlocked' : ''}">${unlocked ? '&#10024;' : '&#128274;'} ${m.name} · ${m.desc}</div>`;
    }).join('');
  }
}

function drawMoodChart() {
  const canvas = $('#mood-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const data = state.moodHistory.slice(-7);
  
  const emptyEl = $('#chart-empty');
  if (data.length < 2) {
    if (emptyEl) emptyEl.classList.remove('hidden');
    ctx.clearRect(0, 0, 340, 160);
    return;
  }
  if (emptyEl) emptyEl.classList.add('hidden');
  
  const w = 340, h = 160;
  const padding = { top: 20, right: 20, bottom: 30, left: 30 };
  const cw = w - padding.left - padding.right;
  const ch = h - padding.top - padding.bottom;
  
  ctx.clearRect(0, 0, w, h);
  
  // 坐标轴
  ctx.strokeStyle = 'rgba(232,224,208,0.1)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(padding.left, padding.top);
  ctx.lineTo(padding.left, h - padding.bottom);
  ctx.lineTo(w - padding.right, h - padding.bottom);
  ctx.stroke();
  
  // 数据点
  const minScore = -3, maxScore = 3;
  const stepX = cw / (data.length - 1);
  
  // 渐变填充
  const gradient = ctx.createLinearGradient(0, padding.top, 0, h - padding.bottom);
  gradient.addColorStop(0, 'rgba(212,163,115,0.2)');
  gradient.addColorStop(1, 'rgba(212,163,115,0)');
  
  ctx.beginPath();
  ctx.moveTo(padding.left, h - padding.bottom);
  data.forEach((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + ch * (1 - (d.score - minScore) / (maxScore - minScore));
    ctx.lineTo(x, y);
  });
  ctx.lineTo(padding.left + (data.length - 1) * stepX, h - padding.bottom);
  ctx.closePath();
  ctx.fillStyle = gradient;
  ctx.fill();
  
  // 折线
  ctx.beginPath();
  ctx.strokeStyle = '#d4a373';
  ctx.lineWidth = 2;
  data.forEach((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + ch * (1 - (d.score - minScore) / (maxScore - minScore));
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
  
  // 圆点和标签
  data.forEach((d, i) => {
    const x = padding.left + i * stepX;
    const y = padding.top + ch * (1 - (d.score - minScore) / (maxScore - minScore));
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#d4a373';
    ctx.fill();
    
    ctx.fillStyle = 'rgba(232,224,208,0.5)';
    ctx.font = '10px serif';
    ctx.textAlign = 'center';
    ctx.fillText(d.mood, x, h - padding.bottom + 14);
  });
}

// ===== AI 聊天逻辑 =====
function initChat() {
  // 打开/关闭聊天窗口
  const fab = $('#chat-fab');
  if (fab) {
    fab.addEventListener('click', () => {
      const win = $('#chat-window');
      if (win) {
        win.classList.toggle('hidden');
        if (!win.classList.contains('hidden')) {
          scrollChatToBottom();
        }
      }
    });
  }
  
  // 关闭按钮
  const closeBtn = $('#chat-close');
  if (closeBtn) {
    closeBtn.addEventListener('click', () => {
      const win = $('#chat-window');
      if (win) win.classList.add('hidden');
    });
  }
  
  // 渲染历史消息
  renderChatHistory();
  
  // 发送按钮
  const sendBtn = $('#chat-send');
  if (sendBtn) {
    sendBtn.addEventListener('click', sendChatMessage);
  }
  
  // 回车发送
  const input = $('#chat-input');
  if (input) {
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') sendChatMessage();
    });
  }
  
  // 语音输入（可选）
  initVoiceInput();
}

function initVoiceInput() {
  if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) return;
  
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  const recognition = new SpeechRecognition();
  recognition.lang = 'zh-CN';
  recognition.continuous = false;
  recognition.interimResults = false;
  
  const inputArea = $('.chat-input-area');
  if (!inputArea) return;
  
  const micBtn = document.createElement('button');
  micBtn.textContent = '🎤';
  micBtn.style.cssText = 'background:none;border:none;font-size:20px;cursor:pointer;padding:0 8px;';
  
  let isRecording = false;
  micBtn.addEventListener('click', () => {
    if (isRecording) {
      recognition.stop();
      isRecording = false;
      micBtn.textContent = '🎤';
    } else {
      recognition.start();
      isRecording = true;
      micBtn.textContent = '🔴';
    }
  });
  
  recognition.onresult = (e) => {
    const text = e.results[0][0].transcript;
    const input = $('#chat-input');
    if (input) input.value = text;
    isRecording = false;
    micBtn.textContent = '🎤';
  };
  
  recognition.onerror = () => {
    isRecording = false;
    micBtn.textContent = '🎤';
  };
  
  inputArea.insertBefore(micBtn, $('#chat-input'));
}

function renderChatHistory() {
  const container = $('#chat-messages');
  if (!container) return;
  container.innerHTML = state.chatHistory.map(h => `
    <div class="chat-bubble ${h.role}">
      <div>${h.content}</div>
      <div class="bubble-time">${h.time || ''}</div>
    </div>
  `).join('');
  scrollChatToBottom();
}

async function sendChatMessage() {
  const input = $('#chat-input');
  if (!input) return;
  const text = input.value.trim();
  if (!text) return;
  
  input.value = '';
  input.disabled = true;
  const sendBtn = $('#chat-send');
  if (sendBtn) sendBtn.disabled = true;
  
  // 添加用户消息
  const userMsg = { role: 'user', content: text, time: nowStr() };
  state.chatHistory.push(userMsg);
  storage.set('xingyu_chat', state.chatHistory);
  renderChatHistory();
  
  // 加载提示
  const loadingDiv = document.createElement('div');
  loadingDiv.className = 'chat-bubble ai';
  loadingDiv.id = 'chat-loading';
  loadingDiv.innerHTML = '<div>树洞正在思考...</div>';
  const msgContainer = $('#chat-messages');
  if (msgContainer) msgContainer.appendChild(loadingDiv);
  scrollChatToBottom();
  
  // 构建上下文
  const messages = [
    { 
      role: 'system', 
      content: '你是来自平行世界的温暖树洞。请按以下步骤回应用户：\n\n【思考过程】（不显示给用户）\n1. 理解用户当前的情绪状态和倾诉内容\n2. 回忆用户的背景信息（昵称、心情、最近抽到的人生卡片）\n3. 思考用户此刻最需要什么样的回应（安慰、鼓励、陪伴、共鸣）\n4. 构思一个温暖、简短、有诗意的回复\n\n【回复要求】（显示给用户）\n- 温暖、简短、有诗意，像老朋友一样说话\n- 自然地提及用户的昵称、心情或人生卡片内容\n- 不提供专业心理咨询，不给出决定性建议\n- 只是倾听和轻轻回应\n- 每次回复控制在3-5句话以内' 
    },
    { 
      role: 'system', 
      content: `用户昵称是${state.user.name || '陌生人'}，当前心情是${state.user.mood || '平静'}，最近一次抽到的人生是：${state.currentDraw.lives[0]?.substring(0, 60) || '还没有抽卡'}。请在回复中自然地提及这些信息，像老朋友一样聊天。` 
    }
  ];
  
  // 添加历史消息（最多10轮）
  const recent = state.chatHistory.slice(-20);
  recent.forEach(h => {
    messages.push({ role: h.role === 'user' ? 'user' : 'assistant', content: h.content });
  });
  
  try {
    if (!ZHIPU_API_KEY) throw new Error('no key');
    
    const res = await fetch('https://open.bigmodel.cn/api/paas/v4/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${ZHIPU_API_KEY}`
      },
      body: JSON.stringify({
        model: 'glm-4-flash',
        messages: messages,
        temperature: 0.7,
        top_p: 0.9,
        max_tokens: 512
      })
    });
    
    const data = await res.json();
    const reply = data.choices?.[0]?.message?.content || getWarmReply();
    
    const loading = $('#chat-loading');
    if (loading) loading.remove();
    
    const aiMsg = { role: 'ai', content: reply, time: nowStr() };
    state.chatHistory.push(aiMsg);
    storage.set('xingyu_chat', state.chatHistory);
    renderChatHistory();
  } catch(e) {
    const loading = $('#chat-loading');
    if (loading) loading.remove();
    
    // Mock 温暖回复
    const aiMsg = { role: 'ai', content: getWarmReply(), time: nowStr() };
    state.chatHistory.push(aiMsg);
    storage.set('xingyu_chat', state.chatHistory);
    renderChatHistory();
  }
  
  input.disabled = false;
  if (sendBtn) sendBtn.disabled = false;
  input.focus();
}

function getWarmReply() {
  const replies = [
    '你好呀～今天的星星也很温柔呢 ✨',
    '谢谢你愿意和我分享，我在这里听你说 💫',
    '无论何时，记得给自己留一点温柔时光 🌙',
    '生活就像一盒巧克力，你永远不知道下一颗是什么味道，但一定会是甜的 🍫',
    '慢慢来，你已经很棒了 🌈',
    '星星会照亮你前行的路，我也会 🌟',
    '深呼吸，一切都会好起来的 💚',
    '你值得被温柔以待，包括你自己 ❤️',
    '有时候，停下来看看风景也是一种勇气 🌸',
    '你的存在本身就是一道光 ✨',
    '无论风雨，总有一颗星星为你闪烁 ⭐',
    '把烦恼交给风，把温柔留给自己 🍃',
    '每一个平凡的日子都值得被珍惜 🌿',
    '你比想象中更勇敢，比看起来更坚强 💪',
    '今晚的月亮很圆，你也很可爱 🌕',
    '慢慢来，比较快 🌊',
    '愿你眼中有星辰，心中有山海 🌌',
    '做自己就好，这世界已经有一个你了 🌟',
    '明天又是新的一天，会有新的惊喜 🌅',
    '你不是一个人，我在这里陪着你 🤗'
  ];
  return replies[Math.floor(Math.random() * replies.length)];
}

function scrollChatToBottom() {
  const container = $('#chat-messages');
  if (container) container.scrollTop = container.scrollHeight;
}