(() => {
  'use strict';

  const SETTINGS_KEY = 'xiuna.settings.v1';
  const REVIEWS_KEY = 'xiuna.reviews.v1';
  const RECORDS_KEY = 'xiuna.records.v1';
  const SESSION_KEY = 'xiuna.analysis.v1';
  const POSITION_KEY = 'xiuna.position.v1';
  const MY_REVIEWS_KEY = 'xiuna.myreviews.v1';
  const MAX_FILE_MB = 20;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const els = {
    topbar: $('.topbar'),
    backBtn: $('#backBtn'),
    settingsBtn: $('#settingsBtn'),
    tabbar: $('#tabbar'),
    main: $('#main'),
    viewHome: $('#view-home'),
    viewAnalyzing: $('#view-analyzing'),
    viewResult: $('#view-result'),
    viewVendors: $('#view-vendors'),
    viewVendor: $('#view-vendor'),
    viewReview: $('#view-review'),
    viewSuccess: $('#view-success'),
    viewRecords: $('#view-records'),
    sampleRow: $('#sampleRow'),
    quickCats: $('#quickCats'),
    homeVendors: $('#homeVendors'),
    homeVendorsTitle: $('#homeVendorsTitle'),
    locCard: $('#locCard'),
    locTitle: $('#locTitle'),
    locSub: $('#locSub'),
    locBtn: $('#locBtn'),
    scanImg: $('#scanImg'),
    scanMode: $('#scanMode'),
    scanTitle: $('#scanTitle'),
    scanSub: $('#scanSub'),
    vendorsSub: $('#vendorsSub'),
    vendorFilters: $('#vendorFilters'),
    vendorsNote: $('#vendorsNote'),
    vendorsLocBar: $('#vendorsLocBar'),
    vendorsLocText: $('#vendorsLocText'),
    vendorsLocBtn: $('#vendorsLocBtn'),
    vendorList: $('#vendorList'),
    recordsList: $('#recordsList'),
    categorySheet: $('#categorySheet'),
    categoryGrid: $('#categoryGrid'),
    categorySheetClose: $('#categorySheetClose'),
    settingsModal: $('#settingsModal'),
    settingsClose: $('#settingsClose'),
    settingsTitle: $('#settingsTitle'),
    modeBanner: $('#modeBanner'),
    presetRow: $('#presetRow'),
    aiBaseUrl: $('#aiBaseUrl'),
    aiModel: $('#aiModel'),
    aiKey: $('#aiKey'),
    saveAiBtn: $('#saveAiBtn'),
    clearAiBtn: $('#clearAiBtn'),
    lightbox: $('#lightbox'),
    lightboxImg: $('#lightboxImg'),
    lightboxClose: $('#lightboxClose'),
    toast: $('#toast'),
    fileInput: $('#fileInput'),
    uploadBtn: $('#uploadBtn')
  };

  const state = {
    currentRoute: 'home',
    photo: '',
    source: '',
    category: 'other',
    analysis: null,
    mode: 'demo',
    error: '',
    errorDetail: '',
    taskRunning: false,
    runToken: 0,
    ticker: null,
    reviewRating: 0,
    reviewTags: new Set(),
    pendingRecordId: '',
    overlayCount: 0,
    position: null,
    locStatus: 'idle',
    cloudReviews: [],
    cloudStatus: 'idle'
  };

  const ICONS = {
    shoe: '<path d="M3.5 16.5v-5c0-.5.4-.9.9-.8l2.2.4c.4.1.7.4.8.8l.3 1.1c.2.7.8 1.2 1.5 1.3l2 .3c1 .1 1.9.6 2.6 1.3l1.6 1.6c.4.4.6.9.6 1.4v.3H4.5a1 1 0 0 1-1-1z"/><path d="M3.5 18.6h13.5M7.2 12.9h1.2"/>',
    hanger: '<path d="M12 9.8V8.5a2 2 0 1 1 2-2"/><path d="M12 9.8 4.4 15c-.9.6-.4 2 .6 2h14c1 0 1.5-1.4.6-2L12 9.8z"/>',
    umbrella: '<path d="M3.2 12a8.8 8.8 0 0 1 17.6 0H3.2z"/><path d="M12 12v6.6a2.1 2.1 0 0 0 4.2 0M12 3.2V4.6"/>',
    bike: '<circle cx="6" cy="16.8" r="3.2"/><circle cx="18" cy="16.8" r="3.2"/><path d="M9 16.8h4.5l-2-6H9m4.5 6 3-6h2.2M8.5 10.8h4.8"/>',
    key: '<circle cx="8.2" cy="8.2" r="4.2"/><path d="M11.3 11.3 20 20M16.3 16.3l1.8-1.8M18.6 18.6l1.7-1.7"/>',
    tool: '<path d="M20.9 9.2a5.4 5.4 0 0 0-6.6 6.9l-5.7 5.7a1.9 1.9 0 0 0 2.7 2.7l5.7-5.7a5.4 5.4 0 0 0 6.9-6.6l-3.1 3.1-2.4-.6-.6-2.4 3.1-3.1z"/>',
    phone: '<path d="M5 3.3h3.1l1.9 4.8-2.4 1.4a13.1 13.1 0 0 0 6 6l1.4-2.4 4.8 1.9V19a2 2 0 0 1-2.2 2A17.3 17.3 0 0 1 3.1 5.5 2 2 0 0 1 5 3.3z"/>',
    chat: '<path d="M20.5 11.4c0 4-3.8 7.2-8.5 7.2-1 0-2-.2-2.9-.5L4 20l1.5-3.6a6.7 6.7 0 0 1-2-4.9C3.5 7.5 7.3 4.3 12 4.3s8.5 3.2 8.5 7.1z"/><path d="M8.5 11.3h.01M12 11.3h.01M15.5 11.3h.01"/>',
    pin: '<path d="M20 10c0 6-8 11-8 11S4 16 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.8"/>',
    clock: '<circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 1.8"/>',
    check: '<path d="M4.5 12.5l4.6 4.6L19.6 6.6"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    camera: '<path d="M4 8.5h3l1.6-2.2h6.8L17 8.5h3a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 20 19.5H4A1.5 1.5 0 0 1 2.5 18v-8A1.5 1.5 0 0 1 4 8.5z"/><circle cx="12" cy="13.6" r="4"/>',
    box: '<path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9z"/><path d="M4 7.5 12 12l8-4.5M12 12v9"/>',
    receipt: '<path d="M6 3.5h12v17l-2-1.4-2 1.4-2-1.4-2 1.4-2-1.4-2 1.4v-17z"/><path d="M9 8h6M9 12h6M9 16h3.5"/>',
    spark: '<path d="M12 3.2l1.6 4.9 4.9 1.6-4.9 1.6-1.6 4.9-1.6-4.9-4.9-1.6 4.9-1.6L12 3.2z"/><path d="M18.8 16.2l.7 2.1 2.1.7-2.1.7-.7 2.1-.7-2.1-2.1-.7 2.1-.7.7-2.1z"/>',
    shield: '<path d="M12 3l7 2.6v5.2c0 4.4-3 8.3-7 9.7-4-1.4-7-5.3-7-9.7V5.6L12 3z"/><path d="M9.2 11.8l1.9 1.9 3.8-3.9"/>',
    wechat: '<path d="M9.8 4.5c-3.6 0-6.5 2.4-6.5 5.4 0 1.7 1 3.2 2.5 4.2l-.6 2 2.3-1.2c.7.2 1.5.4 2.3.4"/><path d="M14.3 9.8c3.3 0 6 2.2 6 5 0 1.5-.9 2.9-2.3 3.8l.5 1.8-2.1-1.1c-.7.2-1.4.3-2.1.3-3.3 0-6-2.2-6-4.9s2.7-4.9 6-4.9z"/>'
  };

  const icon = (name, size = 18) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name] || ICONS.tool}</svg>`;

  const filledStar = (size = 16) =>
    `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.95 5.98 6.6.96-4.78 4.66 1.13 6.58L12 17.57l-5.9 3.11 1.13-6.58L2.45 9.44l6.6-.96L12 2.5z"/></svg>`;

  /* ---------- helpers ---------- */

  function esc(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
  }

  function loadJSON(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (e) {
      return fallback;
    }
  }

  function saveJSON(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) { /* 存不下就只留内存 */ }
  }

  function uid(prefix) {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function todayISO() {
    const d = new Date();
    const p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
  }

  function formatDate(value) {
    if (typeof value === 'number') {
      const d = new Date(value);
      return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
    }
    return String(value || '').replace(/-/g, '.');
  }

  function categoryById(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];
  }

  function catName(id) {
    return categoryById(id).name;
  }

  const CAT_ACTION = {
    shoe: '修鞋',
    clothing: '改衣',
    umbrella: '修伞',
    bike: '修车',
    lock: '开锁换锁',
    other: '小修'
  };

  function fmtDist(meters) {
    return meters < 1000 ? `${meters}m` : `${(meters / 1000).toFixed(1)}km`;
  }

  function walkMin(meters) {
    return Math.max(1, Math.round(meters / 68));
  }

  function toast(message) {
    els.toast.textContent = message;
    els.toast.classList.add('show');
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }

  function lockScroll() {
    state.overlayCount += 1;
    document.body.style.overflow = 'hidden';
  }

  function unlockScroll() {
    state.overlayCount = Math.max(0, state.overlayCount - 1);
    if (state.overlayCount === 0) document.body.style.overflow = '';
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      try {
        const area = document.createElement('textarea');
        area.value = text;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand('copy');
        area.remove();
        return ok;
      } catch (err) {
        return false;
      }
    }
  }

  /* ---------- settings ---------- */

  function getSettings() {
    const fallback = {
      preset: 'qwen',
      baseUrl: AI_PRESETS.qwen.baseUrl,
      model: AI_PRESETS.qwen.model,
      apiKey: ''
    };
    const saved = loadJSON(SETTINGS_KEY, null);
    if (!saved || typeof saved !== 'object') return fallback;
    return {
      preset: saved.preset || 'custom',
      baseUrl: saved.baseUrl || '',
      model: saved.model || '',
      apiKey: saved.apiKey || ''
    };
  }

  function aiEnabled() {
    const s = getSettings();
    return Boolean(s.apiKey && s.baseUrl && s.model);
  }

  /* ---------- data ---------- */

  function vendorById(id) {
    return VENDORS.find((v) => v.id === id) || null;
  }

  function getUserReviews() {
    const list = loadJSON(REVIEWS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveUserReviews(list) {
    saveJSON(REVIEWS_KEY, list);
  }

  function allReviewsFor(vendorId) {
    const mineIds = getMyReviewIds();
    const cloud = state.cloudReviews
      .filter((r) => r.vendorId === vendorId)
      .map((r) => (mineIds.has(r.id) ? Object.assign({}, r, { mine: true }) : r));
    const cloudIds = new Set(cloud.map((r) => r.id));
    const local = getUserReviews().filter((r) => r.vendorId === vendorId && !cloudIds.has(r.id));
    return cloud.concat(local);
  }

  function ratingInfo(vendorId) {
    const reviews = allReviewsFor(vendorId);
    if (!reviews.length) return { avg: 0, count: 0 };
    const sum = reviews.reduce((acc, r) => acc + Number(r.rating || 0), 0);
    return { avg: sum / reviews.length, count: reviews.length };
  }

  function reviewTime(review) {
    if (typeof review.date === 'number') return review.date;
    const parsed = Date.parse(review.date);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  /* ---------- supabase: shared reviews ---------- */

  function cloudEnabled() {
    return Boolean(window.XIUNA_SUPABASE_URL && window.XIUNA_SUPABASE_ANON_KEY);
  }

  function cloudUrl(path) {
    return String(window.XIUNA_SUPABASE_URL).replace(/\/+$/, '') + path;
  }

  function cloudHeaders(extra) {
    const key = String(window.XIUNA_SUPABASE_ANON_KEY);
    const headers = {
      apikey: key,
      'Content-Type': 'application/json'
    };
    if (key.split('.').length === 3) headers.Authorization = 'Bearer ' + key;
    return Object.assign(headers, extra || {});
  }

  function getMyReviewIds() {
    try {
      const list = JSON.parse(localStorage.getItem(MY_REVIEWS_KEY) || '[]');
      return new Set(Array.isArray(list) ? list : []);
    } catch (e) {
      return new Set();
    }
  }

  function rememberMyReview(id) {
    const ids = getMyReviewIds();
    ids.add(id);
    saveJSON(MY_REVIEWS_KEY, Array.from(ids));
  }

  function normalizeCloudReview(row) {
    if (!row || !row.id || !row.vendor_id) return null;
    return {
      id: row.id,
      vendorId: row.vendor_id,
      name: row.name || '匿名邻居',
      rating: Math.max(1, Math.min(5, Number(row.rating) || 0)),
      date: row.created_at ? new Date(row.created_at).getTime() : Date.now(),
      text: row.text || '',
      tags: Array.isArray(row.tags) ? row.tags : [],
      cost: row.cost == null ? '' : row.cost,
      mine: false
    };
  }

  function loadCloudReviews() {
    if (!cloudEnabled()) {
      state.cloudStatus = 'disabled';
      return Promise.resolve();
    }
    state.cloudStatus = 'loading';
    return fetch(cloudUrl('/rest/v1/reviews?select=id,vendor_id,name,rating,text,tags,cost,created_at&order=created_at.desc&limit=1000'), {
      headers: cloudHeaders()
    })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((rows) => {
        state.cloudReviews = (Array.isArray(rows) ? rows : []).map(normalizeCloudReview).filter(Boolean);
        state.cloudStatus = 'ready';
        refreshReviewViews();
      })
      .catch(() => {
        state.cloudReviews = [];
        state.cloudStatus = 'error';
        refreshReviewViews();
      });
  }

  function postCloudReview(payload) {
    return fetch(cloudUrl('/rest/v1/reviews'), {
      method: 'POST',
      headers: cloudHeaders({ Prefer: 'return=representation' }),
      body: JSON.stringify(payload)
    })
      .then((res) => {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then((rows) => {
        const review = normalizeCloudReview(Array.isArray(rows) ? rows[0] : rows);
        if (!review) throw new Error('bad response');
        rememberMyReview(review.id);
        state.cloudReviews.unshift(review);
        return review;
      });
  }

  function findReviewById(id) {
    const cloud = state.cloudReviews.find((r) => r.id === id);
    if (cloud) {
      return Object.assign({}, cloud, { mine: getMyReviewIds().has(id) });
    }
    return getUserReviews().find((r) => r.id === id) || null;
  }

  function refreshReviewViews() {
    if (state.currentRoute === 'home') renderHome();
    else if (state.currentRoute === 'vendors') renderVendors(parseHash().params);
    else if (state.currentRoute === 'vendor') renderVendor(parseHash().parts[1]);
  }

  function distanceMeters(a, b) {
    const R = 6371000;
    const rad = (deg) => deg * Math.PI / 180;
    const dLat = rad(b[1] - a[1]);
    const dLng = rad(b[0] - a[0]);
    const h = Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a[1])) * Math.cos(rad(b[1])) * Math.sin(dLng / 2) ** 2;
    return Math.round(2 * R * Math.asin(Math.sqrt(h)));
  }

  function distanceTo(vendor) {
    if (!state.position || !vendor.coord) return null;
    return distanceMeters([state.position.lng, state.position.lat], vendor.coord);
  }

  /* ---------- amap: public POI rating ---------- */

  const AMAP_CACHE_KEY = 'xiuna.amap.v1';
  const AMAP_TTL = 7 * 24 * 60 * 60 * 1000;

  let amapLoader = null;

  function loadAmap() {
    if (amapLoader) return amapLoader;
    amapLoader = new Promise((resolve, reject) => {
      const key = window.XIUNA_AMAP_KEY;
      const securityJsCode = window.XIUNA_AMAP_SECURITY;
      if (!key || !securityJsCode) {
        reject(new Error('amap config missing'));
        return;
      }
      window._AMapSecurityConfig = { securityJsCode };
      const script = document.createElement('script');
      script.src = `https://webapi.amap.com/maps?v=2.0&key=${encodeURIComponent(key)}&plugin=AMap.PlaceSearch`;
      script.async = true;
      script.onload = () => {
        if (window.AMap && window.AMap.PlaceSearch) resolve(window.AMap);
        else reject(new Error('AMap unavailable'));
      };
      script.onerror = () => reject(new Error('AMap load failed'));
      document.head.appendChild(script);
    }).catch((err) => {
      amapLoader = null;
      throw err;
    });
    return amapLoader;
  }

  function wgs84ToGcj02(lng, lat) {
    const PI = Math.PI;
    const a = 6378245.0;
    const ee = 0.00669342162296594323;
    if (lng < 72.004 || lng > 137.8347 || lat < 0.8293 || lat > 55.8271) return [lng, lat];
    const transformLat = (x, y) => {
      let ret = -100.0 + 2.0 * x + 3.0 * y + 0.2 * y * y + 0.1 * x * y + 0.2 * Math.sqrt(Math.abs(x));
      ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
      ret += (20.0 * Math.sin(y * PI) + 40.0 * Math.sin(y / 3.0 * PI)) * 2.0 / 3.0;
      ret += (160.0 * Math.sin(y / 12.0 * PI) + 320 * Math.sin(y * PI / 30.0)) * 2.0 / 3.0;
      return ret;
    };
    const transformLng = (x, y) => {
      let ret = 300.0 + x + 2.0 * y + 0.1 * x * x + 0.1 * x * y + 0.1 * Math.sqrt(Math.abs(x));
      ret += (20.0 * Math.sin(6.0 * x * PI) + 20.0 * Math.sin(2.0 * x * PI)) * 2.0 / 3.0;
      ret += (20.0 * Math.sin(x * PI) + 40.0 * Math.sin(x / 3.0 * PI)) * 2.0 / 3.0;
      ret += (150.0 * Math.sin(x / 12.0 * PI) + 300.0 * Math.sin(x / 30.0 * PI)) * 2.0 / 3.0;
      return ret;
    };
    let dLat = transformLat(lng - 105.0, lat - 35.0);
    let dLng = transformLng(lng - 105.0, lat - 35.0);
    const radLat = lat / 180.0 * PI;
    let magic = Math.sin(radLat);
    magic = 1 - ee * magic * magic;
    const sqrtMagic = Math.sqrt(magic);
    dLat = (dLat * 180.0) / ((a * (1 - ee)) / (magic * sqrtMagic) * PI);
    dLng = (dLng * 180.0) / (a / sqrtMagic * Math.cos(radLat) * PI);
    return [lng + dLng, lat + dLat];
  }

  function parseAmapLocation(loc) {
    if (loc && typeof loc === 'object' && Number.isFinite(Number(loc.lng)) && Number.isFinite(Number(loc.lat))) {
      return [Number(loc.lng), Number(loc.lat)];
    }
    const m = String(loc || '').match(/^([\d.]+),([\d.]+)$/);
    return m ? [Number(m[1]), Number(m[2])] : null;
  }

  function amapLocationString(loc) {
    const pair = parseAmapLocation(loc);
    return pair ? `${pair[0]},${pair[1]}` : '';
  }

  function readAmapCache() {
    try {
      const data = JSON.parse(localStorage.getItem(AMAP_CACHE_KEY) || '{}');
      return data && typeof data === 'object' ? data : {};
    } catch (e) {
      return {};
    }
  }

  function writeAmapCache(cache) {
    try {
      localStorage.setItem(AMAP_CACHE_KEY, JSON.stringify(cache));
    } catch (e) { /* 容量满或隐私模式，忽略 */ }
  }

  function amapCacheGet(vendorId) {
    const hit = readAmapCache()[vendorId];
    if (!hit || Date.now() - hit.t > AMAP_TTL) return undefined;
    return hit.d;
  }

  function amapCacheSet(vendorId, data) {
    const cache = readAmapCache();
    cache[vendorId] = { t: Date.now(), d: data };
    writeAmapCache(cache);
  }

  function fetchAmapPoi(vendor) {
    const cached = amapCacheGet(vendor.id);
    if (cached !== undefined) return Promise.resolve(cached);
    return loadAmap().then((AMap) => new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error('amap timeout')), 10000);
      const search = new AMap.PlaceSearch({
        city: '上海',
        citylimit: true,
        pageSize: 10,
        extensions: 'all'
      });
      search.search(vendor.name, (status, result) => {
        clearTimeout(timer);
        if (status !== 'complete' || !result || !result.poiList || !result.poiList.pois) {
          resolve(null);
          return;
        }
        const anchor = vendor.coord ? wgs84ToGcj02(vendor.coord[0], vendor.coord[1]) : null;
        const vendorName = String(vendor.name || '').replace(/\s+/g, '');
        let best = null;
        let bestDist = Infinity;
        result.poiList.pois.forEach((poi) => {
          const loc = parseAmapLocation(poi.location);
          if (!loc || !anchor) return;
          const dist = distanceMeters(anchor, loc);
          if (dist > 1200) return;
          const poiName = String(poi.name || '').replace(/\s+/g, '');
          if (!poiName || !poiName.includes(vendorName)) return;
          if (dist < bestDist) {
            best = poi;
            bestDist = dist;
          }
        });
        if (!best) {
          resolve(null);
          return;
        }
        const rawRating = best.rating != null ? best.rating : (best.biz_ext ? best.biz_ext.rating : null);
        const ratingNum = Number(rawRating);
        resolve({
          name: best.name || '',
          rating: Number.isFinite(ratingNum) && ratingNum > 0 ? Math.round(ratingNum * 10) / 10 : null,
          location: amapLocationString(best.location)
        });
      });
    })).then((data) => {
      amapCacheSet(vendor.id, data);
      return data;
    });
  }

  function amapMarkerUrl(vendor, data) {
    if (data && data.location) {
      return `https://uri.amap.com/marker?position=${encodeURIComponent(data.location)}&name=${encodeURIComponent(vendor.name)}&src=xiuna&callnative=1`;
    }
    return `https://uri.amap.com/search?keyword=${encodeURIComponent(vendor.mapQuery || vendor.name)}&city=${encodeURIComponent('上海')}&src=xiuna&callnative=1`;
  }

  function hydrateAmapBadge(vendor, slot) {
    if (!slot) return;
    fetchAmapPoi(vendor).then((data) => {
      if (!slot.isConnected) return;
      if (!data) {
        slot.hidden = false;
        slot.innerHTML = '<span class="amap-miss">高德地图没搜到这家店</span>';
        return;
      }
      if (data.rating == null) {
        slot.hidden = false;
        slot.innerHTML = `<a class="amap-miss" href="${esc(amapMarkerUrl(vendor, data))}" target="_blank" rel="noopener">高德已收录 · 暂无评分</a>`;
        return;
      }
      slot.hidden = false;
      slot.innerHTML = `<a class="amap-badge" href="${esc(amapMarkerUrl(vendor, data))}" target="_blank" rel="noopener">${icon('pin', 13)}高德评分 ★ ${data.rating.toFixed(1)} · 在高德看</a>`;
    }).catch(() => {
      if (!slot.isConnected) return;
      slot.hidden = false;
      slot.innerHTML = '<span class="amap-miss">高德评分暂时没查到</span>';
    });
  }

  function hydrateAmapList(list) {
    list.forEach((vendor) => {
      const slot = $(`.amap-inline[data-amap="${vendor.id}"]`, els.vendorList);
      if (!slot) return;
      fetchAmapPoi(vendor).then((data) => {
        if (!slot.isConnected || !data || data.rating == null) return;
        slot.hidden = false;
        slot.innerHTML = `<a class="amap-inline-link" href="${esc(amapMarkerUrl(vendor, data))}" target="_blank" rel="noopener">${icon('pin', 12)}高德 ★ ${data.rating.toFixed(1)}</a>`;
      }).catch(() => {});
    });
  }

  function starString(value) {
    const n = Math.max(0, Math.min(5, Math.round(value)));
    return '★'.repeat(n) + '☆'.repeat(5 - n);
  }

  function openInfo(vendor) {
    if (!vendor.ranges) return { text: '电话确认', cls: 'unknown' };
    const now = new Date();
    const minutes = now.getHours() * 60 + now.getMinutes();
    const open = vendor.ranges.some(([start, end]) => minutes >= start && minutes < end);
    return open ? { text: '营业中', cls: '' } : { text: '已打烊', cls: 'closed' };
  }

  function matchedTags(vendor, category) {
    const wanted = CATEGORY_TAGS[category] || [];
    return vendor.tags.filter((tag) => wanted.includes(tag));
  }

  function rankVendors(category) {
    const byDistanceThenTags = (a, b) => {
      const da = distanceTo(a);
      const db = distanceTo(b);
      if (da != null && db != null && da !== db) return da - db;
      const tagDiff = b.tags.length - a.tags.length;
      if (tagDiff) return tagDiff;
      return a.name.localeCompare(b.name, 'zh-Hans-CN');
    };
    const list = [...VENDORS];
    if (!category) {
      return list.sort(byDistanceThenTags);
    }
    if (category === 'other') {
      return list.sort((a, b) => {
        const boostA = a.tags.includes('能修的多') ? 1 : 0;
        const boostB = b.tags.includes('能修的多') ? 1 : 0;
        if (boostA !== boostB) return boostB - boostA;
        return byDistanceThenTags(a, b);
      });
    }
    const matched = list.filter((v) => matchedTags(v, category).length > 0);
    const pool = matched.length ? matched : list;
    return pool.sort((a, b) => {
      const matchDiff = matchedTags(b, category).length - matchedTags(a, category).length;
      if (matchDiff !== 0) return matchDiff;
      return byDistanceThenTags(a, b);
    });
  }

  function getRecords() {
    const list = loadJSON(RECORDS_KEY, []);
    return Array.isArray(list) ? list : [];
  }

  function saveRecords(list) {
    saveJSON(RECORDS_KEY, list);
  }

  function latestRecordForVendor(vendorId) {
    return getRecords()
      .filter((r) => r.vendorId === vendorId)
      .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0] || null;
  }

  function trackContact(vendorId) {
    const list = getRecords();
    const existing = list.find((r) => r.vendorId === vendorId && r.status !== 'reviewed');
    if (!existing) {
      list.push({
        id: uid('r'),
        vendorId,
        item: state.analysis && state.analysis.item ? state.analysis.item : '到店咨询',
        status: 'contacted',
        createdAt: Date.now()
      });
      saveRecords(list);
    }
    toast('已记下这次联系，修好后回来点一下');
    setTimeout(() => {
      if (state.currentRoute === 'vendor') renderVendor(vendorId);
    }, 80);
  }

  function markDone(recordId) {
    const list = getRecords();
    const record = list.find((r) => r.id === recordId);
    if (!record) return;
    record.status = 'done';
    record.doneAt = Date.now();
    saveRecords(list);
    toast('已标记修好，给师傅留个评价吧');
    renderRoute(true);
  }

  /* ---------- analysis ---------- */

  function demoFor(category) {
    const base = DEMO_ANALYSES[category] || DEMO_ANALYSES.other;
    const vendorCategory = base.tags && base.tags.length ? category : 'other';
    return {
      item: base.item,
      headline: base.headline,
      canFix: base.canFix,
      priceMin: base.priceMin,
      priceMax: base.priceMax,
      confidence: base.confidence,
      advice: base.advice,
      tags: base.tags.slice(),
      category: vendorCategory
    };
  }

  function persistAnalysis() {
    const data = {
      photo: state.photo,
      source: state.source,
      category: state.category,
      analysis: state.analysis,
      mode: state.mode,
      error: state.error,
      errorDetail: state.errorDetail
    };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(data));
    } catch (e) {
      try {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify({ ...data, photo: '' }));
      } catch (err) { /* ignore */ }
    }
  }

  function restoreAnalysis() {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!data || (!data.analysis && !data.error)) return;
      state.photo = data.photo || '';
      state.source = data.source || '';
      state.category = data.category || 'other';
      state.analysis = data.analysis || null;
      state.mode = data.mode || 'demo';
      state.error = data.error || '';
      state.errorDetail = data.errorDetail || '';
    } catch (e) { /* ignore */ }
  }

  function beginAnalysis(category) {
    state.runToken += 1;
    state.taskRunning = false;
    clearInterval(state.ticker);
    state.category = category || 'other';
    state.analysis = null;
    state.error = '';
    state.errorDetail = '';
    state.mode = aiEnabled() ? 'ai' : 'demo';
    persistAnalysis();
    if (state.currentRoute === 'analyzing') {
      renderAnalyzing();
      window.scrollTo(0, 0);
    } else {
      location.hash = '#/analyzing';
    }
  }

  function renderAnalyzing() {
    if (!state.photo) {
      location.replace('#/home');
      return;
    }
    els.scanImg.src = state.photo;
    els.scanMode.textContent = state.mode === 'ai' ? 'AI 模型识别' : '演示识别';
    els.scanTitle.textContent = '正在看清楚…';
    els.scanSub.textContent = '先认物品，再判断能不能修。';
    runAnalysisTask(state.runToken);
  }

  function startTicker() {
    clearInterval(state.ticker);
    const lines = state.mode === 'ai'
      ? [
          ['正在看清楚…', '先认物品，再判断能不能修。'],
          ['正在对照师傅的经验…', '看看这种损坏常见不常见。'],
          ['正在估算价格…', '按社区小修的常见范围估个价。']
        ]
      : [
          ['正在看清楚…', '演示模式：按你选的类目给建议。'],
          ['正在判断能不能修…', '想了想修鞋摊和裁缝店的常见做法。'],
          ['正在估算价格…', '按社区小修的常见范围估个价。']
        ];
    let index = 0;
    state.ticker = setInterval(() => {
      index = (index + 1) % lines.length;
      els.scanTitle.textContent = lines[index][0];
      els.scanSub.textContent = lines[index][1];
    }, 1000);
  }

  async function runAnalysisTask(token) {
    if (state.taskRunning) return;
    state.taskRunning = true;
    startTicker();
    try {
      if (state.mode === 'ai') {
        const dataUrl = await toDataURL(state.photo);
        const result = await requestVision(dataUrl);
        if (token !== state.runToken) return;
        state.analysis = result;
        state.category = result.category || 'other';
      } else {
        await wait(1900 + Math.random() * 600);
        if (token !== state.runToken) return;
        state.analysis = demoFor(state.category);
      }
    } catch (err) {
      if (token !== state.runToken) return;
      state.error = err && err.message ? err.message : '识别没有成功。';
      state.errorDetail = err && err.detail ? err.detail : '';
    } finally {
      clearInterval(state.ticker);
      state.ticker = null;
      state.taskRunning = false;
      persistAnalysis();
      if (token !== state.runToken) return;
      if (state.currentRoute !== 'analyzing') return;
      location.replace('#/result');
    }
  }

  function toDataURL(src) {
    if (!src) return Promise.reject(new Error('没有照片。'));
    if (src.startsWith('data:')) return Promise.resolve(src);
    return fetch(src)
      .then((res) => res.blob())
      .then((blob) => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('照片读取失败。'));
        reader.readAsDataURL(blob);
      }));
  }

  function extractJSON(text) {
    const cleaned = String(text || '').replace(/```(?:json)?/gi, '').trim();
    const start = cleaned.indexOf('{');
    const end = cleaned.lastIndexOf('}');
    if (start === -1 || end === -1 || end <= start) throw new Error('模型没有返回可读的结果。');
    return JSON.parse(cleaned.slice(start, end + 1));
  }

  function numberOrNull(value) {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 ? Math.round(n) : null;
  }

  function normalizeAI(raw) {
    const allow = CATEGORIES.map((c) => c.id);
    const category = allow.includes(raw.category) ? raw.category : 'other';
    let min = numberOrNull(raw.priceMin);
    let max = numberOrNull(raw.priceMax);
    if (min != null && max != null && min > max) { const tmp = min; min = max; max = tmp; }
    const tags = Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
      : [];
    const merged = Array.from(new Set([...tags, ...(CATEGORY_TAGS[category] || [])])).slice(0, 6);
    return {
      item: String(raw.item || '这件物品').slice(0, 40),
      headline: String(raw.summary || raw.headline || '先听听师傅怎么说').slice(0, 90),
      canFix: raw.canFix === true ? true : raw.canFix === false ? false : null,
      priceMin: min,
      priceMax: max,
      confidence: Math.max(0, Math.min(1, Number(raw.confidence) || 0.7)),
      advice: String(raw.advice || '带上实物，先打电话描述一下损坏情况。').slice(0, 500),
      tags: merged,
      category
    };
  }

  async function requestVision(dataUrl) {
    const settings = getSettings();
    if (!settings.apiKey || !settings.baseUrl || !settings.model) {
      throw new Error('还没有配置 AI 模型。');
    }
    const url = `${settings.baseUrl.replace(/\/+$/, '')}/chat/completions`;
    const prompt = [
      '请识别这张照片里的物品和损坏情况，从社区小修师傅的角度判断能不能修，并给出人民币价格区间。',
      '如果照片里看不出明显损坏，canFix 用 null，并在 advice 里说明要先问师傅什么。',
      'category 只能取以下之一：shoe（鞋）, clothing（衣服/箱包/拉链）, umbrella（雨伞）, bike（自行车/电瓶车）, lock（门锁/钥匙）, other（其他）。',
      'tags 尽量从这些词里选：修鞋, 换鞋底, 缝纫, 改衣, 拉链, 裤脚, 修伞, 修车, 补胎, 换电瓶, 开锁, 换锁芯, 配钥匙。',
      '只输出一个 JSON 对象，不要 markdown，不要解释。格式：',
      '{"item":"物品名","category":"shoe","canFix":true,"confidence":0.85,"priceMin":10,"priceMax":35,"summary":"一句话结论","advice":"给普通人的维修建议，80字以内","tags":["修鞋"]}'
    ].join('\n');

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 45000);
    let response;
    try {
      response = await fetch(url, {
        method: 'POST',
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${settings.apiKey}`
        },
        body: JSON.stringify({
          model: settings.model,
          temperature: 0.2,
          max_tokens: 800,
          messages: [
            {
              role: 'system',
              content: '你是上海社区便民维修点的老师傅，说话实在，不乱保证，只输出 JSON。'
            },
            {
              role: 'user',
              content: [
                { type: 'text', text: prompt },
                { type: 'image_url', image_url: { url: dataUrl } }
              ]
            }
          ]
        })
      });
    } catch (err) {
      if (err && err.name === 'AbortError') {
        const e = new Error('模型响应超时（45 秒）。项目演示可以先改用演示识别。');
        e.detail = 'AbortError';
        throw e;
      }
      const e = new Error('浏览器没能连上模型，可能是跨域（CORS）限制或网络不通。');
      e.detail = String(err && err.message ? err.message : err);
      throw e;
    } finally {
      clearTimeout(timer);
    }

    if (!response.ok) {
      let body = '';
      try { body = await response.text(); } catch (e) { /* ignore */ }
      let message = `模型接口返回 ${response.status}。`;
      if (response.status === 401 || response.status === 403) message = 'API Key 不对，或者这个 Key 没有调用该模型的权限。';
      if (response.status === 429) message = '模型额度或请求次数用完了，换个 Key 或稍后再试。';
      if (response.status >= 500) message = '模型服务暂时不可用，稍后再试。';
      const error = new Error(message);
      error.detail = body.slice(0, 400);
      throw error;
    }

    const data = await response.json();
    let content = data && data.choices && data.choices[0] && data.choices[0].message
      ? data.choices[0].message.content
      : '';
    if (Array.isArray(content)) {
      content = content.map((part) => (typeof part === 'string' ? part : part.text || '')).join('');
    }
    if (!content) throw new Error('模型返回了空内容。');
    try {
      return normalizeAI(extractJSON(content));
    } catch (err) {
      const error = new Error('模型返回的格式不对，没法解析成维修建议。');
      error.detail = String(content).slice(0, 400);
      throw error;
    }
  }

  /* ---------- media ---------- */

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith('image/')) {
        reject(new Error('请选择一张图片。'));
        return;
      }
      if (file.size > MAX_FILE_MB * 1024 * 1024) {
        reject(new Error(`照片太大了，请选 ${MAX_FILE_MB}MB 以内的。`));
        return;
      }
      const objectUrl = URL.createObjectURL(file);
      const image = new Image();
      image.onload = () => {
        try {
          const max = 1280;
          const scale = Math.min(1, max / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const ctx = canvas.getContext('2d');
          ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
          URL.revokeObjectURL(objectUrl);
          resolve(canvas.toDataURL('image/jpeg', 0.82));
        } catch (err) {
          URL.revokeObjectURL(objectUrl);
          reject(new Error('照片处理失败，换一张试试。'));
        }
      };
      image.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        reject(new Error('这张图片读不出来，换一张试试。'));
      };
      image.src = objectUrl;
    });
  }

  async function handlePickedFile(file) {
    try {
      const dataUrl = await compressImage(file);
      state.photo = dataUrl;
      state.source = 'upload';
      if (aiEnabled()) {
        beginAnalysis('other');
      } else {
        openCategorySheet();
      }
    } catch (err) {
      toast(err.message || '照片没有处理成功。');
    } finally {
      els.fileInput.value = '';
    }
  }

  function chooseSample(sampleId) {
    const sample = SAMPLES.find((s) => s.id === sampleId);
    if (!sample) return;
    state.photo = sample.img;
    state.source = sample.id;
    beginAnalysis(sample.category);
  }

  /* ---------- overlays ---------- */

  function openCategorySheet() {
    if (!els.categorySheet.hidden) return;
    els.categorySheet.hidden = false;
    lockScroll();
  }

  function closeCategorySheet(clearPending = true) {
    if (els.categorySheet.hidden) return;
    els.categorySheet.hidden = true;
    unlockScroll();
    if (clearPending && !state.analysis) {
      state.photo = '';
      state.source = '';
    }
  }

  function updateModeBanner() {
    const s = getSettings();
    if (s.apiKey && s.baseUrl && s.model) {
      let host = s.baseUrl;
      try { host = new URL(s.baseUrl).host; } catch (e) { /* keep */ }
      els.modeBanner.innerHTML = `<strong>当前：AI 模型识别</strong><br>拍照后会把压缩后的照片发到 ${esc(host)}，模型：${esc(s.model)}。`;
    } else {
      els.modeBanner.innerHTML = '<strong>当前：演示识别</strong><br>不填 Key 也能走完全流程，只是需要手动选一下物品类目，不会假装看懂了照片。';
    }
  }

  function currentPresetFor(settings) {
    const found = Object.keys(AI_PRESETS).find((key) => {
      const preset = AI_PRESETS[key];
      return preset.baseUrl && preset.baseUrl === settings.baseUrl;
    });
    return found || 'custom';
  }

  function renderPresetRow(activeKey) {
    els.presetRow.innerHTML = Object.keys(AI_PRESETS).map((key) => {
      const preset = AI_PRESETS[key];
      return `<button type="button" class="preset-btn ${key === activeKey ? 'on' : ''}" data-preset="${key}">${esc(preset.label)}</button>`;
    }).join('');
    $$('.preset-btn', els.presetRow).forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = AI_PRESETS[btn.dataset.preset];
        $$('.preset-btn', els.presetRow).forEach((b) => b.classList.toggle('on', b === btn));
        if (btn.dataset.preset !== 'custom') {
          els.aiBaseUrl.value = preset.baseUrl;
          els.aiModel.value = preset.model;
        }
      });
    });
  }

  function openSettings() {
    if (!els.settingsModal.hidden) return;
    const settings = getSettings();
    els.aiBaseUrl.value = settings.baseUrl;
    els.aiModel.value = settings.model;
    els.aiKey.value = settings.apiKey;
    renderPresetRow(currentPresetFor(settings));
    updateModeBanner();
    els.settingsModal.hidden = false;
    lockScroll();
    setTimeout(() => els.aiBaseUrl.focus(), 80);
  }

  function closeSettings() {
    if (els.settingsModal.hidden) return;
    els.settingsModal.hidden = true;
    unlockScroll();
  }

  function saveSettings() {
    const baseUrl = els.aiBaseUrl.value.trim().replace(/\/+$/, '');
    const model = els.aiModel.value.trim();
    const apiKey = els.aiKey.value.trim();
    const activePreset = $('.preset-btn.on', els.presetRow);
    const preset = activePreset ? activePreset.dataset.preset : 'custom';

    if (apiKey) {
      if (!baseUrl || !model) {
        toast('填了 Key 的话，API 地址和模型名也要填。');
        return;
      }
      try {
        const parsed = new URL(baseUrl);
        if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('bad');
      } catch (e) {
        toast('API 地址要是完整的 http(s) 地址。');
        return;
      }
    }

    saveJSON(SETTINGS_KEY, { preset, baseUrl, model, apiKey });
    updateModeBanner();
    closeSettings();
    toast(apiKey ? '已保存，下次拍照会用模型识别' : '已保存，继续使用演示识别');
  }

  function clearSettings() {
    els.aiBaseUrl.value = AI_PRESETS.qwen.baseUrl;
    els.aiModel.value = AI_PRESETS.qwen.model;
    els.aiKey.value = '';
    renderPresetRow('qwen');
    saveJSON(SETTINGS_KEY, { preset: 'qwen', baseUrl: AI_PRESETS.qwen.baseUrl, model: AI_PRESETS.qwen.model, apiKey: '' });
    updateModeBanner();
    toast('已清除 API Key，回到演示识别');
  }

  function openLightbox(src, alt) {
    if (!src) return;
    els.lightboxImg.src = src;
    els.lightboxImg.alt = alt || '';
    els.lightbox.hidden = false;
    lockScroll();
  }

  function closeLightbox() {
    if (els.lightbox.hidden) return;
    els.lightbox.hidden = true;
    els.lightboxImg.src = '';
    unlockScroll();
  }

  function closeAllOverlays() {
    if (!els.categorySheet.hidden) closeCategorySheet(false);
    if (!els.settingsModal.hidden) closeSettings();
    if (!els.lightbox.hidden) closeLightbox();
  }

  /* ---------- render: home ---------- */

  function renderHome() {
    els.sampleRow.innerHTML = SAMPLES.map((s) => `
      <button class="sample-card" type="button" data-sample="${s.id}">
        <img src="${esc(s.img)}" alt="${esc(s.label)}" loading="lazy">
        <span>${esc(s.label)}</span>
      </button>
    `).join('');
    $$('.sample-card', els.sampleRow).forEach((btn) => {
      btn.addEventListener('click', () => chooseSample(btn.dataset.sample));
    });

    els.quickCats.innerHTML = CATEGORIES.filter((c) => c.id !== 'other').map((c) => `
      <a class="chip" href="#/vendors?cat=${c.id}">${icon(c.icon, 15)}${esc(c.name)}</a>
    `).join('');

    if (els.homeVendorsTitle) {
      els.homeVendorsTitle.textContent = state.position ? '离你近的便民点' : '便民服务点';
    }
    const closest = [...VENDORS].sort((a, b) => {
      const da = distanceTo(a);
      const db = distanceTo(b);
      if (da != null && db != null && da !== db) return da - db;
      return b.tags.length - a.tags.length;
    }).slice(0, 3);
    els.homeVendors.innerHTML = closest.map((v) => {
      const open = openInfo(v);
      const rating = ratingInfo(v.id);
      const dist = distanceTo(v);
      return `
        <a class="mini-card" href="#/vendor/${v.id}">
          <div class="mini-thumb"><img src="${esc(v.photo)}" alt="${esc(v.name)}" loading="lazy"></div>
          <div class="mini-info">
            <h3>${esc(v.name)}</h3>
            <div class="mini-meta">
              ${rating.count
                ? `<span class="star-score">★ ${rating.avg.toFixed(1)}</span><span>${rating.count} 条评价</span>`
                : '<span class="no-score">暂无评价</span>'}
              ${dist != null ? `<span>${fmtDist(dist)}</span>` : ''}
              <span>${esc(open.text)}</span>
            </div>
          </div>
          <div class="mini-arrow">${icon('arrow', 16)}</div>
        </a>
      `;
    }).join('');
    renderLocationCard();
  }

  /* ---------- location ---------- */

  function renderLocationCard() {
    if (!els.locCard) return;
    const located = Boolean(state.position);
    els.locCard.classList.toggle('located', located);
    els.locCard.classList.toggle('denied', state.locStatus === 'denied');
    els.locBtn.hidden = state.locStatus === 'unsupported';
    els.locBtn.disabled = state.locStatus === 'locating';

    if (state.locStatus === 'locating') {
      els.locTitle.textContent = '正在获取位置…';
      els.locSub.textContent = '浏览器如果弹出询问，请点「允许」。';
      els.locBtn.textContent = '定位中';
      return;
    }
    if (located) {
      const nearest = [...VENDORS].filter((v) => v.coord)
        .sort((a, b) => distanceTo(a) - distanceTo(b))[0];
      els.locTitle.textContent = '已按你的位置排序';
      els.locSub.textContent = nearest
        ? `离你最近：${nearest.name}，约 ${fmtDist(distanceTo(nearest))}。距离为直线估算，仅供参考。`
        : '距离为直线估算，仅供参考。';
      els.locBtn.textContent = '刷新位置';
      return;
    }
    if (state.locStatus === 'denied') {
      els.locTitle.textContent = '没有拿到位置';
      els.locSub.textContent = '不影响浏览和打电话。想看距离，可以在浏览器的站点设置里允许定位，再试一次。';
      els.locBtn.textContent = '再试一次';
      return;
    }
    if (state.locStatus === 'unsupported') {
      els.locTitle.textContent = '这个浏览器不支持定位';
      els.locSub.textContent = '可以先看地址和电话；到店导航在详情页里。';
      return;
    }
    if (state.locStatus === 'error') {
      els.locTitle.textContent = '暂时没定位成功';
      els.locSub.textContent = '可能是定位服务没开或信号不好，稍后再试一次。';
      els.locBtn.textContent = '再试一次';
      return;
    }
    els.locTitle.textContent = '允许获取你的位置吗？';
    els.locSub.textContent = '用来按离你远近推荐服务点；位置只在本地计算，不上传、不保存。';
    els.locBtn.textContent = '开启定位';
  }

  function refreshDistanceViews() {
    if (state.currentRoute === 'home') renderHome();
    else if (state.currentRoute === 'vendors') renderVendors(parseHash().params);
    else if (state.currentRoute === 'vendor') renderVendor(parseHash().parts[1]);
    else renderLocationCard();
  }

  function requestLocation() {
    if (state.locStatus === 'locating') return;
    if (!navigator.geolocation) {
      state.locStatus = 'unsupported';
      renderLocationCard();
      return;
    }
    state.locStatus = 'locating';
    refreshDistanceViews();
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        state.position = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          acc: Math.round(pos.coords.accuracy || 0)
        };
        state.locStatus = 'granted';
        try {
          sessionStorage.setItem(POSITION_KEY, JSON.stringify(state.position));
        } catch (e) { /* 隐私模式下可能写不进去 */ }
        refreshDistanceViews();
      },
      (err) => {
        state.locStatus = err && err.code === 1 ? 'denied' : 'error';
        refreshDistanceViews();
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function restorePosition() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(POSITION_KEY) || 'null');
      if (saved && Number.isFinite(saved.lat) && Number.isFinite(saved.lng)) {
        state.position = { lat: saved.lat, lng: saved.lng, acc: saved.acc || 0 };
        state.locStatus = 'granted';
      }
    } catch (e) { /* 忽略损坏的缓存 */ }
  }

  function autoLocateIfGranted() {
    if (state.position || !navigator.permissions || !navigator.permissions.query) return;
    navigator.permissions.query({ name: 'geolocation' }).then((status) => {
      if (status.state === 'granted') requestLocation();
    }).catch(() => {});
  }

  /* ---------- render: result ---------- */

  function renderResult() {
    if (state.error) {
      renderErrorResult();
      return;
    }
    if (!state.analysis) {
      location.replace('#/home');
      return;
    }
    const a = state.analysis;
    const category = a.category || state.category || 'other';
    const isDemo = state.mode === 'demo';
    const price = (a.priceMin != null && a.priceMax != null)
      ? `${a.priceMin}–${a.priceMax}<small>元</small>`
      : '电话问价';
    let verdictText = '先问问师傅';
    let verdictClass = 'caution';
    let verdictIcon = 'chat';
    if (a.canFix === true) { verdictText = '能修'; verdictClass = ''; verdictIcon = 'check'; }
    if (a.canFix === false) { verdictText = '不太值得修'; verdictClass = 'no'; verdictIcon = 'tool'; }

    const photo = state.photo
      ? `<img src="${esc(state.photo)}" alt="待维修物品">`
      : `<div style="height:100%;display:grid;place-items:center;color:#8aa199">${icon('camera', 38)}</div>`;

    els.viewResult.innerHTML = `
      <div class="result-wrap">
        <div class="result-photo">
          ${photo}
          <span class="mode-pill float">${isDemo ? '演示识别' : 'AI 模型识别'}</span>
        </div>
        <div class="result-head">
          <span class="mode-pill subtle">维修建议</span>
          <h1>${esc(a.item)}</h1>
          <p class="result-headline">${esc(a.headline)}</p>
        </div>
        <div class="verdict-card ${verdictClass}">
          <div class="verdict-icon">${icon(verdictIcon, 24)}</div>
          <div class="verdict-main">
            <span>结论</span>
            <strong>${verdictText}</strong>
            <small>${isDemo ? '演示判断，仅供参考' : 'AI 判断，仅供参考'}</small>
          </div>
          <div class="verdict-price">
            <span>大概</span>
            <strong class="${a.priceMin == null ? 'ask' : ''}">${price}</strong>
          </div>
        </div>
        <div class="advice-card">
          <h3>师傅大概会怎么处理</h3>
          <p>${esc(a.advice)}</p>
          ${a.tags && a.tags.length ? `<div class="tag-row">${a.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </div>
        <div class="category-fix">
          <div class="section-head">
            <h3>类目不对？改一下</h3>
            <span class="section-hint">只会影响推荐谁</span>
          </div>
          <div class="chip-row">
            ${CATEGORIES.map((c) => `<button type="button" class="chip ${c.id === category ? 'active' : ''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('')}
          </div>
        </div>
        <div class="result-actions">
          <a class="btn primary wide" href="#/vendors?cat=${encodeURIComponent(category)}">找附近能${CAT_ACTION[category] || '小修'}的师傅 ${icon('arrow', 17)}</a>
          <button type="button" class="btn ghost wide" data-action="retake">${icon('camera', 17)}重新拍一张</button>
        </div>
        <p class="fine-print">
          ${isDemo
            ? `演示模式：这次判断是按「${esc(catName(category))}」给的模板建议，没有真的分析照片。接入视觉模型后会自动识别。`
            : `由 ${esc(getSettings().model)} 识别，仅供参考；价格为社区常见范围，以师傅现场报价为准。`}
        </p>
      </div>
    `;

    $$('.category-fix .chip', els.viewResult).forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.cat === category) return;
        state.category = btn.dataset.cat;
        if (state.mode === 'demo') {
          state.analysis = demoFor(state.category);
        } else {
          state.analysis = {
            ...state.analysis,
            category: state.category,
            tags: CATEGORY_TAGS[state.category] ? CATEGORY_TAGS[state.category].slice() : []
          };
        }
        persistAnalysis();
        renderResult();
        window.scrollTo(0, 0);
      });
    });
  }

  function renderErrorResult() {
    const photo = state.photo
      ? `<img src="${esc(state.photo)}" alt="待维修物品">`
      : `<div style="height:100%;display:grid;place-items:center;color:#8aa199">${icon('camera', 38)}</div>`;
    els.viewResult.innerHTML = `
      <div class="result-wrap">
        <div class="result-photo">
          ${photo}
          <span class="mode-pill warn float">模型未连接</span>
        </div>
        <div class="result-head">
          <span class="mode-pill subtle">维修建议</span>
          <h1>这次没连上模型</h1>
          <p class="result-headline">照片还在，可以改用演示识别，把后面找师傅的流程走完。</p>
        </div>
        <div class="error-card">
          <h2>出了点问题</h2>
          <p>${esc(state.error)}</p>
          ${state.errorDetail ? `<div class="error-detail">${esc(state.errorDetail)}</div>` : ''}
          <div class="error-actions">
            <button type="button" class="btn primary wide" data-action="demo-fallback">改用演示识别</button>
            <button type="button" class="btn ghost wide" data-action="open-settings">检查 AI 设置</button>
            <a class="btn ghost wide" href="#/home">先回首页</a>
          </div>
        </div>
      </div>
    `;
  }

  /* ---------- render: vendors ---------- */

  function renderVendors(params) {
    const catParam = params.get('cat');
    const category = catParam && CATEGORIES.some((c) => c.id === catParam) ? catParam : '';
    const list = rankVendors(category);

    if (els.vendorsLocBar) {
      els.vendorsLocBar.classList.toggle('located', Boolean(state.position));
      els.vendorsLocBtn.hidden = state.locStatus === 'unsupported';
      els.vendorsLocBtn.disabled = state.locStatus === 'locating';
      if (state.locStatus === 'locating') {
        els.vendorsLocText.textContent = '正在获取位置…';
        els.vendorsLocBtn.textContent = '定位中';
      } else if (state.position) {
        els.vendorsLocText.textContent = '已定位 · 按离你远近排序';
        els.vendorsLocBtn.textContent = '刷新';
      } else if (state.locStatus === 'denied' || state.locStatus === 'error') {
        els.vendorsLocText.textContent = '没有拿到位置 · 可以再试一次';
        els.vendorsLocBtn.textContent = '再试一次';
      } else if (state.locStatus === 'unsupported') {
        els.vendorsLocText.textContent = '这个浏览器不支持定位';
      } else {
        els.vendorsLocText.textContent = '开启定位，按离你远近排序';
        els.vendorsLocBtn.textContent = '开启定位';
      }
    }

    els.vendorFilters.innerHTML = [
      `<a class="chip ${category ? '' : 'active'}" href="#/vendors">全部</a>`,
      ...CATEGORIES.map((c) => `<a class="chip ${category === c.id ? 'active' : ''}" href="#/vendors?cat=${c.id}">${esc(c.name)}</a>`)
    ].join('');

    if (category) {
      els.vendorsSub.textContent = `为「${catName(category)}」挑了 ${list.length} 个服务点`;
      if (category === 'other') {
        els.vendorsNote.textContent = '没有完全对口的标签，先按综合便民点推荐。打电话时直接说是什么坏了，师傅会告诉你能不能修。';
      } else if (list.some((v) => matchedTags(v, category).length)) {
        els.vendorsNote.textContent = state.position
          ? '匹配依据只有服务标签，再按离你远近排序；不做复杂推荐。'
          : '匹配依据只有服务标签；开启定位后可按离你远近排序。';
      } else {
        els.vendorsNote.textContent = '附近暂时没有明确匹配的标签，先列出综合便民点，建议电话问一句。';
      }
    } else {
      els.vendorsSub.textContent = state.position
        ? `殷行街道 · 共 ${VENDORS.length} 个点 · 已按距离排序`
        : `殷行街道 · 共 ${VENDORS.length} 个点`;
      els.vendorsNote.textContent = state.position
        ? '距离按登记地址直线估算，可能有几百米误差；信息来自 2026 年 12 月实地收集，去之前先电话确认。'
        : '开启定位后会按离你远近排序。信息来自 2026 年 12 月实地收集，去之前先电话确认。';
    }

    els.vendorList.innerHTML = list.map((v, index) => {
      const matches = category ? matchedTags(v, category) : [];
      const isTop = index === 0 && category && matches.length > 0;
      const open = openInfo(v);
      const rating = ratingInfo(v.id);
      const dist = distanceTo(v);
      const ordered = Array.from(new Set([...matches, ...v.tags])).slice(0, 4);
      return `
        <article class="vendor-card">
          <a href="#/vendor/${v.id}" aria-label="查看 ${esc(v.name)}">
            <div class="vendor-thumb">
              <img src="${esc(v.photo)}" alt="${esc(v.name)}" loading="lazy">
              ${isTop ? '<span class="match-badge">最匹配</span>' : ''}
            </div>
            <div class="vendor-info">
              <div class="vendor-title">
                <h3>${esc(v.name)}</h3>
                <span class="open-state ${open.cls}">${esc(open.text)}</span>
              </div>
              <div class="vendor-meta">
                ${rating.count
                  ? `<span class="star-score">★ ${rating.avg.toFixed(1)}</span><span>${rating.count} 条评价</span>`
                  : '<span class="no-score">暂无评价</span>'}
                ${dist != null ? `<span>${fmtDist(dist)} · 步行约 ${walkMin(dist)} 分钟</span>` : ''}
                <span class="amap-inline" data-amap="${v.id}" hidden></span>
              </div>
              <div class="tag-row">
                ${ordered.map((t) => `<span class="tag ${matches.includes(t) ? 'matched' : ''}">${esc(t)}</span>`).join('')}
              </div>
              <div class="vendor-foot">
                <strong>${esc(v.priceNote)}</strong>
                <span>${v.official ? '街道便民亭' : '实地收集'}</span>
              </div>
            </div>
          </a>
        </article>
      `;
    }).join('');

    hydrateAmapList(list);
  }

  /* ---------- render: vendor detail ---------- */

  function renderVendor(vendorId) {
    const vendor = vendorById(vendorId);
    if (!vendor) {
      location.replace('#/home');
      return;
    }
    const reviews = allReviewsFor(vendor.id).slice().sort((a, b) => reviewTime(b) - reviewTime(a));
    const rating = ratingInfo(vendor.id);
    const dist = distanceTo(vendor);
    const open = openInfo(vendor);
    const record = latestRecordForVendor(vendor.id);
    const extraPhotos = vendor.extraPhotos || [];
    const amapUrl = (keyword) =>
      `https://uri.amap.com/search?keyword=${encodeURIComponent(keyword)}&city=${encodeURIComponent('上海')}&src=xiuna&callnative=1`;

    const progress = (() => {
      if (!record) return '';
      if (record.status === 'contacted') {
        return `
          <div class="progress-card">
            <div class="progress-copy">
              <h3>联系上了吗？</h3>
              <p>师傅修好后回来点一下，就能给下一位邻居留个参考。</p>
            </div>
            <button type="button" class="btn primary small" data-action="mark-done" data-record="${record.id}">标记修好</button>
          </div>
        `;
      }
      if (record.status === 'done') {
        return `
          <div class="progress-card done">
            <div class="progress-copy">
              <h3>修好了，等你评价</h3>
              <p>你写的内容会出现在这个服务点最上面。</p>
            </div>
            <a class="btn accent small" href="#/review/${vendor.id}?record=${record.id}">去评价</a>
          </div>
        `;
      }
      return `
        <div class="progress-card">
          <div class="progress-copy">
            <h3>你已经评价过这里</h3>
            <p>谢谢你，下一位邻居会先看到你的评价。</p>
          </div>
          <a class="btn ghost small" href="#/records">看记录</a>
        </div>
      `;
    })();

    const reviewsHtml = reviews.length ? reviews.map((r) => `
      <article class="review-card">
        <div class="review-head">
          <div class="avatar">${esc((r.name || '邻')[0])}</div>
          <div>
            <strong>${esc(r.name || '邻居')}${r.mine ? '<span class="mine-badge">我的</span>' : ''}</strong>
            <time>${formatDate(r.date)}</time>
          </div>
          <div class="review-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        </div>
        <p>${esc(r.text)}</p>
        ${r.cost ? `<div class="tag-row"><span class="tag">实付 ¥${esc(r.cost)}</span></div>` : ''}
        ${r.tags && r.tags.length ? `<div class="tag-row">${r.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
      </article>
    `).join('') : `
      <div class="tip-card">
        <strong>还没有评价</strong>
        <p>修完回来写第一条，下一位邻居就能看到。</p>
      </div>
    `;

    els.viewVendor.innerHTML = `
      <div class="cover">
        <img src="${esc(vendor.photo)}" alt="${esc(vendor.name)}">
        <div class="cover-badges">
          <span class="glass-badge">2026.12 实地收集</span>
          ${vendor.official ? '<span class="glass-badge">街道便民服务亭</span>' : '<span class="glass-badge">街坊小店</span>'}
          ${vendor.plaqueId ? `<span class="glass-badge">牌号 ${esc(vendor.plaqueId)}</span>` : ''}
        </div>
      </div>
      <div class="vendor-detail">
        <h1>${esc(vendor.name)}</h1>
        <p class="vendor-sub">${esc(vendor.sub)}</p>
        <div class="detail-meta">
          ${rating.count
            ? `<span class="big-star">★ ${rating.avg.toFixed(1)}</span><span>${rating.count} 条评价</span>`
            : '<span class="no-score">暂无邻里评价</span>'}
          <span class="open-state ${open.cls}">${esc(open.text)}</span>
          <span class="amap-inline" id="amapSlot" hidden></span>
        </div>
        <div class="tag-row">
          ${vendor.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}
        </div>

        <div class="info-card">
          <div class="info-row">
            <span class="info-icon">${icon('pin', 18)}</span>
            <div>
              <strong>地址</strong>
              <p>${esc(vendor.address)}${vendor.operator ? `<span class="sub">登记经营人：${esc(vendor.operator)}</span>` : ''}
                <a class="text-link" href="${esc(amapUrl(vendor.mapQuery || vendor.address))}" target="_blank" rel="noopener">在高德地图查找 / 导航 ${icon('arrow', 14)}</a>
              </p>
            </div>
          </div>
          <div class="info-row">
            <span class="info-icon">${icon('clock', 18)}</span>
            <div><strong>时间</strong><p>${esc(vendor.hoursText)}<span class="sub">${
              dist != null
                ? `距你约 ${fmtDist(dist)}，步行约 ${walkMin(dist)} 分钟（直线估算，按登记地址标定）`
                : '开启定位后可看距离；地址来自实地收集'
            }</span></p></div>
          </div>
          <div class="info-row">
            <span class="info-icon">${icon('phone', 18)}</span>
            <div><strong>电话</strong><p>${esc(vendor.phone)}</p></div>
          </div>
        </div>

        <div class="section-head" style="margin-top:26px">
          <h2>能修什么</h2>
          <span class="section-hint">现场牌面 / 招牌</span>
        </div>
        <div class="service-grid">
          ${vendor.services.map((s) => `<span class="service-item">${esc(s)}</span>`).join('')}
        </div>
        ${vendor.note ? `<div class="note-card">${esc(vendor.note)}</div>` : ''}

        ${extraPhotos.length ? `
          <div class="block">
            <div class="section-head"><h2>现场牌面</h2><span class="section-hint">点开看大图</span></div>
            <div class="photo-strip">
              ${extraPhotos.map((src, i) => `
                <button type="button" data-action="lightbox" data-src="${esc(src)}" data-alt="${esc(vendor.name)}现场照片 ${i + 1}">
                  <img src="${esc(src)}" alt="${esc(vendor.name)}现场照片 ${i + 1}" loading="lazy">
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}

        ${progress}

        <div class="section-head" style="margin-top:28px">
          <h2>邻居怎么说</h2>
          <a href="#/review/${vendor.id}">写评价</a>
        </div>
        ${rating.count ? `
          <div class="rating-summary">
            <div class="big-score">${rating.avg.toFixed(1)}</div>
            <div>
              <div class="stars">${starString(rating.avg)}</div>
              <div class="rating-copy">${rating.count} 条评价 · 全部来自站内邻居</div>
            </div>
          </div>
        ` : ''}
        <div class="platform-note">
          站内评价只来自邻居，不搬运平台评价文字；高德评分来自高德地图公开数据，收录了才会显示。
          <a href="${esc(amapUrl(vendor.name))}" target="_blank" rel="noopener">去高德搜「${esc(vendor.name)}」</a>
        </div>
        <div class="review-list">${reviewsHtml}</div>
      </div>

      <div class="contact-bar">
        <button type="button" class="btn ghost" data-action="wechat" data-vendor="${vendor.id}">${icon('wechat', 18)}微信联系</button>
        <a class="btn primary" href="tel:${esc(vendor.phone)}" data-action="call" data-vendor="${vendor.id}">${icon('phone', 18)}打电话</a>
      </div>
    `;

    hydrateAmapBadge(vendor, $('#amapSlot', els.viewVendor));
  }

  /* ---------- render: review ---------- */

  function renderReview(vendorId, params) {
    const vendor = vendorById(vendorId);
    if (!vendor) {
      location.replace('#/home');
      return;
    }
    state.reviewRating = 0;
    state.reviewTags = new Set();
    const recordId = params.get('record') || (latestRecordForVendor(vendor.id) || {}).id || '';
    state.pendingRecordId = recordId;

    const tags = ['手艺好', '价格实在', '态度好', '上门快', '讲得清楚', '下次还来'];

    els.viewReview.innerHTML = `
      <div class="review-page">
        <div class="vendor-mini">
          <img src="${esc(vendor.photo)}" alt="${esc(vendor.name)}">
          <div><strong>${esc(vendor.name)}</strong><span>${esc(vendor.sub)}</span></div>
        </div>
        <h1>这次修得怎么样？</h1>
        <p>写两句，帮下一位邻居少踩一次坑。</p>

        <div class="star-picker" id="starPicker" role="radiogroup" aria-label="评分">
          ${[1, 2, 3, 4, 5].map((n) => `
            <button type="button" class="star-btn" data-star="${n}" role="radio" aria-checked="false" aria-label="${n} 星">
              ${filledStar(24)}
            </button>
          `).join('')}
        </div>
        <div class="rating-label" id="ratingLabel">点星星打分</div>

        <div class="form-block">
          <span class="field-label">哪一点让你满意？（可多选）</span>
          <div class="chip-row" id="reviewTags">
            ${tags.map((t) => `<button type="button" class="chip selectable" data-tag="${esc(t)}">${esc(t)}</button>`).join('')}
          </div>
        </div>

        <label class="field">
          <span class="field-label">说两句（选填）</span>
          <textarea id="reviewText" maxlength="300" placeholder="比如：换拉链很快，价格也实在；或者提醒邻居：上午人多要等一会儿。"></textarea>
        </label>

        <label class="field">
          <span class="field-label">实际花了多少钱？（选填）</span>
          <input type="number" id="reviewCost" min="0" max="99999" step="1" inputmode="numeric" placeholder="例如 15">
        </label>

        <label class="field">
          <span class="field-label">怎么称呼你？（选填）</span>
          <input type="text" id="reviewName" maxlength="12" placeholder="留空会显示“匿名邻居”">
        </label>

        <button type="button" class="btn primary wide" id="submitReview">发布评价</button>
        <p class="fine-print">${cloudEnabled()
          ? '评价会公开发布，别人在自己的手机上也能看到。请勿填写隐私信息。'
          : '评价保存在本机，用来演示“新评价给下一个人看”的闭环。'}</p>
      </div>
    `;

    $$('#starPicker .star-btn', els.viewReview).forEach((btn) => {
      btn.addEventListener('click', () => {
        const value = Number(btn.dataset.star);
        state.reviewRating = value;
        $$('#starPicker .star-btn', els.viewReview).forEach((b) => {
          const on = Number(b.dataset.star) <= value;
          b.classList.toggle('on', on);
          b.setAttribute('aria-checked', String(Number(b.dataset.star) === value));
        });
        const labels = ['', '不太行', '一般', '还行', '挺满意', '非常满意'];
        $('#ratingLabel', els.viewReview).textContent = labels[value] || '';
      });
    });

    $$('#reviewTags .chip', els.viewReview).forEach((btn) => {
      btn.addEventListener('click', () => {
        const tag = btn.dataset.tag;
        if (state.reviewTags.has(tag)) {
          state.reviewTags.delete(tag);
          btn.classList.remove('on');
        } else {
          state.reviewTags.add(tag);
          btn.classList.add('on');
        }
      });
    });

    $('#submitReview', els.viewReview).addEventListener('click', () => submitReview(vendor));
  }

  function submitReview(vendor) {
    if (!state.reviewRating) {
      toast('先点一下星星，给个评分');
      return;
    }
    const text = $('#reviewText', els.viewReview).value.trim();
    const costRaw = $('#reviewCost', els.viewReview).value.trim();
    const cost = costRaw ? Math.max(0, Math.round(Number(costRaw))) : null;
    if (costRaw && !Number.isFinite(Number(costRaw))) {
      toast('花费填数字就好');
      return;
    }
    const nameRaw = $('#reviewName', els.viewReview).value.trim();
    const author = nameRaw.slice(0, 12) || '匿名邻居';

    const review = {
      id: uid('u'),
      vendorId: vendor.id,
      name: author,
      rating: state.reviewRating,
      date: todayISO(),
      text: text || '修好了，记录一下。',
      tags: Array.from(state.reviewTags),
      cost: cost == null ? '' : cost,
      mine: true
    };

    const finish = (saved) => {
      const records = getRecords();
      let record = records.find((r) => r.id === state.pendingRecordId) || null;
      if (!record) {
        record = records
          .filter((r) => r.vendorId === vendor.id && r.status !== 'reviewed')
          .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))[0] || null;
      }
      if (!record) {
        record = {
          id: uid('r'),
          vendorId: vendor.id,
          item: state.analysis && state.analysis.item ? state.analysis.item : '到店维修',
          status: 'reviewed',
          createdAt: Date.now()
        };
        records.push(record);
      }
      record.status = 'reviewed';
      record.reviewId = saved.id;
      record.reviewedAt = Date.now();
      saveRecords(records);
      location.replace(`#/success/${saved.id}`);
    };

    if (cloudEnabled()) {
      const btn = $('#submitReview', els.viewReview);
      if (btn) {
        btn.disabled = true;
        btn.textContent = '发布中…';
      }
      postCloudReview({
        vendor_id: vendor.id,
        name: author,
        rating: state.reviewRating,
        text: review.text,
        tags: review.tags,
        cost: cost
      })
        .then(finish)
        .catch(() => {
          if (btn) {
            btn.disabled = false;
            btn.textContent = '发布评价';
          }
          toast('网络没连上，评价还没发出去，再点一次');
        });
      return;
    }

    const reviews = getUserReviews();
    reviews.unshift(review);
    saveUserReviews(reviews);
    finish(review);
  }

  /* ---------- render: success ---------- */

  function renderSuccess(reviewId) {
    const review = findReviewById(reviewId);
    const vendor = review ? vendorById(review.vendorId) : null;
    if (!review || !vendor) {
      location.replace('#/home');
      return;
    }
    els.viewSuccess.innerHTML = `
      <div class="success-wrap">
        <div class="success-check">${icon('check', 42)}</div>
        <h1>评价已发布</h1>
        <p>${cloudEnabled()
          ? '评价已公开发布，别人在自己的手机上也能看到。'
          : `下一位打开「${esc(vendor.name)}」的邻居，会先看到你的评价。`}</p>
        <div class="review-preview">
          <div class="review-head">
            <div class="avatar">${esc((review.name || '邻')[0])}</div>
            <div><strong>${esc(review.name || '邻居')}<span class="mine-badge">刚刚</span></strong><time>${formatDate(review.date)}</time></div>
            <div class="review-stars">${'★'.repeat(review.rating)}${'☆'.repeat(5 - review.rating)}</div>
          </div>
          <p>${esc(review.text)}</p>
          ${review.tags.length ? `<div class="tag-row" style="margin-top:8px">${review.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>` : ''}
        </div>
        <a class="btn primary wide" href="#/home">回到首页</a>
        <a class="btn ghost wide" href="#/vendor/${vendor.id}">再去这个服务点看看</a>
      </div>
    `;
  }

  /* ---------- render: records ---------- */

  function renderRecords() {
    const records = getRecords().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    if (!records.length) {
      els.recordsList.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">${icon('receipt', 30)}</div>
          <h2>还没有维修记录</h2>
          <p>拍张照问一问，联系过的师傅和待评价的维修都会出现在这里。</p>
          <a class="btn primary" href="#/home">去拍照问一问</a>
        </div>
      `;
      return;
    }

    els.recordsList.innerHTML = records.map((record) => {
      const vendor = vendorById(record.vendorId);
      if (!vendor) return '';
      const statusMap = {
        contacted: { text: '已联系', cls: '' },
        done: { text: '待评价', cls: 'done' },
        reviewed: { text: '已评价', cls: 'reviewed' }
      };
      const status = statusMap[record.status] || statusMap.contacted;
      const actions = [];
      if (record.status === 'contacted') {
        actions.push(`<button type="button" class="btn primary small" data-action="mark-done" data-record="${record.id}">标记修好</button>`);
        actions.push(`<a class="btn ghost small" href="#/vendor/${vendor.id}">服务点</a>`);
      } else if (record.status === 'done') {
        actions.push(`<a class="btn accent small" href="#/review/${vendor.id}?record=${record.id}">去评价</a>`);
        actions.push(`<a class="btn ghost small" href="#/vendor/${vendor.id}">服务点</a>`);
      } else {
        actions.push(`<a class="btn ghost small" href="#/vendor/${vendor.id}">看看服务点</a>`);
      }
      return `
        <article class="record-card">
          <div class="record-thumb"><img src="${esc(vendor.photo)}" alt="${esc(vendor.name)}" loading="lazy"></div>
          <div class="record-body">
            <div class="record-top">
              <h3>${esc(vendor.name)}</h3>
              <span class="status-pill ${status.cls}">${status.text}</span>
            </div>
            <p>${esc(record.item || '维修咨询')} · ${formatDate(record.createdAt)}</p>
            <div class="record-actions">${actions.join('')}</div>
          </div>
        </article>
      `;
    }).join('');
  }

  /* ---------- routing ---------- */

  function showView(name) {
    const map = {
      home: els.viewHome,
      analyzing: els.viewAnalyzing,
      result: els.viewResult,
      vendors: els.viewVendors,
      vendor: els.viewVendor,
      review: els.viewReview,
      success: els.viewSuccess,
      records: els.viewRecords
    };
    Object.keys(map).forEach((key) => {
      map[key].hidden = key !== name;
    });
  }

  function setChrome(path) {
    const showBack = ['vendor', 'review', 'success', 'result'].includes(path);
    const showTabs = ['home', 'vendors', 'records'].includes(path);
    els.backBtn.hidden = !showBack;
    els.tabbar.hidden = !showTabs;
    const activeTab = path === 'vendor' ? 'vendors' : path;
    $$('a', els.tabbar).forEach((a) => a.classList.toggle('active', a.dataset.tab === activeTab));
  }

  function setTitle(path, parts) {
    if (path === 'vendor') {
      const vendor = vendorById(parts[1]);
      document.title = vendor ? `${vendor.name} · 修哪儿` : '修哪儿';
      return;
    }
    const titles = {
      home: '修哪儿 · 拍张照，看看还能不能修',
      vendors: '附近服务点 · 修哪儿',
      records: '我的维修 · 修哪儿',
      result: '维修建议 · 修哪儿',
      review: '写评价 · 修哪儿'
    };
    document.title = titles[path] || '修哪儿';
  }

  function parseHash() {
    const raw = location.hash.replace(/^#\/?/, '');
    const [pathPart, queryPart] = raw.split('?');
    const parts = pathPart.split('/').filter(Boolean);
    return {
      path: parts[0] || 'home',
      parts,
      params: new URLSearchParams(queryPart || '')
    };
  }

  function renderRoute(force) {
    const route = parseHash();
    let path = route.path;
    const known = ['home', 'analyzing', 'result', 'vendors', 'vendor', 'review', 'success', 'records'];
    if (!known.includes(path)) path = 'home';
    state.currentRoute = path;

    closeAllOverlays();
    if (!force) window.scrollTo(0, 0);
    showView(path);
    setChrome(path);
    setTitle(path, route.parts);

    switch (path) {
      case 'home':
        renderHome();
        break;
      case 'analyzing':
        if (state.analysis) {
          location.replace('#/result');
          return;
        }
        if (!state.photo) {
          location.replace('#/home');
          return;
        }
        renderAnalyzing();
        break;
      case 'result':
        renderResult();
        break;
      case 'vendors':
        renderVendors(route.params);
        break;
      case 'vendor':
        renderVendor(route.parts[1]);
        break;
      case 'review':
        renderReview(route.parts[1], route.params);
        break;
      case 'success':
        renderSuccess(route.parts[1]);
        break;
      case 'records':
        renderRecords();
        break;
      default:
        break;
    }
    if (force) {
      // 手动刷新当前页时不再重复滚动
    }
  }

  /* ---------- events ---------- */

  function bindEvents() {
    window.addEventListener('hashchange', () => renderRoute());

    els.backBtn.addEventListener('click', () => {
      if (window.history.length > 1) window.history.back();
      else location.hash = '#/home';
    });

    els.settingsBtn.addEventListener('click', openSettings);
    els.settingsClose.addEventListener('click', closeSettings);
    els.settingsModal.addEventListener('click', (event) => {
      if (event.target === els.settingsModal) closeSettings();
    });

    els.saveAiBtn.addEventListener('click', saveSettings);
    els.clearAiBtn.addEventListener('click', clearSettings);

    els.categorySheetClose.addEventListener('click', () => closeCategorySheet(true));
    els.categorySheet.addEventListener('click', (event) => {
      if (event.target === els.categorySheet) closeCategorySheet(true);
    });

    els.lightboxClose.addEventListener('click', closeLightbox);
    els.lightbox.addEventListener('click', (event) => {
      if (event.target === els.lightbox) closeLightbox();
    });

    if (els.locBtn) els.locBtn.addEventListener('click', requestLocation);
    if (els.vendorsLocBtn) els.vendorsLocBtn.addEventListener('click', requestLocation);

    els.uploadBtn.addEventListener('click', () => els.fileInput.click());
    els.fileInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      if (file) handlePickedFile(file);
    });

    els.categoryGrid.innerHTML = CATEGORIES.map((c) => `
      <button type="button" class="category-option" data-category="${c.id}">
        <span class="cat-icon">${icon(c.icon, 20)}</span>
        <span><strong>${esc(c.name)}</strong><small>${esc(c.hint)}</small></span>
      </button>
    `).join('');
    $$('.category-option', els.categoryGrid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const category = btn.dataset.category;
        closeCategorySheet(false);
        if (!state.photo) {
          location.hash = '#/home';
          return;
        }
        beginAnalysis(category);
      });
    });

    document.addEventListener('click', async (event) => {
      const target = event.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'call') {
        trackContact(target.dataset.vendor);
        return;
      }

      if (action === 'wechat') {
        const vendor = vendorById(target.dataset.vendor);
        if (!vendor) return;
        const ok = await copyText(vendor.phone);
        if (ok) {
          toast(`号码已复制：${vendor.phone}，可在微信里搜索添加`);
        } else {
          toast(`微信里搜这个号码：${vendor.phone}`);
        }
        trackContact(vendor.id);
        return;
      }

      if (action === 'mark-done') {
        markDone(target.dataset.record);
        return;
      }

      if (action === 'lightbox') {
        openLightbox(target.dataset.src, target.dataset.alt);
        return;
      }

      if (action === 'open-settings') {
        openSettings();
        return;
      }

      if (action === 'demo-fallback') {
        state.mode = 'demo';
        state.error = '';
        state.errorDetail = '';
        state.analysis = demoFor(state.category || 'other');
        persistAnalysis();
        renderResult();
        window.scrollTo(0, 0);
        return;
      }

      if (action === 'retake') {
        els.fileInput.click();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (!els.lightbox.hidden) closeLightbox();
      else if (!els.settingsModal.hidden) closeSettings();
      else if (!els.categorySheet.hidden) closeCategorySheet(true);
    });
  }

  /* ---------- init ---------- */

  function init() {
    restoreAnalysis();
    restorePosition();
    bindEvents();
    if (!location.hash) {
      history.replaceState(null, '', '#/home');
    }
    renderRoute();
    autoLocateIfGranted();
    loadCloudReviews();
  }

  init();
})();
