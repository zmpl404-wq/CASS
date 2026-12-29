/**
 * ShiftMaster Pro - Core Application Logic
 * Comprehensive Web Scheduling & Workforce Management System
 * 
 * Features:
 * - Flexible Scheduling Periods (Month, 7-day, 14-day, Custom)
 * - Simplified Shifts (Chinese Name, Chinese Code, English Code, Colors, Leave Flags)
 * - Overtime Hours Logging & Breakdown per Staff Member
 * - Individual Staff Hours & Detailed Modal
 * - Salary Breakdown & Customizable Overtime Pay Multiplier
 * - Monthly Leave Quota Tracking & One-Click Batch Allocation
 * - Headcount Adequacy Verification (Weekday, Weekend, and Custom Dates)
 * - Auto-Scheduling with Anti-Pairs, Role Restrictions & Fairness Balancing
 * - Two-Tier Tailored Excel Export with Full Title/Cell-Merge Customization
 */

(function () {
  'use strict';

  // --- Storage & State Keys ---
  const STORAGE_KEY = 'shiftmaster_pro_v2';
  const THEME_KEY = 'shiftmaster_theme';

  // --- 2026-10-18 預設排班範本 (人員名冊與班別設定) ---
  const DEFAULT_TEMPLATE = {
  "staff": [
    {
      "id": "staff_1792162844249",
      "name": "蕭葦茹",
      "role": "店長",
      "wage": 200,
      "maxHours": 40,
      "color": "#ee719e",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 160
    },
    {
      "id": "staff_1792162876427",
      "name": "吳喬宛",
      "role": "正職",
      "wage": 200,
      "maxHours": 40,
      "color": "#be38f3",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    },
    {
      "id": "staff_1792162922716",
      "name": "李青純",
      "role": "正職",
      "wage": 200,
      "maxHours": 40,
      "color": "#fefb41",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    },
    {
      "id": "staff_1792162949616",
      "name": "羅靜雯",
      "role": "老闆",
      "wage": 200,
      "maxHours": 40,
      "color": "#e22400",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    },
    {
      "id": "staff_1792163003194",
      "name": "陳奕靜",
      "role": "工讀生",
      "wage": 200,
      "maxHours": 40,
      "color": "#01c7fc",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    },
    {
      "id": "staff_1792163035426",
      "name": "游宜臻",
      "role": "工讀生",
      "wage": 200,
      "maxHours": 40,
      "color": "#96d35f",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    },
    {
      "id": "staff_1792249659974",
      "name": "陳姣嬋",
      "role": "工讀生",
      "wage": 200,
      "maxHours": 40,
      "color": "#6366f1",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 160
    },
    {
      "id": "staff_1792249704287",
      "name": "陳玉珮",
      "role": "工讀生",
      "wage": 200,
      "maxHours": 40,
      "color": "#feb43f",
      "offPref": "none",
      "leaveQuota": 8,
      "periodMaxHours": 40
    }
  ],
  "shifts": [
    {
      "id": "shift_off",
      "name": "休假",
      "code": "休",
      "enCode": "H",
      "start": "00:00",
      "end": "00:00",
      "hours": 0,
      "color": "#ffffff",
      "textColor": "#ef4444",
      "bgTransparent": true,
      "targetStaff": 0,
      "isLeave": true
    },
    {
      "id": "shift_1789744720001",
      "name": "A",
      "code": "A",
      "enCode": "A",
      "start": "09:30",
      "end": "18:30",
      "hours": 8,
      "color": "#ffffff",
      "textColor": "#000000",
      "bgTransparent": true,
      "targetStaff": 1,
      "isLeave": false
    },
    {
      "id": "shift_1789744781872",
      "name": "B",
      "code": "B",
      "enCode": "B",
      "start": "11:00",
      "end": "20:00",
      "hours": 8,
      "color": "#ffffff",
      "textColor": "#000000",
      "bgTransparent": true,
      "targetStaff": 1,
      "isLeave": false
    },
    {
      "id": "shift_1789744831308",
      "name": "C",
      "code": "C",
      "enCode": "C",
      "start": "09:30",
      "end": "20:00",
      "hours": 9.5,
      "color": "#ffffff",
      "textColor": "#000000",
      "bgTransparent": true,
      "targetStaff": 1,
      "isLeave": false
    },
    {
      "id": "shift_1792247726553",
      "name": "打菜",
      "code": "D",
      "enCode": "D",
      "start": "10:00",
      "end": "19:00",
      "hours": 8,
      "color": "#ffffff",
      "textColor": "#000000",
      "bgTransparent": true,
      "targetStaff": 1,
      "isLeave": false
    },
    {
      "id": "shift_1792249605127",
      "name": "三阿姨",
      "code": "3",
      "enCode": "3",
      "start": "10:30",
      "end": "13:00",
      "hours": 2.5,
      "color": "#ffffff",
      "textColor": "#000000",
      "bgTransparent": true,
      "targetStaff": 1,
      "isLeave": false
    },
    {
      "id": "shift_1792302074861",
      "name": "排休",
      "code": "排",
      "enCode": "H",
      "start": "09:00",
      "end": "09:00",
      "hours": 0,
      "color": "#ffffff",
      "textColor": "#0042a9",
      "bgTransparent": true,
      "targetStaff": 2,
      "isLeave": true
    }
  ],
  "roles": [
    "店長",
    "正職",
    "工讀生",
    "老闆"
  ],
  "rules": {
    "maxDailyShifts": 1,
    "maxConsecutiveDays": 6,
    "maxDailyHours": 12,
    "periodMaxHours": 160,
    "monthlyLeaveQuota": 8,
    "weekdayShiftMin": {},
    "holidayShiftMin": {},
    "headcount": {
      "weekdayMin": 3,
      "weekendMin": 4,
      "customDates": []
    }
  },
  "antiPairs": [],
  "roleRestrictions": [],
  "staffRestrictions": [],
  "shiftFairness": [],
  "otMultiplier": 1.34,
  "shiftDisplayLang": "zh",
  "schedules": {}
};

  // --- Default Roles (從 2026-10-18 範本設定) ---
  const DEFAULT_ROLES = (DEFAULT_TEMPLATE.roles && DEFAULT_TEMPLATE.roles.length > 0)
    ? DEFAULT_TEMPLATE.roles
    : ['店長', '正職', '工讀生', '老闆'];

  // --- Default Shifts Configuration (從 2026-10-18 範本設定) ---
  const DEFAULT_SHIFTS = DEFAULT_TEMPLATE.shifts;

  // --- Default Staff Roster (從 2026-10-18 範本設定) ---
  const DEFAULT_STAFF = DEFAULT_TEMPLATE.staff;

  const DAY_NAMES_ZH = ['週日', '週一', '週二', '週三', '週四', '週五', '週六'];
  const DAY_NAMES_FULL_ZH = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
  const DAY_NAMES_SHORT_ZH = ['日', '一', '二', '三', '四', '五', '六'];
  const DAY_NAMES_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  // --- App State ---
  let state = {
    staff: [],
    shifts: [],
    roles: [...DEFAULT_ROLES],
    // Keyed by `${staffId}_${dateStr}` => { shiftId: string, otHours: number } or string (compatible)
    schedules: {},
    // Flexible Period State
    periodMode: 'month', // '7days' | '14days' | 'month' | 'custom'
    periodStart: new Date(),
    periodEnd: new Date(),
    selectedDayIndex: 0,
    selectedCalendarStaffId: null,
    currentView: window.innerWidth <= 768 ? 'day' : 'day',
    // Shift Display Language: 'zh' or 'en'
    shiftDisplayLang: 'zh',
    // Overtime Pay Multiplier (Default 1.34)
    otMultiplier: 1.34,
    // Regulatory Rules Config
    rules: {
      maxDailyShifts: 1,
      maxConsecutiveDays: 6,
      maxDailyHours: 12,
      periodMaxHours: 160,
      monthlyLeaveQuota: 8,
      weekdayShiftMin: {}, // { shiftId: count }
      holidayShiftMin: {}, // { shiftId: count }
      headcount: {
        weekdayMin: 3,
        weekendMin: 4,
        customDates: [] // Array of { date: 'YYYY-MM-DD', min: number }
      }
    },
    // Auto-Schedule Advanced Rules
    antiPairs: [], // Array of [staffIdA, staffIdB]
    roleRestrictions: [], // Array of { role: string, shiftId: string }
    staffRestrictions: [], // Array of { staffId: string, shiftId: string }
    shiftFairness: [], // Shift IDs that must be balanced
    fairnessGroups: [], // Array of { id, name, staffIds: [], shiftTargets: { [shiftId]: number|null } }
    activeTarget: null
  };

  // --- DOM Elements References (Cached safely) ---
  const elPeriodModeSelect = document.getElementById('period-mode-select');
  const elCustomDateContainer = document.getElementById('custom-date-range-container');
  const elInputPeriodStart = document.getElementById('input-period-start');
  const elInputPeriodEnd = document.getElementById('input-period-end');
  const elBtnApplyCustomDates = document.getElementById('btn-apply-custom-dates');
  const elPeriodDisplayBadge = document.getElementById('period-display-badge');

  const elDateCarousel = document.getElementById('mobile-date-carousel');
  const elCalendarStaffSelector = document.getElementById('calendar-staff-selector');
  const elDaySummaryTitle = document.getElementById('day-summary-title');
  const elDaySummaryHeadcount = document.getElementById('day-summary-headcount');
  const elMobileStaffCards = document.getElementById('mobile-staff-cards-list');
  const elStaffWeeklyList = document.getElementById('staff-weekly-cards-list');

  // Containers
  const elContainerDay = document.getElementById('container-day-view');
  const elContainerStaff = document.getElementById('container-staff-view');
  const elContainerTable = document.getElementById('container-table-view');
  const elContainerStats = document.getElementById('container-stats-view');

  // Table Elements
  const elTableHeader = document.getElementById('schedule-table-header');
  const elTableBody = document.getElementById('schedule-table-body');
  const elTableFooter = document.getElementById('schedule-table-footer');
  const elLegend = document.getElementById('shifts-legend-container');

  // Stats Table Elements
  const elStatsTableHeader = document.getElementById('stats-table-header');
  const elStatsTableBody = document.getElementById('stats-table-body');
  const elModalShiftDateDetails = document.getElementById('modal-shift-date-details');

  // Rules Settings Elements
  const elRulePeriodMaxHours = document.getElementById('rule-period-max-hours');
  const elRuleMonthlyLeaveQuota = document.getElementById('rule-monthly-leave-quota');

  // KPI elements
  const elStatHours = document.getElementById('stat-total-hours');
  const elStatAvgHours = document.getElementById('stat-avg-hours');
  const elStatShifts = document.getElementById('stat-total-shifts');
  const elStatCoverage = document.getElementById('stat-coverage-rate');
  const elStatCost = document.getElementById('stat-total-cost');
  const elStatAlertCount = document.getElementById('stat-alert-count');
  const elStatAlertDesc = document.getElementById('stat-alert-desc');
  const elCardHours = document.getElementById('card-hours');
  const elCardLeaves = document.getElementById('card-leaves');
  const elCardCost = document.getElementById('card-cost');
  const elCardAlert = document.getElementById('card-alert');

  // Bottom Sheet Elements
  const elBottomSheetBackdrop = document.getElementById('bottom-sheet-backdrop');
  const elBottomSheetTitle = document.getElementById('bottom-sheet-title');
  const elBottomSheetSubtitle = document.getElementById('bottom-sheet-subtitle');
  const elDrawerShiftsList = document.getElementById('drawer-shifts-list');
  const elBtnSheetSetOff = document.getElementById('btn-sheet-set-off');
  const elBtnSheetClear = document.getElementById('btn-sheet-clear');
  const elBtnCloseBottomSheet = document.getElementById('btn-close-bottom-sheet');
  const elInputOvertimeHours = document.getElementById('input-overtime-hours');
  const elInputEarlyLeaveHours = document.getElementById('input-early-leave-hours');

  // Desktop Popover & Modals
  const elShiftPicker = document.getElementById('shift-picker-popover');
  const elToastContainer = document.getElementById('toast-container');
  const elStaffModal = document.getElementById('modal-staff');
  const elShiftsModal = document.getElementById('modal-shifts');
  const elRulesModal = document.getElementById('modal-rules');
  const elAutoRulesModal = document.getElementById('modal-auto-rules');
  const elHoursModal = document.getElementById('modal-hours-detail');
  const elCostModal = document.getElementById('modal-cost-detail');
  const elLeavesModal = document.getElementById('modal-leaves');
  const elExcelModal = document.getElementById('modal-excel-options');
  const elShiftStatsModal = document.getElementById('modal-shift-stats');

  // Table-view Language Display Toggle
  const elBtnToggleShiftLangTable = document.getElementById('btn-toggle-shift-lang-table');
  const elLabelShiftLangTable = document.getElementById('label-shift-lang-table');

  // ==========================================================================
  // Flexible Period Helper Functions
  // ==========================================================================
  function calculatePeriodRange(mode, anchorDate) {
    const base = new Date(anchorDate);
    let start, end;

    if (mode === 'month') {
      start = new Date(base.getFullYear(), base.getMonth(), 1);
      end = new Date(base.getFullYear(), base.getMonth() + 1, 0);
    } else if (mode === '7days') {
      const day = base.getDay();
      const diff = base.getDate() - day + (day === 0 ? -6 : 1);
      start = new Date(base.setDate(diff));
      end = new Date(start);
      end.setDate(start.getDate() + 6);
    } else if (mode === '14days') {
      const day = base.getDay();
      const diff = base.getDate() - day + (day === 0 ? -6 : 1);
      start = new Date(base.setDate(diff));
      end = new Date(start);
      end.setDate(start.getDate() + 13);
    } else {
      start = state.periodStart ? new Date(state.periodStart) : new Date();
      end = state.periodEnd ? new Date(state.periodEnd) : new Date();
    }

    start.setHours(0, 0, 0, 0);
    end.setHours(0, 0, 0, 0);
    return { start, end };
  }

  function getPeriodDays() {
    const days = [];
    const current = new Date(state.periodStart);
    const end = new Date(state.periodEnd);

    let safetyCounter = 0;
    while (current <= end && safetyCounter < 90) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
      safetyCounter++;
    }
    return days;
  }

  function shiftPeriod(delta) {
    if (state.periodMode === 'month') {
      const currentMonth = state.periodStart.getMonth();
      const targetDate = new Date(state.periodStart);
      targetDate.setMonth(currentMonth + delta);
      const range = calculatePeriodRange('month', targetDate);
      state.periodStart = range.start;
      state.periodEnd = range.end;
    } else if (state.periodMode === '7days') {
      state.periodStart.setDate(state.periodStart.getDate() + delta * 7);
      state.periodEnd.setDate(state.periodEnd.getDate() + delta * 7);
    } else if (state.periodMode === '14days') {
      state.periodStart.setDate(state.periodStart.getDate() + delta * 14);
      state.periodEnd.setDate(state.periodEnd.getDate() + delta * 14);
    } else {
      const daysCount = Math.round((state.periodEnd - state.periodStart) / (1000 * 60 * 60 * 24)) + 1;
      state.periodStart.setDate(state.periodStart.getDate() + delta * daysCount);
      state.periodEnd.setDate(state.periodEnd.getDate() + delta * daysCount);
    }

    if (elInputPeriodStart) elInputPeriodStart.value = formatDateIso(state.periodStart);
    if (elInputPeriodEnd) elInputPeriodEnd.value = formatDateIso(state.periodEnd);

    const days = getPeriodDays();
    if (state.selectedDayIndex >= days.length) {
      state.selectedDayIndex = 0;
    }

    renderAll();
  }

  function formatDateIso(d) {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const date = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${date}`;
  }

  // ==========================================================================
  // Safe Schedule Record Accessor (Compatible with string or object)
  // ==========================================================================
  function getScheduleEntry(staffId, dateStr) {
    const raw = state.schedules[`${staffId}_${dateStr}`];
    if (!raw) return null;
    if (typeof raw === 'string') {
      return { shiftId: raw, otHours: 0, earlyLeaveHours: 0 };
    }
    return {
      shiftId: raw.shiftId,
      otHours: Math.max(0, parseFloat(raw.otHours) || 0),
      earlyLeaveHours: Math.max(0, parseFloat(raw.earlyLeaveHours) || 0)
    };
  }

 // ==========================================================================
// 狀態管理與 Google 試算表同步模組 (含 LocalStorage 離線備份)
// ==========================================================================

// ⚠️ 請填入您在 Google Apps Script 部署後取得的「網頁應用程式網址」
const GAS_WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxJuBoJ27_BWxIgrYtPPJJYu9I37BafK5H17VeUPvJj3Gx7bdP7awriNY_W_IswrSAyuQ/exec"

/**
 * 輔助函式：用來將解析後的 JSON 物件完整套用進 state 中，並執行預設值防呆與資料正規化
 * @param {Object} parsed - 從雲端或本地解析出來的狀態資料
 */
function applyParsedState(parsed) {
  state.staff = parsed.staff || DEFAULT_STAFF;
  state.shifts = parsed.shifts || DEFAULT_SHIFTS;
  state.roles = parsed.roles && parsed.roles.length > 0 ? parsed.roles : [...DEFAULT_ROLES];
  state.schedules = parsed.schedules || {};
  state.periodMode = parsed.periodMode || 'month';
  state._hasSavedPeriod = false;
  if (parsed.periodStartIso && parsed.periodEndIso) {
    const ps = new Date(parsed.periodStartIso);
    const pe = new Date(parsed.periodEndIso);
    if (!isNaN(ps.getTime()) && !isNaN(pe.getTime())) {
      state.periodStart = ps;
      state.periodEnd = pe;
      state._hasSavedPeriod = true;
    }
  }
  state.shiftDisplayLang = parsed.shiftDisplayLang || 'zh';
  state.otMultiplier = typeof parsed.otMultiplier === 'number' ? parsed.otMultiplier : 1.34;
  
  // 初始化法規與檢核規則設定
  state.rules = Object.assign({
    maxDailyShifts: 1,
    maxConsecutiveDays: 6,
    maxDailyHours: 12,
    periodMaxHours: 160,
    monthlyLeaveQuota: 8,
    weekdayShiftMin: {},
    holidayShiftMin: {},
    headcount: { weekdayMin: 3, weekendMin: 2, customDates: [] }
  }, parsed.rules || {});
  
  state.antiPairs = parsed.antiPairs || [];
  state.roleRestrictions = parsed.roleRestrictions || [];
  state.staffRestrictions = Array.isArray(parsed.staffRestrictions) ? parsed.staffRestrictions : [];
  state.shiftFairness = Array.isArray(parsed.shiftFairness) ? parsed.shiftFairness : [];
  state.fairnessGroups = Array.isArray(parsed.fairnessGroups) ? parsed.fairnessGroups : [];
  state.customShiftRequirements = parsed.customShiftRequirements || [];

  // 確保每位員工都有本月應休天數 (leaveQuota)
  state.staff.forEach(s => {
    if (typeof s.leaveQuota !== 'number') s.leaveQuota = 8;
  });

  // 若完全沒有任何班別，加入預設休假班別
  if (state.shifts.length === 0) {
    state.shifts.push({ id: 'shift_off', name: '休假', code: '休', enCode: '休', start: '00:00', end: '00:00', hours: 0, color: '#ffffff', textColor: '#ef4444', bgTransparent: true, targetStaff: 0, isLeave: true });
  }

  // 班別資料正規化：確保假別標記、字體顏色、透明背景與單字元代碼符合規範
  state.shifts.forEach(s => {
    if (typeof s.isLeave !== 'boolean') {
      s.isLeave = s.id === 'shift_off' || s.hours === 0;
    }
    if (!s.textColor) s.textColor = '#ffffff';
    if (typeof s.bgTransparent !== 'boolean') s.bgTransparent = false;
    if (s.code) s.code = s.code.slice(0, 1);
    if (s.enCode) s.enCode = s.enCode.slice(0, 1);
  });
}

/**
 * 載入狀態主函式：優先從 Google 雲端（試算表）同步最新排班資料，
 * 若網路異常或雲端無資料則自動降級讀取本地 LocalStorage 或載入示範資料。
 */
async function loadState() {
  showToast('🔄 正在從 Google 雲端同步排班資料...', 'info');
  let loadedFromCloud = false;

  try {
    // 向 Google Apps Script 發送載入請求
    const response = await fetch(GAS_WEB_APP_URL, {
      method: "POST",
      body: JSON.stringify({ action: "load" })
    });
    const result = await response.json();
    
    // 若成功取得雲端資料，直接套用
    if (result.status === "success" && result.payload) {
      applyParsedState(result.payload);
      loadedFromCloud = true;
      showToast('✅ 成功從 Google 雲端載入最新排班！', 'success');
    }
  } catch (err) {
    console.warn('從雲端載入失敗，嘗試讀取本地備份:', err);
  }

  // 若雲端載入失敗，改從瀏覽器的 LocalStorage 讀取備份
  if (!loadedFromCloud) {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        // 若本地儲存仍是舊版示範假資料（如林雅婷或舊預設班別），自動升級載入 2026-10-18 範本
        const hasLegacyDemo = parsed.staff && parsed.staff.some(s => s.name === '林雅婷' || s.id === 'staff_1');
        if (hasLegacyDemo) {
          initDefaultDemoData();
          showToast('已自動升級載入 2026-10-18 排班範本！', 'success');
        } else {
          applyParsedState(parsed);
          showToast('⚠️ 網路連線異常，已載入本地暫存資料', 'warning');
        }
      } else {
        initDefaultDemoData(); // 若兩者皆無則載入預設 2026-10-18 範本資料
      }
    } catch (e) {
      console.warn('載入本地狀態失敗，改用預設資料:', e);
      initDefaultDemoData();
    }
  }

  // 計算並設定當前的排班週期範圍（若雲端或本地有儲存週期則優先保留）
  if (!state._hasSavedPeriod) {
    const range = calculatePeriodRange(state.periodMode, new Date());
    state.periodStart = range.start;
    state.periodEnd = range.end;
  }

  // 同步 UI 介面的選項數值
  if (elPeriodModeSelect) elPeriodModeSelect.value = state.periodMode;
  if (elInputPeriodStart) elInputPeriodStart.value = formatDateIso(state.periodStart);
  if (elInputPeriodEnd) elInputPeriodEnd.value = formatDateIso(state.periodEnd);
  if (elCustomDateContainer) elCustomDateContainer.style.display = state.periodMode === 'custom' ? 'flex' : 'none';

  updateShiftLangButtonUI();
  findAndSelectToday();
  
  // 資料載入完成後重新渲染所有檢視畫面
  renderAll();
}

/**
 * 自動尋找並選取今天的日期索引
 */
function findAndSelectToday() {
  const days = getPeriodDays();
  const todayIso = formatDateIso(new Date());
  const idx = days.findIndex(d => formatDateIso(d) === todayIso);
  state.selectedDayIndex = idx >= 0 ? idx : 0;
}

/**
 * 儲存狀態主函式：當畫面資料變動時，
 * 同時寫入 LocalStorage（保障離線可用）並非同步上傳至 Google 試算表（雲端同步）。
 */
async function saveState() {
  try {
    const payload = {
      staff: state.staff,
      shifts: state.shifts,
      roles: state.roles,
      schedules: state.schedules,
      periodMode: state.periodMode,
      periodStartIso: state.periodStart ? state.periodStart.toISOString() : null,
      periodEndIso: state.periodEnd ? state.periodEnd.toISOString() : null,
      shiftDisplayLang: state.shiftDisplayLang,
      otMultiplier: state.otMultiplier,
      rules: state.rules,
      antiPairs: state.antiPairs,
      roleRestrictions: state.roleRestrictions,
      staffRestrictions: state.staffRestrictions || [],
      shiftFairness: state.shiftFairness,
      fairnessGroups: state.fairnessGroups || [],
      customShiftRequirements: state.customShiftRequirements || []
    };

    const serialized = JSON.stringify(payload);

    // 1. 寫入本地 LocalStorage 作為快速備份
    localStorage.setItem(STORAGE_KEY, serialized);

    // 2. 上傳完整狀態到 Google 試算表（與 loadState 相同方式，不使用 no-cors 以取得實際回應狀態）
    const response = await fetch(GAS_WEB_APP_URL, {
      method: "POST",
      body: JSON.stringify({ action: "save", payload: payload })
    });
    const result = await response.json();
    if (!result || result.status !== "success") {
      const errMsg = (result && result.message) ? result.message : '雲端回傳非成功狀態';
      console.error('雲端同步失敗:', errMsg);
      return { ok: false, error: errMsg };
    }
    return { ok: true };
  } catch (e) {
    console.error('雲端同步失敗（資料已安全暫存於本地）:', e);
    return { ok: false, error: e.message || '連線失敗' };
  }
}

  /**
   * 當前週期班別隨機，其他週期班別清空
   */
  function generateRandomScheduleForCurrentPeriod() {
    // 1. 其他週期班別清空
    state.schedules = {};

    const periodDays = getPeriodDays();
    if (!periodDays || periodDays.length === 0 || !state.staff || state.staff.length === 0) return;

    const workShifts = state.shifts.filter(s => !s.isLeave && s.hours > 0);
    const offShift = state.shifts.find(s => s.id === 'shift_off') || { id: 'shift_off' };

    const streaks = {};
    const offCounts = {};
    state.staff.forEach(s => {
      streaks[s.id] = 0;
      offCounts[s.id] = 0;
    });

    // 每天目標上班人數（以 8 人名冊而言，平日 5~6 人、假日 5~6 人上班，使每人月休均衡維持在 8 天左右）
    const targetWorking = Math.max(1, Math.min(state.staff.length, Math.round(state.staff.length * 0.75)));
    const minWeekday = (state.rules && state.rules.headcount && state.rules.headcount.weekdayMin) || 3;
    const minWeekend = (state.rules && state.rules.headcount && state.rules.headcount.weekendMin) || 4;
    const maxConsecutive = (state.rules && state.rules.maxConsecutiveDays) || 6;

    periodDays.forEach(d => {
      const dateStr = formatDateIso(d);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      const minStaff = isWeekend ? minWeekend : minWeekday;

      // 檢查休假偏好與連勤上限
      const mustOff = [];
      const canWork = [];

      state.staff.forEach(staff => {
        if (streaks[staff.id] >= maxConsecutive) {
          // 連勤已滿法定上限，強制安排休假
          mustOff.push(staff);
        } else if (staff.offPref !== 'none' && parseInt(staff.offPref, 10) === d.getDay()) {
          // 固定休假偏好
          mustOff.push(staff);
        } else {
          canWork.push(staff);
        }
      });

      // 依休假次數排序：休假次數較多者優先出勤，休假較少者有機會排休
      canWork.sort((a, b) => {
        const diff = offCounts[b.id] - offCounts[a.id];
        return diff !== 0 ? diff : (Math.random() - 0.5);
      });

      const numWorking = Math.min(canWork.length, Math.max(minStaff, targetWorking));
      const working = canWork.slice(0, numWorking);
      const offToday = mustOff.concat(canWork.slice(numWorking));

      // 安排今日休假
      offToday.forEach(staff => {
        state.schedules[`${staff.id}_${dateStr}`] = { shiftId: offShift.id, otHours: 0 };
        streaks[staff.id] = 0;
        offCounts[staff.id] = (offCounts[staff.id] || 0) + 1;
      });

      // 隨機打散出勤同仁並隨機指派可工作班別
      const shuffledWorking = [...working].sort(() => Math.random() - 0.5);
      shuffledWorking.forEach((staff, idx) => {
        if (workShifts.length > 0) {
          const shift = workShifts[idx % workShifts.length];
          state.schedules[`${staff.id}_${dateStr}`] = { shiftId: shift.id, otHours: 0 };
        } else {
          state.schedules[`${staff.id}_${dateStr}`] = { shiftId: offShift.id, otHours: 0 };
        }
        streaks[staff.id] = (streaks[staff.id] || 0) + 1;
      });
    });
  }

  function initDefaultDemoData() {
    // 1. 範本只針對人員、班別設定復原
    state.staff = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE.staff));
    state.shifts = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE.shifts));
    state.roles = (DEFAULT_TEMPLATE.roles && DEFAULT_TEMPLATE.roles.length > 0)
      ? [...DEFAULT_TEMPLATE.roles]
      : ['店長', '正職', '工讀生', '老闆'];

    state.rules = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE.rules || {
      maxDailyShifts: 1,
      maxConsecutiveDays: 6,
      maxDailyHours: 12,
      periodMaxHours: 160,
      monthlyLeaveQuota: 8,
      weekdayShiftMin: {},
      holidayShiftMin: {},
      headcount: { weekdayMin: 3, weekendMin: 4, customDates: [] }
    }));
    state.antiPairs = [...(DEFAULT_TEMPLATE.antiPairs || [])];
    state.roleRestrictions = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE.roleRestrictions || []));
    state.staffRestrictions = JSON.parse(JSON.stringify(DEFAULT_TEMPLATE.staffRestrictions || []));
    state.shiftFairness = [...(DEFAULT_TEMPLATE.shiftFairness || [])];
    state.otMultiplier = typeof DEFAULT_TEMPLATE.otMultiplier === 'number' ? DEFAULT_TEMPLATE.otMultiplier : 1.34;
    state.shiftDisplayLang = DEFAULT_TEMPLATE.shiftDisplayLang || 'zh';

    // 規範化班別資料
    state.shifts.forEach(s => {
      if (typeof s.isLeave !== 'boolean') s.isLeave = s.id === 'shift_off' || s.hours === 0;
      if (!s.textColor) s.textColor = '#ffffff';
      if (typeof s.bgTransparent !== 'boolean') s.bgTransparent = false;
      if (s.code) s.code = s.code.slice(0, 1);
      if (s.enCode) s.enCode = s.enCode.slice(0, 1);
    });

    state.staff.forEach(s => {
      if (typeof s.leaveQuota !== 'number') s.leaveQuota = 8;
    });

    // 2. 當前週期班別隨機，其他週期班別清空
    const range = calculatePeriodRange(state.periodMode || 'month', new Date());
    state.periodStart = range.start;
    state.periodEnd = range.end;

    generateRandomScheduleForCurrentPeriod();

    saveState();
  }

  // ==========================================================================
  // Calculations & Compliance Violations Inspector
  // ==========================================================================
  function getStaffHoursBreakdown(staffId, periodDays) {
    let normalHours = 0;
    let otHours = 0;
    let earlyLeaveHours = 0;

    periodDays.forEach(d => {
      const dateStr = formatDateIso(d);
      const entry = getScheduleEntry(staffId, dateStr);
      if (entry && entry.shiftId) {
        const shift = state.shifts.find(s => s.id === entry.shiftId);
        if (shift && shift.hours) {
          normalHours += shift.hours;
        }
        if (entry.otHours > 0) {
          otHours += entry.otHours;
        }
        if (entry.earlyLeaveHours > 0) {
          earlyLeaveHours += entry.earlyLeaveHours;
        }
      }
    });

    return {
      normalHours,
      otHours,
      earlyLeaveHours,
      totalHours: normalHours + otHours - earlyLeaveHours
    };
  }

  /**
   * Evaluates all violations and scheduling conflicts according to customizable rules.
   * Includes headcount adequacy verification for Weekdays, Weekends, and Custom dates.
   */
  function getAllViolations() {
    const periodDays = getPeriodDays();
    const violations = [];
    const maxConsecutive = state.rules.maxConsecutiveDays || 6;
    const maxDailyHours = state.rules.maxDailyHours || 12;
    const periodWeeks = Math.max(1, periodDays.length / 7);

    // 1. Staff-level checks (Period Overtime, Leave Quota, Consecutive days, Daily Hours, Role Restrictions)
    const configuredPeriodMaxHours = (state.rules && typeof state.rules.periodMaxHours === 'number') ? state.rules.periodMaxHours : 160;
    const configuredMonthlyLeaves = (state.rules && typeof state.rules.monthlyLeaveQuota === 'number') ? state.rules.monthlyLeaveQuota : 8;

    state.staff.forEach(staff => {
      const breakdown = getStaffHoursBreakdown(staff.id, periodDays);

      // 週期工時超量：依據自訂義設定的時數上限，超過才顯示異常
      if (breakdown.totalHours > configuredPeriodMaxHours) {
        violations.push({
          staffId: staff.id,
          staffName: staff.name,
          date: '整期累計',
          type: 'overtime',
          title: '週期工時超量',
          desc: `${staff.name} 當期工時達 ${breakdown.totalHours}h (含加班 ${breakdown.otHours}h)，超過設定上限 ${configuredPeriodMaxHours}h`
        });
      }

      // 休假未足額：比對應休天數設定，未足額顯示異常，足額則正常不顯示
      let actualLeaves = 0;
      periodDays.forEach(d => {
        const dateStr = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateStr);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(s => s.id === entry.shiftId);
          if (shift && (shift.isLeave || shift.hours === 0)) {
            actualLeaves++;
          }
        }
      });

      if (actualLeaves < configuredMonthlyLeaves) {
        violations.push({
          staffId: staff.id,
          staffName: staff.name,
          date: '整期累計',
          type: 'leave-shortage',
          title: '休假未足額',
          desc: `${staff.name} 當期排定休假 ${actualLeaves} 天，未達應休天數設定 ${configuredMonthlyLeaves} 天（尚缺 ${configuredMonthlyLeaves - actualLeaves} 天）`
        });
      }

      // Check Consecutive work days
      let consecutive = 0;
      let streakStartDate = null;
      periodDays.forEach(d => {
        const dateStr = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateStr);
        const shift = entry ? state.shifts.find(s => s.id === entry.shiftId) : null;
        const isWorking = shift && !shift.isLeave && shift.hours > 0;

        if (isWorking) {
          if (consecutive === 0) streakStartDate = dateStr;
          consecutive++;
          if (consecutive > maxConsecutive) {
            violations.push({
              staffId: staff.id,
              staffName: staff.name,
              date: dateStr,
              type: 'consecutive',
              title: '連續出勤過長',
              desc: `${staff.name} 從 ${streakStartDate} 起已連續出勤 ${consecutive} 天，超過法定上限 ${maxConsecutive} 天`
            });
          }
        } else {
          consecutive = 0;
          streakStartDate = null;
        }

        // Check Daily Hours (Shift hours + overtime)
        if (entry && shift) {
          const dailyTotal = (shift.hours || 0) + (entry.otHours || 0);
          if (dailyTotal > maxDailyHours) {
            violations.push({
              staffId: staff.id,
              staffName: staff.name,
              date: dateStr,
              type: 'daily-hours',
              title: '單日工時超限',
              desc: `${staff.name} 於 ${dateStr} 排定班別 (${shift.hours}h) 加班 (${entry.otHours}h)，單日總計 ${dailyTotal}h 超過單日上限 ${maxDailyHours}h`
            });
          }
        }

        // Check Role Restrictions
        if (entry && shift) {
          const isRestricted = state.roleRestrictions.some(r => r.role === staff.role && r.shiftId === shift.id);
          if (isRestricted) {
            violations.push({
              staffId: staff.id,
              staffName: staff.name,
              date: dateStr,
              type: 'role-restrict',
              title: '職位限制衝突',
              desc: `${staff.name} 職位為「${staff.role}」，依排班約束不可排定「${shift.name}」`
            });
          }

          // Check Staff Restrictions (特定人員不能上特定班別)
          const isStaffRestricted = (state.staffRestrictions || []).some(r => r.staffId === staff.id && r.shiftId === shift.id);
          if (isStaffRestricted) {
            violations.push({
              staffId: staff.id,
              staffName: staff.name,
              date: dateStr,
              type: 'staff-restrict',
              title: '人員班別限制衝突',
              desc: `${staff.name} 設有個人班別限制，不可排定「${shift.name}」`
            });
          }
        }
      });
    });

    // 2. Day-level checks (Anti-pair conflicts, Headcount adequacy for weekday/weekend/custom)
    const headcountRules = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };

    periodDays.forEach(d => {
      const dateStr = formatDateIso(d);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;

      // Determine required minimum headcount
      let requiredMin = isWeekend ? (headcountRules.weekendMin || 2) : (headcountRules.weekdayMin || 3);
      if (headcountRules.customDates) {
        const customMatch = headcountRules.customDates.find(c => c.date === dateStr);
        if (customMatch && typeof customMatch.min === 'number') {
          requiredMin = customMatch.min;
        }
      }

      // Count working staff on this day
      let activeWorkingCount = 0;
      const workingStaffIds = [];

      state.staff.forEach(staff => {
        const entry = getScheduleEntry(staff.id, dateStr);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(s => s.id === entry.shiftId);
          if (shift && !shift.isLeave && shift.hours > 0) {
            activeWorkingCount++;
            workingStaffIds.push(staff.id);
          }
        }
      });

      // Check Headcount Adequacy
      if (activeWorkingCount < requiredMin) {
        violations.push({
          staffId: 'system',
          staffName: '當日執勤人力',
          date: dateStr,
          type: 'headcount-shortage',
          title: '執勤人力不足',
          desc: `${dateStr} (${DAY_NAMES_ZH[d.getDay()]}) 實際執勤 ${activeWorkingCount} 人，低於規定最低人力 ${requiredMin} 人`
        });
      }

      // Check Anti-Pair Conflicts
      state.antiPairs.forEach(pair => {
        if (workingStaffIds.includes(pair[0]) && workingStaffIds.includes(pair[1])) {
          const staffA = state.staff.find(s => s.id === pair[0]);
          const staffB = state.staff.find(s => s.id === pair[1]);
          violations.push({
            staffId: `${pair[0]}_${pair[1]}`,
            staffName: `${staffA ? staffA.name : 'A'} & ${staffB ? staffB.name : 'B'}`,
            date: dateStr,
            type: 'anti-pair',
            title: '搭檔互斥衝突',
            desc: `${staffA ? staffA.name : '同仁A'} 與 ${staffB ? staffB.name : '同仁B'} 被設定為互斥搭檔，但於 ${dateStr} 同時出勤！`
          });
        }
      });
    });

    return violations;
  }

  // ==========================================================================
  // Display & UI Language Switching
  // ==========================================================================
  function toggleShiftDisplayLang() {
    state.shiftDisplayLang = state.shiftDisplayLang === 'zh' ? 'en' : 'zh';
    saveState();
    updateShiftLangButtonUI();
    renderAll();
    const label = state.shiftDisplayLang === 'zh' ? '繁體中文' : 'English (英文代碼)';
    showToast(`🔤 班別顯示模式已切換為：${label}`, 'info');
  }

  function updateShiftLangButtonUI() {
    if (elLabelShiftLangTable) {
      elLabelShiftLangTable.textContent = state.shiftDisplayLang === 'en' ? 'EN 英文代碼' : '中文顯示';
    }
    if (elBtnToggleShiftLangTable) {
      if (state.shiftDisplayLang === 'en') {
        elBtnToggleShiftLangTable.classList.add('btn-primary');
        elBtnToggleShiftLangTable.classList.remove('btn-secondary');
      } else {
        elBtnToggleShiftLangTable.classList.remove('btn-primary');
        elBtnToggleShiftLangTable.classList.add('btn-secondary');
      }
    }
  }

  function getShiftDisplayShort(shift) {
    if (!shift) return '-';
    if (state.shiftDisplayLang === 'en') {
      const code = shift.enCode || shift.code || shift.name || '';
      return code.slice(0, 1).toUpperCase();
    }
    const code = shift.code || shift.name || '';
    return code.slice(0, 1);
  }

  function getShiftDisplayTitle(shift) {
    if (!shift) return '';
    if (state.shiftDisplayLang === 'en') {
      return `${shift.name} [${shift.enCode || shift.code}]`;
    }
    return `${shift.name} [${shift.code}]`;
  }

  // 取得班別顯示樣式：勾選底色透明時，黑字改白底、白字改黑底；未勾選則完全依據使用者設定
  function getShiftPillStyle(shift) {
    if (!shift) return { bg: 'transparent', color: 'inherit', border: 'none', isTransparent: false };
    const textColor = shift.textColor || '#ffffff';

    if (shift.bgTransparent) {
      // 所有的班別當勾選底色透明時，觀看時黑色字體背景改白色，白色字體背景改黑色。
      let isDarkText = false;
      if (textColor.startsWith('#')) {
        const hex = textColor.replace('#', '');
        const r = parseInt(hex.length === 3 ? hex[0] + hex[0] : hex.slice(0, 2), 16) || 0;
        const g = parseInt(hex.length === 3 ? hex[1] + hex[1] : hex.slice(2, 4), 16) || 0;
        const b = parseInt(hex.length === 3 ? hex[2] + hex[2] : hex.slice(4, 6), 16) || 0;
        const brightness = (r * 299 + g * 587 + b * 114) / 1000;
        isDarkText = brightness < 128;
      } else if (textColor.toLowerCase() === 'black') {
        isDarkText = true;
      }

      const bg = isDarkText ? '#ffffff' : '#000000';
      const border = isDarkText ? '1px solid rgba(0, 0, 0, 0.2)' : '1px solid rgba(255, 255, 255, 0.3)';
      return {
        bg,
        color: textColor, // 依照設定
        border,
        isTransparent: true
      };
    } else {
      // 其他狀況就依照我的設定 (背景為 shift.color，文字為 shift.textColor)
      return {
        bg: shift.color || '#10b981',
        color: textColor, // 依照設定
        border: 'none',
        isTransparent: false
      };
    }
  }

  // ==========================================================================
  // Universal Staff Drag-to-Reorder Helper (支援滑鼠與觸控上下拖曳調整人員順序 + 動畫回饋)
  // ==========================================================================
  function attachStaffDragReorder(container, itemSelector, handleSelector, onAfterReorder, axis = 'y') {
    if (!container) return;
    if (container.dataset.dragReorderBound === '1') return;
    container.dataset.dragReorderBound = '1';

    container.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest(handleSelector);
      if (!handle || !container.contains(handle)) return;

      const draggedItem = handle.closest(itemSelector);
      if (!draggedItem || !container.contains(draggedItem)) return;

      e.preventDefault();
      e.stopPropagation();

      if (navigator.vibrate) navigator.vibrate(10);

      let lastPointerX = e.clientX;
      let lastPointerY = e.clientY;
      let offsetX = 0;
      let offsetY = 0;

      draggedItem.classList.add('is-dragging-staff');
      draggedItem.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}

      const animateSwap = (sibling, insertFn) => {
        const prevRect = sibling.getBoundingClientRect();
        const prevDraggedRect = draggedItem.getBoundingClientRect();

        insertFn();

        const newDraggedRect = draggedItem.getBoundingClientRect();
        offsetX += prevDraggedRect.left - newDraggedRect.left;
        offsetY += prevDraggedRect.top - newDraggedRect.top;
        draggedItem.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(1.02)`;

        const newRect = sibling.getBoundingClientRect();
        const dx = prevRect.left - newRect.left;
        const dy = prevRect.top - newRect.top;
        if (dx !== 0 || dy !== 0) {
          sibling.style.transition = 'none';
          sibling.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
          void sibling.offsetWidth;
          sibling.style.transition = 'transform 0.18s cubic-bezier(0.2, 0, 0, 1)';
          sibling.style.transform = 'translate3d(0, 0, 0)';
        }

        if (navigator.vibrate) navigator.vibrate(6);
      };

      const moveHandler = (moveEvent) => {
        const clientX = moveEvent.clientX;
        const clientY = moveEvent.clientY;
        offsetX += clientX - lastPointerX;
        offsetY += clientY - lastPointerY;
        lastPointerX = clientX;
        lastPointerY = clientY;

        if (axis === 'xy') {
          draggedItem.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0) scale(1.02)`;
        } else {
          draggedItem.style.transform = `translate3d(0, ${offsetY}px, 0) scale(1.02)`;
        }

        const siblings = Array.from(container.querySelectorAll(itemSelector));
        for (const sibling of siblings) {
          if (sibling === draggedItem) continue;
          const rect = sibling.getBoundingClientRect();

          if (axis === 'xy') {
            if (
              clientX >= rect.left &&
              clientX <= rect.right &&
              clientY >= rect.top &&
              clientY <= rect.bottom
            ) {
              const midX = rect.left + rect.width / 2;
              animateSwap(sibling, () => {
                if (clientX < midX) {
                  container.insertBefore(draggedItem, sibling);
                } else {
                  container.insertBefore(draggedItem, sibling.nextSibling);
                }
              });
              break;
            }
          } else {
            const midY = rect.top + rect.height / 2;
            const draggedIdx = siblings.indexOf(draggedItem);
            const siblingIdx = siblings.indexOf(sibling);
            if (draggedIdx < siblingIdx && clientY > midY) {
              animateSwap(sibling, () => container.insertBefore(draggedItem, sibling.nextSibling));
              break;
            } else if (draggedIdx > siblingIdx && clientY < midY) {
              animateSwap(sibling, () => container.insertBefore(draggedItem, sibling));
              break;
            }
          }
        }
      };

      const endHandler = () => {
        draggedItem.classList.remove('is-dragging-staff');
        draggedItem.style.transition = 'transform 0.18s cubic-bezier(0.2, 0, 0, 1)';
        draggedItem.style.transform = 'translate3d(0, 0, 0) scale(1)';

        setTimeout(() => {
          draggedItem.style.transition = '';
          draggedItem.style.transform = '';
          container.querySelectorAll(itemSelector).forEach(el => {
            el.style.transition = '';
            el.style.transform = '';
          });
        }, 200);

        document.removeEventListener('pointermove', moveHandler);
        document.removeEventListener('pointerup', endHandler);
        document.removeEventListener('pointercancel', endHandler);

        const newOrderedIds = Array.from(container.querySelectorAll(itemSelector))
          .map(el => el.dataset.staffId)
          .filter(Boolean);

        if (newOrderedIds.length === state.staff.length) {
          const staffMap = new Map(state.staff.map(s => [s.id, s]));
          const reordered = newOrderedIds.map(id => staffMap.get(id)).filter(Boolean);
          if (reordered.length === state.staff.length) {
            const changed = reordered.some((s, idx) => s.id !== state.staff[idx].id);
            if (changed) {
              state.staff = reordered;
              saveState();
              renderAll();
              if (typeof onAfterReorder === 'function') onAfterReorder();
              const settled = container.querySelector(`${itemSelector}[data-staff-id="${draggedItem.dataset.staffId}"]`);
              if (settled) settled.classList.add('staff-drop-settled');
              showToast('已更新人員排列順序', 'success');
            }
          }
        }
      };

      document.addEventListener('pointermove', moveHandler);
      document.addEventListener('pointerup', endHandler);
      document.addEventListener('pointercancel', endHandler);
    });
  }

  // ==========================================================================
  // VIEW 1: Calendar View with Staff Switcher (月曆檢視排班與人員切換)
  // ==========================================================================
  function renderMobileDayView() {
    const periodDays = getPeriodDays();
    if (periodDays.length === 0) return;

    if (state.staff.length === 0) {
      if (elCalendarStaffSelector) elCalendarStaffSelector.innerHTML = '<span style="font-size:0.8rem;color:var(--text-muted);">尚無員工</span>';
      if (elDaySummaryTitle) elDaySummaryTitle.textContent = '請先新增員工';
      if (elDaySummaryHeadcount) elDaySummaryHeadcount.innerHTML = '-';
      if (elMobileStaffCards) elMobileStaffCards.innerHTML = '';
      return;
    }

    // Ensure selectedCalendarStaffId is valid
    let selectedStaff = state.staff.find(s => s.id === state.selectedCalendarStaffId);
    if (!selectedStaff) {
      selectedStaff = state.staff[0];
      state.selectedCalendarStaffId = selectedStaff.id;
    }

    // 1. Render Collapsible Staff Selector Menu (with drag-to-reorder handle)
    const triggerLabelEl = document.getElementById('calendar-staff-trigger-label');
    const triggerBtnEl = document.getElementById('btn-calendar-staff-trigger');
    if (triggerLabelEl) {
      triggerLabelEl.innerHTML = `
        <span class="calendar-staff-dot" style="background:${selectedStaff.color};"></span>
        <span>${escapeHtml(selectedStaff.name)}</span>
        <span class="staff-role-badge" style="font-size:0.68rem;">${escapeHtml(selectedStaff.role)}</span>
      `;
    }

    if (elCalendarStaffSelector) {
      elCalendarStaffSelector.innerHTML = '';
      state.staff.forEach(staff => {
        const item = document.createElement('div');
        const isActive = staff.id === selectedStaff.id;
        item.className = `calendar-staff-menu-item ${isActive ? 'active' : ''}`;
        item.dataset.staffId = staff.id;
        item.setAttribute('role', 'option');
        item.setAttribute('aria-selected', isActive ? 'true' : 'false');
        item.innerHTML = `
          <div class="calendar-staff-menu-item-left">
            <span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span>
            <span class="calendar-staff-dot" style="background:${staff.color};"></span>
            <span>${escapeHtml(staff.name)}</span>
            <span class="staff-role-badge" style="font-size:0.68rem;">${escapeHtml(staff.role)}</span>
          </div>
          <span>${isActive ? '✓' : ''}</span>
        `;
        item.addEventListener('click', (e) => {
          if (e.target.closest('.staff-drag-handle')) return;
          state.selectedCalendarStaffId = staff.id;
          elCalendarStaffSelector.classList.remove('open');
          if (triggerBtnEl) triggerBtnEl.setAttribute('aria-expanded', 'false');
          renderMobileDayView();
        });
        elCalendarStaffSelector.appendChild(item);
      });
      attachStaffDragReorder(elCalendarStaffSelector, '.calendar-staff-menu-item', '.staff-drag-handle');
    }

    // 2. Render Staff Summary Banner
    const breakdown = getStaffHoursBreakdown(selectedStaff.id, periodDays);
    let leaveCount = 0;
    periodDays.forEach(d => {
      const entry = getScheduleEntry(selectedStaff.id, formatDateIso(d));
      if (entry && entry.shiftId) {
        const sh = state.shifts.find(s => s.id === entry.shiftId);
        if (sh && (sh.isLeave || sh.hours === 0)) leaveCount++;
      }
    });

    if (elDaySummaryTitle) {
      const firstDay = periodDays[0];
      const lastDay = periodDays[periodDays.length - 1];
      const rangeStr = (firstDay.getMonth() === lastDay.getMonth())
        ? `${firstDay.getFullYear()}年${firstDay.getMonth() + 1}月`
        : `${firstDay.getMonth() + 1}/${firstDay.getDate()} ~ ${lastDay.getMonth() + 1}/${lastDay.getDate()}`;
      elDaySummaryTitle.innerHTML = `
        <span style="display:inline-flex;align-items:center;gap:0.4rem;">
          <span class="calendar-staff-dot" style="background:${selectedStaff.color};width:11px;height:11px;"></span>
          <span>${escapeHtml(selectedStaff.name)}</span>
          <span class="staff-role-badge">${escapeHtml(selectedStaff.role)}</span>
          <span style="font-size:0.78rem;color:var(--text-muted);font-weight:500;">(${rangeStr})</span>
        </span>
      `;
    }

    if (elDaySummaryHeadcount) {
      elDaySummaryHeadcount.innerHTML = `
        <div class="day-headcount-wrapper" style="gap:0.6rem;font-size:0.82rem;">
          <span>工時 <b>${breakdown.totalHours}h</b></span>
          <span>休假 <b>${leaveCount}</b> 天</span>
        </div>
      `;
    }

    // 3. Render 7-Column Calendar Grid for Selected Staff
    if (elMobileStaffCards) {
      elMobileStaffCards.innerHTML = '';
      const grid = document.createElement('div');
      grid.className = 'calendar-grid';

      // Weekday headers (日 ~ 六)
      DAY_NAMES_SHORT_ZH.forEach((dayChar, idx) => {
        const hdr = document.createElement('div');
        const isWk = idx === 0 || idx === 6;
        hdr.className = `calendar-weekday-header ${isWk ? 'is-weekend' : ''}`;
        hdr.textContent = dayChar;
        grid.appendChild(hdr);
      });

      // Leading empty cells to align first day of period with its weekday
      const leadingEmptyCount = periodDays[0].getDay();
      for (let i = 0; i < leadingEmptyCount; i++) {
        const emptyCell = document.createElement('div');
        emptyCell.className = 'calendar-empty-cell';
        grid.appendChild(emptyCell);
      }

      const todayIso = formatDateIso(new Date());

      periodDays.forEach((d, idx) => {
        const dateIso = formatDateIso(d);
        const dow = d.getDay();
        const isWk = dow === 0 || dow === 6;
        const isToday = dateIso === todayIso;
        const dayName = state.shiftDisplayLang === 'en' ? DAY_NAMES_EN[dow] : DAY_NAMES_ZH[dow];

        const entry = getScheduleEntry(selectedStaff.id, dateIso);
        const shift = entry && entry.shiftId ? state.shifts.find(s => s.id === entry.shiftId) : null;

        const cell = document.createElement('div');
        cell.className = `calendar-day-cell ${isWk ? 'is-weekend' : ''} ${isToday ? 'is-today' : ''}`;

        const dateLabel = (idx === 0 || d.getDate() === 1)
          ? `${d.getMonth() + 1}/${d.getDate()}`
          : `${d.getDate()}`;

        let shiftHtml = `<div class="calendar-day-shift is-empty">-</div>`;
        if (shift) {
          const pStyle = getShiftPillStyle(shift);
          const shiftText = getShiftDisplayShort(shift);
          const otText = (entry && entry.otHours > 0) ? `<span class="ot-badge" style="font-size:0.6rem;margin-left:2px;">+${entry.otHours}h</span>` : '';
          const elText = (entry && entry.earlyLeaveHours > 0) ? `<span class="ot-badge" style="font-size:0.6rem;margin-left:2px;background:rgba(239,68,68,0.28);color:#fee2e2;">-${entry.earlyLeaveHours}h</span>` : '';

          shiftHtml = `
            <div class="calendar-day-shift" style="background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};" title="${escapeHtml(shift.name)} ${shift.start}~${shift.end}">
              <span>${escapeHtml(shiftText)}</span>${otText}${elText}
            </div>
          `;
        }

        cell.innerHTML = `
          <div class="calendar-day-top">
            <span class="calendar-day-num">${dateLabel}</span>
          </div>
          ${shiftHtml}
        `;

        cell.addEventListener('click', () => {
          if (window.innerWidth <= 768) {
            openBottomSheet(selectedStaff, dateIso, dayName);
          } else {
            openShiftPicker(selectedStaff.id, dateIso, cell);
          }
        });

        grid.appendChild(cell);
      });

      elMobileStaffCards.appendChild(grid);
    }
  }

  function editDayHeadcountTarget(dateIso, dayOfWeek, currentVal) {
    const isWk = dayOfWeek === 0 || dayOfWeek === 6;
    const dayTypeStr = isWk ? '假日' : '平日';
    const input = prompt(`【人力設定連動除錯】\n請設定 ${dateIso} (${dayTypeStr}) 所需最低出勤人力 (人)：\n\n・輸入數字：更新此日期之特殊最低人力\n・輸入 c 或 clear：清除此日期特殊設定，回歸${dayTypeStr}預設值 (${isWk ? (state.rules.headcount.weekendMin || 2) : (state.rules.headcount.weekdayMin || 3)}人)\n・若需修改全域平日/假日通則，請至「除錯」中設定`, currentVal);

    if (input === null) return;
    const trimmed = input.trim().toLowerCase();
    state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
    state.rules.headcount.customDates = state.rules.headcount.customDates || [];

    if (trimmed === 'c' || trimmed === 'clear') {
      state.rules.headcount.customDates = state.rules.headcount.customDates.filter(c => c.date !== dateIso);
      saveState();
      renderAll();
      renderHeadcountRulesUI();
      showToast(`已清除 ${dateIso} 特殊人力設定，回歸${dayTypeStr}通則`, 'info');
      return;
    }

    const val = parseInt(trimmed, 10);
    if (isNaN(val) || val < 0) {
      showToast('請輸入有效的人數數字', 'warning');
      return;
    }

    state.rules.headcount.customDates = state.rules.headcount.customDates.filter(c => c.date !== dateIso);
    state.rules.headcount.customDates.push({ date: dateIso, min: val });
    saveState();
    renderAll();
    renderHeadcountRulesUI();
    showToast(`已將 ${dateIso} 最低人力需求設定為 ${val} 人（已同步至除錯人力設定）`, 'success');
  }

  // ==========================================================================
  // VIEW 2: Staff-Centric Weekly Cards Mode
  // ==========================================================================
  function renderStaffView() {
    if (!elStaffWeeklyList) return;
    elStaffWeeklyList.innerHTML = '';

    const days = getPeriodDays();

    state.staff.forEach(staff => {
      const breakdown = getStaffHoursBreakdown(staff.id, days);
      const card = document.createElement('div');
      card.className = 'staff-weekly-card';
      card.dataset.staffId = staff.id;

      const header = document.createElement('div');
      header.className = 'staff-weekly-card-header';

      // Build shift count summary according to state.shifts order with color badges
      const workShifts = state.shifts.filter(s => !s.isLeave);
      const shiftCounts = {};
      workShifts.forEach(sh => { shiftCounts[sh.id] = 0; });

      days.forEach(d => {
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        if (entry && entry.shiftId && shiftCounts[entry.shiftId] !== undefined) {
          shiftCounts[entry.shiftId]++;
        }
      });

      let badgesHtml = '<div class="staff-summary-container">';
      workShifts.forEach(shift => {
        const code = getShiftDisplayShort(shift);
        const count = shiftCounts[shift.id] || 0;
        const pStyle = getShiftPillStyle(shift);
        badgesHtml += `
          <span class="staff-shift-count-badge" style="background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};">
            ${escapeHtml(code)} ${count}
          </span>
        `;
      });

      // 新增休假計數
      let leaveDaysCount = 0;
      days.forEach(d => {
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(s => s.id === entry.shiftId);
          if (shift && (shift.isLeave || shift.hours === 0)) {
            leaveDaysCount++;
          }
        }
      });

      badgesHtml += `
        <span class="staff-shift-count-badge" style="background:rgba(239, 68, 68, 0.15);color:var(--accent-danger);border:1px solid rgba(239, 68, 68, 0.4);" title="當期累計排定休假天數">
          休 ${leaveDaysCount}
        </span>
      `;

      badgesHtml += `
        <span class="staff-hours-divider"></span>
        <div class="staff-hours-wrapper">
          <div class="staff-ot-el-stacked">
            <span class="staff-ot-line">+${breakdown.otHours}h</span>
            <span class="staff-el-line">-${breakdown.earlyLeaveHours}h</span>
          </div>
          <span class="staff-hours-total">時數: ${breakdown.totalHours}H</span>
        </div>
      </div>`;

      header.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.65rem;">
          <span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span>
          <div class="staff-avatar" style="background:${staff.color};width:32px;height:32px;font-size:0.8rem;">
            ${staff.name.slice(0, 1)}
          </div>
          <div>
            <span style="font-weight:700;font-size:0.95rem;color:var(--text-primary);">${escapeHtml(staff.name)}</span>
            <span class="staff-role-badge">${escapeHtml(staff.role)}</span>
          </div>
        </div>
        ${badgesHtml}
      `;
      card.appendChild(header);

      const grid = document.createElement('div');
      grid.className = 'staff-weekly-days-grid';

      days.forEach(d => {
        const dateIso = formatDateIso(d);
        const dayTitle = `${d.getMonth() + 1}/${d.getDate()}(${DAY_NAMES_SHORT_ZH[d.getDay()]})`;
        const dayName = state.shiftDisplayLang === 'en' ? DAY_NAMES_EN[d.getDay()] : DAY_NAMES_ZH[d.getDay()];
        const entry = getScheduleEntry(staff.id, dateIso);
        const shift = entry && entry.shiftId ? state.shifts.find(s => s.id === entry.shiftId) : null;

        const pill = document.createElement('div');
        pill.className = 'staff-day-pill';
        if (shift) {
          const pillStyle = getShiftPillStyle(shift);
          pill.style.backgroundColor = pillStyle.bg;
          pill.style.borderColor = pillStyle.border;
          pill.style.color = pillStyle.color;
          if (pillStyle.isTransparent) {
            pill.classList.add('is-transparent');
          }
          const codeText = getShiftDisplayShort(shift);
          const otText = entry.otHours > 0 ? `<span class="ot-badge">+${entry.otHours}h</span>` : '';
          const elText = (entry.earlyLeaveHours || 0) > 0 ? `<span class="ot-badge" style="background:rgba(239,68,68,0.25);color:#ef4444;">-${entry.earlyLeaveHours}h</span>` : '';
          pill.innerHTML = `
            <span class="staff-day-pill-name" style="font-size:0.62rem;white-space:nowrap;color:${pillStyle.color};opacity:0.85;">${dayTitle}</span>
            <span class="staff-day-pill-code" style="color:${pillStyle.color};font-weight:800;">${codeText} ${otText}${elText}</span>
          `;
        } else {
          pill.innerHTML = `
            <span class="staff-day-pill-name" style="font-size:0.62rem;white-space:nowrap;">${dayTitle}</span>
            <span class="staff-day-pill-code" style="color:var(--text-muted);">-</span>
          `;
        }

        pill.addEventListener('click', () => {
          openBottomSheet(staff, dateIso, dayName);
        });

        grid.appendChild(pill);
      });

      card.appendChild(grid);
      elStaffWeeklyList.appendChild(card);
    });
    attachStaffDragReorder(elStaffWeeklyList, '.staff-weekly-card', '.staff-drag-handle');
  }

  // ==========================================================================
  // VIEW 3: Compact Schedule Table Mode
  // ==========================================================================
  function renderTable() {
    if (!elTableHeader || !elTableBody || !elTableFooter) return;
    const periodDays = getPeriodDays();
    const todayIso = formatDateIso(new Date());

    // 1. Table Header
    const trDateLabel = state.shiftDisplayLang === 'en' ? 'Date' : '日期';
    const blNameLabel = state.shiftDisplayLang === 'en' ? 'Name' : '姓名';
    elTableHeader.innerHTML = `
      <th class="col-staff diagonal-header-cell">
        <div class="diagonal-box">
          <span class="diagonal-tr">${trDateLabel}</span>
          <span class="diagonal-bl">${blNameLabel}</span>
        </div>
      </th>
    `;
    periodDays.forEach(d => {
      const dateIso = formatDateIso(d);
      const isToday = dateIso === todayIso;
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;
      // Dates ALWAYS shown in Chinese regardless of shift lang
      const dayNameShort = DAY_NAMES_SHORT_ZH[d.getDay()];
      const dayFormatted = `${d.getDate()}`;

      const th = document.createElement('th');
      th.className = `day-header-cell ${isToday ? 'is-today' : ''} ${isWeekend ? 'is-weekend' : ''}`;
      th.innerHTML = `
        <div class="day-name">${dayNameShort}</div>
        <div class="day-date">${dayFormatted}</div>
      `;
      elTableHeader.appendChild(th);
    });

    const thTotal = document.createElement('th');
    thTotal.className = 'col-total';
    thTotal.textContent = '工時';
    elTableHeader.appendChild(thTotal);

    // 2. Table Body (Staff Rows)
    elTableBody.innerHTML = '';
    state.staff.forEach(staff => {
      const tr = document.createElement('tr');
      tr.dataset.staffId = staff.id;

      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';
      const tdStaff = document.createElement('td');
      tdStaff.className = 'staff-row-cell';
      tdStaff.innerHTML = `
        <div class="staff-profile-card">
          <span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span>
          <span class="staff-name" title="${escapeHtml(staff.name)} (${escapeHtml(staff.role)})">${escapeHtml(staff.name)}</span>${roleInitialHtml}
        </div>
      `;
      tr.appendChild(tdStaff);

      periodDays.forEach(d => {
        const dateIso = formatDateIso(d);
        const dayName = state.shiftDisplayLang === 'en' ? DAY_NAMES_EN[d.getDay()] : DAY_NAMES_ZH[d.getDay()];
        const entry = getScheduleEntry(staff.id, dateIso);
        const shift = entry && entry.shiftId ? state.shifts.find(s => s.id === entry.shiftId) : null;

        const td = document.createElement('td');
        const slot = document.createElement('div');
        slot.className = 'shift-slot';

        if (shift) {
          const shortCode = getShiftDisplayShort(shift);
          const fullTitle = getShiftDisplayTitle(shift);
          const otBadge = entry.otHours > 0 ? `<span class="ot-badge">+${entry.otHours}</span>` : '';
          const elBadge = (entry.earlyLeaveHours || 0) > 0 ? `<span class="ot-badge" style="background:rgba(239,68,68,0.25);color:#ef4444;">-${entry.earlyLeaveHours}</span>` : '';
          const pStyle = getShiftPillStyle(shift);
          const pillClass = pStyle.isTransparent ? 'shift-pill is-transparent' : 'shift-pill';
          const pillStyleStr = `background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};`;

          slot.innerHTML = `
            <div class="${pillClass}" style="${pillStyleStr}" title="${escapeHtml(fullTitle)} ${shift.start}~${shift.end}${entry.otHours > 0 ? ` (加班+${entry.otHours}h)` : ''}${(entry.earlyLeaveHours||0) > 0 ? ` (早退-${entry.earlyLeaveHours}h)` : ''}">
              <div class="shift-pill-title" style="color:${pStyle.color};">
                <span class="shift-code-text" style="color:${pStyle.color};">${shortCode}</span>
                ${otBadge}${elBadge}
              </div>
            </div>
          `;
        } else {
          slot.classList.add('empty-slot');
          slot.innerHTML = `
            <svg class="empty-add-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <line x1="12" y1="5" x2="12" y2="19"></line>
              <line x1="5" y1="12" x2="19" y2="12"></line>
            </svg>
          `;
        }

        slot.addEventListener('click', (e) => {
          e.stopPropagation();
          if (window.innerWidth <= 768) {
            openBottomSheet(staff, dateIso, dayName);
          } else {
            openShiftPicker(staff.id, dateIso, slot);
          }
        });

        td.appendChild(slot);
        tr.appendChild(td);
      });

      const breakdown = getStaffHoursBreakdown(staff.id, periodDays);
      const tdTotal = document.createElement('td');
      tdTotal.className = 'col-total';
      tdTotal.innerHTML = `
        <div class="total-hours-display">
          <span class="hours-num">${breakdown.totalHours}h</span>
          ${breakdown.otHours > 0 ? `<span style="font-size:0.65rem;color:#f59e0b;">(+${breakdown.otHours})</span>` : ''}
          ${breakdown.earlyLeaveHours > 0 ? `<span style="font-size:0.65rem;color:var(--accent-danger);">(-${breakdown.earlyLeaveHours})</span>` : ''}
        </div>
      `;
      tr.appendChild(tdTotal);

      elTableBody.appendChild(tr);
    });
    attachStaffDragReorder(elTableBody, 'tr[data-staff-id]', '.staff-drag-handle');

    // 3. Table Footer (Daily Active Staff Headcount)
    elTableFooter.innerHTML = `<th class="col-staff">出勤</th>`;
    const headcountRules = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };

    periodDays.forEach(d => {
      const dateIso = formatDateIso(d);
      const isWeekend = d.getDay() === 0 || d.getDay() === 6;

      let requiredMin = isWeekend ? headcountRules.weekendMin : headcountRules.weekdayMin;
      if (headcountRules.customDates) {
        const customMatch = headcountRules.customDates.find(c => c.date === dateIso);
        if (customMatch && typeof customMatch.min === 'number') requiredMin = customMatch.min;
      }

      let count = 0;
      state.staff.forEach(s => {
        const entry = getScheduleEntry(s.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(sh => sh.id === entry.shiftId);
          if (shift && !shift.isLeave && shift.hours > 0) {
            count++;
          }
        }
      });

      const th = document.createElement('th');
      const isShort = count < requiredMin;
      th.className = isShort ? 'shortage' : 'adequate';
      th.title = `標準: ${requiredMin}人 / 實際: ${count}人`;
      th.textContent = `${count}`;
      elTableFooter.appendChild(th);
    });

    const thFooterTotal = document.createElement('th');
    thFooterTotal.className = 'col-total';
    thFooterTotal.textContent = '-';
    elTableFooter.appendChild(thFooterTotal);

    // 4. Render Legend Chips
    renderShiftLegend();
  }

  function renderShiftLegend() {
    if (!elLegend) return;
    elLegend.innerHTML = '';

    state.shifts.forEach(shift => {
      const chip = document.createElement('div');
      chip.className = 'legend-chip';
      const code = state.shiftDisplayLang === 'en'
        ? (shift.enCode || shift.code || '')
        : (shift.code || shift.name || '');
      const timeText = (shift.start && shift.end && shift.start !== '-')
        ? `${shift.start} ~ ${shift.end}`
        : (shift.start || '-');
      const pStyle = getShiftPillStyle(shift);

      chip.innerHTML = `
        <span class="legend-color-dot" style="background:${pStyle.bg};border:${pStyle.border};"></span>
        <span class="legend-name" style="padding:1px 6px;border-radius:4px;background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};font-weight:700;">${escapeHtml(shift.name)} [${escapeHtml(code)}]</span>
        <span class="legend-time">${escapeHtml(timeText)}</span>
      `;
      elLegend.appendChild(chip);
    });
  }

  // ==========================================================================
  // VIEW 4: Shift Count Stats Table Mode (班數總表呈現)
  // 顯示在下方，內容使用總表的顯示內容修改：
  // - 姓名欄固定不滑動
  // - 姓名不顯示職稱
  // - 上方日期欄改成班別
  // - 中間顯示對應員工該班別的班數數字
  // - 點擊數字彈框顯示該員工上該班別的日期（例 9/1(二)），一行一行列出，支援直接更改班別
  // ==========================================================================
  function renderStatsTableView() {
    if (!elStatsTableHeader || !elStatsTableBody) return;
    const periodDays = getPeriodDays();

    // 1. Header: 姓名/班別 斜線切分欄 + 各班別
    const trShiftLabel = state.shiftDisplayLang === 'en' ? 'Shift' : '班別';
    const blNameLabel = state.shiftDisplayLang === 'en' ? 'Name' : '姓名';
    elStatsTableHeader.innerHTML = `
      <th class="col-staff diagonal-header-cell">
        <div class="diagonal-box">
          <span class="diagonal-tr">${trShiftLabel}</span>
          <span class="diagonal-bl">${blNameLabel}</span>
        </div>
      </th>
    `;

    state.shifts.forEach(shift => {
      const th = document.createElement('th');
      th.className = 'col-shift';
      const pStyle = getShiftPillStyle(shift);
      const shiftDisplayName = (state.shiftDisplayLang === 'en') ? (shift.enCode || shift.code || shift.name) : shift.name;
      th.innerHTML = `
        <span style="display:inline-block;padding:0.18rem 0.5rem;border-radius:4px;background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};font-size:0.75rem;font-weight:700;white-space:nowrap;">
          ${escapeHtml(shiftDisplayName)}
        </span>
      `;
      th.title = `${shift.name} (${shift.hours}h)`;
      elStatsTableHeader.appendChild(th);
    });

    // 2. Body: 每個員工一列
    elStatsTableBody.innerHTML = '';
    state.staff.forEach(staff => {
      const tr = document.createElement('tr');
      tr.dataset.staffId = staff.id;

      // 姓名欄（固定不滑動、顯示職稱第一個字）
      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';
      const tdStaff = document.createElement('td');
      tdStaff.className = 'staff-row-cell';
      tdStaff.innerHTML = `
        <div class="staff-info-compact" title="${escapeHtml(staff.name)} (${escapeHtml(staff.role)})">
          <span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span>
          <div class="staff-color-dot" style="background:${staff.color};"></div>
          <span class="staff-name-text">${escapeHtml(staff.name)}</span>${roleInitialHtml}
        </div>
      `;
      tr.appendChild(tdStaff);

      // 統計該同仁在當期各班別的排定日期與次數
      state.shifts.forEach(shift => {
        const matchingDates = [];
        periodDays.forEach(d => {
          const dateIso = formatDateIso(d);
          const entry = getScheduleEntry(staff.id, dateIso);
          if (entry && entry.shiftId === shift.id) {
            matchingDates.push({
              date: d,
              dateIso: dateIso,
              otHours: entry.otHours || 0
            });
          }
        });

        const count = matchingDates.length;

        const td = document.createElement('td');
        td.className = 'stats-count-cell';
        td.innerHTML = `
          <span class="stats-count-badge ${count > 0 ? 'has-count' : ''}">
            ${count}
          </span>
        `;
        td.title = `點擊查看 ${staff.name}「${shift.name}」出勤日期`;

        td.addEventListener('click', () => {
          openShiftDateDetailsModal(staff, shift, matchingDates);
        });

        tr.appendChild(td);
      });

      elStatsTableBody.appendChild(tr);
    });
    attachStaffDragReorder(elStatsTableBody, 'tr[data-staff-id]', '.staff-drag-handle');
  }

  function openShiftDateDetailsModal(staff, shift, matchingDates) {
    if (!elModalShiftDateDetails) return;
    const nameEl = document.getElementById('shift-details-staff-name');
    const shiftEl = document.getElementById('shift-details-shift-name');
    const listEl = document.getElementById('shift-date-details-list');

    const currentShiftTitle = (state.shiftDisplayLang === 'en' ? (shift.enCode || shift.code || shift.name) : shift.name);
    const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
    if (nameEl) nameEl.textContent = staff.name + (roleInitial ? ` (${roleInitial})` : '');
    if (shiftEl) shiftEl.textContent = currentShiftTitle;

    if (listEl) {
      listEl.innerHTML = '';
      if (matchingDates.length === 0) {
        listEl.innerHTML = `
          <div style="text-align:center;padding:1.75rem 1rem;color:var(--text-muted);background:var(--bg-secondary);border-radius:var(--radius-md);">
            當期暫無排定「${escapeHtml(currentShiftTitle)}」出勤紀錄
          </div>
        `;
      } else {
        matchingDates.forEach(item => {
          const d = item.date;
          const dateStr = `${d.getMonth() + 1}/${d.getDate()}(${DAY_NAMES_SHORT_ZH[d.getDay()]})`;
          const row = document.createElement('div');
          row.className = 'shift-detail-date-row';

          let optionsHtml = '';
          state.shifts.forEach(s => {
            const isSel = s.id === shift.id;
            const optName = (state.shiftDisplayLang === 'en' ? (s.enCode || s.code || s.name) : s.name);
            optionsHtml += `<option value="${s.id}" ${isSel ? 'selected' : ''}>${escapeHtml(optName)} (${s.hours}h)</option>`;
          });
          optionsHtml += `<option value="__clear__">❌ 清除排班</option>`;

          row.innerHTML = `
            <div style="display:flex;align-items:center;gap:0.6rem;">
              <span style="font-weight:700;color:var(--text-primary);font-size:0.92rem;">📅 ${dateStr}</span>
              ${item.otHours > 0 ? `<span style="font-size:0.75rem;color:#f59e0b;font-weight:600;">(加班 ${item.otHours}h)</span>` : ''}
            </div>
            <div style="display:flex;align-items:center;gap:0.4rem;">
              <label style="font-size:0.75rem;color:var(--text-muted);white-space:nowrap;">改為：</label>
              <select class="form-control change-shift-select" style="font-size:0.8rem;padding:0.25rem 0.5rem;width:auto;">
                ${optionsHtml}
              </select>
            </div>
          `;

          const selectEl = row.querySelector('.change-shift-select');
          selectEl.addEventListener('change', (e) => {
            const newShiftId = e.target.value;
            if (newShiftId === '__clear__') {
              assignShift(staff.id, item.dateIso, null, 0);
            } else {
              assignShift(staff.id, item.dateIso, newShiftId, item.otHours);
            }
            // 重新整理明細列表
            const periodDays = getPeriodDays();
            const updatedDates = [];
            periodDays.forEach(day => {
              const dIso = formatDateIso(day);
              const ent = getScheduleEntry(staff.id, dIso);
              if (ent && ent.shiftId === shift.id) {
                updatedDates.push({ date: day, dateIso: dIso, otHours: ent.otHours || 0 });
              }
            });
            openShiftDateDetailsModal(staff, shift, updatedDates);
            renderStatsTableView();
          });

          listEl.appendChild(row);
        });
      }
    }

    elModalShiftDateDetails.classList.add('open');
  }

  // ==========================================================================
  // Render KPI Dashboard
  // ==========================================================================
  function renderKPIDashboard() {
    const periodDays = getPeriodDays();
    let totalNormalHours = 0;
    let totalOtHours = 0;
    let totalEarlyLeaveHours = 0;
    let totalShiftsAssigned = 0;
    let totalCost = 0;
    let totalLeaveDays = 0;
    let hoursOverCount = 0;
    let leaveShortCount = 0;

    state.staff.forEach(staff => {
      const breakdown = getStaffHoursBreakdown(staff.id, periodDays);
      totalNormalHours += breakdown.normalHours;
      totalOtHours += breakdown.otHours;
      totalEarlyLeaveHours += (breakdown.earlyLeaveHours || 0);

      const normalCost = breakdown.normalHours * staff.wage;
      const otCost = breakdown.otHours * staff.wage * state.otMultiplier;
      const elDeduction = (breakdown.earlyLeaveHours || 0) * staff.wage;
      totalCost += (normalCost + otCost - elDeduction);

      // Hours over-limit: use per-staff periodMaxHours if set
      const allowed = typeof staff.periodMaxHours === 'number'
        ? staff.periodMaxHours
        : null;
      if (allowed !== null && breakdown.totalHours > allowed) hoursOverCount++;

      // Leave short count: use per-staff leaveQuota if set
      const quota = typeof staff.leaveQuota === 'number' ? staff.leaveQuota : null;
      let actualLeaves = 0;
      periodDays.forEach(d => {
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(s => s.id === entry.shiftId);
          if (shift) {
            if (shift.isLeave || shift.hours === 0) {
              actualLeaves++;
              totalLeaveDays++;
            } else {
              totalShiftsAssigned++;
            }
          }
        }
      });
      if (quota !== null && actualLeaves < quota) leaveShortCount++;
    });

    const grandTotalHours = totalNormalHours + totalOtHours - totalEarlyLeaveHours;
    const avgHours = state.staff.length > 0 ? (grandTotalHours / state.staff.length).toFixed(1) : 0;

    if (elStatHours) {
      elStatHours.innerHTML = `${hoursOverCount} <span style="font-size:0.85rem;font-weight:500;">人超標</span>`;
    }
    if (elStatAvgHours) {
      elStatAvgHours.textContent = `總工時: ${grandTotalHours}h | 人均: ${avgHours}h`;
    }

    if (elStatShifts) {
      elStatShifts.innerHTML = `${leaveShortCount} <span style="font-size:0.85rem;font-weight:500;">人未足額</span>`;
    }
    if (elStatCoverage) {
      elStatCoverage.textContent = `總休假: ${totalLeaveDays}天 | 出勤: ${totalShiftsAssigned}班次`;
    }

    if (elStatCost) {
      elStatCost.textContent = `NT$ ${Math.round(totalCost).toLocaleString()}`;
    }

    // Violations and alert count
    const violations = getAllViolations();
    if (elStatAlertCount) {
      elStatAlertCount.innerHTML = `${violations.length} <span style="font-size:0.85rem;font-weight:500;">項異常</span>`;
      elStatAlertCount.style.color = violations.length === 0 ? 'var(--accent-success)' : 'var(--accent-danger)';
    }
    if (elStatAlertDesc) {
      elStatAlertDesc.textContent = violations.length === 0 ? '全數符合勞基法規與排班規則' : '存在工時超標、互斥或人力不足';
    }

    if (elPeriodDisplayBadge) {
      const s = state.periodStart;
      const e = state.periodEnd;
      elPeriodDisplayBadge.textContent = `${s.getFullYear()}/${s.getMonth() + 1}/${s.getDate()} ~ ${e.getFullYear()}/${e.getMonth() + 1}/${e.getDate()}`;
    }
  }

  // ==========================================================================
  // Global View Dispatcher
  // ==========================================================================
  function renderActiveView() {
    // Hide all containers first
    if (elContainerDay) elContainerDay.style.display = 'none';
    if (elContainerStaff) elContainerStaff.style.display = 'none';
    if (elContainerTable) elContainerTable.style.display = 'none';
    if (elContainerStats) elContainerStats.style.display = 'none';

    // Update active tab button styles
    const btnDay = document.getElementById('view-toggle-day');
    const btnStaff = document.getElementById('view-toggle-staff');
    const btnStats = document.getElementById('btn-open-shift-stats');
    const btnWeek = document.getElementById('view-toggle-week');

    if (btnDay) btnDay.classList.toggle('active', state.currentView === 'day');
    if (btnStaff) btnStaff.classList.toggle('active', state.currentView === 'staff');
    if (btnStats) btnStats.classList.toggle('active', state.currentView === 'stats');
    if (btnWeek) btnWeek.classList.toggle('active', state.currentView === 'week');

    if (state.currentView === 'day') {
      if (elContainerDay) elContainerDay.style.display = 'block';
      renderMobileDayView();
    } else if (state.currentView === 'staff') {
      if (elContainerStaff) elContainerStaff.style.display = 'block';
      renderStaffView();
    } else if (state.currentView === 'stats') {
      if (elContainerStats) elContainerStats.style.display = 'block';
      renderStatsTableView();
    } else {
      if (elContainerTable) elContainerTable.style.display = 'block';
      renderTable();
    }
  }

  function renderAll() {
    renderKPIDashboard();
    renderActiveView();
  }

  // ==========================================================================
  // Shift Assignment Logic
  // ==========================================================================
  function assignShift(staffId, dateStr, shiftId, otHours = 0, earlyLeaveHours = 0) {
    const key = `${staffId}_${dateStr}`;
    if (shiftId === null) {
      delete state.schedules[key];
      showToast('已清除排班', 'success');
    } else {
      const existingEntry = state.schedules[key] || {};
      state.schedules[key] = {
        shiftId: shiftId,
        otHours: Math.max(0, parseFloat(otHours) || 0),
        earlyLeaveHours: Math.max(0, parseFloat(earlyLeaveHours) || (existingEntry.earlyLeaveHours || 0))
      };
      const shift = state.shifts.find(s => s.id === shiftId);
      const otMsg = otHours > 0 ? ` (加班 +${otHours}h)` : '';
      showToast(`已排定：${shift ? shift.name : ''}${otMsg}`, 'success');
    }
    saveState();
    renderAll();
  }

  // ==========================================================================
  // Bottom Sheet (Mobile Shift Assignment & Overtime Hours)
  // ==========================================================================
  function openBottomSheet(staff, dateStr, dayName) {
    state.activeTarget = { staffId: staff.id, dateStr };

    if (elBottomSheetTitle) elBottomSheetTitle.textContent = `指派班別：${staff.name}`;
    if (elBottomSheetSubtitle) elBottomSheetSubtitle.textContent = `日期：${dateStr} (${dayName}) ・ 職稱：${staff.role}`;

    const currentEntry = getScheduleEntry(staff.id, dateStr);
    if (elInputOvertimeHours) {
      elInputOvertimeHours.value = (currentEntry && currentEntry.otHours > 0) ? currentEntry.otHours : '';
    }
    if (elInputEarlyLeaveHours) {
      elInputEarlyLeaveHours.value = (currentEntry && currentEntry.earlyLeaveHours > 0) ? currentEntry.earlyLeaveHours : '';
    }

    if (elDrawerShiftsList) {
      elDrawerShiftsList.innerHTML = '';
      state.shifts.forEach(shift => {
        const item = document.createElement('button');
        item.type = 'button';
        item.className = 'drawer-shift-item';

        const pStyle = getShiftPillStyle(shift);
        item.style.backgroundColor = pStyle.bg;
        item.style.color = pStyle.color;
        item.style.border = pStyle.border;

        const codeText = getShiftDisplayShort(shift);
        const nameText = (state.shiftDisplayLang === 'en') ? (shift.enCode || shift.name) : shift.name;

        item.innerHTML = `
          <div class="drawer-shift-title">
            <span style="padding:0.15rem 0.5rem;background:rgba(0,0,0,0.18);border-radius:4px;font-size:0.85rem;color:${pStyle.color};font-weight:800;">${codeText}</span>
            <span style="display:inline-flex;align-items:center;gap:4px;color:${pStyle.color};font-weight:700;">
              ${nameText}
            </span>
          </div>
          <div class="drawer-shift-time" style="color:${pStyle.color};opacity:0.85;">
            ${shift.start && shift.start !== '-' ? `${shift.start}-${shift.end}` : ''} (${shift.hours}h)
          </div>
        `;

        item.addEventListener('click', () => {
          const enteredOt = (elInputOvertimeHours && elInputOvertimeHours.value !== '') ? (parseFloat(elInputOvertimeHours.value) || 0) : 0;
          const enteredEl = (elInputEarlyLeaveHours && elInputEarlyLeaveHours.value !== '') ? (parseFloat(elInputEarlyLeaveHours.value) || 0) : 0;
          assignShift(staff.id, dateStr, shift.id, enteredOt, enteredEl);
          closeBottomSheet();
        });

        elDrawerShiftsList.appendChild(item);
      });
    }

    if (elBottomSheetBackdrop) {
      elBottomSheetBackdrop.classList.add('open');
      document.body.classList.add('modal-open');
    }
  }

  function closeBottomSheet() {
    if (elBottomSheetBackdrop) {
      elBottomSheetBackdrop.classList.remove('open');
      const hasOther = document.querySelector('.modal-backdrop.open');
      if (!hasOther) document.body.classList.remove('modal-open');
    }
    state.activeTarget = null;
  }

  // ==========================================================================
  // Desktop Popover (Shift Picker with Overtime Input & Confirm Button)
  // ==========================================================================
  function openShiftPicker(staffId, dateStr, anchorEl) {
    if (!elShiftPicker) return;
    elShiftPicker.innerHTML = '';

    const currentEntry = getScheduleEntry(staffId, dateStr);
    const initialOt = (currentEntry && currentEntry.otHours > 0) ? currentEntry.otHours : '';
    const initialEl = (currentEntry && currentEntry.earlyLeaveHours > 0) ? currentEntry.earlyLeaveHours : '';

    function doSaveOtEl() {
      const inputOt = document.getElementById('popover-input-ot');
      const inputEl = document.getElementById('popover-input-el');
      const otVal = (inputOt && inputOt.value !== '') ? (parseFloat(inputOt.value) || 0) : 0;
      const elVal = (inputEl && inputEl.value !== '') ? (parseFloat(inputEl.value) || 0) : 0;
      let existing = getScheduleEntry(staffId, dateStr);
      if (!existing || !existing.shiftId) {
        const defaultShift = state.shifts.find(s => !s.isLeave && s.hours > 0) || state.shifts[0];
        if (defaultShift) {
          assignShift(staffId, dateStr, defaultShift.id, otVal, elVal);
        } else {
          showToast('請先新增並選擇班別', 'warning');
          return;
        }
      } else {
        existing.otHours = otVal;
        existing.earlyLeaveHours = elVal;
        saveState();
        renderAll();
      }
      showToast(`已儲存：加班 ${otVal}h / 早退 ${elVal}h`, 'success');
      closeShiftPicker();
    }

    // 1a. Overtime input row in popover with dedicated save button
    const otRow = document.createElement('div');
    otRow.className = 'popover-ot-row';
    otRow.innerHTML = `
      <span style="font-weight:600;font-size:0.8rem;">⏰ 當日加班：</span>
      <div style="display:flex;align-items:center;gap:4px;">
        <input type="number" id="popover-input-ot" class="popover-ot-input" value="${initialOt}" min="0" max="12" step="0.5" placeholder="0" style="width:48px;text-align:center;padding:2px 4px;">
        <span>h</span>
        <button type="button" class="btn btn-primary" id="popover-btn-save-ot" style="padding:3px 8px;font-size:0.75rem;white-space:nowrap;font-weight:700;">儲存</button>
      </div>
    `;
    elShiftPicker.appendChild(otRow);

    // 1b. Early leave input row in popover with dedicated save button
    const elRow = document.createElement('div');
    elRow.className = 'popover-ot-row';
    elRow.style.borderTop = '1px dashed var(--border-color)';
    elRow.innerHTML = `
      <span style="color:var(--accent-danger);font-weight:600;font-size:0.8rem;">🚪 當日早退：</span>
      <div style="display:flex;align-items:center;gap:4px;">
        <input type="number" id="popover-input-el" class="popover-ot-input" value="${initialEl}" min="0" max="12" step="0.5" placeholder="0" style="width:48px;text-align:center;padding:2px 4px;">
        <span>h</span>
        <button type="button" class="btn btn-primary" id="popover-btn-save-el" style="padding:3px 8px;font-size:0.75rem;white-space:nowrap;font-weight:700;">儲存</button>
      </div>
    `;
    elShiftPicker.appendChild(elRow);

    otRow.querySelector('#popover-btn-save-ot').addEventListener('click', (e) => {
      e.stopPropagation();
      doSaveOtEl();
    });

    elRow.querySelector('#popover-btn-save-el').addEventListener('click', (e) => {
      e.stopPropagation();
      doSaveOtEl();
    });

    otRow.querySelector('#popover-input-ot').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSaveOtEl();
      }
    });

    elRow.querySelector('#popover-input-el').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        doSaveOtEl();
      }
    });

    // 2. Shift Options List
    state.shifts.forEach(shift => {
      const item = document.createElement('div');
      item.className = 'shift-picker-item';

      const shortCode = getShiftDisplayShort(shift);
      const titleText = getShiftDisplayTitle(shift);
      const pStyle = getShiftPillStyle(shift);

      item.innerHTML = `
        <span style="display:flex;align-items:center;gap:0.4rem;">
          <span style="display:inline-block;padding:1px 5px;border-radius:3px;background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};font-size:0.72rem;font-weight:800;line-height:1.2;">${shortCode}</span>
          <span style="font-weight:600;">${escapeHtml(titleText)}</span>
        </span>
        <span style="font-size:0.75rem;opacity:0.8;">${shift.hours > 0 ? `${shift.hours}h` : '休'}</span>
      `;

      item.addEventListener('click', () => {
        const inputOt = document.getElementById('popover-input-ot');
        const inputEl = document.getElementById('popover-input-el');
        const otVal = (inputOt && inputOt.value !== '') ? (parseFloat(inputOt.value) || 0) : 0;
        const elVal = (inputEl && inputEl.value !== '') ? (parseFloat(inputEl.value) || 0) : 0;
        assignShift(staffId, dateStr, shift.id, otVal, elVal);
        closeShiftPicker();
      });

      elShiftPicker.appendChild(item);
    });

    // 3. Clear button
    const removeItem = document.createElement('div');
    removeItem.className = 'shift-picker-item remove-item';
    removeItem.innerHTML = `<span>❌ 清除此格排班</span>`;
    removeItem.addEventListener('click', () => {
      assignShift(staffId, dateStr, null, 0);
      closeShiftPicker();
    });
    elShiftPicker.appendChild(removeItem);

    const rect = anchorEl.getBoundingClientRect();
    elShiftPicker.style.display = 'flex';
    elShiftPicker.style.visibility = 'hidden';

    // 取得彈出視窗尺寸與螢幕視窗可視高度
    const popoverRect = elShiftPicker.getBoundingClientRect();
    const popoverHeight = popoverRect.height;
    const popoverWidth = popoverRect.width;
    const viewportHeight = window.innerHeight;
    const viewportWidth = window.innerWidth;

    const spaceBelow = viewportHeight - rect.bottom;
    const spaceAbove = rect.top;

    let topPos = 0;
    // 若下方空間不足以容納彈出視窗（且上方空間大於下方），自動往上延伸顯示
    if (spaceBelow < popoverHeight + 12 && spaceAbove > spaceBelow) {
      topPos = window.scrollY + rect.top - popoverHeight - 4;
      if (topPos < window.scrollY + 8) {
        topPos = window.scrollY + 8;
      }
    } else {
      // 往下延伸，但保證不超出視窗底部
      topPos = window.scrollY + rect.bottom + 4;
      const maxTop = window.scrollY + viewportHeight - popoverHeight - 8;
      if (topPos > maxTop) {
        topPos = Math.max(window.scrollY + 8, maxTop);
      }
    }

    // 水平方向防止超出視窗右側
    let leftPos = window.scrollX + rect.left;
    if (rect.left + popoverWidth > viewportWidth - 8) {
      leftPos = window.scrollX + viewportWidth - popoverWidth - 8;
    }
    if (leftPos < window.scrollX + 8) {
      leftPos = window.scrollX + 8;
    }

    elShiftPicker.style.top = `${topPos}px`;
    elShiftPicker.style.left = `${leftPos}px`;
    elShiftPicker.style.visibility = 'visible';
  }

  function closeShiftPicker() {
    if (elShiftPicker) elShiftPicker.style.display = 'none';
  }

  // ==========================================================================
  // Staff Hours Breakdown Modal (工時明細與時數上限設定)
  // ==========================================================================
  function openHoursModal() {
    if (!elHoursModal) return;
    elHoursModal.classList.add('open');

    const content = document.getElementById('hours-detail-content');
    if (!content) return;

    const periodDays = getPeriodDays();

    let html = `
      <!-- 一鍵套用全員時數上限 -->
      <div class="card-embedded" style="margin-bottom:1rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem;">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <span style="font-size:0.85rem;font-weight:700;">時數上限：</span>
            <input type="number" id="input-batch-hours-limit" class="form-control" placeholder="輸入時數" min="0" max="9999" style="width:90px;">
            <span style="font-size:0.75rem;color:var(--text-muted);">小時</span>
          </div>
          <button id="btn-apply-batch-hours-limit" class="btn btn-secondary" style="font-size:0.8rem;">一鍵套用全員時數上限</button>
        </div>
      </div>

      <div class="horizontal-scroll-table-wrapper">
        <table class="detail-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>時數上限</th>
              <th>時數</th>
              <th>加班</th>
              <th>早退</th>
              <th>總時數</th>
              <th>檢核</th>
              <th>調整上限</th>
            </tr>
          </thead>
          <tbody>
    `;

    state.staff.forEach(staff => {
      const breakdown = getStaffHoursBreakdown(staff.id, periodDays);
      const allowed = typeof staff.periodMaxHours === 'number' ? staff.periodMaxHours : null;
      const isOver = allowed !== null && breakdown.totalHours > allowed;
      const allowedDisplay = allowed !== null ? `${Math.round(allowed)}h` : '未設定';
      const allowedVal = allowed !== null ? Math.round(allowed) : '';
      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';

      html += `
        <tr data-staff-id="${staff.id}">
          <td><span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span> <b>${escapeHtml(staff.name)}</b>${roleInitialHtml}</td>
          <td>${allowedDisplay}</td>
          <td>${breakdown.normalHours}h</td>
          <td style="color:#f59e0b;font-weight:700;">${breakdown.otHours > 0 ? `+${breakdown.otHours}h` : '0h'}</td>
          <td style="color:var(--accent-danger);font-weight:700;">${(breakdown.earlyLeaveHours || 0) > 0 ? `-${breakdown.earlyLeaveHours}h` : '0h'}</td>
          <td style="font-weight:800;font-size:0.95rem;">${breakdown.totalHours}h</td>
          <td>
            ${allowed !== null
              ? `<span class="headcount-status-badge ${isOver ? 'status-shortage' : 'status-ok'}">${isOver ? '超標' : '正常'}</span>`
              : `<span class="headcount-status-badge" style="background:var(--bg-subtle);color:var(--text-muted);">未設定</span>`
            }
          </td>
          <td>
            <div style="display:flex;align-items:center;gap:4px;">
              <input type="number" class="leave-quota-input hours-limit-input" data-staff-id="${staff.id}" value="${allowedVal}" placeholder="輸入上限" min="0" max="9999" style="width:70px;">
              <span style="font-size:0.75rem;color:var(--text-muted);">h</span>
              <button class="btn btn-secondary btn-save-hours-limit" data-staff-id="${staff.id}" style="padding:0.2rem 0.5rem;font-size:0.72rem;">儲存</button>
            </div>
          </td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    content.innerHTML = html;

    // Batch apply button
    const btnBatch = document.getElementById('btn-apply-batch-hours-limit');
    if (btnBatch) {
      btnBatch.addEventListener('click', () => {
        const inp = document.getElementById('input-batch-hours-limit');
        const val = parseFloat(inp ? inp.value : 160) || 0;
        state.staff.forEach(s => { s.periodMaxHours = val; });
        saveState();
        openHoursModal();
        renderKPIDashboard();
        showToast(`已一鍵將全員時數上限設定為 ${val} 小時！`, 'success');
      });
    }

    // Bind save limit buttons
    content.querySelectorAll('.btn-save-hours-limit').forEach(btn => {
      btn.addEventListener('click', () => {
        const staffId = btn.dataset.staffId;
        const input = content.querySelector(`.hours-limit-input[data-staff-id="${staffId}"]`);
        if (input) {
          const staff = state.staff.find(s => s.id === staffId);
          if (staff) {
            staff.periodMaxHours = parseFloat(input.value) || 0;
            saveState();
            renderKPIDashboard();
            showToast(`已更新 ${staff.name} 時數上限為 ${staff.periodMaxHours} h`, 'success');
            openHoursModal();
          }
        }
      });
    });
    attachStaffDragReorder(content.querySelector('tbody'), 'tr[data-staff-id]', '.staff-drag-handle', openHoursModal);
  }

  // ==========================================================================
  // Staff Cost & Overtime Multiplier Modal (薪資明細)
  // ==========================================================================
  function openCostModal() {
    if (!elCostModal) return;
    elCostModal.classList.add('open');
    renderCostModalUI();
  }

  function renderCostModalUI() {
    const content = document.getElementById('cost-detail-content');
    if (!content) return;

    const periodDays = getPeriodDays();
    let sumNormalHours = 0;
    let sumOtHours = 0;
    let sumElHours = 0;
    let sumNormalCost = 0;
    let sumOtCost = 0;
    let sumElDeduction = 0;
    let sumTotalCost = 0;

    let html = `
      <div class="card-embedded" style="margin-bottom:1rem;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div style="display:flex;align-items:center;gap:0.5rem;flex-wrap:wrap;">
          <span style="font-weight:700;font-size:0.875rem;">⚙️ 加班費計算倍率：</span>
          <input type="number" id="input-modal-ot-rate" class="form-control" value="${state.otMultiplier}" min="1" max="4" step="0.01" style="width:90px;font-weight:700;">
          <span style="font-size:0.75rem;color:var(--text-muted);">倍 (例：1.34 = 時薪 × 1.34)</span>
        </div>
        <button id="btn-apply-modal-ot-rate" class="btn btn-primary" style="font-size:0.8rem;padding:0.4rem 0.8rem;">更新計算</button>
      </div>

      <div class="horizontal-scroll-table-wrapper">
        <table class="detail-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>時薪</th>
              <th>時數</th>
              <th>薪資</th>
              <th>加班</th>
              <th>加班費</th>
              <th>早退</th>
              <th>早退扣薪</th>
              <th>總薪資</th>
            </tr>
          </thead>
          <tbody>
    `;

    state.staff.forEach(staff => {
      const breakdown = getStaffHoursBreakdown(staff.id, periodDays);
      const normalPay = Math.round(breakdown.normalHours * staff.wage);
      const otPay = Math.round(breakdown.otHours * staff.wage * state.otMultiplier);
      const elDeduction = Math.round((breakdown.earlyLeaveHours || 0) * staff.wage);
      const totalPay = normalPay + otPay - elDeduction;

      sumNormalHours += breakdown.normalHours;
      sumOtHours += breakdown.otHours;
      sumElHours += (breakdown.earlyLeaveHours || 0);
      sumNormalCost += normalPay;
      sumOtCost += otPay;
      sumElDeduction += elDeduction;
      sumTotalCost += totalPay;

      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';

      html += `
        <tr data-staff-id="${staff.id}">
          <td><span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span> <b>${escapeHtml(staff.name)}</b>${roleInitialHtml}</td>
          <td>NT$ ${staff.wage}</td>
          <td>${breakdown.normalHours}h</td>
          <td>NT$ ${normalPay.toLocaleString()}</td>
          <td style="color:#f59e0b;font-weight:700;">${breakdown.otHours > 0 ? `+${breakdown.otHours}h` : '0h'}</td>
          <td style="color:#f59e0b;">NT$ ${otPay.toLocaleString()}</td>
          <td style="color:var(--accent-danger);font-weight:700;">${(breakdown.earlyLeaveHours || 0) > 0 ? `-${breakdown.earlyLeaveHours}h` : '0h'}</td>
          <td style="color:var(--accent-danger);">-NT$ ${elDeduction.toLocaleString()}</td>
          <td style="font-weight:800;color:var(--accent-primary);font-size:0.95rem;">NT$ ${totalPay.toLocaleString()}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
          <tfoot>
            <tr style="background:var(--bg-subtle);font-weight:800;">
              <td>全體合計</td>
              <td>-</td>
              <td>${sumNormalHours}h</td>
              <td>NT$ ${sumNormalCost.toLocaleString()}</td>
              <td style="color:#f59e0b;">${sumOtHours > 0 ? `+${sumOtHours}h` : '0h'}</td>
              <td style="color:#f59e0b;">NT$ ${sumOtCost.toLocaleString()}</td>
              <td style="color:var(--accent-danger);">${sumElHours > 0 ? `-${sumElHours}h` : '0h'}</td>
              <td style="color:var(--accent-danger);">-NT$ ${sumElDeduction.toLocaleString()}</td>
              <td style="color:var(--accent-primary);font-size:1.05rem;">NT$ ${sumTotalCost.toLocaleString()}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    `;

    content.innerHTML = html;

    const btnApply = document.getElementById('btn-apply-modal-ot-rate');
    if (btnApply) {
      btnApply.addEventListener('click', () => {
        const inp = document.getElementById('input-modal-ot-rate');
        if (inp) {
          const val = parseFloat(inp.value);
          if (val > 0) {
            state.otMultiplier = val;
            saveState();
            renderCostModalUI();
            renderKPIDashboard();
            showToast(`已套用加班倍率：${val} 倍！`, 'success');
          }
        }
      });
    }
    attachStaffDragReorder(content.querySelector('tbody'), 'tr[data-staff-id]', '.staff-drag-handle', renderCostModalUI);
  }

  // ==========================================================================
  // Leave Management Modal (休假管理與應休天數)
  // ==========================================================================
  function openLeavesModal() {
    if (!elLeavesModal) return;
    elLeavesModal.classList.add('open');
    renderLeavesModalUI();
  }

  function renderLeavesModalUI() {
    const content = document.getElementById('leave-detail-content');
    if (!content) return;

    const periodDays = getPeriodDays();

    let html = `
      <div class="horizontal-scroll-table-wrapper">
        <table class="detail-table">
          <thead>
            <tr>
              <th>姓名</th>
              <th>應休</th>
              <th>已排休</th>
              <th>未休</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
    `;

    state.staff.forEach(staff => {
      const quota = typeof staff.leaveQuota === 'number' ? staff.leaveQuota : null;
      let actualLeaves = 0;

      periodDays.forEach(d => {
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(s => s.id === entry.shiftId);
          if (shift && (shift.isLeave || shift.hours === 0)) {
            actualLeaves++;
          }
        }
      });

      let statusHtml;
      if (quota === null) {
        statusHtml = `<span class="headcount-status-badge" style="background:var(--bg-subtle);color:var(--text-muted);">未設定</span>`;
      } else {
        const diff = quota - actualLeaves;
        const isShort = diff > 0;
        statusHtml = `<span class="headcount-status-badge ${diff === 0 ? 'status-ok' : (isShort ? 'status-shortage' : 'status-ok')}">${diff === 0 ? '已足額' : (isShort ? `尚缺 ${diff} 天` : `超出 ${Math.abs(diff)} 天`)}</span>`;
      }

      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';

      html += `
        <tr data-staff-id="${staff.id}">
          <td><span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span> <b>${escapeHtml(staff.name)}</b>${roleInitialHtml}</td>
          <td>
            <input type="number" class="leave-quota-input" data-staff-id="${staff.id}" value="${quota !== null ? quota : ''}" placeholder="輸入天數" min="0" max="31">
          </td>
          <td><span class="leave-actual-badge">${actualLeaves} 天</span></td>
          <td>
            ${statusHtml}
          </td>
          <td>
            <button class="btn btn-secondary btn-save-single-quota" data-staff-id="${staff.id}" style="padding:0.25rem 0.55rem;font-size:0.75rem;">
              儲存
            </button>
          </td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>
      </div>
    `;

    content.innerHTML = html;

    // Bind individual save buttons
    content.querySelectorAll('.btn-save-single-quota').forEach(btn => {
      btn.addEventListener('click', () => {
        const staffId = btn.dataset.staffId;
        const input = content.querySelector(`.leave-quota-input[data-staff-id="${staffId}"]`);
        if (input) {
          const staff = state.staff.find(s => s.id === staffId);
          if (staff) {
            const raw = input.value.trim();
            staff.leaveQuota = raw === '' ? null : (parseInt(raw, 10) || 0);
            saveState();
            renderLeavesModalUI();
            renderKPIDashboard();
            const dispVal = staff.leaveQuota !== null ? `${staff.leaveQuota} 天` : '未設定';
            showToast(`已更新 ${staff.name} 應休天數為 ${dispVal}`, 'success');
          }
        }
      });
    });
    attachStaffDragReorder(content.querySelector('tbody'), 'tr[data-staff-id]', '.staff-drag-handle', renderLeavesModalUI);
  }

  // ==========================================================================
  // Shift Stats Modal Management (班數統計總表)
  // ==========================================================================
  function openShiftStatsModal() {
    if (!elShiftStatsModal) return;
    const badge = document.getElementById('shift-stats-period-badge');
    if (badge) {
      const pText = document.getElementById('period-display-badge')?.textContent || '';
      badge.textContent = `統計週期：${pText.trim()}`;
    }
    renderShiftStatsTable();
    elShiftStatsModal.classList.add('open');
  }

  function renderShiftStatsTable() {
    const table = document.getElementById('table-shift-stats');
    if (!table) return;

    const days = getPeriodDays();
    const allShifts = state.shifts;

    // Calculate count per staff & per shift
    const stats = {};
    const shiftColTotals = {};
    allShifts.forEach(s => { shiftColTotals[s.id] = 0; });
    let grandTotalShifts = 0;
    let grandTotalHours = 0;

    state.staff.forEach(staff => {
      stats[staff.id] = {
        counts: {},
        totalShifts: 0,
        totalHours: 0
      };
      allShifts.forEach(s => { stats[staff.id].counts[s.id] = 0; });

      days.forEach(d => {
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        if (entry && entry.shiftId && stats[staff.id].counts[entry.shiftId] !== undefined) {
          stats[staff.id].counts[entry.shiftId]++;
          shiftColTotals[entry.shiftId]++;
          const shiftObj = state.shifts.find(s => s.id === entry.shiftId);
          if (shiftObj && !shiftObj.isLeave && shiftObj.hours > 0) {
            stats[staff.id].totalShifts++;
            grandTotalShifts++;
          }
        }
      });
      const breakdown = getStaffHoursBreakdown(staff.id, days);
      stats[staff.id].totalHours = breakdown.totalHours;
      grandTotalHours += breakdown.totalHours;
    });

    // Table Header
    let html = '<thead><tr>';
    html += '<th style="position:sticky;left:0;z-index:2;min-width:110px;text-align:left;">員工姓名</th>';
    allShifts.forEach(shift => {
      const code = getShiftDisplayShort(shift);
      html += `
        <th style="min-width:65px;text-align:center;">
          <div style="display:inline-flex;align-items:center;gap:4px;">
            <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${shift.color};"></span>
            <span>${escapeHtml(shift.name)} [${escapeHtml(code)}]</span>
          </div>
        </th>
      `;
    });
    html += '<th style="min-width:70px;text-align:center;font-weight:800;color:var(--accent-primary);">出勤班數</th>';
    html += '<th style="min-width:70px;text-align:center;font-weight:800;color:var(--accent-secondary);">總工時</th>';
    html += '</tr></thead><tbody>';

    // Table Body
    state.staff.forEach(staff => {
      const st = stats[staff.id];
      html += '<tr>';
      html += `
        <td style="position:sticky;left:0;background:var(--bg-card);z-index:1;text-align:left;font-weight:700;">
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <div class="staff-avatar" style="background:${staff.color};width:26px;height:26px;font-size:0.75rem;">
              ${staff.name.slice(0, 1)}
            </div>
            <span>${escapeHtml(staff.name)}</span>
            <span style="font-size:0.7rem;color:var(--text-muted);">(${escapeHtml(staff.role)})</span>
          </div>
        </td>
      `;

      allShifts.forEach(shift => {
        const count = st.counts[shift.id] || 0;
        if (count > 0) {
          const bg = shift.bgTransparent ? 'var(--bg-secondary)' : shift.color;
          const fg = shift.textColor || '#ffffff';
          const borderStyle = shift.bgTransparent ? `border:1px solid ${shift.color || 'var(--border-color)'};` : '';
          html += `
            <td style="text-align:center;">
              <span style="display:inline-block;padding:2px 8px;border-radius:4px;font-weight:800;font-size:0.8rem;background:${bg};color:${fg};${borderStyle}">
                ${count}
              </span>
            </td>
          `;
        } else {
          html += '<td style="text-align:center;color:var(--text-muted);font-size:0.75rem;">0</td>';
        }
      });

      html += `<td style="text-align:center;font-weight:800;color:var(--accent-primary);">${st.totalShifts}</td>`;
      html += `<td style="text-align:center;font-weight:800;color:var(--text-primary);">${st.totalHours}H</td>`;
      html += '</tr>';
    });

    // Table Footer (Totals)
    html += '</tbody><tfoot><tr style="font-weight:800;background:var(--bg-tertiary);border-top:2px solid var(--border-color);">';
    html += '<td style="position:sticky;left:0;background:var(--bg-tertiary);z-index:1;text-align:left;">全體合計</td>';
    allShifts.forEach(shift => {
      const colTotal = shiftColTotals[shift.id] || 0;
      html += `<td style="text-align:center;">${colTotal}</td>`;
    });
    html += `<td style="text-align:center;color:var(--accent-primary);">${grandTotalShifts}</td>`;
    html += `<td style="text-align:center;">${grandTotalHours}H</td>`;
    html += '</tr></tfoot>';

    table.innerHTML = html;
  }

  // ==========================================================================
  // Headcount Adequacy Tab Management (法規與人力規則)
  // ==========================================================================
  function openRulesModal(defaultTab = 'violations') {
    if (!elRulesModal) return;
    elRulesModal.classList.add('open');
    switchRulesTab(defaultTab);
  }

  function switchRulesTab(tab) {
    const btnViolations = document.getElementById('tab-btn-violations');
    const btnSettings = document.getElementById('tab-btn-rules-settings');
    const btnHeadcount = document.getElementById('tab-btn-headcount-rules');

    const paneViolations = document.getElementById('tab-content-violations');
    const paneSettings = document.getElementById('tab-content-rules-settings');
    const paneHeadcount = document.getElementById('tab-content-headcount-rules');

    [btnViolations, btnSettings, btnHeadcount].forEach(b => { if (b) b.classList.remove('active'); });
    [paneViolations, paneSettings, paneHeadcount].forEach(p => { if (p) p.style.display = 'none'; });

    if (tab === 'violations') {
      if (btnViolations) btnViolations.classList.add('active');
      if (paneViolations) paneViolations.style.display = 'block';
      renderViolationsList();
    } else if (tab === 'headcount') {
      if (btnHeadcount) btnHeadcount.classList.add('active');
      if (paneHeadcount) paneHeadcount.style.display = 'block';
      renderHeadcountRulesUI();
    } else {
      if (btnSettings) btnSettings.classList.add('active');
      if (paneSettings) paneSettings.style.display = 'block';
      populateRulesForm();
    }
  }

  function renderViolationsList() {
    const container = document.getElementById('violations-list-container');
    if (!container) return;
    container.innerHTML = '';

    const violations = getAllViolations();

    if (violations.length === 0) {
      container.innerHTML = `
        <div class="violation-empty-state">
          <svg class="violation-empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
          <div style="font-weight:700;font-size:1.05rem;color:var(--text-primary);margin-top:0.4rem;">
            目前排班完全合規！
          </div>
          <div style="font-size:0.825rem;color:var(--text-secondary);">
            無連續工作超限、無工時超標、無搭檔互斥、且平日/假日人力完全達標。
          </div>
        </div>
      `;
      return;
    }

    violations.forEach(v => {
      const item = document.createElement('div');
      item.className = 'violation-item';
      item.innerHTML = `
        <div class="violation-left">
          <div class="violation-header-row">
            <span class="violation-staff-badge">${escapeHtml(v.staffName)}</span>
            <span class="violation-date">📅 ${escapeHtml(v.date)}</span>
            <span class="violation-tag">🚨 ${escapeHtml(v.title)}</span>
          </div>
          <div class="violation-desc">${escapeHtml(v.desc)}</div>
        </div>
      `;
      container.appendChild(item);
    });
  }

  function populateRulesForm() {
    const elMaxShifts = document.getElementById('rule-max-shifts-day');
    const elMaxConsecutive = document.getElementById('rule-max-consecutive-days');
    const elMaxDaily = document.getElementById('rule-max-daily-hours');
    const elPeriodMaxHours = document.getElementById('rule-period-max-hours');
    const elMonthlyLeaves = document.getElementById('rule-monthly-leave-quota');

    if (elMaxShifts) elMaxShifts.value = state.rules.maxDailyShifts || 1;
    if (elMaxConsecutive) elMaxConsecutive.value = state.rules.maxConsecutiveDays || 6;
    if (elMaxDaily) elMaxDaily.value = state.rules.maxDailyHours || 12;
    if (elPeriodMaxHours) elPeriodMaxHours.value = (typeof state.rules.periodMaxHours === 'number') ? state.rules.periodMaxHours : 160;
    if (elMonthlyLeaves) elMonthlyLeaves.value = (typeof state.rules.monthlyLeaveQuota === 'number') ? state.rules.monthlyLeaveQuota : 8;
  }

  function renderHeadcountRulesUI() {
    state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
    const elWeekday = document.getElementById('rule-weekday-headcount');
    const elHoliday = document.getElementById('rule-holiday-headcount');
    const listCustom = document.getElementById('custom-headcount-list');

    if (elWeekday) elWeekday.value = state.rules.headcount.weekdayMin || 3;
    if (elHoliday) elHoliday.value = state.rules.headcount.weekendMin || 2;

    if (listCustom) {
      listCustom.innerHTML = '';
      if (!state.rules.headcount.customDates || state.rules.headcount.customDates.length === 0) {
        listCustom.innerHTML = '<span style="font-size:0.75rem;color:var(--text-muted);">尚未設定自訂特殊日期（使用平日/假日預設值）</span>';
      } else {
        state.rules.headcount.customDates.forEach((item, idx) => {
          const row = document.createElement('div');
          row.className = 'headcount-rule-tag';
          row.innerHTML = `
            <span>📅 <b>${escapeHtml(item.date)}</b> ： 最低 <b>${item.min}</b> 人</span>
            <button type="button" class="btn-del-rule" title="移除此自訂日期">&times;</button>
          `;
          row.querySelector('.btn-del-rule').addEventListener('click', () => {
            state.rules.headcount.customDates.splice(idx, 1);
            saveState();
            renderHeadcountRulesUI();
            renderAll();
            showToast('已移除自訂日期人力要求', 'info');
          });
          listCustom.appendChild(row);
        });
      }
    }
  }

  // ==========================================================================
  // Auto-Schedule Advanced Rules Modal
  // ==========================================================================
  function openAutoRulesModal() {
    if (!elAutoRulesModal) return;
    elAutoRulesModal.classList.add('open');
    renderAutoRulesModalUI();
  }

  function renderAutoRulesModalUI() {
    const selA = document.getElementById('select-antipair-a');
    const selB = document.getElementById('select-antipair-b');
    const listAnti = document.getElementById('antipair-list-container');

    if (selA && selB) {
      selA.innerHTML = '';
      selB.innerHTML = '';
      state.staff.forEach(s => {
        const optA = document.createElement('option');
        optA.value = s.id;
        optA.textContent = `${s.name} (${s.role})`;
        selA.appendChild(optA);

        const optB = document.createElement('option');
        optB.value = s.id;
        optB.textContent = `${s.name} (${s.role})`;
        selB.appendChild(optB);
      });
    }

    if (listAnti) {
      listAnti.innerHTML = '';
      if (state.antiPairs.length === 0) {
        listAnti.innerHTML = '<span style="font-size:0.75rem;color:var(--text-muted);">尚未設定互斥人員（所有人皆可同天排班）</span>';
      } else {
        state.antiPairs.forEach((pair, idx) => {
          const staffA = state.staff.find(s => s.id === pair[0]);
          const staffB = state.staff.find(s => s.id === pair[1]);
          const nameA = staffA ? staffA.name : '已刪除同仁';
          const nameB = staffB ? staffB.name : '已刪除同仁';

          const tag = document.createElement('div');
          tag.className = 'rule-tag-item';
          tag.innerHTML = `
            <span>🚫 <b>${escapeHtml(nameA)}</b> 與 <b>${escapeHtml(nameB)}</b> 不能同天出勤</span>
            <button type="button" class="btn-del-rule" title="移除此互斥規則">&times;</button>
          `;
          tag.querySelector('.btn-del-rule').addEventListener('click', () => {
            state.antiPairs.splice(idx, 1);
            saveState();
            renderAutoRulesModalUI();
            showToast('已移除互斥規則', 'info');
          });
          listAnti.appendChild(tag);
        });
      }
    }

    const selRole = document.getElementById('select-role-restrict-role');
    const selShift = document.getElementById('select-role-restrict-shift');
    const listRoleRestrict = document.getElementById('role-restrict-list-container');

    if (selRole && selShift) {
      selRole.innerHTML = '';
      state.roles.forEach(r => {
        const opt = document.createElement('option');
        opt.value = r;
        opt.textContent = r;
        selRole.appendChild(opt);
      });

      selShift.innerHTML = '';
      const workShifts = state.shifts.filter(s => s.id !== 'shift_off');
      workShifts.forEach(sh => {
        const opt = document.createElement('option');
        opt.value = sh.id;
        opt.textContent = `${sh.name} (${sh.code})`;
        selShift.appendChild(opt);
      });
    }

    if (listRoleRestrict) {
      listRoleRestrict.innerHTML = '';
      if (state.roleRestrictions.length === 0) {
        listRoleRestrict.innerHTML = '<span style="font-size:0.75rem;color:var(--text-muted);">尚未設定職能限制（所有職位皆可排任意班別）</span>';
      } else {
        state.roleRestrictions.forEach((item, idx) => {
          const shift = state.shifts.find(s => s.id === item.shiftId);
          const shiftName = shift ? shift.name : '已刪除班別';

          const tag = document.createElement('div');
          tag.className = 'rule-tag-item';
          tag.innerHTML = `
            <span>🔒 職位 <b>${escapeHtml(item.role)}</b> 不能上 <b>${escapeHtml(shiftName)}</b></span>
            <button type="button" class="btn-del-rule" title="移除此限制">&times;</button>
          `;
          tag.querySelector('.btn-del-rule').addEventListener('click', () => {
            state.roleRestrictions.splice(idx, 1);
            saveState();
            renderAutoRulesModalUI();
            showToast('已移除職位排班限制', 'info');
          });
          listRoleRestrict.appendChild(tag);
        });
      }
    }

    // Rule 3: Staff Shift Restrictions (矩陣設定摘要)
    state.staffRestrictions = Array.isArray(state.staffRestrictions) ? state.staffRestrictions : [];
    const staffRestrictBadge = document.getElementById('staff-restrict-summary-badge');
    if (staffRestrictBadge) {
      staffRestrictBadge.textContent = state.staffRestrictions.length === 0
        ? '目前無限制（全員皆可上各班）'
        : `目前共設定 ${state.staffRestrictions.length} 項不可上班限制`;
      staffRestrictBadge.style.color = state.staffRestrictions.length > 0 ? 'var(--accent-danger)' : 'var(--text-muted)';
    }

    // Weekday & Weekend Minimum Headcount
    const inpAutoWeekday = document.getElementById('auto-rule-weekday-headcount');
    const inpAutoHoliday = document.getElementById('auto-rule-holiday-headcount');
    const hc = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
    if (inpAutoWeekday) {
      inpAutoWeekday.value = typeof hc.weekdayMin === 'number' ? hc.weekdayMin : 3;
      inpAutoWeekday.onchange = () => {
        state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
        state.rules.headcount.weekdayMin = parseInt(inpAutoWeekday.value, 10) || 0;
        saveState();
      };
    }
    if (inpAutoHoliday) {
      inpAutoHoliday.value = typeof hc.weekendMin === 'number' ? hc.weekendMin : 2;
      inpAutoHoliday.onchange = () => {
        state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
        state.rules.headcount.weekendMin = parseInt(inpAutoHoliday.value, 10) || 0;
        saveState();
      };
    }

    // Render 各班別平日與假日最低人力需求
    const shiftHeadcountContainer = document.getElementById('auto-shifts-headcount-container');
    if (shiftHeadcountContainer) {
      shiftHeadcountContainer.innerHTML = '';
      const workShifts = state.shifts.filter(s => !s.isLeave && s.hours > 0);
      state.rules.weekdayShiftMin = state.rules.weekdayShiftMin || {};
      state.rules.holidayShiftMin = state.rules.holidayShiftMin || {};

      workShifts.forEach(shift => {
        const tile = document.createElement('div');
        tile.className = 'auto-shift-tile';

        const curWeekdayMin = typeof state.rules.weekdayShiftMin[shift.id] === 'number' ? state.rules.weekdayShiftMin[shift.id] : (shift.targetStaff || 1);
        const curHolidayMin = typeof state.rules.holidayShiftMin[shift.id] === 'number' ? state.rules.holidayShiftMin[shift.id] : (shift.targetStaff || 1);
        const pStyle = getShiftPillStyle(shift);

        tile.innerHTML = `
          <div class="auto-shift-tile-title" title="${escapeHtml(shift.name)}">
            <span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${pStyle.bg};border:${pStyle.border};flex-shrink:0;"></span>
            <span>${escapeHtml(shift.name)}</span>
          </div>
          <div class="auto-shift-tile-inputs">
            <div class="auto-shift-tile-field">
              <label>平</label>
              <input type="number" class="form-control inp-shift-weekday-min" data-shift-id="${shift.id}" value="${curWeekdayMin}" min="0" max="30">
            </div>
            <div class="auto-shift-tile-field">
              <label>假</label>
              <input type="number" class="form-control inp-shift-holiday-min" data-shift-id="${shift.id}" value="${curHolidayMin}" min="0" max="30">
            </div>
          </div>
        `;

        tile.querySelector('.inp-shift-weekday-min').addEventListener('change', (e) => {
          state.rules.weekdayShiftMin[shift.id] = Math.max(0, parseInt(e.target.value, 10) || 0);
          saveState();
          updateAutoRulesBadges();
        });

        tile.querySelector('.inp-shift-holiday-min').addEventListener('change', (e) => {
          state.rules.holidayShiftMin[shift.id] = Math.max(0, parseInt(e.target.value, 10) || 0);
          saveState();
          updateAutoRulesBadges();
        });

        shiftHeadcountContainer.appendChild(tile);
      });
    }

    renderFairnessGroupsModalUI();
    updateAutoRulesBadges();

    // Rule 4: Custom Date Shift Requirements
    const selCustomShift = document.getElementById('select-custom-req-shift');
    const inpCustomDate = document.getElementById('input-custom-req-date');
    const listCustomReq = document.getElementById('custom-req-list-container');

    if (selCustomShift) {
      selCustomShift.innerHTML = '';
      const workShifts = state.shifts.filter(s => s.id !== 'shift_off');
      workShifts.forEach(sh => {
        const opt = document.createElement('option');
        opt.value = sh.id;
        opt.textContent = `${sh.name} (${sh.code})`;
        selCustomShift.appendChild(opt);
      });
    }
    if (inpCustomDate && !inpCustomDate.value) {
      inpCustomDate.value = formatDateIso(state.periodStart || new Date());
    }

    if (listCustomReq) {
      listCustomReq.innerHTML = '';
      state.customShiftRequirements = state.customShiftRequirements || [];
      if (state.customShiftRequirements.length === 0) {
        listCustomReq.innerHTML = '<span style="font-size:0.75rem;color:var(--text-muted);">尚未設定指定時間班別需求（將依各班別預設需求排班）</span>';
      } else {
        state.customShiftRequirements.forEach((item, idx) => {
          const shift = state.shifts.find(s => s.id === item.shiftId);
          const shiftName = shift ? shift.name : '已刪除班別';

          const tag = document.createElement('div');
          tag.className = 'rule-tag-item';
          tag.innerHTML = `
            <span>📅 <b>${escapeHtml(item.date)}</b> 的 <b>${escapeHtml(shiftName)}</b> 需求：<b>${item.count}</b> 人</span>
            <button type="button" class="btn-del-rule" title="移除此需求">&times;</button>
          `;
          tag.querySelector('.btn-del-rule').addEventListener('click', () => {
            state.customShiftRequirements.splice(idx, 1);
            saveState();
            renderAutoRulesModalUI();
            showToast('已移除指定時間班別人力需求', 'info');
          });
          listCustomReq.appendChild(tag);
        });
      }
    }
    updateAutoRulesBadges();
  }

  function updateAutoRulesBadges() {
    const hc = state.rules.headcount || { weekdayMin: 3, weekendMin: 2 };
    const bHc = document.getElementById('badge-rule-headcount');
    if (bHc) bHc.textContent = `平${hc.weekdayMin ?? 3} / 假${hc.weekendMin ?? 2}人`;

    const groups = Array.isArray(state.fairnessGroups) ? state.fairnessGroups : [];
    const bFair = document.getElementById('badge-rule-fairness');
    if (bFair) bFair.textContent = groups.length > 0 ? `${groups.length} 組分配規則` : '尚未設定組別';

    const bAnti = document.getElementById('badge-rule-antipair');
    if (bAnti) bAnti.textContent = `${(state.antiPairs || []).length} 組互斥`;

    const bRole = document.getElementById('badge-rule-role-restrict');
    if (bRole) bRole.textContent = `${(state.roleRestrictions || []).length} 項限制`;

    const bCustom = document.getElementById('badge-rule-custom-req');
    if (bCustom) bCustom.textContent = `${(state.customShiftRequirements || []).length} 項指定`;
  }

  function renderFairnessGroupsModalUI() {
    const listEl = document.getElementById('fairness-groups-list');
    const shiftsContainer = document.getElementById('fairness-group-shifts-container');
    const staffContainer = document.getElementById('fairness-group-staff-container');
    state.fairnessGroups = Array.isArray(state.fairnessGroups) ? state.fairnessGroups : [];

    if (shiftsContainer) {
      shiftsContainer.innerHTML = '';
      state.shifts.forEach(shift => {
        const pStyle = getShiftPillStyle(shift);
        const item = document.createElement('div');
        item.className = 'fairness-shift-item';
        item.innerHTML = `
          <label style="display:flex;align-items:center;gap:0.35rem;cursor:pointer;margin:0;font-size:0.8rem;font-weight:600;min-width:0;">
            <input type="checkbox" class="fg-shift-check" data-shift-id="${shift.id}" style="width:15px;height:15px;flex-shrink:0;">
            <span style="display:inline-block;width:9px;height:9px;border-radius:2px;background:${pStyle.bg};border:${pStyle.border};flex-shrink:0;"></span>
            <span style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(shift.name)}</span>
          </label>
          <input type="text" inputmode="numeric" pattern="[0-9]*" class="form-control fairness-shift-target-input fg-shift-target" data-shift-id="${shift.id}" placeholder="班數">
        `;
        shiftsContainer.appendChild(item);
      });
    }

    if (staffContainer) {
      staffContainer.innerHTML = '';
      state.staff.forEach(staff => {
        const lbl = document.createElement('label');
        lbl.className = 'checkbox-label';
        lbl.innerHTML = `
          <input type="checkbox" class="fg-staff-check" data-staff-id="${staff.id}">
          <span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${staff.color};"></span>
          <span>${escapeHtml(staff.name)}</span>
        `;
        staffContainer.appendChild(lbl);
      });
    }

    if (listEl) {
      listEl.innerHTML = '';
      if (state.fairnessGroups.length === 0) {
        listEl.innerHTML = '<div style="text-align:center;padding:1.25rem;color:var(--text-muted);font-size:0.82rem;border:1px dashed var(--border-color);border-radius:var(--radius-sm);">尚未建立平均分配組別，請點擊右上角「＋ 新增組別」</div>';
      } else {
        state.fairnessGroups.forEach((grp, idx) => {
          const shiftBadges = Object.entries(grp.shiftTargets || {}).map(([sId, tgt]) => {
            const sh = state.shifts.find(s => s.id === sId);
            if (!sh) return '';
            const tLabel = typeof tgt === 'number' ? `${tgt}班` : '平均';
            return `<span style="font-size:0.74rem;padding:2px 6px;border-radius:4px;background:var(--bg-subtle);border:1px solid var(--border-color);font-weight:700;">${escapeHtml(sh.name)}:${tLabel}</span>`;
          }).filter(Boolean).join(' ');

          const staffNames = (grp.staffIds || [])
            .map(id => { const st = state.staff.find(s => s.id === id); return st ? st.name : ''; })
            .filter(Boolean).join('、') || '未選人員';

          const card = document.createElement('div');
          card.className = 'card-embedded';
          card.style.padding = '0.7rem 0.85rem';
          card.innerHTML = `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;margin-bottom:0.35rem;">
              <b style="font-size:0.88rem;color:var(--text-primary);">⚖️ ${escapeHtml(grp.name)}</b>
              <div style="display:flex;gap:0.3rem;">
                <button type="button" class="btn btn-icon-only btn-edit-fg" title="編輯組別" style="color:var(--accent-primary);">✏️</button>
                <button type="button" class="btn btn-icon-only btn-del-fg" title="刪除組別" style="color:var(--accent-danger);">&times;</button>
              </div>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:0.3rem;margin-bottom:0.35rem;">${shiftBadges || '<span style="font-size:0.74rem;color:var(--text-muted);">未選班別</span>'}</div>
            <div style="font-size:0.75rem;color:var(--text-secondary);">人員：${escapeHtml(staffNames)}</div>
          `;

          card.querySelector('.btn-edit-fg').addEventListener('click', () => {
            const panel = document.getElementById('fairness-group-form-panel');
            const toggleBtn = document.getElementById('btn-toggle-fairness-form');
            const editIdEl = document.getElementById('fairness-group-edit-id');
            const nameEl = document.getElementById('fairness-group-name');
            if (editIdEl) editIdEl.value = grp.id;
            if (nameEl) nameEl.value = grp.name;
            if (shiftsContainer) {
              shiftsContainer.querySelectorAll('.fg-shift-check').forEach(cb => {
                const sid = cb.dataset.shiftId;
                cb.checked = grp.shiftTargets && Object.prototype.hasOwnProperty.call(grp.shiftTargets, sid);
              });
              shiftsContainer.querySelectorAll('.fg-shift-target').forEach(inp => {
                const sid = inp.dataset.shiftId;
                const val = grp.shiftTargets ? grp.shiftTargets[sid] : null;
                inp.value = typeof val === 'number' ? val : '';
              });
            }
            if (staffContainer) {
              staffContainer.querySelectorAll('.fg-staff-check').forEach(cb => {
                cb.checked = (grp.staffIds || []).includes(cb.dataset.staffId);
              });
            }
            if (panel) panel.style.display = 'block';
            if (toggleBtn) {
              toggleBtn.textContent = '收合／取消';
              toggleBtn.classList.remove('btn-primary');
              toggleBtn.classList.add('btn-secondary');
            }
          });

          card.querySelector('.btn-del-fg').addEventListener('click', () => {
            state.fairnessGroups.splice(idx, 1);
            saveState();
            renderFairnessGroupsModalUI();
            updateAutoRulesBadges();
            showToast(`已刪除組別「${grp.name}」`, 'info');
          });

          listEl.appendChild(card);
        });
      }
    }
  }

  // ==========================================================================
  // Auto-Scheduling Solver (依據互斥、偏好、公平性平均指派，帶入除錯設定以達成 0 異常)
  // ==========================================================================
  // ==========================================================================
  // Staff Shift Restriction Matrix Modal (人員班別限制矩陣：✔ 可上班 / ✘ 不可上班)
  // ==========================================================================
  function renderStaffRestrictMatrixModal() {
    const headerEl = document.getElementById('staff-restrict-matrix-header');
    const bodyEl = document.getElementById('staff-restrict-matrix-body');
    if (!headerEl || !bodyEl) return;

    state.staffRestrictions = Array.isArray(state.staffRestrictions) ? state.staffRestrictions : [];

    const trLabel = state.shiftDisplayLang === 'en' ? 'Shift' : '班別';
    const blLabel = state.shiftDisplayLang === 'en' ? 'Name' : '姓名';
    headerEl.innerHTML = `
      <th class="col-staff diagonal-header-cell">
        <div class="diagonal-box">
          <span class="diagonal-tr">${trLabel}</span>
          <span class="diagonal-bl">${blLabel}</span>
        </div>
      </th>
    `;

    state.shifts.forEach(shift => {
      const th = document.createElement('th');
      th.className = 'col-shift';
      const pStyle = getShiftPillStyle(shift);
      const label = state.shiftDisplayLang === 'en' ? (shift.enCode || shift.code || shift.name) : shift.name;
      th.innerHTML = `
        <span style="display:inline-block;padding:0.18rem 0.45rem;border-radius:4px;background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};font-size:0.75rem;font-weight:700;white-space:nowrap;">
          ${escapeHtml(label)}
        </span>
      `;
      headerEl.appendChild(th);
    });

    bodyEl.innerHTML = '';
    state.staff.forEach(staff => {
      const tr = document.createElement('tr');
      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';
      const tdStaff = document.createElement('td');
      tdStaff.className = 'staff-row-cell';
      tdStaff.innerHTML = `
        <div class="staff-info-compact">
          <div class="staff-color-dot" style="background:${staff.color};"></div>
          <span class="staff-name-text">${escapeHtml(staff.name)}</span>${roleInitialHtml}
        </div>
      `;
      tr.appendChild(tdStaff);

      state.shifts.forEach(shift => {
        const td = document.createElement('td');
        td.style.textAlign = 'center';
        const isBlocked = state.staffRestrictions.some(r => r.staffId === staff.id && r.shiftId === shift.id);
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `matrix-toggle-btn ${isBlocked ? 'is-blocked' : 'is-allowed'}`;
        btn.textContent = isBlocked ? '✘' : '✔';
        btn.title = isBlocked
          ? `${staff.name} 不可上「${shift.name}」（點擊切換為可上班）`
          : `${staff.name} 可上「${shift.name}」（點擊切換為不可上班）`;

        btn.addEventListener('click', () => {
          const idx = state.staffRestrictions.findIndex(r => r.staffId === staff.id && r.shiftId === shift.id);
          if (idx >= 0) {
            state.staffRestrictions.splice(idx, 1);
            btn.className = 'matrix-toggle-btn is-allowed';
            btn.textContent = '✔';
          } else {
            state.staffRestrictions.push({ staffId: staff.id, shiftId: shift.id });
            btn.className = 'matrix-toggle-btn is-blocked';
            btn.textContent = '✘';
          }
          saveState();
          renderAutoRulesModalUI();
        });

        td.appendChild(btn);
        tr.appendChild(td);
      });

      bodyEl.appendChild(tr);
    });
  }

  // ==========================================================================
  // Auto-Scheduling Solver (依據互斥、偏好、公平性平均指派，產生預覽草稿供確定/重來/取消)
  // ==========================================================================
  let pendingAutoScheduleDraft = null;

  function generateAutoScheduleDraft(baseSchedules) {
    const periodDays = getPeriodDays();
    const workShifts = state.shifts.filter(s => !s.isLeave && s.hours > 0);
    const leaveShifts = state.shifts.filter(s => s.isLeave || s.hours === 0);
    const draftSchedules = JSON.parse(JSON.stringify(baseSchedules || {}));

    const getDraftEntry = (staffId, dateIso) => {
      const raw = draftSchedules[`${staffId}_${dateIso}`];
      if (!raw) return null;
      if (typeof raw === 'string') return { shiftId: raw, otHours: 0, earlyLeaveHours: 0 };
      return {
        shiftId: raw.shiftId,
        otHours: Math.max(0, parseFloat(raw.otHours) || 0),
        earlyLeaveHours: Math.max(0, parseFloat(raw.earlyLeaveHours) || 0)
      };
    };

    const maxConsecutive = state.rules.maxConsecutiveDays || 6;
    const maxDailyHours = state.rules.maxDailyHours || 12;
    const periodMaxHours = (state.rules && typeof state.rules.periodMaxHours === 'number') ? state.rules.periodMaxHours : 160;

    const shiftCountMap = {};
    const staffHoursMap = {};
    const leaveCountMap = {};
    state.staff.forEach(s => {
      shiftCountMap[s.id] = {};
      staffHoursMap[s.id] = 0;
      leaveCountMap[s.id] = 0;
      state.shifts.forEach(sh => { shiftCountMap[s.id][sh.id] = 0; });
    });

    periodDays.forEach(d => {
      const dateIso = formatDateIso(d);
      state.staff.forEach(s => {
        const entry = getDraftEntry(s.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(sh => sh.id === entry.shiftId);
          if (shift) {
            shiftCountMap[s.id][shift.id] = (shiftCountMap[s.id][shift.id] || 0) + 1;
            if (!shift.isLeave && shift.hours > 0) {
              staffHoursMap[s.id] = (staffHoursMap[s.id] || 0) + (shift.hours || 0) + (entry.otHours || 0);
            } else {
              leaveCountMap[s.id] = (leaveCountMap[s.id] || 0) + 1;
            }
          }
        }
      });
    });

    function wouldExceedConsecutive(staffId, dayIndex) {
      let streak = 1;
      for (let i = dayIndex - 1; i >= 0; i--) {
        const entry = getDraftEntry(staffId, formatDateIso(periodDays[i]));
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(sh => sh.id === entry.shiftId);
          if (shift && !shift.isLeave && shift.hours > 0) { streak++; continue; }
        }
        break;
      }
      for (let i = dayIndex + 1; i < periodDays.length; i++) {
        const entry = getDraftEntry(staffId, formatDateIso(periodDays[i]));
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(sh => sh.id === entry.shiftId);
          if (shift && !shift.isLeave && shift.hours > 0) { streak++; continue; }
        }
        break;
      }
      return streak > maxConsecutive;
    }

    function shuffleArray(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    }

    const fairLeaveIds = (state.shiftFairness || []).filter(id => leaveShifts.some(ls => ls.id === id));
    const hasLeaveFairness = fairLeaveIds.length > 0;
    const fairnessGroups = Array.isArray(state.fairnessGroups) ? state.fairnessGroups : [];

    // 取得某員工對特定班別的組別目標班數與平均優先度
    const getGroupShiftInfo = (staffId, shiftId) => {
      let target = null;
      let inGroup = false;
      for (const grp of fairnessGroups) {
        if ((grp.staffIds || []).includes(staffId) && grp.shiftTargets && Object.prototype.hasOwnProperty.call(grp.shiftTargets, shiftId)) {
          inGroup = true;
          const t = grp.shiftTargets[shiftId];
          if (typeof t === 'number') target = t;
          break;
        }
      }
      return { inGroup, target };
    };

    // 計算每位同仁在組別中尚未滿足的假別目標總數，避免排班時把休假天數全佔滿
    const getRemainingGroupLeaveNeed = (staffId) => {
      let need = 0;
      leaveShifts.forEach(ls => {
        const info = getGroupShiftInfo(staffId, ls.id);
        if (info.inGroup && info.target !== null) {
          need += Math.max(0, info.target - (shiftCountMap[staffId][ls.id] || 0));
        }
      });
      return need;
    };

    const getRemainingEmptyDays = (staffId, fromDayIdx) => {
      let empty = 0;
      for (let idx = fromDayIdx; idx < periodDays.length; idx++) {
        const e = getDraftEntry(staffId, formatDateIso(periodDays[idx]));
        if (!e || !e.shiftId) empty++;
      }
      return empty;
    };
    const pickFairLeaveShift = (staffId) => {
      const restrictedIds = new Set((state.staffRestrictions || []).filter(r => r.staffId === staffId).map(r => r.shiftId));
      const allowedLeaves = leaveShifts.filter(ls => !restrictedIds.has(ls.id));
      const pool = allowedLeaves.length > 0 ? allowedLeaves : leaveShifts;

      // 優先依組別設定的假別目標班數分配
      const groupMatched = pool.filter(ls => getGroupShiftInfo(staffId, ls.id).inGroup);
      if (groupMatched.length > 0) {
        const sorted = shuffleArray([...groupMatched]).sort((a, b) => {
          const infoA = getGroupShiftInfo(staffId, a.id);
          const infoB = getGroupShiftInfo(staffId, b.id);
          const cA = shiftCountMap[staffId][a.id] || 0;
          const cB = shiftCountMap[staffId][b.id] || 0;
          const overA = (infoA.target !== null && cA >= infoA.target) ? 1 : 0;
          const overB = (infoB.target !== null && cB >= infoB.target) ? 1 : 0;
          if (overA !== overB) return overA - overB;
          const defA = infoA.target !== null ? (infoA.target - cA) : (100 - cA);
          const defB = infoB.target !== null ? (infoB.target - cB) : (100 - cB);
          return defB - defA;
        });
        return sorted[0];
      }

      if (hasLeaveFairness) {
        const fairPool = pool.filter(ls => fairLeaveIds.includes(ls.id));
        if (fairPool.length > 0) {
          const sorted = shuffleArray([...fairPool]).sort((a, b) => (shiftCountMap[staffId][a.id] || 0) - (shiftCountMap[staffId][b.id] || 0));
          return sorted[0];
        }
      }
      return pool.find(s => s.id === 'shift_off') || pool[0] || { id: 'shift_off' };
    };

    let newlyAssignedCount = 0;

    periodDays.forEach((d, dayIndex) => {
      const dateIso = formatDateIso(d);
      const dayOfWeek = d.getDay();
      const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);
      const workingToday = new Set();

      state.staff.forEach(staff => {
        const entry = getDraftEntry(staff.id, dateIso);
        if (entry && entry.shiftId) {
          const shift = state.shifts.find(sh => sh.id === entry.shiftId);
          if (shift && !shift.isLeave && shift.hours > 0) {
            workingToday.add(staff.id);
          }
        }
      });

      // 1. 偏好休假
      shuffleArray([...state.staff]).forEach(staff => {
        const key = `${staff.id}_${dateIso}`;
        const entry = getDraftEntry(staff.id, dateIso);
        if (!entry || !entry.shiftId) {
          if (staff.offPref !== 'none' && parseInt(staff.offPref, 10) === dayOfWeek) {
            const leaveSh = pickFairLeaveShift(staff.id);
            draftSchedules[key] = { shiftId: leaveSh.id, otHours: 0 };
            shiftCountMap[staff.id][leaveSh.id] = (shiftCountMap[staff.id][leaveSh.id] || 0) + 1;
            leaveCountMap[staff.id] = (leaveCountMap[staff.id] || 0) + 1;
            newlyAssignedCount++;
          }
        }
      });

      // 2. 依班別需求排定上班
      shuffleArray([...workShifts]).forEach(shift => {
        let totalTarget = isWeekend
          ? (state.rules.holidayShiftMin && typeof state.rules.holidayShiftMin[shift.id] === 'number' ? state.rules.holidayShiftMin[shift.id] : (shift.targetStaff || 1))
          : (state.rules.weekdayShiftMin && typeof state.rules.weekdayShiftMin[shift.id] === 'number' ? state.rules.weekdayShiftMin[shift.id] : (shift.targetStaff || 1));

        if (state.customShiftRequirements) {
          const customReq = state.customShiftRequirements.find(r => r.date === dateIso && r.shiftId === shift.id);
          if (customReq && typeof customReq.count === 'number') totalTarget = customReq.count;
        }

        let alreadyAssignedForShift = 0;
        state.staff.forEach(staff => {
          const entry = getDraftEntry(staff.id, dateIso);
          if (entry && entry.shiftId === shift.id) alreadyAssignedForShift++;
        });

        const needed = Math.max(0, totalTarget - alreadyAssignedForShift);
        if (needed <= 0) return;

        const filterCandidate = (staff, strictHours = true, respectGroupCap = true) => {
          const entry = getDraftEntry(staff.id, dateIso);
          if (entry && entry.shiftId) return false;
          if (workingToday.has(staff.id)) return false;
          if (wouldExceedConsecutive(staff.id, dayIndex)) return false;
          if (shift.hours > maxDailyHours) return false;

          if (respectGroupCap) {
            const gInfo = getGroupShiftInfo(staff.id, shift.id);
            if (gInfo.inGroup && gInfo.target !== null && (shiftCountMap[staff.id][shift.id] || 0) >= gInfo.target) {
              return false;
            }
          }

          const staffPeriodMax = (typeof staff.periodMaxHours === 'number' && staff.periodMaxHours > 0) ? staff.periodMaxHours : periodMaxHours;
          if (strictHours && (staffHoursMap[staff.id] + shift.hours > staffPeriodMax)) return false;

          if (state.roleRestrictions.some(r => r.role === staff.role && r.shiftId === shift.id)) return false;
          if ((state.staffRestrictions || []).some(r => r.staffId === staff.id && r.shiftId === shift.id)) return false;

          const conflict = state.antiPairs.some(pair =>
            (pair[0] === staff.id && workingToday.has(pair[1])) ||
            (pair[1] === staff.id && workingToday.has(pair[0]))
          );
          if (conflict) return false;
          return true;
        };

        // 1. 優先：符合工時上限且未超過組別設定班數上限
        let candidates = state.staff.filter(s => filterCandidate(s, true, true));
        // 2. 次之：放寬工時上限，但仍嚴守組別設定班數上限
        if (candidates.length < needed) {
          candidates = state.staff.filter(s => filterCandidate(s, false, true));
        }
        // 3. 最後不得已才放寬組別班數上限（避免當日人力開天窗）
        if (candidates.length < needed) {
          const fallback = state.staff.filter(s => filterCandidate(s, false, false));
          fallback.forEach(s => {
            if (!candidates.some(c => c.id === s.id)) candidates.push(s);
          });
        }

        shuffleArray(candidates);
        const isFairnessShift = state.shiftFairness ? state.shiftFairness.includes(shift.id) : true;
        candidates.sort((a, b) => {
          // 1. 優先依「班別平均分配組別」與目標班數排序（未達標者絕對優先於已達標者）
          const gA = getGroupShiftInfo(a.id, shift.id);
          const gB = getGroupShiftInfo(b.id, shift.id);
          if (gA.inGroup !== gB.inGroup) return gA.inGroup ? -1 : 1;
          if (gA.inGroup && gB.inGroup) {
            const cA = shiftCountMap[a.id][shift.id] || 0;
            const cB = shiftCountMap[b.id][shift.id] || 0;
            const overA = (gA.target !== null && cA >= gA.target) ? 1 : 0;
            const overB = (gB.target !== null && cB >= gB.target) ? 1 : 0;
            if (overA !== overB) return overA - overB;
            if (gA.target !== null && gB.target !== null) {
              const defA = gA.target - cA;
              const defB = gB.target - cB;
              if (defA !== defB) return defB - defA;
            }
            if (cA !== cB) return cA - cB;
          }

          // 2. 保留組別假別目標天數
          const reserveA = getRemainingEmptyDays(a.id, dayIndex) <= getRemainingGroupLeaveNeed(a.id) ? 1 : 0;
          const reserveB = getRemainingEmptyDays(b.id, dayIndex) <= getRemainingGroupLeaveNeed(b.id) ? 1 : 0;
          if (reserveA !== reserveB) return reserveA - reserveB;

          if (isFairnessShift) {
            const countA = shiftCountMap[a.id][shift.id] || 0;
            const countB = shiftCountMap[b.id][shift.id] || 0;
            if (countA !== countB) return countA - countB;
          }
          if (hasLeaveFairness) {
            const lvA = leaveCountMap[a.id] || 0;
            const lvB = leaveCountMap[b.id] || 0;
            if (lvA !== lvB) return lvB - lvA; // 休假較多者優先排上班，平衡休假天數
          }
          const tierA = Math.floor((staffHoursMap[a.id] || 0) / 4);
          const tierB = Math.floor((staffHoursMap[b.id] || 0) / 4);
          if (tierA !== tierB) return tierA - tierB;
          return Math.random() - 0.5;
        });

        for (let i = 0; i < needed && i < candidates.length; i++) {
          const chosen = candidates[i];
          draftSchedules[`${chosen.id}_${dateIso}`] = { shiftId: shift.id, otHours: 0 };
          workingToday.add(chosen.id);
          shiftCountMap[chosen.id][shift.id] = (shiftCountMap[chosen.id][shift.id] || 0) + 1;
          staffHoursMap[chosen.id] = (staffHoursMap[chosen.id] || 0) + (shift.hours || 0);
          newlyAssignedCount++;
        }
      });

      // 2.1 平日/假日最低上班人數要求
      const headcountRules = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
      let requiredMin = isWeekend ? (headcountRules.weekendMin ?? 2) : (headcountRules.weekdayMin ?? 3);
      if (headcountRules.customDates) {
        const customMatch = headcountRules.customDates.find(c => c.date === dateIso);
        if (customMatch && typeof customMatch.min === 'number') requiredMin = customMatch.min;
      }

      if (workingToday.size < requiredMin) {
        const remainingStaff = state.staff.filter(staff => {
          const entry = getDraftEntry(staff.id, dateIso);
          if (entry && entry.shiftId) return false;
          if (workingToday.has(staff.id)) return false;
          if (wouldExceedConsecutive(staff.id, dayIndex)) return false;
          return true;
        });

        shuffleArray(remainingStaff).sort((a, b) => {
          const reserveA = getRemainingEmptyDays(a.id, dayIndex) <= getRemainingGroupLeaveNeed(a.id) ? 1 : 0;
          const reserveB = getRemainingEmptyDays(b.id, dayIndex) <= getRemainingGroupLeaveNeed(b.id) ? 1 : 0;
          if (reserveA !== reserveB) return reserveA - reserveB;
          if (hasLeaveFairness && (leaveCountMap[a.id] || 0) !== (leaveCountMap[b.id] || 0)) {
            return (leaveCountMap[b.id] || 0) - (leaveCountMap[a.id] || 0);
          }
          const tierA = Math.floor((staffHoursMap[a.id] || 0) / 4);
          const tierB = Math.floor((staffHoursMap[b.id] || 0) / 4);
          if (tierA !== tierB) return tierA - tierB;
          return Math.random() - 0.5;
        });

        for (const candidate of remainingStaff) {
          if (workingToday.size >= requiredMin) break;
          const validShifts = shuffleArray([...workShifts]).filter(shift => {
            if (state.roleRestrictions.some(r => r.role === candidate.role && r.shiftId === shift.id)) return false;
            if ((state.staffRestrictions || []).some(r => r.staffId === candidate.id && r.shiftId === shift.id)) return false;
            const conflict = state.antiPairs.some(pair =>
              (pair[0] === candidate.id && workingToday.has(pair[1])) ||
              (pair[1] === candidate.id && workingToday.has(pair[0]))
            );
            return !conflict;
          });
          // 補齊最低人數時同樣優先選擇該同仁組別內尚未達標的班別（已達標者排到最後）
          validShifts.sort((a, b) => {
            const gA = getGroupShiftInfo(candidate.id, a.id);
            const gB = getGroupShiftInfo(candidate.id, b.id);
            const cA = shiftCountMap[candidate.id][a.id] || 0;
            const cB = shiftCountMap[candidate.id][b.id] || 0;
            const overA = (gA.inGroup && gA.target !== null && cA >= gA.target) ? 1 : 0;
            const overB = (gB.inGroup && gB.target !== null && cB >= gB.target) ? 1 : 0;
            if (overA !== overB) return overA - overB;
            if (gA.inGroup !== gB.inGroup) return gA.inGroup ? -1 : 1;
            const defA = (gA.inGroup && gA.target !== null) ? (gA.target - cA) : (gA.inGroup ? 50 - cA : -cA);
            const defB = (gB.inGroup && gB.target !== null) ? (gB.target - cB) : (gB.inGroup ? 50 - cB : -cB);
            return defB - defA;
          });
          const availableShift = validShifts[0];

          if (availableShift) {
            draftSchedules[`${candidate.id}_${dateIso}`] = { shiftId: availableShift.id, otHours: 0 };
            workingToday.add(candidate.id);
            shiftCountMap[candidate.id][availableShift.id] = (shiftCountMap[candidate.id][availableShift.id] || 0) + 1;
            staffHoursMap[candidate.id] = (staffHoursMap[candidate.id] || 0) + (availableShift.hours || 0);
            newlyAssignedCount++;
          }
        }
      }

      // 3. 剩餘空白指派休假
      shuffleArray([...state.staff]).forEach(staff => {
        const key = `${staff.id}_${dateIso}`;
        const entry = getDraftEntry(staff.id, dateIso);
        if (!entry || !entry.shiftId) {
          const leaveSh = pickFairLeaveShift(staff.id);
          draftSchedules[key] = { shiftId: leaveSh.id, otHours: 0 };
          shiftCountMap[staff.id][leaveSh.id] = (shiftCountMap[staff.id][leaveSh.id] || 0) + 1;
          leaveCountMap[staff.id] = (leaveCountMap[staff.id] || 0) + 1;
          newlyAssignedCount++;
        }
      });
    });

    return { draftSchedules, newlyAssignedCount, shiftCountMap };
  }

  function openAutoPreviewModal(draftResult) {
    const modal = document.getElementById('modal-auto-preview');
    const headerEl = document.getElementById('auto-preview-header');
    const bodyEl = document.getElementById('auto-preview-body');
    const summaryEl = document.getElementById('auto-preview-summary');
    if (!modal || !headerEl || !bodyEl) return;

    if (summaryEl) {
      summaryEl.innerHTML = `已保留原有班別，本次亂數填入 <b>${draftResult.newlyAssignedCount}</b> 格空白班表。各同仁本週期班別總數如下（若不滿意可點「重來」）：`;
    }

    const trShiftLabel = state.shiftDisplayLang === 'en' ? 'Shift' : '班別';
    const blNameLabel = state.shiftDisplayLang === 'en' ? 'Name' : '姓名';
    headerEl.innerHTML = `
      <th class="col-staff diagonal-header-cell">
        <div class="diagonal-box">
          <span class="diagonal-tr">${trShiftLabel}</span>
          <span class="diagonal-bl">${blNameLabel}</span>
        </div>
      </th>
    `;

    state.shifts.forEach(shift => {
      const th = document.createElement('th');
      th.className = 'col-shift';
      const pStyle = getShiftPillStyle(shift);
      const label = state.shiftDisplayLang === 'en' ? (shift.enCode || shift.code || shift.name) : shift.name;
      th.innerHTML = `
        <span style="display:inline-block;padding:0.18rem 0.5rem;border-radius:4px;background:${pStyle.bg};color:${pStyle.color};border:${pStyle.border};font-size:0.75rem;font-weight:700;white-space:nowrap;">
          ${escapeHtml(label)}
        </span>
      `;
      headerEl.appendChild(th);
    });

    bodyEl.innerHTML = '';
    state.staff.forEach(staff => {
      const tr = document.createElement('tr');
      const roleInitial = staff.role ? staff.role.trim().slice(0, 1) : '';
      const roleInitialHtml = roleInitial ? `<span class="staff-role-initial">${escapeHtml(roleInitial)}</span>` : '';

      // 此處名字不可拖曳順序（無拖曳手把）
      const tdStaff = document.createElement('td');
      tdStaff.className = 'staff-row-cell';
      tdStaff.innerHTML = `
        <div class="staff-info-compact">
          <div class="staff-color-dot" style="background:${staff.color};"></div>
          <span class="staff-name-text">${escapeHtml(staff.name)}</span>${roleInitialHtml}
        </div>
      `;
      tr.appendChild(tdStaff);

      state.shifts.forEach(shift => {
        const count = (draftResult.shiftCountMap[staff.id] && draftResult.shiftCountMap[staff.id][shift.id]) || 0;
        const td = document.createElement('td');
        td.className = 'stats-count-cell';
        td.innerHTML = `<span class="stats-count-badge ${count > 0 ? 'has-count' : ''}">${count}</span>`;
        tr.appendChild(td);
      });

      bodyEl.appendChild(tr);
    });

    modal.classList.add('open');
  }

  function runAutoScheduler() {
    if (state.staff.length === 0) {
      showToast('目前名冊中無員工，請先新增人員！', 'warning');
      return;
    }

    const periodDays = getPeriodDays();
    const workShifts = state.shifts.filter(s => !s.isLeave && s.hours > 0);
    if (workShifts.length === 0) {
      showToast('無可排定的工作班別，請先設定班別！', 'warning');
      return;
    }

    let emptySlotsCount = 0;
    state.staff.forEach(s => {
      periodDays.forEach(d => {
        const entry = getScheduleEntry(s.id, formatDateIso(d));
        if (!entry || !entry.shiftId) emptySlotsCount++;
      });
    });

    if (emptySlotsCount === 0) {
      showToast('當期所有同仁之班別均已完整排定，無空白班表需要填入！', 'info');
      return;
    }

    const baseSchedules = JSON.parse(JSON.stringify(state.schedules || {}));
    const draftResult = generateAutoScheduleDraft(baseSchedules);
    pendingAutoScheduleDraft = { baseSchedules, draftResult };
    openAutoPreviewModal(draftResult);
  }

  // ==========================================================================
  // Staff Modal Management
  // ==========================================================================
  function renderStaffModalList() {
    const listEl = document.getElementById('staff-entity-list');
    const badgeEl = document.getElementById('staff-count-badge');
    if (badgeEl) badgeEl.textContent = state.staff.length;
    if (!listEl) return;

    listEl.innerHTML = '';
    state.staff.forEach(staff => {
      const item = document.createElement('div');
      item.className = 'entity-item';
      item.dataset.staffId = staff.id;

      const offMap = { 'none': '無偏好', '0': '週日', '1': '週一', '2': '週二', '3': '週三', '4': '週四', '5': '週五', '6': '週六' };
      const offText = offMap[staff.offPref] || '無偏好';

      item.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.75rem;">
          <span class="staff-drag-handle" title="上下拖曳調整人員順序">⋮⋮</span>
          <div class="staff-avatar" style="background:${staff.color};width:34px;height:34px;font-size:0.85rem;">
            ${staff.name.slice(0, 1)}
          </div>
          <div>
            <div style="font-weight:700;font-size:0.9rem;color:var(--text-primary);">
              ${escapeHtml(staff.name)}
              <span class="staff-role-badge">${escapeHtml(staff.role)}</span>
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);">
              時薪 NT$${staff.wage} ・ 偏好休 ${offText}
            </div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.35rem;">
          <button class="btn btn-icon-only btn-edit-staff" data-id="${staff.id}" title="編輯員工資料" style="color:var(--accent-primary);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </button>
          <button class="btn btn-icon-only btn-delete-staff" data-id="${staff.id}" title="移除員工" style="color:var(--accent-danger);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      item.querySelector('.btn-edit-staff').addEventListener('click', () => {
        startEditStaff(staff);
      });

      item.querySelector('.btn-delete-staff').addEventListener('click', () => {
        if (confirm(`確定要移除「${staff.name}」嗎？這將一併清除該同仁的排班紀錄。`)) {
          state.staff = state.staff.filter(s => s.id !== staff.id);
          state.antiPairs = state.antiPairs.filter(pair => pair[0] !== staff.id && pair[1] !== staff.id);
          state.staffRestrictions = (state.staffRestrictions || []).filter(sr => sr.staffId !== staff.id);
          Object.keys(state.schedules).forEach(k => {
            if (k.startsWith(`${staff.id}_`)) delete state.schedules[k];
          });
          saveState();
          renderAll();
          renderStaffModalList();
          showToast(`已移除員工：${staff.name}`, 'warning');
        }
      });

      listEl.appendChild(item);
    });
    attachStaffDragReorder(listEl, '.entity-item', '.staff-drag-handle', renderStaffModalList);
  }

  function startEditStaff(staff) {
    const editIdEl = document.getElementById('staff-edit-id');
    const nameEl = document.getElementById('staff-name');
    const roleEl = document.getElementById('staff-role');
    const wageEl = document.getElementById('staff-wage');
    const maxHoursEl = document.getElementById('staff-max-hours');
    const colorEl = document.getElementById('staff-color');
    const offPrefEl = document.getElementById('staff-off-pref');
    const titleEl = document.getElementById('staff-form-title');
    const btnSave = document.getElementById('btn-save-staff');
    const btnCancel = document.getElementById('btn-cancel-edit-staff');

    if (editIdEl) editIdEl.value = staff.id;
    if (nameEl) nameEl.value = staff.name;
    if (roleEl) roleEl.value = staff.role;
    if (wageEl) wageEl.value = staff.wage;
    if (maxHoursEl) maxHoursEl.value = typeof staff.periodMaxHours === 'number' ? staff.periodMaxHours : (staff.maxHours * 4 || 160);
    if (colorEl) colorEl.value = staff.color;
    if (offPrefEl) offPrefEl.value = staff.offPref;

    if (titleEl) titleEl.textContent = `✏️ 編輯員工：${staff.name}`;
    if (btnSave) btnSave.textContent = '💾 儲存修改';
    if (btnCancel) btnCancel.style.display = 'inline-block';

    const panelEl = document.getElementById('staff-form-panel');
    if (panelEl) {
      panelEl.style.display = 'block';
      panelEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
    const toggleBtn = document.getElementById('btn-toggle-add-staff');
    if (toggleBtn) {
      toggleBtn.textContent = '收合／取消';
      toggleBtn.classList.remove('btn-primary');
      toggleBtn.classList.add('btn-secondary');
    }
    if (nameEl) nameEl.focus();
  }

  function cancelEditStaff() {
    const editIdEl = document.getElementById('staff-edit-id');
    const nameEl = document.getElementById('staff-name');
    const wageEl = document.getElementById('staff-wage');
    const maxHoursEl = document.getElementById('staff-max-hours');
    const titleEl = document.getElementById('staff-form-title');
    const btnSave = document.getElementById('btn-save-staff');
    const btnCancel = document.getElementById('btn-cancel-edit-staff');
    const panelEl = document.getElementById('staff-form-panel');
    const toggleBtn = document.getElementById('btn-toggle-add-staff');

    if (editIdEl) editIdEl.value = '';
    if (nameEl) nameEl.value = '';
    if (wageEl) wageEl.value = '200';
    if (maxHoursEl) maxHoursEl.value = '40';
    if (titleEl) titleEl.textContent = '👤 新增員工同仁';
    if (btnSave) btnSave.textContent = '＋ 加入同仁';
    if (btnCancel) btnCancel.style.display = 'none';
    if (panelEl) panelEl.style.display = 'none';
    if (toggleBtn) {
      toggleBtn.textContent = '＋ 新增同仁';
      toggleBtn.classList.remove('btn-secondary');
      toggleBtn.classList.add('btn-primary');
    }
  }

  function renderRolesManagementUI() {
    const listEl = document.getElementById('roles-chips-list');
    const selectEl = document.getElementById('staff-role');

    if (selectEl) {
      selectEl.innerHTML = '';
      state.roles.forEach(role => {
        const opt = document.createElement('option');
        opt.value = role;
        opt.textContent = role;
        selectEl.appendChild(opt);
      });
    }

    if (listEl) {
      listEl.innerHTML = '';
      state.roles.forEach(role => {
        const chip = document.createElement('div');
        chip.className = 'role-chip';
        chip.innerHTML = `
          <span>${escapeHtml(role)}</span>
          ${DEFAULT_ROLES.includes(role) ? '' : `<button type="button" class="btn-del-role" data-role="${escapeHtml(role)}">&times;</button>`}
        `;

        const delBtn = chip.querySelector('.btn-del-role');
        if (delBtn) {
          delBtn.addEventListener('click', () => {
            state.roles = state.roles.filter(r => r !== role);
            saveState();
            renderRolesManagementUI();
            showToast(`已刪除職能角色：${role}`, 'info');
          });
        }

        listEl.appendChild(chip);
      });
    }
  }

  function addCustomRole(newRoleName) {
    const trimmed = (newRoleName || '').trim();
    if (!trimmed) return;
    if (state.roles.includes(trimmed)) {
      showToast('此角色名稱已存在！', 'warning');
      return;
    }
    state.roles.push(trimmed);
    saveState();
    renderRolesManagementUI();
    showToast(`已成功新增角色：${trimmed}`, 'success');
  }

  // ==========================================================================
  // Shifts Modal Management (Simplified: Name, Code, EnCode, Color, Leave Flag)
  // ==========================================================================
  function renderShiftsModalList() {
    const listEl = document.getElementById('shifts-entity-list');
    if (!listEl) return;

    listEl.innerHTML = '';
    state.shifts.forEach(shift => {
      const item = document.createElement('div');
      item.className = 'entity-item';
      item.dataset.shiftId = shift.id;

      const leaveTag = shift.isLeave ? '<span style="font-size:0.7rem;background:rgba(245,158,11,0.2);color:#f59e0b;padding:1px 5px;border-radius:4px;margin-left:4px;">假別</span>' : '';
      const bgDisplay = shift.bgTransparent ? '透明' : shift.color;

      item.innerHTML = `
        <div style="display:flex;align-items:center;gap:0.6rem;flex:1;min-width:0;">
          <span class="staff-drag-handle" title="上下拖曳調整班別順序">⋮⋮</span>
          <div style="width:16px;height:16px;border-radius:4px;background:${shift.bgTransparent ? 'transparent' : shift.color};box-shadow:${shift.bgTransparent ? 'none' : '0 0 4px ' + shift.color + '80'};border:1px solid ${shift.color};flex-shrink:0;"></div>
          <div style="min-width:0;flex:1;word-break:break-word;">
            <div style="font-weight:700;font-size:0.88rem;color:var(--text-primary);display:flex;align-items:center;flex-wrap:wrap;gap:4px;">
              <span>${escapeHtml(shift.name)}</span>
              <span style="color:${shift.textColor || '#fff'};background:${shift.bgTransparent ? 'transparent' : shift.color};padding:0 4px;border-radius:3px;">[${shift.code}]</span>
              <span style="font-size:0.75rem;color:var(--text-secondary);">EN:[${shift.enCode || shift.code}]</span>
              ${leaveTag}
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);word-break:break-word;margin-top:2px;">
              ${shift.start} ~ ${shift.end} ・ 計薪 ${shift.hours}h ・ 目標 ${shift.targetStaff} 人 ・ 字體: <span style="color:${shift.textColor || '#fff'};">■</span>
            </div>
          </div>
        </div>
        <div style="display:flex;gap:4px;align-items:center;flex-shrink:0;margin-left:0.35rem;">
          <button class="btn btn-icon-only btn-edit-shift" data-id="${shift.id}" title="編輯班別" style="color:var(--accent-primary);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="btn btn-icon-only btn-delete-shift" data-id="${shift.id}" title="移除班別" style="color:var(--accent-danger);">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="width:16px;height:16px;"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      `;

      // Edit button: load shift into form
      const editBtn = item.querySelector('.btn-edit-shift');
      if (editBtn) {
        editBtn.addEventListener('click', () => {
          const codeEl = document.getElementById('shift-code');
          const enCodeEl = document.getElementById('shift-en-code');
          const textColorEl = document.getElementById('shift-text-color');
          const colorEl = document.getElementById('shift-color');
          const bgTransEl = document.getElementById('shift-bg-transparent');
          const startEl = document.getElementById('shift-start');
          const endEl = document.getElementById('shift-end');
          const hoursEl = document.getElementById('shift-hours');
          const targetEl = document.getElementById('shift-target-staff');
          const isLeaveEl = document.getElementById('shift-is-leave');
          const saveBtn = document.getElementById('btn-save-shift');

          if (codeEl) { codeEl.value = shift.name || shift.code; codeEl.disabled = false; }
          if (enCodeEl) { enCodeEl.value = shift.enCode || shift.code; enCodeEl.disabled = false; }
          if (textColorEl) textColorEl.value = shift.textColor || '#ffffff';
          if (colorEl) colorEl.value = shift.color;
          if (bgTransEl) bgTransEl.checked = !!shift.bgTransparent;
          if (startEl) { startEl.value = shift.start === '-' ? '00:00' : shift.start; startEl.disabled = false; }
          if (endEl) { endEl.value = shift.end === '-' ? '00:00' : shift.end; endEl.disabled = false; }
          if (hoursEl) { hoursEl.value = shift.hours; hoursEl.disabled = false; }
          if (targetEl) { targetEl.value = shift.targetStaff; targetEl.disabled = false; }
          if (isLeaveEl) { isLeaveEl.checked = !!shift.isLeave; isLeaveEl.disabled = false; }

          const breakHoursEl = document.getElementById('shift-break-hours');
          if (breakHoursEl) {
            breakHoursEl.disabled = false;
            if (shift.breakHours !== undefined) {
              breakHoursEl.value = shift.breakHours;
            } else if (shift.start && shift.end && shift.start !== '-' && shift.end !== '-') {
              const [sh, sm] = shift.start.split(':').map(Number);
              const [eh, em] = shift.end.split(':').map(Number);
              if (!isNaN(sh) && !isNaN(eh)) {
                let min = (eh * 60 + em) - (sh * 60 + sm);
                if (min <= 0) min += 24 * 60;
                const calcBreak = Math.max(0, Math.round((min / 60 - shift.hours) * 10) / 10);
                breakHoursEl.value = calcBreak;
              } else {
                breakHoursEl.value = 1;
              }
            } else {
              breakHoursEl.value = 0;
            }
          }

          // Mark form as editing this shift
          const form = document.getElementById('form-add-shift');
          if (form) form.dataset.editId = shift.id;
          if (saveBtn) saveBtn.textContent = '💾 儲存修改';
          const shiftFormTitle = document.getElementById('shift-form-title');
          if (shiftFormTitle) shiftFormTitle.textContent = `✏️ 編輯班別：${shift.name}`;
          const shiftPanel = document.getElementById('shift-form-panel');
          if (shiftPanel) {
            shiftPanel.style.display = 'block';
            shiftPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }
          const toggleShiftBtn = document.getElementById('btn-toggle-add-shift');
          if (toggleShiftBtn) {
            toggleShiftBtn.textContent = '收合／取消';
            toggleShiftBtn.classList.remove('btn-primary');
            toggleShiftBtn.classList.add('btn-secondary');
          }
        });
      }

      // Delete button
      const delBtn = item.querySelector('.btn-delete-shift');
      if (delBtn) {
        delBtn.addEventListener('click', () => {
          if (confirm(`確定要刪除班別「${shift.name}」嗎？`)) {
            state.shifts = state.shifts.filter(s => s.id !== shift.id);
            state.shiftFairness = state.shiftFairness.filter(id => id !== shift.id);
            state.roleRestrictions = state.roleRestrictions.filter(rr => rr.shiftId !== shift.id);
            state.staffRestrictions = (state.staffRestrictions || []).filter(sr => sr.shiftId !== shift.id);
            // Clear schedules using this shift
            Object.keys(state.schedules).forEach(k => {
              if (state.schedules[k] && state.schedules[k].shiftId === shift.id) {
                delete state.schedules[k];
              }
            });
            saveState();
            renderAll();
            renderShiftsModalList();
            showToast(`已刪除班別：${shift.name}`, 'warning');
          }
        });
      }

      listEl.appendChild(item);
    });
    attachShiftDragReorder(listEl);
  }

  function attachShiftDragReorder(container) {
    if (!container || container.dataset.shiftDragBound === '1') return;
    container.dataset.shiftDragBound = '1';

    container.addEventListener('pointerdown', (e) => {
      const handle = e.target.closest('.staff-drag-handle');
      if (!handle || !container.contains(handle)) return;
      const draggedItem = handle.closest('.entity-item[data-shift-id]');
      if (!draggedItem || !container.contains(draggedItem)) return;

      e.preventDefault();
      e.stopPropagation();
      if (navigator.vibrate) navigator.vibrate(10);

      let lastPointerY = e.clientY;
      let offsetY = 0;
      draggedItem.classList.add('is-dragging-staff');
      draggedItem.style.transform = 'translate3d(0, 0, 0) scale(1.02)';
      try { handle.setPointerCapture(e.pointerId); } catch (_) {}

      const moveHandler = (moveEvent) => {
        const clientY = moveEvent.clientY;
        offsetY += clientY - lastPointerY;
        lastPointerY = clientY;
        draggedItem.style.transform = `translate3d(0, ${offsetY}px, 0) scale(1.02)`;

        const siblings = Array.from(container.querySelectorAll('.entity-item[data-shift-id]'));
        for (const sibling of siblings) {
          if (sibling === draggedItem) continue;
          const rect = sibling.getBoundingClientRect();
          const midY = rect.top + rect.height / 2;
          const draggedIdx = siblings.indexOf(draggedItem);
          const siblingIdx = siblings.indexOf(sibling);
          if ((draggedIdx < siblingIdx && clientY > midY) || (draggedIdx > siblingIdx && clientY < midY)) {
            const prevRect = sibling.getBoundingClientRect();
            const prevDraggedRect = draggedItem.getBoundingClientRect();
            if (draggedIdx < siblingIdx) {
              container.insertBefore(draggedItem, sibling.nextSibling);
            } else {
              container.insertBefore(draggedItem, sibling);
            }
            const newDraggedRect = draggedItem.getBoundingClientRect();
            offsetY += prevDraggedRect.top - newDraggedRect.top;
            draggedItem.style.transform = `translate3d(0, ${offsetY}px, 0) scale(1.02)`;

            const newRect = sibling.getBoundingClientRect();
            const dy = prevRect.top - newRect.top;
            if (dy !== 0) {
              sibling.style.transition = 'none';
              sibling.style.transform = `translate3d(0, ${dy}px, 0)`;
              void sibling.offsetWidth;
              sibling.style.transition = 'transform 0.18s cubic-bezier(0.2, 0, 0, 1)';
              sibling.style.transform = 'translate3d(0, 0, 0)';
            }
            if (navigator.vibrate) navigator.vibrate(6);
            break;
          }
        }
      };

      const endHandler = () => {
        draggedItem.classList.remove('is-dragging-staff');
        draggedItem.style.transition = 'transform 0.18s cubic-bezier(0.2, 0, 0, 1)';
        draggedItem.style.transform = 'translate3d(0, 0, 0) scale(1)';
        setTimeout(() => {
          draggedItem.style.transition = '';
          draggedItem.style.transform = '';
          container.querySelectorAll('.entity-item[data-shift-id]').forEach(el => {
            el.style.transition = '';
            el.style.transform = '';
          });
        }, 200);

        document.removeEventListener('pointermove', moveHandler);
        document.removeEventListener('pointerup', endHandler);
        document.removeEventListener('pointercancel', endHandler);

        const newIds = Array.from(container.querySelectorAll('.entity-item[data-shift-id]'))
          .map(el => el.dataset.shiftId)
          .filter(Boolean);
        if (newIds.length === state.shifts.length) {
          const shiftMap = new Map(state.shifts.map(s => [s.id, s]));
          const reordered = newIds.map(id => shiftMap.get(id)).filter(Boolean);
          if (reordered.length === state.shifts.length && reordered.some((s, idx) => s.id !== state.shifts[idx].id)) {
            state.shifts = reordered;
            saveState();
            renderAll();
            renderShiftsModalList();
            showToast('已更新班別排列順序', 'success');
          }
        }
      };

      document.addEventListener('pointermove', moveHandler);
      document.addEventListener('pointerup', endHandler);
      document.addEventListener('pointercancel', endHandler);
    });
  }

// ==========================================================================
// Taiwan National Holidays Lookup (國定假日對照表，用於 Excel 鵝黃色標記)
// ==========================================================================
function getTaiwanHolidayName(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const ymd = `${y}-${m}-${day}`;
  const md = `${m}-${day}`;

  const exactHolidays = {
    // 2025
    '2025-01-25': '春節', '2025-01-26': '春節', '2025-01-27': '小年夜',
    '2025-01-28': '除夕', '2025-01-29': '初一', '2025-01-30': '初二', '2025-01-31': '初三',
    '2025-02-01': '初四', '2025-02-02': '初五',
    '2025-04-03': '補假', '2025-05-30': '補假', '2025-05-31': '端午節',
    '2025-10-06': '中秋節',
    // 2026
    '2026-02-14': '春節', '2026-02-15': '小年夜', '2026-02-16': '除夕',
    '2026-02-17': '初一', '2026-02-18': '初二', '2026-02-19': '初三',
    '2026-02-20': '初四', '2026-02-21': '初五', '2026-02-22': '初六',
    '2026-02-27': '補假', '2026-04-03': '補假', '2026-04-06': '補假',
    '2026-06-19': '端午節', '2026-09-25': '中秋節',
    '2026-10-09': '補假', '2026-10-26': '補假',
    // 2027
    '2027-02-05': '除夕', '2027-02-06': '初一', '2027-02-07': '初二',
    '2027-02-08': '初三', '2027-02-09': '初四', '2027-02-10': '初五',
    '2027-06-09': '端午節', '2027-09-15': '中秋節'
  };
  if (exactHolidays[ymd]) return exactHolidays[ymd];

  const fixedHolidays = {
    '01-01': '元旦',
    '02-28': '228',
    '04-04': '兒童節',
    '04-05': '清明節',
    '05-01': '勞動節',
    '09-28': '教師節',
    '10-10': '國慶日',
    '10-25': '光復節',
    '12-25': '行憲日'
  };
  return fixedHolidays[md] || '';
}

// ==========================================================================
// 24 Solar Terms Lookup (24 節氣計算，適用 1900~2100 年)
// ==========================================================================
function getSolarTermName(d) {
  const y = d.getFullYear();
  const m = d.getMonth(); // 0-11
  const day = d.getDate();
  if (y < 1900 || y > 2100) return '';

  const SOLAR_TERMS = [
    '小寒', '大寒', '立春', '雨水', '驚蟄', '春分',
    '清明', '穀雨', '立夏', '小滿', '芒種', '夏至',
    '小暑', '大暑', '立秋', '處暑', '白露', '秋分',
    '寒露', '霜降', '立冬', '小雪', '大雪', '冬至'
  ];
  const S_TERM_INFO = [
    0, 21208, 42467, 63836, 85337, 107014,
    128867, 150921, 173149, 195551, 218072, 240693,
    263343, 285989, 308563, 331033, 353350, 375494,
    397447, 419210, 440795, 462224, 483532, 504758
  ];

  const baseUtc = Date.UTC(1900, 0, 6, 2, 5);
  const getTermDay = (idx) => {
    const ms = 31556925974.7 * (y - 1900) + S_TERM_INFO[idx] * 60000 + baseUtc;
    const dt = new Date(ms);
    return { month: dt.getUTCMonth(), date: dt.getUTCDate() };
  };

  for (let offset = 0; offset < 2; offset++) {
    const idx = m * 2 + offset;
    const term = getTermDay(idx);
    if (term.month === m && term.date === day) {
      return SOLAR_TERMS[idx];
    }
  }
  return '';
}

function getLunarAnnotation(d) {
  try {
    const fmt = new Intl.DateTimeFormat('en-u-ca-chinese', { month: 'numeric', day: 'numeric' });
    const parts = fmt.formatToParts(d);
    const mPart = parts.find(p => p.type === 'month');
    const dPart = parts.find(p => p.type === 'day');
    if (!mPart || !dPart) return '';
    const lm = parseInt(mPart.value, 10);
    const ld = parseInt(dPart.value, 10);
    if (lm === 12) {
      if (ld === 1) return '臘月';
      if (ld === 2) return '初二';
      if (ld === 8) return '臘八';
      if (ld === 16) return '尾牙';
      if (ld === 24) return '送神';
    }
    if (lm === 1 && ld === 15) return '元宵';
    if (lm === 7 && ld === 7) return '七夕';
    if (lm === 7 && ld === 15) return '中元';
    if (lm === 9 && ld === 9) return '重陽';
    return '';
  } catch (_) {
    return '';
  }
}

function getDateTopAnnotation(d) {
  const holiday = getTaiwanHolidayName(d);
  const solarTerm = getSolarTermName(d);
  const lunar = getLunarAnnotation(d);
  const items = [holiday, solarTerm, lunar].filter(Boolean);
  const unique = [];
  items.forEach(item => {
    if (!unique.some(u => u.includes(item) || item.includes(u))) {
      unique.push(item);
    }
  });
  return unique.join('/');
}

// ==========================================================================
// Native .xlsx (ZIP + OpenXML) Builder (支援手機與電腦一致欄寬列高與樣式)
// ==========================================================================
function buildZipBlobFromTextFiles(fileMap) {
  const encoder = new TextEncoder();
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }
  const crc32 = (bytes) => {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = crcTable[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };

  const localParts = [];
  const centralParts = [];
  let offset = 0;

  Object.entries(fileMap).forEach(([name, content]) => {
    const nameBytes = encoder.encode(name);
    const dataBytes = encoder.encode(content);
    const crc = crc32(dataBytes);
    const size = dataBytes.length;

    const lh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lh.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true);      // STORE (no compression)
    lv.setUint32(14, crc, true);
    lv.setUint32(18, size, true);
    lv.setUint32(22, size, true);
    lv.setUint16(26, nameBytes.length, true);
    lh.set(nameBytes, 30);

    localParts.push(lh, dataBytes);

    const ch = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(ch.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, size, true);
    cv.setUint32(24, size, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    ch.set(nameBytes, 46);

    centralParts.push(ch);
    offset += lh.length + size;
  });

  const cdStart = offset;
  let cdSize = 0;
  centralParts.forEach(p => { cdSize += p.length; });

  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, centralParts.length, true);
  ev.setUint16(10, centralParts.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, cdStart, true);

  return new Blob([...localParts, ...centralParts, eocd], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

function doExportCustomExcel() {
  const year = state.periodStart.getFullYear();
  const month = state.periodStart.getMonth();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  if (state.staff.length === 0) {
    showToast('名冊內無員工資料，無法匯出排班表！', 'warning');
    return;
  }

  const xmlEsc = (str) => String(str == null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  const toArgb = (hex) => {
    const clean = (hex || '#000000').replace('#', '').trim();
    const full = clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean.padEnd(6, '0').slice(0, 6);
    return 'FF' + full.toUpperCase();
  };

  const colToLetter = (colIdx1) => {
    let n = colIdx1;
    let s = '';
    while (n > 0) {
      const r = (n - 1) % 26;
      s = String.fromCharCode(65 + r) + s;
      n = Math.floor((n - 1) / 26);
    }
    return s;
  };

  // Style registry for xl/styles.xml
  const fonts = [];
  const fontIndexMap = {};
  const getFontId = (bold, colorHex) => {
    const argb = toArgb(colorHex || '#000000');
    const key = `${bold ? 1 : 0}_${argb}`;
    if (fontIndexMap[key] !== undefined) return fontIndexMap[key];
    const id = fonts.length;
    fonts.push({ bold, argb });
    fontIndexMap[key] = id;
    return id;
  };

  const fills = [
    { type: 'none' },    // 0: required by OpenXML
    { type: 'gray125' }  // 1: required by OpenXML
  ];
  const fillIndexMap = {};
  const getFillId = (bgHex) => {
    if (!bgHex || bgHex.toLowerCase() === '#ffffff') return 0;
    const argb = toArgb(bgHex);
    if (fillIndexMap[argb] !== undefined) return fillIndexMap[argb];
    const id = fills.length;
    fills.push({ type: 'solid', argb });
    fillIndexMap[argb] = id;
    return id;
  };

  // Borders: 0 = none, 1 = thin black all sides
  const cellXfs = [];
  const xfIndexMap = {};
  const getStyleId = ({ bold = false, fg = '#000000', bg = '#ffffff', border = true, wrap = false, numFmtId = 0 }) => {
    const fId = getFontId(bold, fg);
    const flId = getFillId(bg);
    const bId = border ? 1 : 0;
    const key = `${fId}_${flId}_${bId}_${wrap ? 1 : 0}_${numFmtId}`;
    if (xfIndexMap[key] !== undefined) return xfIndexMap[key];
    const id = cellXfs.length;
    cellXfs.push({ fId, flId, bId, wrap, numFmtId });
    xfIndexMap[key] = id;
    return id;
  };

  // Pre-register default style 0
  getStyleId({ bold: false, fg: '#000000', bg: '#ffffff', border: false });

  const GOOSE_YELLOW = '#FFFFCC';
  const isHolidayOrWeekend = (d) => {
    const dow = d.getDay();
    return dow === 0 || dow === 6 || !!getTaiwanHolidayName(d);
  };

  const sheetRows = [];
  const merges = [];
  let rowNum = 1;

  const pushRow = (cells, heightPt = 19) => {
    sheetRows.push({ r: rowNum, ht: heightPt, cells });
    rowNum++;
  };

  const buildHalfMonth = (startDay, endDay) => {
    const padCount = Math.max(0, 16 - (endDay - startDay + 1));

    // 1. 國定假日 / 24 節氣 / 農曆列 (無框線、不粗體)
    const topCells = [{ c: 1, val: '', s: getStyleId({ bold: false, border: false }) }];
    for (let day = startDay; day <= endDay; day++) {
      const d = new Date(year, month, day);
      topCells.push({
        c: (day - startDay) + 2,
        val: getDateTopAnnotation(d),
        s: getStyleId({ bold: false, border: false })
      });
    }
    for (let p = 0; p < padCount; p++) {
      topCells.push({ c: (endDay - startDay + 1) + 2 + p, val: '', s: getStyleId({ bold: false, border: false }) });
    }
    pushRow(topCells, 19);

    // 2. 日期列 (1/1, 1/2... 粗體文字格式 @)
    const dateCells = [{ c: 1, val: '', s: getStyleId({ bold: true, border: true, numFmtId: 49 }) }];
    for (let day = startDay; day <= endDay; day++) {
      const d = new Date(year, month, day);
      dateCells.push({
        c: (day - startDay) + 2,
        val: `${d.getMonth() + 1}/${d.getDate()}`,
        s: getStyleId({ bold: true, border: true, numFmtId: 49 })
      });
    }
    for (let p = 0; p < padCount; p++) {
      dateCells.push({ c: (endDay - startDay + 1) + 2 + p, val: '', s: getStyleId({ bold: true, border: true, numFmtId: 49 }) });
    }
    pushRow(dateCells, 19);

    // 3. 星期列 (不粗體、假日/六日鵝黃色)
    const weekCells = [{ c: 1, val: '', s: getStyleId({ bold: false, border: true }) }];
    for (let day = startDay; day <= endDay; day++) {
      const d = new Date(year, month, day);
      const bg = isHolidayOrWeekend(d) ? GOOSE_YELLOW : '#ffffff';
      weekCells.push({
        c: (day - startDay) + 2,
        val: DAY_NAMES_SHORT_ZH[d.getDay()],
        s: getStyleId({ bold: false, bg, border: true })
      });
    }
    for (let p = 0; p < padCount; p++) {
      weekCells.push({ c: (endDay - startDay + 1) + 2 + p, val: '', s: getStyleId({ bold: false, border: true }) });
    }
    pushRow(weekCells, 19);

    // 4. 員工排班列 (人名不粗體、班別粗體)
    state.staff.forEach(staff => {
      const rowCells = [{ c: 1, val: staff.name, s: getStyleId({ bold: false, border: true }) }];
      for (let day = startDay; day <= endDay; day++) {
        const d = new Date(year, month, day);
        const dateIso = formatDateIso(d);
        const entry = getScheduleEntry(staff.id, dateIso);
        const shift = entry && entry.shiftId ? state.shifts.find(s => s.id === entry.shiftId) : null;
        const bg = isHolidayOrWeekend(d) ? GOOSE_YELLOW : '#ffffff';

        if (shift) {
          const shiftText = shift.enCode || shift.code || shift.name;
          const otText = entry.otHours > 0 ? ` (+${entry.otHours}h)` : '';
          const fg = shift.textColor || '#000000';
          rowCells.push({
            c: (day - startDay) + 2,
            val: shiftText + otText,
            s: getStyleId({ bold: true, fg, bg, border: true })
          });
        } else {
          rowCells.push({
            c: (day - startDay) + 2,
            val: '',
            s: getStyleId({ bold: true, bg, border: true })
          });
        }
      }
      for (let p = 0; p < padCount; p++) {
        rowCells.push({ c: (endDay - startDay + 1) + 2 + p, val: '', s: getStyleId({ bold: true, border: true }) });
      }
      pushRow(rowCells, 19);
    });
  };

  // 上半月 (1 ~ 15 號) 與 下半月 (16 ~ 月底)
  buildHalfMonth(1, 15);
  buildHalfMonth(16, daysInMonth);

  // 下方班別對照表 (2 列對照，跨 2 欄自動換行)
  const workShifts = state.shifts.filter(s => !s.isLeave && s.hours > 0);
  const leaveShifts = state.shifts.filter(s => s.isLeave || s.hours === 0);
  const pairCols = Math.ceil(workShifts.length / 2);
  const fmtTime = (t) => (t || '').replace(/^0(\d):/, '$1:');

  if (workShifts.length > 0 || leaveShifts.length > 0) {
    const legendRowsCount = Math.max(2, leaveShifts.length);
    for (let rowIdx = 0; rowIdx < legendRowsCount; rowIdx++) {
      const rIdx = rowNum;
      const lCells = [];
      let colPtr = 1;
      if (rowIdx < 2) {
        for (let colIdx = 0; colIdx < pairCols; colIdx++) {
          const sh = workShifts[colIdx * 2 + rowIdx];
          const codeText = sh ? (sh.enCode || sh.code || sh.name) : '';
          const fg = sh ? (sh.textColor || '#000000') : '#000000';
          const timeText = (sh && sh.start && sh.end && sh.start !== '-') ? `${fmtTime(sh.start)}~${fmtTime(sh.end)}` : '';

          lCells.push({ c: colPtr, val: codeText, s: getStyleId({ bold: true, fg, border: true }) });
          lCells.push({ c: colPtr + 1, val: timeText, s: getStyleId({ bold: true, border: true, wrap: true }) });
          lCells.push({ c: colPtr + 2, val: '', s: getStyleId({ bold: true, border: true, wrap: true }) });
          merges.push(`${colToLetter(colPtr + 1)}${rIdx}:${colToLetter(colPtr + 2)}${rIdx}`);
          colPtr += 3;
        }
      } else {
        colPtr += pairCols * 3;
      }
      if (rowIdx < leaveShifts.length) {
        const ls = leaveShifts[rowIdx];
        const leaveFg = ls.textColor || '#ef4444';
        lCells.push({ c: colPtr, val: ls.name, s: getStyleId({ bold: true, fg: leaveFg, border: true }) });
        lCells.push({ c: colPtr + 1, val: '', s: getStyleId({ bold: true, fg: leaveFg, border: true }) });
        merges.push(`${colToLetter(colPtr)}${rIdx}:${colToLetter(colPtr + 1)}${rIdx}`);
      }
      pushRow(lCells, 30);
    }
  }

  // Build XML files
  const fontsXml = fonts.map(f =>
    `<font>${f.bold ? '<b/>' : ''}<sz val="12"/><color rgb="${f.argb}"/><name val="PMingLiu"/></font>`
  ).join('');

  const fillsXml = fills.map(fl => {
    if (fl.type === 'none') return '<fill><patternFill patternType="none"/></fill>';
    if (fl.type === 'gray125') return '<fill><patternFill patternType="gray125"/></fill>';
    return `<fill><patternFill patternType="solid"><fgColor rgb="${fl.argb}"/><bgColor indexed="64"/></patternFill></fill>`;
  }).join('');

  const xfsXml = cellXfs.map(xf =>
    `<xf numFmtId="${xf.numFmtId}" fontId="${xf.fId}" fillId="${xf.flId}" borderId="${xf.bId}" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"${xf.numFmtId ? ' applyNumberFormat="1"' : ''}><alignment horizontal="center" vertical="center"${xf.wrap ? ' wrapText="1"' : ''}/></xf>`
  ).join('');

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="${fonts.length}">${fontsXml}</fonts>
  <fills count="${fills.length}">${fillsXml}</fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border><left style="thin"><color rgb="FF000000"/></left><right style="thin"><color rgb="FF000000"/></right><top style="thin"><color rgb="FF000000"/></top><bottom style="thin"><color rgb="FF000000"/></bottom><diagonal/></border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="${cellXfs.length}">${xfsXml}</cellXfs>
</styleSheet>`;

  const colsXml = `<cols><col min="1" max="1" width="7.8" customWidth="1"/><col min="2" max="17" width="6.5" customWidth="1"/></cols>`;

  const rowsXml = sheetRows.map(row => {
    const cellsXml = row.cells.map(cell => {
      const ref = `${colToLetter(cell.c)}${row.r}`;
      if (cell.richRuns && cell.richRuns.length > 0) {
        const runsXml = cell.richRuns.map(run =>
          `<r><rPr><b/><sz val="12"/><color rgb="${toArgb(run.fg)}"/><rFont val="PMingLiu"/></rPr><t xml:space="preserve">${xmlEsc(run.text)}</t></r>`
        ).join('');
        return `<c r="${ref}" s="${cell.s}" t="inlineStr"><is>${runsXml}</is></c>`;
      }
      if (cell.val === '') return `<c r="${ref}" s="${cell.s}"/>`;
      return `<c r="${ref}" s="${cell.s}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(cell.val)}</t></is></c>`;
    }).join('');
    return `<row r="${row.r}" ht="${row.ht}" customHeight="1">${cellsXml}</row>`;
  }).join('');

  const mergesXml = merges.length > 0
    ? `<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join('')}</mergeCells>`
    : '';

  const sheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  ${colsXml}
  <sheetData>${rowsXml}</sheetData>
  ${mergesXml}
</worksheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets><sheet name="${xmlEsc(`${year}年${month + 1}月班表`)}" sheetId="1" r:id="rId1"/></sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const blob = buildZipBlobFromTextFiles({
    '[Content_Types].xml': contentTypesXml,
    '_rels/.rels': rootRelsXml,
    'xl/workbook.xml': workbookXml,
    'xl/_rels/workbook.xml.rels': workbookRelsXml,
    'xl/styles.xml': stylesXml,
    'xl/worksheets/sheet1.xml': sheetXml
  });

  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${year}年${month + 1}月班表.xlsx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (elExcelModal) elExcelModal.classList.remove('open');
  showToast(`📊 已匯出「${year}年${month + 1}月班表.xlsx」！`, 'success');
}

// ==========================================================================
// Native .xlsx (ZIP + XML) Parser (無需外部套件即可解析 .xlsx)
// ==========================================================================
async function parseXlsxFileToRows(file) {
  const buffer = await file.arrayBuffer();
  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);

  // Locate End of Central Directory (EOCD: 0x06054b50)
  let eocdOffset = -1;
  const minOffset = Math.max(0, bytes.length - 65557);
  for (let i = bytes.length - 22; i >= minOffset; i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) throw new Error('無效的 XLSX 壓縮格式');

  const cdCount = view.getUint16(eocdOffset + 10, true);
  const cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');

  const entries = {};
  let ptr = cdOffset;
  for (let i = 0; i < cdCount; i++) {
    if (view.getUint32(ptr, true) !== 0x02014b50) break;
    const method = view.getUint16(ptr + 10, true);
    const compSize = view.getUint32(ptr + 20, true);
    const nameLen = view.getUint16(ptr + 28, true);
    const extraLen = view.getUint16(ptr + 30, true);
    const commentLen = view.getUint16(ptr + 32, true);
    const localHeaderOffset = view.getUint32(ptr + 42, true);
    const name = decoder.decode(bytes.subarray(ptr + 46, ptr + 46 + nameLen));
    entries[name] = { method, compSize, localHeaderOffset };
    ptr += 46 + nameLen + extraLen + commentLen;
  }

  const readEntryText = async (entryName) => {
    const entry = entries[entryName];
    if (!entry) return null;
    const lh = entry.localHeaderOffset;
    const lhNameLen = view.getUint16(lh + 26, true);
    const lhExtraLen = view.getUint16(lh + 28, true);
    const dataStart = lh + 30 + lhNameLen + lhExtraLen;
    const compBytes = bytes.subarray(dataStart, dataStart + entry.compSize);

    if (entry.method === 0) {
      return decoder.decode(compBytes);
    } else if (entry.method === 8) {
      if (typeof DecompressionStream === 'undefined') {
        throw new Error('目前瀏覽器不支援原生 XLSX 解壓縮');
      }
      const stream = new Blob([compBytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      const decompressedBuf = await new Response(stream).arrayBuffer();
      return decoder.decode(decompressedBuf);
    }
    throw new Error(`不支援的壓縮方式 (${entry.method})`);
  };

  // Parse styles.xml to extract cellXfs font colors
  const xfFontColors = [];
  const stylesXml = await readEntryText('xl/styles.xml');
  if (stylesXml) {
    const stDoc = new DOMParser().parseFromString(stylesXml, 'application/xml');
    const fontColors = [];
    const fontNodes = stDoc.querySelectorAll('fonts > font');
    fontNodes.forEach(fn => {
      const colEl = fn.querySelector('color');
      let hex = '';
      if (colEl) {
        const rgb = colEl.getAttribute('rgb');
        if (rgb && rgb.length === 8) hex = `#${rgb.slice(2).toLowerCase()}`;
        else if (rgb && rgb.length === 6) hex = `#${rgb.toLowerCase()}`;
        else if (colEl.getAttribute('theme') === '1') hex = '#000000';
      }
      fontColors.push(hex);
    });
    const xfNodes = stDoc.querySelectorAll('cellXfs > xf');
    xfNodes.forEach(xf => {
      const fId = parseInt(xf.getAttribute('fontId') || '0', 10);
      xfFontColors.push(fontColors[fId] || '');
    });
  }

  // Parse sharedStrings.xml
  const sharedStrings = [];
  const ssXml = await readEntryText('xl/sharedStrings.xml');
  if (ssXml) {
    const ssDoc = new DOMParser().parseFromString(ssXml, 'application/xml');
    const siList = ssDoc.getElementsByTagName('si');
    for (let i = 0; i < siList.length; i++) {
      const tNodes = siList[i].getElementsByTagName('t');
      let text = '';
      for (let j = 0; j < tNodes.length; j++) {
        text += tNodes[j].textContent || '';
      }
      sharedStrings.push(text);
    }
  }

  // Find first worksheet
  const sheetName = Object.keys(entries)
    .filter(n => /^xl\/worksheets\/sheet\d+\.xml$/i.test(n))
    .sort()[0];
  if (!sheetName) throw new Error('找不到工作表資料');

  const sheetXml = await readEntryText(sheetName);
  const sheetDoc = new DOMParser().parseFromString(sheetXml, 'application/xml');

  const colRefToIndex = (ref) => {
    const letters = (ref || '').replace(/\d+/g, '').toUpperCase();
    let idx = 0;
    for (let i = 0; i < letters.length; i++) {
      idx = idx * 26 + (letters.charCodeAt(i) - 64);
    }
    return Math.max(0, idx - 1);
  };

  const rows = [];
  const rowNodes = sheetDoc.getElementsByTagName('row');
  for (let r = 0; r < rowNodes.length; r++) {
    const rowCells = [];
    const cNodes = rowNodes[r].getElementsByTagName('c');
    for (let c = 0; c < cNodes.length; c++) {
      const cellEl = cNodes[c];
      const ref = cellEl.getAttribute('r') || '';
      const colIdx = ref ? colRefToIndex(ref) : c;
      const type = cellEl.getAttribute('t') || '';
      const styleIdx = parseInt(cellEl.getAttribute('s') || '-1', 10);
      const cellColor = styleIdx >= 0 && xfFontColors[styleIdx] ? xfFontColors[styleIdx] : '';

      let val = '';
      if (type === 's') {
        const vNode = cellEl.getElementsByTagName('v')[0];
        const ssIdx = vNode ? parseInt(vNode.textContent, 10) : -1;
        val = ssIdx >= 0 && sharedStrings[ssIdx] !== undefined ? sharedStrings[ssIdx] : '';
      } else if (type === 'inlineStr') {
        const isNode = cellEl.getElementsByTagName('is')[0];
        val = isNode ? isNode.textContent : '';
      } else {
        const vNode = cellEl.getElementsByTagName('v')[0];
        val = vNode ? vNode.textContent : '';
      }

      while (rowCells.length <= colIdx) rowCells.push({ text: '', color: '' });
      rowCells[colIdx] = { text: (val || '').trim(), color: cellColor };
    }
    if (rowCells.some(v => v.text !== '')) rows.push(rowCells);
  }
  return rows;
}

function normalizeCssColorToHex(colorStr) {
  if (!colorStr) return '';
  const s = colorStr.trim().toLowerCase();
  if (s.startsWith('#')) {
    if (s.length === 4) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`;
    return s.slice(0, 7);
  }
  const rgbMatch = s.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (rgbMatch) {
    const toHex = (n) => Math.max(0, Math.min(255, parseInt(n, 10))).toString(16).padStart(2, '0');
    return `#${toHex(rgbMatch[1])}${toHex(rgbMatch[2])}${toHex(rgbMatch[3])}`;
  }
  return '';
}

function hexColorDistance(hexA, hexB) {
  const parse = (h) => {
    const clean = (h || '#000000').replace('#', '');
    return [
      parseInt(clean.slice(0, 2), 16) || 0,
      parseInt(clean.slice(2, 4), 16) || 0,
      parseInt(clean.slice(4, 6), 16) || 0
    ];
  };
  const [r1, g1, b1] = parse(hexA);
  const [r2, g2, b2] = parse(hexB);
  return (r1 - r2) ** 2 + (g1 - g2) ** 2 + (b1 - b2) ** 2;
}

// ==========================================================================
// EXCEL Importer (支援 .xlsx / .xls / .csv，自動建立未存在員工並匯入顏色)
// ==========================================================================
async function importExcelSchedule(file) {
  try {
    const isXlsx = file.name.toLowerCase().endsWith('.xlsx');
    let rows = [];
    let rawTextForMonth = '';

    if (isXlsx) {
      rows = await parseXlsxFileToRows(file);
    } else {
      const content = await file.text();
      rawTextForMonth = content;
      if (content.includes('<table') || content.includes('<tr')) {
        const doc = new DOMParser().parseFromString(content, 'text/html');
        rows = Array.from(doc.querySelectorAll('tr')).map(tr =>
          Array.from(tr.querySelectorAll('th, td')).map(cell => ({
            text: cell.textContent.trim(),
            color: normalizeCssColorToHex(cell.style ? cell.style.color : '')
          }))
        );
      } else {
        rows = content.split(/\r?\n/).filter(l => l.trim()).map(line =>
          line.split(',').map(c => ({ text: c.replace(/^"|"$/g, '').trim(), color: '' }))
        );
      }
    }

    if (rows.length === 0) {
      showToast('EXCEL 檔案內容為空，無法匯入！', 'warning');
      return;
    }

    // 偵測年/月 (從檔名或內容)
    let targetYear = state.periodStart.getFullYear();
    let targetMonth = state.periodStart.getMonth();
    const ymMatch = (file.name + ' ' + rawTextForMonth).match(/(\d{4})\s*年\s*(\d{1,2})\s*月/);
    if (ymMatch) {
      targetYear = parseInt(ymMatch[1], 10);
      targetMonth = parseInt(ymMatch[2], 10) - 1;
    }

    const findShiftByCellText = (rawText, cellColor = '') => {
      if (!rawText || rawText === '-') return null;
      const cleaned = rawText.replace(/\s*\(\+[\d.]+h\)\s*$/i, '').trim();
      const bracketMatch = cleaned.match(/^(.+?)\s*\[(.+?)\]$/);
      const codeCandidate = bracketMatch ? bracketMatch[2].trim() : cleaned;
      const nameCandidate = bracketMatch ? bracketMatch[1].trim() : cleaned;

      const matches = state.shifts.filter(s =>
        (s.enCode && s.enCode.toUpperCase() === codeCandidate.toUpperCase()) ||
        (s.code && s.code.toUpperCase() === codeCandidate.toUpperCase()) ||
        s.name === nameCandidate ||
        s.name === cleaned
      );
      if (matches.length === 0) return null;
      if (matches.length === 1) return matches[0];

      // 多個班別同代碼 (例如 H：紅色休假 vs 藍色排休) -> 依文字顏色最接近者配對
      if (cellColor) {
        let best = matches[0];
        let bestDist = hexColorDistance(cellColor, best.textColor || '#000000');
        for (let i = 1; i < matches.length; i++) {
          const dist = hexColorDistance(cellColor, matches[i].textColor || '#000000');
          if (dist < bestDist) {
            bestDist = dist;
            best = matches[i];
          }
        }
        return best;
      }
      return matches[0];
    };

    const AUTO_STAFF_COLORS = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#06b6d4', '#8b5cf6', '#f43f5e', '#14b8a6'];
    let currentColDateMap = {};
    let updatedCount = 0;
    let createdStaffCount = 0;

    rows.forEach(cells => {
      if (cells.length < 2) return;

      // 若遇到班別說明列 (如 A | 9:30~18:30)，代表排班表格結束，清除日期欄位對應
      if (cells.some(c => /\d{1,2}:\d{2}\s*[~～-]/.test(c.text))) {
        currentColDateMap = {};
        return;
      }

      // 檢查是否為日期列 (如 1/1, 1/2, ..., 1/16...)
      const dateMap = {};
      let dateHits = 0;
      for (let c = 1; c < cells.length; c++) {
        const val = cells[c].text;
        const slashMatch = val.match(/^(\d{1,2})\/(\d{1,2})$/);
        const numMatch = val.match(/^(\d{1,2})號?$/);
        const mmddMatch = val.match(/^(\d{2})(\d{2})$/);
        let m = targetMonth;
        let d = null;
        if (slashMatch) {
          m = parseInt(slashMatch[1], 10) - 1;
          d = parseInt(slashMatch[2], 10);
        } else if (mmddMatch) {
          m = parseInt(mmddMatch[1], 10) - 1;
          d = parseInt(mmddMatch[2], 10);
        } else if (numMatch) {
          d = parseInt(numMatch[1], 10);
        }
        if (d !== null && d >= 1 && d <= 31) {
          const iso = `${targetYear}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          dateMap[c] = iso;
          dateHits++;
        }
      }

      if (dateHits >= 5) {
        currentColDateMap = dateMap;
        return;
      }

      // 檢查是否為員工列
      const staffRaw = (cells[0] ? cells[0].text : '').replace(/\s*\([^)]*\)\s*$/, '').trim();
      if (!staffRaw || Object.keys(currentColDateMap).length === 0) return;

      let staff = state.staff.find(s => s.name === staffRaw);
      if (!staff) {
        // 避免將班別代碼列或統計列誤判為員工：必須非班別代碼，且至少有一格對應到有效班別
        const isShiftLabel = state.shifts.some(s =>
          s.name === staffRaw || s.code === staffRaw || s.enCode === staffRaw
        );
        const hasValidShiftCell = Object.keys(currentColDateMap).some(colIdxStr => {
          const cellObj = cells[parseInt(colIdxStr, 10)];
          return !!(cellObj && findShiftByCellText(cellObj.text, cellObj.color));
        });
        if (isShiftLabel || !hasValidShiftCell) return;

        if (!state.roles.includes('未設定')) {
          state.roles.push('未設定');
        }
        staff = {
          id: `staff_${Date.now()}_${Math.floor(Math.random() * 10000)}`,
          name: staffRaw,
          role: '未設定',
          wage: 200,
          maxHours: 40,
          periodMaxHours: 160,
          color: AUTO_STAFF_COLORS[state.staff.length % AUTO_STAFF_COLORS.length],
          offPref: 'none',
          leaveQuota: null
        };
        state.staff.push(staff);
        createdStaffCount++;
      }

      Object.entries(currentColDateMap).forEach(([colIdxStr, dateIso]) => {
        const colIdx = parseInt(colIdxStr, 10);
        const cellObj = cells[colIdx] || { text: '', color: '' };
        const cellVal = cellObj.text;
        const cellColor = cellObj.color;
        const key = `${staff.id}_${dateIso}`;
        const otMatch = cellVal.match(/\(\+([\d.]+)h\)/i);
        const otHours = otMatch ? (parseFloat(otMatch[1]) || 0) : 0;

        if (!cellVal || cellVal === '-') {
          delete state.schedules[key];
        } else {
          const matchedShift = findShiftByCellText(cellVal, cellColor);
          if (matchedShift) {
            if (cellColor) {
              matchedShift.textColor = cellColor;
            }
            state.schedules[key] = {
              shiftId: matchedShift.id,
              otHours,
              earlyLeaveHours: 0
            };
            updatedCount++;
          }
        }
      });
    });

    if (updatedCount === 0) {
      showToast('未在 EXCEL 中偵測到符合班別的排班資料', 'warning');
      return;
    }

    if (state.periodMode === 'month') {
      state.periodStart = new Date(targetYear, targetMonth, 1);
      state.periodEnd = new Date(targetYear, targetMonth + 1, 0);
    }

    renderAll();
    renderRolesManagementUI();
    const cloudRes = await saveState();
    const createdMsg = createdStaffCount > 0 ? `，並自動建立 ${createdStaffCount} 位員工` : '';
    if (cloudRes && cloudRes.ok) {
      showToast(`📥 已成功匯入 EXCEL 並覆蓋雲端試算表（更新 ${updatedCount} 筆班別${createdMsg}）！`, 'success');
    } else {
      const reason = cloudRes && cloudRes.error ? `（${cloudRes.error}）` : '';
      showToast(`⚠️ 已匯入本地班表（更新 ${updatedCount} 筆${createdMsg}），但雲端存檔失敗${reason}`, 'warning');
    }
  } catch (err) {
    showToast(`EXCEL 匯入失敗：${err.message}`, 'warning');
  }
}
  // ==========================================================================
  // Toast & Notifications
  // ==========================================================================
  function showToast(message, type = 'success') {
    if (!elToastContainer) return;
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    const icon = type === 'success' ? '✅' : type === 'warning' ? '⚠️' : 'ℹ️';
    toast.innerHTML = `<span>${icon}</span> <span>${escapeHtml(message)}</span>`;

    elToastContainer.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 2800);
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  // ==========================================================================
  // Event Listeners & Binding (Safe null-checked)
  // ==========================================================================
  function setupEventListeners() {
    // 1. Table View Language Display Toggle
    if (elBtnToggleShiftLangTable) {
      elBtnToggleShiftLangTable.addEventListener('click', toggleShiftDisplayLang);
    }

    // 2. Period Mode Change
    if (elPeriodModeSelect) {
      elPeriodModeSelect.addEventListener('change', (e) => {
        state.periodMode = e.target.value;
        saveState();

        if (state.periodMode === 'custom') {
          if (elCustomDateContainer) elCustomDateContainer.style.display = 'flex';
        } else {
          if (elCustomDateContainer) elCustomDateContainer.style.display = 'none';
          const range = calculatePeriodRange(state.periodMode, new Date());
          state.periodStart = range.start;
          state.periodEnd = range.end;
          if (elInputPeriodStart) elInputPeriodStart.value = formatDateIso(state.periodStart);
          if (elInputPeriodEnd) elInputPeriodEnd.value = formatDateIso(state.periodEnd);
          findAndSelectToday();
          renderAll();
        }
      });
    }

    // Custom Date Apply
    if (elBtnApplyCustomDates) {
      elBtnApplyCustomDates.addEventListener('click', () => {
        const sVal = elInputPeriodStart ? elInputPeriodStart.value : '';
        const eVal = elInputPeriodEnd ? elInputPeriodEnd.value : '';
        if (!sVal || !eVal) {
          showToast('請選擇開始與結束日期', 'warning');
          return;
        }
        const sDate = new Date(sVal);
        const eDate = new Date(eVal);
        if (sDate > eDate) {
          showToast('開始日期不得晚於結束日期', 'warning');
          return;
        }
        state.periodStart = sDate;
        state.periodEnd = eDate;
        findAndSelectToday();
        renderAll();
        showToast('已套用自訂排班週期！', 'success');
      });
    }

    // Prev / Next / Current Period
    const btnPrev = document.getElementById('btn-prev-period');
    const btnNext = document.getElementById('btn-next-period');
    const btnCurrent = document.getElementById('btn-current-period');

    if (btnPrev) btnPrev.addEventListener('click', () => shiftPeriod(-1));
    if (btnNext) btnNext.addEventListener('click', () => shiftPeriod(1));
    if (btnCurrent) {
      btnCurrent.addEventListener('click', () => {
        const range = calculatePeriodRange(state.periodMode, new Date());
        state.periodStart = range.start;
        state.periodEnd = range.end;
        if (elInputPeriodStart) elInputPeriodStart.value = formatDateIso(state.periodStart);
        if (elInputPeriodEnd) elInputPeriodEnd.value = formatDateIso(state.periodEnd);
        findAndSelectToday();
        renderAll();
      });
    }

    // View toggling
    const btnViewDay = document.getElementById('view-toggle-day');
    const btnViewStaff = document.getElementById('view-toggle-staff');
    const btnOpenShiftStats = document.getElementById('btn-open-shift-stats');
    const btnViewWeek = document.getElementById('view-toggle-week');

    if (btnViewDay) {
      btnViewDay.addEventListener('click', () => {
        state.currentView = 'day';
        renderActiveView();
        showToast('📅 已切換為月曆排班檢視', 'info');
      });
    }
    if (btnViewStaff) {
      btnViewStaff.addEventListener('click', () => {
        state.currentView = 'staff';
        renderActiveView();
        showToast('👤 已切換為當期人員檢視模式', 'info');
      });
    }
    if (btnOpenShiftStats) {
      btnOpenShiftStats.addEventListener('click', () => {
        state.currentView = 'stats';
        renderActiveView();
        showToast('📊 已切換為班數出勤統計總表', 'info');
      });
    }
    if (btnViewWeek) {
      btnViewWeek.addEventListener('click', () => {
        state.currentView = 'week';
        renderActiveView();
        showToast('🖥️ 已切換為總表（微縮緊湊排版）', 'info');
      });
    }

    // Clear Period
    const btnClearWeek = document.getElementById('btn-clear-week');
    if (btnClearWeek) {
      btnClearWeek.addEventListener('click', () => {
        if (confirm('確定要清空當前週期內的所有排班嗎？（人員與班別設定將會保留）')) {
          const periodDays = getPeriodDays();
          state.staff.forEach(s => {
            periodDays.forEach(d => {
              const dateIso = formatDateIso(d);
              delete state.schedules[`${s.id}_${dateIso}`];
            });
          });
          saveState();
          renderAll();
          showToast('已清空當前週期所有排班紀錄', 'warning');
        }
      });
    }

    // Reset / Apply Template Data (人員與班別復原，當前週期班別隨機，其他週期清空)
    const btnResetDemo = document.getElementById('btn-reset-demo');
    if (btnResetDemo) {
      btnResetDemo.addEventListener('click', () => {
        if (confirm('確定要載入範本嗎？\n（將復原人員與班別設定，當前週期班別隨機排定，其他週期班別清空）')) {
          initDefaultDemoData();
          renderAll();
          showToast('✅ 人員與班別已復原，當前週期隨機排班完成！', 'success');
        }
      });
    }

    // Auto-Schedule buttons
    const btnAutoSched = document.getElementById('btn-auto-schedule');
    const mBtnAutoSched = document.getElementById('m-btn-auto-schedule');
    if (btnAutoSched) btnAutoSched.addEventListener('click', runAutoScheduler);
    // On mobile, "自動排班" opens the combined Smart Auto-Schedule + Constraint Rules modal
    if (mBtnAutoSched) mBtnAutoSched.addEventListener('click', openAutoRulesModal);

    // Quick run auto-schedule button inside modal
    const btnQuickRunAuto = document.getElementById('btn-quick-run-auto-schedule');
    if (btnQuickRunAuto) {
      btnQuickRunAuto.addEventListener('click', () => {
        if (elAutoRulesModal) elAutoRulesModal.classList.remove('open');
        runAutoScheduler();
      });
    }

    // Auto-Schedule Rules Modal buttons
    const btnOpenAutoRules = document.getElementById('btn-open-auto-rules');
    if (btnOpenAutoRules) btnOpenAutoRules.addEventListener('click', openAutoRulesModal);

    const btnRunFromModal = document.getElementById('btn-run-auto-schedule-from-modal');
    if (btnRunFromModal) {
      btnRunFromModal.addEventListener('click', () => {
        if (elAutoRulesModal) elAutoRulesModal.classList.remove('open');
        runAutoScheduler();
      });
    }

    // Add Anti-Pair rule
    const btnAddAntiPair = document.getElementById('btn-add-antipair');
    if (btnAddAntiPair) {
      btnAddAntiPair.addEventListener('click', () => {
        const idA = document.getElementById('select-antipair-a').value;
        const idB = document.getElementById('select-antipair-b').value;
        if (!idA || !idB || idA === idB) {
          showToast('請選擇兩位不同的員工設定互斥！', 'warning');
          return;
        }
        const exists = state.antiPairs.some(p => (p[0] === idA && p[1] === idB) || (p[0] === idB && p[1] === idA));
        if (exists) {
          showToast('此互斥組合已存在！', 'warning');
          return;
        }
        state.antiPairs.push([idA, idB]);
        saveState();
        renderAutoRulesModalUI();
        showToast('已新增搭檔互斥規則！', 'success');
      });
    }

    // Add Role Restriction
    const btnAddRoleRestrict = document.getElementById('btn-add-role-restrict');
    if (btnAddRoleRestrict) {
      btnAddRoleRestrict.addEventListener('click', () => {
        const role = document.getElementById('select-role-restrict-role').value;
        const shiftId = document.getElementById('select-role-restrict-shift').value;
        if (!role || !shiftId) return;

        const exists = state.roleRestrictions.some(r => r.role === role && r.shiftId === shiftId);
        if (exists) {
          showToast('此職位班別限制已存在！', 'warning');
          return;
        }
        state.roleRestrictions.push({ role, shiftId });
        saveState();
        renderAutoRulesModalUI();
        showToast(`已新增限制：${role} 不可上此班別`, 'success');
      });
    }

    // Open Auto-Rules Sub-Modals
    const bindSubModal = (btnId, modalId, onOpen) => {
      const btn = document.getElementById(btnId);
      const modal = document.getElementById(modalId);
      if (btn && modal) {
        btn.addEventListener('click', () => {
          if (typeof onOpen === 'function') onOpen();
          modal.classList.add('open');
        });
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.classList.remove('open');
        });
      }
    };
    bindSubModal('btn-open-rule-headcount', 'modal-rule-headcount', renderAutoRulesModalUI);
    bindSubModal('btn-open-rule-fairness', 'modal-rule-fairness', renderFairnessGroupsModalUI);
    bindSubModal('btn-open-rule-antipair', 'modal-rule-antipair', renderAutoRulesModalUI);
    bindSubModal('btn-open-rule-role-restrict', 'modal-rule-role-restrict', renderAutoRulesModalUI);
    bindSubModal('btn-open-rule-custom-req', 'modal-rule-custom-req', renderAutoRulesModalUI);

    // Fairness Group Form Toggle & Save
    const btnToggleFairnessForm = document.getElementById('btn-toggle-fairness-form');
    const fairnessFormPanel = document.getElementById('fairness-group-form-panel');
    const resetFairnessForm = () => {
      const editIdEl = document.getElementById('fairness-group-edit-id');
      const nameEl = document.getElementById('fairness-group-name');
      if (editIdEl) editIdEl.value = '';
      if (nameEl) nameEl.value = '';
      if (fairnessFormPanel) {
        fairnessFormPanel.querySelectorAll('.fg-shift-check, .fg-staff-check').forEach(cb => { cb.checked = false; });
        fairnessFormPanel.querySelectorAll('.fg-shift-target').forEach(inp => { inp.value = ''; });
        fairnessFormPanel.style.display = 'none';
      }
      if (btnToggleFairnessForm) {
        btnToggleFairnessForm.textContent = '＋ 新增組別';
        btnToggleFairnessForm.classList.remove('btn-secondary');
        btnToggleFairnessForm.classList.add('btn-primary');
      }
    };
    if (btnToggleFairnessForm && fairnessFormPanel) {
      btnToggleFairnessForm.addEventListener('click', () => {
        const isOpen = fairnessFormPanel.style.display !== 'none';
        if (isOpen) {
          resetFairnessForm();
        } else {
          resetFairnessForm();
          fairnessFormPanel.style.display = 'block';
          btnToggleFairnessForm.textContent = '收合／取消';
          btnToggleFairnessForm.classList.remove('btn-primary');
          btnToggleFairnessForm.classList.add('btn-secondary');
          const nameEl = document.getElementById('fairness-group-name');
          if (nameEl) nameEl.focus();
        }
      });
    }
    const btnSaveFairnessGroup = document.getElementById('btn-save-fairness-group');
    if (btnSaveFairnessGroup) {
      btnSaveFairnessGroup.addEventListener('click', () => {
        const name = (document.getElementById('fairness-group-name')?.value || '').trim();
        if (!name) { showToast('請輸入組別名稱！', 'warning'); return; }

        const shiftTargets = {};
        document.querySelectorAll('#fairness-group-shifts-container .fg-shift-check:checked').forEach(cb => {
          const sid = cb.dataset.shiftId;
          const inp = document.querySelector(`#fairness-group-shifts-container .fg-shift-target[data-shift-id="${sid}"]`);
          const raw = inp ? inp.value.trim() : '';
          shiftTargets[sid] = raw !== '' ? Math.max(0, parseInt(raw, 10) || 0) : null;
        });
        if (Object.keys(shiftTargets).length === 0) {
          showToast('請至少勾選一個適用班別！', 'warning');
          return;
        }

        const staffIds = [];
        document.querySelectorAll('#fairness-group-staff-container .fg-staff-check:checked').forEach(cb => {
          staffIds.push(cb.dataset.staffId);
        });
        if (staffIds.length === 0) {
          showToast('請至少勾選一位適用人員！', 'warning');
          return;
        }

        state.fairnessGroups = Array.isArray(state.fairnessGroups) ? state.fairnessGroups : [];
        const editId = document.getElementById('fairness-group-edit-id')?.value || '';
        if (editId) {
          const existing = state.fairnessGroups.find(g => g.id === editId);
          if (existing) {
            existing.name = name;
            existing.shiftTargets = shiftTargets;
            existing.staffIds = staffIds;
          }
          showToast(`已更新組別「${name}」`, 'success');
        } else {
          state.fairnessGroups.push({ id: `fg_${Date.now()}`, name, shiftTargets, staffIds });
          showToast(`已新增組別「${name}」`, 'success');
        }
        resetFairnessForm();
        saveState();
        renderFairnessGroupsModalUI();
        updateAutoRulesBadges();
      });
    }

    // Open Staff Restriction Matrix Modal
    const btnOpenStaffRestrictMatrix = document.getElementById('btn-open-staff-restrict-matrix');
    const elStaffRestrictMatrixModal = document.getElementById('modal-staff-restrict-matrix');
    if (btnOpenStaffRestrictMatrix && elStaffRestrictMatrixModal) {
      btnOpenStaffRestrictMatrix.addEventListener('click', () => {
        renderStaffRestrictMatrixModal();
        elStaffRestrictMatrixModal.classList.add('open');
      });
      elStaffRestrictMatrixModal.addEventListener('click', (e) => {
        if (e.target === elStaffRestrictMatrixModal) elStaffRestrictMatrixModal.classList.remove('open');
      });
    }

    // Auto-Schedule Preview Modal (確定 / 重來 / 取消)
    const elAutoPreviewModal = document.getElementById('modal-auto-preview');
    const closeAutoPreview = () => {
      if (elAutoPreviewModal) elAutoPreviewModal.classList.remove('open');
      pendingAutoScheduleDraft = null;
    };
    const btnAutoPreviewConfirm = document.getElementById('btn-auto-preview-confirm');
    const btnAutoPreviewRetry = document.getElementById('btn-auto-preview-retry');
    const btnAutoPreviewCancel = document.getElementById('btn-auto-preview-cancel');
    const btnAutoPreviewCloseX = document.getElementById('btn-auto-preview-close-x');

    if (btnAutoPreviewConfirm) {
      btnAutoPreviewConfirm.addEventListener('click', async () => {
        if (!pendingAutoScheduleDraft) { closeAutoPreview(); return; }
        const { draftResult } = pendingAutoScheduleDraft;
        state.schedules = draftResult.draftSchedules;
        closeAutoPreview();
        renderAll();
        await saveState();
        const violationsAfter = getAllViolations();
        if (violationsAfter.length === 0) {
          showToast(`✨ 智慧自動排班已代入！共填補 ${draftResult.newlyAssignedCount} 格，零異常完全合規！`, 'success');
        } else {
          showToast(`✨ 智慧自動排班已代入！共填補 ${draftResult.newlyAssignedCount} 格（目前檢測到 ${violationsAfter.length} 項需微調）。`, 'info');
        }
      });
    }
    if (btnAutoPreviewRetry) {
      btnAutoPreviewRetry.addEventListener('click', () => {
        if (!pendingAutoScheduleDraft) return;
        const nextDraft = generateAutoScheduleDraft(pendingAutoScheduleDraft.baseSchedules);
        pendingAutoScheduleDraft.draftResult = nextDraft;
        openAutoPreviewModal(nextDraft);
      });
    }
    if (btnAutoPreviewCancel) btnAutoPreviewCancel.addEventListener('click', closeAutoPreview);
    if (btnAutoPreviewCloseX) btnAutoPreviewCloseX.addEventListener('click', closeAutoPreview);

    // Add Custom Date Shift Headcount Requirement
    const btnAddCustomReq = document.getElementById('btn-add-custom-req');
    if (btnAddCustomReq) {
      btnAddCustomReq.addEventListener('click', () => {
        const date = document.getElementById('input-custom-req-date').value;
        const shiftId = document.getElementById('select-custom-req-shift').value;
        const count = parseInt(document.getElementById('input-custom-req-count').value, 10);
        if (!date || !shiftId) {
          showToast('請選擇日期與班別！', 'warning');
          return;
        }
        if (isNaN(count) || count < 0) {
          showToast('請輸入有效的人數！', 'warning');
          return;
        }
        state.customShiftRequirements = state.customShiftRequirements || [];
        const existing = state.customShiftRequirements.find(r => r.date === date && r.shiftId === shiftId);
        if (existing) {
          existing.count = count;
        } else {
          state.customShiftRequirements.push({ id: `req_${Date.now()}`, date, shiftId, count });
        }
        saveState();
        renderAutoRulesModalUI();
        const shift = state.shifts.find(s => s.id === shiftId);
        const shiftName = shift ? shift.name : '';
        showToast(`已設定 ${date} ${shiftName} 人力需求為 ${count} 人`, 'success');
      });
    }

    // KPI Card Click Handlers
    if (elCardHours) elCardHours.addEventListener('click', openHoursModal);
    if (elCardLeaves) elCardLeaves.addEventListener('click', openLeavesModal);
    if (elCardCost) elCardCost.addEventListener('click', openCostModal);
    if (elCardAlert) elCardAlert.addEventListener('click', () => openRulesModal('violations'));

    const mBtnRules = document.getElementById('m-btn-rules');
    if (mBtnRules) mBtnRules.addEventListener('click', () => openRulesModal('violations'));

    // Rules Modal Tabs
    const tabViolations = document.getElementById('tab-btn-violations');
    const tabSettings = document.getElementById('tab-btn-rules-settings');
    const tabHeadcount = document.getElementById('tab-btn-headcount-rules');

    if (tabViolations) tabViolations.addEventListener('click', () => switchRulesTab('violations'));
    if (tabSettings) tabSettings.addEventListener('click', () => switchRulesTab('settings'));
    if (tabHeadcount) tabHeadcount.addEventListener('click', () => switchRulesTab('headcount'));

    // Save Rules Settings Form
    const formRulesSettings = document.getElementById('form-rules-settings');
    if (formRulesSettings) {
      formRulesSettings.addEventListener('submit', (e) => {
        e.preventDefault();
        const maxShifts = parseInt(document.getElementById('rule-max-shifts-day').value, 10) || 1;
        const maxConsecutive = parseInt(document.getElementById('rule-max-consecutive-days').value, 10) || 6;
        const maxDailyHours = parseFloat(document.getElementById('rule-max-daily-hours').value) || 12;
        const periodMaxHours = parseFloat(document.getElementById('rule-period-max-hours').value) || 160;
        const monthlyLeaveQuota = parseInt(document.getElementById('rule-monthly-leave-quota').value, 10) || 8;

        state.rules.maxDailyShifts = maxShifts;
        state.rules.maxConsecutiveDays = maxConsecutive;
        state.rules.maxDailyHours = maxDailyHours;
        state.rules.periodMaxHours = periodMaxHours;
        state.rules.monthlyLeaveQuota = monthlyLeaveQuota;

        saveState();
        renderAll();
        switchRulesTab('violations');
        showToast('✅ 法規規則設定已成功儲存！', 'success');
      });
    }

    // Headcount Rules Save & Add Custom Date
    const btnSaveHeadcount = document.getElementById('btn-save-headcount-rules');
    if (btnSaveHeadcount) {
      btnSaveHeadcount.addEventListener('click', () => {
        const wk = parseInt(document.getElementById('rule-weekday-headcount').value, 10) || 3;
        const hol = parseInt(document.getElementById('rule-holiday-headcount').value, 10) || 2;
        state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
        state.rules.headcount.weekdayMin = wk;
        state.rules.headcount.weekendMin = hol;

        saveState();
        renderAll();
        showToast('✅ 執勤人力規則已儲存！', 'success');
      });
    }

    const btnAddCustomHeadcount = document.getElementById('btn-add-custom-headcount');
    if (btnAddCustomHeadcount) {
      btnAddCustomHeadcount.addEventListener('click', () => {
        const dateVal = document.getElementById('input-custom-headcount-date').value;
        const numVal = parseInt(document.getElementById('input-custom-headcount-num').value, 10) || 1;
        if (!dateVal) {
          showToast('請先選擇日期！', 'warning');
          return;
        }
        state.rules.headcount = state.rules.headcount || { weekdayMin: 3, weekendMin: 2, customDates: [] };
        state.rules.headcount.customDates = state.rules.headcount.customDates.filter(c => c.date !== dateVal);
        state.rules.headcount.customDates.push({ date: dateVal, min: numVal });
        saveState();
        renderHeadcountRulesUI();
        renderAll();
        showToast(`已新增 ${dateVal} 最低人力要求：${numVal} 人`, 'success');
      });
    }

    // One-Click Apply Leave Quota
    const btnApplyLeaveQuota = document.getElementById('btn-apply-leave-quota');
    if (btnApplyLeaveQuota) {
      btnApplyLeaveQuota.addEventListener('click', () => {
        const val = parseInt(document.getElementById('input-monthly-leave-quota').value, 10);
        if (isNaN(val) || val < 0) {
          showToast('請輸入有效的應休天數', 'warning');
          return;
        }
        state.staff.forEach(s => { s.leaveQuota = val; });
        saveState();
        renderLeavesModalUI();
        renderKPIDashboard();
        showToast(`已一鍵將全員本月應休天數設定為 ${val} 天！`, 'success');
      });
    }

    // Excel Export buttons (Opens options modal)
    const openExcelModal = () => {
      if (elExcelModal) {
        // A1~P1 and A12~P12 custom title fields default to blank
        elExcelModal.classList.add('open');
      }
    };

    const btnExportExcel = document.getElementById('btn-export-excel');
    const mBtnExport = document.getElementById('m-btn-export');
    if (btnExportExcel) btnExportExcel.addEventListener('click', openExcelModal);
    if (mBtnExport) mBtnExport.addEventListener('click', openExcelModal);

    const btnDoExportExcel = document.getElementById('btn-do-export-excel');
    if (btnDoExportExcel) btnDoExportExcel.addEventListener('click', doExportCustomExcel);

    // Print buttons (Desktop & Mobile)
    const btnPrint = document.getElementById('btn-print');
    const mBtnPrint = document.getElementById('m-btn-print');
    if (btnPrint) btnPrint.addEventListener('click', () => window.print());
    if (mBtnPrint) mBtnPrint.addEventListener('click', () => window.print());

    // Staff Modal
    const openStaffModal = () => {
      if (elStaffModal) {
        elStaffModal.classList.add('open');
        renderStaffModalList();
        renderRolesManagementUI();
      }
    };
    const btnOpenStaff = document.getElementById('btn-open-staff');
    const mBtnStaff = document.getElementById('m-btn-staff');
    if (btnOpenStaff) btnOpenStaff.addEventListener('click', openStaffModal);
    if (mBtnStaff) mBtnStaff.addEventListener('click', openStaffModal);

    // Add Custom Role Button
    const btnAddRole = document.getElementById('btn-add-role');
    if (btnAddRole) {
      btnAddRole.addEventListener('click', () => {
        const input = document.getElementById('input-new-role');
        if (input) {
          addCustomRole(input.value);
          input.value = '';
        }
      });
    }

    // Shifts Modal
    const openShiftsModal = () => {
      if (elShiftsModal) {
        elShiftsModal.classList.add('open');
        renderShiftsModalList();
      }
    };
    const btnOpenShifts = document.getElementById('btn-open-shifts');
    const mBtnShifts = document.getElementById('m-btn-shifts');
    if (btnOpenShifts) btnOpenShifts.addEventListener('click', openShiftsModal);
    if (mBtnShifts) mBtnShifts.addEventListener('click', openShiftsModal);

    const btnCalendarStaffTrigger = document.getElementById('btn-calendar-staff-trigger');
    const calendarStaffDropdown = document.getElementById('calendar-staff-dropdown');
    if (btnCalendarStaffTrigger && elCalendarStaffSelector) {
      btnCalendarStaffTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = elCalendarStaffSelector.classList.toggle('open');
        btnCalendarStaffTrigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (
          elCalendarStaffSelector.classList.contains('open') &&
          calendarStaffDropdown &&
          !calendarStaffDropdown.contains(e.target)
        ) {
          elCalendarStaffSelector.classList.remove('open');
          btnCalendarStaffTrigger.setAttribute('aria-expanded', 'false');
        }
      });
    }

    const btnToggleLegend = document.getElementById('btn-toggle-legend-popover');
    if (btnToggleLegend && elLegend) {
      btnToggleLegend.addEventListener('click', (e) => {
        e.stopPropagation();
        const isOpen = elLegend.classList.toggle('open');
        btnToggleLegend.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      });
      document.addEventListener('click', (e) => {
        if (elLegend.classList.contains('open') && !elLegend.contains(e.target) && !btnToggleLegend.contains(e.target)) {
          elLegend.classList.remove('open');
          btnToggleLegend.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Modal Close buttons
    document.querySelectorAll('.modal-close-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const modalId = btn.dataset.close;
        const target = document.getElementById(modalId);
        if (target) target.classList.remove('open');
      });
    });

    const elSettingsModal = document.getElementById('modal-settings');
    [elStaffModal, elShiftsModal, elRulesModal, elAutoRulesModal, elHoursModal, elCostModal, elLeavesModal, elExcelModal, elShiftStatsModal, elSettingsModal].forEach(modal => {
      if (modal) {
        modal.addEventListener('click', (e) => {
          if (e.target === modal) modal.classList.remove('open');
        });
      }
    });

    // Bottom Sheet Close & Action buttons
    if (elBtnCloseBottomSheet) elBtnCloseBottomSheet.addEventListener('click', closeBottomSheet);
    if (elBottomSheetBackdrop) {
      elBottomSheetBackdrop.addEventListener('click', (e) => {
        if (e.target === elBottomSheetBackdrop) closeBottomSheet();
      });
    }

    if (elBtnSheetSetOff) {
      elBtnSheetSetOff.addEventListener('click', () => {
        if (state.activeTarget) {
          assignShift(state.activeTarget.staffId, state.activeTarget.dateStr, 'shift_off', 0);
          closeBottomSheet();
        }
      });
    }

    if (elBtnSheetClear) {
      elBtnSheetClear.addEventListener('click', () => {
        if (state.activeTarget) {
          assignShift(state.activeTarget.staffId, state.activeTarget.dateStr, null, 0);
          closeBottomSheet();
        }
      });
    }

    const btnToggleAddStaff = document.getElementById('btn-toggle-add-staff');
    if (btnToggleAddStaff) {
      btnToggleAddStaff.addEventListener('click', () => {
        const panelEl = document.getElementById('staff-form-panel');
        if (!panelEl) return;
        const isVisible = panelEl.style.display !== 'none';
        if (isVisible) {
          cancelEditStaff();
        } else {
          cancelEditStaff();
          panelEl.style.display = 'block';
          btnToggleAddStaff.textContent = '收合／取消';
          btnToggleAddStaff.classList.remove('btn-primary');
          btnToggleAddStaff.classList.add('btn-secondary');
          const nameEl = document.getElementById('staff-name');
          if (nameEl) nameEl.focus();
        }
      });
    }

    const btnToggleAddShift = document.getElementById('btn-toggle-add-shift');
    const resetAndHideShiftPanel = () => {
      const form = document.getElementById('form-add-shift');
      if (form) {
        delete form.dataset.editId;
        form.reset();
      }
      const saveBtn = document.getElementById('btn-save-shift');
      if (saveBtn) saveBtn.textContent = '＋ 新增班別';
      const titleEl = document.getElementById('shift-form-title');
      if (titleEl) titleEl.textContent = '⏰ 新增班別';
      ['shift-code', 'shift-en-code', 'shift-start', 'shift-end', 'shift-break-hours', 'shift-hours', 'shift-target-staff', 'shift-is-leave'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.disabled = false;
      });
      const panelEl = document.getElementById('shift-form-panel');
      if (panelEl) panelEl.style.display = 'none';
      if (btnToggleAddShift) {
        btnToggleAddShift.textContent = '＋ 新增班別';
        btnToggleAddShift.classList.remove('btn-secondary');
        btnToggleAddShift.classList.add('btn-primary');
      }
    };
    if (btnToggleAddShift) {
      btnToggleAddShift.addEventListener('click', () => {
        const panelEl = document.getElementById('shift-form-panel');
        if (!panelEl) return;
        const isVisible = panelEl.style.display !== 'none';
        if (isVisible) {
          resetAndHideShiftPanel();
        } else {
          resetAndHideShiftPanel();
          panelEl.style.display = 'block';
          btnToggleAddShift.textContent = '收合／取消';
          btnToggleAddShift.classList.remove('btn-primary');
          btnToggleAddShift.classList.add('btn-secondary');
          const codeEl = document.getElementById('shift-code');
          if (codeEl) codeEl.focus();
        }
      });
    }

    // Add / Edit Staff Form Submit
    const formAddStaff = document.getElementById('form-add-staff');
    if (formAddStaff) {
      formAddStaff.addEventListener('submit', (e) => {
        e.preventDefault();
        const editId = document.getElementById('staff-edit-id') ? document.getElementById('staff-edit-id').value : '';
        const name = document.getElementById('staff-name').value.trim();
        const role = document.getElementById('staff-role').value;
        const wage = parseFloat(document.getElementById('staff-wage').value) || 200;
        const periodMaxHoursInput = parseFloat(document.getElementById('staff-max-hours').value);
        const periodMaxHours = isNaN(periodMaxHoursInput) ? null : periodMaxHoursInput;
        const color = document.getElementById('staff-color').value;
        const offPref = document.getElementById('staff-off-pref').value;

        if (!name) return;

        if (editId) {
          // 編輯現有人員
          const existing = state.staff.find(s => s.id === editId);
          if (existing) {
            existing.name = name;
            existing.role = role;
            existing.wage = wage;
            if (periodMaxHours !== null) existing.periodMaxHours = periodMaxHours;
            existing.color = color;
            existing.offPref = offPref;
            showToast(`已成功更新同仁：${name}`, 'success');
          }
          cancelEditStaff();
        } else {
          // 新增同仁
          const newStaff = { id: `staff_${Date.now()}`, name, role, wage, maxHours: 40, color, offPref, leaveQuota: null };
          if (periodMaxHours !== null) newStaff.periodMaxHours = periodMaxHours;
          state.staff.push(newStaff);
          showToast(`已成功新增同仁：${name}`, 'success');
          cancelEditStaff();
        }

        saveState();
        renderAll();
        renderStaffModalList();
      });

      const btnCancelEdit = document.getElementById('btn-cancel-edit-staff');
      if (btnCancelEdit) {
        btnCancelEdit.addEventListener('click', () => {
          cancelEditStaff();
        });
      }
    }

    // Add Shift Form Submit (班別與英文代碼)
    const formAddShift = document.getElementById('form-add-shift');
    if (formAddShift) {
      formAddShift.addEventListener('submit', (e) => {
        e.preventDefault();
        const code = document.getElementById('shift-code').value.trim();
        const name = code;
        const enCode = document.getElementById('shift-en-code').value.trim() || code;
        const start = document.getElementById('shift-start').value;
        const end = document.getElementById('shift-end').value;
        const breakHours = document.getElementById('shift-break-hours') ? (parseFloat(document.getElementById('shift-break-hours').value) || 0) : 0;
        const hours = parseFloat(document.getElementById('shift-hours').value) || 0;
        const color = document.getElementById('shift-color').value;
        const textColor = document.getElementById('shift-text-color') ? document.getElementById('shift-text-color').value : '#ffffff';
        const bgTransparent = document.getElementById('shift-bg-transparent') ? document.getElementById('shift-bg-transparent').checked : false;
        const targetStaff = parseInt(document.getElementById('shift-target-staff').value, 10) || 1;
        const isLeave = document.getElementById('shift-is-leave') ? document.getElementById('shift-is-leave').checked : (hours === 0);

        if (!code) return;

        const editId = formAddShift.dataset.editId;
        if (editId) {
          // Update existing shift
          const existing = state.shifts.find(s => s.id === editId);
          if (existing) {
            existing.name = name;
            existing.code = code;
            existing.enCode = enCode;
            existing.start = start;
            existing.end = end;
            existing.breakHours = breakHours;
            existing.hours = hours;
            existing.color = color;
            existing.textColor = textColor;
            existing.bgTransparent = bgTransparent;
            existing.targetStaff = targetStaff;
            existing.isLeave = isLeave;
            delete formAddShift.dataset.editId;
            saveState();
            renderAll();
            renderShiftsModalList();
            showToast(`已更新班別：${existing.name}`, 'success');
          }
        } else {
          const newShift = { id: `shift_${Date.now()}`, name, code, enCode, start, end, breakHours, hours, color, textColor, bgTransparent, targetStaff, isLeave };
          state.shifts.push(newShift);
          if (!isLeave && hours > 0) state.shiftFairness.push(newShift.id);
          saveState();
          renderAll();
          renderShiftsModalList();
          showToast(`已成功新增班別：${name}`, 'success');
        }
        resetAndHideShiftPanel();
      });
    }

    // Auto-calculate paid hours = (end - start) - break hours
    function autoCalcShiftHours() {
      const elStart = document.getElementById('shift-start');
      const elEnd = document.getElementById('shift-end');
      const elBreak = document.getElementById('shift-break-hours');
      const elHours = document.getElementById('shift-hours');
      const elIsLeave = document.getElementById('shift-is-leave');
      if (!elStart || !elEnd || !elHours) return;
      if (elIsLeave && elIsLeave.checked) return;

      const startVal = elStart.value;
      const endVal = elEnd.value;
      const breakVal = elBreak ? (parseFloat(elBreak.value) || 0) : 0;
      if (!startVal || !endVal) return;

      const [sh, sm] = startVal.split(':').map(Number);
      const [eh, em] = endVal.split(':').map(Number);
      if (isNaN(sh) || isNaN(sm) || isNaN(eh) || isNaN(em)) return;

      let totalMin = (eh * 60 + em) - (sh * 60 + sm);
      if (totalMin <= 0) totalMin += 24 * 60; // 跨午夜
      const totalHours = totalMin / 60;
      const paidHours = Math.max(0, Math.round((totalHours - breakVal) * 10) / 10);
      elHours.value = paidHours;
    }

    const shiftStartEl = document.getElementById('shift-start');
    const shiftEndEl = document.getElementById('shift-end');
    const shiftBreakEl = document.getElementById('shift-break-hours');
    if (shiftStartEl) {
      shiftStartEl.addEventListener('change', autoCalcShiftHours);
      shiftStartEl.addEventListener('input', autoCalcShiftHours);
    }
    if (shiftEndEl) {
      shiftEndEl.addEventListener('change', autoCalcShiftHours);
      shiftEndEl.addEventListener('input', autoCalcShiftHours);
    }
    if (shiftBreakEl) {
      shiftBreakEl.addEventListener('change', autoCalcShiftHours);
      shiftBreakEl.addEventListener('input', autoCalcShiftHours);
    }

    // Auto-sync modal-open class on body to prevent background scrolling on mobile
    const syncModalLock = () => {
      const hasOpen = document.querySelector('.modal-backdrop.open, .bottom-sheet-backdrop.open');
      if (hasOpen) {
        document.body.classList.add('modal-open');
      } else {
        document.body.classList.remove('modal-open');
      }
    };

    const modalObserver = new MutationObserver(syncModalLock);
    document.querySelectorAll('.modal-backdrop, .bottom-sheet-backdrop').forEach(el => {
      modalObserver.observe(el, { attributes: true, attributeFilter: ['class'] });
      // Prevent backdrop touchmove from sliding background
      el.addEventListener('touchmove', (e) => {
        if (e.target === el) e.preventDefault();
      }, { passive: false });
    });

    // Desktop Popover Outside Click
    document.addEventListener('click', (e) => {
      if (elShiftPicker && elShiftPicker.style.display !== 'none' && !elShiftPicker.contains(e.target)) {
        closeShiftPicker();
      }
    });

    // Theme Toggle (Desktop & Mobile)
    const elThemeToggle = document.getElementById('btn-theme-toggle');
    const elThemeIcon = document.getElementById('theme-icon');
    const mBtnTheme = document.getElementById('m-btn-theme');
    const mThemeIcon = document.getElementById('m-theme-icon');

    function applyTheme(theme) {
      document.documentElement.setAttribute('data-theme', theme);
      localStorage.setItem(THEME_KEY, theme);
      const iconSvg = theme === 'light'
        ? '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';

      if (elThemeIcon) elThemeIcon.innerHTML = iconSvg;
      if (mThemeIcon) mThemeIcon.innerHTML = iconSvg;
    }

    const savedTheme = localStorage.getItem(THEME_KEY) || 'dark';
    applyTheme(savedTheme);

    const toggleThemeAction = () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'light' ? 'dark' : 'light');
    };

    if (elThemeToggle) elThemeToggle.addEventListener('click', toggleThemeAction);
    if (mBtnTheme) mBtnTheme.addEventListener('click', toggleThemeAction);

    // ======================================================================
    // Settings Modal Hub (設定選單：匯出EXCEL、匯入EXCEL、JSON備份/復原、查看班表、主題)
    // ======================================================================
    const openSettingsModal = () => {
      if (elSettingsModal) {
        const themeLbl = document.getElementById('settings-theme-label');
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (themeLbl) themeLbl.textContent = currentTheme === 'light' ? '主題：淺色' : '主題：深色';
        elSettingsModal.classList.add('open');
      }
    };
    const btnOpenSettings = document.getElementById('btn-open-settings');
    const mBtnSettings = document.getElementById('m-btn-settings');
    if (btnOpenSettings) btnOpenSettings.addEventListener('click', openSettingsModal);
    if (mBtnSettings) mBtnSettings.addEventListener('click', openSettingsModal);

    const btnSettingsExportExcel = document.getElementById('btn-settings-export-excel');
    if (btnSettingsExportExcel) {
      btnSettingsExportExcel.addEventListener('click', () => {
        if (elSettingsModal) elSettingsModal.classList.remove('open');
        doExportCustomExcel();
      });
    }

    const inputImportExcelFile = document.getElementById('input-import-excel-file');
    const btnSettingsImportExcel = document.getElementById('btn-settings-import-excel');
    if (btnSettingsImportExcel && inputImportExcelFile) {
      btnSettingsImportExcel.addEventListener('click', () => {
        if (elSettingsModal) elSettingsModal.classList.remove('open');
        inputImportExcelFile.click();
      });
      inputImportExcelFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        if (confirm(`確定要匯入「${file.name}」並覆蓋目前的排班資料嗎？`)) {
          importExcelSchedule(file);
        }
        inputImportExcelFile.value = '';
      });
    }

    const btnSettingsExportJson = document.getElementById('btn-settings-export-json');
    if (btnSettingsExportJson) {
      btnSettingsExportJson.addEventListener('click', () => {
        if (elSettingsModal) elSettingsModal.classList.remove('open');
        doExportJson();
      });
    }

    const btnSettingsImportJson = document.getElementById('btn-settings-import-json');
    if (btnSettingsImportJson) {
      btnSettingsImportJson.addEventListener('click', () => {
        if (elSettingsModal) elSettingsModal.classList.remove('open');
        triggerImport();
      });
    }

    const btnSettingsViewSchedule = document.getElementById('btn-settings-view-schedule');
    if (btnSettingsViewSchedule) {
      btnSettingsViewSchedule.addEventListener('click', () => {
        if (elSettingsModal) elSettingsModal.classList.remove('open');
      });
    }

    const btnSettingsTheme = document.getElementById('btn-settings-theme');
    if (btnSettingsTheme) {
      btnSettingsTheme.addEventListener('click', () => {
        toggleThemeAction();
        const themeLbl = document.getElementById('settings-theme-label');
        const currentTheme = document.documentElement.getAttribute('data-theme');
        if (themeLbl) themeLbl.textContent = currentTheme === 'light' ? '主題：淺色' : '主題：深色';
      });
    }

    // ======================================================================
    // Save Overtime from Drawer (with confirmation)
    // ======================================================================
    const btnSaveDrawerOt = document.getElementById('btn-save-drawer-ot');
    if (btnSaveDrawerOt) {
      btnSaveDrawerOt.addEventListener('click', () => {
        if (!state.activeTarget) return;
        const enteredOt = elInputOvertimeHours ? (parseFloat(elInputOvertimeHours.value) || 0) : 0;
        if (!confirm(`確認將加班時數儲存為 ${enteredOt} 小時？（將更新薪資計算與工時統計）`)) return;

        const key = `${state.activeTarget.staffId}_${state.activeTarget.dateStr}`;
        const existing = state.schedules[key];
        if (existing) {
          existing.otHours = enteredOt;
          saveState();
          renderAll();
          showToast(`已儲存加班 +${enteredOt} 小時`, 'success');
        } else {
          showToast('請先指派班別再儲存加班時數', 'warning');
        }
      });
    }

    // ======================================================================
    // Save Early Leave from Drawer (with confirmation)
    // ======================================================================
    const btnSaveDrawerEl = document.getElementById('btn-save-drawer-el');
    if (btnSaveDrawerEl) {
      btnSaveDrawerEl.addEventListener('click', () => {
        if (!state.activeTarget) return;
        const enteredEl = elInputEarlyLeaveHours ? (parseFloat(elInputEarlyLeaveHours.value) || 0) : 0;
        if (!confirm(`確認將早退時數儲存為 ${enteredEl} 小時？（將從工時與薪資中扣除）`)) return;

        const key = `${state.activeTarget.staffId}_${state.activeTarget.dateStr}`;
        const existing = state.schedules[key];
        if (existing) {
          existing.earlyLeaveHours = enteredEl;
          saveState();
          renderAll();
          showToast(`已儲存早退 -${enteredEl} 小時`, 'success');
        } else {
          showToast('請先指派班別再儲存早退時數', 'warning');
        }
      });
    }

    // ======================================================================
    // CSV / JSON Export (backup all state)
    // ======================================================================
    function doExportJson() {
      try {
        const data = {
          staff: state.staff,
          shifts: state.shifts,
          roles: state.roles,
          schedules: state.schedules,
          rules: state.rules,
          antiPairs: state.antiPairs,
          roleRestrictions: state.roleRestrictions,
          staffRestrictions: state.staffRestrictions || [],
          shiftFairness: state.shiftFairness,
          fairnessGroups: state.fairnessGroups || [],
          otMultiplier: state.otMultiplier,
          shiftDisplayLang: state.shiftDisplayLang,
          exportedAt: new Date().toISOString()
        };
        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `排班備份_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast('✅ 已成功匯出 JSON 備份！', 'success');
      } catch (err) {
        showToast(`❌ 匯出失敗：${err.message || '未知錯誤'}`, 'danger');
      }
    }

    const btnExportCsv = document.getElementById('btn-export-csv');
    if (btnExportCsv) btnExportCsv.addEventListener('click', doExportJson);

    // ======================================================================
    // JSON Import (restore state from backup file)
    // ======================================================================
    const btnImportCsv = document.getElementById('btn-import-csv');
    const mBtnImport = document.getElementById('m-btn-import');
    const inputImportFile = document.getElementById('input-import-file');

    function triggerImport() {
      if (!confirm('請選擇匯入 JSON 檔才能載入備份，確認繼續？')) return;
      if (inputImportFile) inputImportFile.click();
    }

    if (btnImportCsv) btnImportCsv.addEventListener('click', triggerImport);
    if (mBtnImport) mBtnImport.addEventListener('click', triggerImport);

    if (inputImportFile) {
      inputImportFile.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
          try {
            const imported = JSON.parse(ev.target.result);
            if (!imported.staff || !imported.schedules) {
              showToast('檔案格式不符合，無法匯入！', 'warning');
              return;
            }
            if (!confirm('確認要匯入備份檔案？（目前資料將被覆蓋）')) return;

            if (imported.staff) state.staff = imported.staff;
            if (imported.shifts) state.shifts = imported.shifts;
            if (imported.roles) state.roles = imported.roles;
            if (imported.schedules) state.schedules = imported.schedules;
            if (imported.rules) state.rules = imported.rules;
            if (imported.antiPairs) state.antiPairs = imported.antiPairs;
            if (imported.roleRestrictions) state.roleRestrictions = imported.roleRestrictions;
            if (imported.staffRestrictions) state.staffRestrictions = imported.staffRestrictions;
            if (imported.shiftFairness) state.shiftFairness = imported.shiftFairness;
            if (imported.fairnessGroups) state.fairnessGroups = imported.fairnessGroups;
            if (typeof imported.otMultiplier === 'number') state.otMultiplier = imported.otMultiplier;
            if (imported.shiftDisplayLang) state.shiftDisplayLang = imported.shiftDisplayLang;

            saveState();
            renderAll();
            showToast('✅ 備份檔案已成功匯入！', 'success');
          } catch (err) {
            showToast(`匯入失敗：${err.message}`, 'warning');
          }
          inputImportFile.value = '';
        };
        reader.readAsText(file);
      });
    }
  }

  // ==========================================================================
  // App Bootstrapper
  // ==========================================================================
  function init() {
    loadState();
    setupEventListeners();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
