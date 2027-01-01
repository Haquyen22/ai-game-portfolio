(() => {
  'use strict';

  const SAVE_KEY = 'meo_beo_bistro_save_v1';

  // --- Menu Catalog ---
  const MENU = {
    burger: { id: 'burger', name: 'Burger', emoji: '🍔', price: 24 },
    cheeseburger: { id: 'cheeseburger', name: 'Burger Phô Mai', emoji: '🧀🍔', price: 34 },
    fries: { id: 'fries', name: 'Khoai Chiên', emoji: '🍟', price: 18 },
    boba: { id: 'boba', name: 'Trà Sữa', emoji: '🧋', price: 20 },
    berry: { id: 'berry', name: 'Nước Dâu', emoji: '🍓', price: 22 },
    donut: { id: 'donut', name: 'Donut Dâu', emoji: '🍩', price: 18 }
  };

  // --- Cute Customer Cast ---
  const CHARACTERS = [
    { name: 'Mèo Cam', emoji: '🐱', bg: '#ffe0b5' },
    { name: 'Thỏ Hồng', emoji: '🐰', bg: '#ffd6e5' },
    { name: 'Cún Bơ', emoji: '🐶', bg: '#fff1b8' },
    { name: 'Gấu Trúc', emoji: '🐼', bg: '#dff5f0' },
    { name: 'Cáo Nhỏ', emoji: '🦊', bg: '#ffd4be' },
    { name: 'Gấu Dâu', emoji: '🐻', bg: '#eadcff' },
    { name: 'Ếch Cốm', emoji: '🐸', bg: '#d4f7d4' },
    { name: 'Cánh Cụt', emoji: '🐧', bg: '#d3ecff' }
  ];

  // --- Upgrade Definitions ---
  const UPGRADES = [
    {
      id: 'grill',
      name: '🔥 Bếp Nướng Pro',
      maxLevel: 3,
      baseCost: 70,
      costStep: 75,
      desc: (lv) => lv === 0
        ? 'Mở thêm ô nướng (2 → 3) & nướng nhanh hơn.'
        : lv === 1
          ? 'Mở đủ 4 ô nướng & nướng nhanh hơn nữa!'
          : 'Tốc độ nướng siêu tốc & lâu cháy hơn!'
    },
    {
      id: 'fryer',
      name: '🍟 Nồi Chiên Kép',
      maxLevel: 3,
      baseCost: 60,
      costStep: 65,
      desc: (lv) => lv === 0
        ? 'Mở thêm rổ chiên thứ 2 & chiên nhanh hơn.'
        : lv === 1
          ? 'Chiên khoai siêu nhanh (1.4s) & thêm giá bán.'
          : 'Tốc độ chiên tối đa (1.0s)!'
    },
    {
      id: 'drinks',
      name: '🧋 Máy Pha Pastel',
      maxLevel: 3,
      baseCost: 65,
      costStep: 70,
      desc: (lv) => lv === 0
        ? 'Mở thêm ô pha chế (2 → 3) & pha nhanh hơn.'
        : lv === 1
          ? 'Mở đủ 4 ô pha chế & tốc độ cao!'
          : 'Pha trà sữa, nước dâu, donut chớp nhoáng!'
    },
    {
      id: 'plates',
      name: '🍽️ Đĩa Lắp Ráp',
      maxLevel: 2,
      baseCost: 55,
      costStep: 80,
      desc: (lv) => lv === 0
        ? 'Thêm đĩa lắp Burger thứ 2 để chuẩn bị sẵn.'
        : 'Mở đủ 3 đĩa lắp Burger cùng lúc!'
    },
    {
      id: 'decor',
      name: '🌸 Trang Trí Quán',
      maxLevel: 3,
      baseCost: 60,
      costStep: 75,
      desc: () => 'Khách kiên nhẫn lâu hơn (+20%) & cho tiền tip cao hơn!'
    },
    {
      id: 'luckyCat',
      name: '🐱 Mèo Thần Tài',
      maxLevel: 3,
      baseCost: 85,
      costStep: 90,
      desc: () => 'Tăng +15% giá bán cho tất cả các món ăn!'
    }
  ];

  // --- Soft Pastel Web Audio Synthesizer ---
  class SoundFX {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureCtx() {
      if (this.muted) return null;
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) this.ctx = new AudioCtx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    tone(freq, duration = 0.12, type = 'sine', volume = 0.12, delay = 0) {
      const ctx = this.ensureCtx();
      if (!ctx) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    pop() { this.tone(520, 0.08, 'triangle', 0.12); }
    sizzle() { this.tone(330, 0.09, 'sine', 0.09); this.tone(440, 0.08, 'triangle', 0.07, 0.05); }
    ready() { this.tone(660, 0.1, 'sine', 0.1); this.tone(880, 0.14, 'sine', 0.1, 0.07); }
    serve() {
      this.tone(523.25, 0.1, 'triangle', 0.13, 0);
      this.tone(659.25, 0.1, 'triangle', 0.13, 0.06);
      this.tone(783.99, 0.16, 'sine', 0.14, 0.12);
    }
    completeOrder() {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        this.tone(f, 0.16, 'triangle', 0.12, i * 0.06);
      });
    }
    bad() {
      this.tone(240, 0.16, 'sawtooth', 0.07, 0);
      this.tone(185, 0.22, 'sawtooth', 0.07, 0.1);
    }
    buy() {
      this.tone(587.33, 0.1, 'triangle', 0.13, 0);
      this.tone(880, 0.18, 'triangle', 0.14, 0.08);
    }
  }

  const sfx = new SoundFX();

  // --- Game State ---
  const state = {
    day: 1,
    coins: 0,
    upgrades: {
      grill: 0,
      fryer: 0,
      drinks: 0,
      plates: 0,
      decor: 0,
      luckyCat: 0
    },
    running: false,
    paused: false,
    timeLeft: 60,
    dayGoal: 120,
    dayCoins: 0,
    dayServed: 0,
    dayMissed: 0,
    combo: 0,
    maxCombo: 1,
    spawnTimer: 1.2,
    customers: [null, null, null, null],
    plates: [], // { state: 'empty' | 'bun' | 'burger' | 'cheeseburger' }
    grill: [],  // { state: 'empty' | 'cooking' | 'ready' | 'burnt', progress, burnProgress }
    fryer: [],  // { state: 'empty' | 'cooking' | 'ready', progress }
    drinks: []  // { state: 'empty' | 'cooking' | 'ready', itemId, progress }
  };

  let nextCustomerId = 1;
  let lastFrame = 0;

  // --- DOM Elements ---
  const dom = {
    day: document.getElementById('hud-day'),
    timer: document.getElementById('hud-timer'),
    timerPill: document.querySelector('.timer-pill'),
    coins: document.getElementById('hud-coins'),
    dayCoins: document.getElementById('hud-day-coins'),
    goal: document.getElementById('hud-goal'),
    goalBar: document.getElementById('hud-goal-bar'),
    combo: document.getElementById('hud-combo'),
    comboPill: document.getElementById('combo-pill'),
    hint: document.getElementById('status-hint'),
    customersRow: document.getElementById('customers-row'),
    platesRow: document.getElementById('plates-row'),
    grillRow: document.getElementById('grill-row'),
    fryerSlots: document.getElementById('fryer-slots'),
    drinksSlots: document.getElementById('drinks-slots'),
    fxLayer: document.getElementById('fx-layer'),
    modalStart: document.getElementById('modal-start'),
    modalShop: document.getElementById('modal-shop'),
    modalHelp: document.getElementById('modal-help'),
    btnStart: document.getElementById('btn-start-game'),
    btnContinue: document.getElementById('btn-continue-game'),
    savedDayNum: document.getElementById('saved-day-num'),
    btnNextDay: document.getElementById('btn-next-day'),
    btnResetSave: document.getElementById('btn-reset-save'),
    btnSound: document.getElementById('btn-sound'),
    btnHelp: document.getElementById('btn-help'),
    btnCloseHelp: document.getElementById('btn-close-help'),
    shopTitle: document.getElementById('shop-title'),
    shopSummary: document.getElementById('shop-summary'),
    shopCoins: document.getElementById('shop-coins'),
    statServed: document.getElementById('stat-served'),
    statMissed: document.getElementById('stat-missed'),
    statEarned: document.getElementById('stat-earned'),
    statMaxCombo: document.getElementById('stat-max-combo'),
    upgradesGrid: document.getElementById('upgrades-grid')
  };

  // --- Derived Stats from Upgrades ---
  function getGrillSlotsCount() { return Math.min(4, 2 + state.upgrades.grill); }
  function getGrillCookTime() { return [2.5, 2.0, 1.6, 1.25][state.upgrades.grill]; }
  function getGrillBurnTime() { return [6.0, 6.5, 7.2, 8.5][state.upgrades.grill]; }

  function getFryerSlotsCount() { return state.upgrades.fryer >= 1 ? 2 : 1; }
  function getFryerCookTime() { return [2.2, 1.8, 1.4, 1.0][state.upgrades.fryer]; }

  function getDrinkSlotsCount() { return Math.min(4, 2 + state.upgrades.drinks); }
  function getDrinkCookTime() { return [1.8, 1.45, 1.15, 0.85][state.upgrades.drinks]; }

  function getPlateCount() { return Math.min(3, 1 + state.upgrades.plates); }

  function getPatienceMultiplier() { return 1 + state.upgrades.decor * 0.2; }
  function getPriceMultiplier() { return 1 + state.upgrades.luckyCat * 0.15; }

  // --- Save / Load ---
  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        day: state.day,
        coins: state.coins,
        upgrades: state.upgrades
      }));
    } catch (_) {}
  }

  function loadProgress() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed.day === 'number') return parsed;
    } catch (_) {}
    return null;
  }

  // --- FX Helpers ---
  function spawnFloatText(text, x, y, color = '#593e31') {
    const el = document.createElement('div');
    el.className = 'float-text';
    el.textContent = text;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.color = color;
    dom.fxLayer.appendChild(el);
    setTimeout(() => el.remove(), 960);
  }

  function getCenter(el) {
    if (!el) return { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  function setHint(text) {
    dom.hint.textContent = text;
  }

  // --- Day Initialization ---
  function initStations() {
    state.plates = Array.from({ length: 3 }, (_, i) => ({
      unlocked: i < getPlateCount(),
      state: 'empty'
    }));
    state.grill = Array.from({ length: 4 }, (_, i) => ({
      unlocked: i < getGrillSlotsCount(),
      state: 'empty',
      progress: 0,
      burnProgress: 0
    }));
    state.fryer = Array.from({ length: 2 }, (_, i) => ({
      unlocked: i < getFryerSlotsCount(),
      state: 'empty',
      progress: 0
    }));
    state.drinks = Array.from({ length: 4 }, (_, i) => ({
      unlocked: i < getDrinkSlotsCount(),
      state: 'empty',
      itemId: null,
      progress: 0
    }));
  }

  function startDay() {
    state.running = true;
    state.paused = false;
    state.timeLeft = 60 + Math.min(20, (state.day - 1) * 5);
    state.dayGoal = 100 + (state.day - 1) * 55;
    state.dayCoins = 0;
    state.dayServed = 0;
    state.dayMissed = 0;
    state.combo = 0;
    state.maxCombo = 1;
    state.customers = [null, null, null, null];
    state.spawnTimer = 0.7;

    initStations();
    dom.modalStart.classList.add('hidden');
    dom.modalShop.classList.add('hidden');
    setHint('💡 Bấm nguyên liệu để chế biến, bấm món đã xong để phục vụ khách ngay!');

    renderAll();
    updateHUD();
  }

  // --- Customer Spawning ---
  function getAvailableMenuIds() {
    if (state.day === 1) return ['burger', 'fries', 'boba'];
    if (state.day === 2) return ['burger', 'cheeseburger', 'fries', 'boba', 'berry'];
    return ['burger', 'cheeseburger', 'fries', 'boba', 'berry', 'donut'];
  }

  function spawnCustomer() {
    const emptyIndices = state.customers
      .map((c, idx) => (c === null ? idx : -1))
      .filter((idx) => idx !== -1);
    if (emptyIndices.length === 0) return;

    const slotIdx = emptyIndices[Math.floor(Math.random() * emptyIndices.length)];
    const char = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    const isVip = state.day >= 2 && Math.random() < 0.22;
    const pool = getAvailableMenuIds();

    const maxItems = state.day === 1 ? 2 : (state.day <= 3 ? 2 : 3);
    const itemCount = isVip
      ? Math.min(3, maxItems + 1)
      : (Math.random() < 0.45 ? 1 : maxItems);

    const items = [];
    for (let i = 0; i < itemCount; i++) {
      const id = pool[Math.floor(Math.random() * pool.length)];
      items.push({ id, done: false });
    }

    const basePatience = (22 + itemCount * 5 - Math.min(5, (state.day - 1) * 0.8)) * getPatienceMultiplier();
    const patience = isVip ? basePatience * 0.88 : basePatience;

    state.customers[slotIdx] = {
      uid: nextCustomerId++,
      slotIdx,
      char,
      isVip,
      items,
      patience,
      maxPatience: patience,
      leaving: false
    };

    sfx.pop();
    renderCustomers();
  }

  // --- Serving Logic ---
  function findTargetCustomerForItem(itemId, preferredSlot = null) {
    if (preferredSlot !== null) {
      const c = state.customers[preferredSlot];
      if (c && !c.leaving && c.items.some((it) => !it.done && it.id === itemId)) {
        return c;
      }
      return null;
    }

    // Auto-pick the most impatient customer who needs this item
    let best = null;
    for (const c of state.customers) {
      if (!c || c.leaving) continue;
      if (c.items.some((it) => !it.done && it.id === itemId)) {
        if (!best || (c.patience / c.maxPatience) < (best.patience / best.maxPatience)) {
          best = c;
        }
      }
    }
    return best;
  }

  function deliverItemToCustomer(customer, itemId) {
    const orderItem = customer.items.find((it) => !it.done && it.id === itemId);
    if (!orderItem) return false;

    orderItem.done = true;
    const basePrice = Math.round(MENU[itemId].price * getPriceMultiplier());
    state.coins += basePrice;
    state.dayCoins += basePrice;

    const cardEl = document.querySelector(`[data-customer-uid="${customer.uid}"]`);
    const pos = getCenter(cardEl);
    spawnFloatText(`+${basePrice} 🪙`, pos.x, pos.y - 16, '#d97706');

    const allDone = customer.items.every((it) => it.done);
    if (allDone) {
      customer.leaving = true;
      state.dayServed += 1;
      state.combo += 1;
      if (state.combo > state.maxCombo) state.maxCombo = state.combo;

      const patienceRatio = customer.patience / customer.maxPatience;
      let tip = Math.round(patienceRatio * (10 + state.upgrades.decor * 4));
      if (customer.isVip) tip += 14;
      const comboBonus = state.combo >= 3 ? Math.min(20, state.combo * 3) : 0;
      const totalBonus = tip + comboBonus;

      if (totalBonus > 0) {
        state.coins += totalBonus;
        state.dayCoins += totalBonus;
        setTimeout(() => {
          spawnFloatText(
            comboBonus > 0 ? `Tip +${totalBonus} 🪙 (Combo x${state.combo}!)` : `Tip +${totalBonus} 🪙 ✨`,
            pos.x,
            pos.y - 42,
            '#e05a87'
          );
        }, 120);
      }

      sfx.completeOrder();
      dom.comboPill.classList.add('pop');
      setTimeout(() => dom.comboPill.classList.remove('pop'), 240);

      if (cardEl) cardEl.classList.add('served-happy');
      setTimeout(() => {
        if (state.customers[customer.slotIdx]?.uid === customer.uid) {
          state.customers[customer.slotIdx] = null;
          renderCustomers();
        }
      }, 420);
    } else {
      // Small patience boost when receiving part of order
      customer.patience = Math.min(customer.maxPatience, customer.patience + 3.5);
      sfx.serve();
    }

    updateHUD();
    renderCustomers();
    return true;
  }

  // Click customer directly to auto-serve any ready matching item from kitchen
  function tryServeCustomerDirect(slotIdx) {
    const customer = state.customers[slotIdx];
    if (!customer || customer.leaving) return;

    let servedAny = false;
    for (const item of customer.items) {
      if (item.done) continue;
      // Check plates
      if (item.id === 'burger' || item.id === 'cheeseburger') {
        const p = state.plates.find((pl) => pl.unlocked && pl.state === item.id);
        if (p) {
          p.state = 'empty';
          deliverItemToCustomer(customer, item.id);
          servedAny = true;
          continue;
        }
      }
      // Check fryer
      if (item.id === 'fries') {
        const f = state.fryer.find((fr) => fr.unlocked && fr.state === 'ready');
        if (f) {
          f.state = 'empty';
          f.progress = 0;
          deliverItemToCustomer(customer, 'fries');
          servedAny = true;
          continue;
        }
      }
      // Check drinks
      const d = state.drinks.find((dr) => dr.unlocked && dr.state === 'ready' && dr.itemId === item.id);
      if (d) {
        d.state = 'empty';
        d.itemId = null;
        d.progress = 0;
        deliverItemToCustomer(customer, item.id);
        servedAny = true;
      }
    }

    if (servedAny) {
      renderKitchen();
    } else {
      setHint(`💬 ${customer.char.name} đang chờ: ${customer.items.filter(i => !i.done).map(i => MENU[i.id].emoji + ' ' + MENU[i.id].name).join(', ')}`);
    }
  }

  // --- Kitchen Interactions ---
  function addBun() {
    if (!state.running || state.paused) return;
    const emptyPlate = state.plates.find((p) => p.unlocked && p.state === 'empty');
    if (!emptyPlate) {
      setHint('🍽️ Hết đĩa trống rồi! Hãy hoàn thành hoặc giao Burger trên đĩa trước.');
      sfx.bad();
      return;
    }
    emptyPlate.state = 'bun';
    sfx.pop();
    renderPlates();
  }

  function cookPatty() {
    if (!state.running || state.paused) return;
    const emptyGrill = state.grill.find((g) => g.unlocked && g.state === 'empty');
    if (!emptyGrill) {
      setHint('🔥 Bếp nướng đã đầy! Chờ thịt chín hoặc nâng cấp thêm ô nướng.');
      sfx.bad();
      return;
    }
    emptyGrill.state = 'cooking';
    emptyGrill.progress = 0;
    emptyGrill.burnProgress = 0;
    sfx.sizzle();
    renderGrill();
  }

  function addCheese() {
    if (!state.running || state.paused) return;
    const burgerPlate = state.plates.find((p) => p.unlocked && p.state === 'burger');
    if (!burgerPlate) {
      setHint('🧀 Cần có sẵn 🍔 Burger Thường trên đĩa rồi mới thêm Phô Mai được nhé!');
      sfx.bad();
      return;
    }
    burgerPlate.state = 'cheeseburger';
    sfx.pop();
    renderPlates();
  }

  function onClickGrillSlot(idx) {
    if (!state.running || state.paused) return;
    const g = state.grill[idx];
    if (!g.unlocked) return;

    if (g.state === 'burnt') {
      g.state = 'empty';
      g.progress = 0;
      g.burnProgress = 0;
      sfx.pop();
      setHint('🗑️ Đã dọn miếng thịt cháy!');
      renderGrill();
      return;
    }

    if (g.state === 'ready') {
      // Put cooked patty onto a bun plate
      let bunPlate = state.plates.find((p) => p.unlocked && p.state === 'bun');
      if (!bunPlate) {
        // Quality of life: if there is an empty plate, auto-place bun + patty? Better: remind user or auto-grab bun!
        const emptyPlate = state.plates.find((p) => p.unlocked && p.state === 'empty');
        if (emptyPlate) {
          emptyPlate.state = 'burger';
          g.state = 'empty';
          g.progress = 0;
          g.burnProgress = 0;
          sfx.pop();
          renderPlates();
          renderGrill();
          return;
        }
        setHint('🍽️ Không có đĩa trống để đặt thịt chín!');
        sfx.bad();
        return;
      }
      bunPlate.state = 'burger';
      g.state = 'empty';
      g.progress = 0;
      g.burnProgress = 0;
      sfx.pop();
      renderPlates();
      renderGrill();
    }
  }

  function onClickPlate(idx) {
    if (!state.running || state.paused) return;
    const p = state.plates[idx];
    if (!p.unlocked) return;

    if (p.state === 'burger' || p.state === 'cheeseburger') {
      const target = findTargetCustomerForItem(p.state);
      if (target) {
        const itemId = p.state;
        p.state = 'empty';
        deliverItemToCustomer(target, itemId);
        renderPlates();
      } else {
        setHint(`💬 Chưa có khách nào gọi ${MENU[p.state].emoji} ${MENU[p.state].name}.`);
        sfx.bad();
      }
    } else if (p.state === 'bun') {
      // If there's a ready patty on grill, pull it right onto this bun!
      const readyGrill = state.grill.find((g) => g.unlocked && g.state === 'ready');
      if (readyGrill) {
        readyGrill.state = 'empty';
        readyGrill.progress = 0;
        readyGrill.burnProgress = 0;
        p.state = 'burger';
        sfx.pop();
        renderPlates();
        renderGrill();
      } else {
        setHint('🥩 Hãy nướng thịt rồi kẹp vào vỏ bánh nhé!');
      }
    }
  }

  function fryFries() {
    if (!state.running || state.paused) return;
    const emptyFryer = state.fryer.find((f) => f.unlocked && f.state === 'empty');
    if (!emptyFryer) {
      setHint('🍟 Nồi chiên đang bận! Chờ khoai chín hoặc lấy khoai ra nhé.');
      sfx.bad();
      return;
    }
    emptyFryer.state = 'cooking';
    emptyFryer.progress = 0;
    sfx.sizzle();
    renderFryer();
  }

  function onClickFryerSlot(idx) {
    if (!state.running || state.paused) return;
    const f = state.fryer[idx];
    if (!f.unlocked || f.state !== 'ready') return;

    const target = findTargetCustomerForItem('fries');
    if (target) {
      f.state = 'empty';
      f.progress = 0;
      deliverItemToCustomer(target, 'fries');
      renderFryer();
    } else {
      setHint('💬 Chưa có khách nào gọi 🍟 Khoai Chiên.');
      sfx.bad();
    }
  }

  function brewDrink(itemId) {
    if (!state.running || state.paused) return;
    const emptySlot = state.drinks.find((d) => d.unlocked && d.state === 'empty');
    if (!emptySlot) {
      setHint('🧋 Quầy nước & bánh đã đầy! Bấm món đã xong để giao khách.');
      sfx.bad();
      return;
    }
    emptySlot.state = 'cooking';
    emptySlot.itemId = itemId;
    emptySlot.progress = 0;
    sfx.pop();
    renderDrinks();
  }

  function onClickDrinkSlot(idx) {
    if (!state.running || state.paused) return;
    const d = state.drinks[idx];
    if (!d.unlocked || d.state !== 'ready') return;

    const target = findTargetCustomerForItem(d.itemId);
    if (target) {
      const id = d.itemId;
      d.state = 'empty';
      d.itemId = null;
      d.progress = 0;
      deliverItemToCustomer(target, id);
      renderDrinks();
    } else {
      setHint(`💬 Chưa có khách nào gọi ${MENU[d.itemId].emoji} ${MENU[d.itemId].name}.`);
      sfx.bad();
    }
  }

  function cleanTrash() {
    if (!state.running || state.paused) return;
    let cleaned = false;
    state.grill.forEach((g) => {
      if (g.state === 'burnt') {
        g.state = 'empty';
        g.progress = 0;
        g.burnProgress = 0;
        cleaned = true;
      }
    });
    if (!cleaned) {
      // Clear first non-empty plate if no burnt meat
      const p = state.plates.find((pl) => pl.unlocked && pl.state !== 'empty');
      if (p) {
        p.state = 'empty';
        cleaned = true;
      }
    }
    if (cleaned) {
      sfx.pop();
      setHint('🗑️ Đã dọn sạch sẽ!');
      renderKitchen();
    }
  }

  // --- Main Loop ---
  function update(dt) {
    if (!state.running || state.paused) return;

    // Day Timer
    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endDay();
      return;
    }

    // Spawn Customers
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnCustomer();
      const baseInterval = Math.max(2.6, 5.4 - state.day * 0.45);
      state.spawnTimer = baseInterval + Math.random() * 1.6;
    }

    // Update Customers Patience
    let customerChanged = false;
    for (let i = 0; i < state.customers.length; i++) {
      const c = state.customers[i];
      if (!c || c.leaving) continue;
      c.patience -= dt;
      if (c.patience <= 0) {
        const cardEl = document.querySelector(`[data-customer-uid="${c.uid}"]`);
        const pos = getCenter(cardEl);
        spawnFloatText('Hết kiên nhẫn! 😣', pos.x, pos.y, '#dc2626');
        state.customers[i] = null;
        state.dayMissed += 1;
        state.combo = 0;
        sfx.bad();
        customerChanged = true;
      }
    }

    // Update Grill
    const grillCookTime = getGrillCookTime();
    const grillBurnTime = getGrillBurnTime();
    let grillStructureChanged = false;
    state.grill.forEach((g, idx) => {
      if (!g.unlocked) return;
      if (g.state === 'cooking') {
        g.progress += dt / grillCookTime;
        if (g.progress >= 1) {
          g.progress = 1;
          g.state = 'ready';
          g.burnProgress = 0;
          g.warned = false;
          sfx.ready();
          grillStructureChanged = true;
        } else {
          const bar = dom.grillRow.querySelector(`[data-grill-bar="${idx}"]`);
          if (bar) bar.style.width = `${g.progress * 100}%`;
        }
      } else if (g.state === 'ready') {
        g.burnProgress += dt / grillBurnTime;
        if (g.burnProgress >= 1) {
          g.burnProgress = 1;
          g.state = 'burnt';
          sfx.bad();
          setHint('🔥 Ôi không, thịt bị cháy rồi! Bấm vào thịt cháy để vứt đi.');
          grillStructureChanged = true;
        } else {
          if (!g.warned && g.burnProgress > 0.55) {
            g.warned = true;
            grillStructureChanged = true;
          } else {
            const bar = dom.grillRow.querySelector(`[data-grill-bar="${idx}"]`);
            if (bar) bar.style.width = `${g.burnProgress * 100}%`;
          }
        }
      }
    });

    // Update Fryer
    const fryerCookTime = getFryerCookTime();
    let fryerStructureChanged = false;
    state.fryer.forEach((f, idx) => {
      if (!f.unlocked || f.state !== 'cooking') return;
      f.progress += dt / fryerCookTime;
      if (f.progress >= 1) {
        f.progress = 1;
        f.state = 'ready';
        sfx.ready();
        fryerStructureChanged = true;
      } else {
        const bar = dom.fryerSlots.querySelector(`[data-fryer-bar="${idx}"]`);
        if (bar) bar.style.width = `${f.progress * 100}%`;
      }
    });

    // Update Drinks
    const drinkCookTime = getDrinkCookTime();
    let drinksStructureChanged = false;
    state.drinks.forEach((d, idx) => {
      if (!d.unlocked || d.state !== 'cooking') return;
      d.progress += dt / drinkCookTime;
      if (d.progress >= 1) {
        d.progress = 1;
        d.state = 'ready';
        sfx.ready();
        drinksStructureChanged = true;
      } else {
        const bar = dom.drinksSlots.querySelector(`[data-drink-bar="${idx}"]`);
        if (bar) bar.style.width = `${d.progress * 100}%`;
      }
    });

    updateHUD();
    if (customerChanged) renderCustomers();
    else updateCustomerPatienceBars();

    if (grillStructureChanged) renderGrill();
    if (fryerStructureChanged) renderFryer();
    if (drinksStructureChanged) renderDrinks();
  }

  function loop(ts) {
    if (!lastFrame) lastFrame = ts;
    const dt = Math.min(0.1, (ts - lastFrame) / 1000);
    lastFrame = ts;
    update(dt);
    requestAnimationFrame(loop);
  }

  // --- End of Day & Shop ---
  function endDay() {
    state.running = false;
    const metGoal = state.dayCoins >= state.dayGoal;
    const bonus = metGoal ? 25 + state.day * 5 : 0;
    if (bonus > 0) {
      state.coins += bonus;
    }

    dom.shopTitle.textContent = metGoal
      ? `🎉 Hoàn thành xuất sắc Ngày ${state.day}!`
      : `🌙 Kết thúc Ngày ${state.day}`;
    dom.shopSummary.textContent = metGoal
      ? `Đạt mục tiêu! Thưởng thêm +${bonus} 🪙. Hãy nâng cấp quán nhé!`
      : `Chưa đạt mục tiêu (${state.dayCoins}/${state.dayGoal} 🪙), nhưng bạn vẫn giữ toàn bộ tiền để nâng cấp!`;

    dom.statServed.textContent = state.dayServed;
    dom.statMissed.textContent = state.dayMissed;
    dom.statEarned.textContent = `${state.dayCoins + bonus} 🪙`;
    dom.statMaxCombo.textContent = `x${state.maxCombo}`;

    state.day += 1;
    saveProgress();
    renderShop();
    dom.modalShop.classList.remove('hidden');
    sfx.completeOrder();
  }

  function renderShop() {
    dom.shopCoins.textContent = state.coins;
    dom.upgradesGrid.innerHTML = '';

    UPGRADES.forEach((up) => {
      const lv = state.upgrades[up.id];
      const isMax = lv >= up.maxLevel;
      const cost = up.baseCost + lv * up.costStep;
      const canBuy = !isMax && state.coins >= cost;

      const card = document.createElement('div');
      card.className = 'upgrade-item';
      card.innerHTML = `
        <div class="upgrade-top">
          <span class="upgrade-title">${up.name}</span>
          <span class="upgrade-lv">Lv ${lv}/${up.maxLevel}</span>
        </div>
        <div class="upgrade-desc">${up.desc(lv)}</div>
        <button class="buy-btn" ${canBuy ? '' : 'disabled'}>
          ${isMax ? '✨ Đã tối đa' : `Nâng cấp • ${cost} 🪙`}
        </button>
      `;

      const btn = card.querySelector('.buy-btn');
      if (canBuy) {
        btn.addEventListener('click', () => {
          state.coins -= cost;
          state.upgrades[up.id] += 1;
          sfx.buy();
          saveProgress();
          renderShop();
          updateHUD();
        });
      }

      dom.upgradesGrid.appendChild(card);
    });

    dom.btnNextDay.textContent = `Mở quán Ngày ${state.day} ☀️`;
  }

  // --- Rendering ---
  function updateHUD() {
    dom.day.textContent = state.day;
    const secs = Math.ceil(state.timeLeft);
    const mm = String(Math.floor(secs / 60)).padStart(2, '0');
    const ss = String(secs % 60).padStart(2, '0');
    dom.timer.textContent = `${mm}:${ss}`;
    dom.timerPill.classList.toggle('urgent', secs <= 10 && state.running);

    dom.coins.textContent = state.coins;
    dom.dayCoins.textContent = state.dayCoins;
    dom.goal.textContent = state.dayGoal;
    const pct = Math.min(100, (state.dayCoins / state.dayGoal) * 100);
    dom.goalBar.style.width = `${pct}%`;

    dom.combo.textContent = `x${Math.max(1, state.combo)}`;
  }

  function updateCustomerPatienceBars() {
    state.customers.forEach((c) => {
      if (!c) return;
      const bar = document.querySelector(`[data-patience-uid="${c.uid}"]`);
      const mood = document.querySelector(`[data-mood-uid="${c.uid}"]`);
      const card = document.querySelector(`[data-customer-uid="${c.uid}"]`);
      if (!bar) return;
      const ratio = Math.max(0, c.patience / c.maxPatience);
      bar.style.width = `${ratio * 100}%`;
      if (ratio > 0.55) {
        bar.style.backgroundColor = '#6bd9b8';
        if (mood) mood.textContent = '😊';
        if (card) card.classList.remove('impatient');
      } else if (ratio > 0.25) {
        bar.style.backgroundColor = '#ffca57';
        if (mood) mood.textContent = '🙂';
        if (card) card.classList.remove('impatient');
      } else {
        bar.style.backgroundColor = '#ff7b7b';
        if (mood) mood.textContent = '💦';
        if (card) card.classList.add('impatient');
      }
    });
  }

  function renderCustomers() {
    dom.customersRow.innerHTML = '';
    state.customers.forEach((c, idx) => {
      const slot = document.createElement('div');
      slot.className = 'customer-slot';

      if (!c) {
        slot.innerHTML = `<div class="empty-slot-hint">Đang chờ khách...</div>`;
      } else {
        const card = document.createElement('div');
        card.className = `customer-card${c.isVip ? ' vip' : ''}`;
        card.dataset.customerUid = c.uid;

        const orderHtml = c.items.map((it) => `
          <div class="order-item-chip${it.done ? ' done' : ''}">
            <span>${MENU[it.id].emoji}</span>
          </div>
        `).join('');

        const ratio = Math.max(0, c.patience / c.maxPatience);
        const barColor = ratio > 0.55 ? '#6bd9b8' : ratio > 0.25 ? '#ffca57' : '#ff7b7b';

        card.innerHTML = `
          ${c.isVip ? '<span class="vip-tag">⭐ VIP</span>' : ''}
          <div class="order-bubble">${orderHtml}</div>
          <div class="avatar-wrap">
            <div class="customer-avatar" style="background:${c.char.bg}">
              ${c.char.emoji}
              <span class="mood-badge" data-mood-uid="${c.uid}">😊</span>
            </div>
            <div class="customer-info">
              <span class="customer-name">${c.char.name}</span>
              <span class="customer-tip-hint">${c.isVip ? 'Tip siêu cao!' : 'Bấm để giao món'}</span>
            </div>
          </div>
          <div class="patience-track">
            <div class="patience-fill" data-patience-uid="${c.uid}" style="width:${ratio * 100}%;background:${barColor}"></div>
          </div>
        `;

        card.addEventListener('click', () => tryServeCustomerDirect(idx));
        slot.appendChild(card);
      }

      dom.customersRow.appendChild(slot);
    });
  }

  function renderPlates() {
    dom.platesRow.innerHTML = '';
    state.plates.forEach((p, idx) => {
      const tile = document.createElement('div');
      if (!p.unlocked) {
        tile.className = 'slot-tile locked';
        tile.innerHTML = `<span>🔒</span><span>Nâng cấp Đĩa</span>`;
      } else if (p.state === 'empty') {
        tile.className = 'slot-tile';
        tile.innerHTML = `<span class="slot-emoji" style="opacity:0.35">🍽️</span><span class="slot-label">Đĩa trống</span>`;
      } else if (p.state === 'bun') {
        tile.className = 'slot-tile plate-active clickable';
        tile.innerHTML = `<span class="slot-emoji">🍞</span><span class="slot-label">Cần thịt nướng</span>`;
        tile.addEventListener('click', () => onClickPlate(idx));
      } else if (p.state === 'burger') {
        tile.className = 'slot-tile ready clickable';
        tile.innerHTML = `<span class="ready-badge">✅</span><span class="slot-emoji">🍔</span><span class="slot-label">Burger (Giao / +🧀)</span>`;
        tile.addEventListener('click', () => onClickPlate(idx));
      } else if (p.state === 'cheeseburger') {
        tile.className = 'slot-tile ready clickable';
        tile.innerHTML = `<span class="ready-badge">✅</span><span class="slot-emoji">🧀🍔</span><span class="slot-label">Burger Phô Mai</span>`;
        tile.addEventListener('click', () => onClickPlate(idx));
      }
      dom.platesRow.appendChild(tile);
    });
  }

  function renderGrill() {
    dom.grillRow.innerHTML = '';
    state.grill.forEach((g, idx) => {
      const tile = document.createElement('div');
      if (!g.unlocked) {
        tile.className = 'slot-tile locked';
        tile.innerHTML = `<span>🔒</span><span>Ô bếp</span>`;
      } else if (g.state === 'empty') {
        tile.className = 'slot-tile';
        tile.innerHTML = `<span class="slot-emoji" style="opacity:0.3">🍳</span><span class="slot-label">Trống</span>`;
      } else if (g.state === 'cooking') {
        tile.className = 'slot-tile cooking';
        tile.innerHTML = `
          <span class="slot-emoji">🥩</span>
          <span class="slot-label">Đang nướng...</span>
          <div class="slot-progress"><div class="slot-progress-bar" data-grill-bar="${idx}" style="width:${g.progress * 100}%"></div></div>
        `;
      } else if (g.state === 'ready') {
        const warn = g.burnProgress > 0.55;
        tile.className = `slot-tile ${warn ? 'warning' : 'ready'} clickable`;
        tile.innerHTML = `
          <span class="ready-badge">${warn ? '⚠️' : '✅'}</span>
          <span class="slot-emoji">🍖</span>
          <span class="slot-label">${warn ? 'Sắp cháy!' : 'Chín rồi!'}</span>
          <div class="slot-progress"><div class="slot-progress-bar burn-bar" data-grill-bar="${idx}" style="width:${g.burnProgress * 100}%"></div></div>
        `;
        tile.addEventListener('click', () => onClickGrillSlot(idx));
      } else if (g.state === 'burnt') {
        tile.className = 'slot-tile burnt clickable';
        tile.innerHTML = `<span class="slot-emoji">💨</span><span class="slot-label">Cháy! Bấm bỏ</span>`;
        tile.addEventListener('click', () => onClickGrillSlot(idx));
      }
      dom.grillRow.appendChild(tile);
    });
  }

  function renderFryer() {
    dom.fryerSlots.innerHTML = '';
    state.fryer.forEach((f, idx) => {
      const tile = document.createElement('div');
      if (!f.unlocked) {
        tile.className = 'slot-tile locked';
        tile.innerHTML = `<span>🔒</span><span>Rổ chiên 2</span>`;
      } else if (f.state === 'empty') {
        tile.className = 'slot-tile';
        tile.innerHTML = `<span class="slot-emoji" style="opacity:0.3">🧺</span><span class="slot-label">Rổ trống</span>`;
      } else if (f.state === 'cooking') {
        tile.className = 'slot-tile cooking';
        tile.innerHTML = `
          <span class="slot-emoji">🥔</span>
          <span class="slot-label">Đang chiên...</span>
          <div class="slot-progress"><div class="slot-progress-bar" data-fryer-bar="${idx}" style="width:${f.progress * 100}%"></div></div>
        `;
      } else if (f.state === 'ready') {
        tile.className = 'slot-tile ready clickable';
        tile.innerHTML = `<span class="ready-badge">✅</span><span class="slot-emoji">🍟</span><span class="slot-label">Giao khoai!</span>`;
        tile.addEventListener('click', () => onClickFryerSlot(idx));
      }
      dom.fryerSlots.appendChild(tile);
    });
  }

  function renderDrinks() {
    dom.drinksSlots.innerHTML = '';
    state.drinks.forEach((d, idx) => {
      const tile = document.createElement('div');
      if (!d.unlocked) {
        tile.className = 'slot-tile locked';
        tile.innerHTML = `<span>🔒</span><span>Ô pha</span>`;
      } else if (d.state === 'empty') {
        tile.className = 'slot-tile';
        tile.innerHTML = `<span class="slot-emoji" style="opacity:0.3">🥤</span><span class="slot-label">Trống</span>`;
      } else if (d.state === 'cooking') {
        const item = MENU[d.itemId];
        tile.className = 'slot-tile cooking';
        tile.innerHTML = `
          <span class="slot-emoji">${item.emoji}</span>
          <span class="slot-label">Đang làm...</span>
          <div class="slot-progress"><div class="slot-progress-bar" data-drink-bar="${idx}" style="width:${d.progress * 100}%"></div></div>
        `;
      } else if (d.state === 'ready') {
        const item = MENU[d.itemId];
        tile.className = 'slot-tile ready clickable';
        tile.innerHTML = `<span class="ready-badge">✅</span><span class="slot-emoji">${item.emoji}</span><span class="slot-label">Giao ${item.name}</span>`;
        tile.addEventListener('click', () => onClickDrinkSlot(idx));
      }
      dom.drinksSlots.appendChild(tile);
    });
  }

  function renderKitchen() {
    renderPlates();
    renderGrill();
    renderFryer();
    renderDrinks();
  }

  function renderAll() {
    renderCustomers();
    renderKitchen();
  }

  // --- Wire Up Events ---
  document.getElementById('btn-add-bun').addEventListener('click', addBun);
  document.getElementById('btn-cook-patty').addEventListener('click', cookPatty);
  document.getElementById('btn-add-cheese').addEventListener('click', addCheese);
  document.getElementById('btn-fry-fries').addEventListener('click', fryFries);
  document.getElementById('btn-brew-boba').addEventListener('click', () => brewDrink('boba'));
  document.getElementById('btn-brew-berry').addEventListener('click', () => brewDrink('berry'));
  document.getElementById('btn-make-donut').addEventListener('click', () => brewDrink('donut'));
  document.getElementById('btn-trash').addEventListener('click', cleanTrash);

  dom.btnStart.addEventListener('click', () => {
    state.day = 1;
    state.coins = 0;
    state.upgrades = { grill: 0, fryer: 0, drinks: 0, plates: 0, decor: 0, luckyCat: 0 };
    saveProgress();
    startDay();
  });

  dom.btnContinue.addEventListener('click', () => {
    const saved = loadProgress();
    if (saved) {
      state.day = saved.day;
      state.coins = saved.coins;
      state.upgrades = { ...state.upgrades, ...saved.upgrades };
    }
    startDay();
  });

  dom.btnNextDay.addEventListener('click', startDay);

  dom.btnResetSave.addEventListener('click', () => {
    localStorage.removeItem(SAVE_KEY);
    state.day = 1;
    state.coins = 0;
    state.upgrades = { grill: 0, fryer: 0, drinks: 0, plates: 0, decor: 0, luckyCat: 0 };
    startDay();
  });

  dom.btnSound.addEventListener('click', () => {
    sfx.muted = !sfx.muted;
    dom.btnSound.textContent = sfx.muted ? '🔇' : '🔊';
  });

  dom.btnHelp.addEventListener('click', () => {
    state.paused = true;
    dom.modalHelp.classList.remove('hidden');
  });

  dom.btnCloseHelp.addEventListener('click', () => {
    dom.modalHelp.classList.add('hidden');
    state.paused = false;
  });

  // Check existing save on boot
  const existingSave = loadProgress();
  if (existingSave && (existingSave.day > 1 || existingSave.coins > 0)) {
    dom.savedDayNum.textContent = existingSave.day;
    dom.btnContinue.classList.remove('hidden');
  }

  initStations();
  renderAll();
  updateHUD();
  requestAnimationFrame(loop);
})();
