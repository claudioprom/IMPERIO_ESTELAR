/* =========================================================
   ORBITA · Imperio Estelar
   Idle game · renacimientos · bazar · pase Premium
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. Configuración y contenido
     --------------------------------------------------------- */
  const IS_POKI = Boolean(window.LUMEN_POKI_BUILD);
  const SAVE_KEY = 'orbita_save_v1';
  const SAVE_EVERY = 5000;
  const REBIRTH_BASE = 12500;
  const REBIRTH_GROWTH = 1.62;
  const PREMIUM_GIFT = 75;
  const DAY = 86400000;
  const HOUR = 3600000;
  const MINUTE = 60000;

  const SHIPS = [
    { id: 'scout', name: 'Explorador', code: 'EX-01', desc: 'Reconocimiento ligero', baseCost: 15, baseRate: .4, growth: 1.14, icon: 'wisp', color: '#6ee7ff' },
    { id: 'cargo', name: 'Carguero', code: 'CG-12', desc: 'Transporte de mineral', baseCost: 145, baseRate: 3, growth: 1.145, icon: 'beacon', color: '#8ca8ff' },
    { id: 'frigate', name: 'Fragata', code: 'FR-27', desc: 'Escolta de la flota', baseCost: 1750, baseRate: 22, growth: 1.15, icon: 'leaf', color: '#68f0c1' },
    { id: 'cruiser', name: 'Crucero', code: 'CR-34', desc: 'Artillería de plasma', baseCost: 22000, baseRate: 150, growth: 1.155, icon: 'flame', color: '#ffab6b' },
    { id: 'carrier', name: 'Portanaves', code: 'PN-51', desc: 'Base móvil de combate', baseCost: 280000, baseRate: 1100, growth: 1.16, icon: 'orbit', color: '#77b8ff' },
    { id: 'dread', name: 'Acorazado', code: 'AZ-66', desc: 'Poder de una dinastía', baseCost: 3.6e6, baseRate: 8200, growth: 1.165, icon: 'atom', color: '#ff8fd7' },
    { id: 'titan', name: 'Titán', code: 'TT-88', desc: 'Ingeniería estelar', baseCost: 46e6, baseRate: 62000, growth: 1.17, icon: 'rocket', color: '#ffd16a' },
    { id: 'station', name: 'Estación Astral', code: 'EA-99', desc: 'Un imperio en órbita', baseCost: 620e6, baseRate: 480000, growth: 1.175, icon: 'galaxy', color: '#c79bff' }
  ];

  const SYSTEMS = [
    { id: 'pulse', name: 'Pulso de mando', code: 'CMD-01', desc: 'Duplica los créditos por toque', baseCost: 60, growth: 2.7, max: 20, icon: 'hand', color: '#ffd071', kind: 'clickMultiplier' },
    { id: 'tractor', name: 'Guante tractor', code: 'CMD-02', desc: 'Añade +5 créditos fijos por toque', baseCost: 320, growth: 1.72, max: 40, icon: 'target', color: '#5de6f3', kind: 'clickFlat' },
    { id: 'sync', name: 'Sincronía de flota', code: 'SIS-07', desc: '+10% de producción para toda la flota', baseCost: 1100, growth: 2.35, max: 25, icon: 'atom', color: '#b39aff', kind: 'idleBonus' },
    { id: 'luck', name: 'Mira cuántica', code: 'SIS-11', desc: '+4% de probabilidad de crítico ×10', baseCost: 5000, growth: 2.9, max: 12, icon: 'spark', color: '#ff9fce', kind: 'crit' }
  ];

  const CONSTELLATIONS = [
    { id: 'flow', name: 'Marea infinita', desc: '+12% producción por nivel', icon: 'bolt', accent: '#ffd06b', max: 25, baseCost: 1, costStep: 1 },
    { id: 'touch', name: 'Toque de titán', desc: '+15% poder de clic por nivel', icon: 'hand', accent: '#64e8f2', max: 25, baseCost: 1, costStep: 1 },
    { id: 'fortune', name: 'Fortuna estelar', desc: '+10% gemas al renacer por nivel', icon: 'gem', accent: '#7ae9ff', max: 10, baseCost: 2, costStep: 2 },
    { id: 'dream', name: 'Sueño profundo', desc: '+3% de ganancias offline por nivel', icon: 'moon', accent: '#b49cff', max: 10, baseCost: 2, costStep: 2 },
    { id: 'luckstar', name: 'Ojo del cosmos', desc: '+2% de crítico por nivel', icon: 'star', accent: '#ff9bc8', max: 10, baseCost: 2, costStep: 2 }
  ];

  const SKINS = {
    nova: { name: 'Nova Cero', code: 'NV-000', rarity: 'Estándar', source: 'default', desc: 'La nave que inició el imperio.' },
    aurora: { name: 'Aurora', code: 'AU-013', rarity: 'Rara', source: 'free', desc: 'Un rastro de luz boreal envuelve el casco.' },
    bubble: { name: 'Burbuja Nova', code: 'BB-022', rarity: 'Rara', source: 'free', desc: 'Energía rosa y cristal líquido en microgravedad.' },
    nebula: { name: 'Nebulosa', code: 'NB-041', rarity: 'Épica', source: 'rebirth', level: 3, desc: 'Nacida del polvo de una estrella olvidada.' },
    eclipse: { name: 'Eclipse', code: 'EC-066', rarity: 'Épica', source: 'rebirth', level: 6, desc: 'La oscuridad también puede iluminar.' },
    sovereign: { name: 'Soberana', code: 'SV-100', rarity: 'Mítica', source: 'rebirth', level: 10, desc: 'Solo quienes completan diez ciclos pueden portarla.' },
    phoenix: { name: 'Fénix', code: 'FX-180', rarity: 'Épica', source: 'paid', price: 180, desc: 'Renasce con cada motor encendido.' },
    void: { name: 'Vórtice', code: 'VX-260', rarity: 'Épica', source: 'paid', price: 260, desc: 'Un fragmento de vacío atado al casco.' },
    comet: { name: 'Cometa', code: 'CM-380', rarity: 'Legendaria', source: 'paid', price: 380, desc: 'Deja una estela que cruza sistemas enteros.' },
    prism: { name: 'Prisma', code: 'PR-520', rarity: 'Legendaria', source: 'paid', price: 520, desc: 'La luz se descompone antes de tocar el metal.' },
    dragon: { name: 'Dragón Esmeralda', code: 'DR-780', rarity: 'Mítica', source: 'paid', price: 780, desc: 'Una reliquia viva de la primera dinastía.' },
    solar: { name: 'Corona Solar', code: 'SL-PR1', rarity: 'Premium', source: 'premium', desc: 'Exclusiva del Pase Premium.' },
    hologram: { name: 'Holograma', code: 'HG-PR2', rarity: 'Premium', source: 'premium', desc: 'Un espectro de luz con corona digital.' }
  };

  const RARITY_COLORS = {
    'Estándar': '#a8b6d8',
    'Rara': '#63ddec',
    'Épica': '#b08cff',
    'Legendaria': '#ffc966',
    'Mítica': '#ff82bf',
    'Premium': '#ffd46e'
  };

  const BOOSTS = [
    { id: 'double', name: 'Multiplicador ×2', desc: 'Todos los créditos que generas se duplican.', icon: 'bolt', accent: '#ffd06b', duration: 30 * 60, price: 90, label: '30 min' },
    { id: 'speed', name: 'Súper velocidad', desc: '+50% a la producción de la flota y los drones.', icon: 'rocket', accent: '#6be7f3', duration: 30 * 60, price: 75, label: '30 min' },
    { id: 'click', name: 'Toque estelar', desc: '×3 a los créditos obtenidos por toque.', icon: 'hand', accent: '#ff9aca', duration: 15 * 60, price: 60, label: '15 min' }
  ];

  const PERKS = [
    { id: 'drone', name: 'Dron de mando', desc: '+1 comando automático por segundo por nivel.', icon: 'atom', accent: '#6be7f3', max: 3, prices: [350, 650, 1000], label: 'Auto-clic' },
    { id: 'stasis', name: 'Cámara de estasis', desc: 'Añade +2 h al límite de ganancias offline por nivel.', icon: 'moon', accent: '#b49cff', max: 3, prices: [220, 420, 720], label: 'Offline' }
  ];

  const TRACK = [
    { level: 1, type: 'gems', amount: 40, title: 'Botín de gemas', desc: '+40 gemas', icon: 'gem', accent: '#65e8f4' },
    { level: 2, type: 'boost', boost: 'double', seconds: 15 * 60, title: 'Doble impulso', desc: 'Producción ×2 durante 15 min', icon: 'bolt', accent: '#ffd06b' },
    { level: 3, type: 'skin', skin: 'nebula', title: 'Nebulosa', desc: 'Skin exclusiva de renacimiento', icon: 'rocket', accent: '#ba8cff' },
    { level: 4, type: 'gems', amount: 100, title: 'Cofre profundo', desc: '+100 gemas', icon: 'gem', accent: '#65e8f4' },
    { level: 5, type: 'boost', boost: 'speed', seconds: 20 * 60, title: 'Marea veloz', desc: '+50% velocidad durante 20 min', icon: 'rocket', accent: '#69e1f2' },
    { level: 6, type: 'skin', skin: 'eclipse', title: 'Eclipse', desc: 'Skin exclusiva de renacimiento', icon: 'rocket', accent: '#ffd884' },
    { level: 7, type: 'gems', amount: 150, title: 'Tesoro orbital', desc: '+150 gemas', icon: 'gem', accent: '#65e8f4' },
    { level: 8, type: 'boost', boost: 'click', seconds: 15 * 60, title: 'Comando triunfal', desc: '×3 por toque durante 15 min', icon: 'hand', accent: '#ff9ac7' },
    { level: 9, type: 'gems', amount: 250, title: 'Legado estelar', desc: '+250 gemas', icon: 'gem', accent: '#65e8f4' },
    { level: 10, type: 'skin', skin: 'sovereign', title: 'Soberana', desc: 'Skin mítica del ciclo perfecto', icon: 'crown', accent: '#ffd36a' }
  ];

  // A partir del hito 10 la ruta no termina: genera botines cada vez mayores.
  function trackNodeForLevel(level) {
    const fixed = TRACK.find(node => node.level === level);
    if (fixed) return fixed;
    if (level < 1) return null;
    const step = level - 10;
    if (step % 5 === 0) {
      return { level, type: 'boost', boost: 'double', seconds: 20 * 60, title: 'Marea eterna', desc: 'Producción ×2 durante 20 min', icon: 'bolt', accent: '#ffd36b' };
    }
    const gems = 120 + step * 45;
    return { level, type: 'gems', amount: gems, title: 'Botín estelar', desc: '+' + gems + ' gemas', icon: 'gem', accent: '#65e8f4' };
  }

  function trackDisplayMax() {
    // La ruta no tiene techo: siempre muestra el siguiente premio por reclamar.
    return Math.max(12, (Number(state && state.rebirths) || 0) + 2);
  }

  const MISSIONS = [
    { id: 'first_click', name: 'Primer comando', desc: 'Toca la nave 1 vez', stat: 'clicks', target: 1, reward: 5, icon: 'hand', accent: '#67e5f3' },
    { id: 'fleet_10', name: 'Escuadrón', desc: 'Compra 10 naves', stat: 'purchases', target: 10, reward: 10, icon: 'rocket', accent: '#8da9ff' },
    { id: 'clicks_250', name: 'Piloto experto', desc: 'Da 250 toques manuales', stat: 'clicks', target: 250, reward: 20, icon: 'target', accent: '#ffcf72' },
    { id: 'fleet_50', name: 'Armada orbital', desc: 'Ten 50 naves en tu imperio', stat: 'fleet', target: 50, reward: 25, icon: 'grid', accent: '#68efc3' },
    { id: 'first_rebirth', name: 'Nuevo ciclo', desc: 'Completa 1 renacimiento', stat: 'rebirths', target: 1, reward: 35, icon: 'rebirth', accent: '#b69aff' },
    { id: 'million', name: 'Magnate estelar', desc: 'Acumula 1M de créditos en un ciclo', stat: 'bestRun', target: 1e6, reward: 40, icon: 'coin', accent: '#ffd36a' },
    { id: 'skins_3', name: 'Colección real', desc: 'Desbloquea 3 skins de nave', stat: 'skins', target: 3, reward: 25, icon: 'crown', accent: '#ff9ac4' },
    { id: 'rebirth_3', name: 'Constelación', desc: 'Completa 3 renacimientos', stat: 'rebirths', target: 3, reward: 50, icon: 'star', accent: '#a28cff' }
  ];

  const GEM_PACKS = [
    { id: 'g100', gems: 100, price: '$1,99', label: 'Puñado de gemas', bonus: '' },
    { id: 'g300', gems: 300, price: '$4,99', label: 'Arcón de gemas', bonus: '+20 de regalo' },
    { id: 'g800', gems: 800, price: '$9,99', label: 'Cámara de cristal', bonus: '+100 de regalo' }
  ];

  const PLANS = {
    monthly: { name: 'Premium mensual', price: '$4,99', period: 'cada mes', days: 30 },
    yearly: { name: 'Premium anual', price: '$39,99', period: 'cada año', days: 365 }
  };

  const PREMIUM_PERKS = [
    { icon: 'bolt', text: 'Producción ×2' },
    { icon: 'rocket', text: 'Velocidad +50%' },
    { icon: 'hand', text: 'Poder de toque +50%' },
    { icon: 'atom', text: 'Auto-clic 3/s' },
    { icon: 'moon', text: 'Offline ampliado' },
    { icon: 'gem', text: '75 gemas semanales' },
    { icon: 'crown', text: 'Skins exclusivas' },
    { icon: 'star', text: '+25% estrellas al renacer' }
  ];

  const COMPARE = [
    ['Producción de la flota', 'Normal', '×2'],
    ['Velocidad de producción', 'Normal', '+50%'],
    ['Poder de toque', 'Normal', '+50%'],
    ['Comandos automáticos', 'Opcional', '3 por segundo'],
    ['Límite de ganancias offline', '2 h base', '+4 h'],
    ['Gemas semanales', '—', '75'],
    ['Skins exclusivas', '—', '2'],
    ['Estrellas al renacer', 'Normal', '+25%']
  ];

  /* ---------------------------------------------------------
     2. Utilidades
     --------------------------------------------------------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const nowMs = () => Date.now();
  const byId = (list, id) => list.find(item => item.id === id);

  const SUFFIXES = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc', 'UDc', 'DDc', 'TDc', 'QaDc', 'QiDc'];
  function fmt(value) {
    if (!Number.isFinite(value)) return '∞';
    const n = Math.max(0, value);
    if (n < 1000) {
      if (n >= 100) return Math.floor(n).toLocaleString('es-ES');
      if (Number.isInteger(n)) return String(n);
      return n.toFixed(1).replace('.', ',');
    }
    const tier = clamp(Math.floor(Math.log10(n) / 3), 0, SUFFIXES.length - 1);
    const scaled = n / Math.pow(1000, tier);
    const decimals = scaled >= 100 ? 0 : scaled >= 10 ? 1 : 2;
    return scaled.toFixed(decimals).replace('.', ',') + SUFFIXES[tier];
  }

  function fmtInt(value) {
    const n = Math.max(0, Math.floor(value));
    if (n < 1e6) return n.toLocaleString('es-ES');
    return fmt(n);
  }

  function fmtMult(value) {
    return '×' + (value < 10 ? value.toFixed(2).replace('.', ',') : fmt(value));
  }

  function fmtTime(seconds) {
    const s = Math.max(0, Math.floor(seconds));
    if (s < 60) return s + 's';
    const mins = Math.floor(s / 60);
    if (mins < 60) return mins + 'm ' + (s % 60) + 's';
    const hours = Math.floor(mins / 60);
    if (hours < 24) return hours + 'h ' + (mins % 60) + 'm';
    const days = Math.floor(hours / 24);
    return days + 'd ' + (hours % 24) + 'h';
  }

  function fmtDate(timestamp) {
    try {
      return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(timestamp));
    } catch (e) { return new Date(timestamp).toLocaleDateString(); }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  }

  function icon(name, extra = '') {
    return '<svg class="' + extra + '" aria-hidden="true"><use href="#i-' + name + '"></use></svg>';
  }

  function shipSvg(extra = '') {
    return '<svg class="' + extra + '" viewBox="0 0 320 270" aria-hidden="true"><use href="#i-ship-art"></use></svg>';
  }

  function safeGet(key) {
    try { return window.localStorage.getItem(key); } catch (e) { return null; }
  }
  function safeSet(key, value) {
    try { window.localStorage.setItem(key, value); return true; } catch (e) { return false; }
  }
  function safeRemove(key) {
    try { window.localStorage.removeItem(key); } catch (e) { /* modo incógnito */ }
  }

  function deepClone(obj) { return JSON.parse(JSON.stringify(obj)); }
  function sum(obj) { return Object.values(obj).reduce((total, value) => total + (Number(value) || 0), 0); }
  function formatTimeAgo(ms) {
    const secs = Math.max(0, Math.floor(ms / 1000));
    if (secs < 60) return 'hace ' + secs + ' s';
    if (secs < 3600) return 'hace ' + Math.floor(secs / 60) + ' min';
    if (secs < 86400) return 'hace ' + Math.floor(secs / 3600) + ' h';
    return 'hace ' + Math.floor(secs / 86400) + ' días';
  }

  /* ---------------------------------------------------------
     3. Estado y guardado
     --------------------------------------------------------- */
  function createDefaultState() {
    const fleet = {};
    SHIPS.forEach(ship => { fleet[ship.id] = 0; });
    const systems = {};
    SYSTEMS.forEach(system => { systems[system.id] = 0; });
    const constellations = {};
    CONSTELLATIONS.forEach(star => { constellations[star.id] = 0; });
    const perks = {};
    PERKS.forEach(perk => { perks[perk.id] = 0; });
    return {
      version: 1,
      credits: 0,
      runCredits: 0,
      lifetimeCredits: 0,
      gems: 35,
      stars: 0,
      rebirths: 0,
      fleet,
      systems,
      constellations,
      perks,
      boosts: { doubleUntil: 0, speedUntil: 0, clickUntil: 0 },
      ownedSkins: ['nova'],
      equippedSkin: 'nova',
      claimedMilestones: [],
      claimedMissions: [],
      dailyChestAt: 0,
      welcomeClaimed: false,
      premium: {
        active: false,
        plan: null,
        expiresAt: 0,
        autoRenew: false,
        nextGift: 0
      },
      stats: {
        clicks: 0,
        purchases: 0,
        bestRun: 0,
        skinsBought: 0,
        lastRate: 0,
        playSeconds: 0
      },
      settings: { sound: true, reducedMotion: false },
      lastSeen: nowMs()
    };
  }

  function mergeState(defaults, loaded) {
    if (!loaded || typeof loaded !== 'object') return defaults;
    const out = Object.assign({}, defaults, loaded);
    out.fleet = Object.assign({}, defaults.fleet, loaded.fleet || {});
    out.systems = Object.assign({}, defaults.systems, loaded.systems || {});
    out.constellations = Object.assign({}, defaults.constellations, loaded.constellations || {});
    out.perks = Object.assign({}, defaults.perks, loaded.perks || {});
    out.boosts = Object.assign({}, defaults.boosts, loaded.boosts || {});
    out.premium = Object.assign({}, defaults.premium, loaded.premium || {});
    out.stats = Object.assign({}, defaults.stats, loaded.stats || {});
    out.settings = Object.assign({}, defaults.settings, loaded.settings || {});
    out.ownedSkins = Array.isArray(loaded.ownedSkins) ? Array.from(new Set(loaded.ownedSkins.filter(id => SKINS[id]))) : defaults.ownedSkins;
    out.claimedMilestones = Array.isArray(loaded.claimedMilestones) ? loaded.claimedMilestones : [];
    out.claimedMissions = Array.isArray(loaded.claimedMissions) ? loaded.claimedMissions : [];
    out.rebirths = Math.max(0, Number(out.rebirths) || 0);
    out.credits = Math.max(0, Number(out.credits) || 0);
    out.runCredits = Math.max(0, Number(out.runCredits) || 0);
    out.lifetimeCredits = Math.max(0, Number(out.lifetimeCredits) || 0);
    out.gems = Math.max(0, Number(out.gems) || 0);
    out.stars = Math.max(0, Number(out.stars) || 0);
    if (!SKINS[out.equippedSkin]) out.equippedSkin = 'nova';
    if (!out.ownedSkins.includes('nova')) out.ownedSkins.unshift('nova');
    return out;
  }

  let state;
  let offlineReport = null;
  let saveDirty = false;
  let lastSaveTime = 0;
  let gameTime = 0;

  function loadState() {
    const defaults = createDefaultState();
    let loaded = null;
    try {
      const raw = safeGet(SAVE_KEY);
      if (raw) loaded = JSON.parse(raw);
    } catch (e) { loaded = null; }
    state = mergeState(defaults, loaded);
    if (!loaded) {
      state.lastSeen = nowMs();
      return;
    }

    const now = nowMs();
    const awayMs = Math.max(0, now - (Number(state.lastSeen) || now));
    const hiddenSeconds = Math.min(awayMs / 1000, 30 * DAY / 1000);
    if (awayMs > 60000) {
      const capHours = offlineCapHours();
      const seconds = Math.min(hiddenSeconds, capHours * 3600);
      const rate = Math.max(0, Number(state.stats.lastRate) || 0);
      const earned = rate * seconds * offlineRate();
      if (earned > 0) {
        addCreditsRaw(earned, true);
        offlineReport = {
          credits: earned,
          seconds,
          totalAway: hiddenSeconds,
          rate: earned / Math.max(seconds, 1),
          capped: hiddenSeconds > capHours * 3600
        };
      }
    }
    // Una skin premium caducada no debe quedarse equipada.
    if (SKINS[state.equippedSkin] && SKINS[state.equippedSkin].source === 'premium' && !premiumIsActive()) {
      state.equippedSkin = 'nova';
    }
    state.lastSeen = now;
  }

  function saveGame(force = false) {
    if (!state) return;
    const now = nowMs();
    if (!force && now - lastSaveTime < 1000) { saveDirty = true; return; }
    state.lastSeen = now;
    state.stats.lastRate = getTotalRate();
    try {
      safeSet(SAVE_KEY, JSON.stringify(state));
      lastSaveTime = now;
      saveDirty = false;
    } catch (e) { /* incógnito: el juego sigue en memoria */ }
  }

  function requestSave() { saveDirty = true; }

  /* ---------------------------------------------------------
     4. Fórmulas económicas
     --------------------------------------------------------- */
  function premiumIsActive() {
    if (IS_POKI) return false;
    return Boolean(state && state.premium.active && state.premium.expiresAt > nowMs());
  }

  function isBoostActive(id) {
    return nowMs() < (Number(state.boosts[id + 'Until']) || 0);
  }

  function boostRemaining(id) {
    return Math.max(0, (Number(state.boosts[id + 'Until']) || 0) - nowMs());
  }

  function rebirthRequirement(level = state.rebirths) {
    return Math.round(REBIRTH_BASE * Math.pow(REBIRTH_GROWTH, level));
  }

  function rebirthMultiplier() {
    return 1 + state.rebirths * 0.30;
  }

  function generatorCount(id) {
    return Number(state.fleet[id]) || 0;
  }

  function fleetTotal() {
    return sum(state.fleet);
  }

  function generatorBaseRate(ship) {
    const count = generatorCount(ship.id);
    const milestoneMultiplier = Math.pow(2, Math.floor(count / 25));
    return count * ship.baseRate * milestoneMultiplier;
  }

  function systemMultiplier() {
    return 1 + (Number(state.systems.sync) || 0) * 0.10;
  }

  function constellationValue(id) {
    return Number(state.constellations[id]) || 0;
  }

  function getIdleRate() {
    let base = 0;
    SHIPS.forEach(ship => { base += generatorBaseRate(ship); });
    const flow = 1 + constellationValue('flow') * 0.12;
    const doubleBoost = isBoostActive('double') ? 2 : 1;
    const speedBoost = isBoostActive('speed') ? 1.5 : 1;
    const premiumProduction = premiumIsActive() ? 2 : 1;
    const premiumSpeed = premiumIsActive() ? 1.5 : 1;
    return base * systemMultiplier() * flow * rebirthMultiplier() * doubleBoost * speedBoost * premiumProduction * premiumSpeed;
  }

  function clickCritChance() {
    return Math.min(.85, (Number(state.systems.luck) || 0) * 0.04 + constellationValue('luckstar') * 0.02);
  }

  function getClickPower() {
    const flat = 1 + (Number(state.systems.tractor) || 0) * 5;
    const pulseMultiplier = Math.pow(2, Number(state.systems.pulse) || 0);
    const touchStar = 1 + constellationValue('touch') * 0.15;
    return flat * pulseMultiplier * touchStar * rebirthMultiplier() *
      (isBoostActive('double') ? 2 : 1) *
      (isBoostActive('click') ? 3 : 1) *
      (premiumIsActive() ? 1.5 : 1);
  }

  function autoClickLevel() {
    const premiumAuto = premiumIsActive() ? 3 : 0;
    return Math.max(premiumAuto, Number(state.perks.drone) || 0);
  }

  function getAutoClickRate() {
    return autoClickLevel() * getClickPower() * (isBoostActive('speed') ? 1.5 : 1);
  }

  function getTotalRate() {
    return getIdleRate() + getAutoClickRate();
  }

  function getGlobalMultiplier() {
    return rebirthMultiplier() * systemMultiplier() *
      (isBoostActive('double') ? 2 : 1) *
      (isBoostActive('speed') ? 1.5 : 1) *
      (premiumIsActive() ? 3 : 1);
  }

  function offlineRate() {
    return Math.min(1.5, .5 + constellationValue('dream') * 0.03);
  }

  function offlineCapHours() {
    return 2 + (Number(state.perks.stasis) || 0) * 2 + (premiumIsActive() ? 4 : 0);
  }

  function starsForRebirth(credits = state.runCredits, level = state.rebirths) {
    if (credits < rebirthRequirement(level)) return 0;
    const ratio = Math.max(1, credits / rebirthRequirement(level));
    const base = 5 + Math.floor(Math.sqrt(ratio) * 3) + Math.floor(level * 0.6);
    const premiumBonus = premiumIsActive() ? 1.25 : 1;
    return Math.max(1, Math.floor(base * premiumBonus));
  }

  function gemsForRebirth(level = state.rebirths + 1) {
    const base = 22 + level * 8;
    const fortune = 1 + constellationValue('fortune') * 0.10;
    return Math.floor(base * fortune);
  }

  function constellationCost(star) {
    return (star.baseCost + constellationValue(star.id) * star.costStep);
  }

  function bulkCost(baseCost, growth, owned, amount) {
    if (amount <= 0) return Infinity;
    return baseCost * Math.pow(growth, owned) * (Math.pow(growth, amount) - 1) / (growth - 1);
  }

  function maxAffordable(baseCost, growth, owned, wallet, maxLevel = Infinity, cap = 500) {
    let low = 0;
    let high = Math.min(cap, Math.max(0, maxLevel - owned));
    if (!Number.isFinite(high) || high <= 0) return 0;
    while (low < high) {
      const mid = Math.ceil((low + high) / 2);
      if (bulkCost(baseCost, growth, owned, mid) <= wallet) low = mid;
      else high = mid - 1;
    }
    return low;
  }

  function getItemPurchase(kind, item) {
    const owned = kind === 'fleet' ? generatorCount(item.id) : (Number(state[kind === 'system' ? 'systems' : 'constellations'][item.id]) || 0);
    const isSystem = kind === 'system';
    const max = isSystem ? item.max : Infinity;
    if (isSystem && owned >= item.max) return { amount: 0, cost: 0, maxed: true };
    const wallet = kind === 'fleet' ? state.credits : state.stars;
    const base = kind === 'fleet' ? item.baseCost : isSystem ? item.baseCost : constellationCost(item);
    const growth = kind === 'fleet' ? item.growth : isSystem ? item.growth : 1;
    let amount;
    if (kind === 'constellation') {
      amount = 1;
    } else if (buyMode === 'max') {
      amount = maxAffordable(base, growth, owned, wallet, max, kind === 'fleet' ? 1000 : 500);
    } else {
      amount = Math.min(Number(buyMode) || 1, max - owned);
    }
    const cost = kind === 'constellation' ? base : bulkCost(base, growth, owned, amount);
    return { amount, cost, maxed: false, wallet };
  }

  function addCreditsRaw(amount, setIdle = false) {
    if (!Number.isFinite(amount) || amount <= 0) return;
    state.credits += amount;
    state.runCredits += amount;
    state.lifetimeCredits += amount;
    state.stats.bestRun = Math.max(state.stats.bestRun || 0, state.runCredits);
    if (setIdle) requestSave();
  }

  function addCredits(amount) {
    addCreditsRaw(amount);
  }

  function addBoost(id, seconds) {
    const key = id + 'Until';
    const current = Number(state.boosts[key]) || 0;
    state.boosts[key] = Math.max(current, nowMs()) + seconds * 1000;
  }

  function ownedSkinCount() {
    let count = state.ownedSkins.length;
    if (premiumIsActive()) {
      Object.keys(SKINS).forEach(id => {
        if (SKINS[id].source === 'premium' && !state.ownedSkins.includes(id)) count++;
      });
    }
    return count;
  }

  function isSkinOwned(id) {
    const skin = SKINS[id];
    if (!skin) return false;
    if (skin.source === 'default' || state.ownedSkins.includes(id)) return true;
    if (skin.source === 'premium' && premiumIsActive()) return true;
    return false;
  }

  function isSkinEligible(id) {
    const skin = SKINS[id];
    if (!skin) return false;
    if (skin.source === 'rebirth') return state.rebirths >= skin.level;
    return true;
  }

  function fleetTotalForMission() {
    return fleetTotal();
  }

  function missionValue(mission) {
    switch (mission.stat) {
      case 'clicks': return state.stats.clicks || 0;
      case 'purchases': return state.stats.purchases || 0;
      case 'rebirths': return state.rebirths || 0;
      case 'fleet': return fleetTotalForMission();
      case 'bestRun': return state.stats.bestRun || 0;
      case 'skins': return ownedSkinCount();
      default: return 0;
    }
  }

  function missionComplete(mission) {
    return missionValue(mission) >= mission.target;
  }

  function hasDailyReady() {
    return nowMs() >= (Number(state.dailyChestAt) || 0);
  }

  function premiumGiftReady() {
    return premiumIsActive() && nowMs() >= (Number(state.premium.nextGift) || 0);
  }

  function hasClaimableMission() {
    return MISSIONS.some(m => missionComplete(m) && !state.claimedMissions.includes(m.id));
  }

  function hasClaimableFreeSkin() {
    return Object.keys(SKINS).some(id => {
      const skin = SKINS[id];
      return skin.source === 'free' && !state.ownedSkins.includes(id);
    });
  }

  function hasBazaarBadge() {
    return hasDailyReady() || hasClaimableMission() || hasClaimableFreeSkin() || (!state.welcomeClaimed) || premiumGiftReady();
  }

  /* ---------------------------------------------------------
     5. Interfaz: referencias y constructores
     --------------------------------------------------------- */
  let buyMode = 1;
  let shopTab = 'fleet';
  let bazaarTab = 'skins';
  let activeView = 'play';
  let selectedPlan = 'monthly';
  let selectedGemPack = 'g300';
  let modalOpen = false;
  let shopOpen = false;
  let lastFocused = null;
  let hasEverPlayed = false;
  let adBusy = false;
  let appReady = false;
  let lastLegendSignature = '';
  let lastBoostStripSignature = '';

  const ui = {
    fleetCards: {},
    systemCards: {},
    constellationRows: {},
    rewardNodes: {},
    skinCards: {},
    boostCards: {},
    perkRows: {},
    missionNodes: {},
    dailyTimer: null,
    adButton: null,
    premiumCard: null,
    premiumGiftBtn: null,
    weeklyTimer: null
  };

  const dom = {};

  function cacheDom() {
    dom.app = $('#app');
    dom.boot = $('#boot');
    dom.bootStatus = $('#boot-status');
    dom.credits = $('#credits-value');
    dom.stars = $('#stars-value');
    dom.gems = $('#gems-value');
    dom.bazaarGems = $('#bazaar-gems');
    dom.statRate = $('#stat-rate');
    dom.statClick = $('#stat-click');
    dom.statMult = $('#stat-mult');
    dom.boostStrip = $('#boost-strip');
    dom.rebirthProgress = $('#rebirth-progress');
    dom.rebirthProgressText = $('#rebirth-progress-text');
    dom.rebirthFill = $('#rebirth-fill');
    dom.rebirthPeek = $('#rebirth-peek');
    dom.rebirthCtaReward = $('#rebirth-cta-reward');
    dom.btnRebirthCta = $('#btn-rebirth-cta');
    dom.objectiveLine = $('#objective-line > span:last-child');
    dom.fleetCount = $('#fleet-count');
    dom.fleetLegend = $('#fleet-legend');
    dom.heroShip = $('#hero-ship');
    dom.shipName = $('#ship-name');
    dom.gameCanvas = $('#fleet-canvas');
    dom.spaceCanvas = $('#space-canvas');
    dom.clickLayer = $('#click-layer');
    dom.btnImprove = $('#btn-improve');
    dom.shopPanel = $('#shop-panel');
    dom.shopScrim = $('#shop-scrim');
    dom.shopClose = $('#shop-close');
    dom.sceneWrap = $('#scene-3d-wrap');
    dom.fleetList = $('#fleet-list');
    dom.systemList = $('#systems-list');
    dom.rebirthStarsWallet = $('#rebirth-stars-wallet');
    dom.constellationStars = $('#constellation-stars');
    dom.cycleNumber = $('#cycle-number');
    dom.warpTitle = $('#warp-title');
    dom.warpStars = $('#warp-stars');
    dom.warpGems = $('#warp-gems');
    dom.warpPower = $('#warp-power');
    dom.warpProgressText = $('#warp-progress-text');
    dom.warpFill = $('#warp-fill');
    dom.btnRebirth = $('#btn-rebirth');
    dom.btnRebirthLabel = $('#btn-rebirth-label');
    dom.trackProgress = $('#track-progress');
    dom.missionProgress = $('#mission-progress');
    dom.constellationList = $('#constellation-list');
    dom.rewardTrack = $('#reward-track');
    dom.skinGrid = $('#skin-grid');
    dom.boostGrid = $('#boost-grid');
    dom.perkList = $('#perk-list');
    dom.freebieGrid = $('#freebie-grid');
    dom.missionList = $('#mission-list');
    dom.freebieDot = $('#freebie-dot');
    dom.dotBazaar = $('#dot-bazaar');
    dom.dotRebirth = $('#dot-rebirth');
    dom.dotPremium = $('#dot-premium');
    dom.premiumStatus = $('#premium-status-card');
    dom.premiumCompare = $('#premium-compare');
    dom.btnSubscribe = $('#btn-subscribe');
    dom.premiumBanner = $('#premium-banner');
    dom.premiumView = $('#view-premium');
    dom.planButtons = $$('.plan-switch button');
    dom.navButtons = $$('.nav-btn');
    dom.views = $$('.view');
    dom.modalRoot = $('#modal-root');
    dom.toastRoot = $('#toast-root');
    dom.btnSound = $('#btn-sound');
    dom.soundUse = $('#btn-sound use');
    dom.stage = $('#fleet-stage');
    dom.warpVisual = $('#warp-visual');
  }

  function setupPokiDom() {
    if (!IS_POKI) return;
    document.body.classList.add('poki-mode');
    if (dom.premiumView) dom.premiumView.remove();
    dom.premiumView = null;
    const premiumNav = $('.nav-btn[data-view="premium"]');
    if (premiumNav) premiumNav.remove();
    if (dom.btnPremiumHeader) dom.btnPremiumHeader.remove();
    if (dom.btnGetGems) dom.btnGetGems.remove();
    if (dom.premiumBanner) dom.premiumBanner.remove();
  }

  function setupReducedMotion() {
    const reduce = Boolean(state.settings.reducedMotion) ||
      (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    document.body.classList.toggle('reduced-motion', reduce);
    return reduce;
  }

  function buildFleetCards() {
    if (!dom.fleetList) return;
    dom.fleetList.innerHTML = '';
    SHIPS.forEach((ship, index) => {
      const article = document.createElement('article');
      article.className = 'upgrade-card';
      article.dataset.id = ship.id;
      article.style.setProperty('--accent', ship.color);
      article.innerHTML =
        '<div class="upgrade-icon">' + icon(ship.icon) + '</div>' +
        '<div class="upgrade-main">' +
          '<div class="upgrade-name-row"><span class="upgrade-name">' + escapeHtml(ship.name) + '</span><span class="upgrade-owned" data-owned>×0</span></div>' +
          '<div class="upgrade-desc" data-desc>+0/s por nave</div>' +
          '<div class="upgrade-meta"><span class="milestone-chip">' + icon('bolt') + '<span data-milestone>Hito ×2 · 25</span></span></div>' +
        '</div>' +
        '<button class="buy-btn" type="button" data-buy-kind="fleet" data-buy-id="' + ship.id + '">' +
          '<span class="price">' + icon('coin') + '<span data-cost>0</span></span>' +
          '<span class="amount" data-amount>×1</span>' +
        '</button>';
      dom.fleetList.appendChild(article);
      ui.fleetCards[ship.id] = {
        card: article,
        owned: $('[data-owned]', article),
        desc: $('[data-desc]', article),
        milestone: $('[data-milestone]', article),
        btn: $('.buy-btn', article),
        cost: $('[data-cost]', article),
        amount: $('[data-amount]', article),
        unlocked: index === 0
      };
    });
  }

  function buildSystemCards() {
    if (!dom.systemList) return;
    dom.systemList.innerHTML = '';
    SYSTEMS.forEach(system => {
      const article = document.createElement('article');
      article.className = 'upgrade-card';
      article.dataset.id = system.id;
      article.style.setProperty('--accent', system.color);
      article.innerHTML =
        '<div class="upgrade-icon">' + icon(system.icon) + '</div>' +
        '<div class="upgrade-main">' +
          '<div class="upgrade-name-row"><span class="upgrade-name">' + escapeHtml(system.name) + '</span><span class="upgrade-owned" data-owned>×0</span></div>' +
          '<div class="upgrade-desc">' + escapeHtml(system.desc) + '</div>' +
          '<div class="upgrade-meta"><span class="milestone-chip">' + icon('spark') + '<span data-level>Nivel 0 / ' + system.max + '</span></span></div>' +
        '</div>' +
        '<button class="buy-btn" type="button" data-buy-kind="system" data-buy-id="' + system.id + '">' +
          '<span class="price">' + icon('coin') + '<span data-cost>0</span></span>' +
          '<span class="amount" data-amount>×1</span>' +
        '</button>';
      dom.systemList.appendChild(article);
      ui.systemCards[system.id] = {
        card: article,
        owned: $('[data-owned]', article),
        level: $('[data-level]', article),
        btn: $('.buy-btn', article),
        cost: $('[data-cost]', article),
        amount: $('[data-amount]', article)
      };
    });
  }

  function buildConstellations() {
    if (!dom.constellationList) return;
    dom.constellationList.innerHTML = '';
    CONSTELLATIONS.forEach(star => {
      const row = document.createElement('div');
      row.className = 'constellation-item';
      row.dataset.id = star.id;
      row.style.setProperty('--accent', star.accent);
      row.innerHTML =
        '<div class="constellation-icon">' + icon(star.icon) + '</div>' +
        '<div class="constellation-copy">' +
          '<div class="constellation-name">' + escapeHtml(star.name) + ' <span class="constellation-level" data-level>Nv. 0</span></div>' +
          '<div class="constellation-desc">' + escapeHtml(star.desc) + '</div>' +
        '</div>' +
        '<button class="constellation-buy" type="button" data-buy-constellation="' + star.id + '">' + icon('star') + '<span data-cost>1</span></button>';
      dom.constellationList.appendChild(row);
      ui.constellationRows[star.id] = {
        row,
        level: $('[data-level]', row),
        btn: $('[data-cost]', row).parentElement,
        cost: $('[data-cost]', row)
      };
    });
  }

  function buildRewardTrack() {
    if (!dom.rewardTrack) return;
    dom.rewardTrack.innerHTML = '';
    ui.rewardNodes = {};
    const maxLevel = trackDisplayMax();
    for (let level = 1; level <= maxLevel; level++) {
      const node = trackNodeForLevel(level);
      if (!node) continue;
      const item = document.createElement('div');
      item.className = 'reward-node';
      item.dataset.level = node.level;
      item.style.setProperty('--accent', node.accent);
      item.innerHTML =
        '<div class="reward-level"><span>HITO ' + String(node.level).padStart(2, '0') + '</span><span class="reward-state">' + icon('check') + '</span></div>' +
        '<div class="reward-icon">' + icon(node.icon) + '</div>' +
        '<div class="reward-title">' + escapeHtml(node.title) + '</div>' +
        '<div class="reward-desc">' + escapeHtml(node.desc) + '</div>' +
        '<span class="reward-glow"></span>';
      dom.rewardTrack.appendChild(item);
      ui.rewardNodes[node.level] = item;
    }
  }

  const SKIN_GLOW = {
    nova: 'rgba(109, 139, 255, .22)',
    aurora: 'rgba(61, 236, 183, .22)',
    bubble: 'rgba(255, 110, 205, .2)',
    nebula: 'rgba(177, 101, 255, .23)',
    eclipse: 'rgba(255, 202, 100, .2)',
    sovereign: 'rgba(255, 211, 104, .25)',
    phoenix: 'rgba(255, 114, 49, .23)',
    void: 'rgba(110, 94, 255, .24)',
    comet: 'rgba(83, 219, 246, .22)',
    prism: 'rgba(104, 235, 255, .23)',
    dragon: 'rgba(94, 255, 120, .2)',
    solar: 'rgba(255, 207, 70, .25)',
    hologram: 'rgba(91, 255, 235, .24)'
  };

  function buildSkinCards() {
    if (!dom.skinGrid) return;
    dom.skinGrid.innerHTML = '';
    Object.keys(SKINS).forEach(id => {
      const skin = SKINS[id];
      if (IS_POKI && (skin.source === 'premium' || skin.source === 'paid')) return;
      const rarityColor = RARITY_COLORS[skin.rarity] || '#a8b6d8';
      const article = document.createElement('article');
      article.className = 'skin-card';
      article.dataset.id = id;
      article.style.setProperty('--rarity-color', rarityColor);
      article.style.setProperty('--preview-glow', SKIN_GLOW[id] || 'rgba(110, 140, 255, .2)');
      article.innerHTML =
        '<div class="skin-preview-wrap">' +
          '<span class="skin-rarity">' + escapeHtml(skin.rarity) + '</span>' +
          '<span class="skin-equipped-tag is-hidden">' + icon('check') + 'EQUIPADA</span>' +
          '<div class="skin-preview" data-skin="' + id + '">' + shipSvg() + '</div>' +
        '</div>' +
        '<div class="skin-body">' +
          '<div class="skin-name-row"><span class="skin-name">' + escapeHtml(skin.name) + '</span><span class="skin-code">' + escapeHtml(skin.code) + '</span></div>' +
          '<p class="skin-desc">' + escapeHtml(skin.desc) + '</p>' +
          '<button class="skin-action" type="button" data-skin-action="' + id + '"></button>' +
        '</div>';
      dom.skinGrid.appendChild(article);
      ui.skinCards[id] = {
        card: article,
        tag: $('.skin-equipped-tag', article),
        action: $('.skin-action', article)
      };
    });
  }

  function buildBoostCards() {
    if (!dom.boostGrid) return;
    dom.boostGrid.innerHTML = '';
    BOOSTS.forEach(boost => {
      const card = document.createElement('article');
      card.className = 'boost-card';
      card.dataset.id = boost.id;
      card.style.setProperty('--accent', boost.accent);
      card.innerHTML =
        '<div class="boost-icon">' + icon(boost.icon) + '</div>' +
        '<div class="boost-main">' +
          '<div class="boost-name">' + escapeHtml(boost.name) + '</div>' +
          '<p class="boost-desc">' + escapeHtml(boost.desc) + '</p>' +
          '<div class="boost-meta"><span class="boost-tag">' + icon('clock') + boost.label + '</span><span class="boost-tag boost-timer is-hidden" data-timer></span></div>' +
        '</div>' +
        '<div class="boost-buy">' +
          '<button class="price-btn" type="button" data-buy-boost="' + boost.id + '">' + icon('gem') + '<span>' + boost.price + '</span></button>' +
          '<small data-label>Gemas</small>' +
        '</div>';
      dom.boostGrid.appendChild(card);
      ui.boostCards[boost.id] = {
        card,
        timer: $('[data-timer]', card),
        button: $('[data-buy-boost]', card),
        buttonText: $('span', $('[data-buy-boost]', card)),
        label: $('[data-label]', card)
      };
    });
  }

  function buildPerks() {
    if (!dom.perkList) return;
    dom.perkList.innerHTML = '';
    PERKS.forEach(perk => {
      const row = document.createElement('div');
      row.className = 'perk-item';
      row.dataset.id = perk.id;
      row.style.setProperty('--accent', perk.accent);
      row.innerHTML =
        '<div class="perk-icon">' + icon(perk.icon) + '</div>' +
        '<div class="perk-main"><div class="perk-name">' + escapeHtml(perk.name) + '</div><div class="perk-desc">' + escapeHtml(perk.desc) + '</div></div>' +
        '<span class="perk-level" data-level>0/' + perk.max + '</span>' +
        '<button class="perk-buy" type="button" data-buy-perk="' + perk.id + '">' + icon('gem') + '<span data-price>—</span></button>';
      dom.perkList.appendChild(row);
      ui.perkRows[perk.id] = {
        row,
        level: $('[data-level]', row),
        button: $('[data-buy-perk]', row),
        price: $('[data-price]', row)
      };
    });
  }

  function buildFreebies() {
    if (!dom.freebieGrid) return;
    dom.freebieGrid.innerHTML = '';
    const daily = document.createElement('article');
    daily.className = 'freebie-card';
    daily.style.setProperty('--accent', '#68efbb');
    daily.innerHTML =
      '<span class="freebie-free-tag">GRATIS</span>' +
      '<div class="freebie-visual">' + icon('gift') + '</div>' +
      '<div class="freebie-main"><h3>Cofre diario</h3>' +
        '<p>Un regalo de la tripulación cada 24 horas. Incluye gemas y un impulso de producción.</p>' +
        '<button class="freebie-action" type="button" data-claim-daily>' + icon('gift') + '<span>Abrir cofre</span></button>' +
        '<span class="freebie-timer is-hidden" data-daily-timer>' + icon('clock') + '<span></span></span>' +
      '</div>';
    dom.freebieGrid.appendChild(daily);
    ui.dailyTimer = $('[data-daily-timer]', daily);
    ui.dailyButton = $('[data-claim-daily]', daily);

    const welcome = document.createElement('article');
    welcome.className = 'freebie-card';
    welcome.style.setProperty('--accent', '#8da3ff');
    welcome.innerHTML =
      '<span class="freebie-free-tag">GRATIS</span>' +
      '<div class="freebie-visual">' + icon('rocket') + '</div>' +
      '<div class="freebie-main"><h3>Sobre de bienvenida</h3>' +
        '<p>Empieza con ventaja: gemas y un breve multiplicador para tu primera flota.</p>' +
        '<button class="freebie-action" type="button" data-claim-welcome>' + icon('gift') + '<span>Reclamar sobre</span></button>' +
      '</div>';
    dom.freebieGrid.appendChild(welcome);
    ui.welcomeButton = $('[data-claim-welcome]', welcome);

    if (IS_POKI) {
      const ad = document.createElement('article');
      ad.className = 'freebie-card';
      ad.style.setProperty('--accent', '#7fa9ff');
      ad.innerHTML =
        '<div class="freebie-visual">' + icon('video') + '</div>' +
        '<div class="freebie-main"><h3>Cofre de video</h3>' +
          '<p>Mira un video opcional y recibe 25 gemas para el bazar. El cofre diario sigue siendo gratis.</p>' +
          '<button class="freebie-action ad" type="button" data-rewarded-chest>' + icon('video') + '<span>Ver video · +25 gemas</span></button>' +
        '</div>';
      dom.freebieGrid.appendChild(ad);
      ui.adButton = $('[data-rewarded-chest]', ad);
    } else {
      const premium = document.createElement('article');
      premium.className = 'freebie-card premium-freebie is-hidden';
      premium.style.setProperty('--accent', '#ffd16a');
      premium.innerHTML =
        '<span class="freebie-free-tag" style="color:var(--gold)">PREMIUM</span>' +
        '<div class="freebie-visual">' + icon('crown') + '</div>' +
        '<div class="freebie-main"><h3>Regalo semanal Premium</h3>' +
          '<p>75 gemas para ti por formar parte de la flota soberana. Disponible cada siete días.</p>' +
          '<button class="freebie-action" type="button" data-claim-premium-gift>' + icon('gem') + '<span>Reclamar 75 gemas</span></button>' +
          '<span class="freebie-timer is-hidden" data-weekly-timer>' + icon('clock') + '<span></span></span>' +
        '</div>';
      dom.freebieGrid.appendChild(premium);
      ui.premiumCard = premium;
      ui.premiumGiftBtn = $('[data-claim-premium-gift]', premium);
      ui.weeklyTimer = $('[data-weekly-timer]', premium);
    }
  }

  function buildMissions() {
    if (!dom.missionList) return;
    dom.missionList.innerHTML = '';
    MISSIONS.forEach(mission => {
      const item = document.createElement('div');
      item.className = 'mission-item';
      item.dataset.id = mission.id;
      item.style.setProperty('--accent', mission.accent);
      item.innerHTML =
        '<div class="mission-icon">' + icon(mission.icon) + '</div>' +
        '<div class="mission-main"><div class="mission-name">' + escapeHtml(mission.name) + '</div>' +
          '<div class="mission-desc">' + escapeHtml(mission.desc) + '</div>' +
          '<div class="mission-progress-bar"><i data-bar></i></div>' +
        '</div>' +
        '<button class="mission-claim" type="button" data-mission-claim="' + mission.id + '">' + icon('gem') + '<span data-reward>+' + mission.reward + '</span></button>';
      dom.missionList.appendChild(item);
      ui.missionNodes[mission.id] = {
        item,
        bar: $('[data-bar]', item),
        button: $('[data-mission-claim]', item),
        reward: $('[data-reward]', item)
      };
    });
  }

  function buildPremiumCompare() {
    if (!dom.premiumCompare) return;
    let html = '<h3>La diferencia de la corona</h3><div class="compare-grid">';
    html += '<div class="compare-cell head">VENTAJA</div><div class="compare-cell head">ESTÁNDAR</div><div class="compare-cell head premium-col">PREMIUM</div>';
    COMPARE.forEach(row => {
      html += '<div class="compare-cell">' + escapeHtml(row[0]) + '</div>';
      html += '<div class="compare-cell">' + escapeHtml(row[1]) + '</div>';
      html += '<div class="compare-cell premium-col">' + icon('check') + escapeHtml(row[2]) + '</div>';
    });
    html += '</div>';
    dom.premiumCompare.innerHTML = html;
  }

  /* ---------------------------------------------------------
     6. Actualización de interfaz
     --------------------------------------------------------- */
  function setText(node, value) {
    if (!node) return;
    const next = String(value);
    if (node.textContent !== next) node.textContent = next;
  }

  function setHTML(node, value) {
    if (!node) return;
    if (node.innerHTML !== value) node.innerHTML = value;
  }

  function setButton(node, enabled) {
    if (!node) return;
    node.disabled = !enabled;
    node.setAttribute('aria-disabled', enabled ? 'false' : 'true');
  }

  function canRebirth() {
    return state.runCredits >= rebirthRequirement();
  }

  function updateBoostStrip() {
    const parts = [];
    if (premiumIsActive()) parts.push('<span class="boost-pill premium">' + icon('crown') + 'PREMIUM ' + fmtMult(2 * 1.5) + '</span>');
    BOOSTS.forEach(boost => {
      const remaining = boostRemaining(boost.id);
      if (remaining > 0) {
        const cls = boost.id === 'double' ? 'gold' : boost.id === 'click' ? 'pink' : '';
        parts.push('<span class="boost-pill ' + cls + '">' + icon(boost.icon) + (boost.id === 'double' ? '×2' : boost.id === 'speed' ? '+50%' : '×3') + ' · ' + fmtTime(remaining / 1000) + '</span>');
      }
    });
    const auto = autoClickLevel();
    if (auto > 0) parts.push('<span class="boost-pill">' + icon('atom') + auto + '/s auto</span>');
    const signature = parts.join('|');
    if (signature !== lastBoostStripSignature) {
      dom.boostStrip.innerHTML = parts.join('');
      lastBoostStripSignature = signature;
    }
  }

  function updateFleetLegend() {
    const active = SHIPS.filter(ship => generatorCount(ship.id) > 0);
    const signature = active.map(ship => ship.id + ':' + generatorCount(ship.id)).join('|');
    if (!dom.fleetLegend || signature === lastLegendSignature) return;
    lastLegendSignature = signature;
    if (!active.length) {
      dom.fleetLegend.innerHTML = '<span class="legend-item">FLOTA EN ESPERA</span>';
      return;
    }
    dom.fleetLegend.innerHTML = active.slice(0, 4).map(ship =>
      '<span class="legend-item"><i class="legend-dot" style="--legend:' + ship.color + '"></i>' + escapeHtml(ship.name) + ' ×' + fmtInt(generatorCount(ship.id)) + '</span>'
    ).join('');
  }

  function updateFleetCards() {
    SHIPS.forEach((ship, index) => {
      const ref = ui.fleetCards[ship.id];
      if (!ref) return;
      const previous = index > 0 ? SHIPS[index - 1] : null;
      const unlocked = !previous || generatorCount(previous.id) > 0;
      const purchase = getItemPurchase('fleet', ship);
      const count = generatorCount(ship.id);
      const cost = purchase.amount > 0 ? purchase.cost : bulkCost(ship.baseCost, ship.growth, count, 1);
      const affordable = unlocked && purchase.amount > 0 && state.credits >= purchase.cost;
      ref.card.classList.toggle('is-locked', !unlocked);
      ref.card.classList.toggle('is-poor', unlocked && !affordable);
      ref.owned.textContent = '×' + fmtInt(count);
      if (!unlocked) {
        ref.desc.textContent = 'Desbloquea con ' + previous.name;
        ref.milestone.textContent = 'BLOQUEADA';
      } else {
        ref.desc.textContent = '+' + fmt(ship.baseRate) + '/s por nave · ' + (count ? fmt(generatorBaseRate(ship)) + '/s base' : 'sin asignar');
        const next = (Math.floor(count / 25) + 1) * 25;
        ref.milestone.textContent = '×2 al llegar a ' + fmtInt(next);
      }
      setText(ref.cost, unlocked ? fmt(cost) : '—');
      const amountText = !unlocked ? 'BLOQ.' : buyMode === 'max' ? (purchase.amount > 0 ? '×' + fmtInt(purchase.amount) : 'MÁX') : '×' + Math.min(10, purchase.amount || Number(buyMode));
      setText(ref.amount, amountText);
      ref.btn.classList.toggle('can-buy', affordable);
      ref.btn.classList.toggle('is-poor', unlocked && !affordable);
      ref.btn.classList.toggle('is-locked', !unlocked);
      ref.btn.setAttribute('aria-label', 'Comprar ' + ship.name + (purchase.amount > 0 ? ' por ' + fmt(purchase.cost) : ''));
    });
  }

  function updateSystemCards() {
    SYSTEMS.forEach(system => {
      const ref = ui.systemCards[system.id];
      if (!ref) return;
      const level = Number(state.systems[system.id]) || 0;
      const purchase = getItemPurchase('system', system);
      const maxed = level >= system.max;
      const cost = maxed ? 0 : (purchase.amount > 0 ? purchase.cost : bulkCost(system.baseCost, system.growth, level, 1));
      const affordable = !maxed && purchase.amount > 0 && state.credits >= purchase.cost;
      ref.card.classList.toggle('is-poor', !maxed && !affordable);
      ref.owned.textContent = '×' + fmtInt(level);
      ref.level.textContent = 'Nivel ' + level + ' / ' + system.max;
      setText(ref.cost, maxed ? 'MÁX' : fmt(cost));
      setText(ref.amount, maxed ? 'Completo' : buyMode === 'max' ? (purchase.amount > 0 ? '×' + fmtInt(purchase.amount) : 'MÁX') : '×' + Math.min(Number(buyMode), system.max - level));
      ref.btn.classList.toggle('is-max', maxed);
      ref.btn.classList.toggle('can-buy', affordable);
      ref.btn.classList.toggle('is-poor', !maxed && !affordable);
      setButton(ref.btn, !maxed);
    });
  }

  function updateRebirthUI() {
    const requirement = rebirthRequirement();
    const pct = clamp(state.runCredits / requirement * 100, 0, 100);
    const ready = state.runCredits >= requirement;
    const stars = starsForRebirth();
    const previewStars = starsForRebirth(Math.max(state.runCredits, requirement));
    const gems = gemsForRebirth(state.rebirths + 1);
    const nextMultiplier = 1 + (state.rebirths + 1) * 0.3;
    setText(dom.rebirthProgressText, fmt(state.runCredits) + ' / ' + fmt(requirement));
    setText(dom.warpProgressText, fmt(state.runCredits) + ' / ' + fmt(requirement));
    if (dom.rebirthFill) dom.rebirthFill.style.width = pct + '%';
    if (dom.warpFill) dom.warpFill.style.width = pct + '%';
    if (dom.rebirthProgress) dom.rebirthProgress.setAttribute('aria-valuenow', String(Math.round(pct)));
    setText(dom.rebirthPeek, ready ? '¡Listo! +' + previewStars + ' estrellas al renacer' : '+' + previewStars + ' estrellas al renacer');
    setText(dom.rebirthCtaReward, ready ? '★ ' + stars : 'VER RUTA');
    dom.btnRebirthCta.classList.toggle('is-ready', ready);
    setText(dom.cycleNumber, String(state.rebirths).padStart(2, '0'));
    setText(dom.warpTitle, ready ? 'El hipermotor está listo' : 'Reúne ' + fmt(requirement) + ' créditos');
    setText(dom.warpStars, '+' + previewStars);
    setText(dom.warpGems, '+' + gems);
    setText(dom.warpPower, '×' + nextMultiplier.toFixed(2).replace('.', ','));
    setText(dom.rebirthStarsWallet, fmtInt(state.stars));
    setText(dom.constellationStars, fmtInt(state.stars));
    if (dom.btnRebirth) {
      setButton(dom.btnRebirth, ready);
      setText(dom.btnRebirthLabel, ready ? 'Iniciar renacimiento · +' + stars + ' ★' : 'Faltan ' + fmt(Math.max(0, requirement - state.runCredits)) + ' créditos');
    }
    CONSTELLATIONS.forEach(star => {
      const ref = ui.constellationRows[star.id];
      if (!ref) return;
      const level = constellationValue(star.id);
      const maxed = level >= star.max;
      const cost = constellationCost(star);
      setText(ref.level, 'Nv. ' + level);
      setText(ref.cost, maxed ? 'MÁX' : String(cost));
      ref.row.classList.toggle('is-poor', !maxed && state.stars < cost);
      ref.btn.classList.toggle('is-max', maxed);
      setButton(ref.btn, !maxed);
      ref.btn.title = maxed ? 'Constelación al máximo' : 'Mejorar por ' + cost + ' estrellas';
    });
    const desiredNodes = trackDisplayMax();
    if (Object.keys(ui.rewardNodes).length < desiredNodes) buildRewardTrack();
    const claimed = state.claimedMilestones.length;
    setText(dom.trackProgress, claimed <= 10 ? claimed + '/10' : '10/10 +' + (claimed - 10));
    Object.keys(ui.rewardNodes).forEach(key => {
      const level = Number(key);
      const el = ui.rewardNodes[level];
      if (!el) return;
      const isClaimed = state.claimedMilestones.includes(level);
      const isNext = !isClaimed && level === state.rebirths + 1;
      el.classList.toggle('is-claimed', isClaimed);
      el.classList.toggle('is-next', isNext);
      el.classList.toggle('is-locked', !isClaimed && !isNext);
      const stateEl = el.querySelector('.reward-state');
      if (stateEl) stateEl.innerHTML = isClaimed ? icon('check') : isNext ? icon('chevron') : icon('lock');
    });
    const objective = dom.objectiveLine;
    if (objective) {
      if (fleetTotal() === 0) objective.textContent = 'Compra tu primera nave en el astillero →';
      else if (ready) objective.textContent = '¡Puedes renacer y ganar ' + stars + ' estrellas!';
      else if (hasDailyReady()) objective.textContent = 'Tu cofre diario está listo en el Bazar.';
      else if (hasClaimableMission()) objective.textContent = 'Tienes misiones completadas por reclamar.';
      else objective.textContent = 'Aumenta tu flota para alcanzar ' + fmt(requirement) + ' créditos.';
    }
  }

  function updateSkinsUI() {
    Object.keys(SKINS).forEach(id => {
      const skin = SKINS[id];
      const ref = ui.skinCards[id];
      if (!ref) return;
      const owned = isSkinOwned(id);
      const equipped = state.equippedSkin === id;
      const eligible = isSkinEligible(id);
      ref.card.classList.toggle('is-equipped', equipped);
      ref.card.classList.toggle('is-locked', !owned);
      ref.tag.classList.toggle('is-hidden', !equipped);
      ref.action.className = 'skin-action';
      ref.action.disabled = false;
      if (equipped) {
        ref.action.classList.add('equipped');
        ref.action.innerHTML = icon('check') + '<span>Equipada</span>';
        ref.action.disabled = true;
        return;
      }
      if (owned) {
        ref.action.innerHTML = icon('rocket') + '<span>Equipar</span>';
        return;
      }
      if (skin.source === 'free') {
        ref.action.classList.add('buy');
        ref.action.innerHTML = icon('gift') + '<span>Reclamar gratis</span>';
      } else if (skin.source === 'paid') {
        ref.action.classList.add('buy');
        ref.action.innerHTML = icon('gem') + '<span>' + fmtInt(skin.price) + ' gemas</span>';
      } else if (skin.source === 'premium') {
        ref.action.classList.add('premium');
        ref.action.innerHTML = icon('crown') + '<span>Ver Premium</span>';
      } else if (skin.source === 'rebirth') {
        if (!eligible) {
          ref.action.classList.add('locked');
          ref.action.innerHTML = icon('lock') + '<span>Renacer ' + skin.level + '</span>';
        } else {
          ref.action.classList.add('buy');
          ref.action.innerHTML = icon('gift') + '<span>Reclamar recompensa</span>';
        }
      }
    });
  }

  function updateBoostCards() {
    BOOSTS.forEach(boost => {
      const ref = ui.boostCards[boost.id];
      if (!ref) return;
      const remaining = boostRemaining(boost.id);
      ref.timer.classList.toggle('is-hidden', remaining <= 0);
      if (remaining > 0) setText(ref.timer, fmtTime(remaining / 1000));
      setText(ref.buttonText, String(boost.price));
      setText(ref.label, remaining > 0 ? 'Extender duración' : 'Gemas');
      ref.button.setAttribute('aria-label', boost.name + ' por ' + boost.price + ' gemas');
    });
    PERKS.forEach(perk => {
      const ref = ui.perkRows[perk.id];
      if (!ref) return;
      const level = Number(state.perks[perk.id]) || 0;
      const maxed = level >= perk.max;
      setText(ref.level, level + '/' + perk.max);
      if (maxed) {
        setText(ref.price, 'MÁX');
        ref.button.classList.add('is-max');
        setButton(ref.button, false);
      } else {
        setText(ref.price, String(perk.prices[level]));
        ref.button.classList.remove('is-max');
        setButton(ref.button, true);
      }
    });
  }

  function updateFreebies() {
    const now = nowMs();
    const dailyRemaining = Math.max(0, (Number(state.dailyChestAt) || 0) - now);
    if (ui.dailyButton) {
      const ready = dailyRemaining <= 0;
      setButton(ui.dailyButton, ready);
      const label = ui.dailyButton.querySelector('span:last-child');
      setText(label, ready ? 'Abrir cofre' : 'Vuelve pronto');
      if (ui.dailyTimer) {
        ui.dailyTimer.classList.toggle('is-hidden', ready);
        const t = ui.dailyTimer.querySelector('span');
        if (t) setText(t, fmtTime(dailyRemaining / 1000));
      }
    }
    if (ui.welcomeButton) {
      const card = ui.welcomeButton.closest('.freebie-card');
      if (state.welcomeClaimed) {
        card.classList.add('is-hidden');
      } else {
        card.classList.remove('is-hidden');
        setButton(ui.welcomeButton, true);
      }
    }
    if (ui.premiumCard) {
      const active = premiumIsActive();
      ui.premiumCard.classList.toggle('is-hidden', !active);
      if (active) {
        const remaining = Math.max(0, (Number(state.premium.nextGift) || 0) - now);
        const ready = remaining <= 0;
        setButton(ui.premiumGiftBtn, ready);
        if (ui.weeklyTimer) {
          ui.weeklyTimer.classList.toggle('is-hidden', ready);
          const t = ui.weeklyTimer.querySelector('span');
          if (t) setText(t, fmtTime(remaining / 1000));
        }
        const label = ui.premiumGiftBtn && ui.premiumGiftBtn.querySelector('span');
        setText(label, ready ? 'Reclamar 75 gemas' : 'Regalo preparándose');
      }
    }
    if (ui.adButton) {
      setButton(ui.adButton, !adBusy);
      const label = ui.adButton.querySelector('span');
      setText(label, adBusy ? 'Reproduciendo…' : 'Ver video · +25 gemas');
    }
    let completed = 0;
    MISSIONS.forEach(mission => {
      const ref = ui.missionNodes[mission.id];
      if (!ref) return;
      const value = Math.min(missionValue(mission), mission.target);
      const done = missionComplete(mission);
      const claimed = state.claimedMissions.includes(mission.id);
      if (done) completed++;
      const pct = clamp(value / mission.target * 100, 0, 100);
      ref.bar.style.width = pct + '%';
      ref.item.classList.toggle('is-claimed', claimed);
      ref.item.classList.toggle('is-claimable', done && !claimed);
      setButton(ref.button, done && !claimed);
      if (claimed) setText(ref.reward, 'LISTO');
      else if (done) setText(ref.reward, 'RECLAMAR');
      else setText(ref.reward, '+' + mission.reward);
    });
    setText(dom.missionProgress, completed + '/' + MISSIONS.length);
    const dotOn = hasBazaarBadge();
    dom.freebieDot.classList.toggle('is-on', hasDailyReady() || hasClaimableMission() || hasClaimableFreeSkin() || !state.welcomeClaimed || premiumGiftReady());
    dom.dotBazaar.classList.toggle('is-on', dotOn);
    dom.dotRebirth.classList.toggle('is-on', canRebirth());
    if (dom.dotPremium) dom.dotPremium.classList.toggle('is-on', premiumGiftReady());
  }

  function updatePremiumUI(force = false) {
    if (IS_POKI || !dom.premiumView) return;
    const active = premiumIsActive();
    document.body.classList.toggle('premium-active', active);
    dom.planButtons.forEach(button => {
      button.classList.toggle('is-active', button.dataset.plan === selectedPlan);
    });
    if (dom.btnSubscribe) {
      dom.btnSubscribe.innerHTML = icon(active ? 'settings' : 'crown') + '<span>' + (active ? 'Gestionar suscripción' : 'Activar Premium') + '</span>';
    }
    const plan = PLANS[state.premium.plan] || PLANS[selectedPlan];
    if (dom.premiumStatus) {
      const signature = [active, state.premium.plan, state.premium.autoRenew, state.premium.expiresAt, premiumGiftReady()].join('|');
      if (dom.premiumStatus.dataset.signature !== signature || force) {
        dom.premiumStatus.dataset.signature = signature;
        if (active) {
          dom.premiumStatus.innerHTML =
            '<div class="status-crown">' + icon('crown') + '</div>' +
            '<span class="status-active-label">PASE ACTIVO</span>' +
            '<h3>' + escapeHtml(plan.name) + '</h3>' +
            '<p>Tu imperio opera con todos los protocolos premium.</p>' +
            '<div class="status-details">' +
              '<div class="status-row"><span>Activo hasta</span><b>' + fmtDate(state.premium.expiresAt) + '</b></div>' +
              '<div class="status-row"><span>Renovación</span><b>' + (state.premium.autoRenew ? 'Automática · demo' : 'Manual') + '</b></div>' +
              '<div class="status-row"><span>Regalo semanal</span><b>' + (premiumGiftReady() ? 'Disponible' : 'En espera') + '</b></div>' +
            '</div>' +
            '<div class="status-actions">' +
              '<button type="button" data-manage-premium="gift">' + (premiumGiftReady() ? 'Reclamar 75 gemas' : 'Regalo semanal en espera') + '</button>' +
              '<button class="ghost" type="button" data-manage-premium="manage">Gestionar suscripción</button>' +
            '</div>';
        } else {
          dom.premiumStatus.innerHTML =
            '<div class="status-crown">' + icon('crown') + '</div>' +
            '<h3>El trono te espera</h3>' +
            '<p>Activa el pase para que cada crédito cuente el doble y tu flota vuele más lejos.</p>' +
            '<div class="status-details">' +
            '<div class="status-row"><span>Moneda</span><b>USD · demo</b></div>' +
          '</div>' +
            '<div class="status-actions"><button type="button" data-manage-premium="plans">Ver planes</button></div>';
        }
      }
    }
    if (dom.premiumCompare) buildPremiumCompare();
  }

  function sync3D() {
    if (!state || !window.Orbita3D) return;
    try {
      window.Orbita3D.setState({
        fleet: fleetTotal(),
        rebirths: state.rebirths,
        skin: state.equippedSkin,
        rate: getTotalRate(),
        clickPower: getClickPower(),
        premium: premiumIsActive(),
        double: isBoostActive('double'),
        speed: isBoostActive('speed'),
        click: isBoostActive('click')
      });
    } catch (error) {
      // La escena 3D nunca debe frenar la economía del juego.
    }
  }

  function updateAllUI(force = false) {
    if (!state) return;
    setText(dom.credits, fmt(state.credits));
    setText(dom.stars, fmtInt(state.stars));
    setText(dom.gems, fmtInt(state.gems));
    setText(dom.bazaarGems, fmtInt(state.gems));
    setText(dom.statRate, fmt(getTotalRate()));
    setText(dom.statClick, fmt(getClickPower()));
    setText(dom.statMult, fmtMult(getGlobalMultiplier()));
    setText(dom.fleetCount, fmtInt(fleetTotal()) + ' naves');
    const skin = SKINS[state.equippedSkin] || SKINS.nova;
    if (dom.heroShip) dom.heroShip.dataset.skin = state.equippedSkin;
    setText(dom.shipName, skin.name.toUpperCase());
    updateBoostStrip();
    updateFleetLegend();
    updateFleetCards();
    updateSystemCards();
    updateRebirthUI();
    updateSkinsUI();
    updateBoostCards();
    updateFreebies();
    if (activeView === 'premium' || force) updatePremiumUI(force);
    dom.btnSound.setAttribute('aria-label', state.settings.sound ? 'Silenciar sonido' : 'Activar sonido');
    const soundUse = dom.btnSound.querySelector('use');
    if (soundUse) soundUse.setAttribute('href', state.settings.sound ? '#i-sound' : '#i-mute');
    sync3D();
  }

  /* ---------------------------------------------------------
     7. Acciones del jugador
     --------------------------------------------------------- */
  const Sound = {
    ctx: null,
    lastClick: 0,
    ensure() {
      if (this.ctx) return this.ctx;
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      try { this.ctx = new Ctx(); } catch (e) { this.ctx = null; }
      return this.ctx;
    },
    tone(freq, duration, type, volume, delay) {
      if (!state.settings.sound || adBusy || document.hidden) return;
      const ctx = this.ensure();
      if (!ctx) return;
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      const start = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(volume || .025, start + .012);
      gain.gain.exponentialRampToValueAtTime(.0001, start + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + duration + .02);
    },
    click(critical) {
      const now = performance.now();
      if (now - this.lastClick < 45) return;
      this.lastClick = now;
      this.tone(critical ? 920 : 630 + Math.random() * 70, .055, 'sine', critical ? .035 : .018);
      if (critical) this.tone(1260, .1, 'triangle', .022, .03);
    },
    purchase() { this.tone(440, .08, 'triangle', .018); this.tone(660, .12, 'sine', .017, .06); },
    error() { this.tone(180, .12, 'sine', .018); },
    reward() { this.tone(523, .1, 'sine', .025); this.tone(659, .12, 'sine', .022, .08); this.tone(784, .18, 'sine', .02, .17); },
    rebirth() { this.tone(196, .5, 'sine', .025); this.tone(392, .45, 'triangle', .015, .06); this.tone(523, .5, 'sine', .02, .15); this.tone(784, .7, 'sine', .014, .28); },
    premium() { this.tone(523, .18, 'triangle', .022); this.tone(659, .18, 'triangle', .02, .11); this.tone(784, .18, 'triangle', .02, .22); this.tone(1046, .3, 'sine', .018, .34); }
  };

  function unlockAudio() {
    const ctx = Sound.ensure();
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function toast(message, type = '', iconName = 'check', duration = 3200) {
    if (!dom.toastRoot) return;
    const el = document.createElement('div');
    el.className = 'toast' + (type ? ' ' + type : '');
    el.innerHTML = icon(iconName) + '<span></span>';
    el.querySelector('span').textContent = message;
    dom.toastRoot.appendChild(el);
    while (dom.toastRoot.children.length > 3) dom.toastRoot.firstElementChild.remove();
    window.setTimeout(() => {
      el.classList.add('is-out');
      window.setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function burstConfetti(count = 26) {
    if (state.settings.reducedMotion) return;
    const colors = ['#ffd36a', '#6fe7f3', '#a78bfa', '#ff8bc4', '#68f0b0'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.style.left = (35 + Math.random() * 30) + 'vw';
      piece.style.top = (25 + Math.random() * 18) + 'vh';
      piece.style.background = colors[i % colors.length];
      piece.style.setProperty('--dx', (Math.random() * 220 - 110) + 'px');
      piece.style.setProperty('--rot', (Math.random() * 720 - 360) + 'deg');
      piece.style.animationDelay = (Math.random() * .25) + 's';
      document.body.appendChild(piece);
      window.setTimeout(() => piece.remove(), 2200);
    }
  }

  function spawnFloating(amount, x, y, crit = false) {
    if (!dom.clickLayer) return;
    const layerRect = dom.clickLayer.getBoundingClientRect();
    const el = document.createElement('span');
    el.className = 'floating-credit' + (crit ? ' crit' : '');
    el.style.left = clamp(x - layerRect.left, 20, layerRect.width - 20) + 'px';
    el.style.top = clamp(y - layerRect.top, 30, layerRect.height - 20) + 'px';
    el.innerHTML = '+' + fmt(amount) + (crit ? '<small>CRÍTICO ×10</small>' : '');
    dom.clickLayer.appendChild(el);
    window.setTimeout(() => el.remove(), 1050);

    if (!state.settings.reducedMotion) {
      const colors = crit ? ['#8ffcff', '#ffd36a', '#ffffff'] : ['#ffd36a', '#fff0b0', '#7fe9ff'];
      for (let i = 0; i < 5; i++) {
        const spark = document.createElement('i');
        spark.className = 'click-spark';
        spark.style.left = el.style.left;
        spark.style.top = el.style.top;
        spark.style.setProperty('--spark', colors[i % colors.length]);
        spark.style.setProperty('--dx', (Math.random() * 90 - 45) + 'px');
        spark.style.setProperty('--dy', (Math.random() * -60 - 20) + 'px');
        dom.clickLayer.appendChild(spark);
        window.setTimeout(() => spark.remove(), 700);
      }
    }
    if (typeof spawnFleetBurst === 'function') {
      const rect = dom.stage.getBoundingClientRect();
      spawnFleetBurst(x - rect.left, y - rect.top, crit);
    }
  }

  function onHeroClick(event) {
    if (adBusy) return;
    unlockAudio();
    let clientX = event.clientX;
    let clientY = event.clientY;
    if (!clientX || !clientY) {
      const rect = dom.heroShip.getBoundingClientRect();
      clientX = rect.left + rect.width / 2;
      clientY = rect.top + rect.height * .4;
    }
    const crit = Math.random() < clickCritChance();
    const gain = getClickPower() * (crit ? 10 : 1);
    addCredits(gain);
    state.stats.clicks += 1;
    spawnFloating(gain, clientX, clientY, crit);
    Sound.click(crit);
    if (window.Orbita3D && typeof window.Orbita3D.pulse === 'function') {
      try { window.Orbita3D.pulse(crit); } catch (error) { /* escena opcional */ }
    }
    dom.heroShip.classList.remove('is-pulse');
    void dom.heroShip.offsetWidth;
    dom.heroShip.classList.add('is-pulse');
    requestSave();
    updateAllUI();
  }

  function toastInsufficient(kind, item) {
    if (kind === 'fleet') {
      const ship = byId(SHIPS, item);
      const count = generatorCount(item);
      const needed = bulkCost(ship.baseCost, ship.growth, count, 1) - state.credits;
      toast('Faltan ' + fmt(Math.max(0, needed)) + ' créditos para esta nave.', 'warn', 'lock');
    } else if (kind === 'system') {
      const system = byId(SYSTEMS, item);
      const level = Number(state.systems[item]) || 0;
      const needed = bulkCost(system.baseCost, system.growth, level, 1) - state.credits;
      toast('Faltan ' + fmt(Math.max(0, needed)) + ' créditos para esta mejora.', 'warn', 'lock');
    } else if (kind === 'stars') {
      toast('Necesitas más estrellas. Renace para conseguirlas.', 'warn', 'star');
    } else {
      toast('Necesitas más gemas. Completa misiones o abre cofres.', 'warn', 'gem');
    }
    Sound.error();
  }

  function buyFleet(id) {
    const ship = byId(SHIPS, id);
    if (!ship) return;
    const index = SHIPS.indexOf(ship);
    if (index > 0 && generatorCount(SHIPS[index - 1].id) === 0) {
      toast('Compra al menos un ' + SHIPS[index - 1].name + ' para desbloquear esta nave.', 'warn', 'lock');
      Sound.error();
      return;
    }
    const purchase = getItemPurchase('fleet', ship);
    if (!purchase.amount) { toastInsufficient('fleet', id); return; }
    if (state.credits < purchase.cost) { toastInsufficient('fleet', id); return; }
    const beforeMilestone = Math.floor(generatorCount(id) / 25);
    state.credits -= purchase.cost;
    state.fleet[id] += purchase.amount;
    state.stats.purchases += purchase.amount;
    const afterMilestone = Math.floor(generatorCount(id) / 25);
    Sound.purchase();
    if (afterMilestone > beforeMilestone) {
      toast('¡Hito de flota! ' + ship.name + ' duplica su producción.', 'reward', 'bolt', 3800);
      burstConfetti(12);
    }
    saveGame(true);
    updateAllUI();
  }

  function buySystem(id) {
    const system = byId(SYSTEMS, id);
    if (!system) return;
    const purchase = getItemPurchase('system', system);
    if (purchase.maxed) return;
    if (!purchase.amount) { toastInsufficient('system', id); return; }
    if (state.credits < purchase.cost) { toastInsufficient('system', id); return; }
    state.credits -= purchase.cost;
    state.systems[id] = (Number(state.systems[id]) || 0) + purchase.amount;
    Sound.purchase();
    saveGame(true);
    updateAllUI();
  }

  function buyConstellation(id) {
    const star = byId(CONSTELLATIONS, id);
    if (!star) return;
    const level = constellationValue(id);
    if (level >= star.max) return;
    const cost = constellationCost(star);
    if (state.stars < cost) { toastInsufficient('stars'); return; }
    state.stars -= cost;
    state.constellations[id] = level + 1;
    Sound.reward();
    toast('Constelación mejorada: ' + star.name + ' Nv. ' + (level + 1), 'reward', star.icon);
    burstConfetti(10);
    saveGame(true);
    updateAllUI();
  }

  function buyBoost(id) {
    const boost = byId(BOOSTS, id);
    if (!boost) return;
    if (state.gems < boost.price) { toastInsufficient('gems'); return; }
    state.gems -= boost.price;
    addBoost(id, boost.duration);
    Sound.reward();
    const labels = { double: 'Producción ×2', speed: 'Velocidad +50%', click: 'Toque ×3' };
    toast(labels[id] + ' activo durante ' + Math.round(boost.duration / 60) + ' min.', 'reward', boost.icon, 3600);
    burstConfetti(14);
    saveGame(true);
    updateAllUI();
  }

  function buyPerk(id) {
    const perk = byId(PERKS, id);
    if (!perk) return;
    const level = Number(state.perks[id]) || 0;
    if (level >= perk.max) return;
    const price = perk.prices[level];
    if (state.gems < price) { toastInsufficient('gems'); return; }
    state.gems -= price;
    state.perks[id] = level + 1;
    Sound.reward();
    toast(perk.name + ' mejorado a Nv. ' + (level + 1) + '.', 'success', perk.icon);
    saveGame(true);
    updateAllUI();
  }

  function claimMission(id) {
    const mission = byId(MISSIONS, id);
    if (!mission) return;
    if (!missionComplete(mission) || state.claimedMissions.includes(id)) return;
    state.claimedMissions.push(id);
    state.gems += mission.reward;
    Sound.reward();
    toast('+' + mission.reward + ' gemas · ' + mission.name, 'reward', 'gem');
    burstConfetti(12);
    saveGame(true);
    updateAllUI();
  }

  function claimDailyChest() {
    const now = nowMs();
    if (now < (Number(state.dailyChestAt) || 0)) {
      toast('El cofre diario aún se está preparando.', 'warn', 'clock');
      return;
    }
    const gems = 20 + Math.min(30, state.rebirths * 3);
    state.gems += gems;
    addBoost('double', 10 * 60);
    state.dailyChestAt = now + DAY;
    Sound.reward();
    burstConfetti(24);
    showChestModal('Cofre diario', gems, 'Producción ×2 durante 10 minutos', true);
    saveGame(true);
    updateAllUI();
  }

  function claimWelcomeChest() {
    if (state.welcomeClaimed) return;
    state.welcomeClaimed = true;
    const gems = 30;
    state.gems += gems;
    addBoost('click', 5 * 60);
    Sound.reward();
    burstConfetti(20);
    showChestModal('Sobre de bienvenida', gems, 'Toque ×3 durante 5 minutos', true);
    saveGame(true);
    updateAllUI();
  }

  function claimPremiumGift() {
    if (!premiumIsActive()) { toast('Activa el Pase Premium para recibir este regalo.', 'warn', 'crown'); return; }
    if (!premiumGiftReady()) { toast('El próximo regalo todavía no está listo.', 'warn', 'clock'); return; }
    state.gems += PREMIUM_GIFT;
    state.premium.nextGift = nowMs() + 7 * DAY;
    Sound.premium();
    burstConfetti(28);
    showChestModal('Regalo de la corona', PREMIUM_GIFT, 'Exclusivo del Pase Premium', true);
    saveGame(true);
    updateAllUI(true);
  }

  /* ---------------------------------------------------------
     8. Renacimiento y recompensas
     --------------------------------------------------------- */
  function grantMilestone(level) {
    if (state.claimedMilestones.includes(level)) return null;
    const reward = trackNodeForLevel(level);
    if (!reward) return null;
    state.claimedMilestones.push(level);
    const result = { node: reward, gems: 0, skin: null, boost: null };
    if (reward.type === 'gems') {
      state.gems += reward.amount;
      result.gems = reward.amount;
    } else if (reward.type === 'skin') {
      if (!state.ownedSkins.includes(reward.skin)) {
        state.ownedSkins.push(reward.skin);
        result.skin = reward.skin;
      }
    } else if (reward.type === 'boost') {
      addBoost(reward.boost, reward.seconds);
      result.boost = reward.boost;
    }
    return result;
  }

  function performRebirth() {
    const requirement = rebirthRequirement();
    if (state.runCredits < requirement) {
      toast('Todavía faltan ' + fmt(requirement - state.runCredits) + ' créditos para renacer.', 'warn', 'rebirth');
      Sound.error();
      return;
    }
    const currentStars = starsForRebirth();
    const nextLevel = state.rebirths + 1;
    const baseGems = gemsForRebirth(nextLevel);
    const totalBefore = state.lifetimeCredits;

    state.rebirths += 1;
    state.credits = 0;
    state.runCredits = 0;
    state.fleet = {};
    SHIPS.forEach(ship => { state.fleet[ship.id] = 0; });
    state.systems = {};
    SYSTEMS.forEach(system => { state.systems[system.id] = 0; });
    state.stars += currentStars;
    state.gems += baseGems;
    addBoost('double', 5 * 60);

    const trackResult = grantMilestone(nextLevel);
    const trackGems = trackResult ? trackResult.gems : 0;
    const newSkin = trackResult && trackResult.skin ? trackResult.skin : null;

    if (SKINS[state.equippedSkin] && SKINS[state.equippedSkin].source === 'premium' && !premiumIsActive()) {
      state.equippedSkin = 'nova';
    }

    lastLegendSignature = '';
    lastBoostStripSignature = '';
    pendingPokiBreak = true;
    Sound.rebirth();
    burstConfetti(42);
    const flash = document.createElement('div');
    flash.className = 'warp-flash';
    document.body.appendChild(flash);
    window.setTimeout(() => flash.remove(), 1000);
    updateAllUI(true);
    saveGame(true);
    showRebirthModal({
      level: nextLevel,
      stars: currentStars,
      gems: baseGems + trackGems,
      baseGems,
      track: trackResult,
      newSkin,
      power: 1 + state.rebirths * .3,
      lifetime: totalBefore
    });
  }

  function activatePremium(planKey) {
    if (IS_POKI) return;
    const now = nowMs();
    const plan = PLANS[planKey];
    if (!plan) return;
    const wasActive = premiumIsActive();
    const base = Math.max(now, state.premium.expiresAt || 0);
    state.premium.active = true;
    state.premium.plan = planKey;
    state.premium.expiresAt = base + plan.days * DAY;
    state.premium.autoRenew = false;
    if (!wasActive || !state.premium.nextGift) state.premium.nextGift = now;
    Sound.premium();
    burstConfetti(34);
    updateAllUI(true);
    saveGame(true);
    toast('Pase Premium activo. La corona es tuya.', 'reward', 'crown', 4200);
  }

  function cancelPremiumRenewal() {
    if (!premiumIsActive()) return;
    state.premium.autoRenew = false;
    saveGame(true);
    updateAllUI(true);
    toast('Renovación cancelada. Conservas Premium hasta ' + fmtDate(state.premium.expiresAt) + '.', 'success', 'shield', 4300);
  }

  function reactivatePremiumRenewal() {
    if (!premiumIsActive()) return;
    state.premium.autoRenew = true;
    saveGame(true);
    updateAllUI(true);
    toast('Renovación automática reactivada (demo).', 'success', 'check');
  }

  function checkPremiumExpiry() {
    if (IS_POKI || !state) return;
    if (state.premium.active && state.premium.expiresAt <= nowMs()) {
      state.premium.active = false;
      state.premium.autoRenew = false;
      state.premium.nextGift = 0;
      if (SKINS[state.equippedSkin] && SKINS[state.equippedSkin].source === 'premium') state.equippedSkin = 'nova';
      document.body.classList.remove('premium-active');
      saveGame(true);
      updateAllUI(true);
      toast('Tu Pase Premium ha finalizado. Puedes renovarlo cuando quieras.', 'warn', 'crown', 4400);
    }
  }

  function addGems(amount, source) {
    state.gems += amount;
    saveGame(true);
    updateAllUI(true);
    toast('+' + amount + ' gemas' + (source ? ' · ' + source : ''), 'reward', 'gem');
  }

  /* ---------------------------------------------------------
     9. Capas emergentes y flujos de compra
     --------------------------------------------------------- */
  function openModal(html, options = {}) {
    if (!dom.modalRoot) return;
    lastFocused = document.activeElement;
    const classes = ['modal'];
    if (options.wide) classes.push('modal-wide');
    if (options.premium) classes.push('modal-premium');
    if (options.className) classes.push(options.className);
    dom.modalRoot.innerHTML =
      '<div class="modal-backdrop" data-modal-backdrop>' +
        '<section class="' + classes.join(' ') + '" role="dialog" aria-modal="true" aria-label="' + escapeHtml(options.label || 'Ventana del juego') + '">' +
          '<button class="modal-close" type="button" data-modal-close aria-label="Cerrar">' + icon('close') + '</button>' +
          html +
        '</section>' +
      '</div>';
    dom.modalRoot.classList.add('is-open');
    modalOpen = true;
    pokiPauseForModal();
    window.setTimeout(() => {
      const target = dom.modalRoot.querySelector('.modal button:not([disabled]), .modal [href], .modal input');
      if (target) target.focus({ preventScroll: true });
    }, 60);
  }

  function closeModal(restoreFocus = true) {
    if (!modalOpen) return;
    modalOpen = false;
    dom.modalRoot.classList.remove('is-open');
    const root = dom.modalRoot;
    window.setTimeout(() => { if (!modalOpen) root.innerHTML = ''; }, 230);
    if (restoreFocus && lastFocused && document.contains(lastFocused)) {
      window.setTimeout(() => {
        try { lastFocused.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }, 230);
    }
    pokiResumeAfterModal();
  }

  function showChestModal(title, gems, extra, alreadyConfetti = false) {
    if (!alreadyConfetti) burstConfetti(20);
    openModal(
      '<div class="modal-center">' +
        '<div class="modal-hero">' + icon('gift') + '</div>' +
        '<div class="modal-kicker">' + icon('gem') + 'RECOMPENSA</div>' +
        '<h2>' + escapeHtml(title) + '</h2>' +
        '<p>La tripulación ha preparado un cargamento especial para tu imperio.</p>' +
        '<div class="rebirth-reward-list">' +
          '<div class="rebirth-reward" style="--accent:#6fe7f3"><span>' + icon('gem') + '</span><small>GEMAS</small><strong>+' + fmtInt(gems) + '</strong></div>' +
          '<div class="rebirth-reward" style="--accent:#ffd36a;grid-column:span 2"><span>' + icon('bolt') + '</span><small>BONUS</small><strong>' + escapeHtml(extra) + '</strong></div>' +
        '</div>' +
        '<div class="modal-actions"><button class="primary-btn" type="button" data-modal-close><span>Seguir jugando</span></button></div>' +
      '</div>',
      { label: title }
    );
  }

  function showRebirthModal(data) {
    let newHtml = '';
    if (data.track) {
      const node = data.track.node;
      const label = data.track.skin ? 'Nueva skin: ' + SKINS[data.track.skin].name : data.track.gems ? '+' + data.track.gems + ' gemas extra' : 'Ventaja temporal añadida';
      newHtml += '<div class="rebirth-new">' + icon('gift') + ' Hito ' + node.level + ' desbloqueado · ' + escapeHtml(label) + '</div>';
    }
    openModal(
      '<div class="rebirth-modal">' +
        '<div class="rebirth-badge">' + icon('rebirth') + '</div>' +
        '<div class="modal-kicker">' + icon('star') + 'CICLO ' + String(data.level).padStart(2, '0') + ' COMPLETADO</div>' +
        '<h2>Has renacido</h2>' +
        '<p>Tu flota vuelve a empezar, pero tu legado es más poderoso que nunca.</p>' +
        '<div class="rebirth-reward-list">' +
          '<div class="rebirth-reward" style="--accent:#b18cff"><span>' + icon('star') + '</span><small>ESTRELLAS</small><strong>+' + fmtInt(data.stars) + '</strong></div>' +
          '<div class="rebirth-reward" style="--accent:#6fe7f3"><span>' + icon('gem') + '</span><small>GEMAS</small><strong>+' + fmtInt(data.gems) + '</strong></div>' +
          '<div class="rebirth-reward" style="--accent:#ffd36a"><span>' + icon('bolt') + '</span><small>PODER ETERNO</small><strong>×' + data.power.toFixed(2).replace('.', ',') + '</strong></div>' +
        '</div>' +
        newHtml +
        '<div class="sequential-rewards"><span>Incluye un impulso ×2 de 5 minutos.</span></div>' +
        '<div class="modal-actions">' +
          '<button class="secondary-btn" type="button" data-share-rebirth="1">' + icon('share') + 'Compartir</button>' +
          '<button class="primary-btn" type="button" data-modal-close><span>Continuar</span></button>' +
        '</div>' +
        '<p class="fine-print center">Cada renacimiento otorga su propia recompensa. La próxima ruta te espera.</p>' +
      '</div>',
      { label: 'Renacimiento completado', className: 'rebirth-modal-wrap' }
    );
  }

  function showOfflineModal(data) {
    openModal(
      '<div class="modal-center">' +
        '<div class="modal-hero offline-hero">' + icon('moon') + '</div>' +
        '<div class="modal-kicker">' + icon('bolt') + 'REGRESO A LA ÓRBITA</div>' +
        '<h2>La flota siguió trabajando</h2>' +
        '<p>Incluso mientras estabas fuera, tus naves mantuvieron el imperio en marcha.</p>' +
        '<div class="offline-amount">+' + fmt(data.credits) + '</div>' +
        '<div class="offline-caption">créditos generados en ' + fmtTime(data.seconds) + '</div>' +
        '<div class="offline-detail"><span>Tiempo total fuera</span><b>' + fmtTime(data.totalAway) + '</b></div>' +
        '<div class="offline-detail"><span>Eficiencia offline</span><b>' + Math.round(offlineRate() * 100) + '%</b></div>' +
        (data.capped ? '<div class="offline-detail"><span>Límite</span><b>' + offlineCapHours() + ' h. Mejora la cámara de estasis o Premium.</b></div>' : '') +
        '<div class="modal-actions"><button class="primary-btn" type="button" data-modal-close><span>Reclamar y jugar</span></button></div>' +
      '</div>',
      { label: 'Ganancias offline' }
    );
  }

  function openSettings() {
    openModal(
      '<div class="modal-kicker">' + icon('settings') + 'SISTEMA</div>' +
      '<h2>Ajustes de la nave</h2>' +
      '<p>Personaliza tu experiencia. El progreso se guarda automáticamente en este dispositivo.</p>' +
      '<div class="settings-list">' +
        '<div class="setting-row"><div class="setting-copy"><strong>Sonidos</strong><small>Comandos, compras y recompensas.</small></div><button class="switch' + (state.settings.sound ? ' is-on' : '') + '" type="button" data-toggle-setting="sound" aria-label="Alternar sonido" aria-pressed="' + state.settings.sound + '"></button></div>' +
        '<div class="setting-row"><div class="setting-copy"><strong>Reducir movimiento</strong><small>Menos animaciones y partículas.</small></div><button class="switch' + (state.settings.reducedMotion ? ' is-on' : '') + '" type="button" data-toggle-setting="motion" aria-label="Alternar movimiento reducido" aria-pressed="' + state.settings.reducedMotion + '"></button></div>' +
      '</div>' +
      '<div class="settings-footer">' +
        '<button class="secondary-btn" type="button" data-share="settings">' + icon('share') + 'Compartir ORBITA</button>' +
        '<button class="secondary-btn" type="button" data-modal-close>' + icon('play') + 'Volver al juego</button>' +
        '<button class="danger-link" type="button" data-reset-save>Reiniciar todo mi progreso</button>' +
        '<p class="fine-print center">ORBITA guarda solo datos locales de partida. No recopila datos personales ni usa cookies publicitarias propias. Los videos de Poki, cuando están disponibles, se gestionan desde la plataforma.</p>' +
      '</div>',
      { label: 'Ajustes' }
    );
  }

  function openResetConfirm() {
    openModal(
      '<div class="modal-center">' +
        '<div class="modal-hero" style="color:var(--red)">' + icon('shield') + '</div>' +
        '<div class="modal-kicker">' + icon('lock') + 'PROTOCOLO CRÍTICO</div>' +
        '<h2>¿Reiniciar el imperio?</h2>' +
        '<p>Se borrarán créditos, flota, estrellas, gemas, skins y el estado Premium de este dispositivo. Esta acción no se puede deshacer.</p>' +
        '<div class="confirm-actions"><button class="secondary-btn" type="button" data-modal-close>Cancelar</button><button class="danger-btn" type="button" data-confirm-reset>Borrar todo</button></div>' +
      '</div>',
      { label: 'Confirmar reinicio' }
    );
  }

  function openGemStore(packId = selectedGemPack) {
    if (IS_POKI) { openGemInfo(); return; }
    selectedGemPack = packId || 'g300';
    const pack = GEM_PACKS.find(p => p.id === selectedGemPack) || GEM_PACKS[1];
    const extras = { g100: 0, g300: 20, g800: 100 };
    const extra = extras[pack.id] || 0;
    const packHtml = GEM_PACKS.map(item =>
      '<button class="gem-pack' + (item.id === selectedGemPack ? ' is-selected' : '') + '" type="button" data-gem-pack="' + item.id + '">' +
        '<span class="gem-pack-icon">' + icon('gem') + '</span>' +
        '<span class="gem-pack-copy"><strong>' + fmtInt(item.gems) + ' gemas' + (extras[item.id] ? ' + ' + extras[item.id] : '') + '</strong><small>' + escapeHtml(item.label) + '</small></span>' +
        '<span class="gem-pack-price">' + item.price + '</span>' +
      '</button>'
    ).join('');
    openModal(
      '<div class="modal-kicker">' + icon('gem') + 'CRISTALES DE LA CORONA</div>' +
      '<h2>Gemas para el bazar</h2>' +
      '<p>Las gemas desbloquean skins exclusivas y ventajas temporales para tu imperio.</p>' +
      '<div class="gem-packs">' + packHtml + '</div>' +
      '<div class="checkout-summary">' +
        '<div class="checkout-row"><span>' + fmtInt(pack.gems + extra) + ' gemas</span><b>' + (extra ? '+' + extra + ' de regalo' : 'Sin bonificación') + '</b></div>' +
        '<div class="checkout-row total"><span>Total</span><b>' + pack.price + '</b></div>' +
      '</div>' +
      '<div class="demo-notice">' + icon('shield') + '<span>Compra de demostración: no se procesa ningún pago real. Conecta una pasarela de pago para producción.</span></div>' +
      '<div class="modal-actions"><button class="secondary-btn" type="button" data-modal-close>Cancelar</button><button class="gold-btn" type="button" data-confirm-gems><span>Recibir gemas</span></button></div>',
      { label: 'Tienda de gemas', premium: true }
    );
  }

  function openGemInfo() {
    openModal(
      '<div class="modal-kicker">' + icon('gem') + 'CRISTALES DE LA CORONA</div>' +
      '<h2>Consigue gemas</h2>' +
      '<p>Las gemas se ganan jugando. No hay compras dentro de Poki.</p>' +
      '<div class="checkout-summary">' +
        '<div class="checkout-row"><span>Renacer por primera vez</span><b>+30 gemas</b></div>' +
        '<div class="checkout-row"><span>Cofre diario</span><b>+20 a +50 gemas</b></div>' +
        '<div class="checkout-row"><span>Misiones del bazar</span><b>hasta +210 gemas</b></div>' +
        '<div class="checkout-row"><span>Cofre de video opcional</span><b>+25 gemas</b></div>' +
        '<div class="checkout-row"><span>Recompensas de la ruta de renacimiento</span><b>hasta +540 gemas</b></div>' +
      '</div>' +
      '<div class="modal-actions"><button class="primary-btn" type="button" data-modal-close><span>Entendido</span></button></div>',
      { label: 'Cómo conseguir gemas' }
    );
  }

  function openPremiumCheckout(planKey = selectedPlan) {
    if (IS_POKI) return;
    if (premiumIsActive()) { openManagePremium(); return; }
    selectedPlan = planKey;
    const plan = PLANS[planKey];
    const benefits = ['Producción ×2', 'Velocidad +50%', 'Toque +50%', 'Auto-clic 3/s', 'Skins exclusivas', '75 gemas semanales'];
    openModal(
      '<div class="modal-kicker">' + icon('crown') + 'PASE PREMIUM</div>' +
      '<h2>' + escapeHtml(plan.name) + '</h2>' +
      '<p>La corona despierta todo el potencial de tu flota. Beneficios activos mientras tu pase esté vigente.</p>' +
      '<div class="plan-switch" style="width:100%;margin:12px 0 4px">' +
        '<button class="' + (selectedPlan === 'monthly' ? 'is-active' : '') + '" type="button" data-checkout-plan="monthly"><span>MENSUAL</span><b>$4,99</b></button>' +
        '<button class="' + (selectedPlan === 'yearly' ? 'is-active' : '') + '" type="button" data-checkout-plan="yearly"><span>ANUAL</span><b>$39,99</b><small>2 meses gratis</small></button>' +
      '</div>' +
      '<div class="premium-perks" style="margin:12px 0">' + benefits.map(text => '<span>' + icon('check') + escapeHtml(text) + '</span>').join('') + '</div>' +
      '<div class="checkout-summary">' +
        '<div class="checkout-row"><span>' + escapeHtml(plan.name) + '</span><b>' + plan.price + '</b></div>' +
        '<div class="checkout-row"><span>Duración</span><b>' + (plan.days >= 365 ? '1 año' : plan.days + ' días') + '</b></div>' +
        '<div class="checkout-row total"><span>Total</span><b>' + plan.price + '</b></div>' +
      '</div>' +
      '<div class="demo-notice">' + icon('shield') + '<span>Checkout de demostración: no se realizará ningún cobro. La suscripción queda simulada en este dispositivo.</span></div>' +
      '<div class="modal-actions"><button class="secondary-btn" type="button" data-modal-close>Cancelar</button><button class="gold-btn" type="button" data-confirm-premium="' + planKey + '"><span>Activar Premium</span></button></div>',
      { label: 'Checkout Premium', premium: true }
    );
  }

  function openManagePremium() {
    if (IS_POKI) return;
    if (!premiumIsActive()) {
      setView('premium');
      openPremiumCheckout(selectedPlan);
      return;
    }
    const plan = PLANS[state.premium.plan] || { name: 'Pase Premium' };
    const gift = premiumGiftReady();
    openModal(
      '<div class="modal-kicker">' + icon('crown') + 'GESTIÓN DE LA CORONA</div>' +
      '<h2>Tu Pase Premium</h2>' +
      '<p>Estos beneficios son una simulación local. En producción se conectarían al estado de una suscripción real.</p>' +
      '<div class="checkout-summary">' +
        '<div class="checkout-row"><span>Plan</span><b>' + escapeHtml(plan.name) + '</b></div>' +
        '<div class="checkout-row"><span>Activo hasta</span><b>' + fmtDate(state.premium.expiresAt) + '</b></div>' +
        '<div class="checkout-row"><span>Renovación automática</span><b>' + (state.premium.autoRenew ? 'Activada' : 'Desactivada') + '</b></div>' +
        '<div class="checkout-row"><span>Regalo semanal</span><b>' + (gift ? 'Disponible' : 'En espera') + '</b></div>' +
      '</div>' +
      (gift ? '<button class="primary-btn wide" type="button" data-claim-premium-gift>' + icon('gem') + '<span>Reclamar 75 gemas</span></button>' : '') +
      '<div class="confirm-actions">' +
        (state.premium.autoRenew
          ? '<button class="secondary-btn" type="button" data-manage-premium="cancel">' + icon('lock') + 'Cancelar renovación</button>'
          : '<button class="secondary-btn" type="button" data-manage-premium="reactivate">' + icon('check') + 'Reactivar renovación</button>') +
        '<button class="primary-btn" type="button" data-modal-close><span>Cerrar</span></button>' +
      '</div>',
      { label: 'Gestionar Premium', premium: true }
    );
  }

  async function shareGame(origin = 'share') {
    let url = window.location.href;
    try {
      if (typeof getPokiShareUrl === 'function') {
        const pokiUrl = await getPokiShareUrl(origin);
        if (pokiUrl) url = pokiUrl;
      }
    } catch (e) { /* usa la URL actual */ }
    const shareData = {
      title: 'ORBITA · Imperio Estelar',
      text: 'Estoy construyendo un imperio de naves. ¿Puedes superar mi flota?',
      url
    };
    try {
      if (navigator.share && window.isSecureContext) {
        await navigator.share(shareData);
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast('Enlace copiado. Comparte tu imperio.', 'success', 'share');
    } catch (e) {
      const input = document.createElement('textarea');
      input.value = url;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.appendChild(input);
      input.select();
      try { document.execCommand('copy'); toast('Enlace copiado.', 'success', 'share'); }
      catch (err) { toast('No se pudo copiar el enlace, pero puedes compartir la página desde tu navegador.', 'warn', 'share'); }
      input.remove();
    }
  }

  /* ---------------------------------------------------------
     10. Navegación y eventos
     --------------------------------------------------------- */
  function openShop(tab = 'fleet') {
    if (!dom.shopPanel) return;
    if (modalOpen) closeModal(false);
    shopOpen = true;
    setShopTab(tab);
    dom.shopPanel.classList.add('is-open');
    if (dom.shopScrim) {
      dom.shopScrim.classList.add('is-open');
      dom.shopScrim.setAttribute('aria-hidden', 'false');
    }
    if (dom.btnImprove) dom.btnImprove.setAttribute('aria-expanded', 'true');
    document.body.classList.add('shop-open');
    updateAllUI();
  }

  function closeShop(restoreFocus = false) {
    if (!shopOpen) return;
    shopOpen = false;
    if (dom.shopPanel) dom.shopPanel.classList.remove('is-open');
    if (dom.shopScrim) {
      dom.shopScrim.classList.remove('is-open');
      dom.shopScrim.setAttribute('aria-hidden', 'true');
    }
    if (dom.btnImprove) {
      dom.btnImprove.setAttribute('aria-expanded', 'false');
      if (restoreFocus) {
        try { dom.btnImprove.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
    }
    document.body.classList.remove('shop-open');
  }

  function setView(view) {
    if (!view) return;
    if (view === 'premium' && (IS_POKI || !dom.premiumView)) view = 'play';
    closeShop();
    activeView = view;
    $$('.view').forEach(section => section.classList.toggle('is-active', section.id === 'view-' + view));
    $$('.nav-btn').forEach(button => button.classList.toggle('is-active', button.dataset.view === view));
    $$('.view.is-active').forEach(section => { section.scrollTop = 0; });
    if (view === 'premium') updatePremiumUI(true);
    if (view === 'rebirth') {
      window.setTimeout(() => {
        const next = dom.rewardTrack.querySelector('.reward-node.is-next');
        if (next) next.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
      }, 180);
    }
    updateAllUI();
  }

  function setShopTab(tab) {
    shopTab = tab === 'systems' ? 'systems' : 'fleet';
    $$('.shop-tabs button').forEach(button => {
      const active = button.dataset.shopTab === shopTab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    dom.fleetList.classList.toggle('is-hidden', shopTab !== 'fleet');
    dom.systemList.classList.toggle('is-hidden', shopTab !== 'systems');
  }

  function setBazaarTab(tab) {
    bazaarTab = ['skins', 'boosts', 'freebies'].includes(tab) ? tab : 'skins';
    $$('.bazaar-tabs button').forEach(button => {
      const active = button.dataset.bazaarTab === bazaarTab;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    $$('.bazaar-panel').forEach(panel => panel.classList.toggle('is-active', panel.id === 'bazaar-' + bazaarTab));
    updateAllUI();
  }

  function setBuyMode(mode) {
    buyMode = mode === 'max' ? 'max' : Number(mode) || 1;
    $$('.buy-switcher button').forEach(button => button.classList.toggle('is-active', button.dataset.buy === String(mode)));
    updateAllUI();
  }

  function toggleSound() {
    state.settings.sound = !state.settings.sound;
    if (state.settings.sound) {
      unlockAudio();
      Sound.reward();
    }
    requestSave();
    updateAllUI();
    const switchBtn = dom.modalRoot.querySelector('[data-toggle-setting="sound"]');
    if (switchBtn) {
      switchBtn.classList.toggle('is-on', state.settings.sound);
      switchBtn.setAttribute('aria-pressed', String(state.settings.sound));
    }
  }

  function toggleMotion() {
    state.settings.reducedMotion = !state.settings.reducedMotion;
    setupReducedMotion();
    requestSave();
    const switchBtn = dom.modalRoot.querySelector('[data-toggle-setting="motion"]');
    if (switchBtn) {
      switchBtn.classList.toggle('is-on', state.settings.reducedMotion);
      switchBtn.setAttribute('aria-pressed', String(state.settings.reducedMotion));
    }
    toast(state.settings.reducedMotion ? 'Movimiento reducido activado.' : 'Animaciones completas activadas.', 'success', 'settings');
  }

  function handleSkinAction(id) {
    const skin = SKINS[id];
    if (!skin) return;
    if (state.equippedSkin === id) return;
    const owned = isSkinOwned(id);
    if (owned) {
      state.equippedSkin = id;
      Sound.purchase();
      toast('Skin equipada: ' + skin.name, 'success', 'rocket');
      saveGame(true);
      updateAllUI();
      return;
    }
    if (skin.source === 'free') {
      state.ownedSkins.push(id);
      state.equippedSkin = id;
      state.stats.skinsBought += 1;
      Sound.reward();
      burstConfetti(14);
      toast('¡Skin gratis desbloqueada! ' + skin.name, 'reward', 'gift');
      saveGame(true);
      updateAllUI();
      return;
    }
    if (skin.source === 'paid') {
      if (IS_POKI) return;
      if (state.gems < skin.price) { toastInsufficient('gems'); return; }
      state.gems -= skin.price;
      state.ownedSkins.push(id);
      state.equippedSkin = id;
      state.stats.skinsBought += 1;
      Sound.reward();
      burstConfetti(18);
      toast('Skin desbloqueada: ' + skin.name, 'reward', 'rocket');
      saveGame(true);
      updateAllUI();
      return;
    }
    if (skin.source === 'rebirth') {
      if (state.rebirths < skin.level) {
        toast('Esta skin se desbloquea en el renacimiento ' + skin.level + '.', 'warn', 'lock');
        setView('rebirth');
        return;
      }
      if (!state.ownedSkins.includes(id)) state.ownedSkins.push(id);
      state.equippedSkin = id;
      state.stats.skinsBought += 1;
      Sound.reward();
      burstConfetti(16);
      toast('Skin de renacimiento equipada: ' + skin.name, 'reward', 'star');
      saveGame(true);
      updateAllUI();
      return;
    }
    if (skin.source === 'premium') {
      if (premiumIsActive()) {
        state.equippedSkin = id;
        Sound.premium();
        toast('Skin premium equipada: ' + skin.name, 'reward', 'crown');
        saveGame(true);
        updateAllUI();
      } else {
        if (!IS_POKI) setView('premium');
        toast('Las skins de la corona se incluyen con el Pase Premium.', 'warn', 'crown');
      }
    }
  }

  function resetProgress() {
    safeRemove(SAVE_KEY);
    state = createDefaultState();
    offlineReport = null;
    selectedPlan = 'monthly';
    selectedGemPack = 'g300';
    buyMode = 1;
    lastLegendSignature = '';
    lastBoostStripSignature = '';
    document.body.classList.remove('premium-active');
    setupReducedMotion();
    closeModal(false);
    setBuyMode(1);
    setView('play');
    updateAllUI(true);
    saveGame(true);
    toast('Nuevo imperio iniciado. La órbita es toda tuya.', 'success', 'rocket', 4200);
  }

  function handleGlobalClick(event) {
    const target = event.target instanceof Element ? event.target : event.target.parentElement;
    if (!target) return;
    const closeTrigger = target.closest('[data-modal-close]');
    if (closeTrigger) { event.preventDefault(); closeModal(); return; }
    const backdrop = target.closest('[data-modal-backdrop]');
    if (backdrop && event.target === backdrop) { closeModal(); return; }

    const nav = target.closest('[data-view]');
    if (nav) { event.preventDefault(); setView(nav.dataset.view); return; }
    const viewLink = target.closest('[data-view-link]');
    if (viewLink) { event.preventDefault(); setView(viewLink.dataset.viewLink); return; }
    const go = target.closest('[data-go]');
    if (go) { event.preventDefault(); setView(go.dataset.go); return; }

    const buySwitch = target.closest('[data-buy]');
    if (buySwitch && buySwitch.classList.contains('is-active') === false) { setBuyMode(buySwitch.dataset.buy); return; }
    if (buySwitch) return;

    const shopTabBtn = target.closest('[data-shop-tab]');
    if (shopTabBtn) { setShopTab(shopTabBtn.dataset.shopTab); return; }
    const bazaarTabBtn = target.closest('[data-bazaar-tab]');
    if (bazaarTabBtn) { setBazaarTab(bazaarTabBtn.dataset.bazaarTab); return; }

    const fleetBuy = target.closest('[data-buy-kind="fleet"]');
    if (fleetBuy) { if (IS_POKI) return; buyFleet(fleetBuy.dataset.buyId); return; }
    const systemBuy = target.closest('[data-buy-kind="system"]');
    if (systemBuy) { if (IS_POKI) return; buySystem(systemBuy.dataset.buyId); return; }
    const constellationBuy = target.closest('[data-buy-constellation]');
    if (constellationBuy) { if (IS_POKI) return; buyConstellation(constellationBuy.dataset.buyConstellation); return; }
    const boostBuy = target.closest('[data-buy-boost]');
    if (boostBuy) { if (IS_POKI) { openGemInfo(); return; } buyBoost(boostBuy.dataset.buyBoost); return; }
    const perkBuy = target.closest('[data-buy-perk]');
    if (perkBuy) { if (IS_POKI) { openGemInfo(); return; } buyPerk(perkBuy.dataset.buyPerk); return; }
    const skinAction = target.closest('[data-skin-action]');
    if (skinAction) { handleSkinAction(skinAction.dataset.skinAction); return; }
    const missionClaim = target.closest('[data-mission-claim]');
    if (missionClaim) { claimMission(missionClaim.dataset.missionClaim); return; }
    if (target.closest('[data-claim-daily]')) { claimDailyChest(); return; }
    if (target.closest('[data-claim-welcome]')) { claimWelcomeChest(); return; }
    if (target.closest('[data-claim-premium-gift]')) { claimPremiumGift(); return; }
    if (target.closest('[data-rewarded-chest]')) {
      if (typeof requestRewardedChest === 'function') requestRewardedChest();
      return;
    }

    const planBtn = target.closest('[data-plan]');
    if (planBtn) {
      selectedPlan = planBtn.dataset.plan;
      dom.planButtons.forEach(button => button.classList.toggle('is-active', button.dataset.plan === selectedPlan));
      return;
    }
    const checkoutPlan = target.closest('[data-checkout-plan]');
    if (checkoutPlan) { openPremiumCheckout(checkoutPlan.dataset.checkoutPlan); return; }
    const confirmPremium = target.closest('[data-confirm-premium]');
    if (confirmPremium) {
      activatePremium(confirmPremium.dataset.confirmPremium);
      closeModal(false);
      return;
    }
    if (target.closest('[data-confirm-gems]')) {
      if (IS_POKI) return;
      const extras = { g100: 0, g300: 20, g800: 100 };
      const pack = GEM_PACKS.find(p => p.id === selectedGemPack) || GEM_PACKS[1];
      const amount = pack.gems + (extras[pack.id] || 0);
      closeModal(false);
      window.setTimeout(() => { addGems(amount, pack.label + ' · demo'); burstConfetti(20); }, 120);
      return;
    }
    const gemPack = target.closest('[data-gem-pack]');
    if (gemPack) { openGemStore(gemPack.dataset.gemPack); return; }
    const manage = target.closest('[data-manage-premium]');
    if (manage) {
      const action = manage.dataset.managePremium;
      if (action === 'gift') { claimPremiumGift(); return; }
      if (action === 'cancel') { cancelPremiumRenewal(); openManagePremium(); return; }
      if (action === 'reactivate') { reactivatePremiumRenewal(); openManagePremium(); return; }
      if (action === 'plans') { openPremiumCheckout(selectedPlan); return; }
      openManagePremium();
      return;
    }
    if (target.closest('[data-share-rebirth]')) {
      closeModal(false);
      window.setTimeout(() => shareGame('rebirth'), 120);
      return;
    }
    const share = target.closest('[data-share]');
    if (share) { shareGame(share.dataset.share); return; }
    if (target.closest('[data-reset-save]')) { openResetConfirm(); return; }
    if (target.closest('[data-confirm-reset]')) { resetProgress(); return; }
    const setting = target.closest('[data-toggle-setting]');
    if (setting) {
      if (setting.dataset.toggleSetting === 'sound') toggleSound();
      else if (setting.dataset.toggleSetting === 'motion') toggleMotion();
      return;
    }
  }

  function bindEvents() {
    dom.heroShip.addEventListener('click', onHeroClick);

    if (dom.btnImprove) dom.btnImprove.addEventListener('click', () => openShop(shopTab));
    if (dom.shopClose) dom.shopClose.addEventListener('click', () => closeShop(true));
    if (dom.shopScrim) dom.shopScrim.addEventListener('click', () => closeShop(true));

    $('#btn-settings').addEventListener('click', openSettings);
    $('#btn-share').addEventListener('click', () => shareGame('header'));
    dom.btnSound.addEventListener('click', toggleSound);
    if (dom.btnPremiumHeader) dom.btnPremiumHeader.addEventListener('click', () => setView('premium'));
    $('#gems-chip').addEventListener('click', () => { if (IS_POKI) openGemInfo(); else openGemStore(selectedGemPack); });
    if (dom.btnGetGems) dom.btnGetGems.addEventListener('click', () => { if (IS_POKI) openGemInfo(); else openGemStore(selectedGemPack); });
    dom.btnRebirthCta.addEventListener('click', () => setView('rebirth'));
    dom.btnRebirth.addEventListener('click', performRebirth);
    dom.btnSubscribe.addEventListener('click', () => {
      if (IS_POKI) return;
      if (premiumIsActive()) openManagePremium();
      else openPremiumCheckout(selectedPlan);
    });

    dom.modalRoot.addEventListener('click', handleGlobalClick);
    document.addEventListener('click', event => {
      if (!event.target.closest('#modal-root')) handleGlobalClick(event);
    });

    document.addEventListener('pointerdown', () => {
      unlockAudio();
      if (!modalOpen && appReady && !adBusy) {
        hasEverPlayed = true;
        pokiStartGameplay();
      }
    }, { passive: true, capture: true });

    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && shopOpen && !modalOpen) {
        event.preventDefault();
        closeShop(true);
        return;
      }
      if (event.key === 'Escape' && modalOpen) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (modalOpen && event.key === 'Tab') {
        const nodes = $$('button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', dom.modalRoot)
          .filter(node => node.offsetParent !== null);
        if (!nodes.length) return;
        const first = nodes[0];
        const last = nodes[nodes.length - 1];
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
      }
      if (!modalOpen && appReady && !adBusy && (event.key === 'Enter' || event.key === ' ')) {
        const active = document.activeElement;
        if (active && active.closest && active.closest('button, a, input, select, textarea')) return;
        hasEverPlayed = true;
        pokiStartGameplay();
      }
    });

    window.addEventListener('pagehide', () => saveGame(true));
    window.addEventListener('beforeunload', () => saveGame(true));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        saveGame(true);
        pokiStopGameplay();
      } else {
        unlockAudio();
        if (appReady && !modalOpen && !adBusy) pokiStartGameplay();
      }
    });
  }

  /* ---------------------------------------------------------
     11. Integración con Poki
     --------------------------------------------------------- */
  let pokiReady = false;
  let pokiGameplayActive = false;
  let pokiLoadingFinished = false;
  let pokiResumeLock = false;
  let pendingPokiBreak = false;
  let pokiSdkPromise = null;

  function loadPokiSdk() {
    if (!IS_POKI) return Promise.resolve(false);
    if (window.PokiSDK) return Promise.resolve(true);
    if (pokiSdkPromise) return pokiSdkPromise;
    pokiSdkPromise = new Promise(resolve => {
      const script = document.createElement('script');
      script.src = 'https://game-cdn.poki.com/scripts/v2/poki-sdk.js';
      script.async = true;
      script.dataset.pokiSdk = '1';
      let settled = false;
      const done = () => {
        if (settled) return;
        settled = true;
        resolve(Boolean(window.PokiSDK));
      };
      script.addEventListener('load', done, { once: true });
      script.addEventListener('error', done, { once: true });
      document.head.appendChild(script);
      window.setTimeout(done, 3500);
    });
    return pokiSdkPromise;
  }

  function pokiStartGameplay() {
    if (!pokiReady || adBusy || pokiGameplayActive || modalOpen || document.hidden) return;
    try {
      window.PokiSDK.gameplayStart();
      pokiGameplayActive = true;
    } catch (e) { /* SDK no disponible */ }
  }

  function pokiStopGameplay() {
    if (!pokiReady || !pokiGameplayActive) return;
    try {
      window.PokiSDK.gameplayStop();
      pokiGameplayActive = false;
    } catch (e) { /* SDK no disponible */ }
  }

  function pokiPauseForModal() {
    if (!pokiReady) return;
    pokiStopGameplay();
  }

  function pokiResumeAfterModal() {
    if (!pokiReady || document.hidden) return;
    if (!hasEverPlayed) {
      hasEverPlayed = true;
      pokiStartGameplay();
      return;
    }
    if (!pendingPokiBreak) {
      pokiStartGameplay();
      return;
    }
    pendingPokiBreak = false;
    if (adBusy || pokiResumeLock) {
      pokiStartGameplay();
      return;
    }
    pokiResumeLock = true;
    adBusy = true;
    pokiStopGameplay();
    updateAllUI();
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      adBusy = false;
      pokiResumeLock = false;
      if (!modalOpen && !document.hidden) pokiStartGameplay();
      updateAllUI();
      unlockAudio();
    };
    try {
      const result = window.PokiSDK.commercialBreak(() => { adBusy = true; });
      if (result && typeof result.then === 'function') {
        result.then(finish).catch(finish);
      } else {
        finish();
      }
    } catch (e) {
      finish();
    }
  }

  function markPokiLoadingFinished() {
    if (!pokiReady || pokiLoadingFinished || !appReady) return;
    try {
      window.PokiSDK.gameLoadingFinished();
      pokiLoadingFinished = true;
    } catch (e) { /* catch para no bloquear el juego */ }
  }

  async function initPokiSdk() {
    if (!IS_POKI) return false;
    const loaded = await loadPokiSdk();
    if (!loaded || !window.PokiSDK) return false;
    try {
      await window.PokiSDK.init();
      pokiReady = true;
      markPokiLoadingFinished();
      if (appReady && hasEverPlayed && !modalOpen && !document.hidden) pokiStartGameplay();
      return true;
    } catch (e) {
      return false;
    }
  }

  async function getPokiShareUrl(origin) {
    if (!pokiReady) return null;
    try {
      if (window.PokiSDK && typeof window.PokiSDK.shareableURL === 'function') {
        return await window.PokiSDK.shareableURL({ source: origin || 'share', cycle: String(state.rebirths) });
      }
    } catch (e) { /* fallback a la URL del navegador */ }
    return null;
  }

  function requestRewardedChest() {
    if (!IS_POKI) return;
    if (adBusy) return;
    if (!pokiReady) {
      toast('La recompensa no está disponible en este momento. Puedes seguir jugando.', 'warn', 'video', 3400);
      return;
    }
    adBusy = true;
    pokiStopGameplay();
    updateAllUI();
    let finished = false;
    const finish = (success) => {
      if (finished) return;
      finished = true;
      adBusy = false;
      updateAllUI();
      if (success) {
        state.gems += 25;
        Sound.reward();
        burstConfetti(20);
        toast('+25 gemas · Cofre de video reclamado.', 'reward', 'gem', 3600);
        requestSave();
        saveGame(true);
        updateAllUI();
      }
      if (!modalOpen && !document.hidden) pokiStartGameplay();
      unlockAudio();
    };
    try {
      const result = window.PokiSDK.rewardedBreak(() => {
        adBusy = true;
      });
      if (result && typeof result.then === 'function') {
        result.then(success => finish(Boolean(success))).catch(() => finish(false));
      } else {
        finish(false);
      }
    } catch (e) {
      finish(false);
    }
  }

  /* ---------------------------------------------------------
     12. Escena animada de la flota
     --------------------------------------------------------- */
  let fleetCtx = null;
  let spaceCtx = null;
  let fleetSize = { w: 0, h: 0, dpr: 1 };
  let spaceSize = { w: 0, h: 0, dpr: 1 };
  let ambientStars = [];
  let fleetParticles = [];
  let fleetResizeObserver = null;
  let lastCanvasFrame = 0;
  let hiddenAt = 0;

  function prepareCanvas(canvas, context) {
    if (!canvas || !context) return;
    const width = Math.max(1, canvas.clientWidth || window.innerWidth);
    const height = Math.max(1, canvas.clientHeight || window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function resizeFleetCanvas() {
    if (!dom.gameCanvas || !fleetCtx) return;
    const width = dom.stage ? dom.stage.clientWidth : 0;
    const height = dom.stage ? dom.stage.clientHeight : 0;
    if (width <= 0 || height <= 0) return;
    if (Math.abs(width - fleetSize.w) < 2 && Math.abs(height - fleetSize.h) < 2) return;
    fleetSize = { w: width, h: height, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    dom.gameCanvas.width = Math.round(width * fleetSize.dpr);
    dom.gameCanvas.height = Math.round(height * fleetSize.dpr);
    fleetCtx.setTransform(fleetSize.dpr, 0, 0, fleetSize.dpr, 0, 0);
  }

  function resizeSpaceCanvas() {
    if (!dom.spaceCanvas || !spaceCtx) return;
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (Math.abs(width - spaceSize.w) < 2 && Math.abs(height - spaceSize.h) < 2) return;
    spaceSize = { w: width, h: height, dpr: Math.min(window.devicePixelRatio || 1, 2) };
    dom.spaceCanvas.width = Math.round(width * spaceSize.dpr);
    dom.spaceCanvas.height = Math.round(height * spaceSize.dpr);
    spaceCtx.setTransform(spaceSize.dpr, 0, 0, spaceSize.dpr, 0, 0);
    buildAmbientStars();
  }

  function buildAmbientStars() {
    ambientStars = [];
    const count = Math.round(clamp((spaceSize.w * spaceSize.h) / 13000, 55, 145));
    for (let i = 0; i < count; i++) {
      ambientStars.push({
        x: Math.random() * spaceSize.w,
        y: Math.random() * spaceSize.h,
        r: Math.random() * 1.4 + .35,
        alpha: Math.random() * .55 + .2,
        phase: Math.random() * Math.PI * 2,
        speed: Math.random() * .6 + .2,
        drift: Math.random() * .12 + .02
      });
    }
  }

  function setupCanvases() {
    if (dom.gameCanvas) fleetCtx = dom.gameCanvas.getContext('2d');
    if (dom.spaceCanvas) spaceCtx = dom.spaceCanvas.getContext('2d');
    resizeFleetCanvas();
    resizeSpaceCanvas();
    if (window.ResizeObserver && dom.stage) {
      if (fleetResizeObserver) fleetResizeObserver.disconnect();
      fleetResizeObserver = new ResizeObserver(() => resizeFleetCanvas());
      fleetResizeObserver.observe(dom.stage);
    }
    window.addEventListener('resize', () => {
      resizeFleetCanvas();
      resizeSpaceCanvas();
    });
  }

  function spawnFleetBurst(x, y, crit) {
    if (!fleetCtx || state.settings.reducedMotion) return;
    const colors = crit ? ['#a4fbff', '#ffd36a', '#ffffff'] : ['#ffd36a', '#76e9ff', '#b6a2ff'];
    const amount = crit ? 16 : 9;
    for (let i = 0; i < amount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 24 + Math.random() * 92;
      fleetParticles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 25,
        life: .45 + Math.random() * .45,
        maxLife: .9,
        size: 1.2 + Math.random() * 2.4,
        color: colors[i % colors.length]
      });
    }
    if (fleetParticles.length > 100) fleetParticles = fleetParticles.slice(-100);
  }

  function drawAmbient(time) {
    if (!spaceCtx) return;
    const { w, h } = spaceSize;
    if (!w || !h) return;
    spaceCtx.clearRect(0, 0, w, h);
    const reduce = document.body.classList.contains('reduced-motion');
    ambientStars.forEach(star => {
      const twinkle = .65 + Math.sin(time * .0012 * star.speed + star.phase) * .35;
      const x = star.x + Math.sin(time * .00004 * star.speed + star.phase) * 12;
      const y = star.y + ((time * .001 * star.drift) % (h + 40));
      spaceCtx.beginPath();
      spaceCtx.fillStyle = 'rgba(180, 207, 255, ' + (star.alpha * twinkle) + ')';
      spaceCtx.arc(x, y > h ? y - h : y, star.r, 0, Math.PI * 2);
      spaceCtx.fill();
    });
    if (!reduce && (time % 13000) < 800) {
      const progress = ((time % 13000) / 800);
      const sx = w * .72 + progress * w * .18;
      const sy = h * .12 + progress * h * .2;
      const grd = spaceCtx.createLinearGradient(sx - 50, sy - 12, sx, sy);
      grd.addColorStop(0, 'rgba(121, 195, 255, 0)');
      grd.addColorStop(1, 'rgba(158, 215, 255, ' + (.45 * (1 - progress)) + ')');
      spaceCtx.strokeStyle = grd;
      spaceCtx.lineWidth = 1;
      spaceCtx.beginPath();
      spaceCtx.moveTo(sx - 50, sy - 12);
      spaceCtx.lineTo(sx, sy);
      spaceCtx.stroke();
    }
  }

  function drawPortal(ctx, w, h, time) {
    const x = w * .5;
    const y = h * .225;
    const radius = Math.min(w, h) * .13;
    const glow = ctx.createRadialGradient(x, y, 0, x, y, radius * 2.5);
    glow.addColorStop(0, 'rgba(111, 232, 255, .2)');
    glow.addColorStop(.38, 'rgba(92, 110, 255, .1)');
    glow.addColorStop(1, 'rgba(40, 38, 120, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - radius * 2.5, y - radius * 2.5, radius * 5, radius * 5);

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(time * .00013);
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.strokeStyle = i === 1 ? 'rgba(99, 226, 255, .19)' : 'rgba(139, 144, 255, .13)';
      ctx.lineWidth = 1;
      ctx.setLineDash(i === 2 ? [3, 9] : []);
      ctx.ellipse(0, 0, radius * (1 + i * .32), radius * (.32 + i * .1), 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = 'rgba(183, 241, 255, .13)';
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * .22, radius * .3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawShipShape(ctx, x, y, scale, angle, color, alpha, index) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.globalAlpha = alpha;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = Math.max(.7, scale * .22);
    // estela
    const trail = ctx.createLinearGradient(0, scale * 1.6, 0, -scale * 2.4);
    trail.addColorStop(0, color + '00');
    trail.addColorStop(.55, color + '55');
    trail.addColorStop(1, color);
    ctx.strokeStyle = trail;
    ctx.beginPath();
    ctx.moveTo(-scale * .16, scale * 1.3);
    ctx.lineTo(0, -scale * 2.3);
    ctx.lineTo(scale * .16, scale * 1.3);
    ctx.stroke();
    // silueta de nave
    ctx.fillStyle = color;
    ctx.beginPath();
    if (index > 5) {
      ctx.moveTo(0, -scale * 1.5);
      ctx.lineTo(scale * 1.15, scale * .75);
      ctx.lineTo(scale * .32, scale * .35);
      ctx.lineTo(0, scale * .8);
      ctx.lineTo(-scale * .32, scale * .35);
      ctx.lineTo(-scale * 1.15, scale * .75);
    } else {
      ctx.moveTo(0, -scale * 1.5);
      ctx.lineTo(scale * .72, scale * .8);
      ctx.lineTo(0, scale * .45);
      ctx.lineTo(-scale * .72, scale * .8);
    }
    ctx.closePath();
    ctx.fill();
    ctx.globalAlpha = alpha * .8;
    ctx.fillStyle = '#e9fdff';
    ctx.beginPath();
    ctx.arc(0, -scale * .15, Math.max(.6, scale * .2), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawFleet(time) {
    if (!fleetCtx) return;
    const { w, h } = fleetSize;
    if (!w || !h) return;
    const ctx = fleetCtx;
    const reduce = document.body.classList.contains('reduced-motion');
    ctx.clearRect(0, 0, w, h);
    drawPortal(ctx, w, h, time);

    // Pista orbital central
    const runway = ctx.createLinearGradient(0, h * .2, 0, h);
    runway.addColorStop(0, 'rgba(107, 145, 255, 0)');
    runway.addColorStop(.6, 'rgba(101, 139, 255, .045)');
    runway.addColorStop(1, 'rgba(101, 139, 255, .1)');
    ctx.fillStyle = runway;
    ctx.beginPath();
    ctx.moveTo(w * .36, h * .27);
    ctx.lineTo(w * .64, h * .27);
    ctx.lineTo(w * .88, h);
    ctx.lineTo(w * .12, h);
    ctx.closePath();
    ctx.fill();

    const units = [];
    SHIPS.forEach((ship, index) => {
      const count = generatorCount(ship.id);
      if (count <= 0) return;
      const visible = Math.min(12, Math.max(1, Math.ceil(count)));
      for (let k = 0; k < visible; k++) {
        const dir = index % 2 === 0 ? 1 : -1;
        const lane = (index - 3.5) / 7;
        const phase = k * .083 + index * .137;
        const speed = (.038 + index * .0035) * (reduce ? .12 : 1);
        const t = (time * .001 * speed + phase) % 1;
        const eased = t * t * (3 - 2 * t);
        const edge = (k % 2 ? 1 : -1) * (k / Math.max(visible, 1)) * .025;
        const startX = w * (.5 + lane * 1.03 + edge + Math.sin(phase * 9) * .018);
        const endX = w * (.5 + lane * .22 + Math.sin(t * Math.PI * 1.3 + index) * .012);
        const x = startX + (endX - startX) * eased + Math.sin(t * Math.PI * 2 + dir * phase) * w * .012;
        const y = h * 1.03 - (h * .81) * t;
        const nextX = startX + (endX - startX) * Math.min(1, eased + .018);
        const nextY = h * 1.03 - (h * .81) * Math.min(1, t + .012);
        const angle = Math.atan2(nextY - y, nextX - x) + Math.PI / 2;
        const scale = (2.6 + index * .55) * clamp(w / 700, .78, 1.35);
        const alpha = Math.min(1, t * 7) * (t > .91 ? (1 - t) * 11 : 1) * .9;
        units.push({ x, y, angle, scale, alpha, color: ship.color, index });
      }
    });
    units.sort((a, b) => a.y - b.y).forEach(unit => {
      drawShipShape(ctx, unit.x, unit.y, unit.scale, unit.angle, unit.color, unit.alpha, unit.index);
    });

    // Partículas de interacción
    if (!reduce) {
      fleetParticles.forEach(particle => {
        particle.x += particle.vx * .016;
        particle.y += particle.vy * .016;
        particle.vy += 60 * .016;
        particle.life -= .016;
        if (particle.life <= 0) return;
        ctx.globalAlpha = clamp(particle.life / particle.maxLife, 0, 1);
        ctx.fillStyle = particle.color;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        ctx.fill();
      });
      fleetParticles = fleetParticles.filter(particle => particle.life > 0);
      ctx.globalAlpha = 1;
    }

    // Pista de aterrizaje
    ctx.save();
    ctx.strokeStyle = 'rgba(139, 164, 255, .08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(w * .5, h * .87, w * .25, h * .075, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(w * .5, h * .87, w * .13, h * .033, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function renderVisuals(time) {
    if (document.hidden || adBusy) return;
    if (time - lastCanvasFrame < 33) return;
    lastCanvasFrame = time;
    drawAmbient(time);
    if (activeView === 'play') drawFleet(time);
  }

  /* ---------------------------------------------------------
     13. Bucle principal e inicio
     --------------------------------------------------------- */
  let lastFrame = 0;
  let lastUiPaint = 0;
  let lastUiCheck = 0;
  let lastSaveTick = 0;

  function productionTick(dt) {
    if (!state || !appReady || document.hidden || adBusy) return;
    const rate = getTotalRate();
    if (rate > 0) addCredits(rate * dt);
    state.stats.playSeconds = (Number(state.stats.playSeconds) || 0) + dt;
  }

  function loop(now) {
    if (!lastFrame) lastFrame = now;
    const dt = Math.min((now - lastFrame) / 1000, .5);
    lastFrame = now;
    if (!document.hidden && appReady) productionTick(dt);
    if (now - lastUiPaint > 240) {
      updateAllUI();
      lastUiPaint = now;
    }
    if (now - lastUiCheck > 1000) {
      checkPremiumExpiry();
      lastUiCheck = now;
    }
    if (now - lastSaveTick > SAVE_EVERY) {
      saveGame();
      lastSaveTick = now;
    }
    renderVisuals(now);
    window.requestAnimationFrame(loop);
  }

  function wait(ms) {
    return new Promise(resolve => window.setTimeout(resolve, ms));
  }

  function setupBackgroundEarnings() {
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        hiddenAt = nowMs();
        saveGame(true);
        return;
      }
      if (hiddenAt) {
        const away = Math.max(0, nowMs() - hiddenAt);
        hiddenAt = 0;
        lastFrame = performance.now();
        if (away > 30000 && appReady && !adBusy) {
          const seconds = Math.min(away / 1000, offlineCapHours() * 3600);
          const earned = getTotalRate() * seconds * offlineRate();
          if (earned > 0) {
            addCreditsRaw(earned, true);
            toast('Flota en segundo plano: +' + fmt(earned) + ' créditos.', 'success', 'moon', 4000);
            updateAllUI();
            saveGame(true);
          }
        }
      }
    });
  }

  async function startGame() {
    cacheDom();
    loadState();
    setupPokiDom();
    setupReducedMotion();
    buildFleetCards();
    buildSystemCards();
    buildConstellations();
    buildRewardTrack();
    buildSkinCards();
    buildBoostCards();
    buildPerks();
    buildFreebies();
    buildMissions();
    buildPremiumCompare();
    bindEvents();
    setupBackgroundEarnings();
    setBuyMode(1);
    updateAllUI(true);
    appReady = true;
    initPokiSdk();

    await wait(620);
    if (dom.bootStatus) dom.bootStatus.textContent = 'Órbita estable. Bienvenido a bordo.';
    await wait(140);
    dom.app.classList.remove('is-hidden');
    dom.boot.classList.add('is-done');
    if (window.Orbita3D && typeof window.Orbita3D.resize === 'function') {
      try { window.Orbita3D.resize(); } catch (error) { /* escena opcional */ }
    }
    markPokiLoadingFinished();
    if (hasEverPlayed && !offlineReport) pokiStartGameplay();
    setupCanvases();
    saveGame(true);
    lastFrame = performance.now();
    lastSaveTick = performance.now();
    window.requestAnimationFrame(loop);
    window.setTimeout(() => { if (dom.boot) dom.boot.remove(); }, 700);
    updateAllUI(true);
    if (offlineReport) {
      window.setTimeout(() => {
        showOfflineModal(offlineReport);
        offlineReport = null;
      }, 450);
    }
  }

  startGame().catch(error => {
    // El juego nunca debe quedarse en una pantalla negra por un fallo de UI.
    console.error('ORBITA init:', error);
    if (dom.bootStatus) dom.bootStatus.textContent = 'No se pudo iniciar. Recarga la página.';
  });

})();
