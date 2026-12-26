/* ============================================================================
   MIZAN WEALTH v5.0 — CORE FINANCIAL ENGINE
   Pure integer minor-unit math, clamped payday cycles, 4-Madhhab Zakat,
   EN/AR/UR i18n, NLP/SMS + merchant memory, WebCrypto AES-GCM, SVG icons.
   ============================================================================ */
(function (global) {
  'use strict';

  const CURRENCIES = {
    QAR: { code: 'QAR', country: 'Qatar', flag: '🇶🇦', decimals: 2, usdRate: 3.64 },
    AED: { code: 'AED', country: 'UAE', flag: '🇦🇪', decimals: 2, usdRate: 3.6725 },
    SAR: { code: 'SAR', country: 'Saudi Arabia', flag: '🇸🇦', decimals: 2, usdRate: 3.75 },
    KWD: { code: 'KWD', country: 'Kuwait', flag: '🇰🇼', decimals: 3, usdRate: 0.307 },
    OMR: { code: 'OMR', country: 'Oman', flag: '🇴🇲', decimals: 3, usdRate: 0.385 },
    BHD: { code: 'BHD', country: 'Bahrain', flag: '🇧🇭', decimals: 3, usdRate: 0.376 }
  };

  const REMITTANCE_WALLETS = {
    INR: { code: 'INR', country: 'India', flag: '🇮🇳', label: 'India Account', usdRate: 84.5 },
    PKR: { code: 'PKR', country: 'Pakistan', flag: '🇵🇰', label: 'Pakistan Account', usdRate: 282.0 },
    BDT: { code: 'BDT', country: 'Bangladesh', flag: '🇧🇩', label: 'Bangladesh Account', usdRate: 119.5 },
    LKR: { code: 'LKR', country: 'Sri Lanka', flag: '🇱🇰', label: 'Sri Lanka Account', usdRate: 295.0 },
    NPR: { code: 'NPR', country: 'Nepal', flag: '🇳🇵', label: 'Nepal Account', usdRate: 135.2 },
    PHP: { code: 'PHP', country: 'Philippines', flag: '🇵🇭', label: 'Philippines Account', usdRate: 58.5 },
    IDR: { code: 'IDR', country: 'Indonesia', flag: '🇮🇩', label: 'Indonesia Account', usdRate: 15800.0 },
    MYR: { code: 'MYR', country: 'Malaysia', flag: '🇲🇾', label: 'Malaysia Account', usdRate: 4.42 },
    THB: { code: 'THB', country: 'Thailand', flag: '🇹🇭', label: 'Thailand Account', usdRate: 34.4 },
    VND: { code: 'VND', country: 'Vietnam', flag: '🇻🇳', label: 'Vietnam Account', usdRate: 25350.0 },
    EGP: { code: 'EGP', country: 'Egypt', flag: '🇪🇬', label: 'Egypt Account', usdRate: 49.5 },
    JOD: { code: 'JOD', country: 'Jordan', flag: '🇯🇴', label: 'Jordan Account', usdRate: 0.709, decimals: 3 },
    LBP: { code: 'LBP', country: 'Lebanon', flag: '🇱🇧', label: 'Lebanon Account', usdRate: 89500.0 },
    MAD: { code: 'MAD', country: 'Morocco', flag: '🇲🇦', label: 'Morocco Account', usdRate: 9.95 },
    TND: { code: 'TND', country: 'Tunisia', flag: '🇹🇳', label: 'Tunisia Account', usdRate: 3.12, decimals: 3 },
    TRY: { code: 'TRY', country: 'Turkey', flag: '🇹🇷', label: 'Turkey Account', usdRate: 34.5 },
    SDG: { code: 'SDG', country: 'Sudan', flag: '🇸🇩', label: 'Sudan Account', usdRate: 601.0 },
    YER: { code: 'YER', country: 'Yemen', flag: '🇾🇪', label: 'Yemen Account', usdRate: 250.0 },
    SYP: { code: 'SYP', country: 'Syria', flag: '🇸🇾', label: 'Syria Account', usdRate: 13000.0 },
    KES: { code: 'KES', country: 'Kenya', flag: '🇰🇪', label: 'Kenya Account', usdRate: 129.0 },
    NGN: { code: 'NGN', country: 'Nigeria', flag: '🇳🇬', label: 'Nigeria Account', usdRate: 1650.0 },
    ETB: { code: 'ETB', country: 'Ethiopia', flag: '🇪🇹', label: 'Ethiopia Account', usdRate: 122.0 },
    UGX: { code: 'UGX', country: 'Uganda', flag: '🇺🇬', label: 'Uganda Account', usdRate: 3680.0 },
    GHS: { code: 'GHS', country: 'Ghana', flag: '🇬🇭', label: 'Ghana Account', usdRate: 15.8 },
    ZAR: { code: 'ZAR', country: 'South Africa', flag: '🇿🇦', label: 'South Africa Account', usdRate: 18.1 },
    GBP: { code: 'GBP', country: 'United Kingdom', flag: '🇬🇧', label: 'UK Account', usdRate: 0.79 },
    EUR: { code: 'EUR', country: 'Europe', flag: '🇪🇺', label: 'Europe Account', usdRate: 0.92 },
    CHF: { code: 'CHF', country: 'Switzerland', flag: '🇨🇭', label: 'Switzerland Account', usdRate: 0.88 },
    CAD: { code: 'CAD', country: 'Canada', flag: '🇨🇦', label: 'Canada Account', usdRate: 1.39 },
    AUD: { code: 'AUD', country: 'Australia', flag: '🇦🇺', label: 'Australia Account', usdRate: 1.53 },
    NZD: { code: 'NZD', country: 'New Zealand', flag: '🇳🇿', label: 'New Zealand Account', usdRate: 1.69 },
    USD: { code: 'USD', country: 'US / Global', flag: '🇺🇸', label: 'USD Savings Account', usdRate: 1.0 }
  };

  const ASSET_USD_RATES = {
    USD: 1, QAR: 3.64, AED: 3.6725, SAR: 3.75, KWD: 0.307, OMR: 0.385, BHD: 0.376,
    INR: 84.5, PKR: 282.0, BDT: 119.5, LKR: 295.0, NPR: 135.2, PHP: 58.5, IDR: 15800.0,
    MYR: 4.42, THB: 34.4, VND: 25350.0, EGP: 49.5, JOD: 0.709, LBP: 89500.0, MAD: 9.95,
    TND: 3.12, TRY: 34.5, SDG: 601.0, YER: 250.0, SYP: 13000.0, KES: 129.0, NGN: 1650.0,
    ETB: 122.0, UGX: 3680.0, GHS: 15.8, ZAR: 18.1, GBP: 0.79, EUR: 0.92, CHF: 0.88,
    CAD: 1.39, AUD: 1.53, NZD: 1.69
  };

  const MODULE_META = [
    { key: 'homeWallet', title: 'Home Currency Wallet', desc: 'Track remittances & home-country savings across 32 countries & currencies.' },
    { key: 'bills', title: 'Recurring Bills', desc: 'Monthly bills with auto-deduction and calendar (.ics) export.' },
    { key: 'goals', title: 'Savings Goals', desc: 'Account-linked targets like Emergency Fund or Umrah.' },
    { key: 'loans', title: 'Loans Given & Borrowed', desc: 'Track money lent or owed with account-linked repayments.' },
    { key: 'investments', title: 'Investments & Brokerage', desc: 'Global ETFs, GCC/PSX stocks, Mutual Funds, Sukuk & Brokerage Cash.' },
    { key: 'gold', title: 'Physical Gold Vault', desc: 'Track 24K/22K/21K/18K gold bars and jewelry by weight.' },
    { key: 'zakat', title: 'Four-Madhhab Zakat Calculator', desc: 'Automated Nisab, Hawl (354 days), and account-linked Zakat payment log.' },
    { key: 'household', title: 'Household / Partner Mode', desc: 'Switch between Personal and Joint Spouse spending views.' }
  ];

  const WIDGET_META = [
    { id: 'shortcuts', title: 'Shortcuts', desc: 'Record frequent purchases quickly' },
    { id: 'insights', title: 'Overview, Budgets & Bills', desc: 'Month summary, category budgets & due bills' },
    { id: 'activity', title: 'Recent Activity', desc: 'Searchable, filterable transaction feed' }
  ];

  const I18N = {
    en: {
      dir: 'ltr', quickLog: 'Quick Log', navPulse: 'Home', navAccounts: 'Accounts',
      navWealth: 'Net worth & Zakat', navSettings: 'Settings', mPulse: 'Home', mAccounts: 'Accounts',
      mWealth: 'Net worth', mSettings: 'Settings', safeToSpend: 'Today’s suggested budget',
      netWorth: 'Total Net Worth', spent: 'Spent', saved: 'Saved', invested: 'Invested',
      shortcuts: 'Shortcuts', budgets: 'Budgets', activity: 'Recent Activity',
      addIncome: '+ Income', transfer: 'Transfer', twoTapLog: '2-Tap Log',
      saveExpense: 'Save Expense', light: 'Light', dark: 'Dark', show: 'Show', hide: 'Hide',
      design: 'Design', designSystem: 'Design System', transferRemit: 'Transfer',
      addAccount: 'Add Account', addBill: 'Add a bill', addGoal: 'Add Goal',
      recordLoan: 'Record Loan', buyAdd: 'Buy / Add', addGold: 'Add Gold',
      payZakat: 'Pay Zakat', addCategory: 'Add Category', addShortcut: 'Add Shortcut',
      livePrices: 'Live Prices', liveGold: 'Live Gold', split: 'Split', receipt: 'Receipt',
      showMore: 'Show 50 More', showLess: 'Show Less'
    },
    ar: {
      dir: 'rtl', quickLog: 'تسجيل سريع', navPulse: 'الرئيسية', navAccounts: 'المحافظ والخطط',
      navWealth: 'الثروة والزكاة', navSettings: 'الإعدادات', mPulse: 'الرئيسية', mAccounts: 'المحافظ',
      mWealth: 'الثروة', mSettings: 'الإعدادات', safeToSpend: 'المتاح للصرف اليوم',
      netWorth: 'صافي الثروة', spent: 'المصروف', saved: 'المدخر', invested: 'المستثمر',
      shortcuts: 'اختصارات سريعة', budgets: 'ميزانيات الفئات', activity: 'العمليات الأخيرة',
      addIncome: '+ دخل', transfer: 'تحويل', twoTapLog: 'تسجيل بضغطتين',
      saveExpense: 'حفظ المصروف', light: 'فاتح', dark: 'داكن', show: 'إظهار', hide: 'إخفاء',
      design: 'المظهر', designSystem: 'نظام المظهر', transferRemit: 'تحويل / حوالة',
      addAccount: 'إضافة حساب', addBill: 'إضافة فاتورة', addGoal: 'إضافة هدف',
      recordLoan: 'تسجيل قرض', buyAdd: 'شراء / إضافة', addGold: 'إضافة ذهب',
      payZakat: 'دفع الزكاة', addCategory: 'إضافة فئة', addShortcut: 'إضافة اختصار',
      livePrices: 'الأسعار المباشرة', liveGold: 'سعر الذهب', split: 'تقسيم', receipt: 'إيصال',
      showMore: 'عرض 50 عملية إضافية', showLess: 'عرض أقل'
    },
  };

  // --- Integer Minor-Unit Math ---
  function getDecimals(code) { return (CURRENCIES[code] && CURRENCIES[code].decimals) || (REMITTANCE_WALLETS[code] && REMITTANCE_WALLETS[code].decimals) || 2; }

  function toMinor(humanFloat, code) {
    let raw = humanFloat;
    if (typeof raw === 'string') {
      raw = normalizeDigits(raw).replace(/[,\s]/g, '');
    }
    const val = Number(raw);
    if (!Number.isFinite(val)) return 0;
    return Math.round(val * Math.pow(10, getDecimals(code)));
  }

  function fromMinor(minor, code) {
    const factor = Math.pow(10, getDecimals(code));
    return Number((Math.round(Number(minor) || 0) / factor).toFixed(getDecimals(code)));
  }

  function scaleMinorFromQar(qarAmount, code) {
    const c = CURRENCIES[code] || CURRENCIES.QAR;
    return toMinor((Number(qarAmount) / CURRENCIES.QAR.usdRate) * c.usdRate, c.code);
  }

  function convertBaseMinor(minor, fromCode, toCode) {
    if (fromCode === toCode) return Math.round(minor);
    const f = CURRENCIES[fromCode] || CURRENCIES.QAR;
    const t = CURRENCIES[toCode] || CURRENCIES.QAR;
    return toMinor((fromMinor(minor, fromCode) / f.usdRate) * t.usdRate, toCode);
  }

  function convertAssetToBaseMinor(amountInAssetCurr, assetCurr, baseCurr, customRates = null) {
    const amt = Number(amountInAssetCurr);
    if (!Number.isFinite(amt) || amt <= 0) return 0;
    const rates = customRates || ASSET_USD_RATES;
    const aRate = rates[assetCurr] || ASSET_USD_RATES[assetCurr] || 1;
    const bRate = rates[baseCurr] || (CURRENCIES[baseCurr] && CURRENCIES[baseCurr].usdRate) || 3.64;
    return toMinor((amt / aRate) * bRate, baseCurr);
  }

  function formatMoney(minorUnits, code) {
    const c = CURRENCIES[code] || CURRENCIES.QAR;
    const num = Math.round(Number(minorUnits) || 0) / Math.pow(10, c.decimals);
    const sign = num < 0 ? '-' : '';
    const absStr = Math.abs(num).toLocaleString('en-US', {
      minimumFractionDigits: c.decimals,
      maximumFractionDigits: c.decimals
    });
    return `${sign}${c.code} ${absStr}`;
  }

  function normalizeDigits(str) {
    const a = '٠١٢٣٤٥٦٧٨٩', p = '۰۱۲۳۴۵۶۷۸۹';
    return String(str ?? '').replace(/[٠-٩۰-۹]/g, (ch) => {
      const iA = a.indexOf(ch); if (iA >= 0) return String(iA);
      const iP = p.indexOf(ch); return iP >= 0 ? String(iP) : ch;
    }).replace(/٫/g, '.').replace(/٬/g, ',');
  }

  // --- Clamped Date & Weekend-Shifted Payday Cycle Engine ---
  function toISO(d) {
    const y = d.getFullYear(), m = String(d.getMonth() + 1).padStart(2, '0'), day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }
  function todayISO() { return toISO(new Date()); }
  function parseISO(iso) {
    const parts = String(iso || '').split('-').map(Number);
    if (parts.length === 3 && parts[0] >= 1970 && parts[1] >= 1 && parts[1] <= 12 && parts[2] >= 1 && parts[2] <= 31) {
      return new Date(parts[0], parts[1] - 1, parts[2]);
    }
    return new Date();
  }
  function daysInMonth(year, monthIndex) { return new Date(year, monthIndex + 1, 0).getDate(); }
  function applyWeekendShift(dateObj, weekendRule) {
    const dow = dateObj.getDay();
    const shifted = new Date(dateObj.getTime());
    if (weekendRule === 'Fri/Sat → Thu') {
      if (dow === 5) shifted.setDate(shifted.getDate() - 1);
      else if (dow === 6) shifted.setDate(shifted.getDate() - 2);
    } else if (weekendRule === 'Sat/Sun → Fri') {
      if (dow === 6) shifted.setDate(shifted.getDate() - 1);
      else if (dow === 0) shifted.setDate(shifted.getDate() - 2);
    }
    return shifted;
  }
  function getPaydayDate(year, monthIndex, payday, weekendRule) {
    const clamped = Math.min(Math.max(1, Number(payday) || 25), daysInMonth(year, monthIndex));
    return applyWeekendShift(new Date(year, monthIndex, clamped), weekendRule);
  }
  function fmtShort(iso) {
    return parseISO(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }
  function diffDaysInclusive(startISO, endISO) {
    return Math.round((parseISO(endISO).getTime() - parseISO(startISO).getTime()) / 86400000) + 1;
  }
  function getCycleBounds(offset = 0, payday = 25, weekendRule = 'Fri/Sat → Thu', refISO = todayISO()) {
    const ref = parseISO(refISO);
    const refYear = ref.getFullYear(), refMonth = ref.getMonth();
    const thisPayday = getPaydayDate(refYear, refMonth, payday, weekendRule);
    const following=getPaydayDate(refYear,refMonth+1,payday,weekendRule);
    const baseMonthOffset = ref>=following ? 1 : ref >= thisPayday ? 0 : -1;
    const startDate = getPaydayDate(refYear, refMonth + baseMonthOffset + offset, payday, weekendRule);
    const nextPayday = getPaydayDate(refYear, refMonth + baseMonthOffset + offset + 1, payday, weekendRule);
    const endDate = new Date(nextPayday.getTime());
    endDate.setDate(endDate.getDate() - 1);
    const startISO = toISO(startDate), endISO = toISO(endDate);
    return {
      startISO,
      endISO,
      label: `${fmtShort(startISO)} – ${fmtShort(endISO)}, ${endDate.getFullYear()}`,
      shortMonth: startDate.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
    };
  }

  // --- Natural Language & GCC Bank SMS Parsers (+ Merchant Memory) ---
  const NLP_CURR_REGEX = /\b(QAR|AED|SAR|KWD|OMR|BHD|USD|EUR|GBP|PKR|INR|EGP|PHP|BDT|TRY|MYR|CAD|AUD)\b/i;

  function parseNaturalInput(raw, state) {
    const clean = normalizeDigits(raw).trim();
    const lower = clean.toLowerCase();
    // Prefer a number adjacent to a currency (merchant names may contain digits).
    const amountPattern = '(?:\\d{1,3}(?:,\\d{2,3})+|\\d+)(?:\\.\\d{1,3})?';
    const currPattern = NLP_CURR_REGEX.source.replace(/^\\b|\\b$/g, '').replace(/^\(|\)$/g, '');
    const currencyPrefix = new RegExp('\\b(?:' + currPattern + ')\\b\\s*(' + amountPattern + ')', 'i').exec(clean);
    const currencySuffix = new RegExp('(' + amountPattern + ')\\s*\\b(?:' + currPattern + ')\\b', 'i').exec(clean);
    const adjacent = currencyPrefix || currencySuffix;
    const numMatch = adjacent || new RegExp(amountPattern).exec(clean);
    const amountToken = adjacent ? (adjacent[1] || adjacent[2]) : (numMatch ? numMatch[0] : '');
    const amountFloat = amountToken ? Number(amountToken.replace(/,/g, '')) : 0;
    const currMatch = clean.match(NLP_CURR_REGEX);
    const origCurrency = currMatch ? currMatch[1].toUpperCase() : state.currency;

    let type = /\b(salary|commission|bonus|income|freelance|dividend|refund|راتب|عمولة|مكافأة)\b/i.test(lower) ? 'income' : 'expense';
    let account = 'salary';
    let accountExplicit = false;
    if (/\b(cc|credit|card|visa|mastercard|بطاقة)\b/i.test(lower)) { account = 'cc'; accountExplicit = true; }
    else if (/\b(savings|vault|توفير)\b/i.test(lower)) { account = 'savings'; accountExplicit = true; }
    else if (state.modules.homeWallet && /\b(remit|home|pkr|inr|egp|php|bdt|تحويل)\b/i.test(lower)) { account = 'remit'; accountExplicit = true; }
    else if (state.modules.investments && /\b(brokerage|broker|stocks)\b/i.test(lower)) { account = 'brokerage'; accountExplicit = true; }

    let label = clean
      .replace(numMatch ? numMatch[0] : /$^/, '')
      .replace(/\b(qar|aed|sar|kwd|omr|bhd|usd|eur|gbp|pkr|inr|egp|php|bdt|try|myr|cad|aud|cc|credit|card|debit|savings|brokerage)\b/gi, '')
      .replace(/\s+/g, ' ')
      .trim();

    let category = type === 'income' ? 'Income' : 'Dine Out';
    // Check user's learned merchant memory first!
    const memKey = label.toLowerCase();
    if (type !== 'income' && state.merchantRules && memKey) {
      const ruleHit = Object.keys(state.merchantRules).find((k) => memKey.includes(k));
      if (ruleHit) {
        const rule = state.merchantRules[ruleHit];
        if (rule.category) category = rule.category;
        if (rule.account && !accountExplicit) { account = rule.account; accountExplicit = true; }
      }
    }
    if (type !== 'income' && category === 'Dine Out') {
      if (/(coffee|cafe|starbucks|lunch|dinner|talabat|snoonu|burger|restaurant|tea|chai|karak|قهوة|مطعم)/i.test(lower)) category = 'Dine Out';
      else if (/(carrefour|lulu|monoprix|grocery|supermarket|market|بقالة|سوبرماركت)/i.test(lower)) category = 'Grocery';
      else if (/(woqod|fuel|petrol|uber|karwa|metro|parking|careem|بنزين|مواصلات)/i.test(lower)) category = 'Transport';
      else if (/(rent|kahramaa|ooredoo|vodafone|wifi|electric|water|ايجار|كهرباء)/i.test(lower)) category = 'Rent & Housing';
      else if (/(school|kids|family|pharmacy|doctor|clinic|مدرسة|صيدلية)/i.test(lower)) category = 'Family & Kids';
      else if (/(netflix|icloud|spotify|youtube|adobe|xbox|gym|subscription|اشتراك)/i.test(lower)) category = 'Subscriptions';
    }
    if (!label) label = category === 'Income' ? 'Income Deposit' : category;
    return { label, amountFloat, origCurrency, origCurrencyExplicit: Boolean(currMatch), type, account, accountExplicit, category };
  }

  function parseBankSms(text, state) {
    const clean = normalizeDigits(text).replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim();
    if (!clean) return null;
    if (/\b(otp|pin|passcode|cvv|verification (?:code|number)|secure code|security code|auth(?:entication)? code|one[ -]?time[ -]?(?:password|passcode|pin|code))\b|رمز سري|الرقم السري|رمز تحقق|رمز التحقق|رمز التأكيد|رمز التفعيل|رمز المرور|تصدیقی کوڈ|او ٹی پی|كلمة المرور لمرة واحدة|لا تشارك/i.test(clean)) {
      return { error: 'Filtered out: security OTP detected.' };
    }
    if (/not (?:authorised|debited|paid)|could not be processed|لم يتم|تعذر|غير ناجح|رد کر|منسوخ/i.test(clean)) return {error:'Unsuccessful payment. Nothing saved.'};
    if (/\b(?:scheduled|upcoming|due date|will be debited|attempted|payment request)\b/i.test(clean))return {error:'Check your bank for a completed payment first.'};
    const riyalFallback = ['QAR', 'SAR', 'OMR'].includes(state.currency) ? state.currency : 'SAR';
    const currMap = { 'ر.ق': 'QAR', 'ريال قطري': 'QAR', 'د.إ': 'AED', 'درهم إماراتي': 'AED', 'درهم اماراتي': 'AED', 'درهم': 'AED', 'ر.س': 'SAR', 'ريال سعودي': 'SAR', 'ريال عماني': 'OMR', 'ريال': riyalFallback, 'د.ك': 'KWD', 'دينار كويتي': 'KWD', 'د.ب': 'BHD', 'دينار بحريني': 'BHD', 'ر.ع': 'OMR' };
    const balCurrPat = '(?:[A-Z]{3}|ر\\.ق|د\\.إ|ر\\.س|د\\.ك|ر\\.ع|د\\.ب|ريال قطري|ريال سعودي|ريال عماني|درهم إماراتي|درهم اماراتي|درهم|ريال)';
    const transaction = clean
      .replace(/(?:ending(?: in)?|[*xX•]{2,})\s*\d{4}(?!\d)/gi, ' ')
      .replace(new RegExp(`(?:available balance|avail bal|avl\\.?\\s*bal|current balance|balance|bal\\.?|الرصيد المتاح|الرصيد)\\s*[:=]?\\s*(?:${balCurrPat}\\s*[\\d,.]+|[\\d,.]+\\s*${balCurrPat})`, 'gi'), ' ');
    if (/(?:^|\s)\d{1,3},\d{1,2}(?:,|\.|$|\s)/.test(transaction)) return { error: 'Malformed amount format in SMS. Please review manually.' };
    const amtNum = '(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,3})?';
    const currTok = '(QAR|AED|SAR|KWD|OMR|BHD|JOD|USD|EUR|GBP|PKR|INR|EGP|PHP|BDT|TRY|MYR|ريال قطري|ريال سعودي|ريال عماني|درهم إماراتي|درهم اماراتي|دينار كويتي|دينار بحريني|ر\\.ق|د\\.إ|ر\\.س|د\\.ك|د\\.ب|ر\\.ع|درهم|ريال)';
    const amtMatch = transaction.match(new RegExp(`${currTok}\\s*(${amtNum})|(${amtNum})\\s*${currTok}`, 'i'));
    const rawAmt = amtMatch ? (amtMatch[2] || amtMatch[3]).replace(/,/g, '') : '';
    const rawCurrRaw = amtMatch ? (amtMatch[1] || amtMatch[4] || '').trim() : state.currency;
    const smsCurr = currMap[rawCurrRaw] || rawCurrRaw.toUpperCase() || state.currency;
    const amountFloat = rawAmt ? parseFloat(rawAmt) : 0;
    if (amtMatch && /^(?:\.\d|\d)/.test(transaction.slice(amtMatch.index+amtMatch[0].length)))return {error:'Check amount precision.'};
    if (!amountFloat || !Number.isSafeInteger(toMinor(amountFloat,smsCurr)) || fromMinor(toMinor(amountFloat,smsCurr),smsCurr)!==amountFloat) return { error: 'No valid transaction amount detected in SMS.' };
    if (/\b(declined|denied|rejected|cancelled|canceled|failed|unsuccessful|insufficient funds|not (?:completed|approved|processed|successful|authorized))\b|مرفوض|تم رفض|تم إلغاء|لم تتم|لم تنجح|فشلت/i.test(clean)) return { error: 'This alert describes an unsuccessful transaction; nothing was saved.' };
    if (!/\b(debit(?:ed)?|credit(?:ed)?|purchase|charged|spend|spent|payment|paid|withdraw(?:al|n)?|deposit(?:ed)?|received|refund(?:ed)?|transfer(?:red)?|salary|card|fee|fees|charge)\b|رسوم|خصم|شراء|دفع|سحب|إيداع|ايداع|راتب|حوالة|بطاقة|استرداد|مسترد/i.test(clean)) return { error: 'No completed transaction indicator detected. Review your bank alert manually.' };
    const fee=/\b(?:service fee|bank fee|monthly fee|annual fee|bank charges?)\b|رسوم بنكية/i.test(clean);
    const bankTag = (clean.match(/\b(QNB|CBQ|QIB|Dukhan|Al\s*Rajhi|SNB|AlAhli|ENBD|ADCB|FAB|Mashreq|NBK|KFH|Bank\s*Muscat|الراجحي|الأهلي|قطر الوطني)\b/i) || [])[1] || '';
    const merchMatch = clean.match(/(?:at|merchant|pos|purchase\s+from|لدى)\s+([A-Za-z0-9 &.\-\u0600-\u06FF]{2,40})/i)
      || clean.match(/(?:في|من)\s+([A-Za-z0-9 &.\-\u0600-\u06FF]{2,40})/i);
    let merchant = merchMatch ? merchMatch[1].replace(/\b(using|on|card|with|via|avl|bal|available|ببطاقة|بتاريخ|الرصيد)\b.*$/i, '').trim() : '';
    merchant=merchant.split(/\d{4,}|رقم البطاقة|الرصيد|ببطاقة|بتاريخ/)[0].trim();
    if(fee)merchant='Bank fee';
    if (!merchant) merchant = bankTag ? `${bankTag} Transaction` : 'Bank Card Purchase';
    const parsed = parseNaturalInput(`${merchant} ${amountFloat} ${smsCurr}`, state);
    parsed.amountFloat=amountFloat;
    const isExplicitDebit = /\b(debited|debit\s+of|purchase|purchased|spent|paid|withdrawn|withdrawal|charged)\b|تم\s+خصم|خصم|شراء|دفع|سحب/i.test(clean);
    const isExplicitCredit = /\b(credited|deposited|received|refund(?:ed)?|salary\s+(?:credited|deposited|received|paid|transfer))\b|إيداع|ايداع|استرداد|مسترد|حوالة واردة|تم إضافة|تم اضافة|إيداع الراتب|ايداع الراتب|تحويل راتب/i.test(clean);
    if (fee){parsed.category='Bank fees';parsed.type='expense'}
    else if (isExplicitCredit && !isExplicitDebit) {
      parsed.type = 'income';
      parsed.category = 'Income';
    } else if (isExplicitDebit) {
      parsed.type = 'expense';
    } else if (/\bsalary\b|راتب/i.test(clean)) {
      parsed.type = 'income';
      parsed.category = 'Income';
    }
    const debitCard = /\bdebit[ -]card\b|بطاقة خصم|بطاقة صراف/i.test(clean);
    const creditCard = /\b(?:credit[ -]card|cc)\b|بطاقة ائتمانية|بطاقة الائتمان/i.test(clean);
    // The word "credited" describes an incoming payment, not a credit card.
    parsed.account = creditCard && !debitCard ? 'cc' : 'salary';
    const digits=clean.match(/(?:ending(?: in)?|card|account|بطاقة|حساب|کارڈ)\s*(?:no\.?|number)?\s*[:#-]?\s*[*xX•-]*(\d{4})(?!\d)/i);
    if(digits){
      const hits=Object.values(state.accounts||{}).filter(a=>['credit_card','debit','savings'].includes(a.type) &&
        (!creditCard||a.type==='credit_card') && (!debitCard||a.type!=='credit_card') &&
        String(a.accountNumber||'').replace(/\D/g,'').endsWith(digits[1]));
      if(hits.length===1)parsed.account=hits[0].id;
    }
    parsed.isTransfer=/\btransfer(?:red)?\b|حوالة|تحويل|منتقلی/i.test(clean);
    parsed.origCurrency = smsCurr;
    return parsed;
  }


  // Accept local iOS Shortcuts deep links and browser fragments. A browser fragment
  // is intentionally preferred: it is not sent in the hosting request.
  function extractBankSmsFromUrl(rawUrl) {
    try {
      const url = new URL(rawUrl);
      if (url.protocol === 'mizanwealth:' && url.hostname !== 'review') return '';
      if (!['https:', 'http:', 'mizanwealth:'].includes(url.protocol)) return '';
      const fragment = new URLSearchParams(url.hash.slice(1));
      const fromHash = fragment.get('sms') || fragment.get('share_text') || '';
      const fromQuery = url.protocol === 'mizanwealth:' ? (url.searchParams.get('sms') || url.searchParams.get('share_text') || '') : '';
      const raw = fromHash || fromQuery || '';
      return raw.slice(0, 4000).trim();
    } catch (_) { return ''; }
  }

  // Card balances are amounts owed; money credited/refunded reduces that debt.
  // Opening balances retain their existing debt sign.
  function transactionBalanceDelta(type, accountType, amountMinor) {
    const amount = Math.round(Number(amountMinor) || 0);
    if (type === 'opening') return amount;
    if (type === 'income' || type === 'saving') return accountType === 'credit_card' ? -amount : amount;
    if (type === 'expense' || type === 'investment') return accountType === 'credit_card' ? amount : -amount;
    return 0;
  }

  function parseBankCsv(csvText, state) {
    const rawLines = String(csvText || '').replace(/^\uFEFF/, '').split(/\r?\n/).filter((l) => l.trim());
    if (rawLines.length < 2) return [];
    const splitCsvRow = (row) => {
      const cols = [];
      let cur = '', inQ = false;
      for (let i = 0; i < row.length; i++) {
        const ch = row[i];
        if (ch === '"') {
          if (inQ && row[i + 1] === '"') { cur += '"'; i++; }
          else inQ = !inQ;
        } else if (ch === ',' && !inQ) { cols.push(cur.trim()); cur = ''; }
        else cur += ch;
      }
      cols.push(cur.trim());
      return cols;
    };
    const header = splitCsvRow(rawLines[0]).map((h) => h.toLowerCase());
    const idxDate = header.findIndex((h) => /date|تاريخ/.test(h));
    const idxDesc = header.findIndex((h) => /desc|label|merchant|narration|detail|particular|الوصف|التاجر/.test(h));
    const idxAmt = header.findIndex((h) => /^amount$|value|المبلغ/.test(h));
    const idxDebit = header.findIndex((h) => /\b(debit|withdraw(?:al)?|outflow|out)\b|سحب|مدين/.test(h));
    const idxCredit = header.findIndex((h) => /\b(credit|deposit|inflow|in)\b|إيداع|دائن/.test(h));
    const idxCurr = header.findIndex((h) => /curr|العملة/.test(h));
    const idxType = header.findIndex((h) => /^type$|النوع/.test(h));
    const parsedRows = [];
    for (let i = 1; i < rawLines.length && parsedRows.length < 250; i++) {
      const cols = splitCsvRow(rawLines[i]);
      if (cols.length < 2) continue;
      const rawDate = idxDate >= 0 ? (cols[idxDate] || '') : '';
      let dateISO = todayISO();
      const isoM = rawDate.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
      const dmyM = rawDate.match(/(\d{1,2})[-/](\d{1,2})[-/](\d{4})/);
      if (isoM) dateISO = `${isoM[1]}-${isoM[2].padStart(2, '0')}-${isoM[3].padStart(2, '0')}`;
      else if (dmyM) dateISO = `${dmyM[3]}-${dmyM[2].padStart(2, '0')}-${dmyM[1].padStart(2, '0')}`;
      if (idxDate >= 0 && (!isoM && !dmyM || toISO(parseISO(dateISO)) !== dateISO)) continue;
      const label = ((idxDesc >= 0 ? cols[idxDesc] : cols[1]) || 'Bank Entry').replace(/^'+/, '').trim() || 'Bank Entry';
      let amountFloat = 0;
      let type = 'expense';
      if (idxDebit >= 0 || idxCredit >= 0) {
        const dVal = idxDebit >= 0 ? parseFloat(normalizeDigits(cols[idxDebit] || '').replace(/[^0-9.-]/g, '')) || 0 : 0;
        const cVal = idxCredit >= 0 ? parseFloat(normalizeDigits(cols[idxCredit] || '').replace(/[^0-9.-]/g, '')) || 0 : 0;
        if (cVal > 0 && dVal === 0) { amountFloat = Math.abs(cVal); type = 'income'; }
        else if (dVal !== 0) { amountFloat = Math.abs(dVal); type = 'expense'; }
      } else if (idxAmt >= 0) {
        const aVal = parseFloat(normalizeDigits(cols[idxAmt] || '').replace(/[^0-9.-]/g, '')) || 0;
        amountFloat = Math.abs(aVal);
        if (idxType >= 0 && /income|credit/i.test(cols[idxType] || '')) type = 'income';
        else if (aVal > 0 && /(salary|deposit|credit|refund)/i.test(label)) type = 'income';
      }
      if (!amountFloat || amountFloat <= 0) continue;
      const origCurrency = (idxCurr >= 0 && cols[idxCurr]) ? cols[idxCurr].trim().toUpperCase() : state.currency;
      if (!Object.prototype.hasOwnProperty.call(ASSET_USD_RATES, origCurrency)) continue;
      const nlp = parseNaturalInput(`${label} ${amountFloat} ${origCurrency}`, state);
      parsedRows.push({
        dateISO,
        label,
        amountFloat,
        origCurrency,
        type,
        category: type === 'income' ? 'Income' : (nlp.category || 'Dine Out'),
        selected: true
      });
    }
    return parsedRows;
  }

  // Read only confirmed expenses. A suggestion is never a ledger entry.
  function recurringCandidates(transactions, bills, today = todayISO()) {
    const normalize = value => String(value || '').normalize('NFKC').toLowerCase()
      .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const known = new Set(bills.map(b => normalize(b.name)));
    const generic = /^(?:unknown|other|miscellaneous|uncategorized|bank entry|bank card purchase|(?:quick )?expense|purchase|payment|subscription[s]?|(?:.* )?transaction|card payment|transfer|شراء|مصاريف|ادائیگی)$/u;
    const month = iso => Number(iso.slice(0,4)) * 12 + Number(iso.slice(5,7));
    const thisMonth = month(today);
    const groups = new Map();
    for (const tx of transactions) {
      if (tx.type !== 'expense' || tx.owner === 'spouse' || tx.pending || tx.confirmed === false ||
          tx.fromAccount || tx.toAccount || !tx.account || tx.account === 'external' ||
          !Number.isSafeInteger(tx.amountMinor) || tx.amountMinor <= 0 ||
          typeof tx.label !== 'string' || /^(?:sub|bill)\s*:/i.test(tx.label.trim()) ||
          /\(Part \d+\)$/i.test(tx.label) || /^(pending|draft|failed|reversed|cancelled)$/i.test(tx.status)) continue;
      const iso = tx.dateISO;
      if (!/^\d{4}-\d\d-\d\d$/.test(iso) || iso > today || month(iso) < thisMonth-4 ||
          toISO(parseISO(iso)) !== iso) continue;
      const merchant = normalize(tx.label);
      if (!/\p{L}/u.test(merchant) || merchant.length < 2 || generic.test(merchant) ||
          merchant === normalize(tx.category) || known.has(merchant)) continue;
      const key = JSON.stringify([tx.account,merchant]);
      if (!groups.has(key)) groups.set(key,new Map());
      const months = groups.get(key), m = month(iso);
      // Any second expense in the month makes the pattern ambiguous.
      months.set(m,months.has(m) ? null : tx);
    }
    const result = [];
    for (const [key,months] of groups) {
      const latest = Math.max(...months.keys());
      const payments = [months.get(latest),months.get(latest-1),months.get(latest-2)];
      const [last,previous] = payments;
      if (!payments.every(Boolean) || diffDaysInclusive(last.dateISO,today)>41) continue;
      const amounts = payments.map(t=>t.amountMinor);
      const min = Math.min(...amounts);
      if (Math.max(...amounts)-min > Math.floor(min*0.15)) continue;
      const days = payments.map(t=>Number(t.dateISO.slice(-2)));
      const monthEnd = payments.every(t => {
        const date = parseISO(t.dateISO);
        return date.getDate() === daysInMonth(date.getFullYear(),date.getMonth());
      });
      if (Math.max(...days)-Math.min(...days)>3) continue;
      const day = monthEnd ? 31 : days.sort((a,b)=>a-b)[1];
      result.push({name:last.label.trim(),account:last.account,amountMinor:last.amountMinor,
        previousMinor:previous.amountMinor,day,dateISO:last.dateISO,sourceId:last.id,key});
    }
    return result.sort((a,b)=>b.dateISO.localeCompare(a.dateISO)||a.key.localeCompare(b.key));
  }

  // Limit a budget estimate by actual recorded spendable balances, reserving
  // outstanding card obligations and unpaid bills. These are estimates from logs.
  // Forecast monthly occurrences through the last day before salary.
  // Paid flags apply to one calendar month, even across a shifted payday.
  function remitQuote(value,code,rate,fee,homeInput=false,targetCode=null){
    if(![value,rate,fee].every(Number.isFinite)||value<=0||rate<=0||fee<0)return null;
    const targetDec = targetCode ? getDecimals(targetCode) : 2;
    const targetFactor = Math.pow(10, targetDec);
    const principal=toMinor(homeInput?value/rate:value,code),feeMinor=toMinor(fee,code);
    const received=homeInput?value:Math.round(value*rate*targetFactor)/targetFactor;
    if(!Number.isSafeInteger(principal+feeMinor)||principal<=0||received<=0||!Number.isSafeInteger(Math.round(received*targetFactor))||
       fromMinor(feeMinor,code)!==fee || (homeInput?Math.round(value*targetFactor)/targetFactor!==value:fromMinor(principal,code)!==value))return null;
    return {principal,feeMinor,total:principal+feeMinor,received,rate,base:code,targetCode:targetCode||null};
  }

  function cardProgress(account,transactions,today=todayISO()){
    const s=account.statement;
    const valid=d=>typeof d==='string' && /^\d{4}-\d\d-\d\d$/.test(d) && d>='1970-01-01' && toISO(parseISO(d))===d;
    if(!s || !valid(s.issued)|| !valid(s.due)||s.issued>today||s.due<=s.issued||
       !Number.isSafeInteger(s.total)||s.total<=0||!Number.isSafeInteger(s.minimum)||
       s.minimum<0||s.minimum>s.total||![-1,0,1,3,7].includes(s.lead))return null;
    let paid=0;
    for(const t of transactions){
      const isRepayment = t.type==='transfer' && t.toAccount===account.id && t.fromAccount && t.fromAccount!==account.id;
      const isRefund = t.type==='income' && t.account===account.id;
      if((isRepayment || isRefund) &&
        t.dateISO>=s.issued && t.dateISO<=today && Number.isSafeInteger(t.amountMinor) && t.amountMinor>0)
        paid+=Math.min(t.amountMinor,s.total-paid);
    }
    const remaining=s.total-paid,minimum=Math.max(0,s.minimum-paid);
    const reminder=parseISO(s.due);
    reminder.setDate(reminder.getDate()-Math.max(0,s.lead));
    const remind=s.lead>=0 && remaining>0 && today>=toISO(reminder) && (today<=s.due||minimum>0);
    return {remaining,minimum,paid,remind};
  }

  function cardCalendar(due,lead,uid){
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
    const date=due.replace(/-/g,'');
    return ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mizan Wealth//Reminder//EN','BEGIN:VEVENT',
      'UID:'+uid.replace(/[^a-zA-Z0-9-]/g,'')+'-'+date+'@mizan','DTSTAMP:'+stamp,
      'DTSTART;VALUE=DATE:'+date,'SUMMARY:Payment reminder','CLASS:PRIVATE',
      'BEGIN:VALARM','TRIGGER:'+(lead?'-P'+lead+'D':'PT0S'),'ACTION:DISPLAY','DESCRIPTION:Payment reminder',
      'END:VALARM','END:VEVENT','END:VCALENDAR',''].join('\r\n');
  }

  function billCalendar(bills,today,currency,includeDetails=false){
    const end=parseISO(today);
    end.setDate(end.getDate()+62);
    const escapeText=s=>String(s).replace(/[\r\n]+/g,' ').replace(/[\\;,]/g,'\\$&');
    const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+Z/,'Z');
    const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mizan Wealth//Bills//EN'];
    bills.forEach((bill,index)=>{
      const next=paydaySchedule([bill],today,toISO(end)).find(row=>!row.overdue);
      if(!next)return;
      const date=next.date.replace(/-/g,'');
      const summary=includeDetails?escapeText(next.name+' ('+formatMoney(next.amountMinor,currency)+')'):'Payment reminder';
      lines.push('BEGIN:VEVENT','UID:'+date+'-'+index+'@mizan','DTSTAMP:'+stamp,
        'DTSTART;VALUE=DATE:'+date,'SUMMARY:'+summary,'END:VEVENT');
    });
    return [...lines,'END:VCALENDAR',''].join('\r\n');
  }

  function paydaySchedule(bills,today,endISO,cycleStartISO='',cycleKey=''){
    const anchorISO=cycleStartISO||today;
    const start=parseISO(anchorISO),end=parseISO(endISO);
    const cursor=new Date(start.getFullYear(),start.getMonth(),1);
    const rows=[];
    const seen=new Set();
    while(cursor<=end){
      const year=cursor.getFullYear(),month=cursor.getMonth();
      const ym=toISO(cursor).slice(0,7);
      for(const bill of bills){
        if(cycleKey && bill.paidCycles && bill.paidCycles[cycleKey])continue;
        if(cycleStartISO && bill.paid && (!bill.lastCycleKey || bill.lastCycleKey===cycleKey))continue;
        if(!cycleStartISO && bill.paid && (bill.lastLoggedYM||today.slice(0,7))===ym)continue;
        const day=Math.min(daysInMonth(year,month),Math.max(1,Math.trunc(bill.day)||1));
        const date=toISO(new Date(year,month,day));
        if(cycleStartISO && date<cycleStartISO)continue;
        if(date<=endISO){
          const key=(bill.id||bill.name)+'|'+date;
          if(seen.has(key))continue;
          seen.add(key);
          rows.push({id:bill.id||'',name:bill.name,category:bill.category||'',date,amountMinor:bill.amountMinor,overdue:date<today});
        }
      }
      cursor.setMonth(cursor.getMonth()+1);
    }
    return rows.sort((a,b)=>a.date.localeCompare(b.date));
  }

  function computeDailySpendLimit(remainingBudgetMinor, daysLeft, debitCashMinor, cardDebtMinor, unpaidBillsMinor) {
    const positive = n => Math.max(0, Number(n) || 0);
    const cashLimit = Math.max(0, positive(debitCashMinor) - positive(cardDebtMinor) - positive(unpaidBillsMinor));
    const availableMinor = Math.min(positive(remainingBudgetMinor), cashLimit);
    const dailyMinor = Math.floor(availableMinor / Math.max(1, Math.floor(Number(daysLeft) || 1)));
    return { availableMinor, dailyMinor };
  }

  // --- 4-Madhhab Zakat Engine ---
  function computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor) {
    const c = state.currency;
    const madhhab = state.madhhab || 'hanafi';
    const nisabBasis = state.nisabBasis || (madhhab === 'hanafi' ? 'silver' : 'gold');
    const gold24MinorPerGram = toMinor(state.gold24PricePerGram || fromMinor(scaleMinorFromQar(437, c), c), c);
    const silverMinorPerGram = toMinor(state.silverPricePerGram || fromMinor(scaleMinorFromQar(5.15, c), c), c);

    const nisabMinor = nisabBasis === 'silver' ? Math.round(612.36 * silverMinorPerGram) : Math.round(85 * gold24MinorPerGram);
    const cashAccounts = getActiveAccounts(true).filter((a) => a.type !== 'credit_card');
    const cashMinor = cashAccounts.reduce((s, a) => s + Math.max(0, a.balanceMinor), 0);
    const stockMethod = state.zakatStockMethod || 'full';
    const rawStocksMinor = state.modules.investments ? state.holdings.reduce((s, h) => s + getHoldingValueMinor(h, c), 0) : 0;
    const stocksMinor = stockMethod === 'long_term' ? Math.round(rawStocksMinor * 0.25) : rawStocksMinor;

    let goldInvestmentMinor = 0, goldJewelryMinor = 0;
    if (state.modules.gold) {
      state.goldLots.forEach((lot) => {
        const val = getGoldLotValueMinor(lot, c);
        if (lot.usage === 'jewelry') goldJewelryMinor += val;
        else goldInvestmentMinor += val;
      });
    }
    const taxableGoldMinor = madhhab === 'hanafi' ? (goldInvestmentMinor + goldJewelryMinor) : goldInvestmentMinor;

    let loansGivenMinor = 0, loansBorrowedMinor = 0;
    if (state.modules.loans) {
      state.loans.forEach((l) => {
        const rem = Math.max(0, l.amountMinor - l.repaidMinor);
        if (l.dir === 'given') loansGivenMinor += rem;
        else loansBorrowedMinor += rem;
      });
    }
    const overdraftMinor = cashAccounts.reduce((s, a) => s + Math.max(0, -(Number(a.balanceMinor) || 0)), 0);
    const ccOwedMinor = getActiveAccounts(true).filter(a => a.type === 'credit_card').reduce((sum, a) => sum + Math.max(0, Number(a.balanceMinor) || 0), 0);
    const totalDebtsDeducted = ccOwedMinor + loansBorrowedMinor + overdraftMinor;

    let otherAssetsZakatableMinor = 0;
    const zakatableOtherAssets = Array.isArray(state.otherAssets) ? state.otherAssets.filter((a) => a.zakatable) : [];
    if (typeof getOtherAssetValueMinor === 'function') {
      zakatableOtherAssets.forEach((a) => { otherAssetsZakatableMinor += getOtherAssetValueMinor(a, c); });
    }
    const grossZakatable = cashMinor + stocksMinor + taxableGoldMinor + loansGivenMinor + otherAssetsZakatableMinor;
    const netZakatable = Math.max(0, grossZakatable - totalDebtsDeducted);
    const aboveNisab = netZakatable >= nisabMinor;
    const totalZakatDue = aboveNisab ? Math.round(netZakatable * 0.025) : 0;
    const hawlStart = state.hawlStartDate || todayISO();
    const paidMinor = state.zakatPayments.filter(p => p.date >= hawlStart && p.date <= todayISO()).reduce((s, p) => s + (Number(p.amountMinor) || 0), 0);
    const remainingDue = Math.max(0, totalZakatDue - paidMinor);
    const elapsedDays = Math.max(0, diffDaysInclusive(hawlStart, todayISO()) - 1);
    const hawlDaysRemaining = Math.max(0, 354 - elapsedDays);
    const hawlCompleted = elapsedDays >= 354;
    const payableNow = (aboveNisab && hawlCompleted) ? totalZakatDue : 0;

    const ruleNotes = {
      hanafi: 'Hanafi rule: Silver Nisab (612.36g) protects the poor, all gold jewelry is zakatable, and credit cards & borrowed loans are deducted.',
      shafii: "Shafi'i rule: Personal worn gold jewelry is exempt; bullion, cash, investments, and recoverable receivables above Nisab are zakatable at 2.5%.",
      maliki: 'Maliki rule: Personal worn jewelry is exempt; liquid cash, investments, bullion, and debts owed to you are zakatable after Hawl completion.',
      hanbali: 'Hanbali rule: Personal worn jewelry is exempt; cash, investments, bullion, and net receivables are assessed after deducting immediate liabilities.'
    };

    return {
      madhhab, nisabBasis, stockMethod, rawStocksMinor, nisabMinor, cashMinor, stocksMinor, goldInvestmentMinor,
      goldJewelryMinor, taxableGoldMinor, loansGivenMinor, ccOwedMinor, loansBorrowedMinor,
      overdraftMinor, totalDebtsDeducted, netZakatable, aboveNisab, hawlCompleted, payableNow, totalZakatDue, paidMinor, remainingDue,
      otherAssetsZakatableMinor,
      staleZakatableAssets: hawlDaysRemaining <= 30
        ? zakatableOtherAssets.filter((a) => diffDaysInclusive(a.updatedAtISO || '2000-01-01', todayISO()) > 30)
        : [],
      hawlStart, elapsedDays, hawlDaysRemaining, ruleNote: ruleNotes[madhhab] || ruleNotes.hanafi
    };
  }

  // --- AES-256-GCM Backup Encryption ---
  async function deriveAesKey(password, salt) {
    const keyMat = await window.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']);
    return window.crypto.subtle.deriveKey(
      { name: 'PBKDF2', salt, iterations: 120000, hash: 'SHA-256' },
      keyMat, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']
    );
  }
  async function createBackupFileObject(stateObj, passphrase) {
    if (passphrase && (!window.crypto || !window.crypto.subtle)) {
      throw new Error('Encryption requires a secure browser or the native app. No plaintext backup was created.');
    }
    if (passphrase) {
      const salt = window.crypto.getRandomValues(new Uint8Array(16));
      const iv = window.crypto.getRandomValues(new Uint8Array(12));
      const key = await deriveAesKey(passphrase, salt);
      const cipher = await window.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(JSON.stringify(stateObj)));
      return { mizanBackupVersion: 2, encrypted: true, algorithm: 'AES-256-GCM', salt: Array.from(salt), iv: Array.from(iv), ciphertext: Array.from(new Uint8Array(cipher)) };
    }
    return { mizanBackupVersion: 2, encrypted: false, exportedAt: new Date().toISOString(), payload: stateObj };
  }
  function checkRestore(data){
    const invalid=()=>{throw new Error('Invalid backup. Your records have not changed.')};
    function inspect(obj,depth=0){
      if(depth>32)invalid();
      if(!obj||typeof obj!=='object')return;
      for(const [key,value] of Object.entries(obj)){
        if(['__proto__','prototype','constructor'].includes(key))invalid();
        if((key==='id'||key==='style'||key==='dateISO'||key==='color')&&typeof value==='string'&&/[<>"'\x00-\x1f]/.test(value))invalid();
        if(key.endsWith('Minor')&&value!=null&&!Number.isSafeInteger(value))invalid();
        inspect(value,depth+1);
      }
    }
    if(!data||typeof data!=='object'||Array.isArray(data))invalid();
    inspect(data);
    if(!data.accounts){
      if(Array.isArray(data.expenses))return;
      invalid();
    }
    if(!Object.hasOwn(CURRENCIES,data.currency)||!Array.isArray(data.transactions)||!Object.keys(data.accounts).length)invalid();
    for(const [id,a] of Object.entries(data.accounts)){
      if(!a||a.id!==id||typeof a.name!=='string'||!Number.isSafeInteger(a.balanceMinor))invalid();
      if(a.statement&&!cardProgress(a,[],a.statement.issued))invalid();
    }
    const validTxTypes = new Set(['expense', 'income', 'transfer', 'adjustment']);
    for(const t of data.transactions){
      if(!t||!Number.isSafeInteger(t.amountMinor)||t.amountMinor<0||typeof t.label!=='string'||typeof t.dateISO!=='string'||(t.type&&!validTxTypes.has(t.type)))invalid();
      if(t.feeMinor!=null&&(!t.remittance||t.feeMinor<0||t.feeMinor>t.amountMinor))invalid();
    }
  }
  async function restoreBackupFileObject(parsed, passphrase) {
    if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup file.');
    if (parsed.encrypted) {
      if (!passphrase) throw new Error('Passphrase required to unlock encrypted backup.');
      if (!window.crypto || !window.crypto.subtle) throw new Error('Encrypted restore requires HTTPS or localhost.');
      const key = await deriveAesKey(passphrase, new Uint8Array(parsed.salt));
      const plain = await window.crypto.subtle.decrypt({ name: 'AES-GCM', iv: new Uint8Array(parsed.iv) }, key, new Uint8Array(parsed.ciphertext));
      return JSON.parse(new TextDecoder().decode(plain));
    }
    return parsed.payload || parsed;
  }

  // --- Offline SVG Icons ---
  const SVG_PATHS = {
    plus: '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
    activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    sparkles: '<path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.86 1 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
    palette: '<circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
    moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
    eyeOff: '<path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
    sms: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
    chevLeft: '<polyline points="15 18 9 12 15 6"/>',
    chevRight: '<polyline points="9 18 15 12 9 6"/>',
    chevDown: '<polyline points="6 9 12 15 18 9"/>',
    zap: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
    banknote: '<rect width="20" height="12" x="2" y="6" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/>',
    spreadsheet: '<path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/><polyline points="14 2 14 8 20 8"/><path d="M8 13h2"/><path d="M8 17h2"/><path d="M14 13h2"/><path d="M14 17h2"/>',
    pencil: '<path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/>',
    trash: '<path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>',
    x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
    check: '<path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/>',
    scale: '<path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z"/><path d="M7 21h10"/><path d="M12 3v18"/><path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2"/>',
    calendar: '<rect width="18" height="18" x="3" y="4" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
    camera: '<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>',
    split: '<path d="M16 3h5v5"/><path d="M8 3H3v5"/><path d="M12 22v-8.3a4 4 0 0 0-1.172-2.872L3 3"/><path d="m15 9 6-6"/>',
    image: '<rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>',
    arrowUp: '<line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/>',
    arrowDown: '<line x1="12" y1="5" x2="12" y2="19"/><polyline points="19 12 12 19 5 12"/>',
    hardDrive: '<line x1="22" y1="12" x2="2" y2="12"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
    sliders: '<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',
    swap: '<path d="m16 3 4 4-4 4"/><path d="M20 7H4"/><path d="m8 21-4-4 4-4"/><path d="M4 17h16"/>',
    command: '<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3H6a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3V6a3 3 0 0 0-3-3 3 3 0 0 0-3 3 3 3 0 0 0 3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>',
    refresh: '<path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16"/><path d="M8 16H3v5"/>',
    repeat: '<path d="m17 2 4 4-4 4"/><path d="M3 11v-1a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v1a4 4 0 0 1-4 4H3"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    fingerprint: '<path d="M2 12C2 6.5 6.5 2 12 2a10 10 0 0 1 8 4"/><path d="M5 19.5C5.5 18 6 15 6 12c0-.7.12-1.37.34-2"/><path d="M17.29 21.02c.12-.6.43-2.3.5-3.02"/><path d="M12 10a2 2 0 0 0-2 2c0 1.02-.1 2.51-.26 4"/><path d="M8.65 22c.21-.66.45-1.32.57-2"/><path d="M14 13.12c0 2.38 0 6.38-1 8.88"/><path d="M2 16h.01"/><path d="M21.8 16c.2-2 .131-5.354 0-6"/><path d="M9 6.8a6 6 0 0 1 9 5.2c0 .47 0 1.17-.02 2"/>',
    cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    trendingUp: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>'
  };

  function icon(name, size = 16) {
    const p = SVG_PATHS[name] || SVG_PATHS.sparkles;
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  }

  const ALL_BILL_CURRENCIES = ['QAR', 'AED', 'SAR', 'KWD', 'OMR', 'BHD', 'USD', 'EUR', 'GBP', 'PKR', 'INR', 'EGP', 'PHP', 'BDT', 'CAD', 'AUD', 'TRY', 'MYR', 'JOD'];
  const SUBSCRIPTION_PRESETS = [
    { name: 'Kahramaa (Water & Elec)', icon: '⚡', currency: 'QAR', amount: 350.00 },
    { name: 'DEWA (Dubai Utility)', icon: '⚡', currency: 'AED', amount: 450.00 },
    { name: 'SEC (Saudi Electricity)', icon: '⚡', currency: 'SAR', amount: 380.00 },
    { name: 'Ooredoo / Vodafone', icon: '📱', currency: 'QAR', amount: 250.00 },
    { name: 'STC / Mobily', icon: '📱', currency: 'SAR', amount: 230.00 },
    { name: 'e& (Etisalat) / du', icon: '📱', currency: 'AED', amount: 299.00 },
    { name: 'School Tuition', icon: '🎓', currency: 'QAR', amount: 2500.00 },
    { name: 'Domestic Help / Driver', icon: '🏡', currency: 'QAR', amount: 1800.00 },
    { name: 'Rent Cheque', icon: '🏠', currency: 'QAR', amount: 4500.00 },
    { name: 'Netflix', icon: '🎬', currency: 'USD', amount: 15.99 },
    { name: 'Apple iCloud+', icon: '☁️', currency: 'USD', amount: 2.99 },
    { name: 'Spotify', icon: '🎵', currency: 'USD', amount: 5.99 },
    { name: 'YouTube Premium', icon: '📺', currency: 'USD', amount: 7.99 },
    { name: 'ChatGPT Plus', icon: '🤖', currency: 'USD', amount: 20.00 }
  ];

  const WORKER_URL = 'https://mizanwealth.ahsantahirg95.workers.dev';
  const DAILY_CATALOG_KEY = 'mizan_daily_catalog_v1';
  let psxMapCache = { ts: 0, map: {} };
  let mufapCache = { ts: 0, funds: [] };

  function normalizeCatalogItem(item) {
    const s = String(item.symbol || item.s || '').toUpperCase().trim();
    const y = String(item.yahoo || item.y || s).toUpperCase().trim();
    const n = String(item.name || item.n || s).trim();
    const e = String(item.exchange || item.e || 'Global').trim();
    const c = String(item.currency || item.c || 'USD').toUpperCase().trim();
    let t = item.assetType || item.t || '';
    if (!t) {
      const nl = n.toLowerCase();
      if (nl.includes('etf')) t = 'ETF';
      else if (nl.includes('fund') || y.startsWith('MF:') || y.startsWith('PKMF:')) t = 'FUND';
      else if (nl.includes('sukuk') || nl.includes('reit')) t = 'SUKUK_REIT';
      else t = 'STOCK';
    }
    return { s, y, n, e, c, t, ref: Number(item.refPrice || item.ref || 0) , shariah: typeof item.shariah === 'boolean' ? item.shariah : true };
  }

  function getCatalog() {
    const baseList = Array.isArray(global.MIZAN_POPULAR_STOCKS) ? global.MIZAN_POPULAR_STOCKS : [];
    let extra = [];
    try {
      const cached = JSON.parse(localStorage.getItem(DAILY_CATALOG_KEY) || 'null');
      if (cached && Array.isArray(cached.items)) extra = cached.items;
    } catch (_) {}
    const out = [];
    const seen = new Set();
    baseList.concat(extra).forEach((raw) => {
      const item = normalizeCatalogItem(raw);
      if (!item.s) return;
      const key = `${item.y}|${item.s}`;
      if (!seen.has(key)) { seen.add(key); out.push(item); }
    });
    return out;
  }

  async function fetchPsxTerminalMap() {
    if (Date.now() - psxMapCache.ts < 60000 && Object.keys(psxMapCache.map).length > 0) return psxMapCache.map;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch('https://psxterminal.com/api/market-data?market=REG', { signal: ctrl.signal });
      clearTimeout(timer);
      if (!res.ok) return null;
      const raw = await res.json();
      const map = {};
      const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.data) ? raw.data : (Array.isArray(raw?.stocks) ? raw.stocks : null));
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
      if (Object.keys(map).length > 0) { psxMapCache = { ts: Date.now(), map }; return map; }
    } catch (_) { clearTimeout(timer); }
    return null;
  }

  function parseMufapHtmlClient(htmlStr) {
    const out = [], seen = new Set();
    const clean = (s) => String(s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/&amp;/gi, '&').replace(/\s+/g, ' ').trim();
    const parseNum = (s) => {
      const t = clean(s).replace(/,/g, '').replace(/^(PKR|Rs\.?)/i, '').trim();
      return /^[+-]?[0-9]+(?:\.[0-9]+)?$/.test(t) ? Number(t) : NaN;
    };
    const tables = htmlStr.match(/<table[^>]*>[\s\S]*?<\/table>/gi) || [];
    tables.forEach((tbl) => {
      const trs = tbl.match(/<tr[^>]*>[\s\S]*?<\/tr>/gi) || [];
      trs.forEach((tr) => {
        if (/<th\b/i.test(tr)) return;
        const cols = [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((m) => clean(m[1]));
        if (cols.length < 3) return;
        const fundName = cols.find((v) => v && v.length >= 4 && Number.isNaN(parseNum(v)) && !/^(aaa|aa\+|aa|a\+|n\/a|-)$/i.test(v));
        if (!fundName || /^(fund name|amc|sector|category|nav|total)$/i.test(fundName)) return;
        let nav = 0;
        for (let i = cols.length - 1; i >= 0; i--) {
          const n = parseNum(cols[i]);
          if (!Number.isNaN(n) && n > 0 && n < 500000) { nav = n; break; }
        }
        const norm = fundName.replace(/[^A-Za-z0-9]/g, '').slice(0, 28).toUpperCase();
        if (!norm || seen.has(norm)) return;
        seen.add(norm);
        out.push({ symbol: `PKMF:${norm}`, yahoo: `PKMF:${norm}`, norm, rawName: fundName, nav: Number(nav.toFixed(4)), name: nav > 0 ? `${fundName} (PKR ${nav.toFixed(2)})` : fundName, exchange: 'MUFAP', currency: 'PKR', assetType: 'FUND' });
      });
    });
    return out;
  }

  async function loadAllMufapFundsClient() {
    if (Date.now() - mufapCache.ts < 900000 && mufapCache.funds.length > 0) return mufapCache.funds;
    try {
      const r = await fetch(`${WORKER_URL}/mufap`, { cache: 'no-store' });
      if (r.ok) {
        const d = await r.json();
        if (Array.isArray(d?.funds) && d.funds.length > 0) {
          const mapped = d.funds.map((f) => ({
            symbol: f.symbol, yahoo: f.symbol, norm: f.norm || f.symbol.replace(/^PKMF:/, ''),
            rawName: f.name, nav: Number(f.nav || 0),
            name: f.nav > 0 ? `${f.name} (PKR ${f.nav})` : f.name,
            exchange: 'MUFAP (Pakistan MF)', currency: 'PKR', assetType: 'FUND'
          }));
          mufapCache = { ts: Date.now(), funds: mapped };
          return mapped;
        }
      }
    } catch (_) {}
    const mufapUrl = 'https://www.mufap.com.pk/Industry/IndustryStatDaily?tab=1';
    for (const pUrl of []) { // Public CORS proxies removed for privacy; routed via WORKER_URL above
      try {
        const r = await fetch(pUrl);
        if (!r.ok) continue;
        const parsed = parseMufapHtmlClient(await r.text());
        if (parsed.length > 10) { mufapCache = { ts: Date.now(), funds: parsed }; return parsed; }
      } catch (_) {}
    }
    return mufapCache.funds;
  }

  async function refreshDailyCatalog(force = false) {
    try {
      const cached = JSON.parse(localStorage.getItem(DAILY_CATALOG_KEY) || 'null');
      if (!force && cached && (Date.now() - Number(cached.ts || 0) < 86400000) && Array.isArray(cached.items) && cached.items.length > 0) {
        return { updated: false, count: cached.items.length, ts: cached.ts };
      }
    } catch (_) {}

    const items = [];
    const [psxMap, mufapFunds] = await Promise.all([
      fetchPsxTerminalMap().catch(() => null),
      loadAllMufapFundsClient().catch(() => [])
    ]);

    if (psxMap) {
      Object.keys(psxMap).forEach((sym) => {
        items.push({ symbol: sym, yahoo: `${sym}.KA`, name: `${sym} (PSX Live)`, exchange: 'PSX-KSE', currency: 'PKR', assetType: sym.includes('ETF') ? 'ETF' : 'STOCK', refPrice: psxMap[sym] });
      });
    }
    if (Array.isArray(mufapFunds) && mufapFunds.length > 0) {
      mufapFunds.forEach((f) => items.push(f));
    }

    if (items.length > 0) {
      const ts = Date.now();
      try { localStorage.setItem(DAILY_CATALOG_KEY, JSON.stringify({ ts, items: items.slice(0, 900) })); } catch (_) {}
      return { updated: true, count: items.length, ts };
    }
    return { updated: false, count: 0, ts: 0 };
  }

  async function fetchLiveStockQuote(yahooOrSym) {
    if (!yahooOrSym) return null;
    const upper = String(yahooOrSym).toUpperCase().trim();

    if (upper.startsWith('PKMF:')) {
      try {
        const res = await fetch(`${WORKER_URL}?symbol=${encodeURIComponent(upper)}&_t=${Date.now()}`, { cache: 'no-store' });
        if (res.ok) {
          const d = await res.json();
          if (d && Number(d.price) > 0) return { price: Number(d.price), currency: 'PKR', name: d.name || upper, exchange: 'MUFAP' };
        }
      } catch (_) {}
      const allMufap = await loadAllMufapFundsClient();
      const target = upper.slice(5).replace(/[^A-Za-z0-9]/g, '');
      const match = allMufap.find((f) => f.norm === target) || allMufap.find((f) => f.norm.startsWith(target) || target.startsWith(f.norm));
      if (match && match.nav > 0) return { price: match.nav, currency: 'PKR', name: match.rawName, exchange: 'MUFAP' };
      return null;
    }

    try {
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5500);
      const res = await fetch(`${WORKER_URL}?symbol=${encodeURIComponent(upper)}&_t=${Date.now()}`, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(t);
      if (res.ok) {
        const d = await res.json();
        if (d && Number(d.price) > 0) {
          return { price: Number(d.price), currency: (d.currency || (upper.endsWith('.KA') ? 'PKR' : 'USD')).toUpperCase(), name: d.name || upper, exchange: d.exchange || '' };
        }
      }
    } catch (_) {}

    if (upper.startsWith('MF:')) {
      try {
        const res = await fetch(`https://api.mfapi.in/mf/${encodeURIComponent(upper.slice(3))}`);
        if (res.ok) {
          const d = await res.json();
          const nav = Number(d?.data?.[0]?.nav || 0);
          if (nav > 0) return { price: nav, currency: 'INR', name: d?.meta?.scheme_name || upper, exchange: 'AMFI (India MF)' };
        }
      } catch (_) {}
    }

    if (['XAU', 'XAG', 'XPT', 'XPD', 'HG', 'BTC', 'ETH', 'BTC-USD', 'ETH-USD'].includes(upper)) {
      try {
        const res = await fetch(`https://api.gold-api.com/price/${encodeURIComponent(upper.replace(/-USD$/, ''))}`);
        if (res.ok) {
          const d = await res.json();
          const px = Number(d?.price || 0);
          if (px > 0) return { price: Number(px.toFixed(px < 10 ? 4 : 2)), currency: 'USD', name: d?.name || upper };
        }
      } catch (_) {}
    }

    if (upper.endsWith('.KA')) {
      const cleanSym = upper.replace(/\.KA$/, '');
      const psxMap = await fetchPsxTerminalMap();
      if (psxMap && psxMap[cleanSym] > 0) return { price: Number(psxMap[cleanSym]), currency: 'PKR', name: cleanSym, exchange: 'PSX' };
    }

    const y1 = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(upper)}?interval=1d&range=1d`;
    for (const ep of [y1]) { // Direct / WORKER_URL only (no public third-party proxies)
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4000);
      try {
        const res = await fetch(ep, { signal: ctrl.signal });
        clearTimeout(timer);
        if (!res.ok) continue;
        const data = await res.json();
        const meta = data?.chart?.result?.[0]?.meta;
        if (meta && meta.regularMarketPrice > 0) {
          return { price: Number(meta.regularMarketPrice), currency: (meta.currency || 'USD').toUpperCase(), name: meta.longName || meta.shortName || upper, exchange: meta.exchangeName || '' };
        }
      } catch (_) { clearTimeout(timer); }
    }
    return null;
  }

  async function searchInvestmentCatalogRemote(query, assetClass = 'ALL') {
    const q = (query || '').trim();
    const qLow = q.toLowerCase();
    if (q.length < 2) return [];
    const tasks = [];
    tasks.push(
      fetch(`${WORKER_URL}/search?q=${encodeURIComponent(q)}&type=${encodeURIComponent(assetClass)}`)
        .then((r) => (r.ok ? r.json() : {}))
        .then((d) => Array.isArray(d?.results) ? d.results.map(normalizeCatalogItem) : [])
        .catch(() => [])
    );
    if (q.length >= 3 && (assetClass === 'ALL' || assetClass === 'FUND')) {
      tasks.push(
        loadAllMufapFundsClient()
          .then((list) => list.filter((f) => f.name.toLowerCase().includes(qLow) || f.symbol.toLowerCase().includes(qLow)).slice(0, 10).map(normalizeCatalogItem))
          .catch(() => [])
      );
      tasks.push(
        fetch(`https://api.mfapi.in/mf/search?q=${encodeURIComponent(q)}`)
          .then((r) => (r.ok ? r.json() : []))
          .then((list) => Array.isArray(list) ? list.slice(0, 6).map((mf) => normalizeCatalogItem({ symbol: `MF:${mf.schemeCode}`, yahoo: `MF:${mf.schemeCode}`, name: mf.schemeName, exchange: 'AMFI (India MF)', currency: 'INR', assetType: 'FUND' })) : [])
          .catch(() => [])
      );
    }
    if (assetClass === 'ALL' || assetClass === 'CRYPTO') {
      tasks.push(
        fetch(`https://api.coingecko.com/api/v3/search?query=${encodeURIComponent(q)}`)
          .then((r) => (r.ok ? r.json() : {}))
          .then((d) => Array.isArray(d?.coins) ? d.coins.slice(0, 5).map((c) => {
            const sym = `${String(c.symbol || '').toUpperCase()}-USD`;
            return normalizeCatalogItem({ symbol: sym, yahoo: sym, name: `${c.name} (${String(c.symbol || '').toUpperCase()})`, exchange: 'Crypto', currency: 'USD', assetType: 'CRYPTO' });
          }) : [])
          .catch(() => [])
      );
    }
    const ySearch = `https://query1.finance.yahoo.com/v1/finance/search?q=${encodeURIComponent(q)}&quotesCount=15&newsCount=0&enableFuzzyQuery=true`;
    tasks.push(
      Promise.resolve({ ok: false })
        .then((r) => (r.ok ? r.json() : {}))
        .then((d) => Array.isArray(d?.quotes) ? d.quotes.map((item) => {
          const sym = String(item.symbol || '').toUpperCase();
          const qt = String(item.quoteType || '').toUpperCase();
          const aType = qt === 'CRYPTOCURRENCY' ? 'CRYPTO' : (qt === 'FUTURE' ? 'COMMODITY' : (qt === 'ETF' ? 'ETF' : (qt === 'MUTUALFUND' ? 'FUND' : 'STOCK')));
          return normalizeCatalogItem({ symbol: sym, yahoo: sym, name: item.longname || item.shortname || sym, exchange: item.exchDisp || item.exchange || 'Global', currency: (item.currency || 'USD').toUpperCase(), assetType: aType });
        }).filter((x) => x.s && (assetClass === 'ALL' || x.t === assetClass)) : [])
        .catch(() => [])
    );
    const settled = await Promise.all(tasks);
    return settled.flat();
  }

  async function fetchLiveFxRates() {
    try {
      const res = await fetch('https://open.er-api.com/v6/latest/USD');
      if (!res.ok) return null;
      const data = await res.json();
      if (data && data.result === 'success' && data.rates) return data.rates;
    } catch (_) {}
    return null;
  }

  async function fetchJsonWithTimeout(url, ms = 4500) {
    const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), ms) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      return res.ok ? await res.json() : null;
    } catch (_) {
      return null;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function fetchLivePreciousMetals(baseCode = 'QAR', fxRatesUsd = null) {
    const baseUsd = (fxRatesUsd && fxRatesUsd[baseCode]) || (CURRENCIES[baseCode] && CURRENCIES[baseCode].usdRate) || 3.64;
    const dec = getDecimals(baseCode);
    const OZ_GRAMS = 31.1034768;
    const lowCode = baseCode.toLowerCase();
    let goldUsdOz = 0, silverUsdOz = 0, goldPerGramDirect = 0, silverPerGramDirect = 0, source = 'Live Spot';

    // 1. Live Spot (api.gold-api.com)
    const [gSpot, sSpot] = await Promise.all([
      fetchJsonWithTimeout('https://api.gold-api.com/price/XAU', 4200),
      fetchJsonWithTimeout('https://api.gold-api.com/price/XAG', 4200)
    ]);
    if (gSpot && Number(gSpot.price) > 0) goldUsdOz = Number(gSpot.price);
    if (sSpot && Number(sSpot.price) > 0) silverUsdOz = Number(sSpot.price);

    // 2. Reliable CORS-free CDN currency-api (supports XAU/XAG directly in QAR, AED, SAR, KWD, OMR, BHD, USD)
    if (!(goldUsdOz > 0) || !(silverUsdOz > 0)) {
      const xauJson = await fetchJsonWithTimeout('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xau.json', 4500)
        || await fetchJsonWithTimeout('https://latest.currency-api.pages.dev/v1/currencies/xau.json', 4500);
      if (xauJson && xauJson.xau) {
        if (!(goldUsdOz > 0) && Number(xauJson.xau.usd) > 0) {
          goldUsdOz = Number(xauJson.xau.usd);
          source = 'Market Rate';
        }
        if (Number(xauJson.xau[lowCode]) > 0 && !goldPerGramDirect && source === 'Market Rate') {
          goldPerGramDirect = Number(xauJson.xau[lowCode]) / OZ_GRAMS;
        }
      }
      const xagJson = await fetchJsonWithTimeout('https://cdn.jsdelivr.net/npm/@fawazahmed0/currency-api@latest/v1/currencies/xag.json', 4500)
        || await fetchJsonWithTimeout('https://latest.currency-api.pages.dev/v1/currencies/xag.json', 4500);
      if (xagJson && xagJson.xag) {
        if (!(silverUsdOz > 0) && Number(xagJson.xag.usd) > 0) silverUsdOz = Number(xagJson.xag.usd);
        if (Number(xagJson.xag[lowCode]) > 0 && !silverPerGramDirect) {
          silverPerGramDirect = Number(xagJson.xag[lowCode]) / OZ_GRAMS;
        }
      }
    }

    // 3. Futures Fallback (Yahoo GC=F / SI=F)
    if (!(goldUsdOz > 0)) {
      const q = await fetchLiveStockQuote('GC=F').catch(() => null);
      if (q && q.price > 0) { goldUsdOz = q.price; source = 'Futures Spot'; }
    }
    if (!(silverUsdOz > 0)) {
      const q = await fetchLiveStockQuote('SI=F').catch(() => null);
      if (q && q.price > 0) silverUsdOz = q.price;
    }

    if (!(goldUsdOz > 0) && !(goldPerGramDirect > 0) && !(silverUsdOz > 0)) return null;
    const goldPerG = goldPerGramDirect > 0 ? goldPerGramDirect : (goldUsdOz > 0 ? (goldUsdOz / OZ_GRAMS) * baseUsd : 0);
    const silverPerG = silverPerGramDirect > 0 ? silverPerGramDirect : (silverUsdOz > 0 ? (silverUsdOz / OZ_GRAMS) * baseUsd : 0);
    return {
      gold24PerGram: Number(goldPerG.toFixed(dec)),
      silverPerGram: Number(silverPerG.toFixed(dec)),
      goldUsdOz,
      silverUsdOz,
      source
    };
  }

  // --- PIN Hashing (PBKDF2-HMAC-SHA256 with Per-Device Salt) & WebAuthn / Native Biometrics ---
  function generatePinSalt() {
    if (typeof window !== 'undefined' && window.crypto && window.crypto.getRandomValues) {
      const bytes = window.crypto.getRandomValues(new Uint8Array(16));
      return Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    throw new Error('Secure cryptographic random generator (WebCrypto) is required to set a PIN.');
  }

  async function hashPinLegacy(pin) {
    const raw = `mizan_pin_salt_v5:${String(pin || '')}`;
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(raw));
      return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h = 2166136261;
    for (let i = 0; i < raw.length; i++) { h ^= raw.charCodeAt(i); h = Math.imul(h, 16777619); }
    return 'fnv_' + (h >>> 0).toString(16);
  }

  async function hashPin(pin, salt) {
    const useSalt = salt || generatePinSalt();
    if (window.crypto && window.crypto.subtle && typeof window.crypto.subtle.importKey === 'function') {
      try {
        const keyMat = await window.crypto.subtle.importKey('raw', new TextEncoder().encode(String(pin || '')), 'PBKDF2', false, ['deriveBits']);
        const bits = await window.crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(useSalt), iterations: 100000, hash: 'SHA-256' }, keyMat, 256);
        const hex = Array.from(new Uint8Array(bits)).map((b) => b.toString(16).padStart(2, '0')).join('');
        return `pbkdf2$${useSalt}$${hex}`;
      } catch (_) {}
    }
    return hashPinLegacy(pin);
  }

  async function verifyPin(pin, storedHash) {
    if (!storedHash) return false;
    if (String(storedHash).startsWith('pbkdf2$')) {
      const parts = String(storedHash).split('$');
      if (parts.length !== 3) return false;
      const computed = await hashPin(pin, parts[1]);
      return computed === storedHash;
    }
    const legacy = await hashPinLegacy(pin);
    return legacy === storedHash;
  }

  // --- Safe Receipt Photo Storage (IndexedDB + Auto-Compression) ---
  const ReceiptDB = {
    _dbPromise: null,
    open() {
      if (this._dbPromise) return this._dbPromise;
      if (typeof indexedDB === 'undefined') return Promise.resolve(null);
      this._dbPromise = new Promise((resolve) => {
        try {
          const req = indexedDB.open('mizan_receipts_v1', 1);
          req.onupgradeneeded = () => {
            const db = req.result;
            if (!db.objectStoreNames.contains('receipts')) db.createObjectStore('receipts');
          };
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => resolve(null);
        } catch (_) { resolve(null); }
      });
      return this._dbPromise;
    },
    async put(id, dataUrl) {
      const db = await this.open();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('receipts', 'readwrite');
          tx.objectStore('receipts').put(dataUrl, String(id));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) { resolve(false); }
      });
    },
    async get(id) {
      const db = await this.open();
      if (!db) return null;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('receipts', 'readonly');
          const req = tx.objectStore('receipts').get(String(id));
          req.onsuccess = () => resolve(req.result || null);
          req.onerror = () => resolve(null);
        } catch (_) { resolve(null); }
      });
    },
    async remove(id) {
      const db = await this.open();
      if (!db) return false;
      return new Promise((resolve) => {
        try {
          const tx = db.transaction('receipts', 'readwrite');
          tx.objectStore('receipts').delete(String(id));
          tx.oncomplete = () => resolve(true);
          tx.onerror = () => resolve(false);
        } catch (_) { resolve(false); }
      });
    }
  };

  function compressReceiptImage(file, maxDim = 1080, quality = 0.72) {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const rawUrl = reader.result;
        if (typeof Image === 'undefined' || typeof document === 'undefined') { resolve(rawUrl); return; }
        const img = new Image();
        img.onload = () => {
          try {
            let w = img.width, h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
              else { w = Math.round((w * maxDim) / h); h = maxDim; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w; canvas.height = h;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, w, h);
            resolve(canvas.toDataURL('image/jpeg', quality));
          } catch (_) { resolve(rawUrl); }
        };
        img.onerror = () => resolve(rawUrl);
        img.src = rawUrl;
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(file);
    });
  }

  function isNativeBiometricAvailable() {
    return Boolean(
      (window.MizanNativeBiometric && typeof window.MizanNativeBiometric.verify === 'function') ||
      window.Capacitor?.Plugins?.NativeBiometric ||
      window.Capacitor?.Plugins?.BiometricAuth
    );
  }

  function isBiometricsSupported() {
    return Boolean(
      isNativeBiometricAvailable() ||
      (window.PublicKeyCredential && window.isSecureContext)
    );
  }

  function encodeBase64Bytes(bytes) {
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function decodeBase64Any(str) {
    if (typeof str !== 'string') return null;
    const cleaned = str.trim().replace(/-/g, '+').replace(/_/g, '/').replace(/\s+/g, '');
    if (!cleaned || !/^[A-Za-z0-9+/]*={0,2}$/.test(cleaned)) return null;
    const padLen = (4 - (cleaned.length % 4)) % 4;
    const padded = cleaned + '='.repeat(padLen);
    try {
      const bin = atob(padded);
      const out = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
      return out;
    } catch (_) {
      return null;
    }
  }

  async function registerBiometricCredential(brandName = 'Mizan Wealth') {
    if (window.MizanNativeBiometric && typeof window.MizanNativeBiometric.enroll === 'function') {
      return window.MizanNativeBiometric.enroll();
    }
    const capBio = window.Capacitor?.Plugins?.NativeBiometric || window.Capacitor?.Plugins?.BiometricAuth;
    if (capBio && typeof capBio.verifyIdentity === 'function') {
      await capBio.verifyIdentity({ reason: `Enable FaceID / Biometric Lock for ${brandName}`, useFallback: true });
      return 'native_cap_bio';
    }
    if (!window.PublicKeyCredential || !window.isSecureContext) {
      const err = new Error('FaceID / Fingerprint passkeys require HTTPS or Safari Home Screen mode. Please set a 4–6 Digit PIN below.');
      err.code = 'BIOMETRIC_UNSUPPORTED';
      throw err;
    }
    try {
      const challenge = window.crypto.getRandomValues(new Uint8Array(32));
      const userId = window.crypto.getRandomValues(new Uint8Array(16));
      const rp = { name: brandName || 'Mizan Wealth' };
      if (window.location && window.location.hostname) rp.id = window.location.hostname;
      const cred = await navigator.credentials.create({
        publicKey: {
          challenge,
          rp,
          user: { id: userId, name: 'owner@mizan.local', displayName: 'Mizan Owner' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }],
          authenticatorSelection: { authenticatorAttachment: 'platform', residentKey: 'preferred', userVerification: 'required' },
          timeout: 60000
        }
      });
      if (!cred || !cred.rawId) throw new Error('FaceID / Biometric setup was cancelled.');
      return encodeBase64Bytes(new Uint8Array(cred.rawId));
    } catch (e) {
      if (e && (e.name === 'NotSupportedError' || e.name === 'SecurityError' || e.name === 'InvalidStateError')) {
        const err = new Error('FaceID Passkey is restricted in this browser. Use a 4–6 Digit PIN Lock instead.');
        err.code = 'BIOMETRIC_UNSUPPORTED';
        throw err;
      }
      throw e;
    }
  }

  async function verifyBiometricCredential(credIdB64) {
    if (window.MizanNativeBiometric && typeof window.MizanNativeBiometric.verify === 'function') {
      return window.MizanNativeBiometric.verify();
    }
    const capBio = window.Capacitor?.Plugins?.NativeBiometric || window.Capacitor?.Plugins?.BiometricAuth;
    if (capBio && typeof capBio.verifyIdentity === 'function') {
      await capBio.verifyIdentity({ reason: 'Unlock Mizan Wealth', useFallback: true });
      return true;
    }
    if (!credIdB64) return false;
    if (credIdB64 === 'native_cap_bio' || credIdB64 === 'native_device_biometric') {
      const err = new Error('This Face ID lock was set up in the iPhone app and cannot run in a web browser.');
      err.code = 'BIO_NATIVE_ONLY';
      throw err;
    }
    if (!window.PublicKeyCredential || !window.isSecureContext) {
      const err = new Error('Biometric unlock requires HTTPS or the installed app.');
      err.code = 'BIOMETRIC_UNSUPPORTED';
      throw err;
    }
    const rawBytes = decodeBase64Any(credIdB64);
    if (!rawBytes || !rawBytes.length) {
      const err = new Error('Saved biometric key is incompatible with this browser.');
      err.code = 'BIO_INVALID_CRED';
      throw err;
    }
    const challenge = window.crypto.getRandomValues(new Uint8Array(32));
    const publicKey = { challenge, allowCredentials: [{ type: 'public-key', id: rawBytes }], userVerification: 'required', timeout: 60000 };
    if (window.location && window.location.hostname) publicKey.rpId = window.location.hostname;
    const assertion = await navigator.credentials.get({ publicKey });
    return Boolean(assertion);
  }

  global.MizanCore = {
    CURRENCIES, REMITTANCE_WALLETS, ASSET_USD_RATES, ALL_BILL_CURRENCIES, SUBSCRIPTION_PRESETS,
    MODULE_META, WIDGET_META, I18N,
    getCatalog, refreshDailyCatalog, fetchLiveStockQuote, searchInvestmentCatalogRemote,
    fetchLiveFxRates, fetchLivePreciousMetals,
    hashPin, verifyPin, generatePinSalt, ReceiptDB, compressReceiptImage, isNativeBiometricAvailable, isBiometricsSupported, decodeBase64Any, registerBiometricCredential, verifyBiometricCredential,
    getDecimals, toMinor, fromMinor, scaleMinorFromQar, convertBaseMinor, convertAssetToBaseMinor,
    formatMoney, normalizeDigits, toISO, todayISO, parseISO, fmtShort, diffDaysInclusive,
    getCycleBounds, parseNaturalInput, parseBankSms, extractBankSmsFromUrl, transactionBalanceDelta, parseBankCsv, recurringCandidates, remitQuote, cardProgress, cardCalendar, billCalendar, paydaySchedule, computeDailySpendLimit, computeZakat,
    checkRestore, createBackupFileObject, restoreBackupFileObject, icon
  };
})(window);
