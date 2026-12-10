// ============================================================================
// Mizan Wealth v2.0 — Universal GCC Expat Personal Finance Engine
// Rename the brand anytime in BRAND_CONFIG below.
// ============================================================================
const BRAND_CONFIG = {
  name: 'Mizan Wealth',
  version: 'v3.40',
  storageKey: 'mizan_wealth_v2'
};

const GCC_CURRENCIES = {
  QAR: { code: 'QAR', country: 'Qatar', flag: '🇶🇦', usdRate: 3.64, decimals: 2, weekendMode: 'fri_sat' },
  AED: { code: 'AED', country: 'UAE', flag: '🇦🇪', usdRate: 3.6725, decimals: 2, weekendMode: 'sat_sun' },
  SAR: { code: 'SAR', country: 'Saudi Arabia', flag: '🇸🇦', usdRate: 3.75, decimals: 2, weekendMode: 'fri_sat' },
  KWD: { code: 'KWD', country: 'Kuwait', flag: '🇰🇼', usdRate: 0.307, decimals: 2, weekendMode: 'fri_sat' },
  OMR: { code: 'OMR', country: 'Oman', flag: '🇴🇲', usdRate: 0.385, decimals: 2, weekendMode: 'fri_sat' },
  BHD: { code: 'BHD', country: 'Bahrain', flag: '🇧🇭', usdRate: 0.376, decimals: 2, weekendMode: 'fri_sat' }
};

const REMITTANCE_WALLETS = {
  // Top 10 Largest GCC Expat Communities (2026 GCC Demographic Data)
  INR: { code: 'INR', country: 'India', shortName: 'IN', flag: '🇮🇳', label: 'India Account', stockMarket: 'NSE/BSE & AMFI', usdRate: 84.5 },
  BDT: { code: 'BDT', country: 'Bangladesh', shortName: 'BD', flag: '🇧🇩', label: 'Bangladesh Account', stockMarket: 'DSE', usdRate: 119.5 },
  PKR: { code: 'PKR', country: 'Pakistan', shortName: 'PK', flag: '🇵🇰', label: 'Pakistan Account', stockMarket: 'PSX', usdRate: 282.0 },
  EGP: { code: 'EGP', country: 'Egypt', shortName: 'EG', flag: '🇪🇬', label: 'Egypt Account', stockMarket: 'EGX', usdRate: 49.5 },
  PHP: { code: 'PHP', country: 'Philippines', shortName: 'PH', flag: '🇵🇭', label: 'Philippines Account', stockMarket: 'PSE', usdRate: 58.5 },
  YER: { code: 'YER', country: 'Yemen', shortName: 'YE', flag: '🇾🇪', label: 'Yemen Account', stockMarket: 'Home Account', usdRate: 250.0 },
  NPR: { code: 'NPR', country: 'Nepal', shortName: 'NP', flag: '🇳🇵', label: 'Nepal Account', stockMarket: 'NEPSE', usdRate: 135.2 },
  SDG: { code: 'SDG', country: 'Sudan', shortName: 'SD', flag: '🇸🇩', label: 'Sudan Account', stockMarket: 'Home Account', usdRate: 601.0 },
  LKR: { code: 'LKR', country: 'Sri Lanka', shortName: 'LK', flag: '🇱🇰', label: 'Sri Lanka Account', stockMarket: 'CSE', usdRate: 295.0 },
  // Major Regional & Global Professional Communities in GCC
  JOD: { code: 'JOD', country: 'Jordan', shortName: 'JO', flag: '🇯🇴', label: 'Jordan Account', stockMarket: 'ASE', usdRate: 0.709 },
  IDR: { code: 'IDR', country: 'Indonesia', shortName: 'ID', flag: '🇮🇩', label: 'Indonesia Account', stockMarket: 'IDX', usdRate: 15800.0 },
  MYR: { code: 'MYR', country: 'Malaysia', shortName: 'MY', flag: '🇲🇾', label: 'Malaysia Account', stockMarket: 'Bursa', usdRate: 4.42 },
  TRY: { code: 'TRY', country: 'Turkey', shortName: 'TR', flag: '🇹🇷', label: 'Turkey Account', stockMarket: 'BIST', usdRate: 34.5 },
  ZAR: { code: 'ZAR', country: 'South Africa', shortName: 'ZA', flag: '🇿🇦', label: 'South Africa Account', stockMarket: 'JSE', usdRate: 18.1 },
  GBP: { code: 'GBP', country: 'United Kingdom', shortName: 'UK', flag: '🇬🇧', label: 'UK Account', stockMarket: 'LSE', usdRate: 0.79 },
  EUR: { code: 'EUR', country: 'Europe (EUR)', shortName: 'EU', flag: '🇪🇺', label: 'Europe Account', stockMarket: 'Euronext/XETRA', usdRate: 0.92 },
  CAD: { code: 'CAD', country: 'Canada', shortName: 'CA', flag: '🇨🇦', label: 'Canada Account', stockMarket: 'TSX', usdRate: 1.39 },
  AUD: { code: 'AUD', country: 'Australia', shortName: 'AU', flag: '🇦🇺', label: 'Australia Account', stockMarket: 'ASX', usdRate: 1.53 },
  USD: { code: 'USD', country: 'US / Global', shortName: 'US', flag: '🇺🇸', label: 'USD Savings Account', stockMarket: 'NYSE/NASDAQ', usdRate: 1.0 },
  NONE: { code: 'NONE', country: 'None', shortName: '', flag: '', label: 'None', stockMarket: '', usdRate: 1.0 }
};

function getProfile() {
  const p = (typeof state !== 'undefined' && state && state.profile) ? state.profile : {};
  const baseCurrency = GCC_CURRENCIES[p.baseCurrency] ? p.baseCurrency : 'QAR';
  const remitCurrency = REMITTANCE_WALLETS[p.remitCurrency] ? p.remitCurrency : 'NONE';
  return {
    baseCurrency,
    remitCurrency,
    onboarded: Boolean(p.onboarded)
  };
}

function getBaseCurrency() {
  return getProfile().baseCurrency;
}

function getBaseMeta() {
  return GCC_CURRENCIES[getBaseCurrency()] || GCC_CURRENCIES.QAR;
}

function getRemitMeta() {
  return REMITTANCE_WALLETS[getProfile().remitCurrency] || REMITTANCE_WALLETS.NONE;
}

function buildDefaultFxForBase(baseCode) {
  const baseUsd = (GCC_CURRENCIES[baseCode] && GCC_CURRENCIES[baseCode].usdRate) || 3.64;
  // Approximate USD -> Currency rates (refreshed live via open.er-api.com)
  const perUsd = {
    USD: 1.0,
    QAR: 3.64,
    AED: 3.6725,
    SAR: 3.75,
    KWD: 0.307,
    OMR: 0.385,
    BHD: 0.376,
    EUR: 0.92,
    GBP: 0.79,
    TRY: 34.5,
    INR: 84.5,
    BDT: 119.5,
    PKR: 282.0,
    PHP: 58.5,
    EGP: 49.5,
    NPR: 135.2,
    LKR: 295.0,
    YER: 250.0,
    SDG: 601.0,
    JOD: 0.709,
    IDR: 15800.0,
    MYR: 4.42,
    ZAR: 18.1,
    CAD: 1.39,
    AUD: 1.53,
    SGD: 1.34,
    HKD: 7.78
  };
  const map = {};
  Object.keys(perUsd).forEach((c) => {
    map[c] = c === baseCode ? 1.0 : Number((baseUsd / perUsd[c]).toFixed(5));
  });
  return map;
}

function buildDefaultGoldForBase(baseCode) {
  const baseUsd = (GCC_CURRENCIES[baseCode] && GCC_CURRENCIES[baseCode].usdRate) || 3.64;
  // Reference price ~USD 3,745/oz fallback until live fetch completes
  const perGram24 = (3745 / 31.1034768) * baseUsd;
  return {
    '24K': Number(perGram24.toFixed(2)),
    '22K': Number((perGram24 * (22 / 24)).toFixed(2)),
    '18K': Number((perGram24 * (18 / 24)).toFixed(2)),
    source: `${GCC_CURRENCIES[baseCode].country} reference price • Tap Refresh`
  };
}

    // --- Default Categories Configuration ---
    const DEFAULT_CATEGORIES = [
      { id: 'Rent & Housing', label: 'Rent & Housing', icon: '🏠', subItems: ['Rent', 'Utilities', 'Internet'] },
      { id: 'Grocery', label: 'Grocery', icon: '🛒', subItems: ['Supermarket', 'Fresh Produce'] },
      { id: 'Family & Kids', label: 'Family & Kids', icon: '👨‍👩‍👧‍👦', subItems: ['School Fees', 'Pocket Money', 'Family Support'] },
      { id: 'Dine Out', label: 'Dine Out', icon: '🍽️', subItems: ['Coffee', 'Delivery', 'Restaurant'] },
      { id: 'Subscriptions', label: 'Subscriptions', icon: '📺', subItems: ['Netflix', 'YouTube', 'Amazon Prime', 'iCloud', 'Gym'] },
      { id: 'Shopping', label: 'Shopping', icon: '🛍️', subItems: ['Clothing', 'Electronics', 'Online'] },
      { id: 'Car & Transport', label: 'Car & Transport', icon: '🚗', subItems: ['Fuel', 'Maintenance', 'Parking', 'Uber/Careem'] },
      { id: 'Travel & Gifts', label: 'Travel & Gifts', icon: '✈️', subItems: ['Flights', 'Gifts'] }
    ];

    const CATEGORY_ICONS = ['🏥', '🎓', '✈️', '💡', '📱', '🏋️', '🐾', '🏠', '🛒', '🍽️', '🛍️', '🚗', '🎁', '💵'];

    function getCategories() {
      return Array.isArray(state.categories) && state.categories.length > 0
        ? state.categories
        : DEFAULT_CATEGORIES;
    }

    function getCategoryMeta(catId) {
      const list = getCategories();
      return list.find((c) => c.id === catId)
        || DEFAULT_CATEGORIES.find((c) => c.id === catId)
        || { id: catId || 'Other', label: catId || 'Other', icon: '💵', subItems: [] };
    }

    // --- Exchange Rates to Base Currency ---
    let fxToQar = {
      QAR: 1.00,
      USD: 3.64,
      EUR: 4.0002,
      GBP: 4.7752,
      AED: 0.9911,
      SAR: 0.9707,
      TRY: 0.105,
      INR: 0.043,
      PKR: 0.0129
    };

    // --- Gold Rates ---
    const TROY_OZ_TO_GRAMS = 31.1034768;
    const USD_TO_QAR = 3.64;
    let goldRates = {
      '24K': 438.50,
      '22K': 406.50,
      '18K': 333.00,
      source: 'Qatar market price'
    };

    // --- App State & Storage ---
    const STORAGE_KEY = BRAND_CONFIG.storageKey;
    const FX_CACHE_KEY = 'quickspend_fx_cache_v1';
    const GOLD_CACHE_KEY = 'mizan_gold_cache_v1';
    const PRICE_REFRESH_TS_KEY = 'mizan_price_refresh_ts_v1';
    const SNAPSHOTS_KEY = 'quickspend_autobackups_v1';
    const AUTOBACKUP_PREF_KEY = 'quickspend_autobackup_enabled_v1';
    const LAST_BACKUP_INFO_KEY = 'mizan_last_backup_info_v1';
    const MANUAL_RATES_KEY = 'mizan_manual_rates_v1';
    const RATES_TS_KEY = 'mizan_rates_ts_v1';
    const NW_HISTORY_KEY = 'mizan_nw_history_v1';
    const PIN_HASH_KEY = 'mizan_pin_hash_v1';
    const EXHOUSE_OFFER_KEY = 'mizan_exhouse_offer_v1';
    let autoBackupEnabled = true;

    let state = {
      categories: DEFAULT_CATEGORIES.map((c) => ({ ...c, subItems: [...c.subItems] })),
      expenses: [],
      incomes: [],
      savingsTransfers: [],
      recurringBills: [],
      savingsGoals: [],
      goldHoldings: [],
      investments: [],
      stockSales: [],
      brokerageWithdrawals: [],
      tradeLog: [],
      pkTransfers: [],
      goldSales: [],
      otherInvestments: [],
      ccPayments: [],
      zakatPayments: [],
      zakatConfig: { eligibleOnly: false, nisabReachedDate: '', baselineNetWealth: null, madhhab: 'hanafi', nisabStandard: 'auto', jewelryPersonalUse: false },
      loansGiven: [],
      loansReceived: [],
      smsQueue: [],
      categoryBudgets: {},
      household: { enabled: false, members: ['Me', 'Spouse'] },
      salaryCycleConfig: { day: 25, weekendMode: 'fri_sat' },
      profile: { baseCurrency: 'QAR', remitCurrency: 'NONE', onboarded: false },
      features: { investments: false, loans: false, zakat: false },
      isDemoData: false
    };
    let expensePageSize = 8;
    let expenseMonthFilter = 'CURRENT';
    let expenseSearchQuery = '';
    let expensePayFilter = 'ALL';
    let expenseMemberFilter = 'ALL';
    let tradeLogPageSize = 5;
    let activeInvestSubtab = 'stocks';
    const listLimits = {
      invest: 5,
      sales: 5,
      gold: 5,
      goldSales: 5,
      otherInv: 5,
      income: 8,
      savings: 8,
      pkTransfers: 5
    };
    let selectedOtherFund = 'existing';
    let sellingGoldId = null;
    let selectedPkMode = 'salary';
    let tradeLogFilter = 'ALL';
    let tradeLogSymbolFilter = '';
    let selectedInvestOwn = 'existing';
    let selectedAssetClass = 'ALL';
    let holdingsAssetFilter = 'ALL';
    let selectedGoldFund = 'existing';
    let selectedStockMeta = null;
    let sellingStockId = null;
    let stockSearchTimer = null;

    // Stock catalog loaded from stocks-data.js
    const POPULAR_STOCKS = window.MIZAN_POPULAR_STOCKS || [];

    let selectedNewCatIcon = '🏥';

    let activeTab = 'spend';
    let selectedPayMethod = 'debit';
    let selectedCategory = 'Grocery';
    let selectedIncomeType = 'salary';
    let selectedSavingsMode = 'salary';
    let selectedPurity = '24K';
    let summaryMode = 'month';
    let selectedSummaryPeriod = '';
    let lastAction = null;
    let toastTimer = null;

    function parseNum(val) {
      if (window.MizanFeatures && window.MizanFeatures.parseFormattedNumber) {
        return window.MizanFeatures.parseFormattedNumber(val);
      }
      const s = String(val === undefined || val === null ? '' : val).replace(/,/g, '').trim();
      return s ? parseNum(s) : NaN;
    }

    function fmtInputNum(val, decimals = 2) {
      if (window.MizanFeatures && window.MizanFeatures.formatInputDisplayValue) {
        return window.MizanFeatures.formatInputDisplayValue(val, decimals);
      }
      return String(val === undefined || val === null ? '' : val);
    }

    function getTodayISO() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    }

    function recordBackupEvent(methodLabel) {
      try {
        localStorage.setItem(LAST_BACKUP_INFO_KEY, JSON.stringify({
          method: methodLabel,
          timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })
        }));
      } catch (e) {}
      if (typeof renderBackupTrustStatus === 'function') renderBackupTrustStatus();
    }

    function getLastBackupEvent() {
      try {
        const raw = localStorage.getItem(LAST_BACKUP_INFO_KEY);
        return raw ? JSON.parse(raw) : null;
      } catch (e) {
        return null;
      }
    }

    function loadState() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY) || localStorage.getItem('quickspend_qar_v5') || localStorage.getItem('quickspend_qar_v4');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed && typeof parsed === 'object') {
            const today = getTodayISO();
            state.expenses = Array.isArray(parsed.expenses)
              ? parsed.expenses.map((e) => ({
                  ...e,
                  category: e.category || 'Dine Out',
                  paymentMethod: e.paymentMethod || 'debit',
                  dateISO: e.dateISO || today
                }))
              : [];
            state.incomes = Array.isArray(parsed.incomes)
              ? parsed.incomes.map((i) => ({ ...i, dateISO: i.dateISO || today }))
              : [];
            state.savingsTransfers = Array.isArray(parsed.savingsTransfers)
              ? parsed.savingsTransfers.map((s) => ({ ...s, dateISO: s.dateISO || today }))
              : [];
            state.recurringBills = Array.isArray(parsed.recurringBills) ? parsed.recurringBills : [];
            state.savingsGoals = Array.isArray(parsed.savingsGoals) ? parsed.savingsGoals : [];
            state.isDemoData = Boolean(parsed.isDemoData);
            state.goldHoldings = Array.isArray(parsed.goldHoldings) ? parsed.goldHoldings : [];
            state.investments = Array.isArray(parsed.investments) ? parsed.investments : [];
            state.stockSales = Array.isArray(parsed.stockSales) ? parsed.stockSales : [];
            state.brokerageWithdrawals = Array.isArray(parsed.brokerageWithdrawals) ? parsed.brokerageWithdrawals : [];
            state.tradeLog = Array.isArray(parsed.tradeLog) ? parsed.tradeLog : [];
            state.pkTransfers = Array.isArray(parsed.pkTransfers) ? parsed.pkTransfers : [];
            state.goldSales = Array.isArray(parsed.goldSales) ? parsed.goldSales : [];
            state.otherInvestments = Array.isArray(parsed.otherInvestments) ? parsed.otherInvestments : [];
            state.ccPayments = Array.isArray(parsed.ccPayments) ? parsed.ccPayments : [];
            state.zakatPayments = Array.isArray(parsed.zakatPayments) ? parsed.zakatPayments : [];
            state.loansGiven = Array.isArray(parsed.loansGiven) ? parsed.loansGiven : [];
            state.loansReceived = Array.isArray(parsed.loansReceived) ? parsed.loansReceived : [];
            state.smsQueue = Array.isArray(parsed.smsQueue) ? parsed.smsQueue : [];
            state.categoryBudgets = (parsed.categoryBudgets && typeof parsed.categoryBudgets === 'object') ? parsed.categoryBudgets : {};
            state.household = (parsed.household && typeof parsed.household === 'object')
              ? {
                  enabled: Boolean(parsed.household.enabled),
                  members: Array.isArray(parsed.household.members) && parsed.household.members.length >= 2
                    ? [String(parsed.household.members[0] || 'Me'), String(parsed.household.members[1] || 'Spouse')]
                    : ['Me', 'Spouse']
                }
              : { enabled: false, members: ['Me', 'Spouse'] };
            state.zakatConfig = (parsed.zakatConfig && typeof parsed.zakatConfig === 'object')
              ? {
                  eligibleOnly: Boolean(parsed.zakatConfig.eligibleOnly),
                  nisabReachedDate: parsed.zakatConfig.nisabReachedDate || '',
                  baselineNetWealth: typeof parsed.zakatConfig.baselineNetWealth === 'number' ? parsed.zakatConfig.baselineNetWealth : null,
                  madhhab: parsed.zakatConfig.madhhab || 'hanafi',
                  useNetMetal: Boolean(parsed.zakatConfig.useNetMetal),
                  nisabStandard: ['auto', 'silver', 'gold'].includes(parsed.zakatConfig.nisabStandard) ? parsed.zakatConfig.nisabStandard : 'auto',
                  jewelryPersonalUse: Boolean(parsed.zakatConfig.jewelryPersonalUse)
                }
              : { eligibleOnly: false, nisabReachedDate: '', baselineNetWealth: null, madhhab: 'hanafi', nisabStandard: 'auto', jewelryPersonalUse: false };
            state.salaryCycleConfig = (parsed.salaryCycleConfig && typeof parsed.salaryCycleConfig === 'object')
              ? {
                  day: Math.min(31, Math.max(1, parseInt(parsed.salaryCycleConfig.day, 10) || 25)),
                  weekendMode: parsed.salaryCycleConfig.weekendMode || 'fri_sat'
                }
              : { day: 25, weekendMode: 'fri_sat' };
            if (Array.isArray(parsed.categories) && parsed.categories.length > 0) {
              state.categories = parsed.categories;
            }
            if (parsed.profile && typeof parsed.profile === 'object') {
              state.profile = {
                baseCurrency: GCC_CURRENCIES[parsed.profile.baseCurrency] ? parsed.profile.baseCurrency : 'QAR',
                remitCurrency: REMITTANCE_WALLETS[parsed.profile.remitCurrency] ? parsed.profile.remitCurrency : 'NONE',
                onboarded: Boolean(parsed.profile.onboarded)
              };
            } else if (
              state.expenses.length > 0 ||
              state.incomes.length > 0 ||
              state.recurringBills.length > 0 ||
              state.savingsGoals.length > 0 ||
              Object.keys(state.categoryBudgets || {}).length > 0
            ) {
              // Existing user migrated seamlessly
              state.profile = { baseCurrency: 'QAR', remitCurrency: 'PKR', onboarded: true };
            }
            const hasInvData = state.investments.length > 0 || state.goldHoldings.length > 0 || state.otherInvestments.length > 0;
            const hasLoanData = state.loansGiven.length > 0 || state.loansReceived.length > 0;
            const hasZakatData = state.zakatPayments.length > 0 || Boolean(state.zakatConfig?.nisabReachedDate);
            if (parsed.features && typeof parsed.features === 'object') {
              state.features = {
                investments: Boolean(parsed.features.investments) || hasInvData,
                loans: Boolean(parsed.features.loans) || hasLoanData,
                zakat: Boolean(parsed.features.zakat) || hasZakatData
              };
            } else {
              state.features = {
                investments: hasInvData,
                loans: hasLoanData,
                zakat: hasZakatData
              };
            }
          }
        }
      } catch (e) {
        // Fallback cleanly
      }
    }

    function loadAutoBackupPref() {
      try {
        const pref = localStorage.getItem(AUTOBACKUP_PREF_KEY);
        if (pref !== null) autoBackupEnabled = pref === 'true';
      } catch (e) {}
    }

    function getSnapshots() {
      try {
        const raw = localStorage.getItem(SNAPSHOTS_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch (e) {
        return [];
      }
    }

    function saveAutoSnapshot() {
      if (!autoBackupEnabled) return;
      try {
        const snapshots = getSnapshots();
        const totalRecords =
          state.expenses.length +
          state.incomes.length +
          state.savingsTransfers.length +
          state.goldHoldings.length +
          state.ccPayments.length;
        const clonedData = JSON.parse(JSON.stringify(state));
        if (Array.isArray(clonedData.expenses)) {
          clonedData.expenses = clonedData.expenses.map((e) => {
            if (!e || !e.receiptDataUrl) return e;
            const copy = { ...e };
            delete copy.receiptDataUrl;
            return copy;
          });
        }
        const entry = {
          id: Date.now(),
          timestamp: new Date().toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }),
          summary: `${state.expenses.length} exp • ${state.incomes.length} inc • ${state.goldHoldings.length} gold`,
          totalRecords,
          data: clonedData
        };
        snapshots.unshift(entry);
        localStorage.setItem(SNAPSHOTS_KEY, JSON.stringify(snapshots.slice(0, 5)));
      } catch (e) {
        // Ignore snapshot storage quota errors
      }
    }

    let isPullingFromCloud = false;
    let cloudPushTimer = null;

    function saveState(skipSnapshot = false) {
      if (!isPullingFromCloud) {
        state.updatedAtTs = Date.now();
      }
      const serialized = JSON.stringify(state);
      try {
        localStorage.setItem(STORAGE_KEY, serialized);
      } catch (e) {
        try {
          localStorage.removeItem(SNAPSHOTS_KEY);
          localStorage.removeItem(`${FX_CACHE_KEY}_${getBaseCurrency()}`);
          localStorage.removeItem(`${GOLD_CACHE_KEY}_${getBaseCurrency()}`);
          localStorage.setItem(STORAGE_KEY, serialized);
        } catch (retryErr) {
          if (typeof showToast === 'function') {
            showToast('Browser storage blocked or full — save a JSON backup file.', false);
          }
        }
      }
      if (!skipSnapshot) {
        saveAutoSnapshot();
      }
      if (typeof renderBackupTrustStatus === 'function') renderBackupTrustStatus();
      if (!isPullingFromCloud) {
        if (typeof scheduleCloudPush === 'function') scheduleCloudPush();
      }
    }

    // --- DOM References ---
    const availableBalanceEl = document.getElementById('available-balance');
    const activeSalaryCyclePillEl = document.getElementById('active-salary-cycle-pill');
    const headerTotalSavingsEl = document.getElementById('header-total-savings');
    const headerTotalInvestmentsEl = document.getElementById('header-total-investments');
    const summaryIncomeEl = document.getElementById('summary-income');
    const totalAmountEl = document.getElementById('total-amount');
    const summaryCcDueEl = document.getElementById('summary-cc-due');
    const summaryPkBalEl = document.getElementById('summary-pk-bal');
    const summaryPkBalPkrEl = document.getElementById('summary-pk-bal-pkr');
    const expenseMonthFilterEl = document.getElementById('expense-month-filter');
    const expenseSearchInput = document.getElementById('expense-search-input');
    const expensePayFilterEl = document.getElementById('expense-pay-filter');
    const expensePagerEl = document.getElementById('expense-pager');
    const expenseLoadMoreBtn = document.getElementById('expense-load-more-btn');
    const expenseCollapseBtn = document.getElementById('expense-collapse-btn');
    const tradeLogPagerEl = document.getElementById('tradelog-pager');
    const tradeLogLoadMoreBtn = document.getElementById('tradelog-load-more-btn');
    const tradeLogCollapseBtn = document.getElementById('tradelog-collapse-btn');

    const goldSalesListEl = document.getElementById('gold-sales-list');
    const goldSalesEmptyEl = document.getElementById('gold-sales-empty');
    const sellGoldModal = document.getElementById('sell-gold-modal');
    const closeSellGoldModalBtn = document.getElementById('close-sell-gold-modal-btn');
    const sellGoldSummaryEl = document.getElementById('sell-gold-summary');
    const sellGoldForm = document.getElementById('sell-gold-form');
    const sellGoldGramsInput = document.getElementById('sell-gold-grams');
    const sellGoldRateInput = document.getElementById('sell-gold-rate');
    const sellGoldFeePctInput = document.getElementById('sell-gold-fee-pct');
    const sellGoldChargesQarInput = document.getElementById('sell-gold-charges-qar');
    const sellGoldDestSelect = document.getElementById('sell-gold-dest');
    const sellGoldPreviewEl = document.getElementById('sell-gold-preview');
    const sellGoldErrorEl = document.getElementById('sell-gold-error');

    const otherInvTotalBadgeEl = document.getElementById('other-inv-total-badge');
    const otherInvForm = document.getElementById('other-inv-form');
    const otherInvNameInput = document.getElementById('other-inv-name');
    const otherInvCostInput = document.getElementById('other-inv-cost');
    const otherInvCurrentInput = document.getElementById('other-inv-current');
    const otherInvNoteInput = document.getElementById('other-inv-note');
    const otherInvErrorEl = document.getElementById('other-inv-error');
    const otherInvListEl = document.getElementById('other-inv-list');
    const spendSubPanels = {
      log: document.getElementById('spend-panel-log'),
      wallets: document.getElementById('spend-panel-wallets')
    };
    const investSubPanels = {
      stocks: document.getElementById('invest-panel-stocks'),
      gold: document.getElementById('invest-panel-gold'),
      other: document.getElementById('invest-panel-other')
    };
    const pagerEls = {
      invest: document.getElementById('invest-pager'),
      sales: document.getElementById('sales-pager'),
      gold: document.getElementById('gold-pager'),
      goldSales: document.getElementById('gold-sales-pager'),
      otherInv: document.getElementById('other-inv-pager'),
      income: document.getElementById('income-pager'),
      savings: document.getElementById('savings-pager'),
      pkTransfers: document.getElementById('pk-transfers-pager')
    };
    const summarySavedCashEl = document.getElementById('summary-saved-cash');
    const expenseCountEl = document.getElementById('expense-count');
    const expenseListEl = document.getElementById('expense-list');
    const emptyStateEl = document.getElementById('empty-state');

    const payMethodHintEl = document.getElementById('pay-method-hint');
    const categoryPillsEl = document.getElementById('category-pills');
    const subitemWrapEl = document.getElementById('subitem-wrap');
    const subitemLabelEl = document.getElementById('subitem-label');
    const subitemChipsEl = document.getElementById('subitem-chips');
    const toggleAddQuickpickBtn = document.getElementById('toggle-add-quickpick-btn');
    const addQuickpickRowEl = document.getElementById('add-quickpick-row');
    const newQuickpickInput = document.getElementById('new-quickpick-input');
    const saveQuickpickBtn = document.getElementById('save-quickpick-btn');
    let editingExpenseId = null;

    const customForm = document.getElementById('custom-expense-form');
    const currencySelect = document.getElementById('currency-select');
    const amountInput = document.getElementById('amount-input');
    const noteInput = document.getElementById('note-input');
    const expenseDateInput = document.getElementById('expense-date-input');
    const fxStatusPill = document.getElementById('fx-status-pill');
    const fxPreviewEl = document.getElementById('fx-preview');
    const fxPreviewTextEl = document.getElementById('fx-preview-text');
    const fxPreviewRateEl = document.getElementById('fx-preview-rate');
    const formErrorEl = document.getElementById('form-error');

    const ccBillBadgeEl = document.getElementById('cc-bill-badge');
    const ccPayForm = document.getElementById('cc-pay-form');
    const ccPaySourceSelect = document.getElementById('cc-pay-source');
    const ccPayAmountInput = document.getElementById('cc-pay-amount');
    const ccPayFullBtn = document.getElementById('cc-pay-full-btn');
    const ccPaidTotalNoteEl = document.getElementById('cc-paid-total-note');
    const ccPayErrorEl = document.getElementById('cc-pay-error');
    const ccPayDateInput = document.getElementById('cc-pay-date');
    const ccPayListEl = document.getElementById('cc-pay-list');
    const ccPayEmptyEl = document.getElementById('cc-pay-empty');
    const ccPayCountEl = document.getElementById('cc-pay-count');
    let editingCcPaymentId = null;

    const smsForm = document.getElementById('sms-form');
    const smsInput = document.getElementById('sms-input');
    const smsCategorySelect = document.getElementById('sms-category-select');
    const smsPaySelect = document.getElementById('sms-pay-select');
    const smsFeedbackEl = document.getElementById('sms-feedback');
    const smsQuickEditEl = document.getElementById('sms-quick-edit');
    const smsLastCategorySelect = document.getElementById('sms-last-category-select');
    let lastSmsExpenseId = null;

    const incomeForm = document.getElementById('income-form');
    const incomeAmountInput = document.getElementById('income-amount-input');
    const incomeNoteInput = document.getElementById('income-note-input');
    const incomeDateInput = document.getElementById('income-date-input');
    const incomeErrorEl = document.getElementById('income-error');
    const incomeListEl = document.getElementById('income-list');
    const incomeEmptyEl = document.getElementById('income-empty');

    const flowIncomeEl = document.getElementById('flow-income');
    const flowExpensesEl = document.getElementById('flow-expenses');
    const flowCcPaidEl = document.getElementById('flow-cc-paid');
    const flowSavingsEl = document.getElementById('flow-savings');
    const flowGoldPaidEl = document.getElementById('flow-gold-paid');
    const flowInvestPaidEl = document.getElementById('flow-invest-paid');
    const flowPkSentEl = document.getElementById('flow-pk-sent');
    const pkBalBadgeEl = document.getElementById('pk-bal-badge');
    const pkTransferForm = document.getElementById('pk-transfer-form');
    const pkCurrencySelect = document.getElementById('pk-currency-select');
    const pkQarInput = document.getElementById('pk-qar-input');
    const pkNoteInput = document.getElementById('pk-note-input');
    const pkPurposeSelect = document.getElementById('pk-purpose-select');
    const pkPkrApproxEl = document.getElementById('pk-pkr-approx');
    const pkErrorEl = document.getElementById('pk-error');
    const pkTransfersListEl = document.getElementById('pk-transfers-list');
    const pkTransfersEmptyEl = document.getElementById('pk-transfers-empty');
    const pkHistoryCountEl = document.getElementById('pk-history-count');
    const flowRemainingEl = document.getElementById('flow-remaining');
    const flowCcDueEl = document.getElementById('flow-cc-due');

    const cashSavingsTotalEl = document.getElementById('cash-savings-total');
    const cashSavingsCountEl = document.getElementById('cash-savings-count');
    const cashSavingsInvestedNoteEl = document.getElementById('cash-savings-invested-note');
    const goldValueTotalEl = document.getElementById('gold-value-total');
    const goldGramsTotalEl = document.getElementById('gold-grams-total');

    const savingsModeBadgeEl = document.getElementById('savings-mode-badge');
    const savingsModeHintEl = document.getElementById('savings-mode-hint');
    const savingsForm = document.getElementById('savings-form');
    const savingsAmountInput = document.getElementById('savings-amount-input');
    const savingsNoteInput = document.getElementById('savings-note-input');
    const savingsDateInput = document.getElementById('savings-date-input');
    const savingsErrorEl = document.getElementById('savings-error');
    const savingsListEl = document.getElementById('savings-list');
    const savingsEmptyEl = document.getElementById('savings-empty');

    const refreshGoldBtn = document.getElementById('refresh-gold-btn');
    const goldRateStatusEl = document.getElementById('gold-rate-status');
    const rate24kEl = document.getElementById('rate-24k');
    const rate22kEl = document.getElementById('rate-22k');
    const rate18kEl = document.getElementById('rate-18k');

    const goldForm = document.getElementById('gold-form');
    const goldGramsInput = document.getElementById('gold-grams-input');
    const goldBuyGramInput = document.getElementById('gold-buy-gram-input');
    const goldSellFeeInput = document.getElementById('gold-sell-fee-input');
    const goldFeeHintEl = document.getElementById('gold-fee-hint');
    const goldCertWrap = document.getElementById('gold-cert-wrap');
    const goldCertInput = document.getElementById('gold-cert-input');
    const goldMakingWrap = document.getElementById('gold-making-wrap');
    const goldMakingInput = document.getElementById('gold-making-input');
    const goldCertSearchInput = document.getElementById('gold-cert-search');
    const goldNoteInput = document.getElementById('gold-note-input');
    const investTotalCostEl = document.getElementById('invest-total-cost');
    const goldTotalCostEl = document.getElementById('gold-total-cost');
    let goldSearchQuery = '';

    const goldCostInput = document.getElementById('gold-cost-input');
    const goldErrorEl = document.getElementById('gold-error');
    const goldListEl = document.getElementById('gold-list');
    const goldEmptyEl = document.getElementById('gold-empty');

    const investTotalValueEl = document.getElementById('invest-total-value');
    const brokerageCashQarEl = document.getElementById('brokerage-cash-qar');
    const brokerageCashPkrEl = document.getElementById('brokerage-cash-pkr');
    const brokerageWithdrawToggleBtn = document.getElementById('brokerage-withdraw-toggle-btn');
    const brokerageWithdrawForm = document.getElementById('brokerage-withdraw-form');
    const brokerageWithdrawAmountInput = document.getElementById('brokerage-withdraw-amount');
    const brokerageWithdrawDestSelect = document.getElementById('brokerage-withdraw-dest');
    const brokerageWithdrawCancelBtn = document.getElementById('brokerage-withdraw-cancel-btn');
    const brokerageWithdrawErrorEl = document.getElementById('brokerage-withdraw-error');
    const investOwnBrokerageBtn = document.getElementById('invest-own-brokerage-btn');
    const stockFeedToggleBtn = document.getElementById('stock-feed-toggle-btn');
    const stockFeedForm = document.getElementById('stock-feed-form');
    const stockFeedUrlInput = document.getElementById('stock-feed-url-input');
    const stockFeedStatusEl = document.getElementById('stock-feed-status');
    const STOCK_FEED_KEY = 'quickspend_stock_worker_url';
    const investTotalPlEl = document.getElementById('invest-total-pl');
    const investRealizedPlEl = document.getElementById('invest-realized-pl');
    const investHoldingsCountEl = document.getElementById('invest-holdings-count');
    const refreshStocksBtn = document.getElementById('refresh-stocks-btn');
    const investFxNoteEl = document.getElementById('invest-fx-note');
    const investForm = document.getElementById('invest-form');
    const investSymbolInput = document.getElementById('invest-symbol-input');
    const stockSuggestionsEl = document.getElementById('stock-suggestions');
    const selectedStockBannerEl = document.getElementById('selected-stock-banner');
    const selectedStockNameEl = document.getElementById('selected-stock-name');
    const selectedStockMetaEl = document.getElementById('selected-stock-meta');
    const selectedStockLivePriceEl = document.getElementById('selected-stock-live-price');
    const investSharesInput = document.getElementById('invest-shares-input');
    const investCurrencySelect = document.getElementById('invest-currency-select');
    const investBuyCurrEl = document.getElementById('invest-buy-curr');
    const investCurCurrEl = document.getElementById('invest-cur-curr');
    const investBuyInput = document.getElementById('invest-buy-input');
    const investCurrentInput = document.getElementById('invest-current-input');
    const investErrorEl = document.getElementById('invest-error');
    const investListEl = document.getElementById('invest-list');
    const investEmptyEl = document.getElementById('invest-empty');
    const salesListEl = document.getElementById('sales-list');
    const salesEmptyEl = document.getElementById('sales-empty');
    const tradeLogListEl = document.getElementById('tradelog-list');
    const tradeLogEmptyEl = document.getElementById('tradelog-empty');
    const tradeLogSymbolBarEl = document.getElementById('tradelog-symbol-filter-bar');
    const tradeLogSymbolLabelEl = document.getElementById('tradelog-symbol-filter-label');
    const clearTradeLogSymbolBtn = document.getElementById('clear-tradelog-symbol-btn');

    const sellStockModal = document.getElementById('sell-stock-modal');
    const closeSellModalBtn = document.getElementById('close-sell-modal-btn');
    const sellStockSummaryEl = document.getElementById('sell-stock-summary');
    const sellStockForm = document.getElementById('sell-stock-form');
    const sellSharesInput = document.getElementById('sell-shares-input');
    const sellPriceInput = document.getElementById('sell-price-input');
    const sellCurrLabelEl = document.getElementById('sell-curr-label');
    const sellDestinationSelect = document.getElementById('sell-destination-select');
    const sellPreviewPlEl = document.getElementById('sell-preview-pl');
    const sellErrorEl = document.getElementById('sell-error');

    const summaryPeriodWrapEl = document.getElementById('summary-period-wrap');
    const summaryPeriodSelect = document.getElementById('summary-period-select');
    const storyPeriodBadgeEl = document.getElementById('story-period-badge');
    const moneyStoryTextEl = document.getElementById('money-story-text');
    const barSpentEl = document.getElementById('bar-spent');
    const barSavedEl = document.getElementById('bar-saved');
    const barInvestedEl = document.getElementById('bar-invested');
    const periodEarnedEl = document.getElementById('period-earned');
    const periodSpentEl = document.getElementById('period-spent');
    const periodSavedEl = document.getElementById('period-saved');
    const periodInvestedEl = document.getElementById('period-invested');
    const netWorthTotalEl = document.getElementById('net-worth-total');
    const nwSalaryEl = document.getElementById('nw-salary');
    const nwSavingsEl = document.getElementById('nw-savings');
    const nwPkEl = document.getElementById('nw-pk');
    const nwPkPkrEl = document.getElementById('nw-pk-pkr');
    const nwStocksEl = document.getElementById('nw-stocks');
    const nwStocksPlEl = document.getElementById('nw-stocks-pl');
    const nwGoldEl = document.getElementById('nw-gold');
    const nwGoldGEl = document.getElementById('nw-gold-g');
    const nwOtherEl = document.getElementById('nw-other');
    const nwCcDueEl = document.getElementById('nw-cc-due');
    const summaryPayBreakdownEl = document.getElementById('summary-pay-breakdown');
    const summaryYearlyTableEl = document.getElementById('summary-yearly-table');
    const summaryIncomeLabelEl = document.getElementById('summary-income-label');
    const summarySpendLabelEl = document.getElementById('summary-spend-label');
    const summaryIncomeBreakdownEl = document.getElementById('summary-income-breakdown');
    const summarySpendBreakdownEl = document.getElementById('summary-spend-breakdown');
    const summaryQuickpickBreakdownEl = document.getElementById('summary-quickpick-breakdown');
    const summaryQpTotalEl = document.getElementById('summary-qp-total');
    const summaryQpLabelEl = document.getElementById('summary-qp-label');
    const summaryCcPaymentsEl = document.getElementById('summary-cc-payments');

    const toastEl = document.getElementById('toast');
    const toastMessageEl = document.getElementById('toast-message');
    const undoBtn = document.getElementById('undo-btn');

    const shortcutModal = document.getElementById('shortcut-modal');
    const openShortcutGuideBtn = document.getElementById('open-shortcut-guide-btn');
    const closeShortcutModalBtn = document.getElementById('close-shortcut-modal-btn');
    const closeShortcutModalDone = document.getElementById('close-shortcut-modal-done');

    const categoriesModal = document.getElementById('categories-modal');
    const openCategoriesModalBtn = document.getElementById('open-categories-modal-btn');
    const closeCategoriesModalBtn = document.getElementById('close-categories-modal-btn');
    const closeCategoriesModalDone = document.getElementById('close-categories-modal-done');
    const addCategoryForm = document.getElementById('add-category-form');
    const newCatNameInput = document.getElementById('new-cat-name');
    const newCatSubitemsInput = document.getElementById('new-cat-subitems');
    const newCatIconPickerEl = document.getElementById('new-cat-icon-picker');
    const catModalErrorEl = document.getElementById('cat-modal-error');
    const manageCategoriesListEl = document.getElementById('manage-categories-list');

    const backupModal = document.getElementById('backup-modal') || document.getElementById('win-backup');
    const openBackupModalBtn = document.getElementById('open-backup-modal-btn');
    const summaryOpenBackupBtn = document.getElementById('summary-open-backup-btn');
    const closeBackupModalBtn = document.getElementById('close-backup-modal-btn');
    const closeBackupModalDone = document.getElementById('close-backup-modal-done');
    const modalExportExcelBtn = document.getElementById('modal-export-excel-btn');
    const modalCopySheetsBtn = document.getElementById('modal-copy-sheets-btn');
    const summaryExportExcelBtn = document.getElementById('summary-export-excel-btn');
    const summaryCopySheetsBtn = document.getElementById('summary-copy-sheets-btn');
    const summaryAutoBackupBadge = document.getElementById('summary-autobackup-badge');
    const autoBackupToggle = document.getElementById('autobackup-toggle');
    const autoBackupToggleLabel = document.getElementById('autobackup-toggle-label');
    const lastBackupInfoEl = document.getElementById('last-backup-info');
    const snapshotsListEl = document.getElementById('snapshots-list');
    const downloadJsonBtn = document.getElementById('download-json-btn');
    const restoreJsonInput = document.getElementById('restore-json-input');
    const backupModalStatusEl = document.getElementById('backup-modal-status');

    const tabPanels = {
      spend: document.getElementById('tab-spend'),
      money: document.getElementById('tab-money'),
      invest: document.getElementById('tab-invest'),
      summary: document.getElementById('tab-summary')
    };

    // --- Helpers ---
    function formatQAR(value, decimals = 2) {
      const num = Number(value) || 0;
      const sign = num < 0 ? '-' : '';
      const base = getBaseCurrency();
      return sign + base + ' ' + Math.abs(num).toLocaleString('en-US', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }

    function formatTime(date) {
      return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    }

    function formatShortDate(iso) {
      if (!iso) return '';
      const parts = iso.split('-');
      if (parts.length !== 3) return iso;
      const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
      return dt.toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' });
    }

    function formatMonthLabel(ym) {
      const parts = ym.split('-');
      if (parts.length !== 2) return ym;
      const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, 1);
      return dt.toLocaleDateString([], { month: 'long', year: 'numeric' });
    }

    function convertToQAR(amount, currency) {
      const base = getBaseCurrency();
      const code = (currency || base).toUpperCase();
      if (code === base) return Number(Number(amount).toFixed(2));
      const rate = fxToQar[code] || 1;
      return Number((Number(amount) * rate).toFixed(2));
    }

    function getCurrentCcBillDue() {
      return computeCcBillDue(state.expenses, state.ccPayments);
    }

    function showToast(message, showUndo = true) {
      toastMessageEl.textContent = message;
      undoBtn.classList.toggle('hidden', !showUndo);
      toastEl.classList.remove('opacity-0', 'pointer-events-none');
      toastEl.classList.add('opacity-100');

      if (toastTimer) clearTimeout(toastTimer);
      toastTimer = setTimeout(() => {
        toastEl.classList.add('opacity-0', 'pointer-events-none');
        toastEl.classList.remove('opacity-100');
      }, String(message || '').length > 45 ? 5200 : 3800);
    }

    function showSmsFeedback(type, message) {
      smsFeedbackEl.textContent = message;
      smsFeedbackEl.classList.remove(
        'hidden',
        'bg-emerald-50', 'text-emerald-700', 'border', 'border-emerald-200',
        'bg-amber-50', 'text-amber-800', 'border-amber-200',
        'bg-rose-50', 'text-rose-700', 'border-rose-200'
      );

      if (type === 'success') {
        smsFeedbackEl.classList.add('bg-emerald-50', 'text-emerald-700', 'border', 'border-emerald-200');
      } else if (type === 'ignored') {
        smsFeedbackEl.classList.add('bg-amber-50', 'text-amber-800', 'border', 'border-amber-200');
      } else {
        smsFeedbackEl.classList.add('bg-rose-50', 'text-rose-700', 'border', 'border-rose-200');
      }
    }

    function getManualRatesStore() {
      try {
        const raw = localStorage.getItem(MANUAL_RATES_KEY);
        return raw ? JSON.parse(raw) : {};
      } catch (e) { return {}; }
    }

    function getManualRatesForBase(base = getBaseCurrency()) {
      const store = getManualRatesStore();
      return (store && store[base]) ? store[base] : null;
    }

    function recordRatesTimestamp(field) {
      try {
        const base = getBaseCurrency();
        const raw = localStorage.getItem(RATES_TS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        if (!map[base]) map[base] = {};
        map[base][field] = Date.now();
        localStorage.setItem(RATES_TS_KEY, JSON.stringify(map));
      } catch (e) {}
    }

    function getRatesTimestampText() {
      try {
        const base = getBaseCurrency();
        const manual = getManualRatesForBase(base);
        if (manual && (manual.gold24 || manual.silver || manual.usd || manual.remitRate)) {
          return 'Manual override active';
        }
        const raw = localStorage.getItem(RATES_TS_KEY);
        const map = raw ? JSON.parse(raw) : {};
        const entry = map[base] || {};
        const ts = entry.metalTs || entry.fxTs;
        if (!ts) return 'Saved default rates';
        return new Date(ts).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
      } catch (e) { return '--'; }
    }

    function updateRatesUpdatedLabels() {
      const tsText = getRatesTimestampText();
      const zLbl = document.getElementById('zakat-rates-updated-label');
      if (zLbl) zLbl.textContent = `Rates updated: ${tsText}`;
      if (typeof renderRemitInsights === 'function') renderRemitInsights();
    }

    function applyManualRatesToRuntime() {
      const base = getBaseCurrency();
      const manual = getManualRatesForBase(base);
      if (!manual) return;
      if (Number(manual.usd) > 0) fxToQar.USD = Number(manual.usd);
      const rCode = getRemitMeta().code;
      if (rCode !== 'NONE' && Number(manual.remitRate) > 0) {
        fxToQar[rCode] = Number((1 / Number(manual.remitRate)).toFixed(6));
      }
      if (Number(manual.gold24) > 0) {
        const g24 = Number(manual.gold24);
        goldRates['24K'] = Number(g24.toFixed(2));
        goldRates['22K'] = Number((g24 * (22 / 24)).toFixed(2));
        goldRates['18K'] = Number((g24 * (18 / 24)).toFixed(2));
        goldRates.source = `Manual override (${base})`;
      }
      if (Number(manual.silver) > 0) {
        goldRates['XAG'] = Number(manual.silver);
        const sEl = document.getElementById('rate-silver-g');
        if (sEl) sEl.textContent = `${base} ${Number(manual.silver).toFixed(2)}`;
      }
    }

    // --- Live Exchange Rates & Gold Fetch ---
    async function fetchLiveFxRates(force = false) {
      const base = getBaseCurrency();
      fxToQar = buildDefaultFxForBase(base);
      const cacheKey = `${FX_CACHE_KEY}_${base}`;
      const rCode = getRemitMeta().code;
      if (!force) {
        try {
          const cached = localStorage.getItem(cacheKey);
          if (cached) {
            const parsed = JSON.parse(cached);
            if (parsed && parsed.rates && Date.now() - parsed.ts < 12 * 3600 * 1000) {
              fxToQar = { ...fxToQar, ...parsed.rates };
              applyManualRatesToRuntime();
              if (fxStatusPill) fxStatusPill.textContent = `Live ${base} exchange rates`;
              updateFxPreview();
              updateRatesUpdatedLabels();
              return;
            }
          }
        } catch (e) {}
      }

      try {
        const res = await fetch(`https://open.er-api.com/v6/latest/${base}`);
        if (!res.ok) throw new Error('Exchange rate fetch failed');
        const data = await res.json();
        if (data && data.result === 'success' && data.rates) {
          const updated = {};
          updated[base] = 1;
          ['USD', 'EUR', 'GBP', 'QAR', 'AED', 'SAR', 'KWD', 'OMR', 'BHD', 'INR', 'BDT', 'PKR', 'EGP', 'PHP', 'NPR', 'LKR', 'YER', 'SDG', 'JOD', 'IDR', 'MYR', 'TRY', 'ZAR', 'CAD', 'AUD', 'SGD', 'HKD'].forEach((code) => {
            if (data.rates[code] && data.rates[code] > 0) {
              updated[code] = code === base ? 1 : Number((1 / data.rates[code]).toFixed(5));
            }
          });
          fxToQar = { ...fxToQar, ...updated };
          if (rCode !== 'NONE' && fxToQar[rCode] > 0 && window.MizanExtras && window.MizanExtras.recordFxHistory) {
            window.MizanExtras.recordFxHistory(base, rCode, 1 / fxToQar[rCode]);
          }
          recordRatesTimestamp('fxTs');
          applyManualRatesToRuntime();
          if (fxStatusPill) fxStatusPill.textContent = `Live ${base} exchange rates`;
          try {
            localStorage.setItem(cacheKey, JSON.stringify({ ts: Date.now(), rates: updated }));
          } catch (e) {}
          updateFxPreview();
          updateRatesUpdatedLabels();
          render();
        }
      } catch (e) {
        applyManualRatesToRuntime();
        if (fxStatusPill) fxStatusPill.textContent = `Saved ${base} rates (offline)`;
        updateRatesUpdatedLabels();
      }
    }

    function loadCachedGoldRates() {
      const base = getBaseCurrency();
      try {
        const raw = localStorage.getItem(`${GOLD_CACHE_KEY}_${base}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && parsed.rates && parsed.rates['24K'] > 0) {
            goldRates = parsed.rates;
            applyManualRatesToRuntime();
            return true;
          }
        }
      } catch (e) {}
      applyManualRatesToRuntime();
      return false;
    }

    async function fetchLiveGoldPrice(isManual = false) {
      if (isManual && refreshGoldBtn) {
        refreshGoldBtn.textContent = 'Updating...';
        refreshGoldBtn.disabled = true;
      }
      const baseMeta = getBaseMeta();
      const usdToBase = fxToQar.USD || baseMeta.usdRate;
      let usdPerOz = 0;

      // Primary live feed
      try {
        const controller = new AbortController();
        const t = setTimeout(() => controller.abort(), 4500);
        const response = await fetch('https://api.gold-api.com/price/XAU', { cache: 'no-store', signal: controller.signal });
        clearTimeout(t);
        if (response.ok) {
          const data = await response.json();
          const px = Number(data && data.price);
          if (px > 0) usdPerOz = px;
        }
      } catch (e) {}

      // Fallback live feed (COMEX Gold Futures) if primary stalled
      if (!(usdPerOz > 0) && typeof fetchLiveStockQuote === 'function') {
        try {
          const q = await fetchLiveStockQuote('GC=F');
          if (q && q.price > 0) usdPerOz = Number(q.price);
        } catch (e) {}
      }

      try {
        if (!(usdPerOz > 0)) throw new Error('All live gold feeds unavailable');

        const base24k = (usdPerOz / TROY_OZ_TO_GRAMS) * usdToBase;
        goldRates = {
          '24K': Number(base24k.toFixed(2)),
          '22K': Number((base24k * (22 / 24)).toFixed(2)),
          '18K': Number((base24k * (18 / 24)).toFixed(2)),
          source: `Today's ${baseMeta.code} price • Updated ${formatTime(new Date())}`
        };
        recordRatesTimestamp('metalTs');
        try {
          localStorage.setItem(`${GOLD_CACHE_KEY}_${baseMeta.code}`, JSON.stringify({ ts: Date.now(), rates: goldRates }));
        } catch (e) {}

        Promise.all(['XAG', 'XPT'].map((sym) =>
          fetch(`https://api.gold-api.com/price/${sym}`, { cache: 'no-store' })
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null)
        )).then(([xag, xpt]) => {
          const sEl = document.getElementById('rate-silver-g');
          const pEl = document.getElementById('rate-platinum-g');
          if (xag && Number(xag.price) > 0) {
            const gRate = (Number(xag.price) / TROY_OZ_TO_GRAMS) * usdToBase;
            goldRates['XAG'] = Number(gRate.toFixed(4));
            if (sEl) sEl.textContent = `${baseMeta.code} ${gRate.toFixed(2)}`;
            try {
              localStorage.setItem(`${GOLD_CACHE_KEY}_${baseMeta.code}`, JSON.stringify({ ts: Date.now(), rates: goldRates }));
            } catch (e) {}
          }
          if (pEl && xpt && Number(xpt.price) > 0) {
            const pRate = (Number(xpt.price) / TROY_OZ_TO_GRAMS) * usdToBase;
            pEl.textContent = `${baseMeta.code} ${pRate.toFixed(2)}`;
          }
          applyManualRatesToRuntime();
          updateRatesUpdatedLabels();
        });
        applyManualRatesToRuntime();
        updateRatesUpdatedLabels();
        render();
        if (isManual) showToast(`Live ${baseMeta.code} metal prices updated!`, false);
      } catch (err) {
        if (!loadCachedGoldRates()) {
          goldRates = buildDefaultGoldForBase(getBaseCurrency());
        }
        applyManualRatesToRuntime();
        if (!String(goldRates.source || '').includes('offline') && !String(goldRates.source || '').includes('Manual')) {
          goldRates.source = `${goldRates.source} (saved offline)`;
        }
        updateRatesUpdatedLabels();
        render();
        if (isManual) showToast(`Using saved ${getBaseCurrency()} price (live feed offline)`, false);
      } finally {
        if (refreshGoldBtn) {
          refreshGoldBtn.textContent = 'Refresh';
          refreshGoldBtn.disabled = false;
        }
      }
    }

    // --- Category & Sub-Item UI (Synced Across Whole Workflow) ---
    function syncCategoryDropdowns() {
      const cats = getCategories();

      const prevSmsVal = smsCategorySelect.value || 'auto';
      smsCategorySelect.innerHTML = '<option value="auto">Category: Auto-detect</option>';
      cats.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.icon} ${c.label}`;
        smsCategorySelect.appendChild(opt);
      });
      smsCategorySelect.value = cats.some((c) => c.id === prevSmsVal) ? prevSmsVal : 'auto';

      const prevLastVal = smsLastCategorySelect.value;
      smsLastCategorySelect.innerHTML = '';
      cats.forEach((c) => {
        const opt = document.createElement('option');
        opt.value = c.id;
        opt.textContent = `${c.icon} ${c.label}`;
        smsLastCategorySelect.appendChild(opt);
      });
      if (cats.some((c) => c.id === prevLastVal)) {
        smsLastCategorySelect.value = prevLastVal;
      }
    }

    function renderIconPicker() {
      newCatIconPickerEl.innerHTML = '';
      CATEGORY_ICONS.forEach((icon) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const active = icon === selectedNewCatIcon;
        btn.className = active
          ? 'w-8 h-8 rounded-lg bg-blue-600 text-base flex items-center justify-center ring-2 ring-blue-300'
          : 'w-8 h-8 rounded-lg bg-slate-100 hover:bg-slate-200 text-base flex items-center justify-center';
        btn.textContent = icon;
        btn.addEventListener('click', () => {
          selectedNewCatIcon = icon;
          renderIconPicker();
        });
        newCatIconPickerEl.appendChild(btn);
      });
    }

    let editingCatId = null;

    function updateCategory(oldId, newName, newIcon, newSubItemsRaw) {
      const cleanName = (newName || '').trim();
      if (!cleanName) {
        catModalErrorEl.textContent = 'Category name cannot be empty.';
        catModalErrorEl.classList.remove('hidden');
        return false;
      }
      const duplicate = getCategories().some(
        (c) => c.id !== oldId && c.id.toLowerCase() === cleanName.toLowerCase()
      );
      if (duplicate) {
        catModalErrorEl.textContent = 'Another category already has that name.';
        catModalErrorEl.classList.remove('hidden');
        return false;
      }
      const target = state.categories.find((c) => c.id === oldId);
      if (!target) return false;

      const subItems = (newSubItemsRaw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 12);

      target.id = cleanName;
      target.label = cleanName;
      target.icon = newIcon || target.icon || '💵';
      target.subItems = subItems;

      if (oldId !== cleanName) {
        state.expenses.forEach((exp) => {
          if (exp.category === oldId) exp.category = cleanName;
        });
        if (selectedCategory === oldId) selectedCategory = cleanName;
      }

      editingCatId = null;
      catModalErrorEl.classList.add('hidden');
      saveState();
      renderCategorySelector();
      syncCategoryDropdowns();
      renderManageCategoriesList();
      render();
      showToast(`Updated category ${target.icon} ${cleanName}`, false);
      return true;
    }

    function renderManageCategoriesList() {
      const cats = getCategories();
      manageCategoriesListEl.innerHTML = '';
      cats.forEach((cat) => {
        const li = document.createElement('li');
        li.className = 'py-2.5 flex flex-col gap-2';

        if (editingCatId === cat.id) {
          let draftIcon = cat.icon || '💵';
          const editBox = document.createElement('div');
          editBox.className = 'bg-slate-50 border border-blue-200 rounded-xl p-2.5 flex flex-col gap-2';

          const iconRow = document.createElement('div');
          iconRow.className = 'flex flex-wrap gap-1';
          const renderEditIcons = () => {
            iconRow.innerHTML = '';
            CATEGORY_ICONS.forEach((ic) => {
              const ib = document.createElement('button');
              ib.type = 'button';
              ib.className = ic === draftIcon
                ? 'w-7 h-7 rounded-lg bg-blue-600 text-sm flex items-center justify-center ring-2 ring-blue-300'
                : 'w-7 h-7 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 text-sm flex items-center justify-center';
              ib.textContent = ic;
              ib.addEventListener('click', () => {
                draftIcon = ic;
                renderEditIcons();
              });
              iconRow.appendChild(ib);
            });
          };
          renderEditIcons();

          const nameInput = document.createElement('input');
          nameInput.type = 'text';
          nameInput.maxLength = 28;
          nameInput.value = cat.label;
          nameInput.placeholder = 'Category name';
          nameInput.className = 'w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500';

          const picksInput = document.createElement('input');
          picksInput.type = 'text';
          picksInput.maxLength = 160;
          picksInput.value = (cat.subItems || []).join(', ');
          picksInput.placeholder = 'Quick picks (comma separated, e.g. Carrefour, Lulu, Milk)';
          picksInput.className = 'w-full px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500';

          const btnRow = document.createElement('div');
          btnRow.className = 'flex items-center justify-end gap-1.5';

          const cancelBtn = document.createElement('button');
          cancelBtn.type = 'button';
          cancelBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-semibold text-slate-500 hover:bg-slate-200 transition';
          cancelBtn.textContent = 'Cancel';
          cancelBtn.addEventListener('click', () => {
            editingCatId = null;
            catModalErrorEl.classList.add('hidden');
            renderManageCategoriesList();
          });

          const saveBtn = document.createElement('button');
          saveBtn.type = 'button';
          saveBtn.className = 'px-3 py-1 rounded-lg text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 transition';
          saveBtn.textContent = 'Save';
          saveBtn.addEventListener('click', () => {
            updateCategory(cat.id, nameInput.value, draftIcon, picksInput.value);
          });

          btnRow.appendChild(cancelBtn);
          btnRow.appendChild(saveBtn);

          editBox.appendChild(iconRow);
          editBox.appendChild(nameInput);
          editBox.appendChild(picksInput);
          editBox.appendChild(btnRow);
          li.appendChild(editBox);
          manageCategoriesListEl.appendChild(li);
          return;
        }

        const topRow = document.createElement('div');
        topRow.className = 'flex items-center justify-between gap-2';

        const left = document.createElement('div');
        left.className = 'flex items-center gap-2.5 min-w-0';

        const iconSpan = document.createElement('span');
        iconSpan.className = 'w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-sm shrink-0';
        iconSpan.textContent = cat.icon;

        const textWrap = document.createElement('div');
        textWrap.className = 'min-w-0';

        const nameEl = document.createElement('p');
        nameEl.className = 'text-xs font-semibold text-slate-800 truncate';
        nameEl.textContent = cat.label;
        textWrap.appendChild(nameEl);

        if (cat.subItems && cat.subItems.length > 0) {
          const subEl = document.createElement('p');
          subEl.className = 'text-xs text-slate-500 truncate';
          subEl.textContent = cat.subItems.join(', ');
          textWrap.appendChild(subEl);
        }

        left.appendChild(iconSpan);
        left.appendChild(textWrap);

        const actions = document.createElement('div');
        actions.className = 'flex items-center gap-1.5 shrink-0';

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.setAttribute('aria-label', `Edit category ${cat.label}`);
        editBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 transition';
        editBtn.textContent = 'Edit';
        editBtn.addEventListener('click', () => {
          editingCatId = cat.id;
          catModalErrorEl.classList.add('hidden');
          renderManageCategoriesList();
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', `Delete category ${cat.label}`);
        delBtn.className = 'px-2.5 py-1 rounded-lg text-xs font-semibold text-rose-600 bg-rose-50 hover:bg-rose-100 transition';
        delBtn.textContent = 'Delete';
        delBtn.addEventListener('click', () => deleteCategory(cat.id));

        actions.appendChild(editBtn);
        actions.appendChild(delBtn);

        topRow.appendChild(left);
        topRow.appendChild(actions);
        li.appendChild(topRow);
        manageCategoriesListEl.appendChild(li);
      });
    }

    function addCategory(name, icon, subItemsRaw) {
      const cleanName = (name || '').trim();
      if (!cleanName) {
        catModalErrorEl.textContent = 'Enter a category name first.';
        catModalErrorEl.classList.remove('hidden');
        return false;
      }
      const exists = getCategories().some((c) => c.id.toLowerCase() === cleanName.toLowerCase());
      if (exists) {
        catModalErrorEl.textContent = 'That category already exists.';
        catModalErrorEl.classList.remove('hidden');
        return false;
      }
      const subItems = (subItemsRaw || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 8);

      state.categories.push({
        id: cleanName,
        label: cleanName,
        icon: icon || '💵',
        subItems
      });
      selectedCategory = cleanName;
      catModalErrorEl.classList.add('hidden');
      saveState();
      renderCategorySelector();
      syncCategoryDropdowns();
      renderManageCategoriesList();
      render();
      showToast(`Added category ${icon} ${cleanName}`, false);
      return true;
    }

    function deleteCategory(catId) {
      if (state.categories.length <= 1) {
        catModalErrorEl.textContent = 'Keep at least one category.';
        catModalErrorEl.classList.remove('hidden');
        return;
      }
      state.categories = state.categories.filter((c) => c.id !== catId);
      if (selectedCategory === catId) {
        selectedCategory = state.categories[0].id;
      }
      catModalErrorEl.classList.add('hidden');
      saveState();
      renderCategorySelector();
      syncCategoryDropdowns();
      renderManageCategoriesList();
      render();
      showToast(`Deleted category ${catId}`, false);
    }

    function openCategoriesModal() {
      catModalErrorEl.classList.add('hidden');
      renderIconPicker();
      renderManageCategoriesList();
      categoriesModal.classList.remove('hidden');
      categoriesModal.classList.add('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalOpen('categories-modal', closeCategoriesModal);
    }

    function closeCategoriesModal(skipHist = false) {
      editingCatId = null;
      categoriesModal.classList.add('hidden');
      categoriesModal.classList.remove('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalClose('categories-modal', skipHist === true);
    }

    function renderCategorySelector() {
      const cats = getCategories();
      if (!cats.some((c) => c.id === selectedCategory)) {
        selectedCategory = cats[0].id;
      }
      categoryPillsEl.innerHTML = '';
      cats.forEach((cat) => {
        const isSelected = cat.id === selectedCategory;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = isSelected
          ? 'px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-blue-600 text-white border border-blue-600 transition active:scale-95 flex items-center gap-1'
          : 'px-2.5 py-1.5 rounded-xl text-xs font-medium bg-slate-100 text-slate-700 border border-transparent hover:bg-slate-200 transition active:scale-95 flex items-center gap-1';
        btn.textContent = `${cat.icon} ${cat.label}`;
        btn.addEventListener('click', () => {
          selectedCategory = cat.id;
          renderCategorySelector();
        });
        categoryPillsEl.appendChild(btn);
      });

      const meta = getCategoryMeta(selectedCategory);
      subitemLabelEl.textContent = `Quick picks (${meta.label})`;
      subitemChipsEl.innerHTML = '';
      const subs = Array.isArray(meta.subItems) ? meta.subItems : [];
      if (subs.length === 0) {
        const emptyHint = document.createElement('span');
        emptyHint.className = 'text-xs text-slate-500 italic';
        emptyHint.textContent = 'No quick picks yet — tap "+ Add" to create one.';
        subitemChipsEl.appendChild(emptyHint);
      } else {
        subs.forEach((sub) => {
          const wrap = document.createElement('div');
          wrap.className = 'inline-flex items-center rounded-lg bg-indigo-50 border border-indigo-100 overflow-hidden';

          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'ps-2.5 pe-1.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition active:scale-95';
          chip.textContent = sub;
          chip.addEventListener('click', () => {
            noteInput.value = sub;
            amountInput.focus();
          });

          const delChip = document.createElement('button');
          delChip.type = 'button';
          delChip.setAttribute('aria-label', `Delete quick pick ${sub}`);
          delChip.className = 'pe-2 ps-1 py-1 text-xs font-bold text-indigo-400 hover:text-rose-600 hover:bg-rose-50 transition';
          delChip.textContent = '×';
          delChip.addEventListener('click', () => deleteQuickPick(selectedCategory, sub));

          wrap.appendChild(chip);
          wrap.appendChild(delChip);
          subitemChipsEl.appendChild(wrap);
        });
      }
    }

    function addQuickPick(catId, label) {
      const clean = (label || '').trim();
      if (!clean) return;
      const cat = state.categories.find((c) => c.id === catId);
      if (!cat) return;
      if (!Array.isArray(cat.subItems)) cat.subItems = [];
      if (cat.subItems.some((s) => s.toLowerCase() === clean.toLowerCase())) {
        showToast(`"${clean}" is already a quick pick`, false);
        return;
      }
      cat.subItems.push(clean);
      saveState();
      renderCategorySelector();
      showToast(`Added quick pick "${clean}" to ${cat.label}`, false);
    }

    function deleteQuickPick(catId, label) {
      const cat = state.categories.find((c) => c.id === catId);
      if (!cat || !Array.isArray(cat.subItems)) return;
      cat.subItems = cat.subItems.filter((s) => s !== label);
      saveState();
      renderCategorySelector();
      showToast(`Removed quick pick "${label}"`, false);
    }

    function updateExpenseItem(expenseId, newLabel, newAmount, newDateISO, newPayMethod) {
      const clean = (newLabel || '').trim();
      const amt = parseNum(newAmount);
      const target = state.expenses.find((e) => e.id === expenseId);
      editingExpenseId = null;
      if (!target) {
        render();
        return;
      }
      if (clean) target.label = clean;
      if (!Number.isNaN(amt) && amt > 0) {
        target.amount = Number(amt.toFixed(2));
        target.origCurrency = getBaseCurrency();
        target.origAmount = target.amount;
      }
      if (newDateISO && /^\d{4}-\d{2}-\d{2}$/.test(newDateISO)) {
        target.dateISO = newDateISO;
        target.date = formatShortDate(newDateISO);
      }
      if (newPayMethod && ['debit', 'savings', 'credit', 'pakistan'].includes(newPayMethod)) {
        target.paymentMethod = newPayMethod;
      }
      saveState();
      render();
      showToast(`Updated "${target.label}" (${formatQAR(target.amount)})`, false);
    }

    function updateFxPreview() {
      const currency = currencySelect.value;
      const rawAmount = parseNum(amountInput.value);
      if (currency === getBaseCurrency()) {
        fxPreviewEl.classList.add('hidden');
        return;
      }
      const rate = fxToQar[currency] || 1;
      const converted = !Number.isNaN(rawAmount) && rawAmount > 0 ? rawAmount * rate : 0;
      const targetWord = selectedPayMethod === 'credit' ? 'Will add to Card Bill:' : 'Will deduct:';
      fxPreviewTextEl.textContent = converted > 0
        ? `${targetWord} ${formatQAR(converted)}`
        : `Auto-converts ${currency} to ${getBaseCurrency()}`;
      fxPreviewRateEl.textContent = `1 ${currency} = ${rate.toFixed(rate < 0.2 ? 4 : 2)} ${getBaseCurrency()}`;
      fxPreviewEl.classList.remove('hidden');
    }

    // --- Bank SMS Debit/Credit Parser ---
    function guessCategoryFromText(text) {
      const lower = (text || '').toLowerCase();
      const cats = getCategories();
      const hasCat = (id) => cats.some((c) => c.id === id);

      for (const c of cats) {
        if (lower.includes(c.label.toLowerCase())) return c.id;
        if (Array.isArray(c.subItems)) {
          for (const sub of c.subItems) {
            if (sub && lower.includes(sub.toLowerCase())) return c.id;
          }
        }
      }
      if (/rent|landlord|apartment|villa/.test(lower)) return hasCat('Rent & Housing') ? 'Rent & Housing' : cats[0].id;
      if (/xbox|netflix|youtube|prime|adobe|spotify|icloud|apple\.com\/bill|subscription/.test(lower)) return hasCat('Subscriptions') ? 'Subscriptions' : cats[0].id;
      if (/carrefour|lulu|monoprix|grocery|market|supermarket|al meera|mart/.test(lower)) return hasCat('Grocery') ? 'Grocery' : cats[0].id;
      if (/uber|careem|karwa|taxi|fuel|petrol|woqod|shell|parking|garage|tire|service/.test(lower)) return hasCat('Car & Transport') ? 'Car & Transport' : cats[0].id;
      if (/temu|zara|hm|h&m|nike|adidas|jarir|electronics|clothing|mall|amazon|noon/.test(lower)) return hasCat('Shopping') ? 'Shopping' : cats[0].id;
      if (/gift|flower|bouquet/.test(lower)) return hasCat('Travel & Gifts') ? 'Travel & Gifts' : cats[0].id;
      return hasCat('Dine Out') ? 'Dine Out' : cats[0].id;
    }

    function parseBankSms(rawText) {
      const baseCurr = getBaseCurrency();
      const parsed = (window.MizanExtras && typeof window.MizanExtras.parseBankSmsAdvanced === 'function')
        ? window.MizanExtras.parseBankSmsAdvanced(rawText, baseCurr)
        : null;
      if (!parsed) {
        return { ok: false, type: 'error', reason: 'SMS parser helper unavailable.' };
      }
      if (!parsed.ok) return parsed;

      const category = guessCategoryFromText(`${parsed.bank || ''} ${parsed.merchant || ''} ${rawText}`);
      const meta = getCategoryMeta(category);
      const amountQAR = convertToQAR(parsed.originalAmount, parsed.originalCurrency);

      return {
        ok: true,
        rawText: String(rawText || '').trim(),
        amountQAR,
        originalAmount: parsed.originalAmount,
        originalCurrency: parsed.originalCurrency,
        paymentMethod: parsed.paymentMethod,
        category,
        label: parsed.label,
        bank: parsed.bank,
        icon: meta.icon
      };
    }

    // --- Core Actions ---
    function addExpense({ label, amountQAR, originalAmount, originalCurrency, category, icon, paymentMethod = 'debit', source = 'manual', dateISO, splits = null, receiptDataUrl = '', member = '' }) {
      const catMeta = getCategoryMeta(category);
      const cleanSplits = Array.isArray(splits) && splits.length > 0
        ? splits.filter((s) => s && s.category && Number(s.amount) > 0).map((s) => ({
            category: s.category,
            amount: Number(Number(s.amount).toFixed(2)),
            note: String(s.note || '').trim()
          }))
        : null;
      const defaultMember = (state.household && state.household.members && state.household.members[0]) || 'Me';
      const expense = {
        id: Date.now() + Math.random(),
        label: label || catMeta.label,
        category: cleanSplits ? cleanSplits[0].category : catMeta.id,
        paymentMethod,
        amount: Number(amountQAR),
        originalAmount: originalAmount ? Number(originalAmount) : Number(amountQAR),
        originalCurrency: originalCurrency || getBaseCurrency(),
        icon: icon || catMeta.icon,
        time: formatTime(new Date()),
        dateISO: dateISO || getTodayISO(),
        source,
        member: member || defaultMember,
        ...(cleanSplits ? { splits: cleanSplits } : {}),
        ...(receiptDataUrl ? { receiptDataUrl } : {})
      };
      state.expenses.unshift(expense);
      lastAction = { list: 'expenses', id: expense.id };
      saveState();
      render();
      const suffix = paymentMethod === 'credit'
        ? ' (added to Card Bill)'
        : (paymentMethod === 'savings' ? ' (from Cash Savings)' : (paymentMethod === 'pakistan' ? ' (from Home Account)' : ''));
      showToast(`Spent ${formatQAR(expense.amount)} • ${expense.label}${suffix}`);
      return expense;
    }

    function updateExpenseCategory(expenseId, newCategory) {
      const target = state.expenses.find((e) => e.id === expenseId);
      if (!target) return;
      const meta = getCategoryMeta(newCategory);
      target.category = meta.id;
      target.icon = meta.icon;
      saveState();
      render();
      showToast(`Category updated to ${meta.icon} ${meta.label}`, false);
    }

    function addCcPayment(amount, dateISO, source = 'salary') {
      const dISO = (dateISO && /^\d{4}-\d{2}-\d{2}$/.test(dateISO)) ? dateISO : getTodayISO();
      const src = source === 'savings' ? 'savings' : 'salary';
      const entry = {
        id: Date.now() + Math.random(),
        amount: Number(Number(amount).toFixed(2)),
        source: src,
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.ccPayments.unshift(entry);
      lastAction = { list: 'ccPayments', id: entry.id };
      saveState();
      render();
      const srcLabel = src === 'savings' ? 'Cash Savings' : 'Salary';
      showToast(`Paid ${formatQAR(entry.amount)} Credit Card bill from ${srcLabel}`);
    }

    function updateCcPayment(paymentId, newAmount, newDateISO, newSource) {
      const target = state.ccPayments.find((p) => p.id === paymentId);
      editingCcPaymentId = null;
      if (!target) { render(); return; }
      const amt = parseNum(newAmount);
      if (!Number.isNaN(amt) && amt > 0) target.amount = Number(amt.toFixed(2));
      if (newDateISO && /^\d{4}-\d{2}-\d{2}$/.test(newDateISO)) {
        target.dateISO = newDateISO;
        target.date = formatShortDate(newDateISO);
      }
      if (newSource === 'savings' || newSource === 'salary') {
        target.source = newSource;
      }
      saveState();
      render();
      showToast(`Updated card payment (${formatQAR(target.amount)})`, false);
    }

    function addPkTransfer(amountQAR, note, fundingSource = 'salary', purpose = 'Both', exactPKR = null) {
      const dISO = getTodayISO();
      const rCode = getRemitMeta().code;
      const pkrRate = fxToQar[rCode] || 0.0129;
      const approxPkr = exactPKR !== null && exactPKR > 0 ? Math.round(exactPKR) : Math.round(Number(amountQAR) / pkrRate);
      const entry = {
        id: Date.now() + Math.random(),
        amountQAR: Number(Number(amountQAR).toFixed(2)),
        approxPKR: approxPkr,
        fundingSource,
        fromSalary: fundingSource === 'salary',
        purpose,
        label: note || purpose,
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.pkTransfers.unshift(entry);
      lastAction = { list: 'pkTransfers', id: entry.id };
      saveState();
      render();
      const srcTxt = fundingSource === 'salary'
        ? `from ${getBaseMeta().country} Salary`
        : (fundingSource === 'savings' ? 'from Cash Savings' : '(Existing)');
      showToast(`Added ${formatQAR(entry.amountQAR)} to Home Account ${srcTxt}`);
    }

    function addIncome(type, amount, note, dateISO) {
      const label = note || (type === 'salary' ? 'Monthly Salary' : 'Bonus');
      const dISO = dateISO || getTodayISO();
      const entry = {
        id: Date.now() + Math.random(),
        type,
        label,
        amount: Number(amount),
        icon: type === 'salary' ? '💼' : '🎉',
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.incomes.unshift(entry);
      lastAction = { list: 'incomes', id: entry.id };
      saveState();
      render();
      showToast(`Added ${formatQAR(entry.amount)} (${entry.label})`);
    }

    function addSavingsTransfer(amount, note, dateISO, deductFromSalary = true) {
      const dISO = dateISO || getTodayISO();
      const defaultLabel = deductFromSalary ? 'Monthly Savings' : 'Existing Savings';
      const entry = {
        id: Date.now() + Math.random(),
        label: note || defaultLabel,
        amount: Number(amount),
        deductFromSalary: Boolean(deductFromSalary),
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.savingsTransfers.unshift(entry);
      lastAction = { list: 'savingsTransfers', id: entry.id };
      saveState();
      render();
      const msg = deductFromSalary
        ? `Moved ${formatQAR(entry.amount)} from Salary to Savings`
        : `Added ${formatQAR(entry.amount)} Existing Savings`;
      showToast(msg);
    }

    const COMMODITY_META = {
      '24K':  { label: '24K Pure Gold', unit: 'g',     spotApi: 'XAU', isGold: true,  defaultFee: 2 },
      '22K':  { label: '22K Gold',      unit: 'g',     spotApi: 'XAU', isGold: true,  defaultFee: 0 },
      '18K':  { label: '18K Gold',      unit: 'g',     spotApi: 'XAU', isGold: true,  defaultFee: 0 },
      'XAG':  { label: 'Silver',        unit: 'g',     spotApi: 'XAG', isGold: false, defaultFee: 0 },
      'XPT':  { label: 'Platinum',      unit: 'g',     spotApi: 'XPT', isGold: false, defaultFee: 0 },
      'XPD':  { label: 'Palladium',     unit: 'g',     spotApi: 'XPD', isGold: false, defaultFee: 0 },
      'HG':   { label: 'Copper',        unit: 'g',     spotApi: 'HG',  isGold: false, defaultFee: 0 },
      'CL=F': { label: 'WTI Crude Oil', unit: 'bbl',   spotApi: null,  isGold: false, defaultFee: 0 },
      'BZ=F': { label: 'Brent Crude',   unit: 'bbl',   spotApi: null,  isGold: false, defaultFee: 0 },
      'NG=F': { label: 'Natural Gas',   unit: 'MMBtu', spotApi: null,  isGold: false, defaultFee: 0 },
      'ZW=F': { label: 'Wheat',         unit: 'bu',    spotApi: null,  isGold: false, defaultFee: 0 },
      'ZC=F': { label: 'Corn',          unit: 'bu',    spotApi: null,  isGold: false, defaultFee: 0 },
      'ZS=F': { label: 'Soybeans',      unit: 'bu',    spotApi: null,  isGold: false, defaultFee: 0 },
      'KC=F': { label: 'Coffee',        unit: 'lb',    spotApi: null,  isGold: false, defaultFee: 0 }
    };

    function getCommodityUnitRateBase(code) {
      if (goldRates[code] && goldRates[code] > 0) return Number(goldRates[code]);
      const baseUsd = (GCC_CURRENCIES[getBaseCurrency()] && GCC_CURRENCIES[getBaseCurrency()].usdRate) || 3.64;
      const fallbackUsd = {
        'XAG': 32.5 / TROY_OZ_TO_GRAMS,
        'XPT': 980.0 / TROY_OZ_TO_GRAMS,
        'XPD': 1020.0 / TROY_OZ_TO_GRAMS,
        'HG':  4.35 / 453.59237,
        'CL=F': 71.50,
        'BZ=F': 75.20,
        'NG=F': 3.10,
        'ZW=F': 5.60,
        'ZC=F': 4.35,
        'ZS=F': 10.15,
        'KC=F': 2.65
      };
      return Number(((fallbackUsd[code] || 1) * baseUsd).toFixed(4));
    }

    async function fetchCommodityLiveRateBase(code) {
      const meta = COMMODITY_META[code];
      if (!meta) return null;
      if (meta.isGold) {
        await fetchLiveGoldPrice(false);
        return goldRates[code] || null;
      }
      const baseUsd = (GCC_CURRENCIES[getBaseCurrency()] && GCC_CURRENCIES[getBaseCurrency()].usdRate) || 3.64;
      if (meta.spotApi) {
        try {
          const res = await fetch(`https://api.gold-api.com/price/${encodeURIComponent(meta.spotApi)}`, { cache: 'no-store' });
          if (res.ok) {
            const d = await res.json();
            const usdPx = Number(d?.price || 0);
            if (usdPx > 0) {
              const perUnit = meta.unit === 'g' ? (usdPx / TROY_OZ_TO_GRAMS) * baseUsd : usdPx * baseUsd;
              goldRates[code] = Number(perUnit.toFixed(perUnit < 1 ? 6 : 2));
              return goldRates[code];
            }
          }
        } catch (e) {}
      }
      const quote = await fetchLiveStockQuote(code);
      if (quote && quote.price > 0) {
        const fx = quote.currency === getBaseCurrency() ? 1 : (fxToQar[quote.currency] || (baseUsd / 1));
        const val = Number((quote.price * fx).toFixed(4));
        goldRates[code] = val;
        return val;
      }
      return getCommodityUnitRateBase(code);
    }

    function getCountryWeekendOptions(baseCode) {
      const meta = GCC_CURRENCIES[baseCode] || GCC_CURRENCIES.QAR;
      const isSatSun = meta.weekendMode === 'sat_sun';
      if (isSatSun) {
        return {
          defaultMode: 'sat_sun',
          options: [
            { value: 'sat_sun', label: `Pay early on Friday (${meta.country} Sat/Sun weekend)` },
            { value: 'sat_sun_next', label: 'Pay after weekend on Monday' },
            { value: 'none', label: 'Keep exact date (even on weekends)' }
          ]
        };
      }
      return {
        defaultMode: 'fri_sat',
        options: [
          { value: 'fri_sat', label: `Pay early on Thursday (${meta.country} Fri/Sat weekend)` },
          { value: 'fri_sat_next', label: 'Pay after weekend on Sunday' },
          { value: 'none', label: 'Keep exact date (even on weekends)' }
        ]
      };
    }

    function syncWeekendDropdownsForCountry(targetBaseCode = null, preferredMode = null) {
      const baseCode = targetBaseCode || getBaseCurrency();
      const cfg = getCountryWeekendOptions(baseCode);
      const validValues = new Set(cfg.options.map((o) => o.value));

      const populateSelect = (sel, currentVal) => {
        if (!sel) return;
        sel.innerHTML = '';
        cfg.options.forEach((optItem) => {
          const o = document.createElement('option');
          o.value = optItem.value;
          o.textContent = optItem.label;
          sel.appendChild(o);
        });
        if (currentVal && validValues.has(currentVal)) {
          sel.value = currentVal;
        } else {
          sel.value = cfg.defaultMode;
        }
      };

      const cycSelect = document.getElementById('cycle-weekend-select');
      const obSelect = document.getElementById('ob-weekend-select');
      populateSelect(cycSelect, preferredMode || getSalaryCycleConfig().weekendMode);
      populateSelect(obSelect, preferredMode || (cycSelect ? cycSelect.value : cfg.defaultMode));
    }

    function getGoldNetLiveValue(g) {
      const rate = getCommodityUnitRateBase(g.purity) || goldRates['24K'];
      const feePct = typeof g.sellFeePct === 'number'
        ? g.sellFeePct
        : (g.purity === '24K' ? 2 : 0);
      return g.grams * rate * (1 - feePct / 100);
    }

    function addGoldHolding(purity, grams, buyPricePerGram, totalPaid, sellFeePct, note, fundingSource = 'existing', certNumber = '', makingCharges = 0) {
      const dISO = getTodayISO();
      const fee = Number.isNaN(Number(sellFeePct)) ? (purity === '24K' ? 2 : 0) : Math.max(0, Number(sellFeePct));
      const making = purity !== '24K' ? Math.max(0, Number(makingCharges) || 0) : 0;
      const paid = Number(totalPaid) > 0 ? Number(totalPaid) : Number((Number(grams) * Number(buyPricePerGram || goldRates[purity]) + making).toFixed(2));
      const perGram = Number(buyPricePerGram) > 0 ? Number(buyPricePerGram) : Number((Math.max(0, paid - making) / Number(grams)).toFixed(2));
      const entry = {
        id: Date.now() + Math.random(),
        purity,
        grams: Number(grams),
        buyPricePerGram: perGram,
        makingCharges: Number(making.toFixed(2)),
        totalPaid: paid,
        sellFeePct: fee,
        certNumber: (certNumber || '').trim(),
        label: note || `${purity} Gold`,
        fundingSource,
        deductFromSalary: fundingSource === 'salary',
        costPaid: fundingSource !== 'existing' ? paid : 0,
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.goldHoldings.unshift(entry);
      lastAction = { list: 'goldHoldings', id: entry.id };
      saveState();
      render();
      showToast(`Added ${entry.grams}g ${entry.purity} Gold${fee > 0 ? ` (${fee}% resale fee)` : ''}`);
    }

    let psxMarketCache = { ts: 0, map: {} };

    async function fetchPsxTerminalMap() {
      if (Date.now() - psxMarketCache.ts < 60000 && Object.keys(psxMarketCache.map).length > 0) {
        return psxMarketCache.map;
      }
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4500);
      try {
        const res = await fetch('https://psxterminal.com/api/market-data?market=REG', { signal: controller.signal });
        clearTimeout(timer);
        if (!res.ok) return null;
        const raw = await res.json();
        const map = {};
        const list = Array.isArray(raw) ? raw : (Array.isArray(raw && raw.data) ? raw.data : (Array.isArray(raw && raw.stocks) ? raw.stocks : null));
        if (list) {
          list.forEach((row) => {
            const sym = String(row.symbol || row.ticker || row.scrip || '').toUpperCase().trim();
            const px = Number(row.price ?? row.last ?? row.current ?? row.close ?? row.ltp ?? 0);
            if (sym && px > 0) map[sym] = px;
          });
        } else if (raw && typeof raw === 'object') {
          const obj = (raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data)) ? raw.data : raw;
          Object.keys(obj).forEach((k) => {
            const v = obj[k];
            const px = typeof v === 'number' ? v : Number(v && (v.price ?? v.last ?? v.current ?? v.close ?? v.ltp ?? 0));
            if (px > 0) map[k.toUpperCase().trim()] = px;
          });
        }
        if (Object.keys(map).length > 0) {
          psxMarketCache = { ts: Date.now(), map };
          return map;
        }
      } catch (e) {
        clearTimeout(timer);
      }
      return null;
    }

    const DEFAULT_CLOUD_WORKER_URL = 'https://mizanwealth.ahsantahirg95.workers.dev';

    function getStockWorkerUrl() {
      try {
        const saved = (localStorage.getItem(STOCK_FEED_KEY) || '').trim().replace(/\/+$/, '');
        return saved || DEFAULT_CLOUD_WORKER_URL;
      } catch (e) {
        return DEFAULT_CLOUD_WORKER_URL;
      }
    }

    let mufapClientCache = { ts: 0, funds: [] };

    function parseMufapHtmlClient(htmlStr) {
      const out = [];
      const seen = new Set();

      function cleanText(s) {
        return String(s || '')
          .replace(/<[^>]+>/g, ' ')
          .replace(/&nbsp;/gi, ' ')
          .replace(/&amp;/gi, '&')
          .replace(/&quot;/gi, '"')
          .replace(/&#39;/gi, "'")
          .replace(/\s+/g, ' ')
          .trim();
      }

      function parseNum(s) {
        const t = cleanText(s).replace(/,/g, '').replace(/^(PKR|Rs\.?)/i, '').trim();
        if (!/^[+-]?[0-9]+(?:\.[0-9]+)?$/.test(t)) return NaN;
        return parseNum(t);
      }

      function isDateStr(s) {
        return /^(?:[0-9]{1,2}[\-/][A-Za-z]{3}[\-/][0-9]{2,4}|[A-Za-z]{3}\s+[0-9]{1,2},?\s+[0-9]{4}|[0-9]{1,4}[\-/][0-9]{1,2}[\-/][0-9]{1,4})$/.test(cleanText(s));
      }

      const tableRegex = /<table[^>]*>([\s\S]*?)<\/table>/gi;
      let tm;
      while ((tm = tableRegex.exec(htmlStr)) !== null) {
        const trMatches = [...tm[1].matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)];
        if (trMatches.length < 2) continue;

        let fundColIdx = -1;
        let navColIdx = -1;
        let amcColIdx = -1;
        let catColIdx = -1;

        for (let r = 0; r < Math.min(trMatches.length, 4); r++) {
          const ths = [...trMatches[r][1].matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((c) => cleanText(c[1]).toLowerCase());
          const tds = ths.length > 0 ? ths : [...trMatches[r][1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => cleanText(c[1]).toLowerCase());
          if (tds.some((h) => h.includes('fund name') || h === 'nav')) {
            tds.forEach((h, idx) => {
              if (h.includes('fund name') || (h === 'scheme' && fundColIdx === -1)) fundColIdx = idx;
              else if (h === 'nav' || h.includes('net asset value')) navColIdx = idx;
              else if (h === 'amc' || h.includes('management company')) amcColIdx = idx;
              else if (h === 'category' || h === 'sector') catColIdx = idx;
            });
            break;
          }
        }

        for (let r = 0; r < trMatches.length; r++) {
          const rowHtml = trMatches[r][1];
          if (/<th\b/i.test(rowHtml)) continue;
          const cols = [...rowHtml.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((c) => cleanText(c[1]));
          if (cols.length < 3) continue;

          let fundName = '';
          let nav = 0;
          const amc = amcColIdx >= 0 && cols[amcColIdx] ? cols[amcColIdx] : '';
          const category = catColIdx >= 0 && cols[catColIdx] ? cols[catColIdx] : '';

          if (fundColIdx >= 0 && cols[fundColIdx]) {
            fundName = cols[fundColIdx];
          } else {
            for (let i = 0; i < cols.length; i++) {
              const val = cols[i];
              if (!val || isDateStr(val) || !Number.isNaN(parseNum(val))) continue;
              if (/^(aaa|aa\+|aa|aa-|a\+|a|bbb|n\/a|-)$/i.test(val)) continue;
              if (val.length >= 4) { fundName = val; break; }
            }
          }
          if (!fundName || /^(fund name|amc|sector|category|rating|validity date|nav|total)$/i.test(fundName)) continue;

          if (navColIdx >= 0 && cols[navColIdx]) {
            const parsedNav = parseNum(cols[navColIdx]);
            if (!Number.isNaN(parsedNav) && parsedNav > 0) nav = parsedNav;
          }
          if (!(nav > 0)) {
            for (let i = cols.length - 1; i >= 0; i--) {
              if (i === fundColIdx || i === amcColIdx || i === catColIdx) continue;
              if (isDateStr(cols[i])) continue;
              const n = parseNum(cols[i]);
              if (!Number.isNaN(n) && n > 0 && n < 500000) { nav = n; break; }
            }
          }

          let cleanFund = fundName;
          if (amc && cleanFund.toLowerCase().startsWith(amc.toLowerCase() + ' ')) {
            cleanFund = cleanFund.slice(amc.length).trim();
          }
          const norm = cleanFund.replace(/[^A-Za-z0-9]/g, '').slice(0, 28).toUpperCase();
          if (!norm || seen.has(norm)) continue;
          seen.add(norm);

          const fixedNav = nav > 0 ? Number(nav.toFixed(4)) : 0;
          out.push({
            symbol: `PKMF:${norm}`,
            yahoo: `PKMF:${norm}`,
            norm,
            rawName: cleanFund,
            amc,
            category,
            nav: fixedNav,
            name: fixedNav > 0 ? `${cleanFund} (PKR ${fixedNav})` : cleanFund,
            exchange: 'MUFAP',
            currency: 'PKR',
            assetType: 'FUND'
          });
        }
      }
      return out;
    }

    async function loadAllMufapFundsClient() {
      if (Date.now() - mufapClientCache.ts < 900000 && mufapClientCache.funds.length > 0) {
        return mufapClientCache.funds;
      }
      const workerUrl = getStockWorkerUrl();
      if (workerUrl) {
        try {
          const r = await fetch(`${workerUrl}/mufap`, { cache: 'no-store' });
          if (r.ok) {
            const d = await r.json();
            if (Array.isArray(d?.funds) && d.funds.length > 0) {
              const mapped = d.funds.map((f) => ({
                symbol: f.symbol,
                yahoo: f.symbol,
                norm: f.norm || f.symbol.replace(/^PKMF:/, ''),
                rawName: f.name,
                amc: f.amc || '',
                category: f.category || '',
                nav: Number(f.nav || 0),
                name: f.nav > 0 ? `${f.name} (PKR ${f.nav})` : f.name,
                exchange: 'MUFAP (Pakistan MF)',
                currency: 'PKR',
                assetType: 'FUND'
              }));
              mufapClientCache = { ts: Date.now(), funds: mapped };
              return mapped;
            }
          }
        } catch (e) {}
      }
      const mufapUrl = 'https://www.mufap.com.pk/Industry/IndustryStatDaily?tab=1';
      const proxies = [
        `https://corsproxy.io/?url=${encodeURIComponent(mufapUrl)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(mufapUrl)}`
      ];
      for (const pUrl of proxies) {
        try {
          const r = await fetch(pUrl);
          if (!r.ok) continue;
          const htmlStr = await r.text();
          const parsed = parseMufapHtmlClient(htmlStr);
          if (parsed.length > 10) {
            mufapClientCache = { ts: Date.now(), funds: parsed };
            return parsed;
          }
        } catch (e) {}
      }
      return mufapClientCache.funds;
    }

    async function fetchLiveStockQuote(yahooSymbol) {
      if (!yahooSymbol) return null;
      const upper = String(yahooSymbol).toUpperCase().trim();

      if (upper.startsWith('PKMF:')) {
        const wUrl = getStockWorkerUrl();
        if (wUrl) {
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 6000);
          try {
            const res = await fetch(`${wUrl}?symbol=${encodeURIComponent(upper)}&_t=${Date.now()}`, {
              signal: controller.signal,
              cache: 'no-store'
            });
            clearTimeout(timer);
            if (res.ok) {
              const d = await res.json();
              if (d && Number(d.price) > 0) {
                return { price: Number(d.price), currency: 'PKR', name: d.name || upper, exchange: 'MUFAP' };
              }
            }
          } catch (e) {
            clearTimeout(timer);
          }
        }
        const allMufap = await loadAllMufapFundsClient();
        const target = upper.slice(5).replace(/[^A-Za-z0-9]/g, '');
        const match =
          allMufap.find((f) => f.norm === target) ||
          allMufap.find((f) => f.norm.startsWith(target) || target.startsWith(f.norm)) ||
          allMufap.find((f) => f.rawName.replace(/[^A-Za-z0-9]/g, '').toUpperCase().includes(target));
        if (match && match.nav > 0) {
          return { price: match.nav, currency: 'PKR', name: match.rawName, exchange: 'MUFAP' };
        }
        return null;
      }

      const workerUrl = getStockWorkerUrl();
      if (workerUrl) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 7000);
        try {
          const res = await fetch(`${workerUrl}?symbol=${encodeURIComponent(upper)}&_t=${Date.now()}`, {
            signal: controller.signal,
            cache: 'no-store'
          });
          clearTimeout(timer);
          if (res.ok) {
            const data = await res.json();
            if (data && Number(data.price) > 0) {
              return {
                price: Number(data.price),
                currency: (data.currency || (upper.endsWith('.KA') ? 'PKR' : 'USD')).toUpperCase(),
                name: data.name || upper,
                exchange: data.exchange || (upper.endsWith('.KA') ? 'PSX' : '')
              };
            }
          }
        } catch (e) {
          clearTimeout(timer);
        }
      }

      if (upper.startsWith('MF:')) {
        try {
          const res = await fetch(`https://api.mfapi.in/mf/${encodeURIComponent(upper.slice(3))}`);
          if (res.ok) {
            const d = await res.json();
            const nav = Number(d?.data?.[0]?.nav || 0);
            if (nav > 0) {
              return { price: nav, currency: 'INR', name: d?.meta?.scheme_name || upper, exchange: 'AMFI (India MF)' };
            }
          }
        } catch (e) {}
      }

      if (['XAU', 'XAG', 'XPT', 'XPD', 'HG', 'BTC', 'ETH', 'BTC-USD', 'ETH-USD'].includes(upper)) {
        const spotSym = upper.replace(/-USD$/, '');
        try {
          const res = await fetch(`https://api.gold-api.com/price/${encodeURIComponent(spotSym)}`);
          if (res.ok) {
            const d = await res.json();
            const px = Number(d?.price || 0);
            if (px > 0) {
              return {
                price: Number(px.toFixed(px < 10 ? 4 : 2)),
                currency: 'USD',
                name: d?.name || upper,
                exchange: upper.endsWith('-USD') ? 'Crypto Market' : 'Commodity Market'
              };
            }
          }
        } catch (e) {}
      }

      if (upper.endsWith('.KA')) {
        const cleanSym = upper.replace(/\.KA$/, '');
        const psxMap = await fetchPsxTerminalMap();
        if (psxMap && psxMap[cleanSym] > 0) {
          return {
            price: Number(psxMap[cleanSym]),
            currency: 'PKR',
            name: cleanSym,
            exchange: 'PSX'
          };
        }
        return null;
      }

      const y1 = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(upper)}?interval=1d&range=1d`;
      const y2 = `https://query2.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(upper)}?interval=1d&range=1d`;
      const endpoints = [
        `https://corsproxy.io/?url=${encodeURIComponent(y1)}`,
        `https://api.allorigins.win/raw?url=${encodeURIComponent(y1)}`,
        y1,
        y2
      ];

      for (const ep of endpoints) {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), 4000);
        try {
          const res = await fetch(ep, { signal: controller.signal });
          clearTimeout(timer);
          if (!res.ok) continue;
          const data = await res.json();
          const meta = data && data.chart && data.chart.result && data.chart.result[0] && data.chart.result[0].meta;
          if (meta && meta.regularMarketPrice > 0) {
            return {
              price: Number(meta.regularMarketPrice),
              currency: (meta.currency || 'USD').toUpperCase(),
              name: meta.longName || meta.shortName || upper,
              exchange: meta.exchangeName || ''
            };
          }
        } catch (e) {
          clearTimeout(timer);
        }
      }
      return null;
    }

    async function searchStocksAutocomplete(query) {
      const q = (query || '').trim();
      const qLower = q.toLowerCase();
      if (!q) {
        stockSuggestionsEl.classList.add('hidden');
        return;
      }

      const localMatches = POPULAR_STOCKS.filter((s) => {
        const sType = s.assetType || (String(s.name || '').toLowerCase().includes('etf') ? 'ETF' : 'STOCK');
        if (selectedAssetClass !== 'ALL' && sType !== selectedAssetClass) return false;
        return s.symbol.toLowerCase().includes(qLower) || s.name.toLowerCase().includes(qLower);
      }).slice(0, 8);

      renderStockSuggestions(localMatches, Boolean(getStockWorkerUrl()) && q.length >= 2);

      if (q.length < 2) return;
      const workerUrl = getStockWorkerUrl();

      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5500);
      try {
        let remote = [];
        if (workerUrl) {
          const res = await fetch(
            `${workerUrl}/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(selectedAssetClass)}`,
            { signal: controller.signal }
          );
          if (res.ok) {
            const data = await res.json();
            remote = Array.isArray(data?.results) ? data.results : [];
          }
        }

        const hasAnyFund = remote.some((x) => x.assetType === 'FUND');
        if (remote.length === 0 || (!hasAnyFund && q.length >= 3 && (selectedAssetClass === 'ALL' || selectedAssetClass === 'FUND'))) {
          const directTasks = [...(remote.length === 0 ? [] : remote)];
          if (q.length >= 3 && (selectedAssetClass === 'ALL' || selectedAssetClass === 'FUND')) {
            directTasks.push(
              fetch(`https://api.mfapi.in/mf/search?q=${encodeURIComponent(q)}`, { signal: controller.signal })
                .then((r) => (r.ok ? r.json() : []))
                .then((list) => Array.isArray(list) ? list.slice(0, 8).map((mf) => ({
                  symbol: `MF:${mf.schemeCode}`,
                  yahoo: `MF:${mf.schemeCode}`,
                  name: mf.schemeName,
                  exchange: 'AMFI (India MF)',
                  currency: 'INR',
                  assetType: 'FUND'
                })) : [])
                .catch(() => [])
            );
            directTasks.push(
              loadAllMufapFundsClient()
                .then((allFunds) => allFunds
                  .filter((f) => f.name.toLowerCase().includes(qLower) || (f.amc && f.amc.toLowerCase().includes(qLower)) || f.symbol.toLowerCase().includes(qLower))
                  .slice(0, 14)
                )
                .catch(() => [])
            );
          }
          if (selectedAssetClass === 'ALL' || selectedAssetClass === 'CRYPTO') {
            directTasks.push(
              fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`, { signal: controller.signal })
                .then((r) => (r.ok ? r.json() : {}))
                .then((d) => Array.isArray(d?.coins) ? d.coins.slice(0, 6).map((c) => {
                  const sym = `${String(c.symbol || '').toUpperCase()}-USD`;
                  return { symbol: sym, yahoo: sym, name: `${c.name} (${String(c.symbol || '').toUpperCase()})`, exchange: 'Crypto', currency: 'USD', assetType: 'CRYPTO' };
                }) : [])
                .catch(() => [])
            );
          }
          const ySearch = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=20&newsCount=0&enableFuzzyQuery=true`;
          directTasks.push(
            fetch(`https://corsproxy.io/?url=${encodeURIComponent(ySearch)}`, { signal: controller.signal })
              .then((r) => (r.ok ? r.json() : {}))
              .then((d) => Array.isArray(d?.quotes) ? d.quotes.map((item) => {
                const sym = String(item.symbol || '').toUpperCase();
                const nm = item.longname || item.shortname || sym;
                const qt = String(item.quoteType || '').toUpperCase();
                const aType = qt === 'CRYPTOCURRENCY' ? 'CRYPTO' : (qt === 'FUTURE' ? 'COMMODITY' : (qt === 'ETF' ? 'ETF' : (qt === 'MUTUALFUND' ? 'FUND' : 'STOCK')));
                return { symbol: sym, yahoo: sym, name: nm, exchange: item.exchDisp || item.exchange || 'Global', currency: (item.currency || 'USD').toUpperCase(), assetType: aType };
              }).filter((x) => x.symbol && (selectedAssetClass === 'ALL' || x.assetType === selectedAssetClass)) : [])
              .catch(() => [])
          );
          const resolved = await Promise.all(directTasks);
          remote = resolved.flat();
        }
        clearTimeout(timer);
        if (remote.length > 0) {
          const merged = [...localMatches];
          const seen = new Set(merged.map((m) => String(m.yahoo || m.symbol).toUpperCase()));
          remote.forEach((item) => {
            const key = String(item.yahoo || item.symbol).toUpperCase();
            if (!seen.has(key)) {
              seen.add(key);
              merged.push(item);
            }
          });
          if (selectedAssetClass === 'FUND') {
            merged.sort((a, b) => (b.assetType === 'FUND' ? 1 : 0) - (a.assetType === 'FUND' ? 1 : 0));
          }
          if ((investSymbolInput.value || '').trim().toLowerCase() === qLower) {
            renderStockSuggestions(merged.slice(0, 16), false);
          }
        } else if ((investSymbolInput.value || '').trim().toLowerCase() === qLower) {
          renderStockSuggestions(localMatches, false);
        }
      } catch (e) {
        clearTimeout(timer);
      }
    }

    function renderStockSuggestions(items, isSearchingLive = false) {
      const typed = (investSymbolInput.value || '').trim().toUpperCase();
      stockSuggestionsEl.innerHTML = '';
      const list = Array.isArray(items) ? [...items] : [];
      if (typed && !list.some((i) => i.symbol.toUpperCase() === typed || (i.yahoo || '').toUpperCase() === typed)) {
        const isPkrCustom = investCurrencySelect.value === 'PKR' && !typed.includes('.') && !typed.startsWith('MF:') && !typed.startsWith('PKMF:');
        list.push({
          symbol: typed,
          yahoo: isPkrCustom ? `${typed}.KA` : typed,
          name: `Custom Symbol (${typed})`,
          exchange: isPkrCustom ? 'PSX' : 'Global',
          currency: investCurrencySelect.value || 'USD',
          assetType: 'CUSTOM'
        });
      }
      if (list.length === 0 && !isSearchingLive) {
        stockSuggestionsEl.classList.add('hidden');
        return;
      }
      if (isSearchingLive) {
        const statusLi = document.createElement('li');
        statusLi.className = 'px-3 py-1.5 text-xs font-semibold text-sky-500 bg-sky-50/40';
        statusLi.textContent = '🌐 Searching global stocks, index funds & mutual funds...';
        stockSuggestionsEl.appendChild(statusLi);
      }
      list.forEach((item) => {
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'w-full px-3 py-2 text-start hover:bg-slate-50 flex items-center justify-between gap-2';
        const aType = item.assetType || (String(item.name || '').toLowerCase().includes('etf') ? 'ETF' : (String(item.name || '').toLowerCase().includes('fund') ? 'FUND' : 'STOCK'));
        const badgeCls = aType === 'ETF'
          ? 'bg-sky-500/15 text-sky-600 border-sky-500/30'
          : (aType === 'FUND'
            ? 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30'
            : 'bg-slate-500/15 text-slate-500 border-slate-500/25');
        btn.innerHTML = `
          <div class="min-w-0">
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-slate-900 shrink-0">${item.symbol}</span>
              <span class="text-xs font-bold px-1.5 py-0.2 rounded border ${badgeCls} shrink-0">${aType}</span>
            </div>
            <p class="text-xs text-slate-600 truncate mt-0.5">${item.name}</p>
            <p class="text-xs text-slate-500">${item.exchange} • ${item.currency}</p>
          </div>
          <span class="text-xs font-bold text-blue-600 shrink-0">Select</span>
        `;
        btn.addEventListener('click', () => selectStockCandidate(item));
        li.appendChild(btn);
        stockSuggestionsEl.appendChild(li);
      });
      stockSuggestionsEl.classList.remove('hidden');
    }

    async function selectStockCandidate(item) {
      selectedStockMeta = item;
      investSymbolInput.value = item.symbol;
      stockSuggestionsEl.classList.add('hidden');

      if (Array.from(investCurrencySelect.options).some((o) => o.value === item.currency)) {
        investCurrencySelect.value = item.currency;
      }
      investBuyCurrEl.textContent = investCurrencySelect.value;
      investCurCurrEl.textContent = investCurrencySelect.value;

      const cleanTitle = String(item.symbol || '').startsWith('PKMF:')
        ? (item.rawName || item.name).replace(/\s*\(PKR\s*[0-9.]+\)\s*$/i, '').trim()
        : `${item.symbol} — ${item.name}`;
      selectedStockNameEl.textContent = cleanTitle;
      selectedStockMetaEl.textContent = `${item.exchange} • Fetching live price...`;
      selectedStockLivePriceEl.textContent = '...';
      selectedStockBannerEl.classList.remove('hidden');

      const quote = await fetchLiveStockQuote(item.yahoo || item.symbol);
      if (quote && quote.price > 0) {
        investCurrentInput.value = Number(quote.price).toFixed(4);
        selectedStockMetaEl.textContent = `${item.exchange} • Live price fetched`;
        selectedStockLivePriceEl.textContent = `${investCurrencySelect.value} ${Number(quote.price).toFixed(4)}`;
      } else if (item.refPrice && item.refPrice > 0) {
        investCurrentInput.value = Number(item.refPrice).toFixed(2);
        selectedStockMetaEl.textContent = `${item.exchange} • Reference close — editable`;
        selectedStockLivePriceEl.textContent = `${investCurrencySelect.value} ${Number(item.refPrice).toFixed(2)}`;
      } else {
        selectedStockMetaEl.textContent = `${item.exchange} • Enter current price below`;
        selectedStockLivePriceEl.textContent = 'Manual';
      }
    }

    async function refreshAllLiveStockPrices() {
      if (state.investments.length === 0) {
        showToast('Add an investment first to refresh prices', false);
        return;
      }
      refreshStocksBtn.textContent = 'Updating...';
      refreshStocksBtn.disabled = true;
      let updatedCount = 0;

      for (const inv of state.investments) {
        let lookupSym = inv.yahooSymbol || inv.symbol;
        if ((inv.currency === 'PKR' || inv.market === 'PSX') && lookupSym && !lookupSym.toUpperCase().endsWith('.KA')) {
          lookupSym = `${lookupSym.toUpperCase()}.KA`;
        }
        const q = await fetchLiveStockQuote(lookupSym);
        if (q && q.price > 0) {
          inv.currentPrice = q.price;
          inv.updatedAt = formatTime(new Date());
          updatedCount += 1;
        }
      }

      refreshStocksBtn.textContent = 'Refresh';
      refreshStocksBtn.disabled = false;
      if (updatedCount > 0) {
        saveState();
        render();
        showToast(`Updated live prices for ${updatedCount} investment(s)!`, false);
      } else if (!getStockWorkerUrl()) {
        stockFeedForm.classList.remove('hidden');
        showToast('Tap Price Feed to configure a custom price server URL', false);
      } else {
        showToast('Could not fetch live quote — update price inline below', false);
      }
    }

    function getBrokerageCashQAR() {
      const credits = state.stockSales.reduce((s, sale) => s + (sale.destination === 'brokerage' ? Number(sale.proceedsQAR || 0) : 0), 0);
      const reinvested = state.tradeLog.reduce((s, t) => s + (t.type === 'BUY' && t.funding === 'Brokerage Cash' ? Number(t.totalQAR || 0) : 0), 0);
      const withdrawn = (state.brokerageWithdrawals || []).reduce((s, w) => s + Number(w.amountQAR || 0), 0);
      return Number((credits - reinvested - withdrawn).toFixed(2));
    }

    function addInvestment({ symbol, companyName, exchange, yahooSymbol, currency, shares, buyPrice, currentPrice, fundingSource = 'existing', assetClass = 'STOCK' }) {
      const qty = Number(shares);
      const price = Number(buyPrice);
      const curPrice = currentPrice > 0 ? Number(currentPrice) : price;
      const investedQAR = convertToQAR(qty * price, currency);
      const dISO = getTodayISO();
      const cleanSym = symbol.trim().toUpperCase();
      const marketName = exchange || (currency === 'PKR' ? 'PSX' : (currency === 'QAR' ? 'QSE' : 'Global'));

      const existing = state.investments.find(
        (s) => s.symbol.toUpperCase() === cleanSym && s.currency === currency
      );

      if (existing) {
        const prevShares = Number(existing.shares);
        const totalShares = Number((prevShares + qty).toFixed(6));
        const weightedAvgBuy = ((prevShares * Number(existing.buyPrice)) + (qty * price)) / totalShares;
        existing.shares = totalShares;
        existing.buyPrice = Number(weightedAvgBuy.toFixed(4));
        if (currentPrice > 0) existing.currentPrice = curPrice;
        if (fundingSource === 'salary') {
          existing.deductFromSalary = true;
          existing.costPaidFromSalaryQAR = Number(((existing.costPaidFromSalaryQAR || existing.costPaidQAR || 0) + investedQAR).toFixed(2));
          existing.costPaidQAR = existing.costPaidFromSalaryQAR;
        } else if (fundingSource === 'savings') {
          existing.costPaidFromSavingsQAR = Number(((existing.costPaidFromSavingsQAR || 0) + investedQAR).toFixed(2));
        } else if (fundingSource === 'pakistan') {
          existing.costPaidFromPkQAR = Number(((existing.costPaidFromPkQAR || 0) + investedQAR).toFixed(2));
        }
        existing.updatedAt = formatTime(new Date());
      } else {
        const entry = {
          id: Date.now() + Math.random(),
          market: marketName,
          assetClass: assetClass || 'STOCK',
          companyName: companyName || cleanSym,
          yahooSymbol: yahooSymbol || (currency === 'PKR' && !cleanSym.includes('.') ? `${cleanSym}.KA` : cleanSym),
          currency,
          symbol: cleanSym,
          shares: qty,
          buyPrice: price,
          currentPrice: curPrice,
          fundingSource,
          deductFromSalary: fundingSource === 'salary',
          costPaidQAR: fundingSource === 'salary' ? investedQAR : 0,
          costPaidFromSalaryQAR: fundingSource === 'salary' ? investedQAR : 0,
          costPaidFromSavingsQAR: fundingSource === 'savings' ? investedQAR : 0,
          costPaidFromPkQAR: fundingSource === 'pakistan' ? investedQAR : 0,
          dateISO: dISO,
          updatedAt: formatShortDate(dISO)
        };
        state.investments.unshift(entry);
        lastAction = { list: 'investments', id: entry.id };
      }

      state.tradeLog.unshift({
        id: Date.now() + Math.random(),
        type: 'BUY',
        symbol: cleanSym,
        companyName: (existing && existing.companyName) || companyName || cleanSym,
        market: (existing && existing.market) || marketName,
        currency,
        shares: qty,
        price,
        totalQAR: investedQAR,
        funding: fundingSource === 'salary' ? `${getBaseMeta().country} Salary` : (fundingSource === 'savings' ? 'Cash Savings' : (fundingSource === 'pakistan' ? 'Home Account' : (fundingSource === 'brokerage' ? 'Brokerage Cash' : 'Already Owned'))),
        dateISO: dISO,
        date: `${formatShortDate(dISO)}, ${formatTime(new Date())}`
      });

      saveState();
      render();
      if (existing) {
        showToast(`Added +${qty} ${cleanSym} (Now ${existing.shares} sh @ avg ${currency} ${existing.buyPrice.toFixed(2)})`, false);
      } else {
        showToast(`Added ${qty} ${cleanSym} (${marketName})`);
      }
    }

    function updateStockPrice(id, newPrice) {
      const target = state.investments.find((s) => s.id === id);
      if (!target) return;
      const val = parseNum(newPrice);
      if (Number.isNaN(val) || val <= 0) return;
      target.currentPrice = val;
      target.updatedAt = formatTime(new Date());
      saveState();
      render();
      showToast(`Updated ${target.symbol} to ${target.currency} ${val.toFixed(2)}`, false);
    }

    function openSellModal(stockId) {
      const stock = state.investments.find((s) => s.id === stockId);
      if (!stock) return;
      sellingStockId = stockId;
      sellStockSummaryEl.textContent = `${stock.symbol} (${stock.companyName || stock.market}) • You own ${stock.shares} shares at avg buy ${stock.currency} ${stock.buyPrice}`;
      sellSharesInput.value = fmtInputNum(stock.shares, 6);
      sellPriceInput.value = fmtInputNum(stock.currentPrice, 4);
      sellCurrLabelEl.textContent = stock.currency;
      sellErrorEl.classList.add('hidden');
      updateSellPreview();
      sellStockModal.classList.remove('hidden');
      sellStockModal.classList.add('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalOpen('sell-stock-modal', closeSellModal);
    }

    function closeSellModal(skipHist = false) {
      sellingStockId = null;
      sellStockModal.classList.add('hidden');
      sellStockModal.classList.remove('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalClose('sell-stock-modal', skipHist === true);
    }

    function updateSellPreview() {
      const stock = state.investments.find((s) => s.id === sellingStockId);
      if (!stock) return;
      const qty = parseNum(sellSharesInput.value);
      const price = parseNum(sellPriceInput.value);
      if (Number.isNaN(qty) || qty <= 0 || Number.isNaN(price) || price <= 0) {
        sellPreviewPlEl.textContent = 'Enter shares and selling price to preview profit/loss.';
        return;
      }
      const proceedsQar = convertToQAR(qty * price, stock.currency);
      const costQar = convertToQAR(qty * stock.buyPrice, stock.currency);
      const plQar = proceedsQar - costQar;
      const sign = plQar >= 0 ? '+' : '';
      sellPreviewPlEl.textContent = `Proceeds: ${formatQAR(proceedsQar)} • Realized Gain/Loss: ${sign}${formatQAR(plQar)}`;
    }

    function executeStockSale(qty, sellPrice, destination) {
      const stock = state.investments.find((s) => s.id === sellingStockId);
      if (!stock) return;
      const dISO = getTodayISO();
      const proceedsQar = convertToQAR(qty * sellPrice, stock.currency);
      const costQar = convertToQAR(qty * stock.buyPrice, stock.currency);
      const realizedPlQar = Number((proceedsQar - costQar).toFixed(2));

      const saleRecord = {
        id: Date.now() + Math.random(),
        symbol: stock.symbol,
        companyName: stock.companyName || stock.symbol,
        market: stock.market,
        currency: stock.currency,
        sharesSold: Number(qty),
        buyPrice: stock.buyPrice,
        sellPrice: Number(sellPrice),
        proceedsQAR: proceedsQar,
        realizedPlQAR: realizedPlQar,
        destination,
        dateISO: dISO,
        date: formatShortDate(dISO)
      };

      state.stockSales.unshift(saleRecord);
      state.tradeLog.unshift({
        id: Date.now() + Math.random(),
        type: 'SELL',
        symbol: stock.symbol,
        companyName: stock.companyName || stock.symbol,
        market: stock.market,
        currency: stock.currency,
        shares: Number(qty),
        price: Number(sellPrice),
        totalQAR: proceedsQar,
        realizedPlQAR: realizedPlQar,
        funding: destination === 'savings' ? 'To Savings' : (destination === 'pakistan' ? 'To Home Account' : (destination === 'salary' ? 'To Salary' : 'Brokerage')),
        dateISO: dISO,
        date: `${formatShortDate(dISO)}, ${formatTime(new Date())}`
      });

      const remaining = Number((stock.shares - qty).toFixed(6));
      if (remaining <= 0.00001) {
        state.investments = state.investments.filter((s) => s.id !== stock.id);
      } else {
        stock.shares = remaining;
      }

      if (destination === 'savings') {
        state.savingsTransfers.unshift({
          id: Date.now() + Math.random(),
          label: `Sold ${qty} ${stock.symbol}`,
          amount: proceedsQar,
          deductFromSalary: false,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (destination === 'pakistan') {
        state.pkTransfers.unshift({
          id: Date.now() + Math.random(),
          amountQAR: proceedsQar,
          approxPKR: Math.round(proceedsQar / (fxToQar[getRemitMeta().code] || 0.0129)),
          fundingSource: 'existing',
          fromSalary: false,
          purpose: 'Investment Sale Proceeds',
          label: `Sold ${qty} ${stock.symbol}`,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (destination === 'salary') {
        state.incomes.unshift({
          id: Date.now() + Math.random(),
          type: 'bonus',
          label: `Stock Sale: ${stock.symbol}`,
          amount: proceedsQar,
          icon: '📈',
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      }

      saveState();
      render();
      closeSellModal();
      const sgn = realizedPlQar >= 0 ? '+' : '';
      showToast(`Sold ${qty} ${stock.symbol} • Gain/Loss ${sgn}${formatQAR(realizedPlQar)}`, false);
    }

    // --- Sell Gold Logic ---
    function openSellGoldModal(goldId) {
      const g = state.goldHoldings.find((item) => item.id === goldId);
      if (!g) return;
      sellingGoldId = goldId;
      const liveRate = goldRates[g.purity] || goldRates['24K'];
      const defaultFee = typeof g.sellFeePct === 'number' ? g.sellFeePct : (g.purity === '24K' ? 2 : 0);
      const makingNote = g.makingCharges > 0 ? ` • Making: ${formatQAR(g.makingCharges, 0)} (not recovered)` : '';
      sellGoldSummaryEl.textContent = `${g.label} (${g.purity}) • You hold ${g.grams}g • Buy avg: ${getBaseCurrency()} ${Number(g.buyPricePerGram || 0).toFixed(2)}/g${makingNote}`;
      sellGoldGramsInput.value = fmtInputNum(g.grams, 4);
      sellGoldRateInput.value = fmtInputNum(liveRate, 2);
      sellGoldFeePctInput.value = defaultFee;
      const gross = g.grams * liveRate;
      sellGoldChargesQarInput.value = fmtInputNum(gross * (defaultFee / 100), 2);
      sellGoldErrorEl.classList.add('hidden');
      updateSellGoldPreview();
      sellGoldModal.classList.remove('hidden');
      sellGoldModal.classList.add('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalOpen('sell-gold-modal', closeSellGoldModal);
    }

    function closeSellGoldModal(skipHist = false) {
      sellingGoldId = null;
      sellGoldModal.classList.add('hidden');
      sellGoldModal.classList.remove('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalClose('sell-gold-modal', skipHist === true);
    }

    function updateSellGoldPreview(fromFlatCharges = false) {
      const g = state.goldHoldings.find((item) => item.id === sellingGoldId);
      if (!g) return;
      const grams = parseNum(sellGoldGramsInput.value);
      const rate = parseNum(sellGoldRateInput.value);
      if (Number.isNaN(grams) || grams <= 0 || Number.isNaN(rate) || rate <= 0) {
        sellGoldPreviewEl.textContent = 'Enter grams and sale rate to preview net proceeds.';
        return;
      }
      const gross = grams * rate;
      let charges = 0;
      if (fromFlatCharges) {
        charges = Math.max(0, parseNum(sellGoldChargesQarInput.value) || 0);
        sellGoldFeePctInput.value = gross > 0 ? ((charges / gross) * 100).toFixed(2) : '0';
      } else {
        const feePct = Math.max(0, parseNum(sellGoldFeePctInput.value) || 0);
        charges = gross * (feePct / 100);
        sellGoldChargesQarInput.value = fmtInputNum(charges, 2);
      }
      const netProceeds = Math.max(0, gross - charges);
      const fullOrigCost = g.totalPaid > 0 ? g.totalPaid : (g.grams * (g.buyPricePerGram || 0) + (g.makingCharges || 0));
      const origCost = g.grams > 0 ? (grams / g.grams) * fullOrigCost : 0;
      const pl = origCost > 0 ? netProceeds - origCost : 0;
      const sgn = pl >= 0 ? '+' : '';
      sellGoldPreviewEl.textContent = `Net Proceeds: ${formatQAR(netProceeds)} (Gross ${formatQAR(gross)} - Fees ${formatQAR(charges)}) • Gain/Loss: ${sgn}${formatQAR(pl)}`;
    }

    function executeGoldSale(grams, ratePerG, chargesQAR, destination) {
      const g = state.goldHoldings.find((item) => item.id === sellingGoldId);
      if (!g) return;
      const dISO = getTodayISO();
      const gross = Number((grams * ratePerG).toFixed(2));
      const charges = Number(Math.max(0, chargesQAR).toFixed(2));
      const netProceeds = Number(Math.max(0, gross - charges).toFixed(2));
      const fullOrigCost = g.totalPaid > 0 ? g.totalPaid : (g.grams * (g.buyPricePerGram || 0) + (g.makingCharges || 0));
      const origCost = g.grams > 0 ? Number(((grams / g.grams) * fullOrigCost).toFixed(2)) : 0;
      const realizedPl = Number((netProceeds - origCost).toFixed(2));

      state.goldSales.unshift({
        id: Date.now() + Math.random(),
        purity: g.purity,
        label: g.label,
        certNumber: g.certNumber || '',
        gramsSold: Number(grams),
        saleRatePerG: Number(ratePerG),
        grossQAR: gross,
        chargesQAR: charges,
        netProceedsQAR: netProceeds,
        realizedPlQAR: realizedPl,
        destination,
        dateISO: dISO,
        date: formatShortDate(dISO)
      });

      const remGrams = Number((g.grams - grams).toFixed(4));
      if (remGrams <= 0.001) {
        state.goldHoldings = state.goldHoldings.filter((item) => item.id !== g.id);
      } else {
        const ratio = remGrams / g.grams;
        g.grams = remGrams;
        if (g.totalPaid) g.totalPaid = Number((g.totalPaid * ratio).toFixed(2));
        if (g.makingCharges) g.makingCharges = Number((g.makingCharges * ratio).toFixed(2));
      }

      if (destination === 'savings') {
        state.savingsTransfers.unshift({
          id: Date.now() + Math.random(),
          label: `Sold ${grams}g ${g.purity} Gold`,
          amount: netProceeds,
          deductFromSalary: false,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (destination === 'salary') {
        state.incomes.unshift({
          id: Date.now() + Math.random(),
          type: 'bonus',
          label: `Gold Sale (${grams}g ${g.purity})`,
          amount: netProceeds,
          icon: '🪙',
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (destination === 'pakistan') {
        state.pkTransfers.unshift({
          id: Date.now() + Math.random(),
          amountQAR: netProceeds,
          approxPKR: Math.round(netProceeds / (fxToQar[getRemitMeta().code] || 0.0129)),
          fundingSource: 'existing',
          fromSalary: false,
          purpose: 'Gold Sale Proceeds',
          label: `Sold ${grams}g ${g.purity} Gold`,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      }

      saveState();
      render();
      closeSellGoldModal();
      const sgn = realizedPl >= 0 ? '+' : '';
      showToast(`Sold ${grams}g ${g.purity} Gold • Net ${formatQAR(netProceeds)} (Gain/Loss ${sgn}${formatQAR(realizedPl, 0)})`, false);
    }

    // --- Free-Field Other Investments Logic ---
    function addOtherInvestment(name, costQAR, currentQAR, note, fundingSource) {
      const dISO = getTodayISO();
      const entry = {
        id: Date.now() + Math.random(),
        name: name.trim(),
        note: (note || '').trim(),
        costQAR: Number(costQAR),
        currentQAR: Number(currentQAR) >= 0 ? Number(currentQAR) : Number(costQAR),
        fundingSource,
        dateISO: dISO,
        date: formatShortDate(dISO)
      };
      state.otherInvestments.unshift(entry);
      lastAction = { list: 'otherInvestments', id: entry.id };
      saveState();
      render();
      showToast(`Added investment "${entry.name}" (${formatQAR(entry.currentQAR)})`);
    }

    function updateOtherInvestmentValue(id, newVal) {
      const target = state.otherInvestments.find((x) => x.id === id);
      const val = parseNum(newVal);
      if (!target || Number.isNaN(val) || val < 0) return;
      target.currentQAR = val;
      saveState();
      render();
      showToast(`Updated "${target.name}" to ${formatQAR(val)}`, false);
    }

    function deleteItem(listName, id) {
      if (!Array.isArray(state[listName])) return;
      const target = state[listName].find((item) => item.id === id);
      state[listName] = state[listName].filter((item) => item.id !== id);
      if (listName === 'savingsGoals') {
        state.savingsTransfers = (state.savingsTransfers || []).filter((t) => t.goalId !== id);
      }
      if (listName === 'expenses' && target && target.zakatPaymentId) {
        state.zakatPayments = (state.zakatPayments || []).filter((zp) => zp.id !== target.zakatPaymentId);
      } else if (listName === 'expenses' && target && target.source === 'zakat') {
        state.zakatPayments = (state.zakatPayments || []).filter((zp) => zp.expenseId !== id);
      }
      saveState();
      render();
      if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
      showToast('Entry removed', false);
    }

    function renderSmsQueue() {
      const queue = Array.isArray(state.smsQueue) ? state.smsQueue : [];
      const bannerEl = document.getElementById('sms-review-banner');
      const bannerSubEl = document.getElementById('sms-review-banner-sub');
      const queueSec = document.getElementById('sms-queue-section');
      const queueList = document.getElementById('sms-queue-list');
      const queueCount = document.getElementById('sms-queue-count');

      if (bannerEl && bannerSubEl) {
        bannerEl.classList.toggle('hidden', queue.length === 0);
        if (queue.length > 0) {
          bannerSubEl.textContent = `${queue.length} bank SMS transaction${queue.length === 1 ? '' : 's'} waiting for review before saving`;
        }
      }
      if (!queueSec || !queueList) return;
      if (queueCount) queueCount.textContent = String(queue.length);
      if (queue.length === 0) {
        queueSec.classList.add('hidden');
        queueList.innerHTML = '';
        return;
      }
      queueSec.classList.remove('hidden');
      queueList.innerHTML = '';
      const cats = getCategories();
      const members = (state.household && Array.isArray(state.household.members)) ? state.household.members : ['Me', 'Spouse'];
      const hhEnabled = Boolean(state.household && state.household.enabled);

      queue.forEach((qItem) => {
        const li = document.createElement('li');
        li.className = 'rounded-xl bg-white border border-emerald-200 p-2.5 space-y-2 text-xs';

        const top = document.createElement('div');
        top.className = 'grid grid-cols-3 gap-1.5';
        const lblIn = document.createElement('input');
        lblIn.type = 'text';
        lblIn.maxLength = 40;
        lblIn.value = qItem.label || '';
        lblIn.setAttribute('aria-label', 'Merchant label');
        lblIn.className = 'col-span-2 px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-bold text-slate-900';
        lblIn.addEventListener('change', () => { qItem.label = lblIn.value.trim() || qItem.label; saveState(true); });

        const amtIn = document.createElement('input');
        amtIn.type = 'text';
        amtIn.inputMode = 'decimal';
        amtIn.value = fmtInputNum(qItem.amountQAR || 0, 2);
        amtIn.setAttribute('aria-label', `Amount in ${getBaseCurrency()}`);
        amtIn.className = 'px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-extrabold tabular-nums text-slate-900';
        amtIn.addEventListener('change', () => {
          const v = parseNum(amtIn.value);
          if (!Number.isNaN(v) && v > 0) {
            qItem.amountQAR = Number(v.toFixed(2));
            saveState(true);
          }
        });
        top.appendChild(lblIn);
        top.appendChild(amtIn);

        const mid = document.createElement('div');
        mid.className = 'grid grid-cols-2 gap-1.5';
        const catSel = document.createElement('select');
        catSel.setAttribute('aria-label', 'Select category');
        catSel.className = 'px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800';
        cats.forEach((c) => {
          const opt = document.createElement('option');
          opt.value = c.id;
          opt.textContent = `${c.icon} ${c.label}`;
          if (c.id === qItem.category) opt.selected = true;
          catSel.appendChild(opt);
        });
        catSel.addEventListener('change', () => { qItem.category = catSel.value; saveState(true); });

        const paySel = document.createElement('select');
        paySel.setAttribute('aria-label', 'Select payment account');
        paySel.className = 'px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800';
        [['debit', 'Salary Account'], ['credit', 'Credit Card'], ['savings', 'Savings Account'], ['pakistan', 'Home Account']].forEach(([v, l]) => {
          if (v === 'pakistan' && getRemitMeta().code === 'NONE') return;
          const opt = document.createElement('option');
          opt.value = v;
          opt.textContent = l;
          if ((qItem.paymentMethod || 'debit') === v) opt.selected = true;
          paySel.appendChild(opt);
        });
        paySel.addEventListener('change', () => { qItem.paymentMethod = paySel.value; saveState(true); });
        mid.appendChild(catSel);
        mid.appendChild(paySel);

        const foot = document.createElement('div');
        foot.className = 'flex items-center justify-between gap-2';
        if (hhEnabled) {
          const memSel = document.createElement('select');
          memSel.setAttribute('aria-label', 'Household member');
          memSel.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold';
          members.forEach((m) => {
            const opt = document.createElement('option');
            opt.value = m;
            opt.textContent = m;
            if ((qItem.member || members[0]) === m) opt.selected = true;
            memSel.appendChild(opt);
          });
          memSel.addEventListener('change', () => { qItem.member = memSel.value; saveState(true); });
          foot.appendChild(memSel);
        } else {
          const dtTxt = document.createElement('span');
          dtTxt.className = 'text-xs text-slate-600 truncate';
          dtTxt.textContent = `${qItem.originalCurrency} ${Number(qItem.originalAmount || 0).toFixed(2)} • ${formatShortDate(qItem.dateISO)}`;
          foot.appendChild(dtTxt);
        }

        const btns = document.createElement('div');
        btns.className = 'flex items-center gap-1.5 shrink-0';
        const discBtn = document.createElement('button');
        discBtn.type = 'button';
        discBtn.className = 'px-2.5 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold';
        discBtn.textContent = 'Discard';
        discBtn.addEventListener('click', () => {
          state.smsQueue = (state.smsQueue || []).filter((x) => x.id !== qItem.id);
          saveState(true);
          renderSmsQueue();
        });
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'px-3 py-1.5 rounded-lg bg-[#0d6e52] text-white text-xs font-bold';
        saveBtn.textContent = 'Confirm & Save';
        saveBtn.addEventListener('click', () => {
          const cMeta = getCategoryMeta(qItem.category);
          const created = addExpense({
            label: qItem.label,
            amountQAR: Number(qItem.amountQAR),
            originalAmount: Number(qItem.originalAmount || qItem.amountQAR),
            originalCurrency: qItem.originalCurrency || getBaseCurrency(),
            paymentMethod: qItem.paymentMethod || 'debit',
            category: cMeta.id,
            icon: cMeta.icon,
            source: 'sms',
            dateISO: qItem.dateISO || getTodayISO(),
            member: qItem.member || members[0]
          });
          lastSmsExpenseId = created.id;
          state.smsQueue = (state.smsQueue || []).filter((x) => x.id !== qItem.id);
          saveState(true);
          renderSmsQueue();
          showSmsFeedback('success', `Saved to expenses: ${created.label} (${formatQAR(created.amount)})`);
        });
        btns.appendChild(discBtn);
        btns.appendChild(saveBtn);
        foot.appendChild(btns);

        li.appendChild(top);
        li.appendChild(mid);
        li.appendChild(foot);
        queueList.appendChild(li);
      });
    }

    function handleSmsText(rawText, fromShortcut = false) {
      const result = parseBankSms(rawText);
      if (!result.ok) {
        showSmsFeedback(result.type, result.reason);
        if (smsQuickEditEl) {
          smsQuickEditEl.classList.add('hidden');
          smsQuickEditEl.classList.remove('flex');
        }
        return false;
      }

      const chosenCategory = (!fromShortcut && smsCategorySelect && smsCategorySelect.value !== 'auto')
        ? smsCategorySelect.value
        : result.category;
      const chosenPayMethod = (!fromShortcut && smsPaySelect && smsPaySelect.value !== 'auto')
        ? smsPaySelect.value
        : result.paymentMethod;
      const catMeta = getCategoryMeta(chosenCategory);
      const defaultMember = (state.household && state.household.members && state.household.members[0]) || 'Me';

      // Always send to the Review Queue instead of silently saving unverified SMS
      if (!Array.isArray(state.smsQueue)) state.smsQueue = [];
      state.smsQueue.unshift({
        id: Date.now() + Math.random(),
        rawText: result.rawText || String(rawText || '').trim(),
        label: result.label,
        amountQAR: result.amountQAR,
        originalAmount: result.originalAmount,
        originalCurrency: result.originalCurrency,
        paymentMethod: chosenPayMethod,
        category: catMeta.id,
        dateISO: getTodayISO(),
        member: defaultMember,
        createdAt: Date.now()
      });
      saveState(true);
      renderSmsQueue();

      if (smsQuickEditEl) {
        smsQuickEditEl.classList.add('hidden');
        smsQuickEditEl.classList.remove('flex');
      }

      const cardTag = chosenPayMethod === 'credit' ? 'Credit Card' : 'Salary';
      const fxNote = result.originalCurrency !== getBaseCurrency()
        ? ` (${result.originalCurrency} ${result.originalAmount.toFixed(2)} → ${formatQAR(result.amountQAR)})`
        : ` (${formatQAR(result.amountQAR)})`;
      showSmsFeedback('success', `Queued for review (${cardTag}): ${result.label} [${catMeta.id}]${fxNote}. Confirm below to save.`);
      return true;
    }

    function undoLastAction() {
      if (!lastAction) return;
      const { list, id } = lastAction;
      if (Array.isArray(state[list])) {
        state[list] = state[list].filter((item) => item.id !== id);
        lastAction = null;
        saveState();
        render();
      }
      if (toastTimer) clearTimeout(toastTimer);
      toastEl.classList.add('opacity-0', 'pointer-events-none');
      toastEl.classList.remove('opacity-100');
    }

    function switchSpendSubtab(sub) {
      Object.entries(spendSubPanels).forEach(([k, el]) => {
        if (!el) return;
        if (k === sub) {
          el.classList.remove('hidden');
          el.classList.add('flex');
        } else {
          el.classList.add('hidden');
          el.classList.remove('flex');
        }
      });
    }

    function switchInvestSubtab(sub) {
      activeInvestSubtab = sub;
      const formWraps = {
        stocks: document.getElementById('add-form-wrap-stocks'),
        gold: document.getElementById('add-form-wrap-gold'),
        other: document.getElementById('add-form-wrap-other')
      };
      Object.entries(formWraps).forEach(([k, el]) => {
        if (!el) return;
        if (k === sub) {
          el.classList.remove('hidden');
          el.classList.add('flex');
        } else {
          el.classList.add('hidden');
          el.classList.remove('flex');
        }
      });
    }

    function renderListPager(key, totalCount, defaultSize) {
      const el = pagerEls[key];
      if (!el) return;
      el.innerHTML = '';
      if (totalCount <= defaultSize) {
        el.classList.add('hidden');
        return;
      }
      el.classList.remove('hidden');
      const cur = listLimits[key];
      if (cur < totalCount) {
        const moreBtn = document.createElement('button');
        moreBtn.type = 'button';
        moreBtn.className = 'text-xs font-semibold text-blue-600 hover:text-blue-700 px-3 py-1 rounded-lg bg-blue-50';
        moreBtn.textContent = `Show More (${totalCount - cur} left)`;
        moreBtn.addEventListener('click', () => {
          listLimits[key] += 8;
          render();
        });
        el.appendChild(moreBtn);
      }
      if (cur > defaultSize) {
        const lessBtn = document.createElement('button');
        lessBtn.type = 'button';
        lessBtn.className = 'text-xs font-semibold text-slate-500 hover:text-slate-700 px-3 py-1 rounded-lg bg-slate-100';
        lessBtn.textContent = 'Show Less';
        lessBtn.addEventListener('click', () => {
          listLimits[key] = defaultSize;
          render();
        });
        el.appendChild(lessBtn);
      }
    }

    // --- Tab Switching ---
    function switchTab(tabName) {
      activeTab = tabName;
      Object.entries(tabPanels).forEach(([key, el]) => {
        if (!el) return;
        if (key === tabName) {
          el.classList.remove('hidden');
          el.classList.add('flex');
        } else {
          el.classList.add('hidden');
          el.classList.remove('flex');
        }
      });

      const vp = document.getElementById('main-viewport');
      if (vp) vp.scrollTop = 0;

      document.querySelectorAll('.nav-tab-btn').forEach((btn) => {
        const isCurrent = btn.dataset.tab === tabName;
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        btn.classList.toggle('text-[#0d6e52]', isCurrent);
        btn.classList.toggle('font-bold', isCurrent);
        btn.classList.toggle('text-slate-600', !isCurrent);
        btn.classList.toggle('font-medium', !isCurrent);
      });

      document.querySelectorAll('.desktop-nav-btn').forEach((btn) => {
        const isCurrent = btn.dataset.tab === tabName;
        btn.setAttribute('aria-selected', isCurrent ? 'true' : 'false');
        btn.className = isCurrent
          ? 'desktop-nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold bg-emerald-50 text-[#0d6e52] transition text-start'
          : 'desktop-nav-btn flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition text-start';
      });

      if (tabName === 'summary') {
        summaryMode = 'month';
        selectedSummaryPeriod = '';
        document.querySelectorAll('.summary-mode-btn').forEach((b) => {
          const active = b.dataset.summaryMode === 'month';
          b.className = active
            ? 'summary-mode-btn py-2 rounded-xl text-xs font-bold bg-white text-slate-900 shadow-xs'
            : 'summary-mode-btn py-2 rounded-xl text-xs font-semibold text-slate-600';
        });
        renderSummary();
        if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
      } else if (tabName === 'invest') {
        render();
        if (typeof autoRefreshMarketPrices === 'function') autoRefreshMarketPrices(false);
      } else if (tabName === 'money') {
        render();
      }
    }

    // --- Salary-to-Salary Pay Period Engine ---
    function getSalaryCycleConfig() {
      const cfg = state.salaryCycleConfig || {};
      const day = Math.min(31, Math.max(1, parseInt(cfg.day, 10) || 25));
      const weekendMode = cfg.weekendMode || 'fri_sat';
      return { day, weekendMode };
    }

    function getSalaryPaydayISO(year, monthIndex) {
      const { day, weekendMode } = getSalaryCycleConfig();
      const lastDayOfMonth = new Date(year, monthIndex + 1, 0).getDate();
      const clampedDay = Math.min(day, lastDayOfMonth);
      const d = new Date(year, monthIndex, clampedDay);
      const dow = d.getDay();
      if (weekendMode === 'fri_sat') {
        if (dow === 5) d.setDate(d.getDate() - 1);
        else if (dow === 6) d.setDate(d.getDate() - 2);
      } else if (weekendMode === 'fri_sat_next') {
        if (dow === 5) d.setDate(d.getDate() + 2);
        else if (dow === 6) d.setDate(d.getDate() + 1);
      } else if (weekendMode === 'sat_sun') {
        if (dow === 6) d.setDate(d.getDate() - 1);
        else if (dow === 0) d.setDate(d.getDate() - 2);
      } else if (weekendMode === 'sat_sun_next') {
        if (dow === 6) d.setDate(d.getDate() + 2);
        else if (dow === 0) d.setDate(d.getDate() + 1);
      }
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    }

    function addDaysISO(iso, deltaDays) {
      const [y, m, d] = iso.split('-').map(Number);
      const dt = new Date(y, m - 1, d + deltaDays);
      return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    function formatCycleLabel(startISO, endISO) {
      const [sy, sm, sd] = startISO.split('-').map(Number);
      const [ey, em, ed] = endISO.split('-').map(Number);
      const sTxt = new Date(sy, sm - 1, sd).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const eTxt = new Date(ey, em - 1, ed).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      return sy === ey ? `${sTxt} – ${eTxt}, ${ey}` : `${sTxt}, ${sy} – ${eTxt}, ${ey}`;
    }

    function getSalaryCycleForDate(dateISO) {
      const clean = (dateISO && /^\d{4}-\d{2}-\d{2}$/.test(dateISO)) ? dateISO : getTodayISO();
      const [y, m] = clean.split('-').map(Number);
      const thisPayday = getSalaryPaydayISO(y, m - 1);
      let startY = y;
      let startM = m - 1;
      if (clean < thisPayday) {
        startM -= 1;
        if (startM < 0) { startM = 11; startY -= 1; }
      }
      const startISO = getSalaryPaydayISO(startY, startM);
      let nextY = startY;
      let nextM = startM + 1;
      if (nextM > 11) { nextM = 0; nextY += 1; }
      const endISO = addDaysISO(getSalaryPaydayISO(nextY, nextM), -1);
      const id = `${startY}-${String(startM + 1).padStart(2, '0')}`;
      return { id, startISO, endISO, label: formatCycleLabel(startISO, endISO) };
    }

    function getSalaryCycleById(cycleId) {
      const [y, m] = String(cycleId || '').split('-').map(Number);
      if (!y || !m) return getSalaryCycleForDate(getTodayISO());
      const startISO = getSalaryPaydayISO(y, m - 1);
      let nextY = y;
      let nextM = m;
      if (nextM > 11) { nextM = 0; nextY += 1; }
      const endISO = addDaysISO(getSalaryPaydayISO(nextY, nextM), -1);
      return { id: cycleId, startISO, endISO, label: formatCycleLabel(startISO, endISO) };
    }

    function getAvailablePeriods(mode) {
      const today = getTodayISO();
      const currentPeriod = mode === 'month' ? getSalaryCycleForDate(today).id : today.slice(0, 4);
      const set = new Set([currentPeriod]);

      const collect = (arr) => {
        (arr || []).forEach((item) => {
          const d = item.dateISO || today;
          set.add(mode === 'month' ? getSalaryCycleForDate(d).id : d.slice(0, 4));
        });
      };
      collect(state.expenses);
      collect(state.incomes);
      collect(state.savingsTransfers);
      collect(state.ccPayments);
      collect(state.tradeLog);
      collect(state.goldHoldings);
      collect(state.otherInvestments);

      return Array.from(set).sort().reverse();
    }

    function renderSummary() {
      const today = getTodayISO();
      const currentCycleId = getSalaryCycleForDate(today).id;
      let periodNice = 'All Time';

      if (summaryMode === 'all') {
        summaryPeriodWrapEl.classList.add('hidden');
      } else {
        summaryPeriodWrapEl.classList.remove('hidden');
        const periods = getAvailablePeriods(summaryMode);
        if (!selectedSummaryPeriod || !periods.includes(selectedSummaryPeriod)) {
          selectedSummaryPeriod = periods[0];
        }
        summaryPeriodSelect.innerHTML = '';
        periods.forEach((p) => {
          const opt = document.createElement('option');
          opt.value = p;
          if (summaryMode === 'month') {
            const cyc = getSalaryCycleById(p);
            opt.textContent = p === currentCycleId ? `${cyc.label} (Current)` : cyc.label;
          } else {
            opt.textContent = `Year ${p}`;
          }
          if (p === selectedSummaryPeriod) opt.selected = true;
          summaryPeriodSelect.appendChild(opt);
        });
        periodNice = summaryMode === 'month'
          ? getSalaryCycleById(selectedSummaryPeriod).label
          : `Year ${selectedSummaryPeriod}`;
      }

      const matchesPeriod = (item) => {
        if (summaryMode === 'all') return true;
        const d = item.dateISO || today;
        return summaryMode === 'month'
          ? getSalaryCycleForDate(d).id === selectedSummaryPeriod
          : d.slice(0, 4) === selectedSummaryPeriod;
      };

      const filteredIncomes = state.incomes.filter(matchesPeriod);
      const filteredExpenses = state.expenses.filter(matchesPeriod);
      const filteredSavings = state.savingsTransfers.filter(matchesPeriod);
      const filteredCcPayments = state.ccPayments.filter(matchesPeriod);
      const filteredBuys = state.tradeLog.filter((t) => t.type === 'BUY' && matchesPeriod(t));
      const filteredGold = state.goldHoldings.filter(matchesPeriod);
      const filteredOther = state.otherInvestments.filter(matchesPeriod);

      const earnedTotal = filteredIncomes.reduce((s, i) => s + i.amount, 0);
      const spentTotal = filteredExpenses.reduce((s, e) => s + e.amount, 0);
      const savedTotal = filteredSavings
        .filter((t) => t.deductFromSalary !== false)
        .reduce((s, t) => s + t.amount, 0);
      const investedTotal =
        filteredBuys
          .filter((b) => b.funding && b.funding !== 'Already Owned' && b.funding !== 'Brokerage Cash')
          .reduce((s, b) => s + (b.totalQAR || 0), 0) +
        filteredGold
          .filter((g) => g.fundingSource === 'salary' || g.fundingSource === 'savings' || (!g.fundingSource && g.deductFromSalary))
          .reduce((s, g) => s + Number(g.totalPaid || g.costPaid || 0), 0) +
        filteredOther
          .filter((o) => o.fundingSource === 'salary' || o.fundingSource === 'savings' || o.fundingSource === 'pakistan')
          .reduce((s, o) => s + Number(o.costQAR || 0), 0);

      periodEarnedEl.textContent = formatQAR(earnedTotal, 0);
      periodSpentEl.textContent = formatQAR(spentTotal, 0);
      periodSavedEl.textContent = formatQAR(savedTotal, 0);
      periodInvestedEl.textContent = formatQAR(investedTotal, 0);

      const kpiEarnedSubEl = document.getElementById('kpi-earned-sub');
      const kpiSpentPctEl = document.getElementById('kpi-spent-pct');
      const kpiSavedPctEl = document.getElementById('kpi-saved-pct');
      const kpiInvestedPctEl = document.getElementById('kpi-invested-pct');
      if (kpiEarnedSubEl) kpiEarnedSubEl.textContent = `${filteredIncomes.length} income ${filteredIncomes.length === 1 ? 'entry' : 'entries'}`;
      if (kpiSpentPctEl) kpiSpentPctEl.textContent = earnedTotal > 0 ? `${((spentTotal / earnedTotal) * 100).toFixed(1)}% of income` : `${filteredExpenses.length} expenses`;
      if (kpiSavedPctEl) kpiSavedPctEl.textContent = earnedTotal > 0 ? `${((savedTotal / earnedTotal) * 100).toFixed(1)}% savings rate` : `${filteredSavings.length} transfers`;
      if (kpiInvestedPctEl) kpiInvestedPctEl.textContent = earnedTotal > 0 ? `${((investedTotal / earnedTotal) * 100).toFixed(1)}% of income` : 'Stocks, Gold & Other';

      storyPeriodBadgeEl.textContent = periodNice;
      if (earnedTotal === 0 && spentTotal === 0 && savedTotal === 0 && investedTotal === 0) {
        moneyStoryTextEl.textContent = `Nothing logged for ${periodNice} yet. Add your salary, expenses, savings, or investments to see your simple summary here.`;
        barSpentEl.style.width = '0%';
        barSavedEl.style.width = '0%';
        barInvestedEl.style.width = '0%';
        ['donut-spent', 'donut-saved', 'donut-invested'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.setAttribute('stroke-dasharray', '0 289.03');
        });
        const dcp = document.getElementById('donut-center-pct');
        if (dcp) dcp.textContent = '0%';
        ['legend-spent-pct', 'legend-saved-pct', 'legend-invested-pct', 'legend-left-pct'].forEach((id) => {
          const el = document.getElementById(id);
          if (el) el.textContent = '0%';
        });
      } else {
        const base = Math.max(earnedTotal, spentTotal + savedTotal + investedTotal, 1);
        const spentPct = Math.min(100, Math.round((spentTotal / base) * 100));
        const savedPct = Math.min(100 - spentPct, Math.round((savedTotal / base) * 100));
        const invPct = Math.min(100 - spentPct - savedPct, Math.round((investedTotal / base) * 100));
        barSpentEl.style.width = `${spentPct}%`;
        barSavedEl.style.width = `${savedPct}%`;
        barInvestedEl.style.width = `${invPct}%`;

        const circ = 289.03;
        const dSpent = (spentPct / 100) * circ;
        const dSaved = (savedPct / 100) * circ;
        const dInv = (invPct / 100) * circ;
        const leftPct = Math.max(0, 100 - spentPct - savedPct - invPct);
        const wealthRate = earnedTotal > 0 ? Math.min(100, Math.round(((savedTotal + investedTotal) / earnedTotal) * 100)) : 0;

        const donutSpentEl = document.getElementById('donut-spent');
        const donutSavedEl = document.getElementById('donut-saved');
        const donutInvestedEl = document.getElementById('donut-invested');
        const donutCenterPctEl = document.getElementById('donut-center-pct');
        if (donutSpentEl) {
          donutSpentEl.setAttribute('stroke-dasharray', `${dSpent.toFixed(2)} ${circ}`);
          donutSpentEl.setAttribute('stroke-dashoffset', '0');
        }
        if (donutSavedEl) {
          donutSavedEl.setAttribute('stroke-dasharray', `${dSaved.toFixed(2)} ${circ}`);
          donutSavedEl.setAttribute('stroke-dashoffset', `-${dSpent.toFixed(2)}`);
        }
        if (donutInvestedEl) {
          donutInvestedEl.setAttribute('stroke-dasharray', `${dInv.toFixed(2)} ${circ}`);
          donutInvestedEl.setAttribute('stroke-dashoffset', `-${(dSpent + dSaved).toFixed(2)}`);
        }
        if (donutCenterPctEl) donutCenterPctEl.textContent = `${wealthRate}%`;
        const ls = document.getElementById('legend-spent-pct');
        const lsv = document.getElementById('legend-saved-pct');
        const li = document.getElementById('legend-invested-pct');
        const ll = document.getElementById('legend-left-pct');
        if (ls) ls.textContent = `${spentPct}%`;
        if (lsv) lsv.textContent = `${savedPct}%`;
        if (li) li.textContent = `${invPct}%`;
        if (ll) ll.textContent = `${leftPct}%`;

        const netLeft = earnedTotal - spentTotal - savedTotal - investedTotal;
        const statusNote = earnedTotal > 0
          ? (netLeft >= 0 ? `${formatQAR(netLeft, 0)} left` : `${formatQAR(Math.abs(netLeft), 0)} over income`)
          : `${formatQAR(savedTotal + investedTotal, 0)} saved & invested`;

        moneyStoryTextEl.textContent =
          `Earned ${formatQAR(earnedTotal, 0)} • Spent ${formatQAR(spentTotal, 0)} • Saved ${formatQAR(savedTotal, 0)} • Invested ${formatQAR(investedTotal, 0)} (${statusNote}).`;

        const donutTableWrap = document.getElementById('donut-table-wrap');
        if (donutTableWrap && window.MizanFeatures && window.MizanFeatures.buildChartTableHtml) {
          donutTableWrap.innerHTML = window.MizanFeatures.buildChartTableHtml({
            caption: `Income allocation for ${periodNice}`,
            headers: ['Bucket', 'Amount', 'Share'],
            rows: [
              ['Earned', formatQAR(earnedTotal, 0), '100%'],
              ['Spent', formatQAR(spentTotal, 0), `${spentPct}%`],
              ['Saved', formatQAR(savedTotal, 0), `${savedPct}%`],
              ['Invested', formatQAR(investedTotal, 0), `${invPct}%`],
              ['Unallocated / Left', formatQAR(Math.max(0, netLeft), 0), `${leftPct}%`]
            ]
          });
        }
      }

      const allIncome = state.incomes.reduce((s, i) => s + i.amount, 0);
      const allDebitExp = state.expenses.filter((e) => e.paymentMethod !== 'credit' && e.paymentMethod !== 'pakistan' && e.paymentMethod !== 'savings').reduce((s, e) => s + e.amount, 0);
      const allSavExp = state.expenses.filter((e) => e.paymentMethod === 'savings').reduce((s, e) => s + e.amount, 0);
      const allPkExp = state.expenses.filter((e) => e.paymentMethod === 'pakistan').reduce((s, e) => s + e.amount, 0);
      const allCcPaidSalary = state.ccPayments.reduce((s, p) => s + ((p.source || 'salary') !== 'savings' ? p.amount : 0), 0);
      const allCcPaidSavings = state.ccPayments.reduce((s, p) => s + (p.source === 'savings' ? p.amount : 0), 0);
      const allCcDue = computeCcBillDue(state.expenses, state.ccPayments);

      const allCashSavIn = state.savingsTransfers.reduce((s, t) => s + t.amount, 0);
      const allCashSavSal = state.savingsTransfers.reduce((s, t) => s + (t.deductFromSalary !== false ? t.amount : 0), 0);
      const allGoldSal = state.goldHoldings.reduce((s, g) => s + ((g.fundingSource === 'salary' || (!g.fundingSource && g.deductFromSalary)) ? (g.costPaid || g.totalPaid || 0) : 0), 0);
      const allGoldSav = state.goldHoldings.reduce((s, g) => s + (g.fundingSource === 'savings' ? (g.costPaid || g.totalPaid || 0) : 0), 0);
      const allStkSal = state.investments.reduce((s, inv) => s + (inv.costPaidFromSalaryQAR !== undefined ? inv.costPaidFromSalaryQAR : (inv.deductFromSalary ? (inv.costPaidQAR || 0) : 0)), 0);
      const allStkSav = state.investments.reduce((s, inv) => s + (inv.costPaidFromSavingsQAR || 0), 0);
      const allStkPk = state.investments.reduce((s, inv) => s + (inv.costPaidFromPkQAR || 0), 0);
      const allOthSal = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'salary' ? x.costQAR : 0), 0);
      const allOthSav = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'savings' ? x.costQAR : 0), 0);
      const allOthPk = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'pakistan' ? x.costQAR : 0), 0);

      const allPkIn = state.pkTransfers.reduce((s, t) => s + t.amountQAR, 0);
      const allPkSal = state.pkTransfers.reduce((s, t) => s + ((t.fundingSource === 'salary' || (!t.fundingSource && t.fromSalary !== false)) ? t.amountQAR : 0), 0);
      const allPkSav = state.pkTransfers.reduce((s, t) => s + (t.fundingSource === 'savings' ? t.amountQAR : 0), 0);

      const loanRecSalary = (typeof getLoanReceivedByDest === 'function' ? getLoanReceivedByDest('salary') : 0) + getBorrowedReceivedByDest('salary');
      const loanRecSavings = (typeof getLoanReceivedByDest === 'function' ? getLoanReceivedByDest('savings') : 0) + getBorrowedReceivedByDest('savings');
      const loanRecPk = (typeof getLoanReceivedByDest === 'function' ? getLoanReceivedByDest('pakistan') : 0) + getBorrowedReceivedByDest('pakistan');

      const nwSalary = allIncome + loanRecSalary - allDebitExp - allCcPaidSalary - allCashSavSal - allGoldSal - allStkSal - allOthSal - allPkSal;
      const nwSavings = allCashSavIn + loanRecSavings - allSavExp - allCcPaidSavings - allGoldSav - allStkSav - allOthSav - allPkSav;
      const nwPk = allPkIn + loanRecPk - allPkExp - allStkPk - allOthPk;

      let nwStocks = 0;
      let nwStocksCost = 0;
      state.investments.forEach((inv) => {
        nwStocks += convertToQAR(inv.shares * inv.currentPrice, inv.currency);
        nwStocksCost += convertToQAR(inv.shares * inv.buyPrice, inv.currency);
      });
      const nwStocksPl = nwStocks - nwStocksCost;
      const nwBrokerage = getBrokerageCashQAR();
      const nwGold = state.goldHoldings.reduce((s, g) => s + getGoldNetLiveValue(g), 0);
      const nwGoldGrams = state.goldHoldings.reduce((s, g) => s + g.grams, 0);
      const nwOther = state.otherInvestments.reduce((s, x) => s + x.currentQAR, 0);
      const nwLoansReceived = typeof getLoanReceivedTotal === 'function' ? getLoanReceivedTotal() : 0;
      const borrowedNwAdj = getBorrowedNetWorthAdjustment();
      const totalNetWorth = nwSalary + nwSavings + nwPk + nwStocks + nwBrokerage + nwGold + nwOther - allCcDue + borrowedNwAdj + getLoanGivenNetWorthTotal();

      netWorthTotalEl.textContent = formatQAR(totalNetWorth);
      nwSalaryEl.textContent = formatQAR(nwSalary, 0);
      nwSavingsEl.textContent = formatQAR(nwSavings, 0);
      nwPkEl.textContent = formatQAR(nwPk, 0);
      nwPkPkrEl.textContent = getRemitMeta().code === 'NONE' ? '' : `${getRemitMeta().code} ${Math.round(nwPk / (fxToQar[getRemitMeta().code] || 0.0129)).toLocaleString('en-US')}`;
      nwStocksEl.textContent = formatQAR(nwStocks + nwBrokerage, 0);
      nwStocksPlEl.textContent = nwBrokerage > 0
        ? `Gain/Loss: ${nwStocksPl >= 0 ? '+' : ''}${formatQAR(nwStocksPl, 0)} • +${formatQAR(nwBrokerage, 0)} cash`
        : `Gain/Loss: ${nwStocksPl >= 0 ? '+' : ''}${formatQAR(nwStocksPl, 0)}`;
      nwGoldEl.textContent = formatQAR(nwGold, 0);
      nwGoldGEl.textContent = `${nwGoldGrams.toFixed(2)} g`;
      nwOtherEl.textContent = formatQAR(nwOther, 0);
      nwCcDueEl.textContent = `Card Bill: ${formatQAR(allCcDue, 0)}`;
      const nwLoanRecEl = document.getElementById('nw-loan-received');
      const nwLoanOutEl = document.getElementById('nw-loan-outstanding');
      if (nwLoanRecEl) nwLoanRecEl.textContent = formatQAR(nwLoansReceived, 0);
      if (nwLoanOutEl) nwLoanOutEl.textContent = `Due Back: ${formatQAR(typeof getLoanOutstandingTotal === 'function' ? getLoanOutstandingTotal() : 0, 0)}`;
      if (typeof renderMomBarChart === 'function') renderMomBarChart();
      if (typeof recordAndRenderNetWorthTrend === 'function') recordAndRenderNetWorthTrend(totalNetWorth);

      summaryPayBreakdownEl.innerHTML = '';
      if (filteredExpenses.length === 0) {
        summaryPayBreakdownEl.innerHTML = `<p class="text-xs text-slate-500 text-center py-2">No expenses in ${periodNice}.</p>`;
      } else {
        const payGroups = [
          { label: '💵 Salary Cash', amt: filteredExpenses.filter((e) => e.paymentMethod !== 'credit' && e.paymentMethod !== 'pakistan' && e.paymentMethod !== 'savings').reduce((s, e) => s + e.amount, 0), color: 'bg-blue-500' },
          { label: '💰 Cash Savings', amt: filteredExpenses.filter((e) => e.paymentMethod === 'savings').reduce((s, e) => s + e.amount, 0), color: 'bg-teal-500' },
          { label: '💳 Credit Card', amt: filteredExpenses.filter((e) => e.paymentMethod === 'credit').reduce((s, e) => s + e.amount, 0), color: 'bg-purple-500' },
          { label: '🌍 Home Account', amt: filteredExpenses.filter((e) => e.paymentMethod === 'pakistan').reduce((s, e) => s + e.amount, 0), color: 'bg-emerald-500' }
        ].filter((g) => g.amt > 0);

        payGroups.forEach((g) => {
          const pct = spentTotal > 0 ? Math.round((g.amt / spentTotal) * 100) : 0;
          const row = document.createElement('div');
          row.innerHTML = `
            <div class="flex items-center justify-between text-xs mb-1">
              <span class="font-semibold text-slate-700">${g.label}</span>
              <span class="font-bold text-slate-900 tabular-nums">${formatQAR(g.amt, 0)} <span class="text-xs text-slate-500 font-medium">${pct}%</span></span>
            </div>
            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full ${g.color} rounded-full" style="width: ${pct}%"></div>
            </div>
          `;
          summaryPayBreakdownEl.appendChild(row);
        });
      }

      summaryIncomeLabelEl.textContent = periodNice;
      summarySpendLabelEl.textContent = `${filteredExpenses.length} items`;

      summaryIncomeBreakdownEl.innerHTML = '';
      if (filteredIncomes.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'text-xs text-slate-500 text-center py-3';
        empty.textContent = `No income logged for ${periodNice}.`;
        summaryIncomeBreakdownEl.appendChild(empty);
      } else {
        const bySource = {};
        filteredIncomes.forEach((inc) => {
          const key = inc.label || (inc.type === 'salary' ? 'Monthly Salary' : 'Bonus');
          if (!bySource[key]) bySource[key] = { label: key, icon: inc.icon, total: 0, count: 0 };
          bySource[key].total += inc.amount;
          bySource[key].count += 1;
        });

        Object.values(bySource)
          .sort((a, b) => b.total - a.total)
          .forEach((src) => {
            const pct = earnedTotal > 0 ? Math.round((src.total / earnedTotal) * 100) : 0;
            const row = document.createElement('div');
            row.innerHTML = `
              <div class="flex items-center justify-between text-xs mb-1">
                <span class="font-semibold text-slate-700 truncate">${src.icon} ${src.label} <span class="text-slate-500 font-normal">(${src.count})</span></span>
                <span class="font-bold text-emerald-600 tabular-nums shrink-0 ms-2">${formatQAR(src.total)} <span class="text-xs text-slate-500 font-medium">${pct}%</span></span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-emerald-500 rounded-full" style="width: ${pct}%"></div>
              </div>
            `;
            summaryIncomeBreakdownEl.appendChild(row);
          });
      }

      summarySpendBreakdownEl.innerHTML = '';
      if (filteredExpenses.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'text-xs text-slate-500 text-center py-3';
        empty.textContent = `No expenses logged for ${periodNice}.`;
        summarySpendBreakdownEl.appendChild(empty);
      } else {
        const byCat = {};
        filteredExpenses.forEach((exp) => {
          const parts = (window.MizanFeatures && window.MizanFeatures.getExpenseCategoryBreakdown)
            ? window.MizanFeatures.getExpenseCategoryBreakdown(exp)
            : [{ category: exp.category || 'Other', amount: exp.amount, note: '' }];
          parts.forEach((part) => {
            const catId = part.category || 'Other';
            const meta = getCategoryMeta(catId);
            if (!byCat[catId]) {
              byCat[catId] = { id: catId, icon: meta.icon, total: 0, count: 0, items: {} };
            }
            byCat[catId].total += Number(part.amount || 0);
            byCat[catId].count += 1;
            const itemName = part.note || exp.label || catId;
            byCat[catId].items[itemName] = (byCat[catId].items[itemName] || 0) + Number(part.amount || 0);
          });
        });

        Object.values(byCat)
          .sort((a, b) => b.total - a.total)
          .forEach((cat) => {
            const pct = spentTotal > 0 ? Math.round((cat.total / spentTotal) * 100) : 0;
            const wrap = document.createElement('div');
            wrap.className = 'pb-3 border-b border-slate-100 last:border-b-0 last:pb-0';

            const header = document.createElement('div');
            header.className = 'flex items-center justify-between text-xs mb-1';

            const leftLabel = document.createElement('span');
            leftLabel.className = 'font-semibold text-slate-800 truncate';
            leftLabel.textContent = `${cat.icon} ${cat.id} (${cat.count})`;

            const rightVal = document.createElement('span');
            rightVal.className = 'font-bold text-slate-900 tabular-nums shrink-0 ms-2';
            rightVal.textContent = `${formatQAR(cat.total)} (${pct}%)`;

            header.appendChild(leftLabel);
            header.appendChild(rightVal);

            const barOuter = document.createElement('div');
            barOuter.className = 'w-full h-2 bg-slate-100 rounded-full overflow-hidden mb-2';
            const barInner = document.createElement('div');
            barInner.className = 'h-full bg-blue-500 rounded-full';
            barInner.style.width = `${pct}%`;
            barOuter.appendChild(barInner);

            const itemList = document.createElement('div');
            itemList.className = 'flex flex-wrap gap-1.5';
            Object.entries(cat.items)
              .sort((a, b) => b[1] - a[1])
              .slice(0, 8)
              .forEach(([itemName, itemTotal]) => {
                const tag = document.createElement('span');
                tag.className = 'text-xs bg-slate-50 border border-slate-200 text-slate-700 px-2 py-0.5 rounded-lg tabular-nums';
                const incPctTxt = earnedTotal > 0 ? ` (${((itemTotal / earnedTotal) * 100).toFixed(1)}% inc)` : '';
                tag.textContent = `${itemName}: ${formatQAR(itemTotal, 0)}${incPctTxt}`;
                itemList.appendChild(tag);
              });

            wrap.appendChild(header);
            wrap.appendChild(barOuter);
            wrap.appendChild(itemList);
            summarySpendBreakdownEl.appendChild(wrap);
          });
      }

      const memCard = document.getElementById('reports-member-breakdown-card');
      const memBody = document.getElementById('reports-member-breakdown');
      if (memCard && memBody) {
        const hhOn = Boolean(state.household && state.household.enabled);
        memCard.classList.toggle('hidden', !hhOn);
        if (hhOn) {
          memBody.innerHTML = '';
          const byMem = {};
          const m1 = (state.household.members && state.household.members[0]) || 'Me';
          filteredExpenses.forEach((e) => {
            const who = e.member || m1;
            byMem[who] = (byMem[who] || 0) + Number(e.amount || 0);
          });
          const entries = Object.entries(byMem).sort((a, b) => b[1] - a[1]);
          if (entries.length === 0) {
            memBody.innerHTML = `<p class="text-xs text-slate-500">No expenses in ${periodNice}.</p>`;
          } else {
            entries.forEach(([who, amt]) => {
              const pct = spentTotal > 0 ? Math.round((amt / spentTotal) * 100) : 0;
              const div = document.createElement('div');
              div.innerHTML = `
                <div class="flex justify-between text-xs mb-1">
                  <span class="font-semibold text-slate-800">${who}</span>
                  <span class="font-bold text-slate-900 tabular-nums">${formatQAR(amt, 0)} (${pct}%)</span>
                </div>
                <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div class="h-full bg-[#0d6e52] rounded-full" style="width:${pct}%"></div>
                </div>
              `;
              memBody.appendChild(div);
            });
          }
        }
      }

      if (summaryQuickpickBreakdownEl) {
        if (summaryQpLabelEl) summaryQpLabelEl.textContent = periodNice;
        const quickPickLookup = new Map();
        getCategories().forEach((c) => {
          (c.subItems || []).forEach((qp) => {
            const k = qp.trim().toLowerCase();
            if (k && !quickPickLookup.has(k)) {
              quickPickLookup.set(k, { label: qp.trim(), icon: c.icon || '⚡', cat: c.label });
            }
          });
        });

        const qpTotals = {};
        let qpGrandTotal = 0;
        filteredExpenses.forEach((exp) => {
          const cleanLbl = (exp.label || '').trim();
          const key = cleanLbl.toLowerCase();
          if (quickPickLookup.has(key)) {
            const info = quickPickLookup.get(key);
            if (!qpTotals[key]) {
              qpTotals[key] = { label: info.label, icon: info.icon, cat: info.cat, total: 0, count: 0 };
            }
            qpTotals[key].total += exp.amount;
            qpTotals[key].count += 1;
            qpGrandTotal += exp.amount;
          }
        });

        const qpRows = Object.values(qpTotals).sort((a, b) => b.total - a.total);
        summaryQuickpickBreakdownEl.innerHTML = '';

        if (qpRows.length === 0) {
          if (summaryQpTotalEl) {
            summaryQpTotalEl.textContent = quickPickLookup.size === 0
              ? 'Add quick picks when logging expenses to track them here.'
              : `No frequent items spent in ${periodNice}.`;
          }
          const empty = document.createElement('p');
          empty.className = 'text-xs text-slate-500 text-center py-2';
          empty.textContent = 'Log expenses using Quick Picks to see what % of your income goes to each item.';
          summaryQuickpickBreakdownEl.appendChild(empty);
        } else {
          const totalIncPct = earnedTotal > 0 ? ((qpGrandTotal / earnedTotal) * 100).toFixed(1) : null;
          if (summaryQpTotalEl) {
            summaryQpTotalEl.textContent = totalIncPct !== null
              ? `Total: ${formatQAR(qpGrandTotal)} • ${totalIncPct}% of income`
              : `Total: ${formatQAR(qpGrandTotal)} (add income to see % of income)`;
          }

          qpRows.forEach((row) => {
            const incPct = earnedTotal > 0 ? (row.total / earnedTotal) * 100 : null;
            const barPct = incPct !== null ? Math.min(100, incPct) : (qpGrandTotal > 0 ? (row.total / qpGrandTotal) * 100 : 0);

            const itemEl = document.createElement('div');
            const top = document.createElement('div');
            top.className = 'flex items-center justify-between text-xs mb-1 gap-2';

            const left = document.createElement('span');
            left.className = 'font-semibold text-slate-800 truncate';
            left.textContent = `${row.icon} ${row.label} (${row.count})`;

            const right = document.createElement('span');
            right.className = 'font-bold text-slate-900 tabular-nums shrink-0';
            right.textContent = incPct !== null
              ? `${formatQAR(row.total, 0)} (${incPct.toFixed(1)}% of inc)`
              : formatQAR(row.total, 0);

            top.appendChild(left);
            top.appendChild(right);

            const barBg = document.createElement('div');
            barBg.className = 'w-full h-2 bg-slate-100 rounded-full overflow-hidden';
            const barFill = document.createElement('div');
            barFill.className = 'h-full bg-indigo-500 rounded-full';
            barFill.style.width = `${barPct.toFixed(1)}%`;
            barBg.appendChild(barFill);

            itemEl.appendChild(top);
            itemEl.appendChild(barBg);
            summaryQuickpickBreakdownEl.appendChild(itemEl);
          });
        }
      }

      const allYears = getAvailablePeriods('year');
      summaryYearlyTableEl.innerHTML = '';
      allYears.forEach((yr) => {
        const yInc = state.incomes.filter((i) => (i.dateISO || today).slice(0, 4) === yr).reduce((s, i) => s + i.amount, 0);
        const yExp = state.expenses.filter((e) => (e.dateISO || today).slice(0, 4) === yr).reduce((s, e) => s + e.amount, 0);
        const ySav = state.savingsTransfers.filter((t) => t.deductFromSalary !== false && (t.dateISO || today).slice(0, 4) === yr).reduce((s, t) => s + t.amount, 0);
        const row = document.createElement('div');
        row.className = 'rounded-xl bg-slate-50 border border-slate-100 p-2.5 flex items-center justify-between gap-2 text-xs';
        row.innerHTML = `
          <span class="font-bold text-slate-900 shrink-0">${yr}</span>
          <div class="flex items-center gap-3 tabular-nums text-xs">
            <span class="text-emerald-600 font-semibold">In ${formatQAR(yInc, 0)}</span>
            <span class="text-rose-600 font-semibold">Out ${formatQAR(yExp, 0)}</span>
            <span class="text-blue-600 font-semibold">Saved ${formatQAR(ySav, 0)}</span>
          </div>
        `;
        summaryYearlyTableEl.appendChild(row);
      });

      summaryCcPaymentsEl.innerHTML = '';
      if (filteredCcPayments.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'text-xs text-slate-500 text-center py-2';
        empty.textContent = `No credit card bill payments in ${periodNice}.`;
        summaryCcPaymentsEl.appendChild(empty);
      } else {
        filteredCcPayments.slice(0, 10).forEach((pay) => {
          const row = document.createElement('div');
          row.className = 'flex items-center justify-between text-xs py-1.5 border-b border-slate-100 last:border-b-0';

          const left = document.createElement('span');
          left.className = 'text-slate-700 font-medium';
          left.textContent = `💳 Card Bill Paid • ${pay.date}`;

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2';

          const amt = document.createElement('span');
          amt.className = 'font-bold text-purple-700 tabular-nums';
          amt.textContent = formatQAR(pay.amount);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', 'Delete credit card bill payment');
          delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center font-bold';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('ccPayments', pay.id));

          right.appendChild(amt);
          right.appendChild(delBtn);
          row.appendChild(left);
          row.appendChild(right);
          summaryCcPaymentsEl.appendChild(row);
        });
      }
    }

    function renderTradeLog() {
      if (tradeLogSymbolFilter) {
        tradeLogSymbolBarEl.classList.remove('hidden');
        tradeLogSymbolLabelEl.textContent = `Showing history for ${tradeLogSymbolFilter}`;
      } else {
        tradeLogSymbolBarEl.classList.add('hidden');
      }

      const filtered = state.tradeLog.filter((t) => {
        if (tradeLogFilter !== 'ALL' && t.type !== tradeLogFilter) return false;
        if (tradeLogSymbolFilter && t.symbol !== tradeLogSymbolFilter) return false;
        return true;
      });

      if (filtered.length === 0) {
        tradeLogEmptyEl.classList.remove('hidden');
        tradeLogListEl.classList.add('hidden');
        tradeLogListEl.innerHTML = '';
        return;
      }

      tradeLogEmptyEl.classList.add('hidden');
      tradeLogListEl.classList.remove('hidden');
      tradeLogListEl.innerHTML = '';

      const visibleLogs = filtered.slice(0, tradeLogPageSize);
      if (filtered.length > 5) {
        tradeLogPagerEl.classList.remove('hidden');
        tradeLogLoadMoreBtn.classList.toggle('hidden', visibleLogs.length >= filtered.length);
        tradeLogLoadMoreBtn.textContent = `Show More (${filtered.length - visibleLogs.length} left)`;
        tradeLogCollapseBtn.classList.toggle('hidden', tradeLogPageSize <= 5);
      } else {
        tradeLogPagerEl.classList.add('hidden');
      }

      visibleLogs.forEach((t) => {
        const li = document.createElement('li');
        li.className = 'expense-item flex items-center justify-between px-4 py-3 gap-2';

        const left = document.createElement('div');
        left.className = 'min-w-0';

        const top = document.createElement('div');
        top.className = 'flex items-center gap-1.5';

        const typeBadge = document.createElement('span');
        typeBadge.className = t.type === 'BUY'
          ? 'text-xs font-bold px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0'
          : 'text-xs font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 shrink-0';
        typeBadge.textContent = t.type;

        const title = document.createElement('p');
        title.className = 'text-xs font-bold text-slate-800 truncate';
        title.textContent = `${t.shares} ${t.symbol} @ ${t.currency} ${Number(t.price).toFixed(2)}`;

        top.appendChild(typeBadge);
        top.appendChild(title);

        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500 mt-0.5 truncate';
        sub.textContent = `${t.date} • ${t.funding || t.market}`;

        left.appendChild(top);
        left.appendChild(sub);

        const right = document.createElement('div');
        right.className = 'flex items-center gap-2 shrink-0 text-end';

        const valWrap = document.createElement('div');
        const totEl = document.createElement('p');
        totEl.className = 'text-xs font-bold text-slate-900 tabular-nums';
        totEl.textContent = formatQAR(t.totalQAR);
        valWrap.appendChild(totEl);

        if (t.type === 'SELL' && typeof t.realizedPlQAR === 'number') {
          const plEl = document.createElement('p');
          const sgn = t.realizedPlQAR >= 0 ? '+' : '';
          plEl.className = t.realizedPlQAR >= 0
            ? 'text-xs font-semibold text-emerald-600 tabular-nums'
            : 'text-xs font-semibold text-rose-600 tabular-nums';
          plEl.textContent = `Gain/Loss ${sgn}${formatQAR(t.realizedPlQAR, 0)}`;
          valWrap.appendChild(plEl);
        }

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', `Delete entry ${t.symbol}`);
        delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center text-sm font-bold';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => deleteItem('tradeLog', t.id));

        right.appendChild(valWrap);
        right.appendChild(delBtn);

        li.appendChild(left);
        li.appendChild(right);
        tradeLogListEl.appendChild(li);
      });
    }

    function computeCcBillDue(expenses, ccPayments) {
      const events = [];
      (expenses || []).forEach((e) => {
        if (e.paymentMethod === 'credit') {
          events.push({ ts: Number(e.id) || 0, dateISO: e.dateISO || '', type: 'charge', amt: Number(e.amount || 0) });
        }
      });
      (ccPayments || []).forEach((p) => {
        events.push({ ts: Number(p.id) || 0, dateISO: p.dateISO || '', type: 'pay', amt: Number(p.amount || 0) });
      });
      events.sort((a, b) => (a.dateISO || '').localeCompare(b.dateISO || '') || (a.ts - b.ts));
      let due = 0;
      events.forEach((ev) => {
        if (ev.type === 'charge') due += ev.amt;
        else due = Math.max(0, due - ev.amt);
      });
      return Number(due.toFixed(2));
    }

    // --- Main Render UI ---
    function render() {
      const totalIncome = state.incomes.reduce((s, i) => s + i.amount, 0);
      const debitExpenses = state.expenses
        .filter((e) => e.paymentMethod !== 'credit' && e.paymentMethod !== 'pakistan' && e.paymentMethod !== 'savings')
        .reduce((s, e) => s + e.amount, 0);
      const savingsExpenses = state.expenses
        .filter((e) => e.paymentMethod === 'savings')
        .reduce((s, e) => s + e.amount, 0);
      const pkExpenses = state.expenses
        .filter((e) => e.paymentMethod === 'pakistan')
        .reduce((s, e) => s + e.amount, 0);
      const creditExpenses = state.expenses
        .filter((e) => e.paymentMethod === 'credit')
        .reduce((s, e) => s + e.amount, 0);

      const totalPkAdded = state.pkTransfers.reduce((s, t) => s + t.amountQAR, 0);
      const totalPkSentFromSalary = state.pkTransfers.reduce(
        (s, t) => s + ((t.fundingSource === 'salary' || (!t.fundingSource && t.fromSalary !== false)) ? t.amountQAR : 0),
        0
      );
      const totalPkSentFromSavings = state.pkTransfers.reduce(
        (s, t) => s + (t.fundingSource === 'savings' ? t.amountQAR : 0),
        0
      );
      const otherInvPaidFromSalary = state.otherInvestments.reduce(
        (s, x) => s + (x.fundingSource === 'salary' ? x.costQAR : 0),
        0
      );
      const otherInvPaidFromSavings = state.otherInvestments.reduce(
        (s, x) => s + (x.fundingSource === 'savings' ? x.costQAR : 0),
        0
      );
      const otherInvPaidFromPk = state.otherInvestments.reduce(
        (s, x) => s + (x.fundingSource === 'pakistan' ? x.costQAR : 0),
        0
      );
      const totalOtherInvValueQAR = state.otherInvestments.reduce((s, x) => s + x.currentQAR, 0);

      const totalInvestPaidFromPk = state.investments.reduce(
        (s, inv) => s + (inv.costPaidFromPkQAR || 0),
        0
      );
      const loanRecSalary = getLoanReceivedByDest('salary') + getBorrowedReceivedByDest('salary');
      const loanRecSavings = getLoanReceivedByDest('savings') + getBorrowedReceivedByDest('savings');
      const loanRecPk = getLoanReceivedByDest('pakistan') + getBorrowedReceivedByDest('pakistan');
      const pkAccountBalance = Number((totalPkAdded + loanRecPk - pkExpenses - totalInvestPaidFromPk - otherInvPaidFromPk).toFixed(2));
      const totalCcPaid = state.ccPayments.reduce((s, p) => s + p.amount, 0);
      const totalCcPaidSalary = state.ccPayments.reduce((s, p) => s + ((p.source || 'salary') !== 'savings' ? p.amount : 0), 0);
      const totalCcPaidSavings = state.ccPayments.reduce((s, p) => s + (p.source === 'savings' ? p.amount : 0), 0);
      const ccBillDue = computeCcBillDue(state.expenses, state.ccPayments);

      const totalCashSavings = state.savingsTransfers.reduce((s, t) => s + t.amount, 0);
      const totalCashSavingsFromSalary = state.savingsTransfers.reduce(
        (s, t) => s + (t.deductFromSalary !== false ? t.amount : 0),
        0
      );
      const totalGoldPaidFromSalary = state.goldHoldings.reduce(
        (s, g) => s + ((g.fundingSource === 'salary' || (!g.fundingSource && g.deductFromSalary)) ? (g.costPaid || g.totalPaid || 0) : 0),
        0
      );
      const totalGoldPaidFromSavings = state.goldHoldings.reduce(
        (s, g) => s + (g.fundingSource === 'savings' ? (g.costPaid || g.totalPaid || 0) : 0),
        0
      );
      const totalInvestPaidFromSalary = state.investments.reduce(
        (s, inv) => s + (inv.costPaidFromSalaryQAR !== undefined ? inv.costPaidFromSalaryQAR : (inv.deductFromSalary ? (inv.costPaidQAR || 0) : 0)),
        0
      );
      const totalInvestPaidFromSavings = state.investments.reduce(
        (s, inv) => s + (inv.costPaidFromSavingsQAR || 0),
        0
      );
      const totalInvestedFromSavings = Number((totalGoldPaidFromSavings + totalInvestPaidFromSavings + totalPkSentFromSavings + otherInvPaidFromSavings).toFixed(2));
      const netCashSavings = Number((totalCashSavings + loanRecSavings - savingsExpenses - totalCcPaidSavings - totalInvestedFromSavings).toFixed(2));

      const totalGoldGrams = state.goldHoldings.reduce((s, g) => s + g.grams, 0);
      const totalGoldLiveValue = state.goldHoldings.reduce((s, g) => s + getGoldNetLiveValue(g), 0);

      let totalInvestValueQAR = 0;
      let totalInvestCostQAR = 0;
      state.investments.forEach((inv) => {
        const curValQar = convertToQAR(inv.shares * inv.currentPrice, inv.currency);
        const costValQar = convertToQAR(inv.shares * inv.buyPrice, inv.currency);
        totalInvestValueQAR += curValQar;
        totalInvestCostQAR += costValQar;
      });
      const totalInvestPlQAR = totalInvestValueQAR - totalInvestCostQAR;
      const totalInvestPlPct = totalInvestCostQAR > 0 ? (totalInvestPlQAR / totalInvestCostQAR) * 100 : 0;

      const availableBalance =
        totalIncome + loanRecSalary - debitExpenses - totalCcPaidSalary - totalCashSavingsFromSalary - totalGoldPaidFromSalary - totalInvestPaidFromSalary - otherInvPaidFromSalary - totalPkSentFromSalary;
      const brokerageCashQAR = getBrokerageCashQAR();
      const totalInvestmentsCombined = totalInvestValueQAR + brokerageCashQAR + totalGoldLiveValue + totalOtherInvValueQAR;

      availableBalanceEl.textContent = formatQAR(availableBalance);
      const todayISOForHero = getTodayISO();
      const curCycObjForHero = getSalaryCycleForDate(todayISOForHero);
      if (activeSalaryCyclePillEl) {
        activeSalaryCyclePillEl.textContent = `Pay period: ${curCycObjForHero.label}`;
      }
      const nextPaydayISO = addDaysISO(curCycObjForHero.endISO, 1);
      const daysLeftInCycle = Math.max(1, daysBetweenISO(todayISOForHero, nextPaydayISO));
      const daysToPaydayEl = document.getElementById('days-to-payday');
      if (daysToPaydayEl) daysToPaydayEl.textContent = `${daysLeftInCycle}d`;
      const unpaidBillsPool = (state.recurringBills || [])
        .filter((b) => b.lastPaidCycleId !== curCycObjForHero.id)
        .reduce((s, b) => s + Number(b.amount || 0), 0);
      const safeToSpendDailyEl = document.getElementById('safe-to-spend-daily');
      if (safeToSpendDailyEl) {
        const safePool = Math.max(0, availableBalance - unpaidBillsPool);
        const sLbl = window.MizanExtras ? window.MizanExtras.t('hero_safe_per_day') : 'Safe to spend';
        const pDay = window.MizanExtras ? window.MizanExtras.t('hero_per_day') : '/ day';
        safeToSpendDailyEl.textContent = `${sLbl}: ${formatQAR(safePool / daysLeftInCycle, 0)} ${pDay}`;
      }
      const demoBannerEl = document.getElementById('demo-mode-banner');
      if (demoBannerEl) demoBannerEl.classList.toggle('hidden', !state.isDemoData);
      availableBalanceEl.classList.toggle('text-rose-200', availableBalance < 0);
      const curCycleId = getSalaryCycleForDate(getTodayISO()).id;
      const curCycleIncome = state.incomes
        .filter((i) => getSalaryCycleForDate(i.dateISO).id === curCycleId)
        .reduce((s, i) => s + Number(i.amount || 0), 0);
      const curCycleSpent = state.expenses
        .filter((e) => getSalaryCycleForDate(e.dateISO).id === curCycleId)
        .reduce((s, e) => s + Number(e.amount || 0), 0);
      const curMonthSaved = state.savingsTransfers
        .filter((t) => t.deductFromSalary !== false && getSalaryCycleForDate(t.dateISO).id === curCycleId)
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      headerTotalSavingsEl.textContent = formatQAR(netCashSavings);
      if (headerTotalInvestmentsEl) headerTotalInvestmentsEl.textContent = formatQAR(totalInvestmentsCombined);
      const heroInvEl = document.getElementById('hero-total-investments');
      if (heroInvEl) heroInvEl.textContent = formatQAR(totalInvestmentsCombined, 0);
      summaryIncomeEl.textContent = formatQAR(curCycleIncome, 0);
      totalAmountEl.textContent = formatQAR(curCycleSpent, 0);
      if (summaryCcDueEl) summaryCcDueEl.textContent = formatQAR(ccBillDue, 0);
      const heroCcEl = document.getElementById('hero-cc-due');
      if (heroCcEl) heroCcEl.textContent = formatQAR(ccBillDue, 0);
      if (summaryPkBalEl) summaryPkBalEl.textContent = formatQAR(pkAccountBalance, 0);
      const remitMeta = getRemitMeta();
      const pkrRateNow = fxToQar[remitMeta.code] || 0.0129;
      const pkBalPkr = Math.round(pkAccountBalance / pkrRateNow);
      if (summaryPkBalPkrEl) summaryPkBalPkrEl.textContent = remitMeta.code === 'NONE' ? '' : `${remitMeta.code} ${pkBalPkr.toLocaleString('en-US')}`;
      if (brokerageCashQarEl) {
        brokerageCashQarEl.textContent = formatQAR(brokerageCashQAR);
        brokerageCashQarEl.classList.toggle('text-rose-600', brokerageCashQAR < 0);
        const brokPkr = Math.round(brokerageCashQAR / pkrRateNow);
        brokerageCashPkrEl.textContent = brokerageCashQAR > 0 ? remitMeta.code === 'NONE' ? '' : `(≈ ${remitMeta.code} ${brokPkr.toLocaleString('en-US')})` : '';
        brokerageWithdrawToggleBtn.classList.toggle('hidden', brokerageCashQAR <= 0);
        if (brokerageCashQAR <= 0) brokerageWithdrawForm.classList.add('hidden');
      }
      if (investOwnBrokerageBtn) {
        investOwnBrokerageBtn.textContent = `💼 Uninvested Brokerage Cash (${formatQAR(brokerageCashQAR, 0)})`;
      }
      pkBalBadgeEl.textContent = remitMeta.code === 'NONE' ? formatQAR(pkAccountBalance) : `${remitMeta.code} ${pkBalPkr.toLocaleString('en-US')} • ${formatQAR(pkAccountBalance)}`;
      flowPkSentEl.textContent = '- ' + formatQAR(totalPkSentFromSalary);
      if (summarySavedCashEl) summarySavedCashEl.textContent = `Saved: ${formatQAR(curMonthSaved, 0)}`;
      const hBudTitle = document.getElementById('home-cycle-budget-title');
      const hBudSpent = document.getElementById('home-budget-spent');
      const hBudTotal = document.getElementById('home-budget-total');
      const hBudBar = document.getElementById('home-budget-bar');
      const hBudLeft = document.getElementById('home-budget-left-text');
      if (hBudTitle && hBudSpent && hBudTotal && hBudBar && hBudLeft) {
        const curCycObj = getSalaryCycleForDate(getTodayISO());
        hBudTitle.textContent = `Pay Period Budget (${curCycObj.label.split(',')[0]})`;
        hBudSpent.textContent = formatQAR(curCycleSpent, 0);
        hBudTotal.textContent = formatQAR(curCycleIncome, 0);
        const pctUsed = curCycleIncome > 0 ? Math.min(100, Math.round((curCycleSpent / curCycleIncome) * 100)) : 0;
        hBudBar.style.width = `${pctUsed}%`;
        if (curCycleIncome > 0) {
          const leftAmt = curCycleIncome - curCycleSpent;
          hBudLeft.textContent = leftAmt >= 0
            ? `${formatQAR(leftAmt, 0)} remaining (${pctUsed}% used)`
            : `${formatQAR(Math.abs(leftAmt), 0)} over pay period income`;
        } else {
          hBudLeft.textContent = 'Add salary to track your pay period budget';
        }
      }

      ccBillBadgeEl.textContent = `Due: ${formatQAR(ccBillDue)}`;
      ccPaidTotalNoteEl.textContent = `Charges: ${formatQAR(creditExpenses, 0)} • Paid: ${formatQAR(totalCcPaid, 0)}`;
      if (ccPayDateInput && !ccPayDateInput.value) ccPayDateInput.value = getTodayISO();
      if (ccPayListEl && ccPayEmptyEl && ccPayCountEl) {
        ccPayCountEl.textContent = state.ccPayments.length === 1 ? '1 payment' : `${state.ccPayments.length} payments`;
        if (state.ccPayments.length === 0) {
          ccPayEmptyEl.classList.remove('hidden');
          ccPayListEl.classList.add('hidden');
          ccPayListEl.innerHTML = '';
        } else {
          ccPayEmptyEl.classList.add('hidden');
          ccPayListEl.classList.remove('hidden');
          ccPayListEl.innerHTML = '';
          state.ccPayments.forEach((pay) => {
            const li = document.createElement('li');
            li.className = 'py-2 flex items-center justify-between gap-2';

            if (editingCcPaymentId === pay.id) {
              const wrap = document.createElement('div');
              wrap.className = 'flex flex-wrap items-center gap-1.5 w-full';

              const amtIn = document.createElement('input');
              amtIn.type = 'text';
              amtIn.inputMode = 'decimal';
              amtIn.value = fmtInputNum(pay.amount, 2);
              amtIn.className = 'w-24 px-2 py-1 rounded-lg bg-white border border-purple-300 text-xs font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-1 focus:ring-purple-500';

              const srcIn = document.createElement('select');
              srcIn.className = 'px-1.5 py-1 rounded-lg bg-white border border-purple-300 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-purple-500';
              srcIn.innerHTML = '<option value="salary">💵 Salary</option><option value="savings">💰 Savings</option>';
              srcIn.value = pay.source === 'savings' ? 'savings' : 'salary';

              const dtIn = document.createElement('input');
              dtIn.type = 'date';
              dtIn.value = pay.dateISO || getTodayISO();
              dtIn.className = 'px-2 py-1 rounded-lg bg-white border border-purple-300 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-purple-500';

              const sv = document.createElement('button');
              sv.type = 'button';
              sv.className = 'px-2.5 py-1 rounded-lg bg-purple-600 text-white text-xs font-semibold';
              sv.textContent = 'Save';
              sv.addEventListener('click', () => updateCcPayment(pay.id, amtIn.value, dtIn.value, srcIn.value));

              const cn = document.createElement('button');
              cn.type = 'button';
              cn.className = 'px-2 py-1 rounded-lg bg-slate-100 text-slate-600 text-xs font-semibold';
              cn.textContent = 'Cancel';
              cn.addEventListener('click', () => { editingCcPaymentId = null; render(); });

              wrap.appendChild(srcIn);
              wrap.appendChild(amtIn);
              wrap.appendChild(dtIn);
              wrap.appendChild(sv);
              wrap.appendChild(cn);
              li.appendChild(wrap);
              ccPayListEl.appendChild(li);
              return;
            }

            const left = document.createElement('div');
            left.className = 'min-w-0';
            const amtEl = document.createElement('p');
            amtEl.className = 'text-xs font-bold text-slate-800 tabular-nums';
            amtEl.textContent = `Paid ${formatQAR(pay.amount)}`;
            const dtEl = document.createElement('p');
            dtEl.className = 'text-xs text-slate-500';
            const srcBadgeTxt = pay.source === 'savings' ? 'From Cash Savings' : 'From Salary';
            dtEl.textContent = `${pay.date || formatShortDate(pay.dateISO)} • ${srcBadgeTxt}`;
            left.appendChild(amtEl);
            left.appendChild(dtEl);

            const right = document.createElement('div');
            right.className = 'flex items-center gap-1.5 shrink-0';

            const edBtn = document.createElement('button');
            edBtn.type = 'button';
            edBtn.className = 'px-2 py-1 rounded-lg text-xs font-semibold text-purple-700 bg-purple-50 hover:bg-purple-100 transition';
            edBtn.textContent = '✎ Edit';
            edBtn.addEventListener('click', () => { editingCcPaymentId = pay.id; render(); });

            const delBtn = document.createElement('button');
            delBtn.type = 'button';
            delBtn.setAttribute('aria-label', 'Delete credit card payment');
            delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
            delBtn.textContent = '×';
            delBtn.addEventListener('click', () => deleteItem('ccPayments', pay.id));

            right.appendChild(edBtn);
            right.appendChild(delBtn);
            li.appendChild(left);
            li.appendChild(right);
            ccPayListEl.appendChild(li);
          });
        }
      }

      flowIncomeEl.textContent = '+ ' + formatQAR(totalIncome);
      flowExpensesEl.textContent = '- ' + formatQAR(debitExpenses);
      flowCcPaidEl.textContent = '- ' + formatQAR(totalCcPaid);
      flowSavingsEl.textContent = '- ' + formatQAR(totalCashSavingsFromSalary);
      flowGoldPaidEl.textContent = '- ' + formatQAR(totalGoldPaidFromSalary);
      flowInvestPaidEl.textContent = '- ' + formatQAR(totalInvestPaidFromSalary);
      flowRemainingEl.textContent = formatQAR(availableBalance);
      flowRemainingEl.classList.toggle('text-rose-600', availableBalance < 0);
      flowRemainingEl.classList.toggle('text-slate-900', availableBalance >= 0);
      if (flowCcDueEl) flowCcDueEl.textContent = formatQAR(ccBillDue);

      cashSavingsTotalEl.textContent = formatQAR(netCashSavings);
      cashSavingsCountEl.textContent =
        state.savingsTransfers.length === 1 ? '1 entry' : `${state.savingsTransfers.length} entries`;
      if (totalInvestedFromSavings > 0) {
        cashSavingsInvestedNoteEl.textContent = `Invested from savings: -${formatQAR(totalInvestedFromSavings)}`;
        cashSavingsInvestedNoteEl.classList.remove('hidden');
      } else {
        cashSavingsInvestedNoteEl.classList.add('hidden');
      }
      const goalsReservedEl = document.getElementById('cash-savings-goals-note');
      if (goalsReservedEl) {
        const reservedForGoals = (state.savingsGoals || []).reduce((s, g) => s + Number(g.fromSalary || 0) + Number(g.fromSavings || 0), 0);
        if (reservedForGoals > 0) {
          const freeSav = Math.max(0, netCashSavings - reservedForGoals);
          goalsReservedEl.textContent = `Reserved for goals: ${formatQAR(reservedForGoals, 0)} • Free cash: ${formatQAR(freeSav, 0)}`;
          goalsReservedEl.classList.remove('hidden');
        } else {
          goalsReservedEl.classList.add('hidden');
        }
      }
      const totalGoldInvested = state.goldHoldings.reduce((s, g) => s + Number(g.totalPaid || g.costPaid || 0), 0);
      const totalGoldPl = totalGoldLiveValue - totalGoldInvested;
      const gPlSgn = totalGoldPl >= 0 ? '+' : '';
      goldValueTotalEl.textContent = formatQAR(totalGoldLiveValue);
      goldTotalCostEl.textContent = `Invested: ${formatQAR(totalGoldInvested)}`;
      goldGramsTotalEl.textContent = `${totalGoldGrams.toFixed(2)} g • Gain/Loss: ${gPlSgn}${formatQAR(totalGoldPl, 0)}`;
      goldGramsTotalEl.className = totalGoldPl > 0
        ? 'text-xs font-semibold text-emerald-600 mt-0.5 tabular-nums'
        : (totalGoldPl < 0
            ? 'text-xs font-semibold text-rose-600 mt-0.5 tabular-nums'
            : 'text-xs font-semibold text-slate-500 mt-0.5 tabular-nums');

      if (rate24kEl) rate24kEl.textContent = goldRates['24K'].toFixed(2);
      if (rate22kEl) rate22kEl.textContent = goldRates['22K'].toFixed(2);
      if (rate18kEl) rate18kEl.textContent = goldRates['18K'].toFixed(2);
      if (goldRateStatusEl) goldRateStatusEl.textContent = goldRates.source;
      const curCMeta = COMMODITY_META[selectedPurity] || COMMODITY_META['24K'];
      const curCRate = getCommodityUnitRateBase(selectedPurity);
      const selTitleEl = document.getElementById('selected-commodity-title');
      const selUnitEl = document.getElementById('selected-commodity-unit-label');
      const selBadgeEl = document.getElementById('commodity-live-rate-badge');
      if (selTitleEl) selTitleEl.textContent = curCMeta.label;
      if (selUnitEl) selUnitEl.textContent = `per ${curCMeta.unit}`;
      if (selBadgeEl && curCRate) selBadgeEl.textContent = formatQAR(curCRate, curCRate < 1 ? 4 : 2);

      const currentExpCycleId = getSalaryCycleForDate(getTodayISO()).id;
      const expCycles = getAvailablePeriods('month');
      const prevMonthVal = expenseMonthFilter === 'CURRENT' ? currentExpCycleId : expenseMonthFilter;
      expenseMonthFilterEl.innerHTML = '';
      expCycles.forEach((cid) => {
        const opt = document.createElement('option');
        opt.value = cid;
        const lbl = getSalaryCycleById(cid).label;
        opt.textContent = cid === currentExpCycleId ? `${lbl} (Current)` : lbl;
        expenseMonthFilterEl.appendChild(opt);
      });
      const allOpt = document.createElement('option');
      allOpt.value = 'ALL';
      allOpt.textContent = 'All Pay Periods';
      expenseMonthFilterEl.appendChild(allOpt);

      if (prevMonthVal === 'ALL') {
        expenseMonthFilterEl.value = 'ALL';
      } else if (expCycles.includes(prevMonthVal)) {
        expenseMonthFilterEl.value = prevMonthVal;
      } else {
        expenseMonthFilterEl.value = currentExpCycleId;
      }
      expenseMonthFilter = expenseMonthFilterEl.value;

      const filterToggleBtn = document.getElementById('toggle-expense-filters-btn');
      if (filterToggleBtn) {
        const hasActiveFilter = Boolean(expenseSearchQuery.trim()) || expensePayFilter !== 'ALL' || expenseMemberFilter !== 'ALL' || (expenseMonthFilter !== currentExpCycleId && expenseMonthFilter !== 'CURRENT');
        filterToggleBtn.textContent = hasActiveFilter ? 'Filter • Active' : 'Filter';
      }

      const sq = (expenseSearchQuery || '').trim().toLowerCase();
      const filteredExpList = state.expenses.filter((e) => {
        if (expenseMonthFilter !== 'ALL' && getSalaryCycleForDate(e.dateISO).id !== expenseMonthFilter) return false;
        const pm = e.paymentMethod || 'debit';
        if (expensePayFilter !== 'ALL' && pm !== expensePayFilter) return false;
        if (expenseMemberFilter !== 'ALL' && (e.member || 'Me') !== expenseMemberFilter) return false;
        if (sq) {
          const splitText = Array.isArray(e.splits) ? e.splits.map((s) => `${s.category} ${s.note || ''}`).join(' ') : '';
          const hay = `${e.label || ''} ${e.category || ''} ${splitText} ${e.member || ''} ${e.amount || ''} ${e.dateISO || ''} ${e.date || ''} ${pm === 'credit' ? 'card credit card' : (pm === 'pakistan' ? 'home account' : 'salary debit')}`.toLowerCase();
          if (!hay.includes(sq)) return false;
        }
        return true;
      });

      expenseCountEl.textContent =
        filteredExpList.length === 1 ? '1 item' : `${filteredExpList.length} items`;

      if (filteredExpList.length === 0) {
        emptyStateEl.classList.remove('hidden');
        expenseListEl.classList.add('hidden');
        expensePagerEl.classList.add('hidden');
        expenseListEl.innerHTML = '';
      } else {
        emptyStateEl.classList.add('hidden');
        expenseListEl.classList.remove('hidden');
        expenseListEl.innerHTML = '';

        const visibleExpenses = filteredExpList.slice(0, expensePageSize);
        if (filteredExpList.length > 8) {
          expensePagerEl.classList.remove('hidden');
          expenseLoadMoreBtn.classList.toggle('hidden', visibleExpenses.length >= filteredExpList.length);
          expenseLoadMoreBtn.textContent = `Show More (${filteredExpList.length - visibleExpenses.length} left)`;
          expenseCollapseBtn.classList.toggle('hidden', expensePageSize <= 8);
        } else {
          expensePagerEl.classList.add('hidden');
        }

        visibleExpenses.forEach((item) => {
          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3';

          const left = document.createElement('div');
          left.className = 'flex items-center gap-3 min-w-0';

          const iconSpan = document.createElement('span');
          iconSpan.className = 'w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-base shrink-0';
          iconSpan.setAttribute('aria-hidden', 'true');
          iconSpan.textContent = item.icon;

          const textWrap = document.createElement('div');
          textWrap.className = 'min-w-0';

          const titleRow = document.createElement('div');
          titleRow.className = 'flex items-center gap-1.5';

          if (editingExpenseId === item.id) {
            const editWrap = document.createElement('div');
            editWrap.className = 'flex flex-col gap-1.5 w-full py-0.5';

            const editName = document.createElement('input');
            editName.type = 'text';
            editName.maxLength = 40;
            editName.value = item.label;
            editName.placeholder = 'Item name';
            editName.setAttribute('aria-label', 'Edit expense name');
            editName.className = 'w-full px-2 py-1 rounded-md bg-white border border-blue-400 text-xs font-semibold text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500';

            const row2 = document.createElement('div');
            row2.className = 'flex flex-wrap items-center gap-1.5';

            const editAmt = document.createElement('input');
            editAmt.type = 'text';
            editAmt.inputMode = 'decimal';
            editAmt.value = fmtInputNum(item.amount, 2);
            editAmt.placeholder = getBaseCurrency();
            editAmt.setAttribute('aria-label', `Edit expense amount in ${getBaseCurrency()}`);
            editAmt.className = 'w-20 px-2 py-1 rounded-md bg-white border border-blue-300 text-xs font-semibold tabular-nums text-slate-900 focus:outline-none focus:ring-1 focus:ring-blue-500';

            const editDate = document.createElement('input');
            editDate.type = 'date';
            editDate.value = item.dateISO || getTodayISO();
            editDate.setAttribute('aria-label', 'Edit expense date');
            editDate.className = 'px-1.5 py-1 rounded-md bg-white border border-blue-300 text-xs font-medium text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500';

            const editPaySel = document.createElement('select');
            editPaySel.setAttribute('aria-label', 'Edit payment method');
            editPaySel.className = 'px-1.5 py-1 rounded-md bg-white border border-blue-300 text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500';
            [['debit', '💵 Salary'], ['savings', '💰 Savings'], ['credit', '💳 Card'], ['pakistan', '🌍 Home']].forEach(([val, lbl]) => {
              const o = document.createElement('option');
              o.value = val;
              o.textContent = lbl;
              if ((item.paymentMethod || 'debit') === val) o.selected = true;
              editPaySel.appendChild(o);
            });
            row2.appendChild(editPaySel);

            const commitEdit = () => updateExpenseItem(item.id, editName.value, editAmt.value, editDate.value, editPaySel.value);
            [editName, editAmt, editDate].forEach((inp) => {
              inp.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  commitEdit();
                } else if (e.key === 'Escape') {
                  editingExpenseId = null;
                  render();
                }
              });
            });

            const saveBtn = document.createElement('button');
            saveBtn.type = 'button';
            saveBtn.className = 'px-2.5 py-1 rounded-md bg-blue-600 text-white text-xs font-semibold shrink-0';
            saveBtn.textContent = 'Save';
            saveBtn.addEventListener('click', commitEdit);

            const cancelBtn = document.createElement('button');
            cancelBtn.type = 'button';
            cancelBtn.className = 'px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-xs font-semibold shrink-0';
            cancelBtn.textContent = 'Cancel';
            cancelBtn.addEventListener('click', () => {
              editingExpenseId = null;
              render();
            });

            row2.appendChild(editAmt);
            row2.appendChild(editDate);
            row2.appendChild(saveBtn);
            row2.appendChild(cancelBtn);
            editWrap.appendChild(editName);
            editWrap.appendChild(row2);
            titleRow.appendChild(editWrap);
            setTimeout(() => { editAmt.focus(); editAmt.select(); }, 0);
          } else {
            const title = document.createElement('p');
            title.className = 'text-sm font-semibold text-slate-800 truncate cursor-pointer hover:text-blue-600';
            title.title = 'Tap to edit';
            title.textContent = item.label;
            title.addEventListener('click', () => {
              editingExpenseId = item.id;
              render();
            });
            titleRow.appendChild(title);

            const editBtn = document.createElement('button');
            editBtn.type = 'button';
            editBtn.setAttribute('aria-label', `Edit ${item.label}`);
            editBtn.className = 'compact-action-btn text-xs text-slate-500 hover:text-blue-600 px-1 rounded transition shrink-0';
            editBtn.textContent = '✎';
            editBtn.addEventListener('click', () => {
              editingExpenseId = item.id;
              render();
            });
            titleRow.appendChild(editBtn);
          }

          if (item.paymentMethod === 'credit') {
            const ccBadge = document.createElement('span');
            ccBadge.className = 'text-xs font-semibold uppercase tracking-wide text-purple-700 bg-purple-50 border border-purple-200 px-1.5 py-0.5 rounded-md shrink-0';
            ccBadge.textContent = 'Card';
            titleRow.appendChild(ccBadge);
          } else if (item.paymentMethod === 'savings') {
            const savBadge = document.createElement('span');
            savBadge.className = 'text-xs font-semibold uppercase tracking-wide text-teal-700 bg-teal-50 border border-teal-200 px-1.5 py-0.5 rounded-md shrink-0';
            savBadge.textContent = 'Savings';
            titleRow.appendChild(savBadge);
          } else if (item.paymentMethod === 'pakistan') {
            const pkBadge = document.createElement('span');
            pkBadge.className = 'text-xs font-semibold uppercase tracking-wide text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md shrink-0';
            pkBadge.textContent = getRemitMeta().shortName || 'Home';
            titleRow.appendChild(pkBadge);
          }

          if (item.source === 'sms') {
            const badge = document.createElement('span');
            badge.className = 'text-xs font-semibold uppercase tracking-wide text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-md shrink-0';
            badge.textContent = 'SMS';
            titleRow.appendChild(badge);
          }
          if (Array.isArray(item.splits) && item.splits.length > 0) {
            const splitBadge = document.createElement('span');
            splitBadge.className = 'text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-md shrink-0';
            splitBadge.textContent = `Split (${item.splits.length})`;
            titleRow.appendChild(splitBadge);
          }
          if (state.household && state.household.enabled && item.member) {
            const memBadge = document.createElement('span');
            memBadge.className = 'text-xs font-semibold text-slate-700 bg-slate-100 border border-slate-200 px-1.5 py-0.5 rounded-md shrink-0';
            memBadge.textContent = item.member;
            titleRow.appendChild(memBadge);
          }
          if (item.receiptDataUrl) {
            const recBtn = document.createElement('button');
            recBtn.type = 'button';
            recBtn.className = 'text-xs font-semibold text-sky-700 bg-sky-50 border border-sky-200 px-2 py-0.5 rounded-md shrink-0';
            recBtn.textContent = '🧾 Receipt';
            recBtn.addEventListener('click', () => {
              if (typeof openReceiptViewer === 'function') openReceiptViewer(item);
            });
            titleRow.appendChild(recBtn);
          }

          const metaRow = document.createElement('div');
          metaRow.className = 'flex items-center flex-wrap gap-1 mt-0.5';

          const catSelect = document.createElement('select');
          catSelect.setAttribute('aria-label', `Change category for ${item.label}`);
          catSelect.className = 'expense-row-cat-select text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-md px-1.5 py-0.5 focus:outline-none focus:ring-1 focus:ring-blue-500 cursor-pointer';
          const activeCats = getCategories();
          const hasItemCat = activeCats.some((c) => c.id === item.category);
          if (!hasItemCat && item.category) {
            const legacyOpt = document.createElement('option');
            legacyOpt.value = item.category;
            legacyOpt.textContent = `${item.category} (removed)`;
            legacyOpt.selected = true;
            catSelect.appendChild(legacyOpt);
          }
          activeCats.forEach((c) => {
            const opt = document.createElement('option');
            opt.value = c.id;
            opt.textContent = c.label;
            if (c.id === item.category) opt.selected = true;
            catSelect.appendChild(opt);
          });
          catSelect.addEventListener('change', () => updateExpenseCategory(item.id, catSelect.value));

          const dateSpan = document.createElement('span');
          dateSpan.className = 'text-xs text-slate-500';
          const fxPart = item.originalCurrency && item.originalCurrency !== getBaseCurrency()
            ? ` • ${item.originalCurrency} ${Number(item.originalAmount).toFixed(2)}`
            : '';
          dateSpan.textContent = `${formatShortDate(item.dateISO)}${fxPart}`;

          metaRow.appendChild(catSelect);
          metaRow.appendChild(dateSpan);

          textWrap.appendChild(titleRow);
          textWrap.appendChild(metaRow);
          left.appendChild(iconSpan);
          left.appendChild(textWrap);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0 ms-2';

          const amountEl = document.createElement('span');
          amountEl.className = item.paymentMethod === 'credit'
            ? 'text-sm font-bold text-purple-700 tabular-nums'
            : 'text-sm font-bold text-slate-900 tabular-nums';
          amountEl.textContent = '-' + formatQAR(item.amount);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${item.label}`);
          delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('expenses', item.id));

          right.appendChild(amountEl);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          expenseListEl.appendChild(li);
        });
      }

      if (state.incomes.length === 0) {
        incomeEmptyEl.classList.remove('hidden');
        incomeListEl.classList.add('hidden');
        incomeListEl.innerHTML = '';
        renderListPager('income', 0, 8);
      } else {
        incomeEmptyEl.classList.add('hidden');
        incomeListEl.classList.remove('hidden');
        incomeListEl.innerHTML = '';

        renderListPager('income', state.incomes.length, 8);
        state.incomes.slice(0, listLimits.income).forEach((item) => {
          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3';

          const left = document.createElement('div');
          left.className = 'flex items-center gap-3 min-w-0';

          const iconSpan = document.createElement('span');
          iconSpan.className = 'w-9 h-9 rounded-full bg-emerald-50 flex items-center justify-center text-base shrink-0';
          iconSpan.setAttribute('aria-hidden', 'true');
          iconSpan.textContent = item.icon;

          const textWrap = document.createElement('div');
          textWrap.className = 'min-w-0';

          const title = document.createElement('p');
          title.className = 'text-sm font-semibold text-slate-800 truncate';
          title.textContent = item.label;

          const date = document.createElement('p');
          date.className = 'text-xs text-slate-500';
          const srcLabel = item.deductFromSalary === false ? 'Existing (Independent)' : 'From Salary';
          date.textContent = `${item.date} • ${srcLabel}`;

          textWrap.appendChild(title);
          textWrap.appendChild(date);
          left.appendChild(iconSpan);
          left.appendChild(textWrap);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0 ms-2';

          const amountEl = document.createElement('span');
          amountEl.className = 'text-sm font-bold text-emerald-600 tabular-nums';
          amountEl.textContent = '+' + formatQAR(item.amount);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${item.label}`);
          delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('incomes', item.id));

          right.appendChild(amountEl);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          incomeListEl.appendChild(li);
        });
      }

      const gq = (goldSearchQuery || '').trim().toLowerCase();
      const filteredGold = gq
        ? state.goldHoldings.filter((g) =>
            (g.certNumber || '').toLowerCase().includes(gq) ||
            (g.label || '').toLowerCase().includes(gq) ||
            (g.purity || '').toLowerCase().includes(gq)
          )
        : state.goldHoldings;

      if (filteredGold.length === 0) {
        goldEmptyEl.classList.remove('hidden');
        goldListEl.classList.add('hidden');
        goldListEl.innerHTML = '';
        renderListPager('gold', 0, 5);
      } else {
        goldEmptyEl.classList.add('hidden');
        goldListEl.classList.remove('hidden');
        goldListEl.innerHTML = '';

        renderListPager('gold', filteredGold.length, 5);
        filteredGold.slice(0, listLimits.gold).forEach((item) => {
          const feePct = typeof item.sellFeePct === 'number' ? item.sellFeePct : (item.purity === '24K' ? 2 : 0);
          const netValue = getGoldNetLiveValue(item);
          const paid = Number(item.totalPaid || item.costPaid || 0);
          const pl = paid > 0 ? netValue - paid : null;

          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3 gap-2';

          const left = document.createElement('div');
          left.className = 'flex items-center gap-3 min-w-0';

          const purityBadge = document.createElement('span');
          purityBadge.className = 'w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-xs font-bold shrink-0';
          purityBadge.textContent = item.purity;

          const textWrap = document.createElement('div');
          textWrap.className = 'min-w-0';

          const title = document.createElement('p');
          title.className = 'text-sm font-semibold text-slate-800 truncate';
          title.textContent = `${item.label} (${item.grams}g)`;

          const feeTag = feePct > 0 ? ` • -${feePct}% resale fee` : '';
          const makingTag = item.makingCharges > 0 ? ` + Making ${formatQAR(item.makingCharges, 0)}` : '';
          const buyTag = item.buyPricePerGram ? `Buy ${Number(item.buyPricePerGram).toFixed(0)}/g${makingTag}` : (makingTag ? makingTag.slice(3) : '');
          const paidTag = paid > 0 ? `Paid ${formatQAR(paid, 0)}` : 'Already Owned';
          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500 truncate';
          sub.textContent = `${paidTag}${buyTag ? ' (' + buyTag + ')' : ''}${feeTag}`;

          textWrap.appendChild(title);
          if (item.certNumber) {
            const certBadge = document.createElement('p');
            certBadge.className = 'text-xs font-bold text-amber-800 bg-amber-50 border border-amber-200 inline-block px-1.5 py-0.5 rounded-md my-0.5';
            certBadge.textContent = `Cert #: ${item.certNumber}`;
            textWrap.appendChild(certBadge);
          }
          textWrap.appendChild(sub);
          left.appendChild(purityBadge);
          left.appendChild(textWrap);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0 text-end';

          const valWrap = document.createElement('div');
          const valEl = document.createElement('p');
          valEl.className = 'text-sm font-bold text-amber-700 tabular-nums';
          valEl.textContent = formatQAR(netValue);
          valWrap.appendChild(valEl);

          if (pl !== null) {
            const plEl = document.createElement('p');
            const sgn = pl >= 0 ? '+' : '';
            plEl.className = pl >= 0
              ? 'text-xs font-semibold text-emerald-600 tabular-nums'
              : 'text-xs font-semibold text-rose-600 tabular-nums';
            plEl.textContent = `Net ${sgn}${formatQAR(pl, 0)}`;
            valWrap.appendChild(plEl);
          }

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${item.label}`);
          delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('goldHoldings', item.id));

          const sellGoldBtn = document.createElement('button');
          sellGoldBtn.type = 'button';
          sellGoldBtn.className = 'px-2 py-1 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold shrink-0 transition active:scale-95';
          sellGoldBtn.textContent = 'Sell';
          sellGoldBtn.addEventListener('click', () => openSellGoldModal(item.id));

          right.appendChild(valWrap);
          right.appendChild(sellGoldBtn);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          goldListEl.appendChild(li);
        });
      }

      if (state.goldSales.length === 0) {
        goldSalesEmptyEl.classList.remove('hidden');
        goldSalesListEl.classList.add('hidden');
        goldSalesListEl.innerHTML = '';
        renderListPager('goldSales', 0, 5);
      } else {
        goldSalesEmptyEl.classList.add('hidden');
        goldSalesListEl.classList.remove('hidden');
        goldSalesListEl.innerHTML = '';
        renderListPager('goldSales', state.goldSales.length, 5);
        state.goldSales.slice(0, listLimits.goldSales).forEach((sale) => {
          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3 gap-2';

          const left = document.createElement('div');
          left.className = 'min-w-0';
          const title = document.createElement('p');
          title.className = 'text-xs font-bold text-slate-800 truncate';
          title.textContent = `Sold ${sale.gramsSold}g ${sale.purity} @ ${getBaseCurrency()} ${sale.saleRatePerG}/g`;
          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500';
          sub.textContent = `${sale.date} • Net ${formatQAR(sale.netProceedsQAR)} (Fee ${formatQAR(sale.chargesQAR)})`;
          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0';
          const pl = document.createElement('span');
          const sgn = sale.realizedPlQAR >= 0 ? '+' : '';
          pl.className = sale.realizedPlQAR >= 0
            ? 'text-xs font-bold text-emerald-600 tabular-nums'
            : 'text-xs font-bold text-rose-600 tabular-nums';
          pl.textContent = `${sgn}${formatQAR(sale.realizedPlQAR, 0)}`;
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', 'Delete metal sale');
          delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('goldSales', sale.id));
          right.appendChild(pl);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          goldSalesListEl.appendChild(li);
        });
      }

      otherInvTotalBadgeEl.textContent = formatQAR(totalOtherInvValueQAR, 0);
      if (state.otherInvestments.length === 0) {
        otherInvListEl.classList.add('hidden');
        otherInvListEl.innerHTML = '';
        renderListPager('otherInv', 0, 5);
      } else {
        otherInvListEl.classList.remove('hidden');
        otherInvListEl.innerHTML = '';
        renderListPager('otherInv', state.otherInvestments.length, 5);
        state.otherInvestments.slice(0, listLimits.otherInv).forEach((inv) => {
          const pl = inv.currentQAR - inv.costQAR;
          const sgn = pl >= 0 ? '+' : '';
          const srcLabel = inv.fundingSource === 'salary'
            ? `${getBaseMeta().country} Salary`
            : (inv.fundingSource === 'savings' ? 'Cash Savings' : (inv.fundingSource === 'pakistan' ? 'Home Account' : 'Already Owned'));

          const li = document.createElement('li');
          li.className = 'py-3 flex flex-col gap-2';

          const top = document.createElement('div');
          top.className = 'flex items-start justify-between gap-2';
          const left = document.createElement('div');
          left.className = 'min-w-0';
          const title = document.createElement('p');
          title.className = 'text-xs font-bold text-slate-800 truncate';
          title.textContent = inv.name + (inv.note ? ` (${inv.note})` : '');
          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500';
          sub.textContent = `Invested ${formatQAR(inv.costQAR, 0)} • ${srcLabel}`;
          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-start gap-2 shrink-0 text-end';
          const vWrap = document.createElement('div');
          const curEl = document.createElement('p');
          curEl.className = 'text-xs font-bold text-indigo-700 tabular-nums';
          curEl.textContent = formatQAR(inv.currentQAR);
          const plEl = document.createElement('p');
          plEl.className = pl >= 0 ? 'text-xs font-semibold text-emerald-600 tabular-nums' : 'text-xs font-semibold text-rose-600 tabular-nums';
          plEl.textContent = `${sgn}${formatQAR(pl, 0)}`;
          vWrap.appendChild(curEl);
          vWrap.appendChild(plEl);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${inv.name}`);
          delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('otherInvestments', inv.id));

          right.appendChild(vWrap);
          right.appendChild(delBtn);
          top.appendChild(left);
          top.appendChild(right);

          const updRow = document.createElement('div');
          updRow.className = 'flex items-center gap-1.5';
          const valInput = document.createElement('input');
          valInput.type = 'text';
          valInput.inputMode = 'decimal';
          valInput.value = fmtInputNum(inv.currentQAR, 2);
          valInput.setAttribute('aria-label', `Update value for ${inv.name}`);
          valInput.className = 'flex-1 min-w-0 px-2.5 py-1 rounded-lg bg-slate-100 text-xs font-semibold tabular-nums text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500';
          const updBtn = document.createElement('button');
          updBtn.type = 'button';
          updBtn.className = 'px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold shrink-0';
          updBtn.textContent = `Update ${getBaseCurrency()}`;
          updBtn.addEventListener('click', () => updateOtherInvestmentValue(inv.id, valInput.value));
          updRow.appendChild(valInput);
          updRow.appendChild(updBtn);

          li.appendChild(top);
          li.appendChild(updRow);
          otherInvListEl.appendChild(li);
        });
      }

      if (state.savingsTransfers.length === 0) {
        savingsEmptyEl.classList.remove('hidden');
        savingsListEl.classList.add('hidden');
        savingsListEl.innerHTML = '';
        renderListPager('savings', 0, 8);
      } else {
        savingsEmptyEl.classList.add('hidden');
        savingsListEl.classList.remove('hidden');
        savingsListEl.innerHTML = '';

        renderListPager('savings', state.savingsTransfers.length, 8);
        state.savingsTransfers.slice(0, listLimits.savings).forEach((item) => {
          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3';

          const left = document.createElement('div');
          left.className = 'min-w-0';

          const title = document.createElement('p');
          title.className = 'text-sm font-semibold text-slate-800 truncate';
          title.textContent = item.label;

          const date = document.createElement('p');
          date.className = 'text-xs text-slate-500';
          date.textContent = item.date;

          left.appendChild(title);
          left.appendChild(date);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0 ms-2';

          const amountEl = document.createElement('span');
          amountEl.className = 'text-sm font-bold text-emerald-600 tabular-nums';
          amountEl.textContent = '+' + formatQAR(item.amount);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${item.label}`);
          delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('savingsTransfers', item.id));

          right.appendChild(amountEl);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          savingsListEl.appendChild(li);
        });
      }

      if (investTotalValueEl) investTotalValueEl.textContent = formatQAR(totalInvestValueQAR);
      if (investTotalCostEl) investTotalCostEl.textContent = `Invested: ${formatQAR(totalInvestCostQAR)}`;
      const plSign = totalInvestPlQAR >= 0 ? '+' : '';
      if (investTotalPlEl) {
        investTotalPlEl.textContent = `Gain/Loss: ${plSign}${formatQAR(totalInvestPlQAR)} (${plSign}${totalInvestPlPct.toFixed(1)}%)`;
      }

      const totalRealizedPl = state.stockSales.reduce((s, x) => s + x.realizedPlQAR, 0);
      const rSign = totalRealizedPl >= 0 ? '+' : '';
      if (investRealizedPlEl) investRealizedPlEl.textContent = `${rSign}${formatQAR(totalRealizedPl)}`;
      if (investHoldingsCountEl) {
        investHoldingsCountEl.textContent =
          state.investments.length === 1 ? '1 active asset' : `${state.investments.length} active assets`;
      }
      const grandValEl = document.getElementById('portfolio-grand-value');
      const grandPlEl = document.getElementById('portfolio-grand-pl');
      const grandCostEl = document.getElementById('portfolio-grand-cost');
      if (grandValEl && grandPlEl && grandCostEl) {
        const otherCost = state.otherInvestments.reduce((s, x) => s + Number(x.costQAR || 0), 0);
        const totalCostAll = totalInvestCostQAR + totalGoldInvested + otherCost;
        const totalValAll = totalInvestValueQAR + totalGoldLiveValue + totalOtherInvValueQAR;
        const grandPl = totalValAll - totalCostAll;
        const grandPlPct = totalCostAll > 0 ? (grandPl / totalCostAll) * 100 : 0;
        const gSgn = grandPl >= 0 ? '+' : '';
        grandValEl.textContent = formatQAR(totalValAll + brokerageCashQAR);
        grandCostEl.textContent = `Total Invested: ${formatQAR(totalCostAll)} • Uninvested Cash: ${formatQAR(brokerageCashQAR, 0)}`;
        grandPlEl.textContent = `Gain/Loss: ${gSgn}${formatQAR(grandPl, 0)} (${gSgn}${grandPlPct.toFixed(1)}%)`;
        grandPlEl.className = grandPl > 0
          ? 'text-xs font-bold tabular-nums text-emerald-500'
          : (grandPl < 0 ? 'text-xs font-bold tabular-nums text-rose-500' : 'text-xs font-bold tabular-nums text-slate-500');
      }

      if (state.investments.length === 0) {
        investEmptyEl.classList.remove('hidden');
        investListEl.classList.add('hidden');
        investListEl.innerHTML = '';
        renderListPager('invest', 0, 5);
      } else {
        investEmptyEl.classList.add('hidden');
        investListEl.classList.remove('hidden');
        investListEl.innerHTML = '';

        const filteredInvestments = holdingsAssetFilter === 'ALL'
          ? state.investments
          : state.investments.filter((x) => (x.assetClass || 'STOCK') === holdingsAssetFilter);
        renderListPager('invest', filteredInvestments.length, 5);
        filteredInvestments.slice(0, listLimits.invest).forEach((inv) => {
          const curValQar = convertToQAR(inv.shares * inv.currentPrice, inv.currency);
          const costValQar = convertToQAR(inv.shares * inv.buyPrice, inv.currency);
          const plQar = curValQar - costValQar;
          const plPct = costValQar > 0 ? (plQar / costValQar) * 100 : 0;

          const li = document.createElement('li');
          li.className = 'expense-item px-4 py-3.5 flex flex-col gap-2';

          const topRow = document.createElement('div');
          topRow.className = 'flex items-start justify-between gap-2';

          const left = document.createElement('div');
          left.className = 'min-w-0';

          const titleRow = document.createElement('div');
          titleRow.className = 'flex items-center gap-1.5';

          const symEl = document.createElement('span');
          symEl.className = 'text-sm font-bold text-slate-900';
          symEl.textContent = inv.symbol;

          const aCls = inv.assetClass || 'STOCK';
          const clsLabel = aCls === 'SUKUK_REIT' ? 'BOND/PROPERTY' : (aCls === 'ETF' ? 'INDEX FUND' : (aCls === 'FUND' ? 'MUTUAL FUND' : aCls));
          const clsStyle = aCls === 'CRYPTO'
            ? 'bg-amber-50 text-amber-700 border-amber-200'
            : (aCls === 'COMMODITY'
              ? 'bg-orange-50 text-orange-700 border-orange-200'
              : (aCls === 'FUND'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : (aCls === 'SUKUK_REIT'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'bg-sky-50 text-sky-700 border-sky-200')));
          const mktBadge = document.createElement('span');
          mktBadge.className = `text-xs font-bold px-1.5 py-0.5 rounded-md border shrink-0 ${clsStyle}`;
          mktBadge.textContent = `${clsLabel} • ${inv.market}`;

          titleRow.appendChild(symEl);
          titleRow.appendChild(mktBadge);

          const compName = document.createElement('p');
          compName.className = 'text-xs font-medium text-slate-600 truncate';
          compName.textContent = inv.companyName && inv.companyName !== inv.symbol ? inv.companyName : `${inv.market} Stock`;

          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500 mt-0.5 tabular-nums';
          sub.textContent = `${inv.shares} sh • Buy ${inv.currency} ${inv.buyPrice} • Now ${inv.currency} ${inv.currentPrice}`;

          left.appendChild(titleRow);
          left.appendChild(compName);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-start gap-2 shrink-0 text-end';

          const vals = document.createElement('div');
          const valQarEl = document.createElement('p');
          valQarEl.className = 'text-sm font-bold text-slate-900 tabular-nums';
          valQarEl.textContent = formatQAR(curValQar);

          const plEl = document.createElement('p');
          const sgn = plQar >= 0 ? '+' : '';
          plEl.className = plQar >= 0
            ? 'text-xs font-semibold text-emerald-600 tabular-nums'
            : 'text-xs font-semibold text-rose-600 tabular-nums';
          plEl.textContent = `${sgn}${formatQAR(plQar, 0)} (${sgn}${plPct.toFixed(1)}%)`;

          vals.appendChild(valQarEl);
          vals.appendChild(plEl);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete ${inv.symbol}`);
          delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center text-sm font-bold transition';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('investments', inv.id));

          right.appendChild(vals);
          right.appendChild(delBtn);

          topRow.appendChild(left);
          topRow.appendChild(right);

          const actionRow = document.createElement('div');
          actionRow.className = 'flex items-center gap-1.5 pt-1.5 border-t border-slate-100';

          const priceInput = document.createElement('input');
          priceInput.type = 'text';
          priceInput.inputMode = 'decimal';
          priceInput.value = fmtInputNum(inv.currentPrice, 4);
          priceInput.setAttribute('aria-label', `Update current ${inv.currency} price for ${inv.symbol}`);
          priceInput.className = 'flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold tabular-nums text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500';

          const updBtn = document.createElement('button');
          updBtn.type = 'button';
          updBtn.className = 'px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 active:scale-95 text-white text-xs font-semibold shrink-0 transition';
          updBtn.textContent = `Update ${inv.currency}`;
          updBtn.addEventListener('click', () => updateStockPrice(inv.id, priceInput.value));

          const sellBtn = document.createElement('button');
          sellBtn.type = 'button';
          sellBtn.className = 'px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold shrink-0 transition active:scale-95';
          sellBtn.textContent = 'Sell';
          sellBtn.addEventListener('click', () => openSellModal(inv.id));

          const logBtn = document.createElement('button');
          logBtn.type = 'button';
          logBtn.className = 'px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 text-xs font-semibold shrink-0 transition active:scale-95';
          logBtn.textContent = 'History';
          logBtn.addEventListener('click', () => {
            tradeLogSymbolFilter = inv.symbol;
            switchSubTab('invest', 'history');
            renderTradeLog();
          });

          actionRow.appendChild(priceInput);
          actionRow.appendChild(updBtn);
          actionRow.appendChild(logBtn);
          actionRow.appendChild(sellBtn);

          li.appendChild(topRow);
          li.appendChild(actionRow);
          investListEl.appendChild(li);
        });
      }

      if (state.stockSales.length === 0) {
        salesEmptyEl.classList.remove('hidden');
        salesListEl.classList.add('hidden');
        salesListEl.innerHTML = '';
        renderListPager('sales', 0, 5);
      } else {
        salesEmptyEl.classList.add('hidden');
        salesListEl.classList.remove('hidden');
        salesListEl.innerHTML = '';

        renderListPager('sales', state.stockSales.length, 5);
        state.stockSales.slice(0, listLimits.sales).forEach((sale) => {
          const li = document.createElement('li');
          li.className = 'expense-item flex items-center justify-between px-4 py-3 gap-2';

          const left = document.createElement('div');
          left.className = 'min-w-0';

          const title = document.createElement('p');
          title.className = 'text-xs font-bold text-slate-800 truncate';
          title.textContent = `Sold ${sale.sharesSold} ${sale.symbol} @ ${sale.currency} ${sale.sellPrice}`;

          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500';
          sub.textContent = `${sale.date} • Proceeds ${formatQAR(sale.proceedsQAR)}`;

          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0';

          const pl = document.createElement('span');
          const sgn = sale.realizedPlQAR >= 0 ? '+' : '';
          pl.className = sale.realizedPlQAR >= 0
            ? 'text-xs font-bold text-emerald-600 tabular-nums'
            : 'text-xs font-bold text-rose-600 tabular-nums';
          pl.textContent = `${sgn}${formatQAR(sale.realizedPlQAR)}`;

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete sale ${sale.symbol}`);
          delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center text-sm font-bold';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('stockSales', sale.id));

          right.appendChild(pl);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          salesListEl.appendChild(li);
        });
      }

      pkHistoryCountEl.textContent = state.pkTransfers.length === 1 ? '1 entry' : `${state.pkTransfers.length} entries`;
      if (state.pkTransfers.length === 0) {
        pkTransfersEmptyEl.classList.remove('hidden');
        pkTransfersListEl.classList.add('hidden');
        pkTransfersListEl.innerHTML = '';
        renderListPager('pkTransfers', 0, 5);
      } else {
        pkTransfersEmptyEl.classList.add('hidden');
        pkTransfersListEl.classList.remove('hidden');
        pkTransfersListEl.innerHTML = '';
        renderListPager('pkTransfers', state.pkTransfers.length, 5);
        state.pkTransfers.slice(0, listLimits.pkTransfers).forEach((t) => {
          const li = document.createElement('li');
          li.className = 'flex items-center justify-between py-2.5 text-xs gap-2';

          const left = document.createElement('div');
          left.className = 'min-w-0';
          const title = document.createElement('p');
          title.className = 'font-semibold text-slate-800 truncate';
          title.textContent = t.label;
          const sub = document.createElement('p');
          sub.className = 'text-xs text-slate-500 truncate';
          const srcStr = t.fundingSource === 'savings'
            ? 'From Cash Savings'
            : ((t.fundingSource === 'salary' || (!t.fundingSource && t.fromSalary !== false)) ? `From ${getBaseMeta().country} Salary` : 'Already in Home Account');
          const purpStr = t.purpose && t.purpose !== t.label ? ` • ${t.purpose}` : '';
          sub.textContent = `${t.date} • ${srcStr}${purpStr}`;
          left.appendChild(title);
          left.appendChild(sub);

          const right = document.createElement('div');
          right.className = 'flex items-center gap-2 shrink-0 text-end';
          const amtWrap = document.createElement('div');
          const amt = document.createElement('p');
          amt.className = 'font-bold text-emerald-700 tabular-nums';
          amt.textContent = '+' + formatQAR(t.amountQAR);
          const pkrVal = t.approxPKR || Math.round(t.amountQAR / (fxToQar[getRemitMeta().code] || 0.0129));
          const pkrEl = document.createElement('p');
          pkrEl.className = 'text-xs text-slate-500 tabular-nums';
          pkrEl.textContent = getRemitMeta().code === 'NONE' ? '' : `${getRemitMeta().code} ${Number(pkrVal).toLocaleString('en-US')}`;
          amtWrap.appendChild(amt);
          amtWrap.appendChild(pkrEl);

          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.setAttribute('aria-label', `Delete transfer ${t.label}`);
          delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold';
          delBtn.textContent = '×';
          delBtn.addEventListener('click', () => deleteItem('pkTransfers', t.id));
          right.appendChild(amtWrap);
          right.appendChild(delBtn);

          li.appendChild(left);
          li.appendChild(right);
          pkTransfersListEl.appendChild(li);
        });
      }

      renderTradeLog();

      if (typeof renderLoanReceivableList === 'function') renderLoanReceivableList();
      if (typeof renderLoansReceivedList === 'function') renderLoansReceivedList();
      if (typeof renderRecurringBills === 'function') renderRecurringBills();
      if (typeof renderSavingsGoals === 'function') renderSavingsGoals();
      if (typeof renderRemitInsights === 'function') renderRemitInsights();
      if (typeof renderCategoryBudgets === 'function') renderCategoryBudgets();
      if (typeof renderWrittenInsights === 'function') renderWrittenInsights();
      if (typeof renderSmsQueue === 'function') renderSmsQueue();
      if (state.features && state.features.zakat && typeof calculateHanafiZakat === 'function') {
        calculateHanafiZakat();
      }
      if (activeTab === 'summary') {
        renderSummary();
      }
    }

    // --- Export to Excel (.xlsx), Copy for Google Sheets, & Backup/Restore ---
    function buildExportRows() {
      const base = getBaseCurrency();
      const rows = [
        ['Section', 'Date', 'Category / Type', 'Item / Source', 'Payment Method', 'Original Currency', 'Original Amount', `Amount (${base})`, 'Notes']
      ];

      state.incomes.forEach((inc) => {
        rows.push([
          'Income',
          inc.dateISO || '',
          inc.type === 'salary' ? 'Salary' : 'Bonus',
          inc.label || '',
          'Bank Deposit',
          base,
          Number(inc.amount).toFixed(2),
          Number(inc.amount).toFixed(2),
          ''
        ]);
      });

      state.expenses.forEach((exp) => {
        rows.push([
          'Expense',
          exp.dateISO || '',
          exp.category || '',
          exp.label || '',
          exp.paymentMethod === 'credit' ? 'Credit Card' : 'Salary / Debit',
          exp.originalCurrency || base,
          Number(exp.originalAmount || exp.amount).toFixed(2),
          (-Math.abs(Number(exp.amount))).toFixed(2),
          exp.source === 'sms' ? 'From Bank SMS' : ''
        ]);
      });

      state.ccPayments.forEach((pay) => {
        rows.push([
          'Card Bill Payment',
          pay.dateISO || '',
          'Transfer',
          'Credit Card Bill Paid',
          'Salary / Debit',
          base,
          Number(pay.amount).toFixed(2),
          (-Math.abs(Number(pay.amount))).toFixed(2),
          'Transfer (not double-counted as expense)'
        ]);
      });

      state.savingsTransfers.forEach((sav) => {
        const isFromSal = sav.deductFromSalary !== false;
        rows.push([
          'Cash Savings',
          sav.dateISO || '',
          isFromSal ? 'From Salary' : 'Existing Savings',
          sav.label || (isFromSal ? 'Monthly Savings' : 'Existing Savings'),
          isFromSal ? 'From Salary' : 'Independent of Salary',
          base,
          Number(sav.amount).toFixed(2),
          Number(sav.amount).toFixed(2),
          ''
        ]);
      });

      state.goldHoldings.forEach((g) => {
        const rate = goldRates[g.purity] || goldRates['24K'];
        const liveVal = getGoldNetLiveValue(g);
        const mkNote = g.makingCharges > 0 ? ` • Making: ${base} ${Number(g.makingCharges).toFixed(2)} (excluded)` : '';
        rows.push([
          'Gold Holding',
          g.dateISO || '',
          `${g.purity} Gold`,
          `${g.label} (${g.grams}g)`,
          g.deductFromSalary ? 'Bought from Salary' : 'Existing Holding',
          base,
          liveVal.toFixed(2),
          liveVal.toFixed(2),
          `Market price: ${base} ${rate.toFixed(2)}/g${mkNote}`
        ]);
      });

      state.investments.forEach((inv) => {
        const curValQar = convertToQAR(inv.shares * inv.currentPrice, inv.currency);
        rows.push([
          'Investment',
          inv.dateISO || '',
          `${inv.market} Stock`,
          `${inv.symbol} (${inv.shares} sh)`,
          inv.deductFromSalary ? 'Bought from Salary' : 'Existing Portfolio',
          inv.currency,
          (inv.shares * inv.currentPrice).toFixed(2),
          curValQar.toFixed(2),
          `Buy: ${inv.buyPrice} | Now: ${inv.currentPrice} ${inv.currency}`
        ]);
      });

      return rows;
    }

    function escapeCsvCell(val) {
      const str = String(val === null || val === undefined ? '' : val);
      if (/[",\n\r]/.test(str)) {
        return '"' + str.replace(/"/g, '""') + '"';
      }
      return str;
    }

    function showBackupStatus(ok, msg) {
      if (!backupModalStatusEl) return;
      backupModalStatusEl.textContent = msg;
      backupModalStatusEl.classList.remove(
        'hidden',
        'bg-emerald-50', 'text-emerald-700',
        'bg-rose-50', 'text-rose-700'
      );
      if (ok) {
        backupModalStatusEl.classList.add('bg-emerald-50', 'text-emerald-700');
      } else {
        backupModalStatusEl.classList.add('bg-rose-50', 'text-rose-700');
      }
    }

    function downloadCsvFallback() {
      const rows = buildExportRows();
      const csvContent = '\uFEFF' + rows.map((r) => r.map(escapeCsvCell).join(',')).join('\r\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MizanWealth_${getBaseCurrency()}_${getTodayISO()}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      recordBackupEvent('Spreadsheet (.csv)');
      showToast('Exported CSV spreadsheet', false);
      showBackupStatus(true, 'Downloaded CSV spreadsheet.');
    }

    async function exportToExcelCsv() {
      if (typeof window.ExcelJS === 'undefined') {
        showToast('Loading Excel exporter...', false);
        const loaded = (window.MizanFeatures && window.MizanFeatures.loadExcelJsOnDemand)
          ? await window.MizanFeatures.loadExcelJsOnDemand()
          : false;
        if (!loaded || typeof window.ExcelJS === 'undefined') {
          downloadCsvFallback();
          return;
        }
      }

      try {
        const wb = new window.ExcelJS.Workbook();
        wb.creator = `${BRAND_CONFIG.name} (${getBaseCurrency()})`;
        wb.created = new Date();
        wb.calcProperties.fullCalcOnLoad = true;

        const _bc = getBaseCurrency();
        const QAR_FMT = `"${_bc} "#,##0.00;-"${_bc} "#,##0.00;"${_bc} "0.00`;
        const PCT_FMT = '0.0%';
        const DATE_FMT = 'yyyy-mm-dd';
        const allCats = getCategories();
        const months = getAvailablePeriods('month');

        const borderLight = {
          top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
          right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
        };
        const borderCard = {
          top: { style: 'medium', color: { argb: 'FFCBD5E1' } },
          bottom: { style: 'medium', color: { argb: 'FFCBD5E1' } },
          left: { style: 'medium', color: { argb: 'FFCBD5E1' } },
          right: { style: 'medium', color: { argb: 'FFCBD5E1' } }
        };

        function styleTitleBanner(ws, range, title, subtitle, bgArgb) {
          ws.mergeCells(range);
          const cell = ws.getCell(range.split(':')[0]);
          cell.value = title;
          cell.font = { name: 'Segoe UI', size: 15, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
          cell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
          ws.getRow(1).height = 34;

          const cols = range.split(':')[1].replace(/[0-9]/g, '');
          ws.mergeCells(`A2:${cols}2`);
          const sub = ws.getCell('A2');
          sub.value = subtitle;
          sub.font = { name: 'Segoe UI', size: 9.5, italic: true, color: { argb: 'FF475569' } };
          sub.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
          sub.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
          ws.getRow(2).height = 20;
        }

        function styleHeaderRow(row, bgArgb) {
          row.height = 25;
          row.eachCell((cell) => {
            cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
            cell.alignment = { vertical: 'middle', horizontal: 'center' };
            cell.border = borderLight;
          });
        }

        function styleDataRow(row, idx) {
          row.height = 21;
          const zebra = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
          row.eachCell((cell) => {
            cell.font = { name: 'Segoe UI', size: 10, color: { argb: 'FF0F172A' } };
            cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebra } };
            cell.border = borderLight;
            cell.alignment = { vertical: 'middle' };
          });
        }

        const wsLists = wb.addWorksheet('_Lists', { state: 'veryHidden' });
        wsLists.getRow(1).values = ['Categories', 'Payment Methods', 'Currencies', 'Months', 'Income Types', 'Gold Purity', 'AllCat', 'AllPay', 'SavSource'];
        const payMethodsList = ['Salary / Debit', 'Credit Card', 'Home Account'];
        const remitC = getRemitMeta().code;
        const currList = Array.from(new Set([_bc, remitC && remitC !== 'NONE' ? remitC : 'USD', 'USD', 'EUR', 'GBP', 'QAR', 'AED', 'SAR', 'INR', 'PKR', 'PHP']));
        const incTypesList = ['Salary', 'Bonus'];
        const purityList = ['24K', '22K', '18K'];
        const savSrcList = ['From Salary', 'Existing Savings'];
        const maxListLen = Math.max(allCats.length, months.length, 9);

        for (let i = 0; i < maxListLen; i++) {
          const r = wsLists.getRow(i + 2);
          if (allCats[i]) r.getCell(1).value = allCats[i].id;
          if (payMethodsList[i]) r.getCell(2).value = payMethodsList[i];
          if (currList[i]) r.getCell(3).value = currList[i];
          if (months[i]) r.getCell(4).value = months[i];
          if (incTypesList[i]) r.getCell(5).value = incTypesList[i];
          if (purityList[i]) r.getCell(6).value = purityList[i];
          if (savSrcList[i]) r.getCell(9).value = savSrcList[i];
        }
        const catRangeEnd = allCats.length + 1;
        const monListEnd = months.length + 2;
        wsLists.getCell(`D${monListEnd}`).value = 'All Periods';
        wsLists.getCell('G2').value = 'All';
        allCats.forEach((c, i) => { wsLists.getCell(`G${i + 3}`).value = c.id; });
        wsLists.getCell('H2').value = 'All';
        wsLists.getCell('H3').value = 'Salary / Debit';
        wsLists.getCell('H4').value = 'Credit Card';
        wsLists.getCell('H5').value = 'Home Account';

        const wsDash = wb.addWorksheet('Dashboard', {
          views: [{ showGridLines: false }],
          properties: { tabColor: { argb: 'FF0F172A' } }
        });
        wsDash.columns = [
          { width: 3 }, { width: 27 }, { width: 18 }, { width: 3 },
          { width: 25 }, { width: 18 }, { width: 3 }, { width: 25 }, { width: 18 }
        ];

        wsDash.mergeCells('B1:I1');
        const b1 = wsDash.getCell('B1');
        b1.value = `${BRAND_CONFIG.name} (${getBaseCurrency()}) — Financial Dashboard`;
        b1.font = { name: 'Segoe UI', size: 17, bold: true, color: { argb: 'FFFFFFFF' } };
        b1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };
        b1.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        wsDash.getRow(1).height = 36;

        wsDash.mergeCells('B2:I2');
        const b2 = wsDash.getCell('B2');
        b2.value = `Interactive Workbook • Exported ${getTodayISO()} • Use the Filter Controls in Row 4 to filter Expenses & Income`;
        b2.font = { name: 'Segoe UI', size: 9.5, italic: true, color: { argb: 'FFCBD5E1' } };
        b2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
        b2.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        wsDash.getRow(2).height = 20;
        wsDash.getRow(3).height = 10;

        wsDash.getRow(4).height = 26;
        const filterCells = [
          { labelCol: 'B4', valCol: 'C4', label: 'Filter Period:', val: 'All Periods', list: `'_Lists'!$D$2:$D$${monListEnd}` },
          { labelCol: 'E4', valCol: 'F4', label: 'Filter Category:', val: 'All', list: `'_Lists'!$G$2:$G$${allCats.length + 2}` },
          { labelCol: 'H4', valCol: 'I4', label: 'Payment Method:', val: 'All', list: `'_Lists'!$H$2:$H$5` }
        ];

        filterCells.forEach((fc) => {
          const lc = wsDash.getCell(fc.labelCol);
          lc.value = fc.label;
          lc.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF334155' } };
          lc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF1F5F9' } };
          lc.alignment = { vertical: 'middle', horizontal: 'right' };
          lc.border = borderLight;

          const vc = wsDash.getCell(fc.valCol);
          vc.value = fc.val;
          vc.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FF1D4ED8' } };
          vc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFDBEAFE' } };
          vc.alignment = { vertical: 'middle', horizontal: 'center' };
          vc.border = borderCard;
          vc.dataValidation = {
            type: 'list',
            allowBlank: false,
            formulae: [fc.list],
            showDropDown: true
          };
        });

        wsDash.getRow(5).height = 12;

        function drawKpiCard(startCol, endCol, startRow, title, formulaObj, bgArgb, titleArgb, valArgb, numFmt = QAR_FMT) {
          wsDash.mergeCells(`${startCol}${startRow}:${endCol}${startRow}`);
          wsDash.mergeCells(`${startCol}${startRow + 1}:${endCol}${startRow + 1}`);
          const tCell = wsDash.getCell(`${startCol}${startRow}`);
          tCell.value = title;
          tCell.font = { name: 'Segoe UI', size: 9, bold: true, color: { argb: titleArgb } };
          tCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
          tCell.alignment = { vertical: 'bottom', horizontal: 'left', indent: 1 };
          tCell.border = { top: borderCard.top, left: borderCard.left, right: borderCard.right };

          const vCell = wsDash.getCell(`${startCol}${startRow + 1}`);
          vCell.value = formulaObj;
          vCell.font = { name: 'Segoe UI', size: 15, bold: true, color: { argb: valArgb } };
          vCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bgArgb } };
          vCell.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
          vCell.numFmt = numFmt;
          vCell.border = { bottom: borderCard.bottom, left: borderCard.left, right: borderCard.right };
        }

        wsDash.getRow(6).height = 18;
        wsDash.getRow(7).height = 28;
        wsDash.getRow(8).height = 10;
        wsDash.getRow(9).height = 18;
        wsDash.getRow(10).height = 28;
        wsDash.getRow(11).height = 14;

        drawKpiCard('B', 'C', 6, 'AVAILABLE SALARY BALANCE', { formula: 'C14-C15-C17-C22-C20-C24' }, 'FFEFF6FF', 'FF1E40AF', 'FF1D4ED8');
        drawKpiCard('E', 'F', 6, 'TOTAL CASH SAVINGS', { formula: 'C19' }, 'FFECFDF5', 'FF065F46', 'FF047857');
        drawKpiCard('H', 'I', 6, 'CREDIT CARD BALANCE DUE', { formula: 'MAX(0,C16-C17)' }, 'FFFAF5FF', 'FF6B21A8', 'FF7E22CE');

        drawKpiCard('B', 'C', 9, 'FILTERED SPENDING (FROM ROW 4)', {
          formula: `SUMIFS(Expenses!H6:H500,Expenses!B6:B500,IF(C4="All Periods","*",C4),Expenses!C6:C500,IF(F4="All","*",F4),Expenses!E6:E500,IF(I4="All","*",I4))`
        }, 'FFFFF1F2', 'FF9F1239', 'FFBE123C');
        drawKpiCard('E', 'F', 9, 'FILTERED INCOME (BY PERIOD)', {
          formula: `SUMIFS(Income!D6:D500,Income!B6:B500,IF(C4="All Periods","*",C4))`
        }, 'FFF0FDF4', 'FF166534', 'FF15803D');
        drawKpiCard('H', 'I', 9, 'TOTAL INVESTMENTS (STOCKS+GOLD)', {
          formula: `C21+C23`
        }, 'FFE0F2FE', 'FF0369A1', 'FF0284C7');

        wsDash.mergeCells('B12:C12');
        const flowHdr = wsDash.getCell('B12');
        flowHdr.value = 'ACCOUNT FLOW SUMMARY (ALL-TIME)';
        flowHdr.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
        flowHdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };
        flowHdr.alignment = { vertical: 'middle', horizontal: 'left', indent: 1 };
        wsDash.getRow(12).height = 24;

        const flowRows = [
          [13, 'Total Expenses (All)', { formula: 'SUM(Expenses!H6:H500)' }, 'FFBE123C'],
          [14, 'Total Income (Salary + Bonus)', { formula: 'SUM(Income!D6:D500)' }, 'FF047857'],
          [15, '  • Salary / Debit Spend', { formula: 'SUMIF(Expenses!E6:E500,"Salary / Debit",Expenses!H6:H500)' }, 'FF334155'],
          [16, '  • Credit Card Spend', { formula: 'SUMIF(Expenses!E6:E500,"Credit Card",Expenses!H6:H500)' }, 'FF7E22CE'],
          [17, '  • Card Bills Paid', { formula: "SUM('Card Bills'!C6:C500)" }, 'FF6B21A8'],
          [18, 'Credit Card Due', { formula: 'MAX(0,C16-C17)' }, 'FFB45309'],
          [19, 'Total Cash Savings (All)', { formula: "SUM('Savings & Gold'!C6:C500)" }, 'FF047857'],
          [20, 'Gold Bought from Salary', { formula: `SUMIF('Savings & Gold'!K6:K500,"Bought from Salary",'Savings & Gold'!L6:L500)` }, 'FFB45309'],
          [21, 'Gold Portfolio Value', { formula: "SUM('Savings & Gold'!M6:M500)" }, 'FFB45309'],
          [22, '  • Cash Saved from Salary', { formula: `SUMIF('Savings & Gold'!D6:D500,"From Salary",'Savings & Gold'!C6:C500)` }, 'FF059669'],
          [23, 'Stock Investments', { formula: "SUM(Investments!H6:H500)" }, 'FF0284C7'],
          [24, 'Sent to Home Account', { formula: `SUMIF('Home Account'!D6:D500,"From Salary",'Home Account'!C6:C500)` }, 'FF059669'],
          [25, 'Home Account Balance Left', { formula: `SUM('Home Account'!C6:C500)-SUMIF(Expenses!E6:E500,"Home Account",Expenses!H6:H500)` }, 'FF047857']
        ];
        flowRows.forEach((fr, idx) => {
          const r = wsDash.getRow(fr[0]);
          r.height = 21;
          const c1 = r.getCell(2);
          const c2 = r.getCell(3);
          c1.value = fr[1];
          c2.value = fr[2];
          const bg = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';
          c1.font = { name: 'Segoe UI', size: 9.5, bold: idx === 1 || idx === 6, color: { argb: 'FF1E293B' } };
          c2.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: fr[3] } };
          c1.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
          c2.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
          c1.border = borderLight;
          c2.border = borderLight;
          c2.numFmt = QAR_FMT;
          c2.alignment = { vertical: 'middle', horizontal: 'right' };
        });

        wsDash.getRow(12).getCell(5).value = 'CATEGORY';
        wsDash.getRow(12).getCell(6).value = `SPENT (${_bc})`;
        wsDash.getRow(12).getCell(8).value = 'SHARE & VISUAL BAR';
        wsDash.getRow(12).getCell(9).value = 'COUNT';
        [5, 6, 8, 9].forEach((c) => {
          const cell = wsDash.getRow(12).getCell(c);
          cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E40AF' } };
          cell.alignment = { vertical: 'middle', horizontal: c === 5 ? 'left' : 'center' };
          cell.border = borderLight;
        });

        allCats.forEach((cat, idx) => {
          const rNum = 13 + idx;
          const r = wsDash.getRow(rNum);
          if (r.height < 21) r.height = 21;
          const zebra = idx % 2 === 1 ? 'FFF8FAFC' : 'FFFFFFFF';

          const cCat = r.getCell(5);
          const cAmt = r.getCell(6);
          const cBar = r.getCell(8);
          const cCnt = r.getCell(9);

          cCat.value = cat.id;
          cAmt.value = { formula: `SUMIFS(Expenses!$H$6:$H$500,Expenses!$C$6:$C$500,E${rNum},Expenses!$B$6:$B$500,IF($C$4="All Periods","*",$C$4),Expenses!$E$6:$E$500,IF($I$4="All","*",$I$4))` };
          cBar.value = { formula: `IF($B$10>0,TEXT(F${rNum}/$B$10,"0%")&" "&REPT("█",ROUND((F${rNum}/$B$10)*14,0)),"0%")` };
          cCnt.value = { formula: `COUNTIFS(Expenses!$C$6:$C$500,E${rNum},Expenses!$B$6:$B$500,IF($C$4="All Periods","*",$C$4),Expenses!$E$6:$E$500,IF($I$4="All","*",$I$4))` };

          cCat.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FF0F172A' } };
          cAmt.font = { name: 'Segoe UI', size: 9.5, bold: true, color: { argb: 'FF1E293B' } };
          cBar.font = { name: 'Consolas', size: 9, color: { argb: 'FF2563EB' } };
          cCnt.font = { name: 'Segoe UI', size: 9.5, color: { argb: 'FF475569' } };

          cAmt.numFmt = QAR_FMT;
          cAmt.alignment = { vertical: 'middle', horizontal: 'right' };
          cBar.alignment = { vertical: 'middle', horizontal: 'left' };
          cCnt.alignment = { vertical: 'middle', horizontal: 'center' };

          [5, 6, 8, 9].forEach((c) => {
            r.getCell(c).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: zebra } };
            r.getCell(c).border = borderLight;
          });
        });

        const wsExp = wb.addWorksheet('Expenses', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FF2563EB' } }
        });
        wsExp.columns = [
          { width: 13 }, { width: 11 }, { width: 24 }, { width: 28 },
          { width: 16 }, { width: 11 }, { width: 15 }, { width: 17 }, { width: 13 }
        ];
        styleTitleBanner(
          wsExp,
          'A1:I1',
          'Expenses Ledger',
          'Includes dropdown lists for Category, Payment Method, and Currency.',
          'FF1E40AF'
        );

        wsExp.getRow(4).values = [
          'Total Expenses:', '', '', '', '', '', '', { formula: 'SUM(H6:H500)' }, { formula: 'COUNTA(D6:D500)&" items"' }
        ];
        wsExp.getRow(4).height = 22;
        wsExp.getRow(4).getCell(1).font = { name: 'Segoe UI', size: 10, bold: true };
        wsExp.getRow(4).getCell(8).font = { name: 'Segoe UI', size: 11, bold: true, color: { argb: 'FFBE123C' } };
        wsExp.getRow(4).getCell(8).numFmt = QAR_FMT;
        wsExp.getRow(4).getCell(9).font = { name: 'Segoe UI', size: 9.5, italic: true, color: { argb: 'FF64748B' } };

        wsExp.getRow(5).values = ['Date', 'Month', 'Category', 'Item / Description', 'Payment Method', 'Currency', 'Orig. Amount', `Amount (${_bc})`, 'Source'];
        styleHeaderRow(wsExp.getRow(5), 'FF2563EB');
        wsExp.autoFilter = 'A5:I5';

        const expRowsCount = Math.max(state.expenses.length, 25);
        for (let i = 0; i < expRowsCount; i++) {
          const rNum = 6 + i;
          const exp = state.expenses[i];
          const row = wsExp.getRow(rNum);
          if (exp) {
            const d = exp.dateISO || getTodayISO();
            row.values = [
              d,
              { formula: `LEFT(A${rNum},7)` },
              exp.category || '',
              exp.label || '',
              exp.paymentMethod === 'credit' ? 'Credit Card' : (exp.paymentMethod === 'pakistan' ? 'Home Account' : 'Salary / Debit'),
              exp.originalCurrency || _bc,
              Number(exp.originalAmount || exp.amount),
              Number(exp.amount),
              exp.source === 'sms' ? 'Bank SMS' : 'Manual'
            ];
            styleDataRow(row, i);
            row.getCell(1).numFmt = DATE_FMT;
            row.getCell(7).numFmt = '#,##0.00';
            row.getCell(7).alignment = { horizontal: 'right', vertical: 'middle' };
            row.getCell(8).numFmt = QAR_FMT;
            row.getCell(8).alignment = { horizontal: 'right', vertical: 'middle' };
          } else {
            row.getCell(2).value = { formula: `IF(A${rNum}="","",LEFT(A${rNum},7))` };
            row.getCell(8).numFmt = QAR_FMT;
          }

          row.getCell(3).dataValidation = { type: 'list', allowBlank: true, formulae: [`'_Lists'!$A$2:$A$${catRangeEnd}`] };
          row.getCell(5).dataValidation = { type: 'list', allowBlank: true, formulae: [`'_Lists'!$B$2:$B$4`] };
          row.getCell(6).dataValidation = { type: 'list', allowBlank: true, formulae: [`'_Lists'!$C$2:$C$10`] };
        }

        const wsInc = wb.addWorksheet('Income', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FF059669' } }
        });
        wsInc.columns = [
          { width: 14 }, { width: 12 }, { width: 15 }, { width: 18 }, { width: 34 }
        ];
        styleTitleBanner(wsInc, 'A1:E1', 'Income Ledger (Salary & Bonus)', 'Tracks all salary and bonus entries.', 'FF047857');
        wsInc.getRow(4).values = [
          'Total Income:', { formula: 'SUM(D6:D500)' }, 'Salary:', { formula: 'SUMIF(C6:C500,"Salary",D6:D500)' },
          { formula: `"Bonus: ${_bc} "&TEXT(SUMIF(C6:C500,"Bonus",D6:D500),"#,##0.00")` }
        ];
        wsInc.getRow(4).height = 22;
        wsInc.getRow(4).getCell(2).numFmt = QAR_FMT;
        wsInc.getRow(4).getCell(4).numFmt = QAR_FMT;

        wsInc.getRow(5).values = ['Date', 'Month', 'Type', `Amount (${_bc})`, 'Source / Label'];
        styleHeaderRow(wsInc.getRow(5), 'FF059669');
        wsInc.autoFilter = 'A5:E5';

        const incRowsCount = Math.max(state.incomes.length, 15);
        for (let i = 0; i < incRowsCount; i++) {
          const rNum = 6 + i;
          const inc = state.incomes[i];
          const row = wsInc.getRow(rNum);
          if (inc) {
            const d = inc.dateISO || getTodayISO();
            row.values = [d, { formula: `LEFT(A${rNum},7)` }, inc.type === 'salary' ? 'Salary' : 'Bonus', Number(inc.amount), inc.label || ''];
            styleDataRow(row, i);
            row.getCell(4).numFmt = QAR_FMT;
          }
          row.getCell(3).dataValidation = { type: 'list', allowBlank: true, formulae: [`'_Lists'!$E$2:$E$3`] };
        }

        const wsSav = wb.addWorksheet('Savings & Gold', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FFD97706' } }
        });
        wsSav.columns = [
          { width: 13 }, { width: 11 }, { width: 16 }, { width: 17 }, { width: 22 },
          { width: 3 },
          { width: 13 }, { width: 9 }, { width: 11 }, { width: 20 }, { width: 18 }, { width: 16 }, { width: 17 }
        ];
        styleTitleBanner(wsSav, 'A1:M1', 'Cash Savings & Gold Holdings', 'Tracks cash savings and gold holdings.', 'FFB45309');

        wsSav.getRow(4).values = [
          'Total Cash:', '', { formula: 'SUM(C6:C500)' }, '', '', '',
          '24K Rate:', goldRates['24K'], '22K Rate:', goldRates['22K'], '18K Rate:', goldRates['18K'], { formula: 'SUM(M6:M500)' }
        ];
        wsSav.getRow(4).height = 23;
        wsSav.getRow(4).getCell(3).numFmt = QAR_FMT;
        wsSav.getRow(4).getCell(13).numFmt = QAR_FMT;

        wsSav.getRow(5).values = [
          'Date', 'Month', `Cash Saved (${_bc})`, 'Source', 'Savings Note', '',
          'Date', 'Purity', 'Grams', 'Gold Item', 'Funding', `Cost Paid (${_bc})`, `Current Value (${_bc})`
        ];
        wsSav.getRow(5).height = 25;
        [1, 2, 3, 4, 5].forEach((c) => {
          const cell = wsSav.getRow(5).getCell(c);
          cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF059669' } };
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });
        [7, 8, 9, 10, 11, 12, 13].forEach((c) => {
          const cell = wsSav.getRow(5).getCell(c);
          cell.font = { name: 'Segoe UI', size: 10, bold: true, color: { argb: 'FFFFFFFF' } };
          cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD97706' } };
          cell.alignment = { vertical: 'middle', horizontal: 'center' };
        });

        const maxSavGold = Math.max(state.savingsTransfers.length, state.goldHoldings.length, 15);
        for (let i = 0; i < maxSavGold; i++) {
          const rNum = 6 + i;
          const sav = state.savingsTransfers[i];
          const g = state.goldHoldings[i];
          const row = wsSav.getRow(rNum);
          row.height = 21;
          if (sav) {
            const d = sav.dateISO || getTodayISO();
            const isFromSal = sav.deductFromSalary !== false;
            row.getCell(1).value = d;
            row.getCell(2).value = { formula: `LEFT(A${rNum},7)` };
            row.getCell(3).value = Number(sav.amount);
            row.getCell(3).numFmt = QAR_FMT;
            row.getCell(4).value = isFromSal ? 'From Salary' : 'Existing Savings';
            row.getCell(5).value = sav.label || (isFromSal ? 'Monthly Savings' : 'Existing Savings');
          }
          if (g) {
            row.getCell(7).value = g.dateISO || getTodayISO();
            row.getCell(8).value = g.purity;
            row.getCell(9).value = Number(g.grams);
            row.getCell(10).value = (g.label || `${g.purity} Gold`) + (g.certNumber ? ` [Cert: ${g.certNumber}]` : '');
            const gFund = g.fundingSource === 'salary' || (!g.fundingSource && g.deductFromSalary)
              ? 'Bought from Salary'
              : (g.fundingSource === 'savings' ? 'Bought from Savings' : 'Existing Holding');
            row.getCell(11).value = gFund;
            row.getCell(12).value = gFund !== 'Existing Holding' ? Number(g.costPaid || g.totalPaid || 0) : 0;
            row.getCell(12).numFmt = QAR_FMT;
            const gFee = typeof g.sellFeePct === 'number' ? g.sellFeePct : (g.purity === '24K' ? 2 : 0);
            row.getCell(13).value = {
              formula: `IF(I${rNum}="","",I${rNum}*IF(H${rNum}="24K",$H$4,IF(H${rNum}="22K",$J$4,$L$4))*${(1 - gFee / 100).toFixed(4)})`
            };
            row.getCell(13).numFmt = QAR_FMT;
          }
        }

        const wsCc = wb.addWorksheet('Card Bills', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FF7E22CE' } }
        });
        wsCc.columns = [{ width: 14 }, { width: 12 }, { width: 18 }, { width: 40 }];
        styleTitleBanner(wsCc, 'A1:D1', 'Credit Card Bill Payments', 'Logged as transfers so card expenses are never double-counted.', 'FF6B21A8');
        wsCc.getRow(4).values = ['Total Paid:', '', { formula: 'SUM(C6:C500)' }, 'Reduces unpaid card balance'];
        wsCc.getRow(4).getCell(3).numFmt = QAR_FMT;
        wsCc.getRow(5).values = ['Date', 'Month', `Amount Paid (${_bc})`, 'Notes'];
        styleHeaderRow(wsCc.getRow(5), 'FF7E22CE');
        state.ccPayments.forEach((pay, i) => {
          const rNum = 6 + i;
          const row = wsCc.getRow(rNum);
          const d = pay.dateISO || getTodayISO();
          row.values = [d, { formula: `LEFT(A${rNum},7)` }, Number(pay.amount), 'Credit Card Bill Paid'];
          styleDataRow(row, i);
          row.getCell(3).numFmt = QAR_FMT;
        });

        const wsInv = wb.addWorksheet('Investments', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FF0284C7' } }
        });
        wsInv.columns = [
          { width: 10 }, { width: 14 }, { width: 11 }, { width: 9 },
          { width: 14 }, { width: 14 }, { width: 16 }, { width: 17 }, { width: 16 }, { width: 11 }
        ];
        styleTitleBanner(wsInv, 'A1:J1', 'Investments Portfolio', 'Tracks shares, cost, current value, and gain/loss.', 'FF0369A1');
        wsInv.getRow(4).values = [
          'Rates:', '1 USD =', fxToQar.USD || 3.64, '1 PKR =', fxToQar.PKR || 0.0129,
          'Total:', { formula: 'SUM(G6:G500)' }, { formula: 'SUM(H6:H500)' }, { formula: 'SUM(I6:I500)' }, { formula: 'IF(G4>0,I4/G4,0)' }
        ];
        wsInv.getRow(4).getCell(7).numFmt = QAR_FMT;
        wsInv.getRow(4).getCell(8).numFmt = QAR_FMT;
        wsInv.getRow(4).getCell(9).numFmt = QAR_FMT;
        wsInv.getRow(4).getCell(10).numFmt = PCT_FMT;
        wsInv.getRow(5).values = ['Market', 'Symbol', 'Shares', 'Curr', 'Avg Buy Price', 'Current Price', `Invested (${_bc})`, `Current Val (${_bc})`, 'Gain / Loss', 'Return %'];
        styleHeaderRow(wsInv.getRow(5), 'FF0284C7');
        state.investments.forEach((inv, i) => {
          const rNum = 6 + i;
          const row = wsInv.getRow(rNum);
          row.values = [
            inv.market, inv.symbol, Number(inv.shares), inv.currency, Number(inv.buyPrice), Number(inv.currentPrice),
            { formula: `C${rNum}*E${rNum}*IF(D${rNum}="USD",$C$4,$E$4)` },
            { formula: `C${rNum}*F${rNum}*IF(D${rNum}="USD",$C$4,$E$4)` },
            { formula: `H${rNum}-G${rNum}` },
            { formula: `IF(G${rNum}>0,I${rNum}/G${rNum},0)` }
          ];
          styleDataRow(row, i);
          row.getCell(7).numFmt = QAR_FMT;
          row.getCell(8).numFmt = QAR_FMT;
          row.getCell(9).numFmt = QAR_FMT;
          row.getCell(10).numFmt = PCT_FMT;
        });

        const wsPk = wb.addWorksheet('Home Account', {
          views: [{ state: 'frozen', ySplit: 5, showGridLines: true }],
          properties: { tabColor: { argb: 'FF059669' } }
        });
        wsPk.columns = [{ width: 14 }, { width: 12 }, { width: 18 }, { width: 20 }, { width: 32 }];
        styleTitleBanner(wsPk, 'A1:E1', 'Home Country Account Transfers', 'Tracks money sent home and remaining balance.', 'FF047857');
        wsPk.getRow(5).values = ['Date', 'Month', `Amount (${_bc})`, 'Source', 'Note'];
        styleHeaderRow(wsPk.getRow(5), 'FF059669');
        state.pkTransfers.forEach((t, i) => {
          const rNum = 6 + i;
          const row = wsPk.getRow(rNum);
          const d = t.dateISO || getTodayISO();
          row.values = [
            d, { formula: `LEFT(A${rNum},7)` }, Number(t.amountQAR),
            t.fundingSource === 'savings' ? 'From Cash Savings' : ((t.fundingSource === 'salary' || (!t.fundingSource && t.fromSalary !== false)) ? 'From Salary' : 'Existing Balance'),
            `${t.purpose ? t.purpose + ' — ' : ''}${t.label || ''}`
          ];
          styleDataRow(row, i);
          row.getCell(3).numFmt = QAR_FMT;
        });

        const buffer = await wb.xlsx.writeBuffer();
        const blob = new Blob([buffer], {
          type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `MizanWealth_${getBaseCurrency()}_${getTodayISO()}.xlsx`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        recordBackupEvent('Excel (.xlsx)');
        showToast('Excel workbook downloaded!', false);
        showBackupStatus(true, 'Downloaded Excel workbook (.xlsx).');
      } catch (err) {
        downloadCsvFallback();
      }
    }

    async function copyForGoogleSheets() {
      const rows = buildExportRows();
      const tsv = rows
        .map((r) => r.map((c) => String(c === null || c === undefined ? '' : c).replace(/[\t\r\n]+/g, ' ')).join('\t'))
        .join('\n');

      let copied = false;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(tsv);
          copied = true;
        }
      } catch (e) {}

      if (!copied) {
        try {
          const ta = document.createElement('textarea');
          ta.value = tsv;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          copied = document.execCommand('copy');
          document.body.removeChild(ta);
        } catch (e) {}
      }

      if (copied) {
        recordBackupEvent('Google Sheets copy');
        showToast('Copied! Open Google Sheets & paste in cell A1', false);
        showBackupStatus(true, 'Copied! Open Google Sheets, tap cell A1, and Paste.');
      } else {
        showBackupStatus(false, 'Clipboard blocked — use Excel (.xlsx) download instead.');
      }
    }

    function downloadJsonBackup() {
      const payload = {
        app: BRAND_CONFIG.name,
        version: 6,
        exportedAt: new Date().toISOString(),
        state
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `MizanWealth_Backup_${getBaseCurrency()}_${getTodayISO()}.mizan.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      recordBackupEvent('Backup File');
      showToast('Backup file saved!', false);
      showBackupStatus(true, 'Backup file saved! Store it in iCloud Drive, Google Drive, or your computer to restore on any phone.');
    }

    function applyRestoredState(restored) {
      if (!restored || typeof restored !== 'object') return false;
      const today = getTodayISO();
      state = {
        categories: Array.isArray(restored.categories) && restored.categories.length > 0
          ? restored.categories
          : DEFAULT_CATEGORIES.map((c) => ({ ...c, subItems: [...c.subItems] })),
        expenses: Array.isArray(restored.expenses)
          ? restored.expenses.map((e) => ({ ...e, paymentMethod: e.paymentMethod || 'debit', dateISO: e.dateISO || today }))
          : [],
        incomes: Array.isArray(restored.incomes) ? restored.incomes : [],
        savingsTransfers: Array.isArray(restored.savingsTransfers) ? restored.savingsTransfers : [],
        recurringBills: Array.isArray(restored.recurringBills) ? restored.recurringBills : [],
        savingsGoals: Array.isArray(restored.savingsGoals) ? restored.savingsGoals : [],
        isDemoData: Boolean(restored.isDemoData),
        goldHoldings: Array.isArray(restored.goldHoldings) ? restored.goldHoldings : [],
        investments: Array.isArray(restored.investments) ? restored.investments : [],
        stockSales: Array.isArray(restored.stockSales) ? restored.stockSales : [],
        brokerageWithdrawals: Array.isArray(restored.brokerageWithdrawals) ? restored.brokerageWithdrawals : [],
        tradeLog: Array.isArray(restored.tradeLog) ? restored.tradeLog : [],
        pkTransfers: Array.isArray(restored.pkTransfers) ? restored.pkTransfers : [],
        goldSales: Array.isArray(restored.goldSales) ? restored.goldSales : [],
        otherInvestments: Array.isArray(restored.otherInvestments) ? restored.otherInvestments : [],
        ccPayments: Array.isArray(restored.ccPayments) ? restored.ccPayments : [],
        zakatPayments: Array.isArray(restored.zakatPayments) ? restored.zakatPayments : [],
        loansGiven: Array.isArray(restored.loansGiven) ? restored.loansGiven : [],
        loansReceived: Array.isArray(restored.loansReceived) ? restored.loansReceived : [],
        smsQueue: Array.isArray(restored.smsQueue) ? restored.smsQueue : [],
        categoryBudgets: (restored.categoryBudgets && typeof restored.categoryBudgets === 'object') ? restored.categoryBudgets : {},
        household: (restored.household && typeof restored.household === 'object')
          ? {
              enabled: Boolean(restored.household.enabled),
              members: Array.isArray(restored.household.members) && restored.household.members.length >= 2
                ? [String(restored.household.members[0] || 'Me'), String(restored.household.members[1] || 'Spouse')]
                : ['Me', 'Spouse']
            }
          : { enabled: false, members: ['Me', 'Spouse'] },
        zakatConfig: (restored.zakatConfig && typeof restored.zakatConfig === 'object')
          ? {
              eligibleOnly: Boolean(restored.zakatConfig.eligibleOnly),
              nisabReachedDate: restored.zakatConfig.nisabReachedDate || '',
              baselineNetWealth: typeof restored.zakatConfig.baselineNetWealth === 'number' ? restored.zakatConfig.baselineNetWealth : null,
              madhhab: restored.zakatConfig.madhhab || 'hanafi',
              useNetMetal: Boolean(restored.zakatConfig.useNetMetal),
              nisabStandard: ['auto', 'silver', 'gold'].includes(restored.zakatConfig.nisabStandard) ? restored.zakatConfig.nisabStandard : 'auto',
              jewelryPersonalUse: Boolean(restored.zakatConfig.jewelryPersonalUse)
            }
          : { eligibleOnly: false, nisabReachedDate: '', baselineNetWealth: null, madhhab: 'hanafi', nisabStandard: 'auto', jewelryPersonalUse: false },
        salaryCycleConfig: (restored.salaryCycleConfig && typeof restored.salaryCycleConfig === 'object')
          ? {
              day: Math.min(31, Math.max(1, parseInt(restored.salaryCycleConfig.day, 10) || 25)),
              weekendMode: restored.salaryCycleConfig.weekendMode || 'fri_sat'
            }
          : { day: 25, weekendMode: 'fri_sat' },
        profile: (restored.profile && typeof restored.profile === 'object')
          ? {
              baseCurrency: GCC_CURRENCIES[restored.profile.baseCurrency] ? restored.profile.baseCurrency : 'QAR',
              remitCurrency: REMITTANCE_WALLETS[restored.profile.remitCurrency] ? restored.profile.remitCurrency : 'NONE',
              onboarded: true
            }
          : { baseCurrency: getBaseCurrency(), remitCurrency: getRemitMeta().code, onboarded: true },
        features: {
          investments: Boolean(restored.features?.investments) || (Array.isArray(restored.investments) && restored.investments.length > 0) || (Array.isArray(restored.goldHoldings) && restored.goldHoldings.length > 0) || (Array.isArray(restored.otherInvestments) && restored.otherInvestments.length > 0),
          loans: Boolean(restored.features?.loans) || (Array.isArray(restored.loansGiven) && restored.loansGiven.length > 0) || (Array.isArray(restored.loansReceived) && restored.loansReceived.length > 0),
          zakat: Boolean(restored.features?.zakat) || (Array.isArray(restored.zakatPayments) && restored.zakatPayments.length > 0) || Boolean(restored.zakatConfig?.nisabReachedDate)
        }
      };
      saveState(true);
      applyProfileToUI();
      if (typeof applyFeatureVisibility === 'function') applyFeatureVisibility();
      if (typeof syncHouseholdUI === 'function') syncHouseholdUI();
      renderCategorySelector();
      syncCategoryDropdowns();
      render();
      renderSnapshotsList();
      return true;
    }

    function renderBackupTrustStatus() {
      const totalRecs = countTotalRecords(state);
      const lastEv = getLastBackupEvent();
      const sKey = typeof getSyncKey === 'function' ? getSyncKey() : '';
      const deviceBadge = document.getElementById('backup-device-count-badge');
      const lastManualEl = document.getElementById('last-manual-backup-info');
      const settingsHint = document.getElementById('settings-backup-status-hint');

      if (deviceBadge) {
        deviceBadge.textContent = `${totalRecs} ${totalRecs === 1 ? 'entry' : 'entries'} on device`;
      }
      if (lastManualEl) {
        if (lastEv && lastEv.timestamp) {
          lastManualEl.textContent = `✓ Last external backup: ${lastEv.method} on ${lastEv.timestamp}`;
        } else if (sKey) {
          lastManualEl.textContent = '✓ Cloud Sync passphrase is active on this device.';
        } else {
          lastManualEl.textContent = totalRecs > 0
            ? '⚠️ Not backed up outside this device yet — save a Backup File before changing phones.'
            : 'No external backup saved yet.';
        }
      }
      if (settingsHint) {
        if (lastEv && lastEv.timestamp) {
          settingsHint.textContent = `Last backed up (${lastEv.method}): ${lastEv.timestamp}`;
        } else if (sKey) {
          settingsHint.textContent = 'Cloud Sync active • Save a portable backup anytime';
        } else {
          settingsHint.textContent = 'Saved on this device — back up before switching phones';
        }
      }
    }

    function renderSnapshotsList() {
      if (autoBackupToggle) autoBackupToggle.checked = autoBackupEnabled;
      if (autoBackupToggleLabel) {
        autoBackupToggleLabel.textContent = autoBackupEnabled ? 'ON' : 'OFF';
        autoBackupToggleLabel.className = autoBackupEnabled
          ? 'text-xs font-semibold text-emerald-700'
          : 'text-xs font-semibold text-slate-500';
      }
      if (summaryAutoBackupBadge) {
        summaryAutoBackupBadge.textContent = autoBackupEnabled ? 'ON' : 'OFF';
        summaryAutoBackupBadge.className = autoBackupEnabled
          ? 'text-xs font-semibold text-emerald-700'
          : 'text-xs font-semibold text-slate-500';
      }

      renderBackupTrustStatus();

      const snapshots = getSnapshots();
      if (!snapshotsListEl) return;
      snapshotsListEl.innerHTML = '';

      if (snapshots.length === 0) {
        if (lastBackupInfoEl) lastBackupInfoEl.textContent = 'No restore points yet — add an entry to create one automatically.';
        const li = document.createElement('li');
        li.className = 'p-3 text-xs text-slate-500 text-center';
        li.textContent = 'Device restore points appear automatically as you use the app.';
        snapshotsListEl.appendChild(li);
        return;
      }

      if (lastBackupInfoEl) lastBackupInfoEl.textContent = `Latest device restore point: ${snapshots[0].timestamp} (keeps latest 5)`;
      snapshots.forEach((snap) => {
        const li = document.createElement('li');
        li.className = 'flex items-center justify-between px-3 py-2 gap-2';

        const left = document.createElement('div');
        left.className = 'min-w-0';

        const t = document.createElement('p');
        t.className = 'text-xs font-semibold text-slate-800 truncate';
        t.textContent = snap.timestamp;

        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500 truncate';
        sub.textContent = snap.summary;

        left.appendChild(t);
        left.appendChild(sub);

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold shrink-0 transition';
        btn.textContent = 'Restore';
        btn.addEventListener('click', () => {
          if (applyRestoredState(snap.data)) {
            showToast(`Restored point from ${snap.timestamp}`, false);
            showBackupStatus(true, `Restored data from ${snap.timestamp}.`);
          }
        });

        li.appendChild(left);
        li.appendChild(btn);
        snapshotsListEl.appendChild(li);
      });
    }

    function openBackupModal() {
      if (backupModalStatusEl) backupModalStatusEl.classList.add('hidden');
      renderSnapshotsList();
      if (typeof openAppWindow === 'function') openAppWindow('win-backup');
    }

    function openShortcutModal() {
      shortcutModal.classList.remove('hidden');
      shortcutModal.classList.add('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalOpen('shortcut-modal', closeShortcutModal);
    }

    function closeShortcutModal(skipHist = false) {
      shortcutModal.classList.add('hidden');
      shortcutModal.classList.remove('flex');
      if (window.MizanFeatures) window.MizanFeatures.registerModalClose('shortcut-modal', skipHist === true);
    }

    function updateEstimatedGoldCost() {
      const grams = parseNum(goldGramsInput.value);
      const buyPerG = parseNum(goldBuyGramInput.value);
      const making = selectedPurity !== '24K' ? Math.max(0, parseNum(goldMakingInput.value) || 0) : 0;
      if (!Number.isNaN(grams) && grams > 0 && !Number.isNaN(buyPerG) && buyPerG > 0) {
        goldCostInput.value = fmtInputNum(grams * buyPerG + making, 2);
      }
    }

    // --- Event Listeners ---
    document.querySelectorAll('.nav-tab-btn, .desktop-nav-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchTab(btn.dataset.tab));
    });

    const toggleExpenseFiltersBtn = document.getElementById('toggle-expense-filters-btn');
    const expenseFiltersDrawer = document.getElementById('expense-filters-drawer');
    if (toggleExpenseFiltersBtn && expenseFiltersDrawer) {
      toggleExpenseFiltersBtn.addEventListener('click', () => {
        const isHidden = expenseFiltersDrawer.classList.toggle('hidden');
        expenseFiltersDrawer.classList.toggle('flex', !isHidden);
        toggleExpenseFiltersBtn.setAttribute('aria-expanded', String(!isHidden));
      });
    }

    const desktopBackupBtn = document.getElementById('desktop-backup-btn');
    if (desktopBackupBtn) desktopBackupBtn.addEventListener('click', openBackupModal);
    const desktopRefreshBtn = document.getElementById('desktop-refresh-btn');
    if (desktopRefreshBtn) {
      desktopRefreshBtn.addEventListener('click', () => {
        const mobBtn = document.getElementById('force-refresh-app-btn');
        if (mobBtn) mobBtn.click();
      });
    }

    document.querySelectorAll('.spend-subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchSpendSubtab(btn.dataset.spendSubtab));
    });

    document.querySelectorAll('.invest-subtab-btn').forEach((btn) => {
      btn.addEventListener('click', () => switchInvestSubtab(btn.dataset.investSubtab));
    });

    document.querySelectorAll('.pay-method-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPayMethod = btn.dataset.payMethod;
        document.querySelectorAll('.pay-method-btn').forEach((b) => {
          const active = b.dataset.payMethod === selectedPayMethod;
          if (active && selectedPayMethod === 'credit') {
            b.className = 'pay-method-btn py-2 px-1 rounded-xl text-xs font-bold border transition bg-purple-600 text-white border-purple-600';
          } else if (active && selectedPayMethod === 'savings') {
            b.className = 'pay-method-btn py-2 px-1 rounded-xl text-xs font-bold border transition bg-teal-600 text-white border-teal-600';
          } else if (active && selectedPayMethod === 'pakistan') {
            b.className = 'pay-method-btn py-2 px-1 rounded-xl text-xs font-bold border transition bg-emerald-600 text-white border-emerald-600';
          } else if (active) {
            b.className = 'pay-method-btn py-2 px-1 rounded-xl text-xs font-bold border transition bg-[#0d6e52] text-white border-[#0d6e52]';
          } else {
            b.className = 'pay-method-btn py-2 px-1 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
          }
        });
        if (selectedPayMethod === 'credit') {
          payMethodHintEl.textContent = 'Adds to your Credit Card balance until paid.';
          payMethodHintEl.className = 'text-xs text-purple-600 font-medium mt-1';
        } else if (selectedPayMethod === 'savings') {
          payMethodHintEl.textContent = 'Deducts from your Cash Savings (leaves salary untouched).';
          payMethodHintEl.className = 'text-xs text-teal-600 font-medium mt-1';
          if (currencySelect.value === getRemitMeta().code && getRemitMeta().code !== getBaseCurrency()) currencySelect.value = getBaseCurrency();
        } else if (selectedPayMethod === 'pakistan') {
          payMethodHintEl.textContent = 'Deducts from your Home Country Account balance.';
          payMethodHintEl.className = 'text-xs text-emerald-600 font-medium mt-1';
          if (getRemitMeta().code !== 'NONE') currencySelect.value = getRemitMeta().code;
        } else {
          payMethodHintEl.textContent = 'Deducts from your Available Salary Balance right away.';
          payMethodHintEl.className = 'text-xs text-emerald-700 font-medium mt-1';
          if (currencySelect.value === getRemitMeta().code && getRemitMeta().code !== getBaseCurrency()) currencySelect.value = getBaseCurrency();
        }
        updateFxPreview();
      });
    });

    document.querySelectorAll('.pk-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedPkMode = btn.dataset.pkMode;
        document.querySelectorAll('.pk-mode-btn').forEach((b) => {
          const active = b.dataset.pkMode === selectedPkMode;
          b.className = active
            ? 'pk-mode-btn py-1.5 px-2 rounded-xl text-xs font-semibold border transition bg-[#0d6e52] text-white border-[#0d6e52]'
            : 'pk-mode-btn py-1.5 px-2 rounded-xl text-xs font-semibold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        });
      });
    });

    function updatePkAmountPreview() {
      pkErrorEl.classList.add('hidden');
      const base = getBaseCurrency();
      const rCode = getRemitMeta().code !== 'NONE' ? getRemitMeta().code : 'PKR';
      const cur = pkCurrencySelect ? pkCurrencySelect.value : base;
      const v = parseNum(pkQarInput.value);
      const pkrRate = fxToQar[rCode] || 0.0129;
      pkQarInput.placeholder = `Amount (${cur})`;
      if (cur === rCode) {
        pkPkrApproxEl.textContent = !Number.isNaN(v) && v > 0
          ? `≈ ${formatQAR(v * pkrRate)}`
          : `≈ ${base} 0.00`;
      } else {
        pkPkrApproxEl.textContent = !Number.isNaN(v) && v > 0
          ? `≈ ${rCode} ${Math.round(v / pkrRate).toLocaleString('en-US')}`
          : `≈ ${rCode} 0`;
      }
    }

    pkQarInput.addEventListener('input', updatePkAmountPreview);
    if (pkCurrencySelect) pkCurrencySelect.addEventListener('change', updatePkAmountPreview);

    pkTransferForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const base = getBaseCurrency();
      const rCode = getRemitMeta().code !== 'NONE' ? getRemitMeta().code : 'PKR';
      const cur = pkCurrencySelect ? pkCurrencySelect.value : base;
      const amt = parseNum(pkQarInput.value);
      if (Number.isNaN(amt) || amt <= 0) {
        pkErrorEl.textContent = `Enter a valid ${cur} amount.`;
        pkErrorEl.classList.remove('hidden');
        pkQarInput.focus();
        return;
      }
      pkErrorEl.classList.add('hidden');
      const pkrRate = fxToQar[rCode] || 0.0129;
      if (cur === rCode) {
        const qarAmt = Number((amt * pkrRate).toFixed(2));
        addPkTransfer(qarAmt, pkNoteInput.value.trim(), selectedPkMode, pkPurposeSelect.value, amt);
      } else {
        addPkTransfer(amt, pkNoteInput.value.trim(), selectedPkMode, pkPurposeSelect.value);
      }
      pkQarInput.value = '';
      pkNoteInput.value = '';
      updatePkAmountPreview();
    });

    toggleAddQuickpickBtn.addEventListener('click', () => {
      const hidden = addQuickpickRowEl.classList.toggle('hidden');
      if (!hidden) newQuickpickInput.focus();
    });

    saveQuickpickBtn.addEventListener('click', () => {
      if (newQuickpickInput.value.trim()) {
        addQuickPick(selectedCategory, newQuickpickInput.value);
        newQuickpickInput.value = '';
        addQuickpickRowEl.classList.add('hidden');
      }
    });

    newQuickpickInput.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        if (newQuickpickInput.value.trim()) {
          addQuickPick(selectedCategory, newQuickpickInput.value);
          newQuickpickInput.value = '';
          addQuickpickRowEl.classList.add('hidden');
        }
      }
    });

    let pendingReceiptDataUrl = '';
    const expenseSplitToggle = document.getElementById('expense-split-toggle');
    const expenseSplitsWrap = document.getElementById('expense-splits-wrap');
    const expenseSplitsRowsEl = document.getElementById('expense-splits-rows');
    const addSplitRowBtn = document.getElementById('add-split-row-btn');
    const splitRemainingNoteEl = document.getElementById('split-remaining-note');
    const expenseReceiptInput = document.getElementById('expense-receipt-input');
    const expenseReceiptPreviewWrap = document.getElementById('expense-receipt-preview-wrap');
    const expenseReceiptThumb = document.getElementById('expense-receipt-thumb');
    const expenseReceiptRemoveBtn = document.getElementById('expense-receipt-remove-btn');
    const expenseMemberSelect = document.getElementById('expense-member-select');

    function updateSplitRemainingNote() {
      if (!splitRemainingNoteEl || !expenseSplitsRowsEl) return;
      const total = convertToQAR(parseNum(amountInput.value) || 0, currencySelect.value);
      let sum = 0;
      expenseSplitsRowsEl.querySelectorAll('.split-row-amt').forEach((inp) => {
        sum += Math.max(0, parseNum(inp.value) || 0);
      });
      const rem = Number((total - sum).toFixed(2));
      splitRemainingNoteEl.textContent = total > 0
        ? (Math.abs(rem) < 0.02 ? 'Fully allocated ✓' : `Remaining: ${formatQAR(rem)}`)
        : `Split total: ${formatQAR(sum)}`;
      splitRemainingNoteEl.className = Math.abs(rem) < 0.02 && total > 0
        ? 'text-xs font-bold text-emerald-700 tabular-nums'
        : 'text-xs font-semibold text-slate-600 tabular-nums';
    }

    function addSplitRow(catId = '', amtVal = '', noteVal = '') {
      if (!expenseSplitsRowsEl) return;
      const cats = getCategories();
      const row = document.createElement('div');
      row.className = 'grid grid-cols-12 gap-1.5 items-center split-row';

      const sel = document.createElement('select');
      sel.setAttribute('aria-label', 'Split category');
      sel.className = 'col-span-5 px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-semibold split-row-cat';
      cats.forEach((c) => {
        const o = document.createElement('option');
        o.value = c.id;
        o.textContent = `${c.icon} ${c.label}`;
        if ((catId || selectedCategory) === c.id) o.selected = true;
        sel.appendChild(o);
      });

      const amt = document.createElement('input');
      amt.type = 'text';
      amt.inputMode = 'decimal';
      amt.placeholder = getBaseCurrency();
      amt.value = amtVal ? fmtInputNum(amtVal, 2) : '';
      amt.setAttribute('aria-label', 'Split amount');
      amt.className = 'col-span-4 px-2 py-1.5 rounded-lg bg-slate-100 text-xs font-bold tabular-nums split-row-amt';
      amt.addEventListener('input', updateSplitRemainingNote);

      const noteIn = document.createElement('input');
      noteIn.type = 'text';
      noteIn.maxLength = 24;
      noteIn.placeholder = 'Item';
      noteIn.value = noteVal;
      noteIn.setAttribute('aria-label', 'Split item note');
      noteIn.className = 'col-span-2 px-1.5 py-1.5 rounded-lg bg-slate-100 text-xs split-row-note';

      const rm = document.createElement('button');
      rm.type = 'button';
      rm.setAttribute('aria-label', 'Remove split line');
      rm.className = 'col-span-1 text-slate-500 hover:text-rose-600 font-bold text-sm';
      rm.textContent = '×';
      rm.addEventListener('click', () => {
        row.remove();
        updateSplitRemainingNote();
      });

      row.appendChild(sel);
      row.appendChild(amt);
      row.appendChild(noteIn);
      row.appendChild(rm);
      expenseSplitsRowsEl.appendChild(row);
      updateSplitRemainingNote();
    }

    if (expenseSplitToggle && expenseSplitsWrap) {
      expenseSplitToggle.addEventListener('change', () => {
        const on = expenseSplitToggle.checked;
        expenseSplitsWrap.classList.toggle('hidden', !on);
        if (on && expenseSplitsRowsEl && expenseSplitsRowsEl.children.length === 0) {
          const total = convertToQAR(parseNum(amountInput.value) || 0, currencySelect.value);
          addSplitRow(selectedCategory, total > 0 ? (total / 2).toFixed(2) : '');
          const secondCat = getCategories().find((c) => c.id !== selectedCategory);
          addSplitRow(secondCat ? secondCat.id : selectedCategory, total > 0 ? (total / 2).toFixed(2) : '');
        }
        updateSplitRemainingNote();
      });
    }
    if (addSplitRowBtn) addSplitRowBtn.addEventListener('click', () => addSplitRow());

    if (expenseReceiptInput) {
      expenseReceiptInput.addEventListener('change', async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        try {
          if (window.MizanFeatures && window.MizanFeatures.compressReceiptImage) {
            pendingReceiptDataUrl = await window.MizanFeatures.compressReceiptImage(file);
            if (expenseReceiptThumb) expenseReceiptThumb.src = pendingReceiptDataUrl;
            if (expenseReceiptPreviewWrap) expenseReceiptPreviewWrap.classList.remove('hidden');
            showToast('Receipt photo attached!', false);
          }
        } catch (err) {
          showToast(err.message || 'Could not attach receipt image', false);
          expenseReceiptInput.value = '';
        }
      });
    }
    if (expenseReceiptRemoveBtn) {
      expenseReceiptRemoveBtn.addEventListener('click', () => {
        pendingReceiptDataUrl = '';
        if (expenseReceiptInput) expenseReceiptInput.value = '';
        if (expenseReceiptPreviewWrap) expenseReceiptPreviewWrap.classList.add('hidden');
      });
    }

    currencySelect.addEventListener('change', () => { updateFxPreview(); updateSplitRemainingNote(); });
    amountInput.addEventListener('input', () => {
      formErrorEl.classList.add('hidden');
      updateFxPreview();
      updateSplitRemainingNote();
    });

    customForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const rawAmount = parseNum(amountInput.value);
      if (Number.isNaN(rawAmount) || rawAmount <= 0) {
        formErrorEl.textContent = 'Please enter an amount greater than 0.';
        formErrorEl.classList.remove('hidden');
        amountInput.focus();
        return;
      }
      const currency = currencySelect.value;
      const amountQAR = convertToQAR(rawAmount, currency);

      let splitsPayload = null;
      if (expenseSplitToggle && expenseSplitToggle.checked && expenseSplitsRowsEl) {
        const rows = Array.from(expenseSplitsRowsEl.querySelectorAll('.split-row')).map((r) => ({
          category: r.querySelector('.split-row-cat')?.value || selectedCategory,
          amount: parseNum(r.querySelector('.split-row-amt')?.value) || 0,
          note: r.querySelector('.split-row-note')?.value || ''
        })).filter((s) => s.amount > 0);
        const splitSum = rows.reduce((s, r) => s + r.amount, 0);
        if (rows.length < 2) {
          formErrorEl.textContent = 'Add at least 2 split amounts greater than 0, or turn off Split.';
          formErrorEl.classList.remove('hidden');
          return;
        }
        if (Math.abs(splitSum - amountQAR) > 0.05) {
          formErrorEl.textContent = `Split amounts (${formatQAR(splitSum)}) must equal ${formatQAR(amountQAR)}.`;
          formErrorEl.classList.remove('hidden');
          return;
        }
        splitsPayload = rows;
      }

      formErrorEl.classList.add('hidden');
      const catMeta = getCategoryMeta(splitsPayload ? splitsPayload[0].category : selectedCategory);
      const note = noteInput.value.trim() || catMeta.label;
      const dateISO = expenseDateInput.value || getTodayISO();
      const member = (expenseMemberSelect && state.household && state.household.enabled)
        ? expenseMemberSelect.value
        : ((state.household && state.household.members && state.household.members[0]) || 'Me');

      addExpense({
        label: note,
        amountQAR,
        originalAmount: rawAmount,
        originalCurrency: currency,
        paymentMethod: selectedPayMethod,
        category: catMeta.id,
        icon: catMeta.icon,
        source: 'manual',
        dateISO,
        splits: splitsPayload,
        receiptDataUrl: pendingReceiptDataUrl,
        member
      });

      amountInput.value = '';
      noteInput.value = '';
      currencySelect.value = getBaseCurrency();
      pendingReceiptDataUrl = '';
      if (expenseReceiptInput) expenseReceiptInput.value = '';
      if (expenseReceiptPreviewWrap) expenseReceiptPreviewWrap.classList.add('hidden');
      if (expenseSplitToggle) expenseSplitToggle.checked = false;
      if (expenseSplitsWrap) expenseSplitsWrap.classList.add('hidden');
      if (expenseSplitsRowsEl) expenseSplitsRowsEl.innerHTML = '';
      updateFxPreview();
    });

    ccPayForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseNum(ccPayAmountInput.value);
      if (Number.isNaN(amount) || amount <= 0) {
        ccPayErrorEl.textContent = 'Enter a card payment amount greater than 0.';
        ccPayErrorEl.classList.remove('hidden');
        ccPayAmountInput.focus();
        return;
      }
      ccPayErrorEl.classList.add('hidden');
      const src = ccPaySourceSelect ? ccPaySourceSelect.value : 'salary';
      addCcPayment(amount, ccPayDateInput ? ccPayDateInput.value : getTodayISO(), src);
      ccPayAmountInput.value = '';
    });

    ccPayAmountInput.addEventListener('input', () => ccPayErrorEl.classList.add('hidden'));

    ccPayFullBtn.addEventListener('click', () => {
      const due = getCurrentCcBillDue();
      if (due <= 0) {
        ccPayErrorEl.textContent = `Your credit card balance is already ${formatQAR(0)}!`;
        ccPayErrorEl.classList.remove('hidden');
        return;
      }
      ccPayErrorEl.classList.add('hidden');
      const src = ccPaySourceSelect ? ccPaySourceSelect.value : 'salary';
      addCcPayment(due, ccPayDateInput ? ccPayDateInput.value : getTodayISO(), src);
      ccPayAmountInput.value = '';
    });

    smsForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const added = handleSmsText(smsInput.value, false);
      if (added) smsInput.value = '';
    });

    smsLastCategorySelect.addEventListener('change', () => {
      if (lastSmsExpenseId !== null) {
        updateExpenseCategory(lastSmsExpenseId, smsLastCategorySelect.value);
      }
    });

    document.querySelectorAll('[data-sample-sms]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const sample = btn.dataset.sampleSms;
        smsInput.value = sample;
        handleSmsText(sample, false);
      });
    });

    document.querySelectorAll('.income-type-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedIncomeType = btn.dataset.incomeType;
        document.querySelectorAll('.income-type-btn').forEach((b) => {
          const active = b.dataset.incomeType === selectedIncomeType;
          b.className = active
            ? 'income-type-btn py-2.5 px-3 rounded-xl text-xs font-bold border transition bg-[#0d6e52] text-white border-[#0d6e52]'
            : 'income-type-btn py-2.5 px-3 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        });
      });
    });

    incomeForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseNum(incomeAmountInput.value);
      if (Number.isNaN(amount) || amount <= 0) {
        incomeErrorEl.textContent = `Please enter a valid income amount in ${getBaseCurrency()}.`;
        incomeErrorEl.classList.remove('hidden');
        incomeAmountInput.focus();
        return;
      }
      incomeErrorEl.classList.add('hidden');
      addIncome(selectedIncomeType, amount, incomeNoteInput.value.trim(), incomeDateInput.value || getTodayISO());
      incomeAmountInput.value = '';
      incomeNoteInput.value = '';
    });

    incomeAmountInput.addEventListener('input', () => incomeErrorEl.classList.add('hidden'));

    document.querySelectorAll('.savings-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedSavingsMode = btn.dataset.savingsMode;
        document.querySelectorAll('.savings-mode-btn').forEach((b) => {
          const active = b.dataset.savingsMode === selectedSavingsMode;
          b.className = active
            ? 'savings-mode-btn py-2 px-3 rounded-xl text-xs font-bold border transition bg-[#0d6e52] text-white border-[#0d6e52]'
            : 'savings-mode-btn py-2 px-3 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        });
        if (selectedSavingsMode === 'existing') {
          if (savingsModeBadgeEl) savingsModeBadgeEl.textContent = 'Independent of salary';
          savingsModeHintEl.textContent = 'Adds to your Cash Savings without deducting from Available Salary.';
          savingsNoteInput.placeholder = 'Note (e.g. Existing Bank Savings)';
        } else {
          if (savingsModeBadgeEl) savingsModeBadgeEl.textContent = 'Deducts from salary';
          savingsModeHintEl.textContent = 'Deducts from your Available Salary and adds to Cash Savings.';
          savingsNoteInput.placeholder = 'Note (e.g. Monthly Savings)';
        }
      });
    });

    document.querySelectorAll('[data-quick-save]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const deduct = selectedSavingsMode === 'salary';
        addSavingsTransfer(parseNum(btn.dataset.quickSave), '', getTodayISO(), deduct);
      });
    });

    savingsForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = parseNum(savingsAmountInput.value);
      if (Number.isNaN(amount) || amount <= 0) {
        savingsErrorEl.textContent = `Please enter a valid savings amount in ${getBaseCurrency()}.`;
        savingsErrorEl.classList.remove('hidden');
        savingsAmountInput.focus();
        return;
      }
      savingsErrorEl.classList.add('hidden');
      const deduct = selectedSavingsMode === 'salary';
      addSavingsTransfer(amount, savingsNoteInput.value.trim(), savingsDateInput.value || getTodayISO(), deduct);
      savingsAmountInput.value = '';
      savingsNoteInput.value = '';
    });

    savingsAmountInput.addEventListener('input', () => savingsErrorEl.classList.add('hidden'));

    const commodityTypeSelect = document.getElementById('commodity-type-select');
    const commodityLiveRateBadge = document.getElementById('commodity-live-rate-badge');

    function renderCommodityPresetButtons(code) {
      const wrap = document.getElementById('commodity-quick-presets');
      if (!wrap) return;
      const meta = COMMODITY_META[code] || COMMODITY_META['24K'];
      let presets;
      if (meta.isGold) {
        presets = [
          { code: '24K', label: '24K Pure' },
          { code: '22K', label: '22K (916)' },
          { code: '18K', label: '18K (750)' }
        ];
      } else if (meta.spotApi) {
        presets = [
          { code: 'XAG', label: '🥈 Silver' },
          { code: 'XPT', label: '⚪ Platinum' },
          { code: 'HG',  label: '🔶 Copper' }
        ];
      } else {
        presets = [
          { code: 'CL=F', label: '🛢️ WTI Oil' },
          { code: 'BZ=F', label: '🛢️ Brent Oil' },
          { code: 'NG=F', label: '🔥 Nat Gas' }
        ];
      }
      wrap.innerHTML = '';
      presets.forEach((p) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.dataset.purity = p.code;
        const active = p.code === code;
        btn.className = active
          ? 'purity-btn py-2 rounded-xl text-xs font-bold border transition bg-amber-500 text-white border-amber-500'
          : 'purity-btn py-2 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        btn.textContent = p.label;
        btn.addEventListener('click', () => applyCommoditySelection(p.code));
        wrap.appendChild(btn);
      });
    }

    async function applyCommoditySelection(code, isManualRefresh = false) {
      selectedPurity = code || '24K';
      const cMeta = COMMODITY_META[selectedPurity] || COMMODITY_META['24K'];
      if (commodityTypeSelect && commodityTypeSelect.value !== selectedPurity) {
        commodityTypeSelect.value = selectedPurity;
      }
      renderCommodityPresetButtons(selectedPurity);

      goldSellFeeInput.value = String(cMeta.defaultFee);
      goldCertWrap.classList.toggle('hidden', selectedPurity !== '24K');
      goldMakingWrap.classList.toggle('hidden', !cMeta.isGold || selectedPurity === '24K');
      const unitLbl = document.querySelector('#gold-form .relative input#gold-grams-input + span');
      if (unitLbl) unitLbl.textContent = cMeta.unit;
      const buyUnitLbl = document.querySelector('#gold-form [data-base-curr-gram]');
      if (buyUnitLbl) buyUnitLbl.textContent = `${getBaseCurrency()}/${cMeta.unit}`;
      goldGramsInput.placeholder = `Quantity (${cMeta.unit})`;
      goldBuyGramInput.placeholder = `Buy price/${cMeta.unit}`;
      goldNoteInput.placeholder = `Item note (e.g. ${cMeta.label})`;

      const selTitleEl = document.getElementById('selected-commodity-title');
      const selUnitEl = document.getElementById('selected-commodity-unit-label');
      if (selTitleEl) selTitleEl.textContent = cMeta.label;
      if (selUnitEl) selUnitEl.textContent = `per ${cMeta.unit}`;
      if (goldRateStatusEl) goldRateStatusEl.textContent = `Fetching today's ${getBaseCurrency()} price...`;

      const rateVal = await fetchCommodityLiveRateBase(selectedPurity);
      if (commodityLiveRateBadge && rateVal) {
        commodityLiveRateBadge.textContent = formatQAR(rateVal, rateVal < 1 ? 4 : 2);
      }
      if (goldRateStatusEl) {
        goldRateStatusEl.textContent = `Today's ${getBaseCurrency()} price • Updated ${formatTime(new Date())}`;
      }
      if (rateVal && (!goldBuyGramInput.value || Number(goldBuyGramInput.dataset.autoFilled) === 1)) {
        goldBuyGramInput.value = fmtInputNum(rateVal, rateVal < 1 ? 4 : 2);
        goldBuyGramInput.dataset.autoFilled = '1';
      }
      goldFeeHintEl.textContent = cMeta.isGold && selectedPurity === '24K'
        ? '24K defaults to 2% dealer resale fee (editable anytime).'
        : (cMeta.isGold
          ? `${selectedPurity} jewelry: Making charges are added to Total Paid, but excluded from resale value.`
          : `${cMeta.label} (${cMeta.unit}) • Enter quantity in ${cMeta.unit} and adjust buy price if needed.`);
      updateEstimatedGoldCost();
      if (isManualRefresh && rateVal) {
        showToast(`Updated ${cMeta.label}: ${formatQAR(rateVal, rateVal < 1 ? 4 : 2)}/${cMeta.unit}`, false);
      }
    }

    goldBuyGramInput.addEventListener('input', () => {
      delete goldBuyGramInput.dataset.autoFilled;
    });

    if (commodityTypeSelect) {
      commodityTypeSelect.addEventListener('change', () => {
        applyCommoditySelection(commodityTypeSelect.value);
      });
    }

    document.querySelectorAll('.purity-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyCommoditySelection(btn.dataset.purity);
      });
    });

    document.querySelectorAll('.gold-fund-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedGoldFund = btn.dataset.goldFund;
        document.querySelectorAll('.gold-fund-btn').forEach((b) => {
          const active = b.dataset.goldFund === selectedGoldFund;
          b.className = active
            ? 'gold-fund-btn py-1.5 px-2 rounded-xl text-xs font-bold border transition bg-amber-500 text-white border-amber-500'
            : 'gold-fund-btn py-1.5 px-2 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        });
      });
    });

    goldGramsInput.addEventListener('input', () => {
      goldErrorEl.classList.add('hidden');
      updateEstimatedGoldCost();
    });

    goldBuyGramInput.addEventListener('input', () => {
      goldErrorEl.classList.add('hidden');
      updateEstimatedGoldCost();
    });

    goldMakingInput.addEventListener('input', () => {
      goldErrorEl.classList.add('hidden');
      updateEstimatedGoldCost();
    });

    goldCostInput.addEventListener('input', () => goldErrorEl.classList.add('hidden'));
    goldCertSearchInput.addEventListener('input', () => {
      goldSearchQuery = goldCertSearchInput.value;
      listLimits.gold = 5;
      render();
    });

    goldForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const grams = parseNum(goldGramsInput.value);
      const buyPerG = parseNum(goldBuyGramInput.value);
      const totalPaid = parseNum(goldCostInput.value);
      const sellFeePct = parseNum(goldSellFeeInput.value);

      if (Number.isNaN(grams) || grams <= 0) {
        goldErrorEl.textContent = 'Please enter weight in grams.';
        goldErrorEl.classList.remove('hidden');
        goldGramsInput.focus();
        return;
      }
      if ((Number.isNaN(buyPerG) || buyPerG <= 0) && (Number.isNaN(totalPaid) || totalPaid <= 0)) {
        goldErrorEl.textContent = 'Enter either Buy Price per gram or Total Amount Paid.';
        goldErrorEl.classList.remove('hidden');
        goldBuyGramInput.focus();
        return;
      }

      const makingCharges = selectedPurity !== '24K' ? Math.max(0, parseNum(goldMakingInput.value) || 0) : 0;
      const finalTotalPaid = !Number.isNaN(totalPaid) && totalPaid > 0
        ? totalPaid
        : Number((grams * buyPerG + makingCharges).toFixed(2));
      const finalBuyPerG = !Number.isNaN(buyPerG) && buyPerG > 0
        ? buyPerG
        : Number((Math.max(0, finalTotalPaid - makingCharges) / grams).toFixed(2));
      const finalFee = !Number.isNaN(sellFeePct) && sellFeePct >= 0 ? sellFeePct : (selectedPurity === '24K' ? 2 : 0);

      goldErrorEl.classList.add('hidden');
      addGoldHolding(
        selectedPurity,
        grams,
        finalBuyPerG,
        finalTotalPaid,
        finalFee,
        goldNoteInput.value.trim(),
        selectedGoldFund,
        selectedPurity === '24K' ? goldCertInput.value.trim() : '',
        makingCharges
      );
      goldGramsInput.value = '';
      goldBuyGramInput.value = '';
      goldMakingInput.value = '';
      goldCostInput.value = '';
      goldCertInput.value = '';
      goldNoteInput.value = '';
      goldSellFeeInput.value = selectedPurity === '24K' ? '2' : '0';
    });

    document.querySelectorAll('.summary-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        summaryMode = btn.dataset.summaryMode;
        selectedSummaryPeriod = '';
        document.querySelectorAll('.summary-mode-btn').forEach((b) => {
          const active = b.dataset.summaryMode === summaryMode;
          b.className = active
            ? 'summary-mode-btn py-1.5 rounded-xl text-xs font-bold bg-white text-slate-900 shadow-2xs transition'
            : 'summary-mode-btn py-1.5 rounded-xl text-xs font-semibold text-slate-500 transition';
        });
        renderSummary();
      });
    });

    summaryPeriodSelect.addEventListener('change', () => {
      selectedSummaryPeriod = summaryPeriodSelect.value;
      renderSummary();
    });

    const cycleSettingsToggleBtn = document.getElementById('cycle-settings-toggle-btn');
    const cycleSettingsForm = document.getElementById('cycle-settings-form');
    const cycleDayInput = document.getElementById('cycle-day-input');
    const cycleWeekendSelect = document.getElementById('cycle-weekend-select');
    const cycleSettingsCancelBtn = document.getElementById('cycle-settings-cancel-btn');

    function openCycleSettings() {
      const cfg = getSalaryCycleConfig();
      if (cycleDayInput) cycleDayInput.value = String(cfg.day);
      syncWeekendDropdownsForCountry(getBaseCurrency(), cfg.weekendMode);
      if (cycleSettingsForm) cycleSettingsForm.classList.remove('hidden');
    }

    if (cycleSettingsToggleBtn) {
      cycleSettingsToggleBtn.addEventListener('click', () => {
        if (cycleSettingsForm.classList.contains('hidden')) openCycleSettings();
        else cycleSettingsForm.classList.add('hidden');
      });
    }
    if (cycleSettingsCancelBtn) {
      cycleSettingsCancelBtn.addEventListener('click', () => cycleSettingsForm.classList.add('hidden'));
    }
    if (activeSalaryCyclePillEl) {
      activeSalaryCyclePillEl.addEventListener('click', () => {
        openAppWindow('win-cycle');
      });
    }
    if (cycleSettingsForm) {
      cycleSettingsForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const day = Math.min(31, Math.max(1, parseInt(cycleDayInput.value, 10) || 25));
        const weekendMode = cycleWeekendSelect.value || 'fri_sat';
        state.salaryCycleConfig = { day, weekendMode };
        selectedSummaryPeriod = '';
        saveState();
        render();
        renderSummary();
        showToast(`Payday schedule updated: Day ${day}`, false);
      });
    }

    document.querySelectorAll('.invest-own-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedInvestOwn = btn.dataset.investOwn;
        if (selectedInvestOwn === 'pakistan') {
          const rCode = getRemitMeta().code;
          if (rCode && rCode !== 'NONE' && Array.from(investCurrencySelect.options).some((o) => o.value === rCode)) {
            investCurrencySelect.value = rCode;
            investBuyCurrEl.textContent = rCode;
            investCurCurrEl.textContent = rCode;
          }
        }
        document.querySelectorAll('.invest-own-btn').forEach((b) => {
          const active = b.dataset.investOwn === selectedInvestOwn;
          const spanCls = b.dataset.investOwn === 'brokerage' ? ' col-span-2' : '';
          b.className = active
            ? `invest-own-btn${spanCls} py-2 px-2 rounded-xl text-xs font-bold border transition bg-[#0d6e52] text-white border-[#0d6e52]`
            : `invest-own-btn${spanCls} py-2 px-2 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200`;
        });
      });
    });

    investCurrencySelect.addEventListener('change', () => {
      const curr = investCurrencySelect.value;
      investBuyCurrEl.textContent = curr;
      investCurCurrEl.textContent = curr;
    });

    investSymbolInput.addEventListener('input', () => {
      investErrorEl.classList.add('hidden');
      selectedStockMeta = null;
      selectedStockBannerEl.classList.add('hidden');
      if (stockSearchTimer) clearTimeout(stockSearchTimer);
      stockSearchTimer = setTimeout(() => {
        searchStocksAutocomplete(investSymbolInput.value);
      }, 150);
    });

    document.addEventListener('click', (event) => {
      if (!investSymbolInput.contains(event.target) && !stockSuggestionsEl.contains(event.target)) {
        stockSuggestionsEl.classList.add('hidden');
      }
    });

    investForm.addEventListener('submit', async (event) => {
      event.preventDefault();
      const sym = investSymbolInput.value.trim();
      const shares = parseNum(investSharesInput.value);
      const buyPrice = parseNum(investBuyInput.value);
      let currentPrice = parseNum(investCurrentInput.value);
      const currency = investCurrencySelect.value;

      if (!sym) {
        investErrorEl.textContent = 'Type a stock symbol or company name first.';
        investErrorEl.classList.remove('hidden');
        investSymbolInput.focus();
        return;
      }
      if (Number.isNaN(shares) || shares <= 0 || Number.isNaN(buyPrice) || buyPrice <= 0) {
        investErrorEl.textContent = 'Enter valid number of shares and buying price.';
        investErrorEl.classList.remove('hidden');
        return;
      }

      const yahooSym = selectedStockMeta && selectedStockMeta.yahoo
        ? selectedStockMeta.yahoo
        : (currency === 'PKR' && !sym.includes('.') ? `${sym.toUpperCase()}.KA` : sym.toUpperCase());

      if (Number.isNaN(currentPrice) || currentPrice <= 0) {
        const q = await fetchLiveStockQuote(yahooSym);
        currentPrice = q && q.price > 0 ? q.price : buyPrice;
      }

      investErrorEl.classList.add('hidden');
      addInvestment({
        symbol: selectedStockMeta ? selectedStockMeta.symbol : sym,
        companyName: selectedStockMeta ? selectedStockMeta.name : sym.toUpperCase(),
        exchange: selectedStockMeta ? selectedStockMeta.exchange : (selectedAssetClass === 'CRYPTO' ? 'Crypto' : (selectedAssetClass === 'COMMODITY' ? 'Commodities' : 'Global')),
        assetClass: (selectedStockMeta && selectedStockMeta.assetType) || (selectedAssetClass !== 'ALL' ? selectedAssetClass : 'STOCK'),
        yahooSymbol: yahooSym,
        currency,
        shares,
        buyPrice,
        currentPrice,
        fundingSource: selectedInvestOwn
      });

      investSymbolInput.value = '';
      investSharesInput.value = '';
      investBuyInput.value = '';
      investCurrentInput.value = '';
      selectedStockMeta = null;
      selectedStockBannerEl.classList.add('hidden');
      stockSuggestionsEl.classList.add('hidden');
    });

    investSharesInput.addEventListener('input', () => investErrorEl.classList.add('hidden'));
    investBuyInput.addEventListener('input', () => investErrorEl.classList.add('hidden'));

    const forceRefreshAppBtn = document.getElementById('force-refresh-app-btn');
    if (forceRefreshAppBtn) {
      forceRefreshAppBtn.addEventListener('click', async () => {
        showToast('Refreshing app & offline cache...', false);
        try {
          if ('serviceWorker' in navigator) {
            const regs = await navigator.serviceWorker.getRegistrations();
            await Promise.all(regs.map((r) => r.update().catch(() => {})));
          }
          if ('caches' in window) {
            const keys = await caches.keys();
            await Promise.all(keys.map((k) => caches.delete(k)));
          }
        } catch (e) {}
        setTimeout(() => {
          try {
            if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
              window.location.replace(`${window.location.origin}${window.location.pathname}?u=${Date.now()}`);
            } else {
              window.location.reload();
            }
          } catch (e) {
            window.location.reload();
          }
        }, 150);
      });
    }

    refreshStocksBtn.addEventListener('click', refreshAllLiveStockPrices);

    function syncStockFeedUi() {
      const saved = getStockWorkerUrl();
      if (stockFeedUrlInput) stockFeedUrlInput.value = saved;
      if (stockFeedStatusEl) {
        stockFeedStatusEl.textContent = saved
          ? '✅ Price server connected — tap Refresh to fetch live quotes.'
          : 'Optional custom price server URL.';
        stockFeedStatusEl.className = saved
          ? 'text-xs font-semibold text-emerald-600'
          : 'text-xs font-medium text-slate-500';
      }
      if (stockFeedToggleBtn) {
        stockFeedToggleBtn.textContent = saved ? '⚙️ Price Feed ✓' : '⚙️ Price Feed';
      }
    }
    syncStockFeedUi();

    // --- Live Cloud Sync (Requires User's Own Secret Passphrase) ---
    const SYNC_KEY_STORAGE = 'quickspend_cloud_sync_key';
    const cloudSyncBadgeEl = document.getElementById('cloud-sync-badge');
    const cloudSyncForm = document.getElementById('cloud-sync-form');
    const cloudSyncUrlInput = document.getElementById('cloud-sync-url-input');
    const cloudSyncKeyInput = document.getElementById('cloud-sync-key-input');
    const cloudPushBtn = document.getElementById('cloud-push-btn');
    const cloudPullBtn = document.getElementById('cloud-pull-btn');
    const cloudSyncStatusEl = document.getElementById('cloud-sync-status');

    function getSyncKey() {
      try {
        return (localStorage.getItem(SYNC_KEY_STORAGE) || '').trim();
      } catch (e) {
        return '';
      }
    }

    function countTotalRecords(st) {
      if (!st) return 0;
      return (st.expenses?.length || 0) + (st.incomes?.length || 0) + (st.savingsTransfers?.length || 0) +
        (st.goldHoldings?.length || 0) + (st.investments?.length || 0) + (st.otherInvestments?.length || 0) +
        (st.pkTransfers?.length || 0) + (st.ccPayments?.length || 0);
    }

    function setCloudSyncUiStatus(badgeText, msgText, isOk = false, isErr = false) {
      if (cloudSyncBadgeEl) {
        cloudSyncBadgeEl.textContent = badgeText;
        cloudSyncBadgeEl.className = isOk
          ? 'text-xs font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200'
          : (isErr
            ? 'text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200'
            : 'text-xs font-semibold text-slate-500 bg-white px-2 py-0.5 rounded-full border border-slate-200');
      }
      if (cloudSyncStatusEl) {
        cloudSyncStatusEl.textContent = msgText;
        cloudSyncStatusEl.className = isErr
          ? 'text-xs font-semibold text-rose-600 mt-2'
          : (isOk ? 'text-xs font-semibold text-emerald-700 mt-2' : 'text-xs font-medium text-slate-500 mt-2');
      }
    }

    function refreshCloudSyncInputs() {
      const wUrl = getStockWorkerUrl();
      const sKey = getSyncKey();
      if (cloudSyncUrlInput) cloudSyncUrlInput.value = wUrl;
      if (cloudSyncKeyInput) cloudSyncKeyInput.value = sKey;
      if (wUrl && sKey) {
        setCloudSyncUiStatus('Active', 'Cloud sync is active using your secret passphrase.', true);
      } else {
        setCloudSyncUiStatus('Not set up', 'Enter a secret passphrase to sync across your devices, or use "Save Backup File" above.');
      }
    }

    async function pushStateToCloud(manual = false) {
      const wUrl = getStockWorkerUrl();
      const sKey = getSyncKey();
      if (!wUrl || !sKey) {
        if (manual) showToast('Create and enable a secret passphrase first', false);
        return false;
      }
      if (!manual && countTotalRecords(state) === 0) return false;
      if (!window.MizanExtras || !window.MizanExtras.encryptBackupPayload || !window.MizanExtras.hashSyncKeyId) {
        setCloudSyncUiStatus('Error', 'Browser encryption (WebCrypto) requires HTTPS or localhost.', false, true);
        return false;
      }
      setCloudSyncUiStatus('Encrypting...', 'Encrypting in browser (AES-256-GCM)...');
      try {
        const ts = state.updatedAtTs || Date.now();
        const envelope = await window.MizanExtras.encryptBackupPayload({
          updatedAtTs: ts,
          state
        }, sKey);
        const syncIdHash = await window.MizanExtras.hashSyncKeyId(sKey);
        const res = await fetch(`${wUrl}/sync`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Sync-Key': syncIdHash
          },
          body: JSON.stringify({
            updatedAtTs: ts,
            encryptedEnvelope: envelope
          })
        });
        if (!res.ok) {
          setCloudSyncUiStatus('Error', `Cloud upload failed (${res.status}).`, false, true);
          if (manual) showToast(`Cloud sync failed (${res.status})`, false);
          return false;
        }
        recordBackupEvent('Encrypted Cloud Sync');
        setCloudSyncUiStatus('Synced ✓', `Encrypted & saved at ${formatTime(new Date())}.`, true);
        if (manual) showToast('Encrypted in browser & saved to Cloud!', false);
        return true;
      } catch (e) {
        setCloudSyncUiStatus('Offline', 'Could not reach Cloud Sync right now.', false, true);
        if (manual) showToast('Could not reach Cloud Sync right now', false);
        return false;
      }
    }

    async function pullStateFromCloud(manual = false) {
      const wUrl = getStockWorkerUrl();
      const sKey = getSyncKey();
      if (!wUrl || !sKey) {
        if (manual) showToast('Enter your secret passphrase first', false);
        return false;
      }
      setCloudSyncUiStatus('Syncing...', 'Checking cloud for newer encrypted data...');
      try {
        const syncIdHash = (window.MizanExtras && window.MizanExtras.hashSyncKeyId)
          ? await window.MizanExtras.hashSyncKeyId(sKey)
          : sKey;
        let res = await fetch(`${wUrl}/sync?_t=${Date.now()}`, {
          method: 'GET',
          cache: 'no-store',
          headers: { 'X-Sync-Key': syncIdHash }
        });
        if (res.status === 404 && syncIdHash !== sKey) {
          // Fallback for pre-update unhashed X-Sync-Key cloud backups
          res = await fetch(`${wUrl}/sync?_t=${Date.now()}`, {
            method: 'GET',
            cache: 'no-store',
            headers: { 'X-Sync-Key': sKey }
          });
        }
        if (res.status === 404) {
          setCloudSyncUiStatus('Active', 'No cloud copy saved yet — tap "Save Encrypted Copy" on your main device.', true);
          if (manual) showToast('No cloud backup found for this passphrase yet', false);
          return false;
        }
        if (!res.ok) {
          setCloudSyncUiStatus('Error', `Cloud load failed (${res.status}).`, false, true);
          if (manual) showToast(`Cloud load failed (${res.status})`, false);
          return false;
        }
        const payload = await res.json();
        let cloudState = null;
        let cloudTs = Number((payload && payload.updatedAtTs) || 0);
        const encEnv = (payload && payload.encryptedEnvelope) || (payload && payload.mizanEncrypted ? payload : null);
        if (encEnv && encEnv.mizanEncrypted) {
          if (!window.MizanExtras || !window.MizanExtras.decryptBackupPayload) {
            setCloudSyncUiStatus('Error', 'Decryption unavailable in this browser.', false, true);
            return false;
          }
          const decrypted = await window.MizanExtras.decryptBackupPayload(encEnv, sKey);
          cloudState = decrypted && decrypted.state ? decrypted.state : decrypted;
          cloudTs = Number((decrypted && decrypted.updatedAtTs) || cloudTs || (cloudState && cloudState.updatedAtTs) || 0);
        } else if (payload && payload.state && typeof payload.state === 'object') {
          // Legacy unencrypted server copy fallback
          cloudState = payload.state;
          cloudTs = Number(cloudTs || (cloudState && cloudState.updatedAtTs) || 0);
        }

        const localTs = Number(state.updatedAtTs || 0);
        const localEmpty = countTotalRecords(state) === 0;

        if (!cloudState || typeof cloudState !== 'object') {
          setCloudSyncUiStatus('Active', 'Cloud copy was empty or wrong passphrase.', true);
          return false;
        }

        if (manual || ((localEmpty || cloudTs > localTs) && countTotalRecords(cloudState) > 0)) {
          isPullingFromCloud = true;
          try {
            applyRestoredState(cloudState);
            state.updatedAtTs = cloudTs || Date.now();
            saveState(true);
            renderCategorySelector();
            syncCategoryDropdowns();
            render();
          } finally {
            isPullingFromCloud = false;
          }
          setCloudSyncUiStatus('Synced ✓', `Decrypted & loaded at ${formatTime(new Date())}.`, true);
          if (manual) showToast('Decrypted & loaded latest data from Cloud!', false);
          return true;
        } else {
          setCloudSyncUiStatus('Synced ✓', `Already up to date (${formatTime(new Date())}).`, true);
          return true;
        }
      } catch (e) {
        setCloudSyncUiStatus('Error', 'Wrong passphrase or Cloud Sync offline.', false, true);
        if (manual) showToast('Wrong passphrase or Cloud Sync offline', false);
        return false;
      }
    }

    function scheduleCloudPush() {
      if (!getStockWorkerUrl() || !getSyncKey()) return;
      clearTimeout(cloudPushTimer);
      cloudPushTimer = setTimeout(() => {
        pushStateToCloud(false);
      }, 1200);
    }

    if (cloudSyncForm) {
      refreshCloudSyncInputs();
      cloudSyncForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const cleanUrl = (cloudSyncUrlInput ? cloudSyncUrlInput.value : '').trim().replace(/\/+$/, '');
        const cleanKey = (cloudSyncKeyInput ? cloudSyncKeyInput.value : '').trim();
        try {
          if (cleanUrl) localStorage.setItem(STOCK_FEED_KEY, cleanUrl);
          if (cleanKey) localStorage.setItem(SYNC_KEY_STORAGE, cleanKey);
          else localStorage.removeItem(SYNC_KEY_STORAGE);
        } catch (e) {}
        syncStockFeedUi();
        refreshCloudSyncInputs();
        renderBackupTrustStatus();
        if (cleanUrl && cleanKey) {
          showToast('Cloud Sync enabled! Checking for existing cloud data...', false);
          await pullStateFromCloud(false);
        } else {
          showToast('Cloud Sync turned off.', false);
        }
      });
    }

    if (cloudPushBtn) cloudPushBtn.addEventListener('click', () => pushStateToCloud(true));
    if (cloudPullBtn) cloudPullBtn.addEventListener('click', () => pullStateFromCloud(true));

    if (getStockWorkerUrl() && getSyncKey()) {
      setTimeout(() => { pullStateFromCloud(false); }, 400);
    }

    stockFeedToggleBtn.addEventListener('click', () => {
      syncStockFeedUi();
      stockFeedForm.classList.toggle('hidden');
    });

    stockFeedForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const clean = (stockFeedUrlInput.value || '').trim().replace(/\/+$/, '');
      try {
        if (clean) localStorage.setItem(STOCK_FEED_KEY, clean);
        else localStorage.removeItem(STOCK_FEED_KEY);
      } catch (e) {}
      syncStockFeedUi();
      stockFeedForm.classList.add('hidden');
      showToast(clean ? 'Price server URL saved! Tap Refresh.' : 'Price server URL cleared.', false);
    });

    brokerageWithdrawToggleBtn.addEventListener('click', () => {
      const bal = getBrokerageCashQAR();
      brokerageWithdrawAmountInput.value = bal > 0 ? bal.toFixed(2) : '';
      brokerageWithdrawErrorEl.classList.add('hidden');
      brokerageWithdrawForm.classList.toggle('hidden');
    });

    brokerageWithdrawCancelBtn.addEventListener('click', () => {
      brokerageWithdrawForm.classList.add('hidden');
      brokerageWithdrawErrorEl.classList.add('hidden');
    });

    brokerageWithdrawForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const amt = parseNum(brokerageWithdrawAmountInput.value);
      const avail = getBrokerageCashQAR();
      if (Number.isNaN(amt) || amt <= 0) {
        brokerageWithdrawErrorEl.textContent = `Enter a valid ${getBaseCurrency()} amount to move.`;
        brokerageWithdrawErrorEl.classList.remove('hidden');
        return;
      }
      if (amt > avail + 0.01) {
        brokerageWithdrawErrorEl.textContent = `Only ${formatQAR(avail)} available in Uninvested Brokerage Cash.`;
        brokerageWithdrawErrorEl.classList.remove('hidden');
        return;
      }
      const dest = brokerageWithdrawDestSelect.value;
      const dISO = getTodayISO();
      state.brokerageWithdrawals.unshift({
        id: Date.now() + Math.random(),
        amountQAR: Number(amt.toFixed(2)),
        destination: dest,
        dateISO: dISO,
        date: formatShortDate(dISO)
      });
      if (dest === 'savings') {
        state.savingsTransfers.unshift({
          id: Date.now() + Math.random(),
          label: 'Withdrawn from Brokerage',
          amount: Number(amt.toFixed(2)),
          deductFromSalary: false,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (dest === 'pakistan') {
        state.pkTransfers.unshift({
          id: Date.now() + Math.random(),
          amountQAR: Number(amt.toFixed(2)),
          approxPKR: Math.round(amt / (fxToQar[getRemitMeta().code] || 0.0129)),
          fundingSource: 'existing',
          fromSalary: false,
          purpose: 'Brokerage Withdrawal',
          label: 'Withdrawn from Brokerage',
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (dest === 'salary') {
        state.incomes.unshift({
          id: Date.now() + Math.random(),
          type: 'bonus',
          label: 'Brokerage Cash Withdrawal',
          amount: Number(amt.toFixed(2)),
          icon: '💼',
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      }
      brokerageWithdrawForm.classList.add('hidden');
      brokerageWithdrawErrorEl.classList.add('hidden');
      saveState();
      render();
      const destLabel = dest === 'savings' ? 'Cash Savings' : (dest === 'pakistan' ? 'Home Account' : 'Available Salary');
      showToast(`Moved ${formatQAR(amt)} to ${destLabel}`, false);
    });

    closeSellModalBtn.addEventListener('click', closeSellModal);
    sellStockModal.addEventListener('click', (event) => {
      if (event.target === sellStockModal) closeSellModal();
    });
    sellSharesInput.addEventListener('input', () => {
      sellErrorEl.classList.add('hidden');
      updateSellPreview();
    });
    sellPriceInput.addEventListener('input', () => {
      sellErrorEl.classList.add('hidden');
      updateSellPreview();
    });

    sellStockForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const stock = state.investments.find((s) => s.id === sellingStockId);
      if (!stock) return;
      const qty = parseNum(sellSharesInput.value);
      const price = parseNum(sellPriceInput.value);
      if (Number.isNaN(qty) || qty <= 0 || qty > stock.shares) {
        sellErrorEl.textContent = `Enter shares between 0 and ${stock.shares}.`;
        sellErrorEl.classList.remove('hidden');
        return;
      }
      if (Number.isNaN(price) || price <= 0) {
        sellErrorEl.textContent = 'Enter a valid selling price.';
        sellErrorEl.classList.remove('hidden');
        return;
      }
      sellErrorEl.classList.add('hidden');
      executeStockSale(qty, price, sellDestinationSelect.value);
    });

    document.querySelectorAll('.tradelog-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        tradeLogFilter = btn.dataset.logFilter;
        document.querySelectorAll('.tradelog-filter-btn').forEach((b) => {
          const active = b.dataset.logFilter === tradeLogFilter;
          b.className = active
            ? 'tradelog-filter-btn px-2 py-0.5 rounded-md text-xs font-bold bg-white text-[#0d6e52]'
            : 'tradelog-filter-btn px-2 py-0.5 rounded-md text-xs font-semibold text-slate-500';
        });
        renderTradeLog();
      });
    });

    clearTradeLogSymbolBtn.addEventListener('click', () => {
      tradeLogSymbolFilter = '';
      tradeLogPageSize = 5;
      renderTradeLog();
    });

    if (expenseSearchInput) {
      expenseSearchInput.addEventListener('input', () => {
        expenseSearchQuery = expenseSearchInput.value;
        expensePageSize = 8;
        render();
      });
    }
    if (expensePayFilterEl) {
      expensePayFilterEl.addEventListener('change', () => {
        expensePayFilter = expensePayFilterEl.value;
        expensePageSize = 8;
        render();
      });
    }

    expenseMonthFilterEl.addEventListener('change', () => {
      expenseMonthFilter = expenseMonthFilterEl.value;
      expensePageSize = 8;
      render();
    });
    expenseLoadMoreBtn.addEventListener('click', () => {
      expensePageSize += 10;
      render();
    });
    expenseCollapseBtn.addEventListener('click', () => {
      expensePageSize = 8;
      render();
    });
    tradeLogLoadMoreBtn.addEventListener('click', () => {
      tradeLogPageSize += 10;
      renderTradeLog();
    });
    tradeLogCollapseBtn.addEventListener('click', () => {
      tradeLogPageSize = 5;
      renderTradeLog();
    });

    closeSellGoldModalBtn.addEventListener('click', closeSellGoldModal);
    sellGoldModal.addEventListener('click', (e) => {
      if (e.target === sellGoldModal) closeSellGoldModal();
    });
    sellGoldGramsInput.addEventListener('input', () => { sellGoldErrorEl.classList.add('hidden'); updateSellGoldPreview(false); });
    sellGoldRateInput.addEventListener('input', () => { sellGoldErrorEl.classList.add('hidden'); updateSellGoldPreview(false); });
    sellGoldFeePctInput.addEventListener('input', () => { sellGoldErrorEl.classList.add('hidden'); updateSellGoldPreview(false); });
    sellGoldChargesQarInput.addEventListener('input', () => { sellGoldErrorEl.classList.add('hidden'); updateSellGoldPreview(true); });

    sellGoldForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const g = state.goldHoldings.find((item) => item.id === sellingGoldId);
      if (!g) return;
      const grams = parseNum(sellGoldGramsInput.value);
      const rate = parseNum(sellGoldRateInput.value);
      const charges = parseNum(sellGoldChargesQarInput.value) || 0;
      if (Number.isNaN(grams) || grams <= 0 || grams > g.grams) {
        sellGoldErrorEl.textContent = `Enter grams between 0 and ${g.grams}g.`;
        sellGoldErrorEl.classList.remove('hidden');
        return;
      }
      if (Number.isNaN(rate) || rate <= 0) {
        sellGoldErrorEl.textContent = 'Enter a valid sale rate per gram.';
        sellGoldErrorEl.classList.remove('hidden');
        return;
      }
      sellGoldErrorEl.classList.add('hidden');
      executeGoldSale(grams, rate, charges, sellGoldDestSelect.value);
    });

    document.querySelectorAll('.other-fund-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedOtherFund = btn.dataset.otherFund;
        document.querySelectorAll('.other-fund-btn').forEach((b) => {
          const active = b.dataset.otherFund === selectedOtherFund;
          b.className = active
            ? 'other-fund-btn py-1.5 px-2 rounded-xl text-xs font-bold border transition bg-indigo-600 text-white border-indigo-600'
            : 'other-fund-btn py-1.5 px-2 rounded-xl text-xs font-bold border transition bg-slate-100 text-slate-700 border-transparent hover:bg-slate-200';
        });
      });
    });

    otherInvForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const name = otherInvNameInput.value.trim();
      const cost = parseNum(otherInvCostInput.value);
      const cur = parseNum(otherInvCurrentInput.value);
      if (!name) {
        otherInvErrorEl.textContent = 'Enter an investment name.';
        otherInvErrorEl.classList.remove('hidden');
        otherInvNameInput.focus();
        return;
      }
      if (Number.isNaN(cost) || cost <= 0) {
        otherInvErrorEl.textContent = `Enter a valid invested amount in ${getBaseCurrency()}.`;
        otherInvErrorEl.classList.remove('hidden');
        otherInvCostInput.focus();
        return;
      }
      otherInvErrorEl.classList.add('hidden');
      addOtherInvestment(name, cost, !Number.isNaN(cur) && cur >= 0 ? cur : cost, otherInvNoteInput.value, selectedOtherFund);
      otherInvNameInput.value = '';
      otherInvCostInput.value = '';
      otherInvCurrentInput.value = '';
      otherInvNoteInput.value = '';
    });
    otherInvNameInput.addEventListener('input', () => otherInvErrorEl.classList.add('hidden'));
    otherInvCostInput.addEventListener('input', () => otherInvErrorEl.classList.add('hidden'));

    refreshGoldBtn.addEventListener('click', () => applyCommoditySelection(selectedPurity, true));
    undoBtn.addEventListener('click', undoLastAction);
    openShortcutGuideBtn.addEventListener('click', openShortcutModal);
    closeShortcutModalBtn.addEventListener('click', closeShortcutModal);
    closeShortcutModalDone.addEventListener('click', closeShortcutModal);
    shortcutModal.addEventListener('click', (event) => {
      if (event.target === shortcutModal) closeShortcutModal();
    });

    openCategoriesModalBtn.addEventListener('click', openCategoriesModal);
    closeCategoriesModalBtn.addEventListener('click', closeCategoriesModal);
    closeCategoriesModalDone.addEventListener('click', closeCategoriesModal);
    categoriesModal.addEventListener('click', (event) => {
      if (event.target === categoriesModal) closeCategoriesModal();
    });

    addCategoryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const added = addCategory(newCatNameInput.value, selectedNewCatIcon, newCatSubitemsInput.value);
      if (added) {
        newCatNameInput.value = '';
        newCatSubitemsInput.value = '';
      }
    });

    newCatNameInput.addEventListener('input', () => catModalErrorEl.classList.add('hidden'));

    if (openBackupModalBtn) openBackupModalBtn.addEventListener('click', openBackupModal);
    if (summaryOpenBackupBtn) summaryOpenBackupBtn.addEventListener('click', openBackupModal);
    if (closeBackupModalBtn) closeBackupModalBtn.addEventListener('click', () => closeAppWindow('win-backup'));
    if (closeBackupModalDone) closeBackupModalDone.addEventListener('click', () => closeAppWindow('win-backup'));

    modalExportExcelBtn.addEventListener('click', exportToExcelCsv);
    if (summaryExportExcelBtn) summaryExportExcelBtn.addEventListener('click', exportToExcelCsv);
    modalCopySheetsBtn.addEventListener('click', copyForGoogleSheets);
    if (summaryCopySheetsBtn) summaryCopySheetsBtn.addEventListener('click', copyForGoogleSheets);
    downloadJsonBtn.addEventListener('click', downloadJsonBackup);

    autoBackupToggle.addEventListener('change', () => {
      autoBackupEnabled = autoBackupToggle.checked;
      try {
        localStorage.setItem(AUTOBACKUP_PREF_KEY, String(autoBackupEnabled));
      } catch (e) {}
      if (autoBackupEnabled) saveAutoSnapshot();
      renderSnapshotsList();
      showToast(autoBackupEnabled ? 'Device restore points enabled' : 'Device restore points paused', false);
    });

    restoreJsonInput.addEventListener('change', (event) => {
      const file = event.target.files && event.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        try {
          let parsed = JSON.parse(String(reader.result || '').replace(/^\uFEFF/, '').trim());
          if (parsed && parsed.mizanEncrypted) {
            const pwd = (window.MizanFeatures && window.MizanFeatures.askInputDialog)
              ? await window.MizanFeatures.askInputDialog({
                  title: 'Decrypt Backup File',
                  message: 'This backup is AES-256-GCM encrypted. Enter your backup password:',
                  label: 'Backup Password',
                  inputType: 'password',
                  placeholder: 'Enter password',
                  confirmText: 'Decrypt & Restore'
                })
              : window.prompt('This backup is encrypted. Enter your backup password:');
            if (!pwd) {
              showBackupStatus(false, 'Restore cancelled — password needed for encrypted backup.');
              restoreJsonInput.value = '';
              return;
            }
            if (!window.MizanExtras || !window.MizanExtras.decryptBackupPayload) {
              throw new Error('Encryption helper unavailable');
            }
            parsed = await window.MizanExtras.decryptBackupPayload(parsed, pwd);
          }
          const payload = (parsed && parsed.state) ? parsed.state : ((parsed && parsed.data) ? parsed.data : parsed);
          if (applyRestoredState(payload)) {
            showToast('Backup file restored!', false);
            showBackupStatus(true, 'Successfully restored your backup file.');
          } else {
            showBackupStatus(false, 'Could not recognize this backup file.');
          }
        } catch (err) {
          showBackupStatus(false, 'Wrong password or invalid backup file.');
        }
        restoreJsonInput.value = '';
      };
      reader.readAsText(file);
    });

    // --- Dynamic Currency & Home Country Account Localization ---
    function applyProfileToUI() {
      const base = getBaseMeta();
      const remit = getRemitMeta();
      const hideRemit = remit.code === 'NONE';

      document.title = `${BRAND_CONFIG.name} — Simple Personal Finance (${base.code})`;
      document.querySelectorAll('[data-brand-name]').forEach((el) => { el.textContent = BRAND_CONFIG.name; });
      const deskSub = document.getElementById('desktop-brand-subtitle');
      if (deskSub) deskSub.textContent = `${base.flag} ${base.country} • ${base.code}`;
      const mobSub = document.getElementById('mobile-brand-subtitle');
      if (mobSub) mobSub.textContent = `${base.flag} ${base.code}${hideRemit ? ' Personal Finance' : ' & ' + remit.flag + ' ' + remit.code}`;

      document.querySelectorAll('[data-base-curr]').forEach((el) => { el.textContent = base.code; });
      document.querySelectorAll('[data-base-curr-gram]').forEach((el) => { el.textContent = `${base.code}/g`; });
      document.querySelectorAll('[data-base-salary-label]').forEach((el) => { el.textContent = `💼 ${base.country} Salary`; });

      if (currencySelect && !amountInput.value) {
        currencySelect.value = base.code;
      }
      if (investCurrencySelect && !investBuyInput.value && !selectedStockMeta) {
        const invCurCurr = document.getElementById('invest-cur-curr');
        const invBuyCurr = document.getElementById('invest-buy-curr');
        if (investCurrencySelect.querySelector(`option[value="${base.code}"]`)) {
          investCurrencySelect.value = base.code;
          if (invBuyCurr) invBuyCurr.textContent = base.code;
          if (invCurCurr) invCurCurr.textContent = base.code;
        }
      }

      if (pkCurrencySelect) {
        const curVal = pkCurrencySelect.value;
        pkCurrencySelect.innerHTML = `<option value="${base.code}">${base.code}</option>` +
          (hideRemit ? '' : `<option value="${remit.code}">${remit.code}</option>`);
        if (curVal === remit.code && !hideRemit) pkCurrencySelect.value = remit.code;
        else pkCurrencySelect.value = base.code;
      }

      const remitCol = document.getElementById('summary-remit-col');
      const remitTitle = document.getElementById('summary-remit-title');
      const remitSection = document.getElementById('remit-wallet-section');
      const remitPayBtn = document.querySelector('[data-pay-method="pakistan"]');
      const remitInvestBtn = document.querySelector('[data-invest-own="pakistan"]');
      const remitOtherBtn = document.querySelector('[data-other-fund="pakistan"]');
      const remitPayOpt = document.getElementById('expense-pay-remit-opt');

      if (remitTitle) remitTitle.textContent = hideRemit ? '' : `${remit.shortName} Bal`;
      if (remitCol) remitCol.classList.toggle('hidden', hideRemit);
      if (remitSection) {
        remitSection.classList.toggle('hidden', hideRemit);
        remitSection.classList.toggle('flex', !hideRemit);
      }
      if (remitPayBtn) remitPayBtn.classList.toggle('hidden', hideRemit);
      if (remitInvestBtn) remitInvestBtn.classList.toggle('hidden', hideRemit);
      if (remitOtherBtn) remitOtherBtn.classList.toggle('hidden', hideRemit);
      if (remitPayOpt) {
        remitPayOpt.hidden = hideRemit;
        remitPayOpt.textContent = hideRemit ? '' : `${remit.flag} ${remit.shortName}`;
      }

      if (!hideRemit) {
        const rf = document.getElementById('remit-wallet-flag');
        const rh = document.getElementById('remit-wallet-heading');
        const rd = document.getElementById('remit-wallet-desc');
        if (rf) rf.textContent = remit.flag;
        if (rh) rh.textContent = remit.label;
        if (rd) rd.innerHTML = `Track money sent to your ${remit.country} account. Expenses and ${remit.stockMarket} investments funded by <strong>${remit.flag} ${remit.label}</strong> deduct here automatically.`;
        document.querySelectorAll('[data-remit-btn-label]').forEach((el) => { el.textContent = `${remit.flag} ${remit.shortName}`; });
        document.querySelectorAll('[data-remit-existing-label]').forEach((el) => { el.textContent = `🏦 Already in ${remit.shortName}`; });
        document.querySelectorAll('[data-remit-history-title]').forEach((el) => { el.textContent = `${remit.label} History`; });
        document.querySelectorAll('[data-remit-flow-label]').forEach((el) => { el.textContent = `Sent to ${remit.label}`; });
        document.querySelectorAll('[data-remit-invest-label]').forEach((el) => { el.textContent = `${remit.flag} ${remit.label}`; });
        document.querySelectorAll('[data-remit-nw-label]').forEach((el) => { el.textContent = `${remit.flag} ${remit.label}`; });
        document.querySelectorAll('[data-remit-opt]').forEach((el) => { el.textContent = `${remit.flag} ${remit.label} (${remit.code})`; });
        const loanRecDestSel = document.getElementById('loan-received-dest-select');
        if (loanRecDestSel) {
          const pkOpt = loanRecDestSel.querySelector('option[value="pakistan"]');
          if (pkOpt) {
            pkOpt.hidden = hideRemit;
            pkOpt.textContent = hideRemit ? '' : `${remit.flag} Add to ${remit.label}`;
          }
        }
        if (pkPurposeSelect) {
          pkPurposeSelect.innerHTML =
            `<option value="Both">Both (${remit.shortName} Expenses + Investments)</option>` +
            `<option value="Expenses">${remit.country} Expenses Only</option>` +
            `<option value="Investments">${remit.country} Investments Only</option>`;
        }
      }
      if (typeof syncHouseholdUI === 'function') syncHouseholdUI();
      if (typeof updatePkAmountPreview === 'function') updatePkAmountPreview();
    }

    // --- Onboarding & Preferences Modal Logic ---
    const onboardingModal = document.getElementById('onboarding-modal');
    const onboardingForm = document.getElementById('onboarding-form');
    const closeOnboardingBtn = document.getElementById('close-onboarding-btn');
    const obRemitSelect = document.getElementById('ob-remit-select');
    const obPaydayInput = document.getElementById('ob-payday-input');
    const obWeekendSelect = document.getElementById('ob-weekend-select');
    const openPrefsModalBtn = document.getElementById('open-prefs-modal-btn');
    const desktopPrefsBtn = document.getElementById('desktop-prefs-btn');
    let draftObGcc = 'QAR';
    let draftObMode = 'simple';

    function updateObModeButtons() {
      document.querySelectorAll('.ob-mode-btn').forEach((btn) => {
        const active = btn.dataset.obMode === draftObMode;
        btn.className = active
          ? 'ob-mode-btn p-2.5 rounded-xl border text-start transition bg-[#0d6e52] text-white border-[#0d6e52]'
          : 'ob-mode-btn p-2.5 rounded-xl border text-start transition bg-slate-50 text-slate-700 border-slate-200';
      });
      const obZakatDetails = document.getElementById('ob-zakat-details');
      if (obZakatDetails) {
        obZakatDetails.classList.toggle('hidden', draftObMode === 'simple');
      }
    }

    function updateObGccButtons() {
      document.querySelectorAll('.ob-gcc-btn').forEach((btn) => {
        const active = btn.dataset.obGcc === draftObGcc;
        btn.className = active
          ? 'ob-gcc-btn py-2.5 px-2 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-0.5 bg-[#0d6e52] text-white border-[#0d6e52] shadow-xs'
          : 'ob-gcc-btn py-2.5 px-2 rounded-xl border text-xs font-semibold transition flex flex-col items-center gap-0.5 bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100';
      });
    }

    let obCurrentStep = 1;
    function setObStep(step) {
      obCurrentStep = Math.min(4, Math.max(1, step));
      for (let i = 1; i <= 4; i++) {
        const panel = document.getElementById(`ob-step-${i}`);
        if (panel) panel.classList.toggle('hidden', i !== obCurrentStep);
      }
      document.querySelectorAll('.ob-dot').forEach((dot, idx) => {
        const s = Number(dot.dataset.dotStep || (idx + 1));
        dot.classList.toggle('bg-[#0d6e52]', s <= obCurrentStep);
        dot.classList.toggle('bg-slate-200', s > obCurrentStep);
      });
      const stepInd = document.getElementById('ob-step-indicator');
      if (stepInd) stepInd.textContent = `Step ${obCurrentStep} of 4`;
      const prevBtn = document.getElementById('ob-prev-btn');
      const nextBtn = document.getElementById('ob-next-btn');
      const finBtn = document.getElementById('ob-finish-btn');
      if (prevBtn) prevBtn.classList.toggle('hidden', obCurrentStep === 1);
      if (nextBtn) nextBtn.classList.toggle('hidden', obCurrentStep === 4);
      if (finBtn) finBtn.classList.toggle('hidden', obCurrentStep !== 4);
    }

    const obPrevBtn = document.getElementById('ob-prev-btn');
    const obNextBtn = document.getElementById('ob-next-btn');
    if (obPrevBtn) obPrevBtn.addEventListener('click', () => setObStep(obCurrentStep - 1));
    if (obNextBtn) obNextBtn.addEventListener('click', () => setObStep(obCurrentStep + 1));

    function openOnboardingModal(allowClose = true) {
      const prof = getProfile();
      const cyc = getSalaryCycleConfig();
      const f = state.features || {};
      draftObGcc = prof.baseCurrency;
      draftObMode = (f.investments || f.loans || f.zakat) ? 'full' : 'simple';
      updateObModeButtons();
      updateObGccButtons();
      setObStep(1);
      if (obRemitSelect) obRemitSelect.value = prof.remitCurrency;
      const sampleCb = document.getElementById('ob-sample-data-cb');
      const hasAnyUserData =
        state.expenses.length > 0 ||
        state.incomes.length > 0 ||
        state.recurringBills.length > 0 ||
        state.savingsGoals.length > 0 ||
        Object.keys(state.categoryBudgets || {}).length > 0 ||
        state.investments.length > 0 ||
        state.goldHoldings.length > 0 ||
        state.loansGiven.length > 0 ||
        state.loansReceived.length > 0;
      if (sampleCb) sampleCb.checked = !prof.onboarded && !hasAnyUserData;
      const obNisabIn = document.getElementById('ob-nisab-date-input');
      const obZakatDetails = document.getElementById('ob-zakat-details');
      const existingNisab = (state.zakatConfig && state.zakatConfig.nisabReachedDate) || '';
      if (obNisabIn) {
        obNisabIn.value = existingNisab;
      }
      if (obZakatDetails) {
        obZakatDetails.open = Boolean(existingNisab);
      }
      if (obPaydayInput) obPaydayInput.value = cyc.day;
      syncWeekendDropdownsForCountry(draftObGcc, cyc.weekendMode);
      if (closeOnboardingBtn) {
        closeOnboardingBtn.classList.toggle('hidden', !allowClose);
        closeOnboardingBtn.classList.toggle('flex', allowClose);
      }
      if (onboardingModal) {
        onboardingModal.classList.remove('hidden');
        onboardingModal.classList.add('flex');
        if (window.MizanFeatures) {
          window.MizanFeatures.registerModalOpen('onboarding-modal', (skipHist) => {
            if (allowClose) closeOnboardingModal(skipHist);
          });
        }
      }
    }

    function closeOnboardingModal(skipHist = false) {
      if (onboardingModal) {
        onboardingModal.classList.add('hidden');
        onboardingModal.classList.remove('flex');
        if (window.MizanFeatures) window.MizanFeatures.registerModalClose('onboarding-modal', skipHist === true);
      }
    }

    document.querySelectorAll('.ob-mode-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftObMode = btn.dataset.obMode === 'full' ? 'full' : 'simple';
        updateObModeButtons();
      });
    });

    document.querySelectorAll('.ob-gcc-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        draftObGcc = btn.dataset.obGcc;
        updateObGccButtons();
        syncWeekendDropdownsForCountry(draftObGcc);
      });
    });

    if (openPrefsModalBtn) openPrefsModalBtn.addEventListener('click', () => openOnboardingModal(true));
    if (desktopPrefsBtn) desktopPrefsBtn.addEventListener('click', () => openOnboardingModal(true));
    if (closeOnboardingBtn) closeOnboardingBtn.addEventListener('click', closeOnboardingModal);

    if (onboardingForm) {
      onboardingForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const prevBase = getBaseCurrency();
        const newBase = GCC_CURRENCIES[draftObGcc] ? draftObGcc : 'QAR';
        const newRemit = REMITTANCE_WALLETS[obRemitSelect.value] ? obRemitSelect.value : 'NONE';
        const day = Math.min(31, Math.max(1, parseInt(obPaydayInput.value, 10) || 25));
        const weekendMode = obWeekendSelect.value || 'fri_sat';

        const obNisabIn = document.getElementById('ob-nisab-date-input');
        const chosenNisabDate = obNisabIn && obNisabIn.value ? obNisabIn.value : ((state.zakatConfig && state.zakatConfig.nisabReachedDate) || '');
        state.profile = { baseCurrency: newBase, remitCurrency: newRemit, onboarded: true };
        state.salaryCycleConfig = { day, weekendMode };
        state.features = draftObMode === 'full'
          ? { investments: true, loans: true, zakat: true }
          : { investments: false, loans: false, zakat: false };
        if (chosenNisabDate) {
          const zSnap = typeof computeZakatSnapshot === 'function' ? computeZakatSnapshot() : null;
          state.zakatConfig = {
            ...(state.zakatConfig || {}),
            nisabReachedDate: chosenNisabDate,
            baselineNetWealth: zSnap ? Number(zSnap.netZakatableAssets.toFixed(2)) : ((state.zakatConfig && state.zakatConfig.baselineNetWealth) || null)
          };
        }
        const sampleCb = document.getElementById('ob-sample-data-cb');
        if (sampleCb && sampleCb.checked && state.expenses.length === 0 && state.incomes.length === 0 && typeof loadSampleDemoData === 'function') {
          loadSampleDemoData(newBase, newRemit, false);
        }
        saveState();
        applyProfileToUI();
        applyFeatureVisibility();
        if (newBase !== prevBase) {
          goldRates = buildDefaultGoldForBase(newBase);
          fetchLiveFxRates(true);
          applyCommoditySelection(selectedPurity, false);
        }
        render();
        closeOnboardingModal();
        showToast(`All set for ${GCC_CURRENCIES[newBase].flag} ${newBase}!`, false);
      });
    }

    // --- Simple Theme Engine (Light default + Dark + System) ---
    const THEME_STORAGE_KEY = 'mizan_wealth_theme_v50';
    function getSavedThemeChoice() {
      try { return localStorage.getItem(THEME_STORAGE_KEY) || 'light'; } catch (e) { return 'light'; }
    }
    function resolveEffectiveTheme(choice) {
      if (choice === 'system') {
        return (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) ? 'dark' : 'light';
      }
      return choice === 'dark' ? 'dark' : 'light';
    }
    function applyTheme(choice) {
      const clean = ['light', 'dark', 'system'].includes(choice) ? choice : 'light';
      const effective = resolveEffectiveTheme(clean);
      document.documentElement.setAttribute('data-theme', effective);
      const metaTheme = document.querySelector('meta[name="theme-color"]');
      if (metaTheme) metaTheme.setAttribute('content', effective === 'light' ? '#f4f6f8' : '#0b1116');
      document.querySelectorAll('.theme-choice-btn').forEach((btn) => {
        const active = btn.dataset.themeChoice === clean;
        btn.className = active
          ? 'theme-choice-btn py-1.5 rounded-lg text-xs font-bold bg-white text-slate-900 shadow-2xs'
          : 'theme-choice-btn py-1.5 rounded-lg text-xs font-semibold text-slate-500';
      });
      try { localStorage.setItem(THEME_STORAGE_KEY, clean); } catch (e) {}
    }
    document.querySelectorAll('.theme-choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => applyTheme(btn.dataset.themeChoice));
    });
    applyTheme(getSavedThemeChoice());

    document.querySelectorAll('.asset-class-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedAssetClass = btn.dataset.assetClass || 'ALL';
        document.querySelectorAll('.asset-class-btn').forEach((b) => {
          const active = b.dataset.assetClass === selectedAssetClass;
          b.className = active
            ? 'asset-class-btn px-2 py-1 rounded-lg text-xs font-bold bg-[#0d6e52] text-white transition'
            : 'asset-class-btn px-2 py-1 rounded-lg text-xs font-semibold bg-slate-100 text-slate-600 hover:bg-slate-200 transition';
        });
        if (selectedAssetClass === 'CRYPTO' || selectedAssetClass === 'COMMODITY') {
          investCurrencySelect.value = 'USD';
          investBuyCurrEl.textContent = 'USD';
          investCurCurrEl.textContent = 'USD';
        }
        if (investSymbolInput.value.trim()) {
          searchStocksAutocomplete(investSymbolInput.value);
        } else if (selectedAssetClass === 'FUND') {
          const localPicks = POPULAR_STOCKS.filter((s) => s.assetType === 'FUND').slice(0, 10);
          renderStockSuggestions(localPicks, true);
          loadAllMufapFundsClient().then((allMufap) => {
            if (selectedAssetClass === 'FUND' && !investSymbolInput.value.trim()) {
              const combined = [...allMufap.slice(0, 15), ...localPicks];
              renderStockSuggestions(combined.slice(0, 18), false);
            }
          });
        } else if (selectedAssetClass !== 'ALL') {
          const picks = POPULAR_STOCKS.filter((s) => (s.assetType || 'STOCK') === selectedAssetClass).slice(0, 8);
          if (picks.length > 0) renderStockSuggestions(picks, false);
        }
      });
    });

    document.querySelectorAll('.hold-filter-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        holdingsAssetFilter = btn.dataset.holdFilter || 'ALL';
        document.querySelectorAll('.hold-filter-btn').forEach((b) => {
          const active = b.dataset.holdFilter === holdingsAssetFilter;
          b.className = active
            ? 'hold-filter-btn px-2.5 py-1 rounded-full text-xs font-bold bg-[#0d6e52] text-white'
            : 'hold-filter-btn px-2.5 py-1 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-600';
        });
        listLimits.invest = 5;
        render();
      });
    });

    const PRICE_REFRESH_COOLDOWN_MS = 15 * 60 * 1000;
    let isAutoRefreshingPrices = false;

    function updateAutoPriceStatus(text) {
      const el = document.getElementById('invest-auto-refresh-status');
      if (el) el.textContent = text;
    }

    async function autoRefreshMarketPrices(force = false) {
      if (isAutoRefreshingPrices) return;
      let lastTs = 0;
      try { lastTs = Number(localStorage.getItem(PRICE_REFRESH_TS_KEY) || 0); } catch (e) {}
      if (!force && lastTs && Date.now() - lastTs < PRICE_REFRESH_COOLDOWN_MS) {
        updateAutoPriceStatus(`Prices synced • ${formatTime(new Date(lastTs))}`);
        return;
      }
      isAutoRefreshingPrices = true;
      updateAutoPriceStatus('Updating live prices...');
      try {
        await Promise.all([
          fetchLiveFxRates(force),
          fetchLiveGoldPrice(false),
          state.investments.length > 0 ? refreshAllLiveStockPricesSilent() : Promise.resolve()
        ]);
        try { localStorage.setItem(PRICE_REFRESH_TS_KEY, String(Date.now())); } catch (e) {}
        updateAutoPriceStatus(`Auto-updated • ${formatTime(new Date())}`);
      } catch (e) {
        updateAutoPriceStatus('Using saved prices (offline)');
      } finally {
        isAutoRefreshingPrices = false;
      }
    }

    async function refreshAllLiveStockPricesSilent() {
      if (state.investments.length === 0) return;
      let updatedCount = 0;
      for (const inv of state.investments) {
        let lookupSym = inv.yahooSymbol || inv.symbol;
        if ((inv.currency === 'PKR' || inv.market === 'PSX') && lookupSym && !lookupSym.toUpperCase().endsWith('.KA')) {
          lookupSym = `${lookupSym.toUpperCase()}.KA`;
        }
        const q = await fetchLiveStockQuote(lookupSym);
        if (q && q.price > 0) {
          inv.currentPrice = q.price;
          inv.updatedAt = formatTime(new Date());
          updatedCount += 1;
        }
      }
      if (updatedCount > 0) {
        saveState(true);
        render();
      }
    }

    const refreshAllAssetsBtn = document.getElementById('refresh-all-assets-btn');
    if (refreshAllAssetsBtn) {
      refreshAllAssetsBtn.addEventListener('click', async () => {
        refreshAllAssetsBtn.textContent = '⏳ Updating...';
        refreshAllAssetsBtn.disabled = true;
        await autoRefreshMarketPrices(true);
        refreshAllAssetsBtn.textContent = '🔄 Refresh Prices';
        refreshAllAssetsBtn.disabled = false;
        showToast('All live market prices updated!', false);
      });
    }

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && getStockWorkerUrl() && getSyncKey()) {
        pullStateFromCloud(false);
      }
    });
    window.addEventListener('focus', () => {
      if (getStockWorkerUrl() && getSyncKey()) {
        pullStateFromCloud(false);
      }
    });

    const oneClickBackupBtn = document.getElementById('one-click-backup-btn');
    const oneClickRestoreBtn = document.getElementById('one-click-restore-btn');
    const oneClickStatusEl = document.getElementById('one-click-sync-status');

    function setOneClickBadge(txt, isErr = false) {
      if (!oneClickStatusEl) return;
      oneClickStatusEl.textContent = txt;
      oneClickStatusEl.className = isErr
        ? 'text-xs font-semibold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200'
        : 'text-xs font-semibold text-emerald-700 bg-white px-2 py-0.5 rounded-full border border-emerald-200';
    }

    if (oneClickBackupBtn) {
      oneClickBackupBtn.addEventListener('click', async () => {
        setOneClickBadge('Saving...');
        const ok = await pushStateToCloud(true);
        setOneClickBadge(ok ? 'Saved ✓' : 'Failed', !ok);
      });
    }

    if (oneClickRestoreBtn) {
      oneClickRestoreBtn.addEventListener('click', async () => {
        setOneClickBadge('Loading...');
        const ok = await pullStateFromCloud(true);
        setOneClickBadge(ok ? 'Loaded ✓' : 'No data', !ok);
      });
    }

    function getLoanGivenNetWorthTotal() {
      return (state.loansGiven || []).reduce((s, ln) => {
        if (!ln.includeInNetWorth) return s;
        const rem = Math.max(0, Number(ln.amount || 0) - Number(ln.receivedAmount || 0));
        return s + rem;
      }, 0);
    }

    function getLoanGivenZakatTotal() {
      return (state.loansGiven || []).reduce((s, ln) => {
        const incZakat = ln.includeInZakat !== false;
        if (!incZakat) return s;
        const rem = Math.max(0, Number(ln.amount || 0) - Number(ln.receivedAmount || 0));
        return s + rem;
      }, 0);
    }

    function getLoanOutstandingTotal() {
      return (state.loansGiven || []).reduce((s, ln) => {
        const amt = Number(ln.amount || 0);
        const rec = Number(ln.receivedAmount || 0);
        return s + Math.max(0, amt - rec);
      }, 0);
    }

    function getLoanReceivedTotal() {
      return (state.loansGiven || []).reduce((s, ln) => s + Number(ln.receivedAmount || 0), 0);
    }

    function getBorrowedReceivedByDest(dest) {
      return (state.loansReceived || []).reduce((s, lb) => {
        const amt = Number(lb.amount || 0);
        if (amt <= 0) return s;
        return (lb.depositAccount || 'salary') === dest ? s + amt : s;
      }, 0);
    }

    function getBorrowedOutstandingTotal() {
      return (state.loansReceived || []).reduce((s, lb) => {
        const amt = Number(lb.amount || 0);
        const rep = Number(lb.repaidAmount || 0);
        return s + Math.max(0, amt - rep);
      }, 0);
    }

    function getBorrowedNetWorthAdjustment() {
      return (state.loansReceived || []).reduce((s, lb) => {
        if (!lb.includeInNetWorth) return s;
        const rem = Math.max(0, Number(lb.amount || 0) - Number(lb.repaidAmount || 0));
        return s - rem;
      }, 0);
    }

    function getBorrowedZakatAdjustment() {
      return (state.loansReceived || []).reduce((s, lb) => {
        if (!lb.includeInZakat) return s;
        const rem = Math.max(0, Number(lb.amount || 0) - Number(lb.repaidAmount || 0));
        return s - rem;
      }, 0);
    }

    function getLoanReceivedByDest(dest) {
      return (state.loansGiven || []).reduce((s, ln) => {
        const rec = Number(ln.receivedAmount || 0);
        if (rec <= 0) return s;
        const d = ln.receivedDest || 'salary';
        return d === dest ? s + rec : s;
      }, 0);
    }

    function renderLoanReceivableList() {
      const badgeEl = document.getElementById('loan-outstanding-badge');
      const listEl = document.getElementById('loan-receivable-list');
      const emptyEl = document.getElementById('loan-list-empty');
      const loans = Array.isArray(state.loansGiven) ? state.loansGiven : [];
      const outTotal = getLoanOutstandingTotal();
      if (badgeEl) badgeEl.textContent = formatQAR(outTotal);
      if (!listEl || !emptyEl) return;

      if (loans.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }

      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      listEl.innerHTML = '';

      loans.forEach((ln) => {
        const amt = Number(ln.amount || 0);
        const rec = Number(ln.receivedAmount || 0);
        const rem = Math.max(0, amt - rec);
        const givenISO = ln.dateISO || getTodayISO();
        const recISO = ln.receivedDateISO || getTodayISO();

        const li = document.createElement('li');
        li.className = 'py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs';

        const left = document.createElement('div');
        const title = document.createElement('p');
        title.className = 'font-bold text-slate-900';
        title.textContent = `${ln.borrower || 'Borrower'} • Loan ${formatQAR(amt)} (Given: ${formatShortDate(givenISO)})`;
        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500 tabular-nums';
        const recDateTxt = rec > 0 ? ` on ${formatShortDate(recISO)}` : '';
        sub.textContent = `Repaid: ${formatQAR(rec)}${recDateTxt} • Still Owed: ${formatQAR(rem)}`;
        left.appendChild(title);
        left.appendChild(sub);

        const right = document.createElement('div');
        right.className = 'flex flex-wrap items-center gap-1.5 shrink-0';

        const recInput = document.createElement('input');
        recInput.type = 'text';
        recInput.inputMode = 'decimal';
        recInput.value = fmtInputNum(rec, 2);
        recInput.setAttribute('aria-label', `Edit received amount for ${ln.borrower || 'loan'}`);
        recInput.className = 'w-24 px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold tabular-nums text-slate-900';

        const recDateIn = document.createElement('input');
        recDateIn.type = 'date';
        recDateIn.value = recISO;
        recDateIn.setAttribute('aria-label', `Date loan received for ${ln.borrower || 'loan'}`);
        recDateIn.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-900';

        const destSel = document.createElement('select');
        destSel.setAttribute('aria-label', `Credit received loan to account for ${ln.borrower || 'loan'}`);
        destSel.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-900';
        const curDest = ln.receivedDest || 'salary';
        destSel.innerHTML = `
          <option value="salary">💵 Salary Cash</option>
          <option value="savings">💰 Cash Savings</option>
          <option value="pakistan">🌍 Home Account</option>
        `;
        destSel.value = curDest;

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition';
        saveBtn.textContent = 'Save Repaid';
        saveBtn.addEventListener('click', () => {
          const nextRec = Math.max(0, Math.min(amt, parseNum(recInput.value) || 0));
          ln.receivedAmount = Number(nextRec.toFixed(2));
          ln.receivedDateISO = recDateIn.value || getTodayISO();
          ln.receivedDest = destSel.value || 'salary';
          saveState();
          render();
          if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
          const dLbl = ln.receivedDest === 'savings' ? 'Cash Savings' : (ln.receivedDest === 'pakistan' ? 'Home Account' : 'Available Salary');
          showToast(`Credited ${formatQAR(ln.receivedAmount)} to ${dLbl}`, false);
        });

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', 'Delete loan');
        delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
          state.loansGiven = (state.loansGiven || []).filter((x) => x.id !== ln.id);
          saveState();
          render();
          if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
          showToast('Removed loan entry', false);
        });

        const lgNwWrap = document.createElement('label');
        lgNwWrap.className = 'inline-flex items-center gap-1 text-xs font-semibold text-slate-700 cursor-pointer';
        const lgNwCb = document.createElement('input');
        lgNwCb.type = 'checkbox';
        lgNwCb.checked = Boolean(ln.includeInNetWorth);
        lgNwCb.addEventListener('change', () => {
          ln.includeInNetWorth = lgNwCb.checked;
          saveState();
          render();
        });
        lgNwWrap.appendChild(lgNwCb);
        lgNwWrap.appendChild(document.createTextNode('Net Worth'));

        const lgZkWrap = document.createElement('label');
        lgZkWrap.className = 'inline-flex items-center gap-1 text-xs font-semibold text-slate-700 cursor-pointer';
        const lgZkCb = document.createElement('input');
        lgZkCb.type = 'checkbox';
        lgZkCb.checked = ln.includeInZakat !== false;
        lgZkCb.addEventListener('change', () => {
          ln.includeInZakat = lgZkCb.checked;
          saveState();
          render();
          if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
        });
        lgZkWrap.appendChild(lgZkCb);
        lgZkWrap.appendChild(document.createTextNode('Zakat'));

        right.appendChild(lgNwWrap);
        right.appendChild(lgZkWrap);
        right.appendChild(recInput);
        right.appendChild(recDateIn);
        right.appendChild(destSel);
        right.appendChild(saveBtn);
        right.appendChild(delBtn);

        li.appendChild(left);
        li.appendChild(right);
        listEl.appendChild(li);
      });

      const recBadge = document.getElementById('loan-received-total-badge');
      const recList = document.getElementById('loan-received-list');
      const recEmpty = document.getElementById('loan-received-empty');
      const recTotal = getLoanReceivedTotal();
      if (recBadge) recBadge.textContent = formatQAR(recTotal);
      if (recList && recEmpty) {
        const receivedLoans = loans.filter((x) => Number(x.receivedAmount || 0) > 0);
        if (receivedLoans.length === 0) {
          recEmpty.classList.remove('hidden');
          recList.classList.add('hidden');
          recList.innerHTML = '';
        } else {
          recEmpty.classList.add('hidden');
          recList.classList.remove('hidden');
          recList.innerHTML = '';
          receivedLoans.forEach((rl) => {
            const maxAmt = Number(rl.amount || 0);
            const curRec = Number(rl.receivedAmount || 0);
            const curRecDate = rl.receivedDateISO || getTodayISO();
            const curRecDest = rl.receivedDest || 'salary';

            const rLi = document.createElement('li');
            rLi.className = 'py-2 flex flex-wrap items-center justify-between gap-2 text-xs';

            const rLeft = document.createElement('div');
            const titleEl = document.createElement('p');
            titleEl.className = 'font-semibold text-slate-800';
            const destTxt = curRecDest === 'savings' ? 'Cash Savings' : (curRecDest === 'pakistan' ? 'Home Account' : 'Salary Cash');
            titleEl.textContent = `✓ ${rl.borrower || 'Borrower'} • ${destTxt}`;
            const subEl = document.createElement('p');
            subEl.className = 'text-xs text-slate-500 tabular-nums';
            subEl.textContent = `Received on ${formatShortDate(curRecDate)} (of ${formatQAR(maxAmt)})`;
            rLeft.appendChild(titleEl);
            rLeft.appendChild(subEl);

            const rRight = document.createElement('div');
            rRight.className = 'flex flex-wrap items-center gap-1.5 shrink-0';

            const eAmt = document.createElement('input');
            eAmt.type = 'text';
            eAmt.inputMode = 'decimal';
            eAmt.value = fmtInputNum(curRec, 2);
            eAmt.setAttribute('aria-label', `Edit received amount for ${rl.borrower || 'loan'}`);
            eAmt.className = 'w-24 px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold tabular-nums text-slate-900';

            const eDate = document.createElement('input');
            eDate.type = 'date';
            eDate.value = curRecDate;
            eDate.setAttribute('aria-label', `Edit received date for ${rl.borrower || 'loan'}`);
            eDate.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-900';

            const eDest = document.createElement('select');
            eDest.setAttribute('aria-label', `Edit received destination for ${rl.borrower || 'loan'}`);
            eDest.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-900';
            eDest.innerHTML = `
              <option value="salary">💵 Salary Cash</option>
              <option value="savings">💰 Cash Savings</option>
              <option value="pakistan">🌍 Home Account</option>
            `;
            eDest.value = curRecDest;

            const eSave = document.createElement('button');
            eSave.type = 'button';
            eSave.className = 'px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition';
            eSave.textContent = 'Update';
            eSave.addEventListener('click', () => {
              const updatedRec = Math.max(0, Math.min(maxAmt, parseNum(eAmt.value) || 0));
              rl.receivedAmount = Number(updatedRec.toFixed(2));
              rl.receivedDateISO = eDate.value || getTodayISO();
              rl.receivedDest = eDest.value || 'salary';
              saveState();
              render();
              if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
              showToast(`Updated repayment (${formatQAR(rl.receivedAmount)})`, false);
            });

            const eClear = document.createElement('button');
            eClear.type = 'button';
            eClear.setAttribute('aria-label', `Reset received amount for ${rl.borrower || 'loan'}`);
            eClear.className = 'px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold transition';
            eClear.textContent = 'Reset';
            eClear.addEventListener('click', () => {
              rl.receivedAmount = 0;
              rl.receivedDateISO = '';
              saveState();
              render();
              if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
              showToast('Reset loan repayment to 0', false);
            });

            rRight.appendChild(eAmt);
            rRight.appendChild(eDate);
            rRight.appendChild(eDest);
            rRight.appendChild(eSave);
            rRight.appendChild(eClear);

            rLi.appendChild(rLeft);
            rLi.appendChild(rRight);
            recList.appendChild(rLi);
          });
        }
      }
    }

    const loanGivenForm = document.getElementById('loan-given-form');
    if (loanGivenForm) {
      loanGivenForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const borIn = document.getElementById('loan-borrower-input');
        const amtIn = document.getElementById('loan-amount-input');
        const dtIn = document.getElementById('loan-given-date-input');
        const fundSel = document.getElementById('loan-fund-select');
        const errEl = document.getElementById('loan-given-error');
        const borrower = (borIn && borIn.value ? borIn.value : '').trim() || 'Loan Given';
        const amt = amtIn ? parseNum(amtIn.value) : NaN;
        const gISO = (dtIn && dtIn.value) ? dtIn.value : getTodayISO();
        if (Number.isNaN(amt) || amt <= 0) {
          if (errEl) { errEl.textContent = 'Enter a valid loan amount.'; errEl.classList.remove('hidden'); }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        state.loansGiven = Array.isArray(state.loansGiven) ? state.loansGiven : [];
        const lgNwIn = document.getElementById('loan-given-networth-input');
        const lgZkIn = document.getElementById('loan-given-zakat-input');
        state.loansGiven.unshift({
          id: Date.now() + Math.random(),
          borrower,
          amount: Number(amt.toFixed(2)),
          receivedAmount: 0,
          receivedDateISO: '',
          includeInNetWorth: lgNwIn ? Boolean(lgNwIn.checked) : false,
          includeInZakat: lgZkIn ? Boolean(lgZkIn.checked) : true,
          fundingSource: fundSel ? fundSel.value : 'existing',
          dateISO: gISO,
          date: formatShortDate(gISO)
        });
        if (borIn) borIn.value = '';
        if (amtIn) amtIn.value = '';
        saveState();
        render();
        if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
        showToast(`Added ${formatQAR(amt)} loan to ${borrower} (${formatShortDate(gISO)})`, false);
      });
    }

    function renderLoansReceivedList() {
      const badgeEl = document.getElementById('loan-borrowed-outstanding-badge');
      const listEl = document.getElementById('loan-borrowed-list');
      const emptyEl = document.getElementById('loan-borrowed-empty');
      const dtInput = document.getElementById('loan-received-date-input');
      if (dtInput && !dtInput.value) dtInput.value = getTodayISO();

      const borrowed = Array.isArray(state.loansReceived) ? state.loansReceived : [];
      if (badgeEl) badgeEl.textContent = formatQAR(getBorrowedOutstandingTotal());
      if (!listEl || !emptyEl) return;

      if (borrowed.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }

      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      listEl.innerHTML = '';

      borrowed.forEach((lb) => {
        const amt = Number(lb.amount || 0);
        const rep = Number(lb.repaidAmount || 0);
        const rem = Math.max(0, amt - rep);
        const dISO = lb.dateISO || getTodayISO();
        const acct = lb.depositAccount || 'salary';
        const acctLabel = acct === 'savings'
          ? '💰 Savings'
          : (acct === 'pakistan' ? '🌍 Home Account' : '💼 Salary Account');

        const li = document.createElement('li');
        li.className = 'py-2.5 flex flex-col gap-2 text-xs';

        const top = document.createElement('div');
        top.className = 'flex items-start justify-between gap-2';

        const left = document.createElement('div');
        left.className = 'min-w-0';
        const title = document.createElement('p');
        title.className = 'font-bold text-slate-900 truncate';
        title.textContent = `${lb.lender || 'Lender'} • ${formatQAR(amt)} (${formatShortDate(dISO)})`;

        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500 tabular-nums mt-0.5';
        sub.textContent = `Deposited to ${acctLabel} • Repaid: ${formatQAR(rep)} • Balance Due: ${formatQAR(rem)}`;

        const tags = document.createElement('div');
        tags.className = 'flex flex-wrap gap-1 mt-1';
        const nwTag = document.createElement('span');
        nwTag.className = lb.includeInNetWorth
          ? 'text-xs font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200'
          : 'text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500';
        nwTag.textContent = lb.includeInNetWorth ? 'Net Worth: Included' : 'Net Worth: Excluded';

        const zkTag = document.createElement('span');
        zkTag.className = lb.includeInZakat
          ? 'text-xs font-semibold px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 border border-sky-200'
          : 'text-xs font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-500';
        zkTag.textContent = lb.includeInZakat ? 'Zakat: Included' : 'Zakat: Excluded';

        tags.appendChild(nwTag);
        tags.appendChild(zkTag);
        left.appendChild(title);
        left.appendChild(sub);
        left.appendChild(tags);

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', `Delete borrowed loan from ${lb.lender || 'lender'}`);
        delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold shrink-0';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
          state.loansReceived = (state.loansReceived || []).filter((x) => x.id !== lb.id);
          saveState();
          render();
          if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
          showToast('Removed borrowed loan', false);
        });

        top.appendChild(left);
        top.appendChild(delBtn);

        const controls = document.createElement('div');
        controls.className = 'flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100';

        const acctSel = document.createElement('select');
        acctSel.setAttribute('aria-label', `Account for borrowed loan from ${lb.lender || 'lender'}`);
        acctSel.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800';
        acctSel.innerHTML = `
          <option value="salary">💼 Salary</option>
          <option value="savings">💰 Savings</option>
          <option value="pakistan">🌍 Home</option>
        `;
        acctSel.value = acct;

        const nwCbWrap = document.createElement('label');
        nwCbWrap.className = 'inline-flex items-center gap-1 text-xs font-semibold text-slate-700 cursor-pointer';
        const nwCb = document.createElement('input');
        nwCb.type = 'checkbox';
        nwCb.checked = Boolean(lb.includeInNetWorth);
        nwCbWrap.appendChild(nwCb);
        nwCbWrap.appendChild(document.createTextNode('Net Worth'));

        const zkCbWrap = document.createElement('label');
        zkCbWrap.className = 'inline-flex items-center gap-1 text-xs font-semibold text-slate-700 cursor-pointer';
        const zkCb = document.createElement('input');
        zkCb.type = 'checkbox';
        zkCb.checked = Boolean(lb.includeInZakat);
        zkCbWrap.appendChild(zkCb);
        zkCbWrap.appendChild(document.createTextNode('Zakat'));

        const repIn = document.createElement('input');
        repIn.type = 'text';
        repIn.inputMode = 'decimal';
        repIn.value = fmtInputNum(rep, 2);
        repIn.setAttribute('aria-label', `Repaid amount for ${lb.lender || 'lender'}`);
        repIn.className = 'w-20 px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold tabular-nums text-slate-900';

        const updBtn = document.createElement('button');
        updBtn.type = 'button';
        updBtn.className = 'px-2.5 py-1 rounded-lg bg-[#0d6e52] hover:bg-[#09523d] text-white text-xs font-bold transition';
        updBtn.textContent = 'Update';
        updBtn.addEventListener('click', () => {
          lb.depositAccount = acctSel.value || 'salary';
          lb.includeInNetWorth = nwCb.checked;
          lb.includeInZakat = zkCb.checked;
          lb.repaidAmount = Number(Math.max(0, Math.min(amt, parseNum(repIn.value) || 0)).toFixed(2));
          saveState();
          render();
          if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
          showToast('Updated borrowed loan settings', false);
        });

        controls.appendChild(acctSel);
        controls.appendChild(nwCbWrap);
        controls.appendChild(zkCbWrap);
        controls.appendChild(repIn);
        controls.appendChild(updBtn);

        li.appendChild(top);
        li.appendChild(controls);
        listEl.appendChild(li);
      });
    }

    const loanReceivedForm = document.getElementById('loan-received-form');
    if (loanReceivedForm) {
      loanReceivedForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const lenderIn = document.getElementById('loan-lender-input');
        const amtIn = document.getElementById('loan-received-amount-input');
        const dtIn = document.getElementById('loan-received-date-input');
        const destSel = document.getElementById('loan-received-dest-select');
        const nwIn = document.getElementById('loan-include-networth-input');
        const zkIn = document.getElementById('loan-include-zakat-input');
        const errEl = document.getElementById('loan-received-error');

        const lender = (lenderIn && lenderIn.value ? lenderIn.value : '').trim() || 'Loan Borrowed';
        const amt = amtIn ? parseNum(amtIn.value) : NaN;
        const rISO = (dtIn && dtIn.value) ? dtIn.value : getTodayISO();
        const depositAccount = destSel ? destSel.value : 'salary';
        const includeInNetWorth = nwIn ? Boolean(nwIn.checked) : true;
        const includeInZakat = zkIn ? Boolean(zkIn.checked) : true;

        if (Number.isNaN(amt) || amt <= 0) {
          if (errEl) {
            errEl.textContent = 'Enter a valid loan amount.';
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (errEl) errEl.classList.add('hidden');

        state.loansReceived = Array.isArray(state.loansReceived) ? state.loansReceived : [];
        state.loansReceived.unshift({
          id: Date.now() + Math.random(),
          lender,
          amount: Number(amt.toFixed(2)),
          repaidAmount: 0,
          depositAccount,
          includeInNetWorth,
          includeInZakat,
          dateISO: rISO,
          date: formatShortDate(rISO)
        });

        if (lenderIn) lenderIn.value = '';
        if (amtIn) amtIn.value = '';
        saveState();
        render();
        if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
        const destLabel = depositAccount === 'savings'
          ? 'Savings'
          : (depositAccount === 'pakistan' ? 'Home Account' : 'Salary Account');
        showToast(`Added ${formatQAR(amt)} borrowed loan into ${destLabel}`, false);
      });
    }

    // --- Four-Madhhab Zakat Calculator (2.5%) ---
    const TOLA_TO_GRAMS = 11.6638038;
    const SILVER_NISAB_GRAMS = 52.5 * TOLA_TO_GRAMS; // 612.36 g
    const GOLD_NISAB_GRAMS = 7.5 * TOLA_TO_GRAMS;   // 87.48 g

    function getSilverRatePerGramBase() {
      if (goldRates['XAG'] && Number(goldRates['XAG']) > 0) return Number(goldRates['XAG']);
      const baseUsd = (GCC_CURRENCIES[getBaseCurrency()] && GCC_CURRENCIES[getBaseCurrency()].usdRate) || 3.64;
      const fxUsd = fxToQar.USD || baseUsd;
      return Number(((32.5 / TROY_OZ_TO_GRAMS) * fxUsd).toFixed(4));
    }

    function getGold24kRatePerGramBase() {
      if (goldRates['24K'] && Number(goldRates['24K']) > 0) return Number(goldRates['24K']);
      const baseUsd = (GCC_CURRENCIES[getBaseCurrency()] && GCC_CURRENCIES[getBaseCurrency()].usdRate) || 3.64;
      const fxUsd = fxToQar.USD || baseUsd;
      return Number(((3745 / TROY_OZ_TO_GRAMS) * fxUsd).toFixed(4));
    }

    function daysBetweenISO(startISO, endISO) {
      if (!startISO || !endISO) return 0;
      const [sy, sm, sd] = startISO.split('-').map(Number);
      const [ey, em, ed] = endISO.split('-').map(Number);
      const t1 = Date.UTC(sy, (sm || 1) - 1, sd || 1);
      const t2 = Date.UTC(ey, (em || 1) - 1, ed || 1);
      return Math.max(0, Math.round((t2 - t1) / 86400000));
    }

    function computeZakatSnapshot() {
      const rate24k = getGold24kRatePerGramBase();
      const rateSilver = getSilverRatePerGramBase();
      const zCfg = state.zakatConfig || {};
      const madhhab = zCfg.madhhab || 'hanafi';
      const nisabChoice = ['auto', 'silver', 'gold'].includes(zCfg.nisabStandard) ? zCfg.nisabStandard : 'auto';
      const jewelryPersonalUse = Boolean(zCfg.jewelryPersonalUse);

      const allIncome = state.incomes.reduce((s, i) => s + Number(i.amount || 0), 0);
      const allDebitExp = state.expenses.filter((e) => e.paymentMethod !== 'credit' && e.paymentMethod !== 'pakistan' && e.paymentMethod !== 'savings').reduce((s, e) => s + Number(e.amount || 0), 0);
      const allSavExp = state.expenses.filter((e) => e.paymentMethod === 'savings').reduce((s, e) => s + Number(e.amount || 0), 0);
      const allPkExp = state.expenses.filter((e) => e.paymentMethod === 'pakistan').reduce((s, e) => s + Number(e.amount || 0), 0);
      const allCcPaidSalary = state.ccPayments.reduce((s, p) => s + ((p.source || 'salary') !== 'savings' ? Number(p.amount || 0) : 0), 0);
      const allCcPaidSavings = state.ccPayments.reduce((s, p) => s + (p.source === 'savings' ? Number(p.amount || 0) : 0), 0);
      const allCcDue = computeCcBillDue(state.expenses, state.ccPayments);

      const allCashSavIn = state.savingsTransfers.reduce((s, t) => s + Number(t.amount || 0), 0);
      const allCashSavSal = state.savingsTransfers.reduce((s, t) => s + (t.deductFromSalary !== false ? Number(t.amount || 0) : 0), 0);
      const allGoldSal = state.goldHoldings.reduce((s, g) => s + ((g.fundingSource === 'salary' || (!g.fundingSource && g.deductFromSalary)) ? Number(g.costPaid || g.totalPaid || 0) : 0), 0);
      const allGoldSav = state.goldHoldings.reduce((s, g) => s + (g.fundingSource === 'savings' ? Number(g.costPaid || g.totalPaid || 0) : 0), 0);
      const allStkSal = state.investments.reduce((s, inv) => s + (inv.costPaidFromSalaryQAR !== undefined ? Number(inv.costPaidFromSalaryQAR || 0) : (inv.deductFromSalary ? Number(inv.costPaidQAR || 0) : 0)), 0);
      const allStkSav = state.investments.reduce((s, inv) => s + Number(inv.costPaidFromSavingsQAR || 0), 0);
      const allStkPk = state.investments.reduce((s, inv) => s + Number(inv.costPaidFromPkQAR || 0), 0);
      const allOthSal = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'salary' ? Number(x.costQAR || 0) : 0), 0);
      const allOthSav = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'savings' ? Number(x.costQAR || 0) : 0), 0);
      const allOthPk = state.otherInvestments.reduce((s, x) => s + (x.fundingSource === 'pakistan' ? Number(x.costQAR || 0) : 0), 0);

      const allPkIn = state.pkTransfers.reduce((s, t) => s + Number(t.amountQAR || 0), 0);
      const allPkSal = state.pkTransfers.reduce((s, t) => s + ((t.fundingSource === 'salary' || (!t.fundingSource && t.fromSalary !== false)) ? Number(t.amountQAR || 0) : 0), 0);
      const allPkSav = state.pkTransfers.reduce((s, t) => s + (t.fundingSource === 'savings' ? Number(t.amountQAR || 0) : 0), 0);

      const zRecSal = getLoanReceivedByDest('salary') + getBorrowedReceivedByDest('salary');
      const zRecSav = getLoanReceivedByDest('savings') + getBorrowedReceivedByDest('savings');
      const zRecPk = getLoanReceivedByDest('pakistan') + getBorrowedReceivedByDest('pakistan');
      const cashOnHand = Math.max(0, allIncome + zRecSal - allDebitExp - allCcPaidSalary - allCashSavSal - allGoldSal - allStkSal - allOthSal - allPkSal);
      const netSavings = Math.max(0, allCashSavIn + zRecSav - allSavExp - allCcPaidSavings - allGoldSav - allStkSav - allOthSav - allPkSav);
      const remitBalance = Math.max(0, allPkIn + zRecPk - allPkExp - allStkPk - allOthPk);

      const hasSilverHolding = state.goldHoldings.some((g) => g.purity === 'XAG' && Number(g.grams || 0) > 0);
      const hasGoldHolding = state.goldHoldings.some((g) => (g.purity === '24K' || g.purity === '22K' || g.purity === '18K') && Number(g.grams || 0) > 0);
      const hasCashOrSavings = (cashOnHand + netSavings + remitBalance) > 0.01;

      let stocksTotal = 0;
      state.investments.forEach((inv) => {
        stocksTotal += convertToQAR(Number(inv.shares || 0) * Number(inv.currentPrice || 0), inv.currency);
      });
      const brokerageCash = Math.max(0, getBrokerageCashQAR());
      const otherTotal = state.otherInvestments.reduce((s, x) => s + Number(x.currentQAR || 0), 0);
      const hasOtherWealth = (stocksTotal + brokerageCash + otherTotal) > 0.01;
      const goldOnly = hasGoldHolding && !hasCashOrSavings && !hasSilverHolding && !hasOtherWealth;

      // Real Madhhab-specific Nisab standard when set to 'auto'
      let standard = 'silver';
      if (nisabChoice === 'gold' || nisabChoice === 'silver') {
        standard = nisabChoice;
      } else if (goldOnly) {
        standard = 'gold';
      } else if (madhhab === 'hanafi') {
        // Hanafi uses Silver Nisab (612.36g) as precautionary standard for mixed wealth & cash
        standard = 'silver';
      } else {
        // Maliki / Shafi'i / Hanbali (Jumhur) commonly apply Gold Nisab (87.48g) unless silver-only
        standard = (hasSilverHolding && !hasGoldHolding && !hasCashOrSavings && !hasOtherWealth) ? 'silver' : 'gold';
      }

      const goldNisabValue = GOLD_NISAB_GRAMS * rate24k;
      const silverNisabValue = SILVER_NISAB_GRAMS * rateSilver;
      const nisabThreshold = standard === 'gold' ? goldNisabValue : silverNisabValue;

      // Real Madhhab-specific personal jewelry rule:
      // Hanafi: personal gold/silver jewelry (22K/18K) IS zakatable.
      // Maliki / Shafi'i / Hanbali: personal-use jewelry (22K/18K) is EXEMPT when marked as personal use.
      const useNetMetal = Boolean(zCfg.useNetMetal);
      let metalsTotal = 0;
      let jewelryExemptTotal = 0;
      state.goldHoldings.forEach((g) => {
        const uRate = getCommodityUnitRateBase(g.purity) || rate24k;
        const val = useNetMetal ? getGoldNetLiveValue(g) : (Number(g.grams || 0) * uRate);
        const isPersonalJewelry = jewelryPersonalUse && (g.purity === '22K' || g.purity === '18K');
        if (isPersonalJewelry && madhhab !== 'hanafi') {
          jewelryExemptTotal += val;
        } else {
          metalsTotal += val;
        }
      });

      const loanReceivableTotal = typeof getLoanGivenZakatTotal === 'function' ? getLoanGivenZakatTotal() : (typeof getLoanOutstandingTotal === 'function' ? getLoanOutstandingTotal() : 0);
      const borrowedZakatAdj = Math.abs(getBorrowedZakatAdjustment());

      // Real Madhhab-specific debt deduction rules:
      // Hanafi & Hanbali: deduct immediate/current due debts (credit card + due loans).
      // Maliki: deduct debts only against cash/monetary assets (not against non-cash trade goods if covered elsewhere; here capped to cash+savings+remit).
      // Shafi'i (Al-Jadid): debts do not reduce Zakat on visible/monetary wealth unless immediate; we deduct only immediate CC due if opted, or 0 for long-term loans.
      const cashSavingsRemit = cashOnHand + netSavings + remitBalance;
      let debtDeduction = 0;
      let debtRuleLabel = '';
      if (madhhab === 'hanafi' || madhhab === 'hanbali') {
        debtDeduction = allCcDue + borrowedZakatAdj;
        debtRuleLabel = `${madhhab === 'hanafi' ? 'Hanafi' : 'Hanbali'}: Immediate debts & due card balance deducted`;
      } else if (madhhab === 'maliki') {
        debtDeduction = Math.min(cashSavingsRemit, allCcDue + borrowedZakatAdj);
        debtRuleLabel = 'Maliki: Debts deducted against monetary cash/savings';
      } else {
        // Shafi'i
        debtDeduction = 0;
        debtRuleLabel = "Shafi'i: Debts not deducted from zakatable wealth";
      }

      const grossAssets = cashSavingsRemit + metalsTotal + stocksTotal + brokerageCash + otherTotal + loanReceivableTotal;
      const netZakatableAssets = Math.max(0, grossAssets - debtDeduction);

      return {
        madhhab,
        standard,
        nisabChoice,
        goldNisabValue,
        silverNisabValue,
        nisabThreshold,
        netZakatableAssets,
        cashSavingsRemit,
        metalsTotal,
        jewelryExemptTotal,
        investmentsTotal: stocksTotal + brokerageCash + otherTotal,
        loanReceivableTotal,
        debtDeduction,
        debtRuleLabel,
        allCcDue
      };
    }

    function recordZakatPaymentEntry({ amount, dateISO, source, cycleIndex = null, standard = 'silver' }) {
      const amt = Number(Number(amount || 0).toFixed(2));
      if (Number.isNaN(amt) || amt <= 0) return false;
      const dISO = (dateISO && /^\d{4}-\d{2}-\d{2}$/.test(dateISO)) ? dateISO : getTodayISO();
      const src = ['salary', 'savings', 'credit', 'pakistan'].includes(source) ? source : 'salary';

      const zpId = Date.now() + Math.random();
      const expId = Date.now() + Math.random() + 0.01;
      const pkrRate = fxToQar[getRemitMeta().code] || 0.0129;

      state.zakatPayments = Array.isArray(state.zakatPayments) ? state.zakatPayments : [];
      state.zakatPayments.unshift({
        id: zpId,
        expenseId: expId,
        dateISO: dISO,
        date: formatShortDate(dISO),
        amount: amt,
        source: src,
        cycleIndex,
        standard
      });

      const expLabel = src === 'credit'
        ? 'Zakat Paid (Credit Card)'
        : (src === 'savings' ? 'Zakat Paid (Cash Savings)' : (src === 'pakistan' ? 'Zakat Paid (Home Account)' : 'Zakat Paid'));
      const expPayMethod = src === 'credit' ? 'credit' : (src === 'savings' ? 'savings' : (src === 'pakistan' ? 'pakistan' : 'debit'));
      const origCurr = src === 'pakistan' ? (getRemitMeta().code || 'PKR') : getBaseCurrency();
      const origAmt = src === 'pakistan' ? Math.round(amt / pkrRate) : amt;

      state.expenses.unshift({
        id: expId,
        zakatPaymentId: zpId,
        label: expLabel,
        category: 'Travel & Gifts',
        paymentMethod: expPayMethod,
        amount: amt,
        originalAmount: origAmt,
        originalCurrency: origCurr,
        icon: '🕌',
        time: formatTime(new Date()),
        dateISO: dISO,
        source: 'zakat'
      });

      saveState();
      render();
      calculateHanafiZakat();
      const srcTxt = src === 'credit' ? 'Credit Card' : (src === 'savings' ? 'Cash Savings' : (src === 'pakistan' ? 'Home Account' : 'Salary'));
      showToast(`Recorded Zakat ${formatQAR(amt)} deducted from ${srcTxt}`, false);
      return true;
    }

    function renderZakatHistoryList() {
      const listEl = document.getElementById('zakat-history-list');
      const emptyEl = document.getElementById('zakat-history-empty');
      const countEl = document.getElementById('zakat-history-count');
      const payments = Array.isArray(state.zakatPayments) ? state.zakatPayments : [];
      if (countEl) countEl.textContent = payments.length === 1 ? '1 paid' : `${payments.length} paid`;
      if (!listEl || !emptyEl) return;

      if (payments.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }

      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      listEl.innerHTML = '';

      payments.forEach((zp) => {
        const li = document.createElement('li');
        li.className = 'py-2 flex items-center justify-between gap-2';

        const left = document.createElement('div');
        const amtEl = document.createElement('p');
        amtEl.className = 'font-bold text-emerald-700 tabular-nums';
        amtEl.textContent = `Paid ${formatQAR(zp.amount)}`;
        const srcName = zp.source === 'credit' ? 'Credit Card' : (zp.source === 'savings' ? 'Cash Savings' : (zp.source === 'pakistan' ? 'Home Account' : 'Salary'));
        const dtEl = document.createElement('p');
        dtEl.className = 'text-xs text-slate-500';
        dtEl.textContent = `${zp.date || formatShortDate(zp.dateISO)} • From ${srcName}`;
        left.appendChild(amtEl);
        left.appendChild(dtEl);

        const right = document.createElement('div');
        right.className = 'flex items-center gap-2 shrink-0';
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', 'Delete zakat payment');
        delBtn.className = 'w-5 h-5 rounded-full text-slate-500 hover:text-rose-500 flex items-center justify-center font-bold';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => {
          state.zakatPayments = (state.zakatPayments || []).filter((x) => x.id !== zp.id);
          state.expenses = (state.expenses || []).filter((e) => e.zakatPaymentId !== zp.id && e.id !== zp.expenseId);
          saveState();
          render();
          calculateHanafiZakat();
          showToast('Removed Zakat payment & linked expense', false);
        });

        right.appendChild(delBtn);
        li.appendChild(left);
        li.appendChild(right);
        listEl.appendChild(li);
      });
    }

    function calculateHanafiZakat() {
      const snap = computeZakatSnapshot();
      const madhhabNames = { hanafi: 'Hanafi', maliki: 'Maliki', shafii: "Shafi'i", hanbali: 'Hanbali' };
      const mLabel = madhhabNames[snap.madhhab] || 'Hanafi';
      const { standard, nisabThreshold, netZakatableAssets, cashSavingsRemit, metalsTotal, investmentsTotal } = snap;
      const today = getTodayISO();
      const zCfg = state.zakatConfig || { eligibleOnly: false, nisabReachedDate: '', baselineNetWealth: null };
      const payments = Array.isArray(state.zakatPayments) ? state.zakatPayments : [];

      const meetsNisab = netZakatableAssets >= nisabThreshold && netZakatableAssets > 0;
      let stateChanged = false;

      if (meetsNisab) {
        if (!zCfg.nisabReachedDate) {
          zCfg.nisabReachedDate = today;
          stateChanged = true;
        }
        if (typeof zCfg.baselineNetWealth !== 'number') {
          zCfg.baselineNetWealth = Number(netZakatableAssets.toFixed(2));
          stateChanged = true;
        }
      }

      if (stateChanged) {
        state.zakatConfig = zCfg;
        saveState(true);
      }

      const hawlDays = 354;
      const benchmarkISO = zCfg.nisabReachedDate || (meetsNisab ? today : '');

      const yearsListEl = document.getElementById('zakat-years-list');
      const yearsEmptyEl = document.getElementById('zakat-years-empty');
      const yearCycles = [];
      let pendingUnpaidTotal = 0;

      if (benchmarkISO) {
        const totalElapsed = daysBetweenISO(benchmarkISO, today);
        const completedYears = Math.max(1, Math.floor(totalElapsed / hawlDays) + 1);
        for (let yIdx = 1; yIdx <= completedYears; yIdx++) {
          const cycleStartISO = addDaysISO(benchmarkISO, (yIdx - 1) * hawlDays);
          const dueISO = addDaysISO(benchmarkISO, yIdx * hawlDays);
          const nextCycleDueISO = addDaysISO(benchmarkISO, (yIdx + 1) * hawlDays);
          const isMatured = today >= dueISO;
          const matchingPayment = payments.find((p) =>
            p.cycleIndex === yIdx ||
            (!p.cycleIndex && p.dateISO >= cycleStartISO && p.dateISO < nextCycleDueISO && isMatured)
          );
          const isPaid = Boolean(matchingPayment);
          const estZakat = meetsNisab ? Number((netZakatableAssets * 0.025).toFixed(2)) : 0;
          if (isMatured && !isPaid && estZakat > 0) {
            pendingUnpaidTotal = Number((pendingUnpaidTotal + estZakat).toFixed(2));
          }
          yearCycles.push({
            yearNum: yIdx,
            dueISO,
            isMatured,
            isPaid,
            paidAmount: matchingPayment ? matchingPayment.amount : 0,
            estZakat
          });
        }
      }

      const anyEligible = yearCycles.some((c) => c.isMatured && !c.isPaid && meetsNisab);
      const toggleEl = document.getElementById('zakat-eligible-only-toggle');
      if (toggleEl) toggleEl.checked = Boolean(zCfg.eligibleOnly);

      const ruleSubEl = document.getElementById('zakat-auto-rule-sub');
      const nisabLblEl = document.getElementById('zakat-nisab-label');
      const thrEl = document.getElementById('zakat-nisab-threshold');
      const netEl = document.getElementById('zakat-net-assets');
      const payEl = document.getElementById('zakat-payable-amount');
      const detEl = document.getElementById('zakat-breakdown-details');
      const warnBox = document.getElementById('zakat-pending-warning');
      const warnTxt = document.getElementById('zakat-pending-text');
      const benchInput = document.getElementById('zakat-nisab-date-input');
      const deltaEl = document.getElementById('zakat-nisab-net-delta');
      const deltaSubEl = document.getElementById('zakat-nisab-delta-sub');
      const paidAmtInput = document.getElementById('zakat-paid-amount');
      const paidDateInput = document.getElementById('zakat-paid-date');

      if (ruleSubEl) {
        ruleSubEl.textContent = snap.nisabChoice === 'auto'
          ? (standard === 'gold'
              ? `Using Gold Nisab (87.48g = ${formatQAR(snap.goldNisabValue, 0)}) per ${mLabel} / gold-only default.`
              : `Using Silver Nisab (612.36g = ${formatQAR(snap.silverNisabValue, 0)}) per ${mLabel} precautionary rule.`)
          : `Manual override: ${standard === 'gold' ? 'Gold Nisab (87.48g)' : 'Silver Nisab (612.36g)'} selected.`;
      }
      const nisabCompEl = document.getElementById('zakat-nisab-compare-line');
      if (nisabCompEl) {
        nisabCompEl.textContent = `Gold 87.48g = ${formatQAR(snap.goldNisabValue, 0)}  •  Silver 612.36g = ${formatQAR(snap.silverNisabValue, 0)}`;
      }
      const nisabStdSel = document.getElementById('zakat-nisab-standard-select');
      if (nisabStdSel && nisabStdSel.value !== snap.nisabChoice) nisabStdSel.value = snap.nisabChoice;
      const jewCb = document.getElementById('zakat-jewelry-exempt-cb');
      if (jewCb) jewCb.checked = Boolean(zCfg.jewelryPersonalUse);
      const mRuleEl = document.getElementById('zakat-madhhab-rule-note');
      if (mRuleEl) {
        const jewNote = snap.madhhab === 'hanafi'
          ? 'Hanafi: 22K/18K personal jewelry is zakatable.'
          : (snap.jewelryExemptTotal > 0
              ? `${mLabel}: Exempted ${formatQAR(snap.jewelryExemptTotal, 0)} personal jewelry.`
              : `${mLabel}: Personal-use 22K/18K jewelry is exempt when checked above.`);
        mRuleEl.textContent = `${snap.debtRuleLabel} • ${jewNote}`;
      }
      if (nisabLblEl) {
        nisabLblEl.textContent = standard === 'gold' ? 'Nisab (Gold 87.48g)' : 'Nisab (Silver 612.36g)';
      }
      if (thrEl) thrEl.textContent = formatQAR(nisabThreshold);
      if (netEl) netEl.textContent = formatQAR(netZakatableAssets);

      if (payEl) {
        if (zCfg.eligibleOnly && !anyEligible) {
          payEl.textContent = `${formatQAR(0)} (Not Due Yet)`;
        } else if (pendingUnpaidTotal > 0) {
          payEl.textContent = formatQAR(pendingUnpaidTotal);
        } else {
          payEl.textContent = formatQAR(0);
        }
      }

      if (warnBox && warnTxt) {
        if (pendingUnpaidTotal > 0) {
          warnBox.classList.remove('hidden');
          warnTxt.textContent = `Your Zakat of ${formatQAR(pendingUnpaidTotal)} is due based on your Zakat Start Date (${formatShortDate(benchmarkISO)}). Mark it paid below and choose which account to deduct from.`;
        } else {
          warnBox.classList.add('hidden');
        }
      }

      if (benchInput && document.activeElement !== benchInput) {
        benchInput.value = benchmarkISO || '';
      }

      if (deltaEl && deltaSubEl) {
        if (meetsNisab && typeof zCfg.baselineNetWealth === 'number') {
          const diff = Number((netZakatableAssets - zCfg.baselineNetWealth).toFixed(2));
          const sign = diff > 0 ? '+' : '';
          deltaEl.textContent = `${sign}${formatQAR(diff)}`;
          deltaEl.className = diff > 0
            ? 'font-bold text-emerald-700'
            : (diff < 0 ? 'font-bold text-rose-700' : 'font-bold text-slate-900');
          deltaSubEl.textContent = `Started at ${formatQAR(zCfg.baselineNetWealth, 0)} on ${formatShortDate(benchmarkISO)} → Now ${formatQAR(netZakatableAssets, 0)}`;
        } else {
          deltaEl.textContent = '--';
          deltaEl.className = 'font-bold text-slate-900';
          deltaSubEl.textContent = 'Shows how much your eligible wealth went up (+) or down (-) since your Zakat start date.';
        }
      }

      const paidCycleSel = document.getElementById('zakat-paid-cycle');
      if (paidCycleSel) {
        const prevCycleVal = paidCycleSel.value;
        paidCycleSel.innerHTML = '';
        const unpaidCycles = yearCycles.filter((c) => !c.isPaid);
        const listToShow = unpaidCycles.length > 0 ? unpaidCycles : yearCycles;
        listToShow.forEach((yc) => {
          const opt = document.createElement('option');
          opt.value = String(yc.yearNum);
          opt.textContent = `Zakat Year ${yc.yearNum} (${formatShortDate(yc.dueISO)})`;
          paidCycleSel.appendChild(opt);
        });
        if (prevCycleVal && Array.from(paidCycleSel.options).some((o) => o.value === prevCycleVal)) {
          paidCycleSel.value = prevCycleVal;
        }
        const activeCycleObj = yearCycles.find((c) => String(c.yearNum) === paidCycleSel.value) || listToShow[0];
        if (paidAmtInput && activeCycleObj && document.activeElement !== paidAmtInput) {
          const suggested = activeCycleObj.estZakat > 0 ? activeCycleObj.estZakat : pendingUnpaidTotal;
          if (suggested > 0) paidAmtInput.value = fmtInputNum(suggested, 2);
        }
      } else if (paidAmtInput && !paidAmtInput.value && pendingUnpaidTotal > 0) {
        paidAmtInput.value = fmtInputNum(pendingUnpaidTotal, 2);
      }

      if (paidDateInput && !paidDateInput.value) paidDateInput.value = today;

      const grossBtn = document.getElementById('zakat-metal-mode-gross');
      const netBtn = document.getElementById('zakat-metal-mode-net');
      const isNet = Boolean(state.zakatConfig && state.zakatConfig.useNetMetal);
      if (grossBtn && netBtn) {
        grossBtn.className = !isNet
          ? 'px-2.5 py-1 rounded-lg font-bold bg-[#0d6e52] text-white'
          : 'px-2.5 py-1 rounded-lg font-semibold bg-slate-100 text-slate-700';
        netBtn.className = isNet
          ? 'px-2.5 py-1 rounded-lg font-bold bg-[#0d6e52] text-white'
          : 'px-2.5 py-1 rounded-lg font-semibold bg-slate-100 text-slate-700';
      }
      const mTagEl = document.getElementById('zakat-madhhab-tag');
      const mSelEl = document.getElementById('zakat-madhhab-select');
      if (mTagEl) mTagEl.textContent = `${mLabel} Zakat (2.5%)`;
      if (mSelEl && mSelEl.value !== snap.madhhab) mSelEl.value = snap.madhhab;

      if (detEl) {
        const grossAssets = cashSavingsRemit + metalsTotal + investmentsTotal + snap.loanReceivableTotal;
        const meetsMark = meetsNisab ? '✓ Above' : 'Below';
        const step4Amt = meetsNisab ? Number((netZakatableAssets * 0.025).toFixed(2)) : 0;
        const exemptLine = snap.jewelryExemptTotal > 0
          ? `<div class="flex justify-between text-emerald-700"><span>Jewelry Exemption (${mLabel})</span><strong>- ${formatQAR(snap.jewelryExemptTotal)} excluded</strong></div>`
          : '';
        const debtLine = snap.debtDeduction > 0
          ? `<div class="flex justify-between text-purple-700"><span>Step 2 • Deduct Debts (${mLabel})</span><strong>- ${formatQAR(snap.debtDeduction)}</strong></div>`
          : `<div class="flex justify-between text-slate-500"><span>Step 2 • Debt Deduction (${mLabel})</span><strong>- ${formatQAR(0)}</strong></div>`;
        detEl.innerHTML = `
          <div class="flex justify-between"><span>Step 1a • Cash + Savings + Home Account</span><strong>${formatQAR(cashSavingsRemit)}</strong></div>
          <div class="flex justify-between"><span>Step 1b • Zakatable Gold &amp; Silver</span><strong>${formatQAR(metalsTotal)}</strong></div>
          ${exemptLine}
          <div class="flex justify-between"><span>Step 1c • Investments &amp; Uninvested Cash</span><strong>${formatQAR(investmentsTotal)}</strong></div>
          <div class="flex justify-between text-amber-800"><span>Step 1d • Money Lent (Receivable)</span><strong>+ ${formatQAR(snap.loanReceivableTotal)}</strong></div>
          ${debtLine}
          <div class="flex justify-between pt-1 border-t border-slate-200/70"><span>Step 3 • Net (${formatQAR(grossAssets, 0)} - ${formatQAR(snap.debtDeduction, 0)}) vs ${standard === 'gold' ? 'Gold' : 'Silver'} Nisab (${formatQAR(nisabThreshold, 0)})</span><strong>${meetsMark}</strong></div>
          <div class="pt-1 border-t border-slate-200/80 text-xs font-semibold text-slate-800 flex justify-between">
            <span>Step 4 • 2.5% × ${formatQAR(netZakatableAssets, 0)}</span>
            <strong>${formatQAR(step4Amt)}</strong>
          </div>
        `;
      }
      if (typeof updateRatesUpdatedLabels === 'function') updateRatesUpdatedLabels();

      if (yearsListEl && yearsEmptyEl) {
        if (yearCycles.length === 0) {
          yearsEmptyEl.classList.remove('hidden');
          yearsListEl.classList.add('hidden');
          yearsListEl.innerHTML = '';
        } else {
          yearsEmptyEl.classList.add('hidden');
          yearsListEl.classList.remove('hidden');
          yearsListEl.innerHTML = '';

          yearCycles.forEach((yc) => {
            const li = document.createElement('li');
            li.className = 'py-2.5 flex flex-wrap items-center justify-between gap-2';

            const left = document.createElement('div');
            const title = document.createElement('p');
            title.className = 'font-bold text-slate-900';
            title.textContent = `Zakat Year ${yc.yearNum} • Due ${formatShortDate(yc.dueISO)}`;
            const sub = document.createElement('p');
            sub.className = 'text-xs text-slate-500 tabular-nums';
            if (yc.isPaid) {
              sub.textContent = `Paid: ${formatQAR(yc.paidAmount)}`;
            } else if (!yc.isMatured) {
              sub.textContent = `Upcoming (${daysBetweenISO(today, yc.dueISO)} days left) • Est. 2.5%: ${formatQAR(yc.estZakat)}`;
            } else {
              sub.textContent = `Zakat Amount (2.5%): ${formatQAR(yc.estZakat)}`;
            }
            left.appendChild(title);
            left.appendChild(sub);

            const right = document.createElement('div');
            right.className = 'flex items-center gap-1.5 shrink-0';

            if (yc.isPaid) {
              const paidPill = document.createElement('span');
              paidPill.className = 'px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold';
              paidPill.textContent = '✓ Paid';
              right.appendChild(paidPill);
            } else {
              const srcSel = document.createElement('select');
              srcSel.setAttribute('aria-label', `Deduct Year ${yc.yearNum} Zakat from`);
              srcSel.className = 'px-2 py-1 rounded-lg bg-slate-100 text-xs font-semibold text-slate-800';
              srcSel.innerHTML = `
                <option value="salary">💵 Salary</option>
                <option value="savings">💰 Savings</option>
                <option value="credit">💳 Card</option>
                <option value="pakistan">🌍 Home</option>
              `;

              const payBtn = document.createElement('button');
              payBtn.type = 'button';
              payBtn.className = yc.isMatured
                ? 'px-2.5 py-1 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition'
                : 'px-2.5 py-1 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold transition';
              payBtn.textContent = yc.isMatured ? 'Unpaid • Pay Now' : 'Unpaid • Mark Paid';
              payBtn.addEventListener('click', () => {
                const amtToPay = yc.estZakat > 0 ? yc.estZakat : Number((netZakatableAssets * 0.025).toFixed(2));
                if (amtToPay <= 0) {
                  showToast('Your eligible wealth is currently 0', false);
                  return;
                }
                recordZakatPaymentEntry({
                  amount: amtToPay,
                  dateISO: today,
                  source: srcSel.value,
                  cycleIndex: yc.yearNum,
                  standard
                });
              });

              right.appendChild(srcSel);
              right.appendChild(payBtn);
            }

            li.appendChild(left);
            li.appendChild(right);
            yearsListEl.appendChild(li);
          });
        }
      }

      renderZakatHistoryList();
    }

    const zakatSaveNisabBtn = document.getElementById('zakat-save-nisab-btn');
    const zakatClearNisabBtn = document.getElementById('zakat-clear-nisab-btn');
    const zakatNisabDateIn = document.getElementById('zakat-nisab-date-input');
    if (zakatSaveNisabBtn && zakatNisabDateIn) {
      zakatSaveNisabBtn.addEventListener('click', () => {
        const chosen = zakatNisabDateIn.value;
        if (!chosen) {
          showToast('Pick a date first, or tap Clear', false);
          return;
        }
        const zSnap = computeZakatSnapshot();
        state.zakatConfig = {
          ...(state.zakatConfig || {}),
          nisabReachedDate: chosen,
          baselineNetWealth: typeof state.zakatConfig?.baselineNetWealth === 'number'
            ? state.zakatConfig.baselineNetWealth
            : Number(zSnap.netZakatableAssets.toFixed(2))
        };
        saveState();
        calculateHanafiZakat();
        showToast(`Saved Zakat start date (${formatShortDate(chosen)})`, false);
      });
    }
    if (zakatClearNisabBtn && zakatNisabDateIn) {
      zakatClearNisabBtn.addEventListener('click', () => {
        zakatNisabDateIn.value = '';
        state.zakatConfig = {
          ...(state.zakatConfig || {}),
          nisabReachedDate: '',
          baselineNetWealth: null
        };
        saveState();
        calculateHanafiZakat();
        showToast('Cleared Zakat start date', false);
      });
    }

    const hanafiZakatBtn = document.getElementById('hanafi-zakat-calc-btn');
    const hanafiZakatPanel = document.getElementById('hanafi-zakat-panel');
    if (hanafiZakatBtn && hanafiZakatPanel) {
      hanafiZakatBtn.addEventListener('click', async () => {
        if (!goldRates['XAG']) {
          await fetchCommodityLiveRateBase('XAG');
        }
        calculateHanafiZakat();
        showToast('Zakat calculation updated', false);
      });
    }

    const mGrossBtn = document.getElementById('zakat-metal-mode-gross');
    const mNetBtn = document.getElementById('zakat-metal-mode-net');
    if (mGrossBtn) {
      mGrossBtn.addEventListener('click', () => {
        state.zakatConfig = { ...(state.zakatConfig || {}), useNetMetal: false };
        saveState();
        calculateHanafiZakat();
      });
    }
    if (mNetBtn) {
      mNetBtn.addEventListener('click', () => {
        state.zakatConfig = { ...(state.zakatConfig || {}), useNetMetal: true };
        saveState();
        calculateHanafiZakat();
      });
    }

    const zakatMadhhabSel = document.getElementById('zakat-madhhab-select');
    if (zakatMadhhabSel) {
      zakatMadhhabSel.addEventListener('change', () => {
        state.zakatConfig = {
          ...(state.zakatConfig || {}),
          madhhab: zakatMadhhabSel.value || 'hanafi'
        };
        saveState();
        calculateHanafiZakat();
      });
    }
    const zakatNisabStdSel = document.getElementById('zakat-nisab-standard-select');
    if (zakatNisabStdSel) {
      zakatNisabStdSel.addEventListener('change', () => {
        state.zakatConfig = {
          ...(state.zakatConfig || {}),
          nisabStandard: zakatNisabStdSel.value || 'auto'
        };
        saveState();
        calculateHanafiZakat();
      });
    }
    const zakatJewelryCb = document.getElementById('zakat-jewelry-exempt-cb');
    if (zakatJewelryCb) {
      zakatJewelryCb.addEventListener('change', () => {
        state.zakatConfig = {
          ...(state.zakatConfig || {}),
          jewelryPersonalUse: Boolean(zakatJewelryCb.checked)
        };
        saveState();
        calculateHanafiZakat();
      });
    }

    const zakatPaidCycleSel = document.getElementById('zakat-paid-cycle');
    if (zakatPaidCycleSel) {
      zakatPaidCycleSel.addEventListener('change', () => {
        const amtInput = document.getElementById('zakat-paid-amount');
        const snap = computeZakatSnapshot();
        const est = Number((snap.netZakatableAssets * 0.025).toFixed(2));
        if (amtInput && est > 0) amtInput.value = fmtInputNum(est, 2);
      });
    }

    const zakatFillCalcBtn = document.getElementById('zakat-fill-calc-btn');
    if (zakatFillCalcBtn) {
      zakatFillCalcBtn.addEventListener('click', () => {
        const payEl = document.getElementById('zakat-payable-amount');
        const amtInput = document.getElementById('zakat-paid-amount');
        if (!payEl || !amtInput) return;
        const raw = payEl.textContent.replace(/[^0-9.]/g, '');
        const val = parseNum(raw);
        if (!Number.isNaN(val) && val > 0) {
          amtInput.value = fmtInputNum(val, 2);
        }
      });
    }

    const zakatPaidForm = document.getElementById('zakat-paid-form');
    if (zakatPaidForm) {
      zakatPaidForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const dateEl = document.getElementById('zakat-paid-date');
        const amtEl = document.getElementById('zakat-paid-amount');
        const srcEl = document.getElementById('zakat-paid-source');
        const errEl = document.getElementById('zakat-paid-error');
        const dISO = (dateEl && dateEl.value) ? dateEl.value : getTodayISO();
        const amt = amtEl ? parseNum(amtEl.value) : NaN;
        if (Number.isNaN(amt) || amt <= 0) {
          if (errEl) {
            errEl.textContent = 'Enter a valid Zakat amount.';
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        const cycSel = document.getElementById('zakat-paid-cycle');
        const chosenCycle = cycSel && cycSel.value ? parseInt(cycSel.value, 10) : null;
        const snap = computeZakatSnapshot();
        recordZakatPaymentEntry({
          amount: amt,
          dateISO: dISO,
          source: srcEl ? srcEl.value : 'salary',
          cycleIndex: chosenCycle,
          standard: snap.standard
        });
        if (amtEl) amtEl.value = '';
      });
    }

    // --- Initialize ---
    const todayStr = getTodayISO();
    expenseDateInput.value = todayStr;
    const loanGivenDateIn = document.getElementById('loan-given-date-input');
    if (loanGivenDateIn && !loanGivenDateIn.value) loanGivenDateIn.value = todayStr;
    incomeDateInput.value = todayStr;
    savingsDateInput.value = todayStr;

    function applyFeatureVisibility() {
      const f = state.features || { investments: false, loans: false, zakat: false };
      const showInvest = Boolean(f.investments);
      const showLoans = Boolean(f.loans);
      const showZakat = Boolean(f.zakat);

      document.querySelectorAll('[data-tab="invest"]').forEach((el) => {
        el.classList.toggle('hidden', !showInvest);
      });
      const navGrid = document.querySelector('#mobile-bottom-nav > div');
      if (navGrid) {
        navGrid.classList.toggle('grid-cols-3', !showInvest);
        navGrid.classList.toggle('grid-cols-4', showInvest);
      }
      if (!showInvest && activeTab === 'invest') {
        switchTab('spend');
      }

      const loansContainer = document.getElementById('loans-more-container');
      if (loansContainer) {
        loansContainer.classList.toggle('hidden', !showLoans);
        loansContainer.classList.toggle('flex', showLoans);
      }
      const moreEmptyHint = document.getElementById('more-empty-hint');
      if (moreEmptyHint) {
        const showRemit = getRemitMeta().code !== 'NONE';
        moreEmptyHint.classList.toggle('hidden', showLoans || showRemit);
      }

      document.querySelectorAll('[data-subtab-group="reports"][data-subtab="zakat"]').forEach((el) => {
        el.classList.toggle('hidden', !showZakat);
      });
      if (!showZakat) {
        const zakatPanel = document.querySelector('[data-subpanel-group="reports"][data-subpanel="zakat"]');
        if (zakatPanel && !zakatPanel.classList.contains('hidden')) {
          switchSubTab('reports', 'spending');
        }
      }

      const ftInv = document.getElementById('feat-toggle-invest');
      const ftLoans = document.getElementById('feat-toggle-loans');
      const ftZakat = document.getElementById('feat-toggle-zakat');
      if (ftInv) ftInv.checked = showInvest;
      if (ftLoans) ftLoans.checked = showLoans;
      if (ftZakat) ftZakat.checked = showZakat;
    }

    const ftInvEl = document.getElementById('feat-toggle-invest');
    const ftLoansEl = document.getElementById('feat-toggle-loans');
    const ftZakatEl = document.getElementById('feat-toggle-zakat');
    [
      [ftInvEl, 'investments', 'Investments'],
      [ftLoansEl, 'loans', 'Loans Tracker'],
      [ftZakatEl, 'zakat', 'Zakat Calculator']
    ].forEach(([el, key, label]) => {
      if (!el) return;
      el.addEventListener('change', () => {
        state.features = { ...(state.features || {}), [key]: Boolean(el.checked) };
        saveState();
        applyFeatureVisibility();
        showToast(`${label} ${el.checked ? 'enabled' : 'hidden'}`, false);
      });
    });

    loadAutoBackupPref();
    loadState();
    fxToQar = buildDefaultFxForBase(getBaseCurrency());
    if (!loadCachedGoldRates()) {
      goldRates = buildDefaultGoldForBase(getBaseCurrency());
    }
    applyProfileToUI();
    applyFeatureVisibility();
    syncWeekendDropdownsForCountry(getBaseCurrency(), getSalaryCycleConfig().weekendMode);
    renderCategorySelector();
    syncCategoryDropdowns();
    renderSnapshotsList();
    render();
    fetchLiveFxRates();
    applyCommoditySelection(selectedPurity, false);
    if ((state.features && state.features.investments) || state.investments.length > 0 || state.goldHoldings.length > 0) {
      setTimeout(() => autoRefreshMarketPrices(false), 1200);
    }
    if (!getProfile().onboarded) {
      openOnboardingModal(false);
    }

    try {
      const params = new URLSearchParams(window.location.search);
      const incomingSms = params.get('sms');
      const sharedParts = [params.get('share_title'), params.get('share_text'), params.get('share_url')].filter(Boolean);
      const incomingText = incomingSms || (sharedParts.length > 0 ? sharedParts.join(' ') : '');
      if (incomingText) {
        const queuedOk = handleSmsText(incomingText, true);
        setTimeout(() => {
          openAppWindow('win-sms');
          if (!queuedOk && smsInput) smsInput.value = incomingText;
        }, 120);
        if (window.history && window.history.replaceState) {
          window.history.replaceState({}, '', window.location.pathname);
        }
      }
    } catch (e) {}

    // Register Offline Service Worker
    if ('serviceWorker' in navigator && (window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) {
      window.addEventListener('load', () => {
        navigator.serviceWorker.register('./sw.js').catch(() => {});
      });
    }

    // =========================================================================
    // SUB-TABS & POPUP WINDOWS CONTROLLER
    // =========================================================================
    function openAppWindow(winId) {
      const el = document.getElementById(winId);
      if (!el) return;
      document.querySelectorAll('.app-window-backdrop.open').forEach((w) => {
        if (w.id !== winId) {
          w.classList.remove('open');
          if (window.MizanFeatures) window.MizanFeatures.registerModalClose(w.id, true);
        }
      });
      el.classList.add('open');
      if (window.MizanFeatures) {
        window.MizanFeatures.registerModalOpen(winId, (skipHist) => closeAppWindow(winId, skipHist));
      }
      if (winId === 'win-backup') {
        if (backupModalStatusEl) backupModalStatusEl.classList.add('hidden');
        renderSnapshotsList();
        refreshCloudSyncInputs();
      }
      if (winId === 'win-settings') {
        renderBackupTrustStatus();
        if (typeof syncHouseholdUI === 'function') syncHouseholdUI();
        if (typeof syncBiometricUI === 'function') syncBiometricUI();
      }
      if (winId === 'win-cycle') {
        openCycleSettings();
      }
      if (winId === 'win-add-gold') {
        applyCommoditySelection(selectedPurity, false);
      }
      if (winId === 'win-manual-rates' && typeof prefillManualRatesForm === 'function') {
        prefillManualRatesForm();
      }
      if (winId === 'win-tour' && typeof openTourSlide === 'function') {
        openTourSlide(0);
      }
      if (winId === 'win-sms') {
        renderSmsQueue();
      }
      if (winId === 'win-period-summary' && typeof renderPeriodSummaryModal === 'function') {
        renderPeriodSummaryModal();
      }
      if (winId === 'win-add-expense' && typeof syncHouseholdUI === 'function') {
        syncHouseholdUI();
      }
    }

    function closeAppWindow(winId, skipHist = false) {
      const el = document.getElementById(winId);
      if (el) el.classList.remove('open');
      if (window.MizanFeatures) window.MizanFeatures.registerModalClose(winId, skipHist === true);
    }

    document.querySelectorAll('[data-open-window]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openAppWindow(btn.dataset.openWindow);
      });
    });

    document.querySelectorAll('[data-close-window]').forEach((btn) => {
      btn.addEventListener('click', () => closeAppWindow(btn.dataset.closeWindow));
    });

    document.querySelectorAll('.app-window-backdrop').forEach((backdrop) => {
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeAppWindow(backdrop.id);
      });
    });

    function switchSubTab(group, subName) {
      let targetSub = subName;
      if (group === 'accounts') {
        if (targetSub === 'cc-bill') targetSub = 'income-sav';
        if (targetSub === 'remit' || targetSub === 'loans') targetSub = 'more';
      }
      document.querySelectorAll(`[data-subtab-group="${group}"]`).forEach((btn) => {
        const isAct = btn.dataset.subtab === targetSub;
        btn.classList.toggle('active', isAct);
        btn.setAttribute('aria-selected', isAct ? 'true' : 'false');
      });
      document.querySelectorAll(`[data-subpanel-group="${group}"]`).forEach((panel) => {
        const show = panel.dataset.subpanel === targetSub;
        panel.classList.toggle('hidden', !show);
        panel.classList.toggle('flex', show);
      });
      if (group === 'reports' && targetSub === 'spending') {
        summaryMode = 'month';
        selectedSummaryPeriod = '';
        document.querySelectorAll('.summary-mode-btn').forEach((b) => {
          const active = b.dataset.summaryMode === 'month';
          b.className = active
            ? 'summary-mode-btn py-2 rounded-xl text-xs font-bold bg-white text-slate-900 shadow-xs'
            : 'summary-mode-btn py-2 rounded-xl text-xs font-semibold text-slate-600';
        });
        renderSummary();
      }
      if (group === 'reports' && targetSub === 'zakat') {
        calculateHanafiZakat();
      }
      if (group === 'reports' && targetSub === 'networth') {
        renderSummary();
      }
    }

    // Keyboard Left/Right arrow navigation for all tablists
    document.querySelectorAll('[role="tablist"]').forEach((tablist) => {
      tablist.addEventListener('keydown', (e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const tabs = Array.from(tablist.querySelectorAll('[role="tab"]')).filter((t) => !t.classList.contains('hidden'));
        if (tabs.length < 2) return;
        const idx = tabs.indexOf(document.activeElement);
        if (idx === -1) return;
        e.preventDefault();
        const isRtl = document.documentElement.dir === 'rtl';
        const forward = isRtl ? (e.key === 'ArrowLeft') : (e.key === 'ArrowRight');
        const nextIdx = (idx + (forward ? 1 : -1) + tabs.length) % tabs.length;
        tabs[nextIdx].focus();
        tabs[nextIdx].click();
      });
    });

    document.querySelectorAll('[data-subtab-group]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchSubTab(btn.dataset.subtabGroup, btn.dataset.subtab);
      });
    });

    [
      ['custom-expense-form', 'win-add-expense', () => !formErrorEl || formErrorEl.classList.contains('hidden')],
      ['income-form', 'win-add-income', () => !incomeErrorEl || incomeErrorEl.classList.contains('hidden')],
      ['savings-form', 'win-add-savings', () => !savingsErrorEl || savingsErrorEl.classList.contains('hidden')],
      ['cc-pay-form', 'win-pay-cc', () => !ccPayErrorEl || ccPayErrorEl.classList.contains('hidden')],
      ['pk-transfer-form', 'win-remit', () => !pkErrorEl || pkErrorEl.classList.contains('hidden')],
      ['invest-form', 'win-add-stock', () => !investErrorEl || investErrorEl.classList.contains('hidden')],
      ['gold-form', 'win-add-gold', () => !goldErrorEl || goldErrorEl.classList.contains('hidden')],
      ['other-inv-form', 'win-add-other', () => !otherInvErrorEl || otherInvErrorEl.classList.contains('hidden')],
      ['cycle-settings-form', 'win-cycle', () => true]
    ].forEach(([formId, winId, isOk]) => {
      const f = document.getElementById(formId);
      if (f) {
        f.addEventListener('submit', () => {
          setTimeout(() => {
            if (isOk()) closeAppWindow(winId);
          }, 50);
        });
      }
    });

    const settingsCatBtn = document.getElementById('settings-cat-btn');
    if (settingsCatBtn) {
      settingsCatBtn.addEventListener('click', () => {
        closeAppWindow('win-settings');
        openCategoriesModal();
      });
    }
    if (openPrefsModalBtn) {
      openPrefsModalBtn.addEventListener('click', () => {
        closeAppWindow('win-settings');
      });
    }

    const HIDE_AMOUNTS_KEY = 'mizan_hide_amounts_v50';
    const headerHideAmountsBtn = document.getElementById('header-hide-amounts-btn');
    function setHideAmounts(hidden) {
      document.body.classList.toggle('hide-amounts-mode', Boolean(hidden));
      const eyeLbl = document.getElementById('eye-label');
      if (eyeLbl) {
        eyeLbl.textContent = hidden
          ? (window.MizanExtras ? window.MizanExtras.t('btn_show') : 'Show')
          : (window.MizanExtras ? window.MizanExtras.t('btn_hide') : 'Hide');
      }
      if (headerHideAmountsBtn) headerHideAmountsBtn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
      try { localStorage.setItem(HIDE_AMOUNTS_KEY, hidden ? '1' : '0'); } catch (e) {}
    }
    try {
      if (localStorage.getItem(HIDE_AMOUNTS_KEY) === '1') setHideAmounts(true);
    } catch (e) {}
    if (headerHideAmountsBtn) {
      headerHideAmountsBtn.addEventListener('click', () => {
        const next = !document.body.classList.contains('hide-amounts-mode');
        setHideAmounts(next);
        showToast(next ? 'Amounts hidden' : 'Amounts visible', false);
      });
    }

    // =========================================================================
    // V2 CRITIQUE & IMPROVEMENT FEATURES (MizanExtras Integration)
    // =========================================================================
    function syncLanguageButtons() {
      const curLang = window.MizanExtras ? window.MizanExtras.getLang() : 'en';
      document.querySelectorAll('.lang-choice-btn').forEach((btn) => {
        const active = (btn.dataset.langChoice || btn.dataset.lang) === curLang;
        btn.className = active
          ? 'lang-choice-btn flex-1 py-2 rounded-xl border text-xs font-bold bg-[#0d6e52] text-white border-[#0d6e52]'
          : 'lang-choice-btn flex-1 py-2 rounded-xl border text-xs font-bold bg-slate-50 text-slate-700 border-slate-200';
      });
      setHideAmounts(document.body.classList.contains('hide-amounts-mode'));
    }

    document.querySelectorAll('.lang-choice-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (window.MizanExtras && window.MizanExtras.applyLanguage) {
          window.MizanExtras.applyLanguage(btn.dataset.langChoice || btn.dataset.lang || 'en');
        }
        syncLanguageButtons();
        render();
      });
    });
    if (window.MizanExtras && window.MizanExtras.applyLanguage) {
      window.MizanExtras.applyLanguage(window.MizanExtras.getLang());
      syncLanguageButtons();
    }

    // --- Sample Data & Demo Banner ---
    function loadSampleDemoData(baseCode = getBaseCurrency(), remitCode = getRemitMeta().code, shouldSaveAndRender = true) {
      if (!window.MizanExtras || !window.MizanExtras.buildSampleDataset) return;
      const demo = window.MizanExtras.buildSampleDataset(baseCode, remitCode, getTodayISO());
      state.incomes = demo.incomes;
      state.expenses = demo.expenses;
      state.savingsTransfers = demo.savingsTransfers;
      state.recurringBills = demo.recurringBills;
      state.savingsGoals = demo.savingsGoals;
      state.pkTransfers = demo.pkTransfers;
      state.isDemoData = true;
      if (shouldSaveAndRender) {
        saveState();
        render();
        showToast('Sample data loaded! Tap "Clear & Start Fresh" whenever ready.', false);
      }
    }

    function clearSampleDemoData() {
      if (!window.confirm('Clear all sample entries and start with a clean slate?')) return;
      state.incomes = [];
      state.expenses = [];
      state.savingsTransfers = [];
      state.recurringBills = [];
      state.savingsGoals = [];
      state.pkTransfers = [];
      state.ccPayments = [];
      state.goldHoldings = [];
      state.investments = [];
      state.stockSales = [];
      state.tradeLog = [];
      state.otherInvestments = [];
      state.loansGiven = [];
      state.loansReceived = [];
      state.zakatPayments = [];
      state.isDemoData = false;
      saveState();
      render();
      showToast('Started fresh with empty accounts!', false);
    }

    const emptyLoadDemoBtn = document.getElementById('empty-load-demo-btn');
    if (emptyLoadDemoBtn) {
      emptyLoadDemoBtn.addEventListener('click', () => loadSampleDemoData());
    }
    const clearDemoBtn = document.getElementById('clear-demo-btn');
    if (clearDemoBtn) {
      clearDemoBtn.addEventListener('click', clearSampleDemoData);
    }

    // --- Recurring Bills & Reminders ---
    function renderRecurringBills() {
      const bills = Array.isArray(state.recurringBills) ? state.recurringBills : [];
      const curCycle = getSalaryCycleForDate(getTodayISO());
      const unpaid = bills.filter((b) => b.lastPaidCycleId !== curCycle.id);

      const upBanner = document.getElementById('upcoming-bills-banner');
      const upCount = document.getElementById('upcoming-bills-count');
      const upMini = document.getElementById('upcoming-bills-mini-list');
      if (upBanner && upCount && upMini) {
        if (unpaid.length === 0) {
          upBanner.classList.add('hidden');
          upMini.innerHTML = '';
        } else {
          upBanner.classList.remove('hidden');
          const totalUnpaid = unpaid.reduce((s, b) => s + Number(b.amount || 0), 0);
          upCount.textContent = `${unpaid.length} due • ${formatQAR(totalUnpaid, 0)}`;
          upMini.innerHTML = '';
          unpaid.slice(0, 3).forEach((b) => {
            const row = document.createElement('div');
            row.className = 'flex items-center justify-between text-xs py-1';
            const left = document.createElement('span');
            left.className = 'text-amber-950 font-semibold truncate';
            left.textContent = `${b.name} (Day ${b.dueDay})`;
            const right = document.createElement('div');
            right.className = 'flex items-center gap-2 shrink-0';
            const amt = document.createElement('span');
            amt.className = 'font-bold text-amber-900 tabular-nums';
            amt.textContent = formatQAR(b.amount, 0);
            const payBtn = document.createElement('button');
            payBtn.type = 'button';
            payBtn.className = 'px-2 py-0.5 rounded-lg bg-amber-600 text-white text-xs font-bold';
            payBtn.textContent = 'Pay';
            payBtn.addEventListener('click', () => markRecurringBillPaid(b.id));
            right.appendChild(amt);
            right.appendChild(payBtn);
            row.appendChild(left);
            row.appendChild(right);
            upMini.appendChild(row);
          });
        }
      }

      const listEl = document.getElementById('recurring-bills-list');
      const emptyEl = document.getElementById('bills-empty');
      if (!listEl || !emptyEl) return;
      if (bills.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }
      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      listEl.innerHTML = '';

      bills.slice().sort((a, b) => (a.dueDay || 1) - (b.dueDay || 1)).forEach((bill) => {
        const isPaid = bill.lastPaidCycleId === curCycle.id;
        const li = document.createElement('li');
        li.className = 'py-2.5 flex flex-wrap items-center justify-between gap-2';

        const left = document.createElement('div');
        left.className = 'min-w-0';
        const title = document.createElement('p');
        title.className = 'text-xs font-bold text-slate-900 truncate';
        title.textContent = bill.name;
        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500';
        sub.textContent = `Day ${bill.dueDay} • ${formatQAR(bill.amount)} • ${bill.account === 'credit' ? 'Credit Card' : (bill.account === 'savings' ? 'Savings' : 'Salary')}`;
        left.appendChild(title);
        left.appendChild(sub);

        const right = document.createElement('div');
        right.className = 'flex items-center gap-1.5 shrink-0';

        const calBtn = document.createElement('button');
        calBtn.type = 'button';
        calBtn.className = 'px-2 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold';
        calBtn.textContent = 'Calendar';
        calBtn.addEventListener('click', () => {
          if (window.MizanExtras && window.MizanExtras.downloadBillCalendarReminder) {
            window.MizanExtras.downloadBillCalendarReminder(bill, getBaseCurrency());
            showToast('Calendar reminder (.ics) downloaded!', false);
          }
        });

        const statusBtn = document.createElement('button');
        statusBtn.type = 'button';
        statusBtn.className = isPaid
          ? 'px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold'
          : 'px-2.5 py-1 rounded-lg bg-[#0d6e52] text-white text-xs font-bold';
        statusBtn.textContent = isPaid ? 'Paid' : 'Mark Paid';
        if (!isPaid) statusBtn.addEventListener('click', () => markRecurringBillPaid(bill.id));

        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 text-xs font-bold';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => deleteItem('recurringBills', bill.id));

        right.appendChild(calBtn);
        right.appendChild(statusBtn);
        right.appendChild(delBtn);
        li.appendChild(left);
        li.appendChild(right);
        listEl.appendChild(li);
      });
    }

    function markRecurringBillPaid(billId) {
      const bill = (state.recurringBills || []).find((b) => b.id === billId);
      if (!bill) return;
      const curCycle = getSalaryCycleForDate(getTodayISO());
      bill.lastPaidCycleId = curCycle.id;
      addExpense({
        label: `${bill.name} (Bill)`,
        amountQAR: Number(bill.amount),
        category: bill.category || 'Bills & Subscriptions',
        paymentMethod: bill.account || 'debit',
        source: 'bill',
        dateISO: getTodayISO()
      });
    }

    const recurringBillForm = document.getElementById('recurring-bill-form');
    if (recurringBillForm) {
      recurringBillForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = document.getElementById('bill-name-input');
        const amtEl = document.getElementById('bill-amount-input');
        const dayEl = document.getElementById('bill-due-day-input');
        const accEl = document.getElementById('bill-account-select');
        const errEl = document.getElementById('bill-error');
        const name = (nameEl && nameEl.value.trim()) || '';
        const amt = parseNum(amtEl && amtEl.value);
        const dueDay = Math.min(31, Math.max(1, parseInt(dayEl && dayEl.value, 10) || 1));
        if (!name || Number.isNaN(amt) || amt <= 0) {
          if (errEl) {
            errEl.textContent = 'Enter a bill name and valid amount.';
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        if (!Array.isArray(state.recurringBills)) state.recurringBills = [];
        state.recurringBills.push({
          id: Date.now() + Math.random(),
          name,
          amount: Number(amt.toFixed(2)),
          dueDay,
          account: (accEl && accEl.value) || 'debit',
          category: 'Bills & Subscriptions',
          lastPaidCycleId: ''
        });
        if (nameEl) nameEl.value = '';
        if (amtEl) amtEl.value = '';
        saveState();
        render();
        showToast(`Bill "${name}" saved (Due day ${dueDay})`, false);
      });
    }

    const enableBillNotifsBtn = document.getElementById('enable-bill-notifs-btn');
    if (enableBillNotifsBtn) {
      enableBillNotifsBtn.addEventListener('click', async () => {
        if (!('Notification' in window)) {
          showToast('Use the Calendar button on each bill to set reminders on iOS.', false);
          return;
        }
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          showToast('Bill reminders enabled!', false);
          const curCyc = getSalaryCycleForDate(getTodayISO());
          const dueCount = (state.recurringBills || []).filter((b) => b.lastPaidCycleId !== curCyc.id).length;
          if (dueCount > 0) {
            try { new Notification('Mizan Wealth', { body: `You have ${dueCount} recurring bill(s) due this pay period.` }); } catch (e) {}
          }
        } else {
          showToast('Notifications blocked. You can still use Calendar (.ics) export.', false);
        }
      });
    }

    // --- Savings Goals (Account-Linked) ---
    let contributingGoalId = null;

    function applyGoalFunding(goal, amount, source, dateISO) {
      const amt = Number(Number(amount || 0).toFixed(2));
      if (!goal || Number.isNaN(amt) || amt <= 0) return;
      const dISO = (dateISO && /^\d{4}-\d{2}-\d{2}$/.test(dateISO)) ? dateISO : getTodayISO();
      const src = ['salary', 'savings', 'external'].includes(source) ? source : 'salary';
      goal.saved = Number((Number(goal.saved || 0) + amt).toFixed(2));
      if (src === 'salary') {
        goal.fromSalary = Number((Number(goal.fromSalary || 0) + amt).toFixed(2));
        if (!Array.isArray(state.savingsTransfers)) state.savingsTransfers = [];
        state.savingsTransfers.unshift({
          id: Date.now() + Math.random(),
          goalId: goal.id,
          label: `Goal: ${goal.name}`,
          amount: amt,
          deductFromSalary: true,
          dateISO: dISO,
          date: formatShortDate(dISO)
        });
      } else if (src === 'savings') {
        goal.fromSavings = Number((Number(goal.fromSavings || 0) + amt).toFixed(2));
      } else {
        goal.fromExternal = Number((Number(goal.fromExternal || 0) + amt).toFixed(2));
      }
    }

    function openGoalContributeModal(goal) {
      if (!goal) return;
      contributingGoalId = goal.id;
      const sumEl = document.getElementById('goal-contrib-summary');
      const amtEl = document.getElementById('goal-contrib-amount');
      const srcEl = document.getElementById('goal-contrib-source');
      const dtEl = document.getElementById('goal-contrib-date');
      const errEl = document.getElementById('goal-contrib-error');
      const titleEl = document.getElementById('goal-contrib-title');
      if (titleEl) titleEl.textContent = `Add to "${goal.name}"`;
      if (sumEl) {
        const rem = Math.max(0, Number(goal.target || 0) - Number(goal.saved || 0));
        sumEl.textContent = `Saved: ${formatQAR(goal.saved, 0)} / ${formatQAR(goal.target, 0)} • Remaining: ${formatQAR(rem, 0)}`;
      }
      if (amtEl) amtEl.value = '';
      if (srcEl) srcEl.value = ['salary', 'savings', 'external'].includes(goal.defaultSource) ? goal.defaultSource : 'salary';
      if (dtEl) dtEl.value = getTodayISO();
      if (errEl) errEl.classList.add('hidden');
      updateGoalContribImpactHint();
      openAppWindow('win-goal-contribute');
    }

    function updateGoalContribImpactHint() {
      const srcEl = document.getElementById('goal-contrib-source');
      const amtEl = document.getElementById('goal-contrib-amount');
      const hintEl = document.getElementById('goal-contrib-impact');
      if (!srcEl || !hintEl) return;
      const src = srcEl.value;
      const val = parseNum(amtEl ? amtEl.value : '');
      const amtTxt = (!Number.isNaN(val) && val > 0) ? formatQAR(val) : 'amount';
      if (src === 'salary') {
        hintEl.textContent = `Deducts ${amtTxt} from Salary Left and adds it to Cash Savings (reserved for this goal).`;
        hintEl.className = 'text-xs text-emerald-700 font-medium mt-2';
      } else if (src === 'savings') {
        hintEl.textContent = `Earmarks ${amtTxt} already sitting in Cash Savings (Salary Left stays unchanged).`;
        hintEl.className = 'text-xs text-sky-700 font-medium mt-2';
      } else {
        hintEl.textContent = `Tracks ${amtTxt} toward this goal without changing Salary or Cash Savings.`;
        hintEl.className = 'text-xs text-slate-600 font-medium mt-2';
      }
    }

    const goalContribForm = document.getElementById('goal-contrib-form');
    const goalContribSrcEl = document.getElementById('goal-contrib-source');
    const goalContribAmtEl = document.getElementById('goal-contrib-amount');
    if (goalContribSrcEl) goalContribSrcEl.addEventListener('change', updateGoalContribImpactHint);
    if (goalContribAmtEl) goalContribAmtEl.addEventListener('input', updateGoalContribImpactHint);
    if (goalContribForm) {
      goalContribForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const goal = (state.savingsGoals || []).find((g) => g.id === contributingGoalId);
        const amtEl = document.getElementById('goal-contrib-amount');
        const srcEl = document.getElementById('goal-contrib-source');
        const dtEl = document.getElementById('goal-contrib-date');
        const errEl = document.getElementById('goal-contrib-error');
        const amt = parseNum(amtEl ? amtEl.value : '');
        if (!goal || Number.isNaN(amt) || amt <= 0) {
          if (errEl) {
            errEl.textContent = `Enter a valid amount in ${getBaseCurrency()}.`;
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        const src = srcEl ? srcEl.value : 'salary';
        const dISO = (dtEl && dtEl.value) || getTodayISO();
        applyGoalFunding(goal, amt, src, dISO);
        saveState();
        render();
        closeAppWindow('win-goal-contribute');
        const msgSrc = src === 'salary' ? 'from Salary → Cash Savings' : (src === 'savings' ? 'earmarked from Cash Savings' : 'tracked externally');
        showToast(`Added ${formatQAR(amt)} to "${goal.name}" (${msgSrc})`, false);
      });
    }

    function renderSavingsGoals() {
      const goals = Array.isArray(state.savingsGoals) ? state.savingsGoals : [];
      const previewEl = document.getElementById('home-goals-preview');
      const barsEl = document.getElementById('home-goals-bars');
      if (previewEl && barsEl) {
        if (goals.length === 0) {
          previewEl.classList.add('hidden');
          barsEl.innerHTML = '';
        } else {
          previewEl.classList.remove('hidden');
          barsEl.innerHTML = '';
          goals.slice(0, 3).forEach((g) => {
            const pct = g.target > 0 ? Math.min(100, Math.round((g.saved / g.target) * 100)) : 0;
            const row = document.createElement('div');
            row.innerHTML = `
              <div class="flex justify-between text-xs mb-1">
                <span class="font-semibold text-slate-800 truncate">${g.name}</span>
                <span class="font-bold text-[#0d6e52] tabular-nums shrink-0">${formatQAR(g.saved, 0)} / ${formatQAR(g.target, 0)} (${pct}%)</span>
              </div>
              <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                <div class="h-full bg-[#0d6e52] rounded-full" style="width:${pct}%"></div>
              </div>
            `;
            barsEl.appendChild(row);
          });
        }
      }

      const listEl = document.getElementById('goals-list');
      const emptyEl = document.getElementById('goals-empty');
      if (!listEl || !emptyEl) return;
      if (goals.length === 0) {
        emptyEl.classList.remove('hidden');
        listEl.classList.add('hidden');
        listEl.innerHTML = '';
        return;
      }
      emptyEl.classList.add('hidden');
      listEl.classList.remove('hidden');
      listEl.innerHTML = '';

      goals.forEach((goal) => {
        const pct = goal.target > 0 ? Math.min(100, Math.round((goal.saved / goal.target) * 100)) : 0;
        const li = document.createElement('li');
        li.className = 'py-2.5 space-y-1.5';

        const top = document.createElement('div');
        top.className = 'flex items-center justify-between gap-2';
        const left = document.createElement('div');
        left.className = 'min-w-0';
        const title = document.createElement('p');
        title.className = 'text-xs font-bold text-slate-900 truncate';
        title.textContent = goal.name;
        const sub = document.createElement('p');
        sub.className = 'text-xs text-slate-500 tabular-nums';
        const srcParts = [];
        if (Number(goal.fromSalary || 0) > 0) srcParts.push(`Salary→Sav ${formatQAR(goal.fromSalary, 0)}`);
        if (Number(goal.fromSavings || 0) > 0) srcParts.push(`Cash Sav ${formatQAR(goal.fromSavings, 0)}`);
        if (Number(goal.fromExternal || 0) > 0) srcParts.push(`External ${formatQAR(goal.fromExternal, 0)}`);
        const srcStr = srcParts.length > 0
          ? ` • ${srcParts.join(' + ')}`
          : (goal.defaultSource === 'salary' ? ' • Account: Salary→Savings' : (goal.defaultSource === 'savings' ? ' • Account: Cash Savings' : ''));
        sub.textContent = `${formatQAR(goal.saved, 0)} of ${formatQAR(goal.target, 0)} (${pct}%)${goal.targetDate ? ' • Target ' + formatShortDate(goal.targetDate) : ''}${srcStr}`;
        left.appendChild(title);
        left.appendChild(sub);

        const right = document.createElement('div');
        right.className = 'flex items-center gap-1.5 shrink-0';
        const addBtn = document.createElement('button');
        addBtn.type = 'button';
        addBtn.className = 'px-2.5 py-1 rounded-lg bg-emerald-50 text-[#0d6e52] text-xs font-bold';
        addBtn.textContent = '+ Add';
        addBtn.addEventListener('click', () => openGoalContributeModal(goal));
        const delBtn = document.createElement('button');
        delBtn.type = 'button';
        delBtn.setAttribute('aria-label', `Delete goal ${goal.name}`);
        delBtn.className = 'w-6 h-6 rounded-full text-slate-500 hover:text-rose-500 text-xs font-bold';
        delBtn.textContent = '×';
        delBtn.addEventListener('click', () => deleteItem('savingsGoals', goal.id));
        right.appendChild(addBtn);
        right.appendChild(delBtn);
        top.appendChild(left);
        top.appendChild(right);

        const barWrap = document.createElement('div');
        barWrap.className = 'w-full h-2 bg-slate-100 rounded-full overflow-hidden';
        const bar = document.createElement('div');
        bar.className = 'h-full bg-[#0d6e52] rounded-full';
        bar.style.width = `${pct}%`;
        barWrap.appendChild(bar);

        li.appendChild(top);
        li.appendChild(barWrap);
        listEl.appendChild(li);
      });
    }

    const goalForm = document.getElementById('goal-form');
    if (goalForm) {
      goalForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const nameEl = document.getElementById('goal-name-input');
        const targetEl = document.getElementById('goal-target-input');
        const savedEl = document.getElementById('goal-saved-input');
        const dateEl = document.getElementById('goal-date-input');
        const srcEl = document.getElementById('goal-source-select');
        const errEl = document.getElementById('goal-error');
        const name = (nameEl && nameEl.value.trim()) || '';
        const target = parseNum(targetEl && targetEl.value);
        const saved = Math.max(0, parseNum(savedEl && savedEl.value) || 0);
        const defaultSource = srcEl ? srcEl.value : 'salary';
        if (!name || Number.isNaN(target) || target <= 0) {
          if (errEl) {
            errEl.textContent = 'Enter a goal name and valid target amount.';
            errEl.classList.remove('hidden');
          }
          return;
        }
        if (errEl) errEl.classList.add('hidden');
        if (!Array.isArray(state.savingsGoals)) state.savingsGoals = [];
        const newGoal = {
          id: Date.now() + Math.random(),
          name,
          target: Number(target.toFixed(2)),
          saved: 0,
          defaultSource,
          fromSalary: 0,
          fromSavings: 0,
          fromExternal: 0,
          targetDate: (dateEl && dateEl.value) || ''
        };
        if (saved > 0) {
          applyGoalFunding(newGoal, saved, defaultSource, getTodayISO());
        }
        state.savingsGoals.push(newGoal);
        if (nameEl) nameEl.value = '';
        if (targetEl) targetEl.value = '';
        if (savedEl) savedEl.value = '';
        saveState();
        render();
        showToast(`Goal "${name}" created!`, false);
      });
    }

    // --- Charts: Month-over-Month Bar Chart & Net Worth Trend ---
    function renderMomBarChart() {
      const container = document.getElementById('mom-bar-chart');
      if (!container) return;
      const curId = getSalaryCycleForDate(getTodayISO()).id;
      const [cy, cm] = curId.split('-').map(Number);
      const cycles = [];
      for (let i = 4; i >= 0; i--) {
        let m = cm - i;
        let y = cy;
        while (m <= 0) { m += 12; y -= 1; }
        const cid = `${y}-${String(m).padStart(2, '0')}`;
        const cyc = getSalaryCycleById(cid);
        const inc = state.incomes.filter((x) => getSalaryCycleForDate(x.dateISO).id === cid).reduce((s, x) => s + Number(x.amount || 0), 0);
        const exp = state.expenses.filter((x) => getSalaryCycleForDate(x.dateISO).id === cid).reduce((s, x) => s + Number(x.amount || 0), 0);
        const sav = state.savingsTransfers.filter((x) => x.deductFromSalary !== false && getSalaryCycleForDate(x.dateISO).id === cid).reduce((s, x) => s + Number(x.amount || 0), 0);
        cycles.push({ label: cyc.label.split('–')[0].trim(), inc, exp, sav });
      }
      const maxVal = Math.max(100, ...cycles.map((c) => Math.max(c.inc, c.exp, c.sav)));
      const w = 320;
      const h = 128;
      const chartH = 92;
      const groupW = w / cycles.length;
      const barsSvg = cycles.map((c, idx) => {
        const x0 = idx * groupW + 10;
        const bw = 12;
        const hInc = Math.max(2, Math.round((c.inc / maxVal) * chartH));
        const hExp = Math.max(2, Math.round((c.exp / maxVal) * chartH));
        const hSav = Math.max(2, Math.round((c.sav / maxVal) * chartH));
        return `
          <rect x="${x0}" y="${chartH - hInc}" width="${bw}" height="${hInc}" rx="3" fill="#0d6e52" />
          <rect x="${x0 + bw + 3}" y="${chartH - hExp}" width="${bw}" height="${hExp}" rx="3" fill="#e11d48" />
          <rect x="${x0 + (bw + 3) * 2}" y="${chartH - hSav}" width="${bw}" height="${hSav}" rx="3" fill="#0284c7" />
          <text x="${x0 + 20}" y="${h - 6}" text-anchor="middle" font-size="11" fill="#475569">${c.label}</text>
        `;
      }).join('');
      container.innerHTML = `
        <svg viewBox="0 0 ${w} ${h}" class="w-full h-32 overflow-visible" role="img" aria-label="Month over month income spent and saved">
          <line x1="0" y1="${chartH}" x2="${w}" y2="${chartH}" stroke="#e2e8f0" stroke-width="1" />
          ${barsSvg}
        </svg>
        <div class="flex items-center justify-center gap-4 text-xs font-semibold text-slate-600 mt-1">
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-[#0d6e52] inline-block"></span>Earned</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-rose-600 inline-block"></span>Spent</span>
          <span class="flex items-center gap-1"><span class="w-2.5 h-2.5 rounded-sm bg-sky-600 inline-block"></span>Saved</span>
        </div>
      `;
      const momTableWrap = document.getElementById('mom-table-wrap');
      if (momTableWrap && window.MizanFeatures && window.MizanFeatures.buildChartTableHtml) {
        momTableWrap.innerHTML = window.MizanFeatures.buildChartTableHtml({
          caption: 'Last 5 pay periods earned, spent, and saved',
          headers: ['Period', 'Earned', 'Spent', 'Saved'],
          rows: cycles.map((c) => [c.label, formatQAR(c.inc, 0), formatQAR(c.exp, 0), formatQAR(c.sav, 0)])
        });
      }
    }

    function recordAndRenderNetWorthTrend(currentNetWorth) {
      const container = document.getElementById('nw-trend-chart');
      if (!container) return;
      let hist = [];
      try {
        const raw = localStorage.getItem(NW_HISTORY_KEY);
        if (raw) hist = JSON.parse(raw) || [];
      } catch (e) {}
      const cid = getSalaryCycleForDate(getTodayISO()).id;
      const existing = hist.find((p) => p.cycle === cid);
      const rounded = Math.round(Number(currentNetWorth || 0));
      if (existing) existing.value = rounded;
      else hist.push({ cycle: cid, value: rounded });
      hist = hist.slice(-12);
      try { localStorage.setItem(NW_HISTORY_KEY, JSON.stringify(hist)); } catch (e) {}

      const nwTableWrap = document.getElementById('nw-table-wrap');
      if (nwTableWrap && window.MizanFeatures && window.MizanFeatures.buildChartTableHtml) {
        nwTableWrap.innerHTML = window.MizanFeatures.buildChartTableHtml({
          caption: 'Net worth history by pay period',
          headers: ['Pay Period', 'Net Worth'],
          rows: hist.map((p) => [p.cycle, formatQAR(p.value, 0)])
        });
      }

      if (hist.length < 2) {
        container.innerHTML = `<p class="text-xs text-slate-600">Net worth trend builds automatically each pay period (currently ${formatQAR(rounded, 0)}).</p>`;
        return;
      }
      const minV = Math.min(...hist.map((p) => p.value));
      const maxV = Math.max(...hist.map((p) => p.value));
      const span = Math.max(1, maxV - minV);
      const w = 320;
      const h = 84;
      const pts = hist.map((p, i) => {
        const x = Math.round((i / (hist.length - 1)) * (w - 20) + 10);
        const y = Math.round(h - 18 - ((p.value - minV) / span) * (h - 32));
        return { x, y, label: p.cycle.slice(2) };
      });
      const poly = pts.map((p) => `${p.x},${p.y}`).join(' ');
      const dots = pts.map((p) => `<circle cx="${p.x}" cy="${p.y}" r="3" fill="#0d6e52" />`).join('');
      container.innerHTML = `
        <p class="text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">Net Worth Trend (${hist.length} periods)</p>
        <svg viewBox="0 0 ${w} ${h}" class="w-full h-20 overflow-visible" role="img" aria-label="Net worth trend">
          <polyline fill="none" stroke="#0d6e52" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${poly}" />
          ${dots}
          <text x="${pts[0].x}" y="${h - 2}" font-size="11" fill="#475569">${pts[0].label}</text>
          <text x="${pts[pts.length - 1].x}" y="${h - 2}" text-anchor="end" font-size="11" fill="#0d6e52" font-weight="bold">${formatQAR(hist[hist.length - 1].value, 0)}</text>
        </svg>
      `;
    }

    // --- Remittance Exchange House Spread & 30-Day History ---
    function renderRemitInsights() {
      const base = getBaseCurrency();
      const rCode = getRemitMeta().code;
      const midEl = document.getElementById('remit-midmarket-rate');
      const exIn = document.getElementById('remit-exhouse-input');
      const spreadNoteEl = document.getElementById('remit-spread-note');
      const statsEl = document.getElementById('remit-history-stats');
      const badgeEl = document.getElementById('remit-best-time-badge');

      if (!rCode || rCode === 'NONE') {
        if (midEl) midEl.textContent = '--';
        if (spreadNoteEl) spreadNoteEl.textContent = 'Select a Home Country in Settings to compare remittance rates.';
        if (statsEl) statsEl.textContent = '';
        return;
      }
      const perUnit = fxToQar[rCode] || 0.0129;
      const remitPerBase = perUnit > 0 ? Number((1 / perUnit).toFixed(4)) : 0;
      if (midEl) midEl.textContent = `1 ${base} = ${remitPerBase} ${rCode}`;

      if (exIn && !exIn.value) {
        try {
          const savedOffer = localStorage.getItem(`${EXHOUSE_OFFER_KEY}_${base}_${rCode}`);
          if (savedOffer) exIn.value = savedOffer;
        } catch (e) {}
      }
      const offer = parseNum(exIn && exIn.value);
      if (spreadNoteEl) {
        if (!Number.isNaN(offer) && offer > 0 && remitPerBase > 0) {
          const diffPct = (((remitPerBase - offer) / remitPerBase) * 100);
          spreadNoteEl.textContent = diffPct > 0
            ? `Exchange house markup: ${diffPct.toFixed(2)}% below mid-market`
            : `Exchange house beats mid-market by ${Math.abs(diffPct).toFixed(2)}%`;
        } else {
          spreadNoteEl.textContent = `Enter an exchange house rate to check its % markup vs live rate (${getRatesTimestampText()}).`;
        }
      }
      if (window.MizanExtras && window.MizanExtras.getFxHistoryStats) {
        const stats = window.MizanExtras.getFxHistoryStats(base, rCode, remitPerBase);
        if (stats && statsEl) {
          statsEl.textContent = `30d High: ${stats.high.toFixed(2)} • Avg: ${stats.avg.toFixed(2)} • Low: ${stats.low.toFixed(2)} (${stats.count}d tracked)`;
          if (badgeEl) {
            const isNearPeak = stats.count >= 2 && remitPerBase >= stats.avg;
            badgeEl.textContent = isNearPeak ? 'Good rate vs 30d avg' : 'Below 30d avg';
            badgeEl.className = isNearPeak
              ? 'text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800'
              : 'text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800';
          }
        }
      }
    }

    const remitExhouseInput = document.getElementById('remit-exhouse-input');
    if (remitExhouseInput) {
      remitExhouseInput.addEventListener('input', () => {
        const base = getBaseCurrency();
        const rCode = getRemitMeta().code;
        try { localStorage.setItem(`${EXHOUSE_OFFER_KEY}_${base}_${rCode}`, remitExhouseInput.value); } catch (e) {}
        renderRemitInsights();
      });
    }

    // --- Manual Rates Modal ---
    function prefillManualRatesForm() {
      const base = getBaseCurrency();
      const rCode = getRemitMeta().code;
      const gIn = document.getElementById('mr-gold24-input');
      const sIn = document.getElementById('mr-silver-input');
      const uIn = document.getElementById('mr-usd-input');
      const rIn = document.getElementById('mr-remit-input');
      if (gIn) gIn.value = fmtInputNum(getGold24kRatePerGramBase(), 2);
      if (sIn) sIn.value = fmtInputNum(getSilverRatePerGramBase(), 2);
      if (uIn) uIn.value = fmtInputNum(fxToQar.USD || getBaseMeta().usdRate, 4);
      if (rIn) {
        const curRate = (rCode !== 'NONE' && fxToQar[rCode] > 0) ? (1 / fxToQar[rCode]) : 77.5;
        rIn.value = fmtInputNum(curRate, 2);
      }
    }

    const manualRatesForm = document.getElementById('manual-rates-form');
    if (manualRatesForm) {
      manualRatesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const base = getBaseCurrency();
        const store = getManualRatesStore();
        const gVal = parseNum(document.getElementById('mr-gold24-input')?.value);
        const sVal = parseNum(document.getElementById('mr-silver-input')?.value);
        const uVal = parseNum(document.getElementById('mr-usd-input')?.value);
        const rVal = parseNum(document.getElementById('mr-remit-input')?.value);
        store[base] = {
          gold24: gVal > 0 ? gVal : null,
          silver: sVal > 0 ? sVal : null,
          usd: uVal > 0 ? uVal : null,
          remitRate: rVal > 0 ? rVal : null
        };
        try { localStorage.setItem(MANUAL_RATES_KEY, JSON.stringify(store)); } catch (err) {}
        applyManualRatesToRuntime();
        updateRatesUpdatedLabels();
        render();
        if (typeof calculateHanafiZakat === 'function') calculateHanafiZakat();
        closeAppWindow('win-manual-rates');
        showToast(`Manual ${base} rates saved!`, false);
      });
    }

    const mrResetLiveBtn = document.getElementById('mr-reset-live-btn');
    if (mrResetLiveBtn) {
      mrResetLiveBtn.addEventListener('click', () => {
        const base = getBaseCurrency();
        const store = getManualRatesStore();
        delete store[base];
        try { localStorage.setItem(MANUAL_RATES_KEY, JSON.stringify(store)); } catch (err) {}
        closeAppWindow('win-manual-rates');
        fetchLiveFxRates(true);
        fetchLiveGoldPrice(true);
        showToast('Reverted to live FX and metal prices', false);
      });
    }

    // --- Encrypted Backup Download ---
    const downloadEncryptedBtn = document.getElementById('download-encrypted-btn');
    if (downloadEncryptedBtn) {
      downloadEncryptedBtn.addEventListener('click', async () => {
        if (!window.MizanExtras || !window.MizanExtras.encryptBackupPayload) {
          showBackupStatus(false, 'Encrypted backup unavailable in this browser.');
          return;
        }
        const pwd = (window.MizanFeatures && window.MizanFeatures.askInputDialog)
          ? await window.MizanFeatures.askInputDialog({
              title: 'Encrypt Backup File',
              message: 'Create a password to encrypt this AES-256-GCM backup (remember it — it cannot be recovered):',
              label: 'Encryption Password (min 4 characters)',
              inputType: 'password',
              placeholder: 'Enter password',
              confirmText: 'Create Encrypted Backup'
            })
          : window.prompt('Create a password to encrypt this backup (remember it — it cannot be recovered):');
        if (!pwd || pwd.length < 4) {
          showBackupStatus(false, 'Cancelled — choose a password of at least 4 characters.');
          return;
        }
        try {
          const env = await window.MizanExtras.encryptBackupPayload({
            app: BRAND_CONFIG.name,
            version: 6,
            exportedAt: new Date().toISOString(),
            state
          }, pwd);
          const blob = new Blob([JSON.stringify(env, null, 2)], { type: 'application/json' });
          const url = URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `MizanWealth_Encrypted_${getBaseCurrency()}_${getTodayISO()}.mizan.json`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          setTimeout(() => URL.revokeObjectURL(url), 1000);
          recordBackupEvent('Encrypted Backup');
          showToast('Encrypted backup downloaded!', false);
          showBackupStatus(true, 'Encrypted AES-256-GCM backup saved.');
        } catch (err) {
          showBackupStatus(false, 'Could not encrypt backup in this browser.');
        }
      });
    }

    // --- Screen Lock Privacy Shield (PIN + Optional WebAuthn Biometric) ---
    function syncBiometricUI() {
      const row = document.getElementById('biometric-setup-row');
      const status = document.getElementById('biometric-status-text');
      const btn = document.getElementById('toggle-biometric-btn');
      const unlockBtn = document.getElementById('biometric-unlock-btn');
      const helpNote = document.getElementById('biometric-help-note');
      const supported = Boolean(window.MizanExtras && window.MizanExtras.isBiometricSupported && window.MizanExtras.isBiometricSupported());
      const enabled = Boolean(window.MizanExtras && window.MizanExtras.hasBiometricLock && window.MizanExtras.hasBiometricLock());
      if (row) {
        row.classList.toggle('hidden', !supported);
        row.classList.toggle('flex', supported);
      }
      if (status) status.textContent = enabled ? 'Device Biometric (WebAuthn): Active' : 'Device Biometric (WebAuthn): Off';
      if (btn) btn.textContent = enabled ? 'Disable Biometric' : 'Enable Biometric';
      if (unlockBtn) unlockBtn.classList.toggle('hidden', !(supported && enabled));
      if (helpNote && !supported) {
        helpNote.textContent = 'Face ID / Passkey (WebAuthn) requires Safari over HTTPS and is blocked by iOS inside sideloaded/Capacitor WebView apps. Use the 4-digit PIN lock above instead.';
        helpNote.classList.remove('hidden');
      } else if (helpNote && supported && enabled) {
        helpNote.classList.add('hidden');
      }
    }

    const toggleBioBtn = document.getElementById('toggle-biometric-btn');
    if (toggleBioBtn) {
      toggleBioBtn.addEventListener('click', async () => {
        if (!window.MizanExtras) return;
        const helpNote = document.getElementById('biometric-help-note');
        if (window.MizanExtras.hasBiometricLock()) {
          window.MizanExtras.clearBiometricLock();
          if (helpNote) helpNote.classList.add('hidden');
          syncBiometricUI();
          showToast('Biometric unlock disabled', false);
        } else {
          try {
            await window.MizanExtras.registerBiometricLock();
            if (helpNote) helpNote.classList.add('hidden');
            syncBiometricUI();
            showToast('Biometric screen lock enabled!', false);
          } catch (err) {
            const msg = (err && err.message) || 'Biometric setup unavailable here — use the 4-digit PIN lock.';
            if (helpNote) {
              helpNote.textContent = msg;
              helpNote.classList.remove('hidden');
            }
            showToast(msg, false);
          }
        }
      });
    }

    const bioUnlockBtn = document.getElementById('biometric-unlock-btn');
    if (bioUnlockBtn) {
      bioUnlockBtn.addEventListener('click', async () => {
        if (!window.MizanExtras || !window.MizanExtras.verifyBiometricLock) return;
        try {
          const ok = await window.MizanExtras.verifyBiometricLock();
          if (ok) {
            const ov = document.getElementById('pin-lock-overlay');
            if (ov) {
              ov.classList.add('hidden');
              ov.classList.remove('flex');
            }
          }
        } catch (err) {
          showToast('Biometric check failed — enter your PIN', false);
        }
      });
    }
    syncBiometricUI();

    function syncPinStatusUI() {
      let hasPin = false;
      try { hasPin = Boolean(localStorage.getItem(PIN_HASH_KEY)); } catch (e) {}
      const statusEl = document.getElementById('pin-status-text');
      const toggleBtn = document.getElementById('toggle-pin-setup-btn');
      const lockHeaderBtn = document.getElementById('header-lock-btn');
      if (statusEl) statusEl.textContent = hasPin ? 'Active — UI screen lock enabled' : 'Off — casual UI privacy screen';
      if (toggleBtn) toggleBtn.textContent = hasPin ? 'Disable PIN' : 'Set PIN';
      if (lockHeaderBtn) lockHeaderBtn.classList.toggle('hidden', !hasPin);
    }

    function showPinLockOverlay() {
      const ov = document.getElementById('pin-lock-overlay');
      const err = document.getElementById('pin-unlock-error');
      const inp = document.getElementById('pin-unlock-input');
      if (!ov) return;
      if (err) err.classList.add('hidden');
      if (inp) inp.value = '';
      ov.classList.remove('hidden');
      ov.classList.add('flex');
      if (inp) setTimeout(() => inp.focus(), 50);
    }

    const togglePinSetupBtn = document.getElementById('toggle-pin-setup-btn');
    const pinSetupForm = document.getElementById('pin-setup-form');
    if (togglePinSetupBtn) {
      togglePinSetupBtn.addEventListener('click', () => {
        let hasPin = false;
        try { hasPin = Boolean(localStorage.getItem(PIN_HASH_KEY)); } catch (e) {}
        if (hasPin) {
          try { localStorage.removeItem(PIN_HASH_KEY); } catch (e) {}
          if (pinSetupForm) pinSetupForm.classList.add('hidden');
          syncPinStatusUI();
          showToast('PIN lock disabled', false);
        } else if (pinSetupForm) {
          pinSetupForm.classList.toggle('hidden');
        }
      });
    }
    if (pinSetupForm) {
      pinSetupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('pin-setup-input');
        const pin = (inp && inp.value.trim()) || '';
        if (!/^\d{4}$/.test(pin)) {
          showToast('Enter a 4-digit numeric PIN', false);
          return;
        }
        if (window.MizanExtras && window.MizanExtras.hashPin) {
          const h = await window.MizanExtras.hashPin(pin);
          try { localStorage.setItem(PIN_HASH_KEY, h); } catch (err) {}
          if (inp) inp.value = '';
          pinSetupForm.classList.add('hidden');
          syncPinStatusUI();
          showToast('4-digit PIN lock enabled!', false);
        }
      });
    }

    const pinUnlockForm = document.getElementById('pin-unlock-form');
    if (pinUnlockForm) {
      pinUnlockForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const inp = document.getElementById('pin-unlock-input');
        const err = document.getElementById('pin-unlock-error');
        const pin = (inp && inp.value.trim()) || '';
        const stored = localStorage.getItem(PIN_HASH_KEY);
        const h = window.MizanExtras && window.MizanExtras.hashPin ? await window.MizanExtras.hashPin(pin) : '';
        if (stored && h === stored) {
          const ov = document.getElementById('pin-lock-overlay');
          if (ov) {
            ov.classList.add('hidden');
            ov.classList.remove('flex');
          }
          if (err) err.classList.add('hidden');
        } else if (err) {
          err.classList.remove('hidden');
        }
      });
    }

    const headerLockBtn = document.getElementById('header-lock-btn');
    if (headerLockBtn) headerLockBtn.addEventListener('click', showPinLockOverlay);

    syncPinStatusUI();
    try {
      if (localStorage.getItem(PIN_HASH_KEY)) showPinLockOverlay();
    } catch (e) {}

    // --- Shortcut URL & Quick Add Menu Extra Links ---
    const shortcutTplEl = document.getElementById('shortcut-url-template');
    if (shortcutTplEl) {
      const originBase = (window.location.origin && window.location.origin.startsWith('http'))
        ? `${window.location.origin}${window.location.pathname}`
        : 'mizanwealth://';
      shortcutTplEl.value = `${originBase}?sms=YOUR_SMS_TEXT`;
    }
    const copyShortcutBtn = document.getElementById('copy-shortcut-url-btn');
    if (copyShortcutBtn && shortcutTplEl) {
      copyShortcutBtn.addEventListener('click', () => {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shortcutTplEl.value);
          showToast('Shortcut URL template copied!', false);
        }
      });
    }

    const qaOpenBillsBtn = document.getElementById('qa-open-bills-btn');
    if (qaOpenBillsBtn) {
      qaOpenBillsBtn.addEventListener('click', () => {
        closeAppWindow('win-quick-add');
        switchTab('money');
        switchSubTab('accounts', 'bills');
      });
    }

    // --- Category Budgets, Written Insights, End-of-Period Summary, Household, Receipt Viewer, CSV Import & SMS Queue Actions ---
    var editingCatBudgets = false;
    function renderCategoryBudgets() {
      const container = document.getElementById('category-budgets-list');
      if (!container) return;
      const cats = getCategories();
      const budgets = state.categoryBudgets || {};
      const curCycleId = getSalaryCycleForDate(getTodayISO()).id;
      const curByCat = {};
      state.expenses.filter((e) => getSalaryCycleForDate(e.dateISO).id === curCycleId).forEach((e) => {
        const parts = (window.MizanFeatures && window.MizanFeatures.getExpenseCategoryBreakdown)
          ? window.MizanFeatures.getExpenseCategoryBreakdown(e)
          : [{ category: e.category || 'Other', amount: e.amount }];
        parts.forEach((p) => {
          curByCat[p.category] = (curByCat[p.category] || 0) + Number(p.amount || 0);
        });
      });

      container.innerHTML = '';
      if (!editingCatBudgets) {
        const activeCats = cats.filter((c) => Number(budgets[c.id] || 0) > 0);
        if (activeCats.length === 0) {
          container.innerHTML = `<p class="text-xs text-slate-600">No per-category budgets set yet. Tap <strong>Edit</strong> to set limits per category.</p>`;
          return;
        }
        activeCats.forEach((c) => {
          const lim = Number(budgets[c.id]);
          const spent = curByCat[c.id] || 0;
          const pct = Math.min(100, Math.round((spent / lim) * 100));
          const over = spent > lim;
          const row = document.createElement('div');
          row.innerHTML = `
            <div class="flex items-center justify-between text-xs mb-1 gap-2">
              <span class="font-semibold text-slate-800 truncate">${c.icon} ${c.label}</span>
              <span class="tabular-nums font-bold ${over ? 'text-rose-600' : 'text-slate-900'}">${formatQAR(spent, 0)} / ${formatQAR(lim, 0)} (${Math.round((spent / lim) * 100)}%)</span>
            </div>
            <div class="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full ${over ? 'bg-rose-500' : (pct >= 85 ? 'bg-amber-500' : 'bg-[#0d6e52]')} rounded-full" style="width:${pct}%"></div>
            </div>
          `;
          container.appendChild(row);
        });
      } else {
        cats.forEach((c) => {
          const row = document.createElement('div');
          row.className = 'flex items-center justify-between gap-2';
          const lbl = document.createElement('label');
          lbl.className = 'text-xs font-semibold text-slate-800 truncate flex-1';
          const inpId = `cat-budget-${String(c.id).replace(/[^a-z0-9]/gi, '_')}`;
          lbl.setAttribute('for', inpId);
          lbl.textContent = `${c.icon} ${c.label}`;
          const inp = document.createElement('input');
          inp.id = inpId;
          inp.type = 'text';
          inp.inputMode = 'decimal';
          inp.placeholder = `Limit (${getBaseCurrency()})`;
          inp.value = Number(budgets[c.id] || 0) > 0 ? fmtInputNum(budgets[c.id], 2) : '';
          inp.className = 'w-28 px-2.5 py-1.5 rounded-xl bg-slate-100 text-xs font-bold tabular-nums';
          const saveCatBudget = () => {
            const v = parseNum(inp.value);
            if (!state.categoryBudgets) state.categoryBudgets = {};
            if (!Number.isNaN(v) && v > 0) state.categoryBudgets[c.id] = Number(v.toFixed(2));
            else delete state.categoryBudgets[c.id];
            saveState();
            renderWrittenInsights();
          };
          inp.addEventListener('input', saveCatBudget);
          inp.addEventListener('change', saveCatBudget);
          row.appendChild(lbl);
          row.appendChild(inp);
          container.appendChild(row);
        });
      }
    }

    const toggleEditCatBudgetsBtn = document.getElementById('toggle-edit-cat-budgets-btn');
    if (toggleEditCatBudgetsBtn) {
      toggleEditCatBudgetsBtn.addEventListener('click', () => {
        editingCatBudgets = !editingCatBudgets;
        toggleEditCatBudgetsBtn.setAttribute('aria-expanded', String(editingCatBudgets));
        toggleEditCatBudgetsBtn.textContent = editingCatBudgets ? 'Done' : 'Edit';
        renderCategoryBudgets();
      });
    }

    function renderWrittenInsights() {
      const listEl = document.getElementById('written-insights-list');
      if (!listEl || !window.MizanFeatures || !window.MizanFeatures.computeWrittenInsights) return;
      const todayISO = getTodayISO();
      const curCycle = getSalaryCycleForDate(todayISO);
      const [cy, cm] = curCycle.id.split('-').map(Number);
      const prevM = cm === 1 ? 12 : cm - 1;
      const prevY = cm === 1 ? cy - 1 : cy;
      const prevCycle = getSalaryCycleById(`${prevY}-${String(prevM).padStart(2, '0')}`);
      const nextPaydayISO = addDaysISO(curCycle.endISO, 1);
      const daysLeft = Math.max(1, daysBetweenISO(todayISO, nextPaydayISO));

      const insights = window.MizanFeatures.computeWrittenInsights({
        expenses: state.expenses,
        incomes: state.incomes,
        categoryBudgets: state.categoryBudgets,
        currentCycle: curCycle,
        prevCycle,
        getCycleIdForDate: (d) => getSalaryCycleForDate(d).id,
        formatMoney: formatQAR,
        daysLeftInCycle: daysLeft
      });

      listEl.innerHTML = '';
      insights.forEach((ins) => {
        const li = document.createElement('li');
        li.className = ins.tone === 'warn'
          ? 'px-3 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 font-medium'
          : (ins.tone === 'good'
            ? 'px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-medium'
            : 'px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 font-medium');
        li.textContent = ins.text;
        listEl.appendChild(li);
      });
    }

    function renderPeriodSummaryModal() {
      const sel = document.getElementById('period-summary-select');
      const body = document.getElementById('period-summary-body');
      if (!sel || !body) return;
      const periods = getAvailablePeriods('month');
      if (sel.options.length !== periods.length) {
        sel.innerHTML = '';
        periods.forEach((p) => {
          const opt = document.createElement('option');
          opt.value = p;
          opt.textContent = getSalaryCycleById(p).label;
          sel.appendChild(opt);
        });
      }
      const chosenId = sel.value || periods[0];
      const cyc = getSalaryCycleById(chosenId);
      const pInc = state.incomes.filter((i) => getSalaryCycleForDate(i.dateISO).id === chosenId).reduce((s, i) => s + Number(i.amount || 0), 0);
      const pExpList = state.expenses.filter((e) => getSalaryCycleForDate(e.dateISO).id === chosenId);
      const pExp = pExpList.reduce((s, e) => s + Number(e.amount || 0), 0);
      const pSav = state.savingsTransfers.filter((t) => t.deductFromSalary !== false && getSalaryCycleForDate(t.dateISO).id === chosenId).reduce((s, t) => s + Number(t.amount || 0), 0);
      const net = pInc - pExp;
      const saveRate = pInc > 0 ? Math.round(((pInc - pExp) / pInc) * 100) : 0;

      const byCat = {};
      pExpList.forEach((e) => {
        const parts = (window.MizanFeatures && window.MizanFeatures.getExpenseCategoryBreakdown)
          ? window.MizanFeatures.getExpenseCategoryBreakdown(e)
          : [{ category: e.category || 'Other', amount: e.amount }];
        parts.forEach((p) => { byCat[p.category] = (byCat[p.category] || 0) + Number(p.amount || 0); });
      });
      const topCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]).slice(0, 3);

      body.innerHTML = `
        <div class="grid grid-cols-2 gap-2">
          <div class="rounded-xl bg-emerald-50 p-3"><p class="text-xs text-emerald-800">Earned</p><p class="text-sm font-extrabold text-emerald-900 tabular-nums">${formatQAR(pInc, 0)}</p></div>
          <div class="rounded-xl bg-rose-50 p-3"><p class="text-xs text-rose-800">Spent</p><p class="text-sm font-extrabold text-rose-900 tabular-nums">${formatQAR(pExp, 0)}</p></div>
          <div class="rounded-xl bg-slate-50 p-3"><p class="text-xs text-slate-600">Transferred to Savings</p><p class="text-sm font-extrabold text-slate-900 tabular-nums">${formatQAR(pSav, 0)}</p></div>
          <div class="rounded-xl bg-slate-50 p-3"><p class="text-xs text-slate-600">Net Period Cashflow</p><p class="text-sm font-extrabold ${net >= 0 ? 'text-emerald-700' : 'text-rose-600'} tabular-nums">${net >= 0 ? '+' : ''}${formatQAR(net, 0)} (${saveRate}%)</p></div>
        </div>
        <div class="rounded-xl bg-slate-50 p-3 space-y-1.5">
          <p class="font-bold text-slate-800">Top Spending Categories (${cyc.label})</p>
          ${topCats.length === 0 ? '<p class="text-slate-600">No expenses logged in this period.</p>' : topCats.map(([c, a]) => `<div class="flex justify-between"><span>${getCategoryMeta(c).icon} ${c}</span><strong class="tabular-nums">${formatQAR(a, 0)}</strong></div>`).join('')}
        </div>
      `;
    }
    const periodSummarySel = document.getElementById('period-summary-select');
    if (periodSummarySel) periodSummarySel.addEventListener('change', renderPeriodSummaryModal);
    const openPeriodSummaryBtn = document.getElementById('open-period-summary-btn');
    if (openPeriodSummaryBtn) openPeriodSummaryBtn.addEventListener('click', () => openAppWindow('win-period-summary'));

    // Receipt Viewer
    var viewingReceiptExpenseId = null;
    function openReceiptViewer(expense) {
      if (!expense || !expense.receiptDataUrl) return;
      viewingReceiptExpenseId = expense.id;
      const cap = document.getElementById('receipt-view-caption');
      const img = document.getElementById('receipt-view-img');
      if (cap) cap.textContent = `${expense.label} • ${formatQAR(expense.amount)} • ${formatShortDate(expense.dateISO)}`;
      if (img) img.src = expense.receiptDataUrl;
      openAppWindow('win-receipt-view');
    }
    const receiptDeleteBtn = document.getElementById('receipt-delete-btn');
    if (receiptDeleteBtn) {
      receiptDeleteBtn.addEventListener('click', () => {
        const exp = state.expenses.find((e) => e.id === viewingReceiptExpenseId);
        if (exp) {
          delete exp.receiptDataUrl;
          saveState();
          render();
          showToast('Receipt photo removed', false);
        }
        closeAppWindow('win-receipt-view');
      });
    }

    // Household / Spouse Mode
    function syncHouseholdUI() {
      const hh = state.household || { enabled: false, members: ['Me', 'Spouse'] };
      const toggleCb = document.getElementById('household-toggle-cb');
      const namesWrap = document.getElementById('household-names-wrap');
      const m1In = document.getElementById('household-member1-input');
      const m2In = document.getElementById('household-member2-input');
      const expMemWrap = document.getElementById('expense-member-wrap');
      const expMemSel = document.getElementById('expense-member-select');
      const filterMemWrap = document.getElementById('expense-member-filter-wrap');
      const filterMemSel = document.getElementById('expense-member-filter');

      if (toggleCb) toggleCb.checked = Boolean(hh.enabled);
      if (namesWrap) {
        namesWrap.classList.toggle('hidden', !hh.enabled);
        namesWrap.classList.toggle('grid', Boolean(hh.enabled));
      }
      if (m1In && document.activeElement !== m1In) m1In.value = hh.members[0] || 'Me';
      if (m2In && document.activeElement !== m2In) m2In.value = hh.members[1] || 'Spouse';
      if (expMemWrap) expMemWrap.classList.toggle('hidden', !hh.enabled);
      if (filterMemWrap) filterMemWrap.classList.toggle('hidden', !hh.enabled);

      if (expMemSel) {
        const cur = expMemSel.value;
        expMemSel.innerHTML = '';
        hh.members.forEach((m) => {
          const o = document.createElement('option');
          o.value = m;
          o.textContent = m;
          expMemSel.appendChild(o);
        });
        if (hh.members.includes(cur)) expMemSel.value = cur;
      }
      if (filterMemSel) {
        const curF = expenseMemberFilter || 'ALL';
        filterMemSel.innerHTML = '<option value="ALL">All Members</option>';
        hh.members.forEach((m) => {
          const o = document.createElement('option');
          o.value = m;
          o.textContent = m;
          filterMemSel.appendChild(o);
        });
        filterMemSel.value = (curF === 'ALL' || hh.members.includes(curF)) ? curF : 'ALL';
      }
    }

    const hhToggleCb = document.getElementById('household-toggle-cb');
    if (hhToggleCb) {
      hhToggleCb.addEventListener('change', () => {
        state.household = {
          ...(state.household || { members: ['Me', 'Spouse'] }),
          enabled: Boolean(hhToggleCb.checked)
        };
        saveState();
        syncHouseholdUI();
        render();
        showToast(hhToggleCb.checked ? 'Household sharing enabled' : 'Household sharing hidden', false);
      });
    }
    const hhSaveNamesBtn = document.getElementById('household-save-names-btn');
    if (hhSaveNamesBtn) {
      hhSaveNamesBtn.addEventListener('click', () => {
        const m1 = (document.getElementById('household-member1-input')?.value || '').trim() || 'Me';
        const m2 = (document.getElementById('household-member2-input')?.value || '').trim() || 'Spouse';
        state.household = { enabled: true, members: [m1, m2] };
        saveState();
        syncHouseholdUI();
        render();
        showToast(`Saved household members: ${m1} & ${m2}`, false);
      });
    }
    const expMemFilterEl = document.getElementById('expense-member-filter');
    if (expMemFilterEl) {
      expMemFilterEl.addEventListener('change', () => {
        expenseMemberFilter = expMemFilterEl.value;
        expensePageSize = 8;
        render();
      });
    }

    // Merge Partner / Spouse File
    const spouseMergeInput = document.getElementById('spouse-merge-file-input');
    if (spouseMergeInput) {
      spouseMergeInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const statusEl = document.getElementById('spouse-merge-status');
        const tagName = (document.getElementById('spouse-merge-tag-input')?.value || '').trim() || 'Spouse';
        const reader = new FileReader();
        reader.onload = async () => {
          try {
            let parsed = JSON.parse(String(reader.result || ''));
            if (parsed && parsed.mizanEncrypted) {
              const pwd = await window.MizanFeatures.askInputDialog({
                title: 'Decrypt Partner Backup',
                label: 'Partner Backup Password',
                inputType: 'password',
                confirmText: 'Decrypt & Merge'
              });
              if (!pwd) { spouseMergeInput.value = ''; return; }
              parsed = await window.MizanExtras.decryptBackupPayload(parsed, pwd);
            }
            const src = parsed && parsed.state ? parsed.state : parsed;
            if (!src || typeof src !== 'object') throw new Error('Invalid file');

            let addedCount = 0;
            const mergeList = (listName, mapper) => {
              const existingIds = new Set((state[listName] || []).map((x) => String(x.id)));
              (Array.isArray(src[listName]) ? src[listName] : []).forEach((item) => {
                if (!existingIds.has(String(item.id))) {
                  state[listName].push(mapper ? mapper(item) : item);
                  addedCount++;
                }
              });
            };
            mergeList('expenses', (exp) => ({ ...exp, member: exp.member || tagName }));
            mergeList('incomes');
            mergeList('savingsTransfers');
            mergeList('ccPayments');
            mergeList('pkTransfers');
            mergeList('recurringBills');
            mergeList('savingsGoals');

            state.household = {
              enabled: true,
              members: [state.household?.members?.[0] || 'Me', tagName]
            };
            saveState();
            syncHouseholdUI();
            render();
            if (statusEl) {
              statusEl.textContent = `Merged ${addedCount} new entries tagged "${tagName}".`;
              statusEl.className = 'text-xs px-3 py-2 rounded-xl bg-emerald-50 text-emerald-800 font-semibold';
              statusEl.classList.remove('hidden');
            }
            showToast(`Merged ${addedCount} entries from ${tagName}!`, false);
          } catch (err) {
            if (statusEl) {
              statusEl.textContent = 'Could not read or decrypt partner backup file.';
              statusEl.className = 'text-xs px-3 py-2 rounded-xl bg-rose-50 text-rose-700 font-semibold';
              statusEl.classList.remove('hidden');
            }
          }
          spouseMergeInput.value = '';
        };
        reader.readAsText(file);
      });
    }

    // CSV Statement Import
    var parsedCsvMatrix = [];
    var csvCandidateRows = [];
    const csvFileInput = document.getElementById('csv-file-input');
    const csvRawTextarea = document.getElementById('csv-raw-textarea');
    const csvParseBtn = document.getElementById('csv-parse-btn');
    const csvMappingSection = document.getElementById('csv-mapping-section');
    const csvColDate = document.getElementById('csv-col-date');
    const csvColDesc = document.getElementById('csv-col-desc');
    const csvColAmt = document.getElementById('csv-col-amt');
    const csvDefaultAcc = document.getElementById('csv-default-account');
    const csvSkipDupesCb = document.getElementById('csv-skip-dupes-cb');
    const csvPreviewCount = document.getElementById('csv-preview-count');
    const csvPreviewList = document.getElementById('csv-preview-list');
    const csvImportConfirmBtn = document.getElementById('csv-import-confirm-btn');
    const csvImportStatus = document.getElementById('csv-import-status');

    function buildCsvCandidates() {
      if (!window.MizanFeatures || parsedCsvMatrix.length < 2) return;
      const dIdx = parseInt(csvColDate?.value, 10);
      const sIdx = parseInt(csvColDesc?.value, 10);
      const aIdx = parseInt(csvColAmt?.value, 10);
      const skipDupes = csvSkipDupesCb ? csvSkipDupesCb.checked : true;
      const dupeKeys = new Set(state.expenses.map((e) => `${e.dateISO}|${Number(e.amount).toFixed(2)}|${(e.label || '').toLowerCase()}`));

      csvCandidateRows = [];
      for (let i = 1; i < parsedCsvMatrix.length; i++) {
        const r = parsedCsvMatrix[i];
        const dateISO = window.MizanFeatures.normalizeCsvDate(r[dIdx]) || getTodayISO();
        const label = String(r[sIdx] || 'Bank Statement Item').trim().slice(0, 40);
        const rawAmt = window.MizanFeatures.parseCsvAmount(r[aIdx]);
        if (Number.isNaN(rawAmt) || rawAmt === 0) continue;
        const absAmt = Number(Math.abs(rawAmt).toFixed(2));
        const isDuplicate = dupeKeys.has(`${dateISO}|${absAmt.toFixed(2)}|${label.toLowerCase()}`);
        if (skipDupes && isDuplicate) continue;
        const cat = guessCategoryFromText(label);
        csvCandidateRows.push({ id: i, dateISO, label, amount: absAmt, category: cat, selected: true });
      }
      if (csvPreviewCount) csvPreviewCount.textContent = `${csvCandidateRows.length} rows ready`;
      if (csvPreviewList) {
        csvPreviewList.innerHTML = '';
        if (csvCandidateRows.length === 0) {
          csvPreviewList.innerHTML = '<li class="py-2 text-center text-slate-500">No matching debit rows found.</li>';
        } else {
          csvCandidateRows.slice(0, 40).forEach((row) => {
            const li = document.createElement('li');
            li.className = 'py-1.5 flex items-center justify-between gap-2';
            const lbl = document.createElement('label');
            lbl.className = 'flex items-center gap-2 min-w-0 cursor-pointer';
            const cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = row.selected;
            cb.className = 'w-4 h-4 accent-[#0d6e52]';
            cb.addEventListener('change', () => { row.selected = cb.checked; });
            const txt = document.createElement('span');
            txt.className = 'truncate text-slate-800';
            txt.textContent = `${row.dateISO} • ${row.label} (${row.category})`;
            lbl.appendChild(cb);
            lbl.appendChild(txt);
            const amtSpan = document.createElement('span');
            amtSpan.className = 'font-bold text-slate-900 tabular-nums shrink-0';
            amtSpan.textContent = formatQAR(row.amount);
            li.appendChild(lbl);
            li.appendChild(amtSpan);
            csvPreviewList.appendChild(li);
          });
        }
      }
    }

    if (csvFileInput) {
      csvFileInput.addEventListener('change', (e) => {
        const f = e.target.files && e.target.files[0];
        if (!f) return;
        const reader = new FileReader();
        reader.onload = () => {
          if (csvRawTextarea) csvRawTextarea.value = String(reader.result || '');
          if (csvParseBtn) csvParseBtn.click();
        };
        reader.readAsText(f);
      });
    }

    if (csvParseBtn) {
      csvParseBtn.addEventListener('click', () => {
        if (!window.MizanFeatures || !csvRawTextarea) return;
        parsedCsvMatrix = window.MizanFeatures.parseCsvMatrix(csvRawTextarea.value);
        if (parsedCsvMatrix.length < 2) {
          if (csvImportStatus) {
            csvImportStatus.textContent = 'Need a header row and at least 1 transaction row.';
            csvImportStatus.className = 'text-xs px-3 py-2 rounded-xl bg-rose-50 text-rose-700 font-semibold';
            csvImportStatus.classList.remove('hidden');
          }
          return;
        }
        if (csvImportStatus) csvImportStatus.classList.add('hidden');
        const headers = parsedCsvMatrix[0];
        const guessed = window.MizanFeatures.guessCsvColumns(headers);
        const fillColSel = (sel, chosen) => {
          if (!sel) return;
          sel.innerHTML = '';
          headers.forEach((h, idx) => {
            const o = document.createElement('option');
            o.value = String(idx);
            o.textContent = h || `Column ${idx + 1}`;
            if (idx === chosen) o.selected = true;
            sel.appendChild(o);
          });
        };
        fillColSel(csvColDate, Math.max(0, guessed.dateIdx));
        fillColSel(csvColDesc, guessed.descIdx >= 0 ? guessed.descIdx : Math.min(1, headers.length - 1));
        fillColSel(csvColAmt, guessed.debitIdx >= 0 ? guessed.debitIdx : (guessed.amountIdx >= 0 ? guessed.amountIdx : Math.min(2, headers.length - 1)));
        if (csvMappingSection) csvMappingSection.classList.remove('hidden');
        buildCsvCandidates();
      });
    }
    [csvColDate, csvColDesc, csvColAmt, csvSkipDupesCb].forEach((el) => {
      if (el) el.addEventListener('change', buildCsvCandidates);
    });
    if (csvImportConfirmBtn) {
      csvImportConfirmBtn.addEventListener('click', () => {
        const chosen = csvCandidateRows.filter((r) => r.selected);
        if (chosen.length === 0) return;
        const acct = csvDefaultAcc ? csvDefaultAcc.value : 'debit';
        const defaultMem = (state.household && state.household.members && state.household.members[0]) || 'Me';
        chosen.forEach((row) => {
          const catMeta = getCategoryMeta(row.category);
          state.expenses.unshift({
            id: Date.now() + Math.random(),
            label: row.label,
            category: catMeta.id,
            paymentMethod: acct,
            amount: Number(row.amount),
            originalAmount: Number(row.amount),
            originalCurrency: getBaseCurrency(),
            icon: catMeta.icon,
            time: formatTime(new Date()),
            dateISO: row.dateISO,
            source: 'csv',
            member: defaultMem
          });
        });
        saveState();
        render();
        showToast(`Imported ${chosen.length} CSV transactions!`, false);
        closeAppWindow('win-csv-import');
      });
    }

    // SMS Clipboard Paste & Queue Actions
    const smsPasteClipBtn = document.getElementById('sms-paste-clipboard-btn');
    if (smsPasteClipBtn) {
      smsPasteClipBtn.addEventListener('click', async () => {
        try {
          if (navigator.clipboard && navigator.clipboard.readText) {
            const txt = await navigator.clipboard.readText();
            if (txt && smsInput) {
              smsInput.value = txt;
              handleSmsText(txt, false);
            } else {
              showSmsFeedback('error', 'Clipboard is empty.');
            }
          } else {
            showSmsFeedback('error', 'Clipboard paste requires HTTPS or manual paste.');
          }
        } catch (err) {
          showSmsFeedback('error', 'Clipboard permission blocked — paste manually into the box.');
        }
      });
    }
    const smsConfirmAllBtn = document.getElementById('sms-confirm-all-btn');
    if (smsConfirmAllBtn) {
      smsConfirmAllBtn.addEventListener('click', () => {
        const items = Array.isArray(state.smsQueue) ? state.smsQueue.slice() : [];
        if (items.length === 0) return;
        items.forEach((qItem) => {
          const cMeta = getCategoryMeta(qItem.category);
          addExpense({
            label: qItem.label,
            amountQAR: Number(qItem.amountQAR),
            originalAmount: Number(qItem.originalAmount || qItem.amountQAR),
            originalCurrency: qItem.originalCurrency || getBaseCurrency(),
            paymentMethod: qItem.paymentMethod || 'debit',
            category: cMeta.id,
            icon: cMeta.icon,
            source: 'sms',
            dateISO: qItem.dateISO || getTodayISO(),
            member: qItem.member
          });
        });
        state.smsQueue = [];
        saveState(true);
        renderSmsQueue();
        showSmsFeedback('success', `Confirmed and saved ${items.length} SMS transactions.`);
      });
    }
    const smsClearQueueBtn = document.getElementById('sms-clear-queue-btn');
    if (smsClearQueueBtn) {
      smsClearQueueBtn.addEventListener('click', () => {
        state.smsQueue = [];
        saveState(true);
        renderSmsQueue();
      });
    }

    // Initial render of newly added sections
    renderCategoryBudgets();
    renderWrittenInsights();
    renderSmsQueue();
    syncHouseholdUI();

    // --- 30-Second Guided App Tour ---
    var TOUR_SLIDES = [
      {
        title: '1. Know Your Safe-to-Spend Today',
        body: 'The dark slate Overview card shows just 3 numbers: Available Balance, Pay-Period Spent, and Days to Payday — plus your Safe-to-Spend daily allowance after upcoming bills.'
      },
      {
        title: '2. Log Expenses in 3 Taps',
        body: 'Tap the green + button anywhere in the app to log an expense (Amount → Category → Save), record salary, pay your card, or log a Qatar bank SMS (QNB, Dukhan, CBQ, Doha Bank).'
      },
      {
        title: '3. Track Bills, Goals & Remittances',
        body: 'Under Budget & Bills, add recurring rent/school/card bills with Calendar reminders, track Savings Goals, and compare Exchange House spreads against 30-day FX history.'
      },
      {
        title: '4. Honest Privacy, Encrypted Backups & Zakat',
        body: 'Entries stay in local browser storage with optional AES-256-GCM encrypted backups & sync, plus real Madhhab-specific Zakat rules (Gold or Silver Nisab).'
      }
    ];
    var tourIdx = 0;
    function openTourSlide(idx) {
      tourIdx = Math.max(0, Math.min(TOUR_SLIDES.length - 1, idx));
      const slide = TOUR_SLIDES[tourIdx];
      const badge = document.getElementById('tour-step-badge');
      const content = document.getElementById('tour-slide-content');
      const prev = document.getElementById('tour-prev-btn');
      const next = document.getElementById('tour-next-btn');
      if (badge) badge.textContent = `${tourIdx + 1} of ${TOUR_SLIDES.length}`;
      if (content) {
        content.innerHTML = `<h3 class="text-sm font-bold text-slate-900">${slide.title}</h3><p class="text-xs text-slate-600 leading-relaxed">${slide.body}</p>`;
      }
      if (prev) prev.disabled = tourIdx === 0;
      if (next) next.textContent = tourIdx === TOUR_SLIDES.length - 1 ? 'Done' : 'Next';
    }
    const tourPrevBtn = document.getElementById('tour-prev-btn');
    const tourNextBtn = document.getElementById('tour-next-btn');
    if (tourPrevBtn) tourPrevBtn.addEventListener('click', () => openTourSlide(tourIdx - 1));
    if (tourNextBtn) {
      tourNextBtn.addEventListener('click', () => {
        if (tourIdx >= TOUR_SLIDES.length - 1) closeAppWindow('win-tour');
        else openTourSlide(tourIdx + 1);
      });
    }

    updateRatesUpdatedLabels();
