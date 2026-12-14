/* ============================================================================
   MIZAN WEALTH v5.0 — INTERACTIVE APPLICATION ENGINE
   Progressive Disclosure Sheets • Interactive Charts • Full Customizability
   ============================================================================ */
(function () {
  'use strict';

  const C = window.MizanCore;
  const N = window.MizanNative || {
    haptic: () => {}, syncStatusBar: () => {}, hideSplash: () => {},
    bindAndroidBack: () => {}, isNativeApp: () => false
  };
  const STORAGE_KEY = 'mizan_wealth_v5';

  function buildSampleShortcuts(code) {
    return [
      { id: 'sc1', label: 'Coffee', cat: 'Dine Out', icon: '☕', amountQar: 18, account: 'salary' },
      { id: 'sc2', label: 'Fuel', cat: 'Transport', icon: '⛽', amountQar: 95, account: 'salary' },
      { id: 'sc3', label: 'Grocery', cat: 'Grocery', icon: '🛒', amountQar: 140, account: 'cc' },
      { id: 'sc4', label: 'Lunch', cat: 'Dine Out', icon: '🍽️', amountQar: 45, account: 'salary' },
      { id: 'sc5', label: 'Karwa / Metro', cat: 'Transport', icon: '🚕', amountQar: 22, account: 'salary' }
    ].map((s) => ({ ...s, amountMinor: C.scaleMinorFromQar(s.amountQar, code) }));
  }

  function defaultWidgets() {
    return [
      { id: 'shortcuts', visible: true },
      { id: 'insights', visible: true },
      { id: 'activity', visible: true }
    ];
  }

  function buildInitialState(code = 'QAR', remitCode = 'PKR', emptyMode = false) {
    const today = C.todayISO();
    const curCycle = C.getCycleBounds(0, 25, 'Fri/Sat → Thu', today);
    const prevCycle = C.getCycleBounds(-1, 25, 'Fri/Sat → Thu', today);
    const prev2Cycle = C.getCycleBounds(-2, 25, 'Fri/Sat → Thu', today);
    const rMeta = C.REMITTANCE_WALLETS[remitCode] || C.REMITTANCE_WALLETS.PKR;
    const cMeta = C.CURRENCIES[code] || C.CURRENCIES.QAR;

    return {
      version: 5,
      brandName: 'Mizan Wealth',
      theme: 'dark',
      accent: 'emerald',
      density: 'comfortable',
      currency: code,
      remitCurrency: remitCode,
      customRemitRate: Number((rMeta.usdRate / cMeta.usdRate).toFixed(4)),
      gold24PricePerGram: C.fromMinor(C.scaleMinorFromQar(437, code), code),
      silverPricePerGram: C.fromMinor(C.scaleMinorFromQar(5.15, code), code),
      lang: 'en',
      activeView: 'pulse',
      accSub: 'wallets',
      wealthSub: 'assets',
      setTab: 'general',
      periodMode: 'cycle',
      cycleOffset: 0,
      customStart: prevCycle.startISO,
      customEnd: today,
      chartMode: 'networth',
      privacyBlur: false,
      householdJoint: false,
      includeLoansGivenInNetWorth: true,
      selectedWalletId: null,
      salaryAmountMinor: emptyMode ? 0 : C.scaleMinorFromQar(10150, code),
      salaryAccount: 'salary',
      paydayDay: 25,
      weekendRule: 'Fri/Sat → Thu',
      madhhab: 'hanafi',
      nisabBasis: 'silver',
      hawlStartDate: prev2Cycle.startISO,
      showZakatBreakdown: false,
      holdingsFilter: 'ALL',
      holdingsSort: 'value_desc',
      lastLivePricesAt: '',
      lastGoldSyncAt: '',
      liveFxUsd: null,
      pinHash: '',
      pinLength: 4,
      biometricCredId: '',
      autoLockMode: 'hide',
      backupPlatform: 'all',
      icloudSyncedAt: '',
      gdriveSyncedAt: '',
      widgets: defaultWidgets(),
      merchantRules: {},
      modules: {
        homeWallet: true, bills: true, goals: true, loans: true,
        investments: true, gold: true, zakat: true, household: true
      },
      categories: [
        { id: 'c1', name: 'Dine Out', icon: '🍽️', color: '#10B981', budgetMinor: C.scaleMinorFromQar(1200, code) },
        { id: 'c2', name: 'Grocery', icon: '🛒', color: '#38BDF8', budgetMinor: C.scaleMinorFromQar(2200, code) },
        { id: 'c3', name: 'Transport', icon: '⛽', color: '#F59E0B', budgetMinor: C.scaleMinorFromQar(900, code) },
        { id: 'c4', name: 'Rent & Housing', icon: '🏠', color: '#818CF8', budgetMinor: C.scaleMinorFromQar(4500, code) },
        { id: 'c5', name: 'Family & Kids', icon: '👨‍👩‍👧‍👦', color: '#F472B6', budgetMinor: C.scaleMinorFromQar(1800, code) },
        { id: 'c6', name: 'Subscriptions', icon: '📺', color: '#A78BFA', budgetMinor: C.scaleMinorFromQar(450, code) },
        { id: 'c10', name: 'Utilities', icon: '⚡', color: '#FBBF24', budgetMinor: C.scaleMinorFromQar(450, code) },
        { id: 'c11', name: 'Telecom', icon: '📱', color: '#60A5FA', budgetMinor: C.scaleMinorFromQar(300, code) },
        { id: 'c12', name: 'School & Tuition', icon: '🎓', color: '#C084FC', budgetMinor: C.scaleMinorFromQar(2000, code) },
        { id: 'c13', name: 'Domestic Help', icon: '🏡', color: '#FB7185', budgetMinor: C.scaleMinorFromQar(1800, code) },
        { id: 'c14', name: 'Remittances', icon: '🌍', color: '#2DD4BF', budgetMinor: C.scaleMinorFromQar(2500, code) },
        { id: 'c15', name: 'Zakat & Charity', icon: '🕌', color: '#34D399', budgetMinor: C.scaleMinorFromQar(500, code) },
        { id: 'c7', name: 'Income', icon: '💰', color: '#34D399', budgetMinor: 0, isSystem: true },
        { id: 'c8', name: 'Savings', icon: '🏦', color: '#10B981', budgetMinor: 0, isSystem: true },
        { id: 'c9', name: 'Investments', icon: '📈', color: '#38BDF8', budgetMinor: 0, isSystem: true }
      ],
      shortcuts: buildSampleShortcuts(code),
      accounts: {
        salary: { id: 'salary', name: 'Salary Account', type: 'debit', balanceMinor: emptyMode ? 0 : C.scaleMinorFromQar(4120, code), accountNumber: '', style: 'wallet-salary', isDefault: true },
        savings: { id: 'savings', name: 'Cash Savings', type: 'savings', balanceMinor: emptyMode ? 0 : C.scaleMinorFromQar(38400, code), accountNumber: '', style: 'wallet-savings', isDefault: true },
        remit: { id: 'remit', name: rMeta.label, type: 'remit_wallet', balanceMinor: emptyMode ? 0 : C.scaleMinorFromQar(12500, code), accountNumber: '', style: 'wallet-remit', isDefault: true },
        cc: { id: 'cc', name: 'Credit Card', type: 'credit_card', balanceMinor: emptyMode ? 0 : C.scaleMinorFromQar(1640, code), limitMinor: C.scaleMinorFromQar(15000, code), accountNumber: '', style: 'wallet-cc', isDefault: true },
        brokerage: { id: 'brokerage', name: 'Brokerage Cash', type: 'brokerage', balanceMinor: emptyMode ? 0 : C.scaleMinorFromQar(3200, code), accountNumber: '', style: 'wallet-brokerage', isDefault: true }
      },
      bills: emptyMode ? [] : [
        { id: 'b1', name: 'Lusail Apartment Rent', kind: 'bill', currency: code, origAmount: C.fromMinor(C.scaleMinorFromQar(4200, code), code), amountMinor: C.scaleMinorFromQar(4200, code), day: 1, account: 'salary', autoLog: false, paid: true, lastLoggedYM: today.slice(0, 7) },
        { id: 'b2', name: 'Ooredoo Fiber + Mobile', kind: 'bill', currency: code, origAmount: C.fromMinor(C.scaleMinorFromQar(380, code), code), amountMinor: C.scaleMinorFromQar(380, code), day: 15, account: 'cc', autoLog: false, paid: false, lastLoggedYM: '' },
        { id: 'b3', name: 'Netflix Standard', kind: 'subscription', currency: 'USD', origAmount: 15.99, amountMinor: C.convertAssetToBaseMinor(15.99, 'USD', code), day: 5, account: 'cc', autoLog: true, paid: true, lastLoggedYM: today.slice(0, 7) },
        { id: 'b4', name: 'Apple iCloud+', kind: 'subscription', currency: 'USD', origAmount: 2.99, amountMinor: C.convertAssetToBaseMinor(2.99, 'USD', code), day: 18, account: 'cc', autoLog: true, paid: false, lastLoggedYM: '' }
      ],
      goals: emptyMode ? [] : [
        { id: 'g1', name: '6-Month Emergency Fund', account: 'savings', targetMinor: C.scaleMinorFromQar(50000, code), currentMinor: C.scaleMinorFromQar(38400, code) },
        { id: 'g2', name: 'Family Umrah Trip', account: 'savings', targetMinor: C.scaleMinorFromQar(12000, code), currentMinor: C.scaleMinorFromQar(7200, code) }
      ],
      loans: emptyMode ? [] : [
        { id: 'l1', dir: 'given', person: 'Bilal (Brother)', account: 'salary', amountMinor: C.scaleMinorFromQar(2500, code), repaidMinor: C.scaleMinorFromQar(500, code), dueDate: '2027-02-01', note: 'Repaying 500/mo' },
        { id: 'l2', dir: 'borrowed', person: 'Zero-Interest Car Plan', account: 'external', amountMinor: C.scaleMinorFromQar(8000, code), repaidMinor: C.scaleMinorFromQar(3000, code), dueDate: '2027-06-15', note: 'Company installment' }
      ],
      holdings: emptyMode ? [] : [
        { id: 'h1', symbol: 'VWRA.L', yahoo: 'VWRA.L', name: 'Vanguard FTSE All-World UCITS ETF', exchange: 'LSE (London)', assetClass: 'ETF', currency: 'USD', shares: 132, buyPrice: 123.5, currentPrice: 133.6 },
        { id: 'h2', symbol: 'QNBK.QA', yahoo: 'QNBK.QA', name: 'Qatar National Bank (QNB)', exchange: 'QSE (Qatar)', assetClass: 'STOCK', currency: 'QAR', shares: 880, buyPrice: 16.15, currentPrice: 16.82 }
      ],
      otherAssets: [],
      goldLots: emptyMode ? [] : [
        { id: 'gd1', label: '24K Swiss Gold Bar (Cert #8841)', karat: 24, grams: 20, usage: 'investment', investedMinor: C.scaleMinorFromQar(7400, code) },
        { id: 'gd2', label: '22K Family Necklace Set', karat: 22, grams: 38, usage: 'jewelry', investedMinor: C.scaleMinorFromQar(12200, code) }
      ],
      zakatPayments: emptyMode ? [] : [
        { id: 'zp1', note: 'Qatar Charity — Advance', amountMinor: C.scaleMinorFromQar(500, code), account: 'salary', date: curCycle.startISO }
      ],
      transactions: emptyMode ? [] : [
        { id: 't_sal_cur', label: 'Monthly Salary', category: 'Income', account: 'salary', type: 'income', amountMinor: C.scaleMinorFromQar(10150, code), dateISO: curCycle.startISO, owner: 'me' },
        { id: 't1', label: 'Flat White Cafe', category: 'Dine Out', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(18, code), dateISO: today, owner: 'me' },
        { id: 't2', label: 'Carrefour Hypermarket', category: 'Grocery', account: 'cc', type: 'expense', amountMinor: C.scaleMinorFromQar(285.5, code), dateISO: today, owner: 'me', splitNote: 'Split: Grocery + Family' },
        { id: 't3', label: 'WOQOD Fuel Station', category: 'Transport', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(95, code), dateISO: curCycle.startISO, owner: 'me' },
        { id: 't4', label: 'Lusail Apartment Rent', category: 'Rent & Housing', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(4200, code), dateISO: curCycle.startISO, owner: 'me' },
        { id: 't5', label: 'iCloud + YouTube Premium', category: 'Subscriptions', account: 'cc', type: 'expense', amountMinor: C.scaleMinorFromQar(68, code), dateISO: today, owner: 'me' },
        { id: 't_sav_cur', label: 'Monthly Savings Transfer', category: 'Savings', account: 'savings', type: 'saving', amountMinor: C.scaleMinorFromQar(1800, code), dateISO: curCycle.startISO, owner: 'me' },
        { id: 't_inv_cur', label: 'Bought VWRA ETF', category: 'Investments', account: 'brokerage', type: 'investment', amountMinor: C.scaleMinorFromQar(1500, code), dateISO: curCycle.startISO, owner: 'me' },
        { id: 't6', label: 'School Bus & Supplies', category: 'Family & Kids', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(813.5, code), dateISO: today, owner: 'spouse' },
        { id: 't_sal_prev', label: 'Previous Cycle Salary', category: 'Income', account: 'salary', type: 'income', amountMinor: C.scaleMinorFromQar(10150, code), dateISO: prevCycle.startISO, owner: 'me' },
        { id: 't_p1', label: 'Lusail Apartment Rent', category: 'Rent & Housing', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(4200, code), dateISO: prevCycle.startISO, owner: 'me' },
        { id: 't_p2', label: 'Lulu + Carrefour Groceries', category: 'Grocery', account: 'cc', type: 'expense', amountMinor: C.scaleMinorFromQar(1420, code), dateISO: prevCycle.endISO, owner: 'me' },
        { id: 't_p3', label: 'Dining & Coffee', category: 'Dine Out', account: 'cc', type: 'expense', amountMinor: C.scaleMinorFromQar(560, code), dateISO: prevCycle.endISO, owner: 'me' },
        { id: 't_p_sav', label: 'Saved to Emergency Vault', category: 'Savings', account: 'savings', type: 'saving', amountMinor: C.scaleMinorFromQar(2100, code), dateISO: prevCycle.startISO, owner: 'me' },
        { id: 't_p_inv', label: 'Invested in QNBK Shares', category: 'Investments', account: 'brokerage', type: 'investment', amountMinor: C.scaleMinorFromQar(1800, code), dateISO: prevCycle.startISO, owner: 'me' },
        { id: 't_sal_sep', label: 'Earlier Cycle Salary', category: 'Income', account: 'salary', type: 'income', amountMinor: C.scaleMinorFromQar(9800, code), dateISO: prev2Cycle.startISO, owner: 'me' },
        { id: 't_s1', label: 'Rent & Living Expenses', category: 'Rent & Housing', account: 'salary', type: 'expense', amountMinor: C.scaleMinorFromQar(5450, code), dateISO: prev2Cycle.endISO, owner: 'me' },
        { id: 't_s_sav', label: 'Saved to Emergency Vault', category: 'Savings', account: 'savings', type: 'saving', amountMinor: C.scaleMinorFromQar(2400, code), dateISO: prev2Cycle.startISO, owner: 'me' },
        { id: 't_s_inv', label: 'Bought 24K Gold Bar', category: 'Investments', account: 'savings', type: 'investment', amountMinor: C.scaleMinorFromQar(1600, code), dateISO: prev2Cycle.endISO, owner: 'me' }
      ],
      lastDeleted: null,
      pendingReceiptDataUrl: null
    };
  }

  function convertLegacyMizanV6(raw) {
    const v6 = (raw && raw.state && typeof raw.state === 'object') ? raw.state : raw;
    if (!v6 || typeof v6 !== 'object') return null;
    const isV6 = Boolean((raw && raw.app === 'Mizan Wealth' && raw.state) || Array.isArray(v6.expenses) || Array.isArray(v6.investments) || Array.isArray(v6.goldHoldings));
    if (!isV6 || v6.accounts) return null;

    const code = (v6.profile && v6.profile.baseCurrency && C.CURRENCIES[v6.profile.baseCurrency]) ? v6.profile.baseCurrency : 'QAR';
    const remitCode = (v6.profile && v6.profile.remitCurrency && C.REMITTANCE_WALLETS[v6.profile.remitCurrency]) ? v6.profile.remitCurrency : 'PKR';
    const next = buildInitialState(code, remitCode, true);
    const PALETTE = ['#10B981', '#38BDF8', '#F59E0B', '#818CF8', '#F472B6', '#A78BFA', '#2DD4BF', '#FB923C'];

    if (v6.salaryCycleConfig) {
      next.paydayDay = Math.min(31, Math.max(1, Number(v6.salaryCycleConfig.day) || 25));
      const wm = v6.salaryCycleConfig.weekendMode;
      next.weekendRule = wm === 'sat_sun' ? 'Sat/Sun → Fri' : (wm === 'exact' ? 'Exact Date' : 'Fri/Sat → Thu');
    }
    if (v6.household) next.householdJoint = Boolean(v6.household.enabled);
    if (v6.zakatConfig) {
      next.madhhab = ['hanafi', 'shafii', 'maliki', 'hanbali'].includes(v6.zakatConfig.madhhab) ? v6.zakatConfig.madhhab : 'hanafi';
      next.nisabBasis = v6.zakatConfig.nisabStandard === 'gold' ? 'gold' : (next.madhhab === 'hanafi' ? 'silver' : 'gold');
      if (v6.zakatConfig.nisabReachedDate) next.hawlStartDate = v6.zakatConfig.nisabReachedDate;
    }

    // Categories + System Categories
    if (Array.isArray(v6.categories) && v6.categories.length) {
      const customCats = v6.categories.map((cat, idx) => {
        const name = (cat.label || cat.id || 'Category').trim();
        const bAmt = (v6.categoryBudgets && Number(v6.categoryBudgets[cat.id])) || 0;
        return {
          id: 'c_v6_' + idx, name, icon: cat.icon || '📦',
          color: PALETTE[idx % PALETTE.length],
          budgetMinor: C.toMinor(bAmt, code)
        };
      });
      const sysCats = next.categories.filter((k) => k.isSystem);
      next.categories = [...customCats, ...sysCats];
    }

    const mapAcc = (src) => {
      const m = String(src || '').toLowerCase();
      if (m === 'credit' || m === 'cc') return 'cc';
      if (m === 'savings') return 'savings';
      if (m === 'pakistan' || m === 'remit') return 'remit';
      if (m === 'brokerage') return 'brokerage';
      return 'salary';
    };

    const txs = [];
    const latestExistingSavingsId = (v6.savingsTransfers || [])
      .filter((st) => !st.deductFromSalary)
      .reduce((mx, st) => Math.max(mx, Number(st.id) || 0), 0);

    // Incomes
    (v6.incomes || []).forEach((inc, idx) => {
      const minor = C.toMinor(Number(inc.amount) || 0, code);
      if (minor <= 0) return;
      if (inc.type === 'salary') next.salaryAmountMinor = minor;
      next.accounts.salary.balanceMinor += minor;
      txs.push({
        id: 'v6_inc_' + idx + '_' + Date.now(), label: inc.label || 'Income',
        category: 'Income', account: 'salary', type: 'income',
        amountMinor: minor, dateISO: inc.dateISO || C.todayISO(), owner: 'me'
      });
    });

    // Savings Transfers (Link Salary -> Cash Savings, and log Existing Savings as Opening entries)
    (v6.savingsTransfers || []).forEach((st, idx) => {
      const minor = C.toMinor(Number(st.amount) || 0, code);
      if (minor <= 0) return;
      next.accounts.savings.balanceMinor += minor;
      if (st.deductFromSalary) {
        next.accounts.salary.balanceMinor -= minor;
        txs.push({
          id: 'v6_sav_' + idx + '_' + Date.now(), label: st.label || 'Monthly Savings',
          category: 'Savings', account: 'savings', type: 'saving',
          fromAccount: 'salary', toAccount: 'savings',
          amountMinor: minor, dateISO: st.dateISO || C.todayISO(), owner: 'me'
        });
      } else {
        txs.push({
          id: 'v6_savop_' + idx + '_' + Date.now(), label: st.label || 'Existing Savings',
          category: 'Savings', account: 'savings', type: 'opening',
          amountMinor: minor, dateISO: st.dateISO || C.todayISO(), owner: 'me'
        });
      }
    });

    // Home Remittance Transfers
    (v6.pkTransfers || []).forEach((pt, idx) => {
      const minor = C.toMinor(Number(pt.amountQAR) || 0, code);
      if (minor <= 0) return;
      next.accounts.remit.balanceMinor += minor;
      const srcAcc = (pt.fromSalary || pt.fundingSource === 'salary')
        ? 'salary'
        : (pt.fundingSource === 'savings' ? 'savings' : 'external');
      if (srcAcc !== 'external' && next.accounts[srcAcc]) next.accounts[srcAcc].balanceMinor -= minor;
      txs.push({
        id: 'v6_rem_' + idx + '_' + Date.now(),
        label: pt.label || (srcAcc === 'external' ? 'Existing Home Wallet Balance' : 'Transfer to Home Wallet'),
        category: 'Savings', account: 'remit',
        type: srcAcc === 'external' ? 'opening' : 'transfer',
        fromAccount: srcAcc === 'external' ? null : srcAcc,
        toAccount: srcAcc === 'external' ? null : 'remit',
        amountMinor: minor, dateISO: pt.dateISO || C.todayISO(), owner: 'me'
      });
    });

    // Expenses + Credit Card Payments processed chronologically so Nov 25 payments clear prior/pending CC bills,
    // while Nov 26+ CC charges accurately remain owed on Credit Card
    const ledgerEvents = [];
    (v6.expenses || []).forEach((ex, idx) => {
      ledgerEvents.push({ kind: 'exp', dateISO: ex.dateISO || C.todayISO(), sortOrder: 0, idx, item: ex });
    });
    (v6.ccPayments || []).forEach((cp, idx) => {
      ledgerEvents.push({ kind: 'ccp', dateISO: cp.dateISO || C.todayISO(), sortOrder: 1, idx, item: cp });
    });
    ledgerEvents.sort((a, b) => a.dateISO.localeCompare(b.dateISO) || (a.sortOrder - b.sortOrder) || (a.idx - b.idx));

    ledgerEvents.forEach((ev) => {
      if (ev.kind === 'exp') {
        const ex = ev.item;
        const minor = C.toMinor(Number(ex.amount) || 0, code);
        const accId = mapAcc(ex.paymentMethod);
        if (accId === 'cc') next.accounts.cc.balanceMinor += minor;
        else if (next.accounts[accId]) next.accounts[accId].balanceMinor -= minor;
        const fxNote = (ex.originalCurrency && ex.originalCurrency !== code && Number(ex.originalAmount) > 0)
          ? `${ex.originalCurrency} ${ex.originalAmount}` : '';
        txs.push({
          id: 'v6_exp_' + ev.idx + '_' + Date.now(), label: ex.label || ex.category || 'Expense',
          category: ex.category || 'Home Expenses', account: accId, type: 'expense',
          amountMinor: minor, dateISO: ev.dateISO, owner: 'me', splitNote: fxNote
        });
      } else {
        const cp = ev.item;
        const minor = C.toMinor(Number(cp.amount) || 0, code);
        if (minor <= 0) return;
        next.accounts.cc.balanceMinor = Math.max(0, next.accounts.cc.balanceMinor - minor);
        next.accounts.salary.balanceMinor -= minor;
        txs.push({
          id: 'v6_ccp_' + ev.idx + '_' + Date.now(), label: 'Credit Card Payment',
          category: 'Credit card pending bill', account: 'cc', type: 'transfer',
          fromAccount: 'salary', toAccount: 'cc',
          amountMinor: minor, dateISO: ev.dateISO, owner: 'me'
        });
      }
    });

    // Gold Holdings
    (v6.goldHoldings || []).forEach((g, idx) => {
      const karat = parseInt(g.purity, 10) || Number(g.karat) || 24;
      const grams = Number(g.grams) || 0;
      if (grams <= 0) return;
      if (Number(g.buyPricePerGram) > 0 && idx === 0) next.gold24PricePerGram = Number(g.buyPricePerGram);
      const costVal = Number(g.totalPaid) || (grams * (Number(g.buyPricePerGram) || 0));
      const invMinor = C.toMinor(costVal, code);
      next.goldLots.push({
        id: String(g.id || 'gd_v6_' + idx),
        label: g.label || `${karat}K Gold`,
        karat, grams,
        usage: (g.usage === 'jewelry' || String(g.label || '').toLowerCase().includes('jewelry')) ? 'jewelry' : 'investment',
        investedMinor: invMinor
      });
      const paidCurr = C.toMinor(Number(g.costPaid) || 0, code);
      if (paidCurr > 0) {
        if (g.deductFromSalary || g.fundingSource === 'salary') next.accounts.salary.balanceMinor -= paidCurr;
        else if (g.fundingSource === 'savings') next.accounts.savings.balanceMinor -= paidCurr;
      }
    });

    // Investments
    (v6.investments || []).forEach((inv, idx) => {
      const sym = String(inv.symbol || inv.yahooSymbol || '').toUpperCase().trim();
      const ySym = String(inv.yahooSymbol || sym).toUpperCase().trim();
      const cname = inv.companyName || sym;
      const aClass = inv.assetClass || (ySym.includes('ETF') || sym.includes('ETF') ? 'ETF' : (cname.toLowerCase().includes('reit') ? 'SUKUK_REIT' : 'STOCK'));
      next.holdings.push({
        id: String(inv.id || 'h_v6_' + idx),
        symbol: sym, yahoo: ySym, name: cname,
        exchange: inv.market || 'Global', assetClass: aClass,
        currency: (inv.currency || 'USD').toUpperCase(),
        shares: Number(inv.shares) || 0,
        buyPrice: Number(inv.buyPrice) || 0,
        currentPrice: Number(inv.currentPrice) || Number(inv.buyPrice) || 0
      });
      if (Number(inv.costPaidFromSalaryQAR) > 0) next.accounts.salary.balanceMinor -= C.toMinor(inv.costPaidFromSalaryQAR, code);
      if (Number(inv.costPaidFromSavingsQAR) > 0) next.accounts.savings.balanceMinor -= C.toMinor(inv.costPaidFromSavingsQAR, code);
      if (Number(inv.costPaidFromPkQAR) > 0) next.accounts.remit.balanceMinor -= C.toMinor(inv.costPaidFromPkQAR, code);
    });

    // Loans Given & Received
    (v6.loansGiven || []).forEach((l, idx) => {
      const amtM = C.toMinor(Number(l.amount) || 0, code);
      const repM = C.toMinor(Number(l.receivedAmount) || 0, code);
      const rawSrc = (l.fundingSource && l.fundingSource !== 'existing' && l.fundingSource !== 'external') ? mapAcc(l.fundingSource) : 'external';
      const dstAcc = (l.receivedDest && l.receivedDest !== 'existing' && l.receivedDest !== 'external') ? mapAcc(l.receivedDest) : 'external';
      const isPriorHistorical = (l.includeInNetWorth === false) && (latestExistingSavingsId > 0) && ((Number(l.id) || 0) < latestExistingSavingsId);
      const srcAcc = isPriorHistorical ? 'external' : rawSrc;
      const person = l.borrower || l.person || 'Borrower';
      if (srcAcc !== 'external' && next.accounts[srcAcc] && amtM > 0) {
        next.accounts[srcAcc].balanceMinor -= amtM;
        txs.push({
          id: 'v6_lg_' + idx + '_' + Date.now(), label: `Loan Given: ${person}`,
          category: 'Savings', account: srcAcc, type: 'transfer',
          fromAccount: srcAcc, toAccount: 'external',
          amountMinor: amtM, dateISO: l.dateISO || C.todayISO(), owner: 'me'
        });
      }
      if (dstAcc !== 'external' && next.accounts[dstAcc] && repM > 0) {
        next.accounts[dstAcc].balanceMinor += repM;
        txs.push({
          id: 'v6_lrep_' + idx + '_' + Date.now(), label: `Loan Repaid: ${person}`,
          category: 'Savings', account: dstAcc, type: 'opening',
          amountMinor: repM, dateISO: l.receivedDateISO || l.dateISO || C.todayISO(), owner: 'me'
        });
      }
      next.loans.push({
        id: String(l.id || 'lg_v6_' + idx), dir: 'given',
        person,
        account: srcAcc, amountMinor: amtM, repaidMinor: repM,
        dueDate: l.dueDate || '', note: l.receivedDateISO ? `Repaid ${C.fmtShort(l.receivedDateISO)}` : ''
      });
    });
    (v6.loansReceived || []).forEach((l, idx) => {
      const amtM = C.toMinor(Number(l.amount) || 0, code);
      const repM = C.toMinor(Number(l.repaidAmount) || 0, code);
      next.loans.push({
        id: String(l.id || 'lb_v6_' + idx), dir: 'borrowed',
        person: l.lender || l.person || 'Lender',
        account: 'external', amountMinor: amtM, repaidMinor: repM,
        dueDate: l.dueDate || '', note: ''
      });
    });

    // Recurring Bills, Goals, Zakat Payments
    (v6.recurringBills || []).forEach((b, idx) => {
      const curr = b.currency || code;
      const orig = Number(b.origAmount ?? b.amount) || 0;
      next.bills.push({
        id: String(b.id || 'b_v6_' + idx), name: b.name || 'Bill',
        kind: b.kind || 'bill', currency: curr, origAmount: orig,
        amountMinor: C.convertAssetToBaseMinor(orig, curr, code),
        day: Math.min(31, Math.max(1, Number(b.day) || 1)),
        account: mapAcc(b.account), autoLog: Boolean(b.autoLog), paid: Boolean(b.paid), lastLoggedYM: b.lastLoggedYM || ''
      });
    });
    (v6.savingsGoals || []).forEach((g, idx) => {
      next.goals.push({
        id: String(g.id || 'g_v6_' + idx), name: g.name || 'Goal',
        account: mapAcc(g.account || 'savings'),
        targetMinor: C.toMinor(Number(g.target) || 0, code),
        currentMinor: C.toMinor(Number(g.current) || 0, code)
      });
    });
    (v6.zakatPayments || []).forEach((zp, idx) => {
      next.zakatPayments.push({
        id: String(zp.id || 'zp_v6_' + idx), note: zp.note || 'Zakat',
        amountMinor: C.toMinor(Number(zp.amount) || 0, code),
        account: mapAcc(zp.account || 'salary'), date: zp.dateISO || C.todayISO()
      });
    });

    txs.sort((a, b) => String(b.dateISO).localeCompare(String(a.dateISO)));
    next.transactions = txs;
    next.v6MigratedRev = 2;
    return { migrated: next, summary: `${(v6.expenses || []).length} expenses, ${(v6.investments || []).length} holdings, ${(v6.goldHoldings || []).length} gold lot(s)` };
  }

  function normalizeStateObject(parsed) {
    const defaults = buildInitialState(parsed.currency || 'QAR', parsed.remitCurrency || 'PKR', true);
    const widgetsList = Array.isArray(parsed.widgets) && parsed.widgets.length
      ? parsed.widgets.filter((w) => w.id !== 'upcomingBills' && w.id !== 'quickTiles')
      : defaults.widgets;
    const out = {
      ...defaults,
      ...parsed,
      modules: { ...defaults.modules, ...(parsed.modules || {}) },
      widgets: widgetsList,
      merchantRules: parsed.merchantRules && typeof parsed.merchantRules === 'object' ? parsed.merchantRules : {},
      accounts: parsed.accounts && Object.keys(parsed.accounts).length ? parsed.accounts : defaults.accounts,
      categories: Array.isArray(parsed.categories) && parsed.categories.length ? parsed.categories : defaults.categories,
      shortcuts: Array.isArray(parsed.shortcuts) ? parsed.shortcuts : defaults.shortcuts,
      pendingReceiptDataUrl: null
    };
    const hasV6Tx = Array.isArray(out.transactions) && out.transactions.some((t) => String(t.id || '').startsWith('v6_'));
    if (hasV6Tx && (Number(out.v6MigratedRev) || 0) < 2) {
      out.transactions.forEach((t) => {
        const tid = String(t.id || '');
        if (tid.startsWith('v6_ccp_') && !t.fromAccount) {
          t.fromAccount = 'salary'; t.toAccount = 'cc'; t.account = 'cc'; t.type = 'transfer';
        } else if (tid.startsWith('v6_sav_') && !t.fromAccount) {
          t.fromAccount = 'salary'; t.toAccount = 'savings'; t.account = 'savings'; t.type = 'saving';
        }
      });
      if (out.accounts.cc && out.accounts.cc.balanceMinor === 0) {
        const ccEvents = out.transactions
          .filter((t) => t.account === 'cc' || t.toAccount === 'cc')
          .slice()
          .sort((a, b) => String(a.dateISO || '').localeCompare(String(b.dateISO || '')) || (a.type === 'expense' ? -1 : 1));
        let ccBal = 0;
        ccEvents.forEach((t) => {
          if (t.toAccount === 'cc') ccBal = Math.max(0, ccBal - (Number(t.amountMinor) || 0));
          else if (t.account === 'cc' && t.type === 'expense') ccBal += (Number(t.amountMinor) || 0);
        });
        out.accounts.cc.balanceMinor = ccBal;
      }
      if (out.accounts.savings && out.accounts.savings.balanceMinor < 0 && Array.isArray(out.loans)) {
        out.loans.forEach((l) => {
          if (l.dir === 'given' && l.account === 'savings' && out.accounts.savings.balanceMinor < 0) {
            out.accounts.savings.balanceMinor += (Number(l.amountMinor) || 0);
            l.account = 'external';
          }
        });
      }
      out.v6MigratedRev = 2;
    }
    return out;
  }

  function loadPersistedState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return buildInitialState('QAR', 'PKR', false);
      return normalizeStateObject(JSON.parse(raw));
    } catch (_) {
      return buildInitialState('QAR', 'PKR', false);
    }
  }

  const IS_BRAND_NEW_INSTALL = (() => {
    try {
      return !localStorage.getItem(STORAGE_KEY) && !localStorage.getItem('mizan_onboarded_v5');
    } catch (_) {
      return false;
    }
  })();
  let state = loadPersistedState();
  let toastTimer = null;
  let activeEditSave = null;
  let wealthSliceHitboxes = [];
  let pulseMiddleTab = null;
  let showAllActivity = false;
  let txPageLimit = 50;
  let activeCatFilter = '';
  let nativeAutoSaveTimer = null;
  function scheduleNativeAutoBackup() {
    if (!window.MizanNativeCloud) return;
    if (nativeAutoSaveTimer) clearTimeout(nativeAutoSaveTimer);
    nativeAutoSaveTimer = setTimeout(async () => {
      try {
        const passEl = document.getElementById('backup-passphrase');
        const pass = passEl ? passEl.value : '';
        const obj = await C.createBackupFileObject(state, pass);
        const rawPlat = (N.getPlatform && N.getPlatform()) || '';
        const fn = `mizan-auto-backup${obj.encrypted ? '.mizan' : '.json'}`;
        if (rawPlat === 'ios' && window.MizanNativeCloud.backupToICloud) {
          await window.MizanNativeCloud.backupToICloud(JSON.stringify(obj), fn);
        } else if (rawPlat === 'android' && window.MizanNativeCloud.backupToGoogleDrive) {
          await window.MizanNativeCloud.backupToGoogleDrive(JSON.stringify(obj), fn);
        }
      } catch (_) {}
    }, 3000);
  }

  function persistState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastDeleted: null, pendingReceiptDataUrl: null }));
    } catch (_) {
      try {
        state.transactions.forEach((t) => {
          if (t.receiptUrl) {
            C.ReceiptDB.put(t.id, t.receiptUrl);
            t.hasReceipt = true;
            t.receiptUrl = null;
          }
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...state, lastDeleted: null, pendingReceiptDataUrl: null }));
      } catch (__) {
        if (typeof showToast === 'function') showToast('Device storage is nearly full — please export a .mizan backup.', false);
      }
    }
    scheduleNativeAutoBackup();
  }

  function escapeHtml(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  // --- Shared Helpers ---
  function getActivePeriodRange() {
    if (state.periodMode === 'cycle') return C.getCycleBounds(state.cycleOffset, state.paydayDay, state.weekendRule);
    if (state.periodMode === 'year') {
      const yr = new Date().getFullYear();
      return { startISO: `${yr}-01-01`, endISO: `${yr}-12-31`, label: `Full Year ${yr}` };
    }
    if (state.periodMode === 'all') {
      return { startISO: '1900-01-01', endISO: '2999-12-31', label: 'All Time' };
    }
    const s = state.customStart || C.todayISO(), e = state.customEnd || C.todayISO();
    return { startISO: s <= e ? s : e, endISO: s <= e ? e : s, label: `${C.fmtShort(s <= e ? s : e)} – ${C.fmtShort(s <= e ? e : s)}` };
  }
  function inRange(iso, range) { return iso >= range.startISO && iso <= range.endISO; }

  function getActiveAccounts(includeZeroBrokerage = true) {
    return Object.values(state.accounts).filter((acc) => {
      if (acc.id === 'remit' && !state.modules.homeWallet) return false;
      if (acc.id === 'brokerage' && !state.modules.investments) return false;
      return true;
    });
  }
  function accOptionsHtml(selected = 'salary', includeExternal = false, excludeCc = false, includeZeroBrokerage = true, showBalances = true) {
    const list = getActiveAccounts(includeZeroBrokerage).filter((a) => !(excludeCc && a.type === 'credit_card'));
    let html = list.map((a) => {
      const balStr = showBalances ? ` (${C.formatMoney(a.balanceMinor, state.currency)})` : '';
      return `<option value="${a.id}" ${a.id === selected ? 'selected' : ''}>${escapeHtml(a.name)}${balStr}</option>`;
    }).join('');
    if (includeExternal) html += `<option value="external" ${selected === 'external' ? 'selected' : ''}>Opening Balance / External (No account change)</option>`;
    return html;
  }
  function accountLabel(accId) { return accId === 'external' ? 'External' : ((state.accounts[accId] && state.accounts[accId].name) || accId); }
  function isRemitAccount(acc) { return Boolean(acc && (acc.type === 'remit_wallet' || acc.type === 'remit')); }
  function getRemitWalletInfo(acc) {
    const code = (acc && acc.remitCurrency) || state.remitCurrency || 'PKR';
    const meta = C.REMITTANCE_WALLETS[code] || C.REMITTANCE_WALLETS.PKR;
    const baseUsd = (C.CURRENCIES[state.currency] && C.CURRENCIES[state.currency].usdRate) || 3.64;
    const useCustom = (!acc || acc.id === 'remit' || code === state.remitCurrency) && Number(state.customRemitRate) > 0;
    const crossRate = useCustom ? Number(state.customRemitRate) : (meta.usdRate / baseUsd);
    return { code, meta, crossRate };
  }
  function isSalaryDebitAccount(accId) {
    if (!accId || accId === 'external') return false;
    const acc = state.accounts[accId];
    if (!acc) return accId === 'salary';
    return acc.type === 'debit';
  }
  function isCreditCardAccount(accId) {
    if (!accId || accId === 'external') return false;
    const acc = state.accounts[accId];
    if (!acc) return accId === 'cc';
    return acc.type === 'credit_card';
  }
  function isRemitAccountId(accId) {
    if (!accId || accId === 'external') return false;
    const acc = state.accounts[accId];
    if (!acc) return accId === 'remit';
    return isRemitAccount(acc);
  }
  function isBrokerageAccountId(accId) {
    if (!accId || accId === 'external') return false;
    const acc = state.accounts[accId];
    if (!acc) return accId === 'brokerage';
    return acc.type === 'brokerage';
  }
  function isSalaryBudgetAccount(accId) {
    if (!accId || accId === 'external') return false;
    const acc = state.accounts[accId];
    if (!acc) return accId === 'salary' || accId === 'cc';
    return acc.type === 'debit' || acc.type === 'credit_card';
  }
  function isSalaryFundingOutflowAsSpend(tx) {
    if (!tx || !tx.fromAccount || !isSalaryDebitAccount(tx.fromAccount)) return false;
    const dest = tx.toAccount || tx.account;
    if (isCreditCardAccount(dest)) return true;
    if (isRemitAccountId(dest)) return true;
    if (isBrokerageAccountId(dest)) return true;
    return false;
  }
  function isSalaryCycleSpend(tx) {
    if (!tx) return false;
    if (isSalaryFundingOutflowAsSpend(tx)) return true;
    // Direct expenses on Salary/Debit/Credit Card count; expenses from Remittance, Brokerage, Savings, or External are excluded to prevent double entry
    if (tx.type === 'expense') return isSalaryBudgetAccount(tx.account);
    return false;
  }
  function isSalaryCycleSaving(tx) {
    if (!tx || tx.type !== 'saving') return false;
    if (isSalaryFundingOutflowAsSpend(tx)) return false;
    if (tx.fromAccount) return isSalaryBudgetAccount(tx.fromAccount);
    return true;
  }
  function isSalaryCycleInvestment(tx) {
    if (!tx || tx.type !== 'investment') return false;
    if (isSalaryFundingOutflowAsSpend(tx)) return false;
    const src = tx.fromAccount || tx.account;
    return isSalaryBudgetAccount(src);
  }
  function getCatMeta(name) { return state.categories.find((c) => c.name === name) || { name, icon: '💳', color: '#10B981', budgetMinor: 0 }; }

  function buildEffectiveAssetRates() {
    const rates = { ...C.ASSET_USD_RATES, ...(state.liveFxUsd || {}) };
    const bUsd = rates[state.currency] || (C.CURRENCIES[state.currency] && C.CURRENCIES[state.currency].usdRate) || 3.64;
    if (state.remitCurrency && state.customRemitRate > 0) rates[state.remitCurrency] = state.customRemitRate * bUsd;
    return rates;
  }
  function getBillBaseMinor(b) {
    if (b.currency && b.currency !== state.currency && Number(b.origAmount) > 0) {
      return C.convertAssetToBaseMinor(Number(b.origAmount), b.currency, state.currency, buildEffectiveAssetRates());
    }
    return Number(b.amountMinor) || 0;
  }
  function processMonthlySubscriptions() {
    if (!state.modules.bills || !Array.isArray(state.bills)) return 0;
    const today = C.todayISO();
    const [yr, mo, dy] = today.split('-').map(Number);
    const currentYM = `${yr}-${String(mo).padStart(2, '0')}`;
    const maxDay = new Date(yr, mo, 0).getDate();
    let loggedCount = 0;

    state.bills.forEach((b) => {
      if (b.lastLoggedYM && b.lastLoggedYM !== currentYM && b.paid) {
        b.paid = false;
      }
      if (b.autoLog && !b.paid && b.lastLoggedYM !== currentYM) {
        const dueDay = Math.min(maxDay, Math.max(1, Number(b.day) || 1));
        if (dy >= dueDay) {
          const existingIdx = findBillTxIndex(b);
          if (existingIdx !== -1) {
            const ex = state.transactions[existingIdx];
            if (ex && String(ex.dateISO || '').slice(0, 7) === currentYM) {
              b.paid = true;
              b.lastLoggedYM = currentYM;
              b.lastTxId = ex.id;
              return;
            }
          }
          const baseMinor = getBillBaseMinor(b);
          const dateISO = `${currentYM}-${String(dueDay).padStart(2, '0')}`;
          const cat = b.kind === 'subscription' ? 'Subscriptions' : 'Rent & Housing';
          const lblPrefix = b.kind === 'subscription' ? 'Sub' : 'Bill';
          const origTag = (b.currency && b.currency !== state.currency && b.origAmount) ? ` (${b.currency} ${b.origAmount})` : '';
          const tx = {
            id: 'sub_' + b.id + '_' + currentYM,
            label: `${lblPrefix}: ${b.name}${origTag}`,
            category: cat,
            account: state.accounts[b.account] ? b.account : 'salary',
            type: 'expense',
            amountMinor: baseMinor,
            dateISO,
            owner: 'me'
          };
          state.transactions.unshift(tx);
          applyTxToAccount(tx, 1);
          b.paid = true;
          b.lastLoggedYM = currentYM;
          b.lastTxId = tx.id;
          loggedCount++;
        }
      }
    });
    return loggedCount;
  }
  function getHoldingValueMinor(h, baseCurr) {
    return C.convertAssetToBaseMinor((Number(h.shares) || 0) * (Number(h.currentPrice) || 0), h.currency || baseCurr, baseCurr, buildEffectiveAssetRates());
  }
  function getHoldingCostMinor(h, baseCurr) {
    return C.convertAssetToBaseMinor((Number(h.shares) || 0) * (Number(h.buyPrice) || 0), h.currency || baseCurr, baseCurr, buildEffectiveAssetRates());
  }
  function getGoldLotValueMinor(lot, code) {
    const per24 = Number(state.gold24PricePerGram) || C.fromMinor(C.scaleMinorFromQar(437, code), code);
    return C.toMinor(per24 * ((Number(lot.karat) || 24) / 24) * (Number(lot.grams) || 0), code);
  }
  function adjustAccountBalance(accId, deltaMinor) {
    if (!accId || accId === 'external' || !state.accounts[accId]) return;
    state.accounts[accId].balanceMinor += Math.round(deltaMinor);
  }
  function applyTxToAccount(tx, sign = 1) {
    if (tx.fromAccount || tx.toAccount) {
      if (tx.fromAccount && tx.fromAccount !== 'external') adjustAccountBalance(tx.fromAccount, -sign * tx.amountMinor);
      const toAcc = tx.toAccount && tx.toAccount !== 'external' ? state.accounts[tx.toAccount] : null;
      if (toAcc) {
        if (toAcc.type === 'credit_card') toAcc.balanceMinor = Math.max(0, toAcc.balanceMinor - sign * tx.amountMinor);
        else toAcc.balanceMinor += sign * tx.amountMinor;
      }
      return;
    }
    const acc = state.accounts[tx.account];
    if (!acc) return;
    if (tx.type === 'income' || tx.type === 'opening' || tx.type === 'saving') acc.balanceMinor += sign * tx.amountMinor;
    else if (tx.type === 'expense' || tx.type === 'investment') {
      if (acc.type === 'credit_card') acc.balanceMinor += sign * tx.amountMinor;
      else acc.balanceMinor -= sign * tx.amountMinor;
    }
  }
  function recalcAccountFromLogs(accId) {
    const acc = state.accounts[accId];
    if (!acc) return 0;
    const ordered = state.transactions
      .slice()
      .sort((a, b) => {
        const dc = String(a.dateISO || '').localeCompare(String(b.dateISO || ''));
        if (dc !== 0) return dc;
        const prio = (t) => (t.type === 'opening' || t.type === 'income') ? 0 : (t.type === 'expense' || t.type === 'investment' ? 1 : 2);
        return prio(a) - prio(b);
      });
    let bal = 0;
    ordered.forEach((tx) => {
      if (tx.fromAccount || tx.toAccount) {
        if (tx.fromAccount === accId) bal -= tx.amountMinor;
        if (tx.toAccount === accId) {
          if (acc.type === 'credit_card') bal = Math.max(0, bal - tx.amountMinor);
          else bal += tx.amountMinor;
        }
        return;
      }
      if (tx.account !== accId) return;
      if (tx.type === 'income' || tx.type === 'opening' || tx.type === 'saving') bal += tx.amountMinor;
      else if (tx.type === 'expense' || tx.type === 'investment') {
        if (acc.type === 'credit_card') bal += tx.amountMinor;
        else bal -= tx.amountMinor;
      }
    });
    return bal;
  }

  function showToast(message, showUndo = false) {
    const root = document.getElementById('toast-root');
    if (toastTimer) clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast-pill">
      <span>${escapeHtml(message)}</span>
      ${showUndo ? '<button id="toast-undo-btn" type="button" class="btn-primary" style="min-height:26px; padding:3px 10px; font-size:11px;">Undo</button>' : ''}
    </div>`;
    if (showUndo) {
      const btn = document.getElementById('toast-undo-btn');
      if (btn) btn.addEventListener('click', undoLastDelete);
    }
    toastTimer = setTimeout(() => { root.innerHTML = ''; }, 4200);
  }

  function logTransaction({ label, amountMinor, category, account, type = 'expense', dateISO = C.todayISO(), splitNote = '', receiptUrl = null, skipAccountAdjust = false, fromAccount = null, toAccount = null }) {
    const txId = 'tx_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const hasReceipt = Boolean(receiptUrl);
    const tx = {
      id: txId,
      label, category, account, type, amountMinor: Math.max(0, Math.round(amountMinor)), dateISO, owner: 'me', splitNote,
      hasReceipt, receiptUrl: null
    };
    if (receiptUrl) {
      C.ReceiptDB.put(txId, receiptUrl).then((ok) => {
        if (!ok) { tx.receiptUrl = receiptUrl; persistState(); }
      });
    }
    if (fromAccount && toAccount) { tx.fromAccount = fromAccount; tx.toAccount = toAccount; }
    state.transactions.unshift(tx);
    if (!skipAccountAdjust) applyTxToAccount(tx, 1);
    renderAll();
    N.haptic('success');
    showToast(`Logged ${label} (${C.formatMoney(tx.amountMinor, state.currency)})`, false);
    return txId;
  }

  function findBillTxIndex(bill) {
    if (!bill) return -1;
    if (bill.lastTxId) {
      const byId = state.transactions.findIndex((t) => t.id === bill.lastTxId);
      if (byId !== -1) return byId;
    }
    const baseM = getBillBaseMinor(bill);
    const nameLow = String(bill.name || '').trim().toLowerCase();
    const pref1 = `bill: ${nameLow}`;
    const pref2 = `sub: ${nameLow}`;
    return state.transactions.findIndex((t) => {
      if (t.type !== 'expense' || t.account !== bill.account) return false;
      const lbl = String(t.label || '').trim().toLowerCase();
      if (lbl.startsWith(pref1) || lbl.startsWith(pref2)) return true;
      if (lbl === nameLow && Math.abs((Number(t.amountMinor) || 0) - baseM) <= 5) return true;
      return false;
    });
  }

  function deleteTransaction(txId) {
    const idx = state.transactions.findIndex((t) => t.id === txId);
    if (idx === -1) return;
    const [removed] = state.transactions.splice(idx, 1);
    state.lastDeleted = { tx: removed, idx };
    applyTxToAccount(removed, -1);
    if (removed.type === 'expense' && Array.isArray(state.bills)) {
      const rLow = String(removed.label || '').trim().toLowerCase();
      state.bills.forEach((b) => {
        if (!b.paid) return;
        const bLow = String(b.name || '').trim().toLowerCase();
        const match = (b.lastTxId && b.lastTxId === removed.id)
          || (b.account === removed.account && (rLow.startsWith(`bill: ${bLow}`) || rLow.startsWith(`sub: ${bLow}`) || (rLow === bLow && Math.abs((Number(removed.amountMinor) || 0) - getBillBaseMinor(b)) <= 5)));
        if (match) { b.paid = false; b.lastLoggedYM = ''; b.lastTxId = ''; }
      });
    }
    renderAll();
    showToast(`Removed "${removed.label}"`, true);
  }

  function undoLastDelete() {
    if (!state.lastDeleted) return;
    const { tx, idx } = state.lastDeleted;
    state.transactions.splice(idx, 0, tx);
    applyTxToAccount(tx, 1);
    state.lastDeleted = null;
    renderAll();
    showToast('Restored entry', false);
  }

  function switchBaseCurrency(newCode) {
    const oldCode = state.currency;
    if (oldCode === newCode || !C.CURRENCIES[newCode]) return;
    const conv = (m) => C.convertBaseMinor(m, oldCode, newCode);
    state.salaryAmountMinor = conv(state.salaryAmountMinor);
    state.categories.forEach((cat) => { cat.budgetMinor = conv(cat.budgetMinor); });
    state.shortcuts.forEach((sc) => { sc.amountMinor = conv(sc.amountMinor); });
    Object.values(state.accounts).forEach((acc) => {
      acc.balanceMinor = conv(acc.balanceMinor);
      if (typeof acc.limitMinor === 'number') acc.limitMinor = conv(acc.limitMinor);
    });
    state.bills.forEach((b) => {
      b.amountMinor = conv(b.amountMinor);
      if (!b.currency || b.currency === oldCode) { b.currency = newCode; b.origAmount = C.fromMinor(b.amountMinor, newCode); }
    });
    state.goals.forEach((g) => { g.targetMinor = conv(g.targetMinor); g.currentMinor = conv(g.currentMinor); });
    state.loans.forEach((l) => { l.amountMinor = conv(l.amountMinor); l.repaidMinor = conv(l.repaidMinor); });
    state.goldLots.forEach((g) => { if (typeof g.investedMinor === 'number') g.investedMinor = conv(g.investedMinor); });
    state.zakatPayments.forEach((z) => { z.amountMinor = conv(z.amountMinor); });
    state.transactions.forEach((t) => { t.amountMinor = conv(t.amountMinor); });

    const oldMeta = C.CURRENCIES[oldCode], newMeta = C.CURRENCIES[newCode];
    const ratio = newMeta.usdRate / oldMeta.usdRate;
    state.gold24PricePerGram = Number((state.gold24PricePerGram * ratio).toFixed(newMeta.decimals));
    state.silverPricePerGram = Number((state.silverPricePerGram * ratio).toFixed(newMeta.decimals));
    const rMeta = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    state.customRemitRate = Number((rMeta.usdRate / newMeta.usdRate).toFixed(4));
    state.currency = newCode;
    renderAll();
    refreshLiveMetals(true).catch(() => {});
    showToast(`Converted everything to ${newCode}`, false);
  }

  // --- Universal Spring Sheet Helper + Zero-Blackout iOS Keyboard Handling ---
  const editModal = document.getElementById('edit-modal');
  const editTitle = document.getElementById('edit-modal-title');
  const editForm = document.getElementById('universal-edit-form');

  function syncModalBodyLock() {
    const anyOpen = Boolean(document.querySelector('.sheet-backdrop.open'));
    document.documentElement.classList.toggle('sheet-open', anyOpen);
    document.body.classList.toggle('sheet-open', anyOpen);
    if (!anyOpen) document.documentElement.style.setProperty('--vv-kb', '0px');
  }

  document.addEventListener('touchmove', (e) => {
    if (!document.body.classList.contains('sheet-open')) return;
    if (!e.target.closest('.sheet-body')) e.preventDefault();
  }, { passive: false });

  function updateVisualViewportVar() {
    const rootStyle = document.documentElement.style;
    const vv = window.visualViewport;
    const active = document.activeElement;
    const isInputFocused = Boolean(active && /^(INPUT|TEXTAREA|SELECT)$/.test(active.tagName));
    if (!vv || document.hidden) {
      rootStyle.setProperty('--vv-kb', '0px');
      return;
    }
    const kb = Math.max(0, Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0)));
    if (kb > 90 && isInputFocused) {
      rootStyle.setProperty('--vv-kb', `${kb}px`);
    } else {
      rootStyle.setProperty('--vv-kb', '0px');
    }
  }
  function healKeyboardOnReturn() {
    const run = () => {
      const vv = window.visualViewport;
      const kb = vv ? Math.max(0, Math.round(window.innerHeight - vv.height - (vv.offsetTop || 0))) : 0;
      const active = document.activeElement;
      if (kb <= 90 && active && /^(INPUT|TEXTAREA)$/.test(active.tagName)) {
        try { active.blur(); } catch (_) {}
      }
      updateVisualViewportVar();
    };
    run();
    setTimeout(run, 80);
    setTimeout(run, 240);
    setTimeout(run, 480);
  }
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', updateVisualViewportVar);
    window.visualViewport.addEventListener('scroll', updateVisualViewportVar);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) document.documentElement.style.setProperty('--vv-kb', '0px');
    else healKeyboardOnReturn();
  });
  window.addEventListener('pageshow', healKeyboardOnReturn);
  window.addEventListener('focus', healKeyboardOnReturn);
  document.addEventListener('focusin', (e) => {
    const t = e.target;
    if (!t || !t.closest || !t.closest('.sheet-body')) return;
    setTimeout(() => {
      updateVisualViewportVar();
      try { t.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); } catch (_) {}
    }, 220);
  });
  document.addEventListener('focusout', () => setTimeout(updateVisualViewportVar, 160));
  updateVisualViewportVar();

  function openEditModal(title, fieldsHtml, onSave, submitLabel = 'Save Changes', hideSubmit = false) {
    editTitle.textContent = title;
    editForm.innerHTML = `${fieldsHtml}${hideSubmit ? '' : `<div style="padding-top:6px;"><button type="submit" class="btn-primary" style="width:100%;">${escapeHtml(submitLabel)}</button></div>`}`;
    activeEditSave = onSave;
    editForm.scrollTop = 0;
    editModal.classList.add('open');
    syncModalBodyLock();
  }
  function closeEditModal() { editModal.classList.remove('open'); activeEditSave = null; syncModalBodyLock(); }
  document.getElementById('close-edit-modal').addEventListener('click', closeEditModal);
  editModal.addEventListener('click', (e) => { if (e.target === editModal) closeEditModal(); });
  editForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (activeEditSave) {
      const res = await activeEditSave(new FormData(editForm));
      if (res === false) return;
    }
    closeEditModal();
    renderAll();
  });

  // --- PROGRESSIVE DISCLOSURE ACTION SHEETS (Zero Form Clutter!) ---
  function openLogSalaryModal() {
    openQuickAdd('income');
  }

  function openTransferSheet(defaultFrom = 'salary', defaultTo = 'savings', initialCurrMode = 'base') {
    const c = state.currency;
    const getToRemitInfo = (id) => getRemitWalletInfo(state.accounts[id]);
    const initRemit = getToRemitInfo(defaultTo);
    let currMode = initialCurrMode;

    openEditModal('Transfer, Remit or Pay Card', `
      <div class="grid-2">
        <div>
          <label class="field-label">From Account</label>
          <select id="tr-from-sel" name="fromAcc">${accOptionsHtml(defaultFrom, false, true, true)}</select>
          <div id="tr-from-bal" class="text-xxs text-muted tabular" style="margin-top:4px;"></div>
        </div>
        <div>
          <label class="field-label">To Account</label>
          <select id="tr-to-sel" name="toAcc">${accOptionsHtml(defaultTo, false, false, true)}</select>
          <div id="tr-to-bal" class="text-xxs text-muted tabular" style="margin-top:4px;"></div>
        </div>
      </div>
      <div>
        <div class="flex-between" style="margin-bottom:5px;">
          <label class="field-label" style="margin:0;">Amount (<span id="tr-curr-lbl">${c}</span>)</label>
          <div id="tr-curr-toggle" class="hidden segmented" style="padding:2px;">
            <button type="button" data-trc="base" class="seg-btn active" style="padding:2px 8px; min-height:24px; font-size:10.5px;">${c}</button>
            <button type="button" id="tr-curr-home-btn" data-trc="home" class="seg-btn" style="padding:2px 8px; min-height:24px; font-size:10.5px;">${initRemit.meta.code}</button>
          </div>
        </div>
        <input id="tr-amt-in" name="amount" type="number" step="any" min="0.001" placeholder="500" class="tabular fw-bold" required />
      </div>
      <div id="tr-bal-warn" class="hidden tag-chip tag-rose" style="width:100%; border-radius:12px; padding:9px 12px;"></div>
      <div id="tr-fx-preview" class="hidden tag-chip tag-gold" style="width:100%; border-radius:12px; padding:9px 12px;"></div>
      <div><label class="field-label">Date</label><input name="dateISO" type="date" value="${C.todayISO()}" required /></div>
    `, (fd) => {
      const fromId = fd.get('fromAcc'), toId = fd.get('toAcc');
      const rawAmt = parseFloat(fd.get('amount')) || 0;
      const dateISO = fd.get('dateISO') || C.todayISO();
      if (fromId === toId || rawAmt <= 0) { showToast('Select two different accounts and a valid amount', false); return; }
      const toAccObj = state.accounts[toId];
      const toRemitInfo = getToRemitInfo(toId);
      const isHomeInput = isRemitAccount(toAccObj) && currMode === 'home';
      const minor = isHomeInput ? C.toMinor(rawAmt / toRemitInfo.crossRate, c) : C.toMinor(rawAmt, c);
      const fromAcc = state.accounts[fromId];
      if (!fromAcc || minor > fromAcc.balanceMinor) {
        showToast(`Blocked: Insufficient balance in ${accountLabel(fromId)}`, false);
        return;
      }
      adjustAccountBalance(fromId, -minor);
      if (toAccObj && toAccObj.type === 'credit_card') {
        toAccObj.balanceMinor = Math.max(0, toAccObj.balanceMinor - minor);
      } else {
        adjustAccountBalance(toId, minor);
      }
      const isSaveMove = Boolean(toAccObj && toAccObj.type === 'savings');
      const isRemitMove = Boolean(toAccObj && isRemitAccount(toAccObj));
      const isInvestMove = Boolean(toAccObj && toAccObj.type === 'brokerage');
      const isCcPay = Boolean(toAccObj && toAccObj.type === 'credit_card');
      const moveType = isSaveMove ? 'saving' : 'transfer';
      const ccCatHit = state.categories.find((k) => /credit\s*card/i.test(k.name));
      const moveCat = isSaveMove ? 'Savings'
        : (isRemitMove ? 'Remittance'
        : (isInvestMove ? 'Brokerage Funding'
        : (isCcPay ? (ccCatHit ? ccCatHit.name : 'Credit Card Payment') : 'Transfer')));
      logTransaction({
        label: `Transfer: ${accountLabel(fromId)} → ${accountLabel(toId)}`,
        amountMinor: minor, category: moveCat,
        account: toId, type: moveType, dateISO, skipAccountAdjust: true,
        fromAccount: fromId, toAccount: toId
      });
    }, 'Move Funds Now');

    const fromSel = document.getElementById('tr-from-sel');
    const toSel = document.getElementById('tr-to-sel');
    const fromBalEl = document.getElementById('tr-from-bal');
    const toBalEl = document.getElementById('tr-to-bal');
    const amtIn = document.getElementById('tr-amt-in');
    const toggle = document.getElementById('tr-curr-toggle');
    const lbl = document.getElementById('tr-curr-lbl');
    const prev = document.getElementById('tr-fx-preview');
    const warn = document.getElementById('tr-bal-warn');
    const submitBtn = editForm.querySelector('button[type="submit"]');

    const refreshFx = () => {
      const fromAcc = state.accounts[fromSel.value];
      const toAcc = state.accounts[toSel.value];
      fromBalEl.textContent = fromAcc ? `Available: ${C.formatMoney(fromAcc.balanceMinor, c)}` : '';
      toBalEl.textContent = toAcc ? `${toAcc.type === 'credit_card' ? 'Owed' : 'Current'}: ${C.formatMoney(toAcc.balanceMinor, c)}` : '';

      const isRemit = isRemitAccount(toAcc);
      const trInfo = getToRemitInfo(toSel.value);
      const rMeta = trInfo.meta;
      const crossRate = trInfo.crossRate;
      const homeBtn = document.getElementById('tr-curr-home-btn');
      if (homeBtn) homeBtn.textContent = rMeta.code;
      toggle.classList.toggle('hidden', !isRemit);
      if (!isRemit) currMode = 'base';
      toggle.querySelectorAll('[data-trc]').forEach((b) => b.classList.toggle('active', b.dataset.trc === currMode));
      lbl.textContent = (isRemit && currMode === 'home') ? rMeta.code : c;
      const val = parseFloat(amtIn.value) || 0;
      const deductMinor = (isRemit && currMode === 'home') ? C.toMinor(val / crossRate, c) : C.toMinor(val, c);

      if (fromAcc && val > 0 && deductMinor > fromAcc.balanceMinor) {
        warn.textContent = `Insufficient balance in ${fromAcc.name} (Available: ${C.formatMoney(fromAcc.balanceMinor, c)})`;
        warn.classList.remove('hidden');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.45'; submitBtn.style.cursor = 'not-allowed'; }
      } else if (fromSel.value === toSel.value) {
        warn.textContent = 'From and To accounts must be different.';
        warn.classList.remove('hidden');
        if (submitBtn) { submitBtn.disabled = true; submitBtn.style.opacity = '0.45'; submitBtn.style.cursor = 'not-allowed'; }
      } else {
        warn.classList.add('hidden');
        if (submitBtn) { submitBtn.disabled = false; submitBtn.style.opacity = '1'; submitBtn.style.cursor = 'pointer'; }
      }

      if (isRemit && val > 0) {
        prev.classList.remove('hidden');
        prev.textContent = currMode === 'home'
          ? `${rMeta.flag} ${rMeta.code} ${val.toLocaleString('en-US')} = Deducts ${C.formatMoney(deductMinor, c)} (1 ${c} = ${crossRate.toFixed(2)} ${rMeta.code})`
          : `${rMeta.flag} ${C.formatMoney(deductMinor, c)} ≈ ${rMeta.code} ${(val * crossRate).toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
      } else {
        prev.classList.add('hidden');
      }
    };
    fromSel.addEventListener('change', refreshFx);
    toSel.addEventListener('change', refreshFx);
    amtIn.addEventListener('input', refreshFx);
    toggle.querySelectorAll('[data-trc]').forEach((b) => b.addEventListener('click', () => { currMode = b.dataset.trc; refreshFx(); }));
    refreshFx();
  }

  function openAddAccountSheet() {
    const c = state.currency;
    const remitOpts = Object.values(C.REMITTANCE_WALLETS).map((r) => `<option value="${r.code}">${r.flag} ${r.code} — ${r.country}</option>`).join('');
    openEditModal('Add Wallet or Remittance Account', `
      <div><label class="field-label">Wallet Name</label><input name="name" placeholder="e.g. UK Savings / India NRE / Cash Wallet" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Wallet Type</label><select id="add-acc-type-sel" name="type">
          <option value="debit">Bank / Debit</option><option value="savings">Savings Vault</option>
          <option value="remit">Remittance / Foreign Wallet</option>
          <option value="credit_card">Credit Card</option><option value="brokerage">Investment Cash</option>
        </select></div>
        <div><label class="field-label">Card Color</label><select name="style">
          <option value="wallet-salary">Emerald</option><option value="wallet-savings">Obsidian Slate</option>
          <option value="wallet-remit">Amber Gold</option><option value="wallet-cc">Royal Purple</option>
          <option value="wallet-brokerage">Deep Ocean</option><option value="wallet-rose">Ruby Rose</option>
        </select></div>
      </div>
      <div id="add-acc-remit-row" class="hidden">
        <label class="field-label">Remittance / Foreign Currency (32 Countries)</label>
        <select name="remitCurrency">${remitOpts}</select>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Opening Balance (${c})</label><input name="balance" type="number" step="any" value="0" class="tabular" required /></div>
        <div><label class="field-label">Account # (Optional)</label><input name="accountNumber" placeholder="Last 4 digits" /></div>
      </div>
    `, (fd) => {
      const id = 'acc_' + Date.now();
      const type = fd.get('type') || 'debit';
      const remitCurr = type === 'remit' ? (fd.get('remitCurrency') || 'USD') : '';
      const rMeta = remitCurr ? C.REMITTANCE_WALLETS[remitCurr] : null;
      state.accounts[id] = {
        id, name: (fd.get('name') || '').trim() || (rMeta ? rMeta.label : 'Custom Account'), type,
        remitCurrency: remitCurr || undefined,
        balanceMinor: C.toMinor(parseFloat(fd.get('balance')) || 0, c),
        limitMinor: type === 'credit_card' ? C.scaleMinorFromQar(15000, c) : undefined,
        accountNumber: (fd.get('accountNumber') || '').trim(),
        style: type === 'remit' ? (fd.get('style') || 'wallet-remit') : (fd.get('style') || 'wallet-savings'), isDefault: false
      };
      showToast(`Created wallet "${state.accounts[id].name}"`, false);
    }, 'Create Wallet');
    const tSel = document.getElementById('add-acc-type-sel');
    const rRow = document.getElementById('add-acc-remit-row');
    if (tSel && rRow) {
      tSel.addEventListener('change', () => rRow.classList.toggle('hidden', tSel.value !== 'remit'));
    }
  }

  function openAddBillSheet(existing = null) {
    const c = state.currency;
    const isEdit = Boolean(existing);
    const curBillCurr = (existing && existing.currency) || c;
    const curOrigAmt = (existing && existing.origAmount) || (existing ? C.fromMinor(existing.amountMinor, c) : '');
    const curKind = (existing && existing.kind) || 'subscription';
    const currOpts = C.ALL_BILL_CURRENCIES.map((code) => `<option value="${code}" ${code === curBillCurr ? 'selected' : ''}>${code}</option>`).join('');
    const presetsHtml = isEdit ? '' : `
      <div>
        <label class="field-label">Quick Subscription Presets</label>
        <div class="pills-scroll">${C.SUBSCRIPTION_PRESETS.map((p, idx) => `<button type="button" data-sub-pre="${idx}" class="shortcut-pill" style="min-height:32px; padding:4px 10px; font-size:11.5px;"><span>${p.icon}</span><span>${p.name}</span></button>`).join('')}</div>
      </div>`;

    openEditModal(isEdit ? `Edit ${existing.name}` : 'Add Bill or Monthly Subscription', `
      ${presetsHtml}
      <div class="grid-2">
        <div><label class="field-label">Type</label><select id="bl-kind" name="kind"><option value="subscription" ${curKind === 'subscription' ? 'selected' : ''}>🔄 Monthly Subscription</option><option value="bill" ${curKind === 'bill' ? 'selected' : ''}>🧾 Recurring Bill</option></select></div>
        <div><label class="field-label">Name</label><input id="bl-name" name="name" value="${existing ? escapeHtml(existing.name) : ''}" placeholder="e.g. Netflix / Adobe / Rent" required /></div>
      </div>
      <div class="grid-3">
        <div><label class="field-label">Currency</label><select id="bl-curr" name="currency">${currOpts}</select></div>
        <div><label class="field-label">Amount</label><input id="bl-amt" name="amount" type="number" step="any" min="0.01" value="${curOrigAmt}" placeholder="15.99" class="tabular fw-bold" required /></div>
        <div><label class="field-label">Billing Day (1–31)</label><input name="day" type="number" min="1" max="31" value="${existing ? existing.day : 15}" class="tabular" required /></div>
      </div>
      <div id="bl-fx-prev" class="hidden tag-chip tag-gold" style="width:100%; border-radius:12px; padding:8px 12px;"></div>
      <div><label class="field-label">Deduct From Account</label><select name="account">${accOptionsHtml(existing ? existing.account : 'cc')}</select></div>
      <label class="flex-row text-xs text-muted" style="cursor:pointer; width:auto;">
        <input id="bl-autolog" name="autoLog" type="checkbox" ${(existing ? existing.autoLog : true) ? 'checked' : ''} style="width:auto;" />
        Auto-log & deduct every month on billing day (no manual entry needed)
      </label>
    `, (fd) => {
      const name = (fd.get('name') || '').trim();
      const kind = fd.get('kind') || 'subscription';
      const currency = fd.get('currency') || c;
      const origAmount = parseFloat(fd.get('amount')) || 0;
      const day = Math.min(31, Math.max(1, parseInt(fd.get('day'), 10) || 1));
      const account = fd.get('account');
      const autoLog = fd.get('autoLog') === 'on';
      if (!name || origAmount <= 0) return;
      const amountMinor = currency === c
        ? C.toMinor(origAmount, c)
        : C.convertAssetToBaseMinor(origAmount, currency, c, buildEffectiveAssetRates());

      if (isEdit) {
        Object.assign(existing, { name, kind, currency, origAmount, amountMinor, day, account, autoLog });
        showToast(`Updated "${name}"`, false);
      } else {
        state.bills.push({ id: 'b_' + Date.now(), name, kind, currency, origAmount, amountMinor, day, account, autoLog, paid: false, lastLoggedYM: '' });
        const newlyLogged = processMonthlySubscriptions();
        showToast(newlyLogged ? `Added "${name}" & logged this month` : `Added "${name}"`, false);
      }
    }, isEdit ? 'Save Changes' : 'Save Bill / Subscription');

    const blCurr = document.getElementById('bl-curr');
    const blAmt = document.getElementById('bl-amt');
    const blPrev = document.getElementById('bl-fx-prev');
    const blName = document.getElementById('bl-name');
    const blKind = document.getElementById('bl-kind');
    const blAuto = document.getElementById('bl-autolog');
    const updatePrev = () => {
      const cur = blCurr.value, val = parseFloat(blAmt.value) || 0;
      if (cur !== c && val > 0) {
        const baseM = C.convertAssetToBaseMinor(val, cur, c, buildEffectiveAssetRates());
        blPrev.textContent = `${cur} ${val} ≈ ${C.formatMoney(baseM, c)} will be deducted monthly`;
        blPrev.classList.remove('hidden');
      } else blPrev.classList.add('hidden');
    };
    blCurr.addEventListener('change', updatePrev);
    blAmt.addEventListener('input', updatePrev);
    document.querySelectorAll('[data-sub-pre]').forEach((btn) => btn.addEventListener('click', () => {
      const p = C.SUBSCRIPTION_PRESETS[Number(btn.dataset.subPre)];
      if (!p) return;
      blKind.value = 'subscription'; blName.value = p.name; blCurr.value = p.currency; blAmt.value = p.amount; blAuto.checked = true;
      updatePrev();
    }));
    updatePrev();
  }

  function openAddGoalSheet() {
    const c = state.currency;
    openEditModal('Create Savings Goal', `
      <div><label class="field-label">Goal Name</label><input name="name" placeholder="e.g. Family Umrah Trip" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Target Amount (${c})</label><input name="target" type="number" step="any" min="1" placeholder="12000" class="tabular" required /></div>
        <div><label class="field-label">Linked Account</label><select name="account">${accOptionsHtml('savings', false, true)}</select></div>
      </div>
    `, (fd) => {
      const name = (fd.get('name') || '').trim();
      const targetMinor = C.toMinor(parseFloat(fd.get('target')) || 0, c);
      if (!name || targetMinor <= 0) return;
      state.goals.push({ id: 'g_' + Date.now(), name, targetMinor, currentMinor: 0, account: fd.get('account') });
      showToast(`Created goal "${name}"`, false);
    }, 'Create Goal');
  }

  function openAddLoanSheet() {
    const c = state.currency;
    openEditModal('Record Loan', `
      <div class="grid-2">
        <div><label class="field-label">Loan Type</label><select name="dir"><option value="given">Money Lent (Owed to Me)</option><option value="borrowed">Money Borrowed (I Owe)</option></select></div>
        <div><label class="field-label">Account</label><select name="account">${accOptionsHtml('salary', true, true)}</select></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Person / Institution</label><input name="person" placeholder="e.g. Bilal" required /></div>
        <div><label class="field-label">Amount (${c})</label><input name="amount" type="number" step="any" min="0.01" placeholder="2500" class="tabular" required /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Due Date (Optional)</label><input name="due" type="date" /></div>
        <div><label class="field-label">Note (Optional)</label><input name="note" placeholder="e.g. 500/mo" /></div>
      </div>
    `, (fd) => {
      const dir = fd.get('dir'), account = fd.get('account');
      const person = (fd.get('person') || '').trim();
      const amountMinor = C.toMinor(parseFloat(fd.get('amount')) || 0, c);
      if (!person || amountMinor <= 0) return;
      state.loans.push({ id: 'l_' + Date.now(), dir, account, person, amountMinor, repaidMinor: 0, dueDate: fd.get('due') || '', note: (fd.get('note') || '').trim() });
      adjustAccountBalance(account, dir === 'given' ? -amountMinor : amountMinor);
      if (account !== 'external' && state.accounts[account]) {
        logTransaction({
          label: `${dir === 'given' ? 'Loan Given' : 'Loan Received'}: ${person}`,
          amountMinor, category: 'Savings', account,
          type: dir === 'given' ? 'transfer' : 'opening',
          fromAccount: dir === 'given' ? account : 'external',
          toAccount: dir === 'given' ? 'external' : account,
          dateISO: C.todayISO(), skipAccountAdjust: true
        });
      }
      showToast(`Recorded loan with ${person}`, false);
    }, 'Record Loan & Adjust Account');
  }

  function openBuyHoldingSheet() {
    let activeClass = 'ALL';
    let pickedItem = null;
    let remoteTimer = null;
    const allOpts = C.ALL_BILL_CURRENCIES.map((code) => `<option value="${code}">${code}</option>`).join('');

    openEditModal('Buy / Add Investment', `
      <div id="sh-inv-pills" class="flex-row" style="flex-wrap:wrap;">
        <button type="button" data-shc="ALL" class="seg-btn active">All</button>
        <button type="button" data-shc="STOCK" class="seg-btn">Stocks</button>
        <button type="button" data-shc="ETF" class="seg-btn">ETFs</button>
        <button type="button" data-shc="FUND" class="seg-btn">Funds</button>
        <button type="button" data-shc="CRYPTO" class="seg-btn">Crypto</button>
        <button type="button" data-shc="SUKUK_REIT" class="seg-btn">Sukuk/REIT</button>
        <label class="flex-row text-xs fw-bold" style="margin-inline-start:auto; cursor:pointer; gap:5px;"><input id="sh-shariah-only" type="checkbox" style="width:auto;" /> <span class="text-accent">Shariah Only</span></label>
      </div>
      <div style="position:relative;">
        <label class="field-label">Symbol or Company Name (PSX, GCC, Global, Mutual Funds, ETFs)</label>
        <input id="sh-sym-in" name="symbol" autocomplete="off" placeholder="Search SYS, ISWD, SPTE, QNB, CBQ, Meezan, Apple..." required />
        <ul id="sh-sug-list" class="hidden card-surface" style="position:absolute; left:0; right:0; top:100%; margin-top:4px; padding:6px; max-height:200px; overflow-y:auto; z-index:40; list-style:none;"></ul>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Shares / Units</label><input name="shares" type="number" step="any" min="0.0001" placeholder="10" class="tabular" required /></div>
        <div><label class="field-label">Asset Currency</label><select id="sh-curr-sel" name="currency">${allOpts}</select></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Buy Price / Unit</label><input id="sh-buy-in" name="buyPrice" type="number" step="any" min="0.0001" placeholder="100.00" class="tabular" required /></div>
        <div><label class="field-label">Current Market Price <span id="sh-live-badge" class="text-accent"></span></label><input id="sh-cur-in" name="curPrice" type="number" step="any" min="0.0001" placeholder="Auto or manual" class="tabular" /></div>
      </div>
      <div><label class="field-label">Funded From Account</label><select name="funding">${accOptionsHtml('brokerage', true, true, true)}</select></div>
    `, (fd) => {
      const symbol = (fd.get('symbol') || '').trim().toUpperCase();
      const shares = parseFloat(fd.get('shares')) || 0;
      const currency = fd.get('currency') || 'USD';
      const buyPrice = parseFloat(fd.get('buyPrice')) || 0;
      const currentPrice = parseFloat(fd.get('curPrice')) || buyPrice;
      const funding = fd.get('funding');
      if (!symbol || shares <= 0 || buyPrice <= 0) return;
      const meta = pickedItem && pickedItem.s === symbol ? pickedItem : { s: symbol, y: currency === 'PKR' && !symbol.includes('.') && !symbol.startsWith('PKMF:') ? `${symbol}.KA` : symbol, n: symbol, e: 'Custom', t: 'STOCK' };
      const costBaseMinor = C.convertAssetToBaseMinor(shares * buyPrice, currency, state.currency, buildEffectiveAssetRates());
      state.holdings.push({ id: 'h_' + Date.now(), symbol: meta.s, yahoo: meta.y || meta.s, name: meta.n, exchange: meta.e, assetClass: meta.t, currency, shares, buyPrice, currentPrice });
      adjustAccountBalance(funding, -costBaseMinor);
      logTransaction({ label: `Bought ${shares} ${symbol}`, amountMinor: costBaseMinor, category: 'Investments', account: funding, type: 'investment', dateISO: C.todayISO(), skipAccountAdjust: true });
    }, 'Save Investment (Counts as Invested)');

    const symIn = document.getElementById('sh-sym-in');
    const sugUl = document.getElementById('sh-sug-list');
    const currSel = document.getElementById('sh-curr-sel');
    const buyIn = document.getElementById('sh-buy-in');
    const curIn = document.getElementById('sh-cur-in');
    const liveBadge = document.getElementById('sh-live-badge');

    const renderSugList = (items, searching = false) => {
      const typed = symIn.value.trim().toUpperCase();
      const list = [...items];
      if (typed && !list.some((x) => x.s === typed)) {
        list.push({ s: typed, y: currSel.value === 'PKR' && !typed.includes('.') ? `${typed}.KA` : typed, n: `Use custom symbol "${typed}"`, e: 'Custom', c: currSel.value, t: 'STOCK', ref: 0 });
      }
      sugUl.innerHTML = (searching ? '<li class="text-xxs text-accent" style="padding:5px 9px;">Searching live global markets & mutual funds...</li>' : '') +
        list.map((x, idx) => `<li data-sug-idx="${idx}" class="sh-sug-row flex-between" style="padding:7px 9px; border-radius:8px; cursor:pointer;">
          <div style="min-width:0; flex:1;"><div class="text-xs fw-bold truncate">${escapeHtml(x.s)} <span class="text-muted" style="font-weight:500;">• ${escapeHtml(x.e)}</span></div><div class="text-xxs text-muted truncate">${escapeHtml(x.n)}</div></div>
          <div class="flex-row" style="gap:4px; flex-shrink:0;">${x.shariah ? '<span class="tag-chip tag-accent" style="font-size:9.5px; padding:1px 6px;">Shariah</span>' : ''}<span class="tag-chip" style="font-size:10px;">${x.c}</span></div>
        </li>`).join('');
      sugUl.querySelectorAll('.sh-sug-row').forEach((li) => li.addEventListener('click', async () => {
        const hit = list[Number(li.dataset.sugIdx)];
        if (!hit) return;
        pickedItem = hit;
        symIn.value = hit.s;
        currSel.value = hit.c || 'USD';
        if (hit.ref > 0 && !curIn.value) curIn.value = hit.ref;
        sugUl.classList.add('hidden');
        liveBadge.textContent = 'fetching...';
        const quote = await C.fetchLiveStockQuote(hit.y || hit.s);
        if (quote && quote.price > 0) {
          curIn.value = quote.price;
          if (!buyIn.value) buyIn.value = quote.price;
          if (quote.currency) currSel.value = quote.currency;
          liveBadge.textContent = '• Live ✓';
        } else {
          liveBadge.textContent = hit.ref > 0 ? '• Ref close' : '';
        }
      }));
      sugUl.classList.remove('hidden');
    };

    const refreshSug = () => {
      const q = symIn.value.toLowerCase().trim();
      const catalog = C.getCatalog();
      if (!q && activeClass === 'ALL') { sugUl.classList.add('hidden'); return; }
      const local = catalog.filter((x) => (activeClass === 'ALL' || x.t === activeClass) && (!q || x.s.toLowerCase().includes(q) || x.y.toLowerCase().includes(q) || x.n.toLowerCase().includes(q))).slice(0, 10);
      renderSugList(local, q.length >= 2);
      clearTimeout(remoteTimer);
      if (q.length >= 2) {
        remoteTimer = setTimeout(async () => {
          const remote = await C.searchInvestmentCatalogRemote(q, activeClass);
          if (symIn.value.toLowerCase().trim() !== q) return;
          const seen = new Set(local.map((m) => m.y || m.s));
          const merged = [...local];
          remote.forEach((r) => { if (!seen.has(r.y || r.s)) { seen.add(r.y || r.s); merged.push(r); } });
          renderSugList(merged.slice(0, 16), false);
        }, 280);
      }
    };
    symIn.addEventListener('input', refreshSug);
    document.querySelectorAll('[data-shc]').forEach((b) => b.addEventListener('click', () => {
      activeClass = b.dataset.shc;
      document.querySelectorAll('[data-shc]').forEach((x) => x.classList.toggle('active', x.dataset.shc === activeClass));
      refreshSug();
    }));
  }

  function openAddGoldSheet() {
    const c = state.currency;
    openEditModal('Add Physical Gold / Jewelry Lot', `
      <div><label class="field-label">Item Label</label><input name="label" placeholder="e.g. 24K Gold Bar #412" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Karat</label><select name="karat"><option value="24">24K Pure</option><option value="22">22K Jewelry</option><option value="21">21K Jewelry</option><option value="18">18K Jewelry</option></select></div>
        <div><label class="field-label">Weight (grams)</label><input name="grams" type="number" step="0.1" min="0.1" placeholder="20" class="tabular" required /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Total Paid / Cost (${c}, optional)</label><input name="cost" type="number" step="any" min="0" placeholder="Auto at today's rate" class="tabular" /></div>
        <div><label class="field-label">Usage</label><select name="usage"><option value="investment">Investment / Bullion</option><option value="jewelry">Personal Worn Jewelry</option></select></div>
      </div>
      <div><label class="field-label">Funded From</label><select name="funding">${accOptionsHtml('savings', true, true)}</select></div>
    `, (fd) => {
      const label = (fd.get('label') || '').trim();
      const karat = Number(fd.get('karat')) || 24;
      const grams = parseFloat(fd.get('grams')) || 0;
      const usage = fd.get('usage') || 'investment';
      const funding = fd.get('funding');
      if (!label || grams <= 0) return;
      const baseLot = { id: 'gd_' + Date.now(), label, karat, grams, usage };
      const marketMinor = getGoldLotValueMinor(baseLot, c);
      const customCost = parseFloat(fd.get('cost'));
      const paidMinor = customCost > 0 ? C.toMinor(customCost, c) : marketMinor;
      baseLot.investedMinor = paidMinor;
      state.goldLots.push(baseLot);
      adjustAccountBalance(funding, -paidMinor);
      logTransaction({ label: `Bought Gold: ${label}`, amountMinor: paidMinor, category: 'Investments', account: funding, type: 'investment', dateISO: C.todayISO(), skipAccountAdjust: true });
    }, 'Add Gold Lot');
  }

  function openPayZakatSheet() {
    const c = state.currency;
    const z = C.computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor);
    openEditModal('Log Zakat Payment', `
      <div class="text-xs text-muted">Remaining Zakat Due: <strong class="text-accent tabular">${C.formatMoney(z.remainingDue, c)}</strong></div>
      <div><label class="field-label">Recipient / Charity</label><input name="note" placeholder="e.g. Qatar Charity" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Amount Paid (${c})</label><input name="amount" type="number" step="any" min="0.01" value="${z.remainingDue > 0 ? C.fromMinor(z.remainingDue, c) : ''}" class="tabular fw-bold" required /></div>
        <div><label class="field-label">Paid From Account</label><select name="account">${accOptionsHtml('salary', true, true)}</select></div>
      </div>
    `, (fd) => {
      const note = (fd.get('note') || '').trim();
      const minor = C.toMinor(parseFloat(fd.get('amount')) || 0, c);
      const account = fd.get('account');
      if (!note || minor <= 0) return;
      state.zakatPayments.unshift({ id: 'zp_' + Date.now(), note, amountMinor: minor, account, date: C.todayISO() });
      adjustAccountBalance(account, -minor);
      logTransaction({ label: `Zakat: ${note}`, amountMinor: minor, category: 'Family & Kids', account: account, type: 'expense', dateISO: C.todayISO(), skipAccountAdjust: true });
    }, 'Record Zakat Payment');
  }

  function openAddCategorySheet() {
    const c = state.currency;
    openEditModal('Add Category', `
      <div style="display:grid; grid-template-columns:minmax(0, 110px) minmax(0, 1fr); gap:12px;">
        <div><label class="field-label">Emoji</label><input name="icon" value="🛍️" maxlength="4" style="text-align:center;" required /></div>
        <div><label class="field-label">Color</label><input name="color" type="color" value="#10B981" /></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label">Category Name</label><input name="name" placeholder="e.g. Shopping" required /></div>
        <div><label class="field-label">Monthly Budget (${c})</label><input name="budget" type="number" step="any" min="0" placeholder="800" class="tabular" required /></div>
      </div>
    `, (fd) => {
      const name = (fd.get('name') || '').trim();
      if (!name) return;
      state.categories.push({ id: 'c_' + Date.now(), name, icon: fd.get('icon') || '🏷️', color: fd.get('color') || '#10B981', budgetMinor: C.toMinor(parseFloat(fd.get('budget')) || 0, c) });
      showToast(`Added category "${name}"`, false);
    }, 'Create Category');
  }

  function openAddShortcutSheet() {
    const c = state.currency;
    const catOpts = state.categories.map((k) => `<option value="${escapeHtml(k.name)}">${escapeHtml(k.icon)} ${escapeHtml(k.name)}</option>`).join('');
    openEditModal('Add 1-Tap Shortcut', `
      <div class="grid-2">
        <div><label class="field-label">Emoji</label><input name="icon" value="☕" required /></div>
        <div><label class="field-label">Amount (${c})</label><input name="amount" type="number" step="any" min="0.01" placeholder="18" class="tabular" required /></div>
      </div>
      <div><label class="field-label">Label</label><input name="label" placeholder="e.g. Karak Tea" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Category</label><select name="cat">${catOpts}</select></div>
        <div><label class="field-label">Account</label><select name="account">${accOptionsHtml('salary')}</select></div>
      </div>
    `, (fd) => {
      const label = (fd.get('label') || '').trim();
      const amountMinor = C.toMinor(parseFloat(fd.get('amount')) || 0, c);
      if (!label || amountMinor <= 0) return;
      state.shortcuts.push({ id: 'sc_' + Date.now(), icon: fd.get('icon') || '⚡', label, amountMinor, cat: fd.get('cat'), account: fd.get('account') });
      showToast(`Added shortcut "${label}"`, false);
    }, 'Create Shortcut');
  }

  function openDashboardCustomizerSheet() {
    const renderBody = () => {
      const rows = state.widgets.map((w, idx) => {
        const meta = C.WIDGET_META.find((m) => m.id === w.id) || { title: w.id, desc: '' };
        return `<div class="card-elevated flex-between" style="padding:10px 12px;">
          <div style="min-width:0; flex:1;">
            <div class="text-xs fw-bold">${escapeHtml(meta.title)}</div>
            <div class="text-xxs text-muted">${escapeHtml(meta.desc)}</div>
          </div>
          <div class="flex-row" style="gap:6px;">
            <button type="button" data-w-up="${idx}" class="w-up-btn icon-btn ${idx === 0 ? 'invisible' : ''}">${C.icon('arrowUp', 13)}</button>
            <button type="button" data-w-dn="${idx}" class="w-dn-btn icon-btn ${idx === state.widgets.length - 1 ? 'invisible' : ''}">${C.icon('arrowDown', 13)}</button>
            <button type="button" data-w-tog="${w.id}" class="w-tog-btn toggle-track ${w.visible ? 'on' : ''}"><span class="toggle-thumb"></span></button>
          </div>
        </div>`;
      }).join('');
      openEditModal('Customize Pulse Dashboard', `<div class="stack-sm">${rows}</div>`, null, 'Done', true);
      editForm.querySelectorAll('.w-tog-btn').forEach((b) => b.addEventListener('click', () => {
        const w = state.widgets.find((x) => x.id === b.dataset.wTog);
        if (w) { w.visible = !w.visible; renderPulse(); persistState(); renderBody(); }
      }));
      editForm.querySelectorAll('.w-up-btn').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.wUp);
        if (i > 0) { [state.widgets[i - 1], state.widgets[i]] = [state.widgets[i], state.widgets[i - 1]]; renderPulse(); persistState(); renderBody(); }
      }));
      editForm.querySelectorAll('.w-dn-btn').forEach((b) => b.addEventListener('click', () => {
        const i = Number(b.dataset.wDn);
        if (i < state.widgets.length - 1) { [state.widgets[i + 1], state.widgets[i]] = [state.widgets[i], state.widgets[i + 1]]; renderPulse(); persistState(); renderBody(); }
      }));
    };
    renderBody();
  }

  // --- INTERACTIVE CANVAS CHARTS WITH HOVER/TAP TOOLTIPS ---
  function prepareCanvas(canvas) {
    const rect = canvas.parentElement.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const w = Math.max(260, Math.floor(rect.width)), h = Math.max(180, Math.floor(rect.height));
    canvas.width = w * dpr; canvas.height = h * dpr;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    return { ctx, w, h };
  }
  function drawRoundedRect(ctx, x, y, w, h, r) {
    const rad = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y); ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad); ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad); ctx.closePath();
  }

  function computeNetWorthBreakdown(c = state.currency) {
    const assetRows = [];
    const liabilityRows = [];

    const colorForAcc = (a) => a.id === 'salary' ? '#10B981' : (a.id === 'savings' ? '#34D399' : (a.id === 'remit' ? '#E5B85C' : (a.id === 'brokerage' ? '#38BDF8' : '#2DD4BF')));
    const subForAcc = (a) => {
      if (isRemitAccount(a)) {
        const info = getRemitWalletInfo(a);
        const approxHome = Math.round(C.fromMinor(a.balanceMinor, c) * info.crossRate).toLocaleString('en-US');
        return `${info.meta.flag} ≈ ${info.meta.code} ${approxHome}`;
      }
      if (a.id === 'brokerage') return 'Uninvested Brokerage Cash';
      if (a.type === 'savings') return 'Liquid Savings Vault';
      return 'Cash & Bank Wallet';
    };

    getActiveAccounts(true).forEach((a) => {
      if (a.type === 'credit_card') {
        if (a.balanceMinor > 0) {
          liabilityRows.push({
            id: `acc_${a.id}`, label: a.name, sub: 'Credit Card Balance Owed',
            minor: a.balanceMinor, color: '#F43F5E', nav: { view: 'accounts', sub: 'wallets' }
          });
        } else if (a.balanceMinor < 0) {
          assetRows.push({
            id: `acc_${a.id}`, label: `${a.name} Credit`, sub: 'Overpaid Card Credit',
            minor: Math.abs(a.balanceMinor), color: '#A78BFA', nav: { view: 'accounts', sub: 'wallets' }
          });
        }
      } else if (a.balanceMinor >= 0) {
        assetRows.push({
          id: `acc_${a.id}`, label: a.name, sub: subForAcc(a),
          minor: a.balanceMinor, color: colorForAcc(a), nav: { view: 'accounts', sub: 'wallets' }
        });
      } else {
        liabilityRows.push({
          id: `acc_${a.id}`, label: `${a.name} Overdraft`, sub: 'Negative Account Balance',
          minor: Math.abs(a.balanceMinor), color: '#FB7185', nav: { view: 'accounts', sub: 'wallets' }
        });
      }
    });

    if (state.modules.investments) {
      const holdingsTotal = state.holdings.reduce((s, h) => s + getHoldingValueMinor(h, c), 0);
      const costTotal = state.holdings.reduce((s, h) => s + getHoldingCostMinor(h, c), 0);
      const plMinor = holdingsTotal - costTotal;
      if (state.holdings.length > 0 || holdingsTotal > 0) {
        assetRows.push({
          id: 'investments', label: 'Stocks, ETFs & Funds',
          sub: `${state.holdings.length} holding${state.holdings.length === 1 ? '' : 's'} • P&L ${plMinor >= 0 ? '+' : ''}${C.formatMoney(plMinor, c)}`,
          minor: holdingsTotal, color: '#0EA5E9', nav: { view: 'wealth', sub: 'portfolio' }
        });
      }
    }

    if (state.modules.gold) {
      const goldTotal = state.goldLots.reduce((s, g) => s + getGoldLotValueMinor(g, c), 0);
      const grams = state.goldLots.reduce((s, g) => s + (Number(g.grams) || 0), 0);
      if (state.goldLots.length > 0 || goldTotal > 0) {
        assetRows.push({
          id: 'gold', label: 'Physical Gold Vault',
          sub: `${grams.toFixed(1)}g across ${state.goldLots.length} lot${state.goldLots.length === 1 ? '' : 's'}`,
          minor: goldTotal, color: '#F59E0B', nav: { view: 'wealth', sub: 'gold' }
        });
      }
    }

    if (state.modules.loans) {
      const includeGiven = state.includeLoansGivenInNetWorth !== false;
      const givenLoans = state.loans.filter((l) => l.dir === 'given' && (l.amountMinor - l.repaidMinor) > 0);
      const givenTotal = givenLoans.reduce((s, l) => s + Math.max(0, l.amountMinor - l.repaidMinor), 0);
      if (includeGiven && givenTotal > 0) {
        assetRows.push({
          id: 'loans_given', label: 'Money Lent (Owed to Me)',
          sub: `${givenLoans.length} active loan${givenLoans.length === 1 ? '' : 's'}`,
          minor: givenTotal, color: '#818CF8', nav: { view: 'accounts', sub: 'loans' }
        });
      }
      const owedLoans = state.loans.filter((l) => l.dir === 'borrowed' && (l.amountMinor - l.repaidMinor) > 0);
      const owedTotal = owedLoans.reduce((s, l) => s + Math.max(0, l.amountMinor - l.repaidMinor), 0);
      if (owedTotal > 0) {
        liabilityRows.push({
          id: 'loans_borrowed', label: 'Loans Borrowed (I Owe)',
          sub: `${owedLoans.length} active loan${owedLoans.length === 1 ? '' : 's'}`,
          minor: owedTotal, color: '#E11D48', nav: { view: 'accounts', sub: 'loans' }
        });
      }
    }

    if (Array.isArray(state.otherAssets) && state.otherAssets.length) {
      const otherTotal = state.otherAssets.reduce((s, a) => s + getOtherAssetValueMinor(a, c), 0);
      if (otherTotal > 0) {
        assetRows.push({
          id: 'other_assets', label: 'Other Assets', sub: `${state.otherAssets.length} item${state.otherAssets.length === 1 ? '' : 's'} (Property, Vehicles, Deposits)`,
          minor: otherTotal, color: '#A78BFA', nav: { view: 'wealth', sub: 'other' }
        });
      }
    }
    const totalAssets = assetRows.reduce((s, r) => s + r.minor, 0);
    const totalLiabilities = liabilityRows.reduce((s, r) => s + r.minor, 0);
    return { assetRows, liabilityRows, totalAssets, totalLiabilities, netWorthMinor: totalAssets - totalLiabilities };
  }

  function renderNetWorthHtml(nw, c) {
    const assetBase = Math.max(1, nw.totalAssets);
    const barSegs = nw.assetRows.filter((r) => r.minor > 0).map((r) =>
      `<div style="width:${Math.max(2, (r.minor / assetBase) * 100)}%; background:${r.color}; height:100%;" title="${escapeHtml(r.label)}: ${C.formatMoney(r.minor, c)}"></div>`
    ).join('');

    const assetsHtml = nw.assetRows.map((r) => {
      const pct = nw.totalAssets > 0 ? Math.round((r.minor / nw.totalAssets) * 100) : 0;
      return `<button type="button" data-nw-view="${r.nav.view}" data-nw-sub="${r.nav.sub}" class="nw-row">
        <div class="flex-row" style="min-width:0; flex:1; gap:10px;">
          <span class="nw-dot" style="background:${r.color};"></span>
          <div style="min-width:0;">
            <div class="text-xs fw-bold">${escapeHtml(r.label)}</div>
            <div class="text-xxs text-muted">${escapeHtml(r.sub)}</div>
          </div>
        </div>
        <div style="text-align:end; flex-shrink:0;">
          <div class="sensitive tabular text-xs fw-bold">${C.formatMoney(r.minor, c)}</div>
          <div class="text-xxs text-muted tabular">${pct}% of assets</div>
        </div>
      </button>`;
    }).join('');

    const liabHtml = nw.liabilityRows.length ? `
      <div class="text-xxs fw-bold text-rose" style="text-transform:uppercase; letter-spacing:0.05em; margin-top:4px;">Liabilities & Debts (Subtracted)</div>
      ${nw.liabilityRows.map((r) => `
        <button type="button" data-nw-view="${r.nav.view}" data-nw-sub="${r.nav.sub}" class="nw-row">
          <div class="flex-row" style="min-width:0; flex:1; gap:10px;">
            <span class="nw-dot" style="background:${r.color};"></span>
            <div style="min-width:0;">
              <div class="text-xs fw-bold">${escapeHtml(r.label)}</div>
              <div class="text-xxs text-muted">${escapeHtml(r.sub)}</div>
            </div>
          </div>
          <div class="sensitive tabular text-xs fw-bold text-rose" style="flex-shrink:0;">- ${C.formatMoney(r.minor, c)}</div>
        </button>`).join('')}` : '';

    return `
      <div class="nw-summary-strip">
        <div class="nw-sum-box">
          <div class="text-xxs text-muted">Total Assets</div>
          <div class="sensitive tabular text-xs fw-extra text-accent" style="margin-top:2px;">+ ${C.formatMoney(nw.totalAssets, c)}</div>
        </div>
        <div class="nw-sum-box">
          <div class="text-xxs text-muted">Liabilities</div>
          <div class="sensitive tabular text-xs fw-extra text-rose" style="margin-top:2px;">- ${C.formatMoney(nw.totalLiabilities, c)}</div>
        </div>
        <div class="nw-sum-box" style="border-color:var(--accent);">
          <div class="text-xxs text-muted">Net Worth</div>
          <div class="sensitive tabular text-xs fw-extra" style="margin-top:2px;">${C.formatMoney(nw.netWorthMinor, c)}</div>
        </div>
      </div>
      <div class="nw-bar-track">${barSegs}</div>
      <div class="stack-sm">${assetsHtml}${liabHtml}</div>
    `;
  }

  function wireNetWorthRowClicks(container, closeSheet = false) {
    container.querySelectorAll('[data-nw-view]').forEach((btn) => btn.addEventListener('click', () => {
      const v = btn.dataset.nwView, sub = btn.dataset.nwSub;
      if (closeSheet) closeEditModal();
      setActiveView(v);
      if (v === 'accounts') setAccSub(sub);
      if (v === 'wealth') setWealthSub(sub);
      renderAll();
    }));
  }

  function openNetWorthSheet() {
    const c = state.currency;
    const renderSheetNw = () => {
      const nw = computeNetWorthBreakdown(c);
      const box = document.getElementById('sheet-nw-container');
      if (box) {
        box.innerHTML = renderNetWorthHtml(nw, c);
        wireNetWorthRowClicks(box, true);
      }
    };
    const loansOn = state.includeLoansGivenInNetWorth !== false;
    const loansToggleHtml = state.modules.loans ? `
      <button type="button" id="sheet-toggle-loans-in-nw" class="card-elevated flex-between loans-nw-toggle-btn" style="padding:11px 14px; border-radius:14px;" role="switch" aria-checked="${loansOn ? 'true' : 'false'}" aria-label="Include loans given in net worth">
        <span style="min-width:0; flex:1; padding-right:10px; text-align:left;">
          <span class="text-xs fw-bold" style="display:block;">Include Loans Given</span>
          <span class="text-xxs text-muted" style="display:block; margin-top:2px;">Count money lent (owed to me) in Net Worth</span>
        </span>
        <span id="sheet-switch-loans-in-nw" class="ios-switch ${loansOn ? 'on' : ''}"></span>
      </button>` : '';
    openEditModal('Total Net Worth Constituents', `
      <div class="text-xs text-muted">Tap any item below to open or edit that wallet, holding, gold lot, or loan.</div>
      ${loansToggleHtml}
      <div id="sheet-nw-container" class="stack-md"></div>
    `, null, '', true);
    renderSheetNw();
    const sheetTog = document.getElementById('sheet-toggle-loans-in-nw');
    if (sheetTog) sheetTog.addEventListener('click', () => {
      N.haptic('light');
      state.includeLoansGivenInNetWorth = state.includeLoansGivenInNetWorth === false;
      const isNowOn = state.includeLoansGivenInNetWorth !== false;
      sheetTog.setAttribute('aria-checked', isNowOn ? 'true' : 'false');
      const sw = document.getElementById('sheet-switch-loans-in-nw');
      if (sw) sw.classList.toggle('on', isNowOn);
      renderSheetNw();
      renderAll();
      showToast(isNowOn ? 'Loans Given included in Net Worth' : 'Loans Given excluded from Net Worth', false);
    });
  }

  function drawDonutChart(canvas, segments) {
    const { ctx, w, h } = prepareCanvas(canvas);
    wealthSliceHitboxes = [];
    const isDark = state.theme === 'dark';
    const textCol = isDark ? '#CBD5E1' : '#334155';
    const total = segments.reduce((s, seg) => s + Math.max(0, seg.value), 0);
    const cx = w / 2, cy = (h - 36) / 2 + 4;
    const radius = Math.min(cx - 20, cy - 10, 76), innerR = radius * 0.68;

    if (total <= 0) {
      ctx.beginPath(); ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(15,23,42,0.1)';
      ctx.lineWidth = radius - innerR; ctx.stroke();
    } else {
      let startAngle = -Math.PI / 2;
      segments.forEach((seg) => {
        const val = Math.max(0, seg.value);
        const slice = (val / total) * Math.PI * 2;
        if (slice <= 0) return;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.arc(cx, cy, radius, startAngle, startAngle + slice); ctx.closePath();
        ctx.fillStyle = seg.color; ctx.fill();
        wealthSliceHitboxes.push({
          cx, cy, innerR, radius, start: startAngle, end: startAngle + slice,
          tip: `${seg.label}: ${state.currency} ${val.toLocaleString('en-US', { maximumFractionDigits: 0 })} (${Math.round((val / total) * 100)}%)`
        });
        startAngle += slice;
      });
      ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg-card').trim() || '#111318';
      ctx.fill();
    }

    ctx.fillStyle = textCol; ctx.textAlign = 'center';
    ctx.font = '700 11px Inter, sans-serif'; ctx.fillText('TOTAL', cx, cy - 3);
    ctx.font = '800 12px Inter, sans-serif'; ctx.fillText(total.toLocaleString('en-US', { maximumFractionDigits: 0 }), cx, cy + 13);

    ctx.font = '600 10.5px Inter, sans-serif';
    const itemW = w / segments.length;
    segments.forEach((seg, idx) => {
      const lx = idx * itemW + 8;
      ctx.fillStyle = seg.color; drawRoundedRect(ctx, lx, h - 18, 9, 9, 3); ctx.fill();
      ctx.fillStyle = textCol; ctx.textAlign = 'left'; ctx.fillText(seg.label, lx + 13, h - 10);
    });
  }

  // --- Shell & Navigation ---
  function applyShellPreferences() {
    const html = document.documentElement;
    html.classList.toggle('dark', state.theme === 'dark');
    N.syncStatusBar(state.theme === 'dark');
    const themeMeta = document.getElementById('meta-theme-color');
    if (themeMeta) themeMeta.setAttribute('content', state.theme === 'dark' ? '#08090C' : '#F2F4F7');
    html.setAttribute('data-accent', state.accent || 'emerald');
    html.setAttribute('data-density', state.density || 'comfortable');
    document.body.classList.toggle('privacy-blur', Boolean(state.privacyBlur));

    const dict = C.I18N[state.lang] || C.I18N.en;
    html.lang = state.lang; html.dir = dict.dir;

    const brand = 'Mizan Wealth';
    state.brandName = brand;
    document.getElementById('sidebar-brand-name').textContent = brand;
    document.getElementById('mobile-brand-name').textContent = brand;

    document.getElementById('sidebar-quick-label').innerHTML = `${C.icon('plus', 15)} <span>${dict.quickLog}</span>`;
    document.getElementById('dnav-pulse').innerHTML = `${C.icon('activity', 16)} <span>${dict.navPulse}</span>`;
    document.getElementById('dnav-accounts').innerHTML = `${C.icon('wallet', 16)} <span>${dict.navAccounts}</span>`;
    document.getElementById('dnav-wealth').innerHTML = `${C.icon('sparkles', 16)} <span>${dict.navWealth}</span>`;
    document.getElementById('dnav-settings').innerHTML = `${C.icon('settings', 16)} <span>${dict.navSettings}</span>`;

    document.getElementById('mnav-pulse').innerHTML = `${C.icon('activity', 16)}<span>${dict.mPulse || 'Pulse'}</span>`;
    document.getElementById('mnav-accounts').innerHTML = `${C.icon('wallet', 16)}<span>${dict.mAccounts || 'Wallets'}</span>`;
    document.getElementById('mnav-wealth').innerHTML = `${C.icon('sparkles', 16)}<span>${dict.mWealth || 'Wealth'}</span>`;
    document.getElementById('mnav-settings').innerHTML = `${C.icon('settings', 16)}<span>${dict.mSettings || 'Settings'}</span>`;
    const heroInc = document.getElementById('hero-add-salary-btn');
    if (heroInc) heroInc.innerHTML = `${C.icon('banknote', 14)} ${dict.addIncome || '+ Income'}`;
    const heroTrf = document.getElementById('hero-transfer-btn');
    if (heroTrf) heroTrf.innerHTML = `${C.icon('swap', 14)} ${dict.transfer || 'Transfer'}`;
    const heroLog = document.getElementById('hero-open-quick-add');
    if (heroLog) heroLog.innerHTML = `${C.icon('zap', 14)} ${dict.twoTapLog || '2-Tap Log'}`;
    const nlpSub = document.getElementById('nlp-submit-btn');
    if (nlpSub) nlpSub.innerHTML = `${C.icon('check', 16)} <span>${dict.saveExpense || 'Save Expense'}</span>`;

    document.getElementById('lbl-stat-spent').textContent = dict.spent;
    document.getElementById('lbl-stat-saved').textContent = dict.saved;
    document.getElementById('lbl-stat-invested').textContent = dict.invested;
    document.getElementById('lbl-shortcuts').textContent = dict.shortcuts;
    document.getElementById('lbl-budgets').textContent = dict.budgets;
    document.getElementById('lbl-activity').textContent = dict.activity;
    document.getElementById('hero-nw-label').textContent = dict.netWorth;
    document.getElementById('header-lock-btn').classList.toggle('hidden', !(state.pinHash || state.biometricCredId));

    const themeIcon = state.theme === 'dark' ? C.icon('sun', 14) : C.icon('moon', 14);
    document.getElementById('theme-toggle-desktop').innerHTML = `${themeIcon}<span>${state.theme === 'dark' ? (dict.light || 'Light') : (dict.dark || 'Dark')}</span>`;
    document.getElementById('theme-toggle-mobile').innerHTML = themeIcon;
    const privIcon = C.icon('eyeOff', 14);
    document.getElementById('privacy-toggle-desktop').innerHTML = `${privIcon}<span>${state.privacyBlur ? (dict.show || 'Show') : (dict.hide || 'Hide')}</span>`;
    document.getElementById('privacy-toggle-mobile').innerHTML = privIcon;
  }

  function initStaticIcons() {
    document.getElementById('household-icon').innerHTML = C.icon('users', 13);

    document.getElementById('header-lock-btn').innerHTML = C.icon('lock', 15);
    document.getElementById('open-dashboard-customizer').innerHTML = C.icon('sliders', 15);
    document.getElementById('period-prev-btn').innerHTML = C.icon('chevLeft', 16);
    document.getElementById('period-next-btn').innerHTML = C.icon('chevRight', 16);
    document.getElementById('hero-add-salary-btn').innerHTML = `${C.icon('banknote', 14)} + Income`;
    document.getElementById('hero-transfer-btn').innerHTML = `${C.icon('swap', 14)} Transfer`;
    document.getElementById('hero-open-quick-add').innerHTML = `${C.icon('zap', 14)} 2-Tap Log`;
    document.getElementById('export-csv-btn').innerHTML = C.icon('spreadsheet', 16);
    document.getElementById('open-transfer-sheet-btn').innerHTML = `${C.icon('swap', 15)} Transfer / Remit`;
    document.getElementById('add-custom-account-btn').innerHTML = `${C.icon('plus', 15)} Add Account`;
    document.getElementById('export-ics-btn').innerHTML = `${C.icon('calendar', 14)} Calendar (.ics)`;
    document.getElementById('open-add-bill-btn').innerHTML = `${C.icon('plus', 14)} Add Bill / Sub`;
    document.getElementById('open-add-goal-btn').innerHTML = `${C.icon('plus', 14)} Add Goal`;
    document.getElementById('open-add-loan-btn').innerHTML = `${C.icon('plus', 14)} Record Loan`;
    document.getElementById('edit-brokerage-btn').innerHTML = C.icon('pencil', 14);
    document.getElementById('refresh-live-prices-btn').innerHTML = `${C.icon('refresh', 14)} <span>Live Prices</span>`;
    document.getElementById('open-buy-holding-btn').innerHTML = `${C.icon('plus', 14)} Buy / Add`;
    document.getElementById('refresh-live-gold-btn').innerHTML = `${C.icon('refresh', 14)} <span>Live Gold</span>`;
    document.getElementById('open-add-gold-btn').innerHTML = `${C.icon('plus', 14)} Add Gold`;
    document.getElementById('open-pay-zakat-btn').innerHTML = `${C.icon('plus', 14)} Pay Zakat`;
    document.getElementById('open-add-cat-btn').innerHTML = `${C.icon('plus', 14)} Add Category`;
    document.getElementById('open-add-pill-btn').innerHTML = `${C.icon('plus', 14)} Add Shortcut`;
    document.getElementById('zakat-scale-icon').innerHTML = C.icon('scale', 16);
    document.getElementById('zakat-breakdown-chevron').innerHTML = C.icon('chevDown', 16);
    document.getElementById('security-shield-icon').innerHTML = C.icon('shield', 16);
    document.getElementById('backup-drive-icon').innerHTML = C.icon('hardDrive', 16);
    document.getElementById('icloud-icon').innerHTML = C.icon('cloud', 15);
    document.getElementById('gdrive-icon').innerHTML = C.icon('cloud', 15);
    document.getElementById('lock-bio-btn').innerHTML = C.icon('fingerprint', 20);
    const lockBioOnlyIcon = document.getElementById('lock-bio-only-icon');
    if (lockBioOnlyIcon) lockBioOnlyIcon.innerHTML = C.icon('fingerprint', 20);
    document.getElementById('mobile-fab-add').innerHTML = C.icon('plus', 24);
    document.getElementById('close-quick-add').innerHTML = C.icon('x', 16);
    document.getElementById('close-design-modal').innerHTML = C.icon('x', 16);
    document.getElementById('close-edit-modal').innerHTML = C.icon('x', 16);
    document.getElementById('close-receipt-modal').innerHTML = C.icon('x', 16);
    document.getElementById('toggle-split-btn').innerHTML = `${C.icon('split', 14)} Split`;
    document.getElementById('receipt-cam-icon').innerHTML = C.icon('camera', 14);
    document.getElementById('nlp-submit-btn').innerHTML = `${C.icon('check', 16)} <span>Save Expense</span>`;
    const pdfBtn = document.getElementById('open-pdf-report-btn');
    if (pdfBtn) pdfBtn.innerHTML = `${C.icon('spreadsheet', 14)} <span>PDF Report</span>`;

    const closeObBtn = document.getElementById('close-onboarding-btn');
    if (closeObBtn) closeObBtn.innerHTML = C.icon('x', 16);
    const closeRepBtn = document.getElementById('close-report-modal');
    if (closeRepBtn) closeRepBtn.innerHTML = C.icon('x', 16);
    const sBack = document.getElementById('settings-back-icon');
    if (sBack) sBack.innerHTML = C.icon('chevLeft', 16);
    const wBack = document.getElementById('wealth-back-icon');
    if (wBack) wBack.innerHTML = C.icon('chevLeft', 16);
    const pBack = document.getElementById('pulse-back-icon');
    if (pBack) pBack.innerHTML = C.icon('chevLeft', 16);
    document.querySelectorAll('[data-sicon]').forEach((el) => {
      const sz = el.classList.contains('settings-row-chev') ? 15 : 17;
      el.innerHTML = C.icon(el.dataset.sicon, sz);
    });
  }

  function setActiveView(viewName) {
    const changed = state.activeView !== viewName;
    state.activeView = viewName;
    ['pulse', 'accounts', 'wealth', 'settings'].forEach((v) => {
      const el = document.getElementById(`view-${v}`);
      if (!el) return;
      const show = v === viewName;
      el.classList.toggle('hidden', !show);
      if (show && changed) {
        el.classList.remove('view-entering');
        void el.offsetWidth;
        el.classList.add('view-entering');
      }
    });
    document.querySelectorAll('.nav-item, .mobile-nav-btn').forEach((btn) => btn.classList.toggle('active', btn.dataset.nav === viewName));
    N.haptic('light');
    persistState();
  }

  // Smooth minimal fintech number roll-up (Revolut-style, respects reduced motion)
  const _animLastVals = {};
  const _animFrames = {};
  function animateMoneyText(elId, targetMinor, currCode) {
    const el = document.getElementById(elId);
    if (!el) return;
    const prev = _animLastVals[elId];
    const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prev === undefined || prev === targetMinor || reduced) {
      _animLastVals[elId] = targetMinor;
      el.textContent = C.formatMoney(targetMinor, currCode);
      return;
    }
    if (_animFrames[elId]) cancelAnimationFrame(_animFrames[elId]);
    const startVal = prev;
    const diff = targetMinor - startVal;
    const startTime = performance.now();
    const duration = 320;
    _animLastVals[elId] = targetMinor;
    el.classList.remove('mizan-flash-up', 'mizan-flash-down');
    void el.offsetWidth;
    el.classList.add(diff > 0 ? 'mizan-flash-up' : 'mizan-flash-down');
    const step = (now) => {
      const t = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = C.formatMoney(Math.round(startVal + diff * eased), currCode);
      if (t < 1) _animFrames[elId] = requestAnimationFrame(step);
      else { el.textContent = C.formatMoney(targetMinor, currCode); _animFrames[elId] = null; }
    };
    _animFrames[elId] = requestAnimationFrame(step);
  }
  const SETTINGS_PAGE_TITLES = {
    bills: 'Bills & Subscriptions',
    goals: 'Savings Goals',
    loans: 'Debts & Loans',
    categories: 'Categories & Budgets',
    shortcuts: '1-Tap Shortcuts',
    salary: 'Salary & Payday Cycle',
    currency: 'Currencies & Remittance',
    appearance: 'Brand, Accent & Layout',
    modules: 'Show or Hide Modules',
    lock: 'App Lock (PIN & Biometrics)',
    backup: 'Backup Vault',
    csv: 'Bank Statement CSV Import',
    data: 'Workspace Data & Reset'
  };
  let activeSettingsPage = null;

  function openSettingsPage(pageKey) {
    activeSettingsPage = pageKey || null;
    const home = document.getElementById('settings-menu-home');
    const wrap = document.getElementById('settings-drilldown-wrap');
    const titleEl = document.getElementById('settings-drilldown-title');
    if (!home || !wrap) return;
    if (!activeSettingsPage) {
      home.classList.remove('hidden');
      wrap.classList.add('hidden');
      updateSettingsMenuMeta();
      return;
    }
    home.classList.add('hidden');
    wrap.classList.remove('hidden');
    if (titleEl) titleEl.textContent = SETTINGS_PAGE_TITLES[activeSettingsPage] || 'Settings';
    document.querySelectorAll('[data-spane]').forEach((el) => {
      el.classList.toggle('hidden', el.dataset.spane !== activeSettingsPage);
    });
    if (['bills', 'goals', 'loans'].includes(activeSettingsPage)) renderAccounts();
    else renderSettings();
    const _ws = document.querySelector('.workspace'); if (_ws) _ws.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateSettingsMenuMeta() {
    const c = state.currency || 'QAR';
    const bills = state.bills || [];
    const goals = state.goals || [];
    const loans = state.loans || [];
    const cats = state.categories || [];
    const pills = state.pills || state.shortcuts || state.quickPills || [];
    const unpaid = bills.filter((b) => !b.paid);
    const bEl = document.getElementById('menu-sub-bills');
    if (bEl) bEl.textContent = unpaid.length ? `${unpaid.length} unpaid • ${C.formatMoney(unpaid.reduce((s, b) => s + (b.amountMinor || 0), 0), c)}` : `${bills.length} recurring bills tracked`;
    const gEl = document.getElementById('menu-sub-goals');
    if (gEl) gEl.textContent = `${goals.length} active savings ${goals.length === 1 ? 'goal' : 'goals'}`;
    const lEl = document.getElementById('menu-sub-loans');
    if (lEl) lEl.textContent = `${loans.length} active ${loans.length === 1 ? 'record' : 'records'}`;
    const cEl = document.getElementById('menu-sub-categories');
    if (cEl) cEl.textContent = `${cats.length} spending categories`;
    const sEl = document.getElementById('menu-sub-shortcuts');
    if (sEl) sEl.textContent = `${pills.length} instant-log shortcuts`;
    const salEl = document.getElementById('menu-sub-salary');
    if (salEl) salEl.textContent = `${C.formatMoney(state.salaryMinor || 0, c)} • Payday ${state.paydayDay || 25} (${state.weekendRule || 'Fri/Sat → Thu'})`;
    const curEl = document.getElementById('menu-sub-currency');
    const rm = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    if (curEl) curEl.textContent = `${c} base • ${state.modules && state.modules.homeWallet ? `${rm.flag} ${rm.code} home wallet` : 'Local only'} • 32 countries`;
    const lkEl = document.getElementById('menu-sub-lock');
    if (lkEl) lkEl.textContent = state.pinHash ? 'PIN Protection Active' : 'Off — tap to set PIN or FaceID';
    const thEl = document.getElementById('menu-sub-theme');
    if (thEl) thEl.textContent = state.theme === 'dark' ? 'Dark mode active' : 'Light mode active';
    const swPriv = document.getElementById('switch-privacy');
    if (swPriv) swPriv.classList.toggle('on', Boolean(state.privacyBlur));
    const swTheme = document.getElementById('switch-theme');
    if (swTheme) swTheme.classList.toggle('on', state.theme === 'dark');
  }

  const PULSE_PAGE_TITLES = {
    summary: 'Insights & Analytics',
    budgets: 'Monthly Budgets',
    bills: 'Upcoming Bills'
  };

  function openPulsePage(pageKey) {
    pulseMiddleTab = pageKey || null;
    const home = document.getElementById('pulse-home');
    const dd = document.getElementById('pulse-drilldown');
    const titleEl = document.getElementById('pulse-drilldown-title');
    if (!home || !dd) return;
    if (!pulseMiddleTab) {
      home.classList.remove('hidden');
      dd.classList.add('hidden');
      return;
    }
    home.classList.add('hidden');
    dd.classList.remove('hidden');
    if (titleEl) titleEl.textContent = PULSE_PAGE_TITLES[pulseMiddleTab] || 'Insights';
    renderPulse();
    const _ws = document.querySelector('.workspace'); if (_ws) _ws.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setAccSub(sub) {
    state.accSub = sub || 'wallets';
    if (['bills', 'goals', 'loans'].includes(sub)) {
      setActiveView('settings');
      openSettingsPage(sub);
    }
  }
  const ASSET_PAGE_TITLES = {
    networth: 'Net Worth Breakdown',
    portfolio: 'Investments & Portfolio',
    gold: 'Gold Vault',
    other: 'Other Assets'
  };
  let activeAssetPage = null;

  function openAssetPage(pageKey) {
    activeAssetPage = pageKey || null;
    const home = document.getElementById('wealth-assets-home');
    const wrap = document.getElementById('wealth-assets-drilldown');
    const titleEl = document.getElementById('wealth-drilldown-title');
    if (!home || !wrap) return;
    if (state.wealthSub === 'zakat') {
      home.classList.add('hidden');
      wrap.classList.add('hidden');
      return;
    }
    if (!activeAssetPage) {
      home.classList.remove('hidden');
      wrap.classList.add('hidden');
      return;
    }
    home.classList.add('hidden');
    wrap.classList.remove('hidden');
    if (titleEl) titleEl.textContent = ASSET_PAGE_TITLES[activeAssetPage] || 'Assets';
    document.querySelectorAll('[data-apane]').forEach((el) => {
      el.classList.toggle('hidden', el.dataset.apane !== activeAssetPage);
    });
    renderWealth();
    const _ws = document.querySelector('.workspace'); if (_ws) _ws.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setWealthSub(sub) {
    const isZakat = sub === 'zakat';
    const normSub = isZakat ? 'zakat' : 'assets';
    state.wealthSub = normSub;
    const zEl = document.getElementById('wealth-sub-zakat');
    if (zEl) zEl.classList.toggle('hidden', !isZakat);
    document.querySelectorAll('[data-wealth-sub]').forEach((b) => b.classList.toggle('active', b.dataset.wealthSub === normSub));
    if (isZakat) {
      openAssetPage(null);
    } else if (['networth', 'portfolio', 'gold', 'other'].includes(sub)) {
      openAssetPage(sub);
    } else {
      openAssetPage(null);
    }
  }
  function setSettingsTab(tab) {
    state.setTab = tab || 'menu';
    if (tab === 'general') openSettingsPage('salary');
    else if (tab === 'customize') openSettingsPage('appearance');
    else if (tab === 'backup') openSettingsPage('backup');
    else openSettingsPage(null);
  }

  function applyModuleVisibility() {
    const m = state.modules;
    document.getElementById('household-scope-btn').classList.toggle('hidden', !m.household);
    if (!m.household) state.householdJoint = false;
    const mb = document.getElementById('menu-row-bills'); if (mb) mb.classList.toggle('hidden', !m.bills);
    const mg = document.getElementById('menu-row-goals'); if (mg) mg.classList.toggle('hidden', !m.goals);
    const ml = document.getElementById('menu-row-loans'); if (ml) ml.classList.toggle('hidden', !m.loans);

    const anyWealth = m.investments || m.gold || m.zakat || true;
    document.getElementById('dnav-wealth').classList.toggle('hidden', !anyWealth);
    document.getElementById('mnav-wealth').classList.toggle('hidden', !anyWealth);

    document.getElementById('sub-btn-zakat').classList.toggle('hidden', !m.zakat);
    if (state.wealthSub === 'zakat' && !m.zakat) setWealthSub('assets');
  }

  function syncDynamicDropdowns() {
    const c = state.currency;
    const rMeta = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    document.querySelectorAll('.base-code-label').forEach((el) => { el.textContent = c; });

    document.getElementById('nlp-account').innerHTML = accOptionsHtml(document.getElementById('nlp-account').value || 'salary');
    const filterSel = document.getElementById('tx-account-filter');
    const curFilter = filterSel.value || 'all';
    filterSel.innerHTML = `<option value="all">All Accounts</option>` + accOptionsHtml(curFilter);
    filterSel.value = (curFilter === 'all' || state.accounts[curFilter]) ? curFilter : 'all';
    if (!filterSel.value) filterSel.value = 'all';

    document.getElementById('set-salary-account').innerHTML = accOptionsHtml(state.salaryAccount, false, true);
    const remitSel = document.getElementById('remit-select-settings');
    remitSel.innerHTML = Object.values(C.REMITTANCE_WALLETS).map((w) => `<option value="${w.code}">${w.flag} ${w.country} (${w.code})</option>`).join('');
    remitSel.value = state.remitCurrency;
    document.getElementById('settings-home-curr-wrap').style.opacity = state.modules.homeWallet ? '1' : '0.45';
    remitSel.disabled = !state.modules.homeWallet;

    const catOpts = state.categories.map((k) => `<option value="${escapeHtml(k.name)}">${escapeHtml(k.icon)} ${escapeHtml(k.name)}</option>`).join('');
    document.getElementById('nlp-category').innerHTML = catOpts;
    document.getElementById('split-cat-2').innerHTML = catOpts;

    document.getElementById('set-salary-amount').value = C.fromMinor(state.salaryAmountMinor, c);
    document.getElementById('set-payday-day').value = state.paydayDay;
    document.getElementById('set-weekend-rule').value = state.weekendRule;
    document.getElementById('set-gcc-currency').value = c;
    document.getElementById('lang-select').value = state.lang;
    document.getElementById('fx-home-code-lbl').textContent = rMeta.code;
    document.getElementById('set-custom-remit-rate').value = state.customRemitRate;
    document.getElementById('set-gold-rate').value = state.gold24PricePerGram;
    document.getElementById('set-silver-rate').value = state.silverPricePerGram;
    document.getElementById('gold-rate-input').value = state.gold24PricePerGram;
    document.getElementById('set-accent-select').value = state.accent || 'emerald';
    document.getElementById('set-density-select').value = state.density || 'comfortable';
    document.getElementById('sidebar-currency-badge').textContent = `${C.CURRENCIES[c].flag} ${c}${state.modules.homeWallet ? ` • ${rMeta.flag} ${rMeta.code}` : ''}`;
  }

  // --- VIEW 1: PULSE RENDER (With Widget Order & Paycheck Flow Bar) ---
  function renderPulse() {
    const c = state.currency;
    const range = getActivePeriodRange();
    const dict = C.I18N[state.lang] || C.I18N.en;

    document.getElementById('period-label-pill').textContent = range.label;
    document.getElementById('period-prev-btn').classList.toggle('invisible', state.periodMode !== 'cycle');
    document.getElementById('period-next-btn').classList.toggle('invisible', state.periodMode !== 'cycle');
    document.getElementById('custom-range-bar').classList.toggle('hidden', state.periodMode !== 'custom');
    document.getElementById('custom-start-date').value = state.customStart;
    document.getElementById('custom-end-date').value = state.customEnd;
    document.getElementById('period-mode-select').value = state.periodMode || 'cycle';

    // Apply widget ordering & visibility
    const wCont = document.getElementById('pulse-widgets-container');
    state.widgets.forEach((w) => {
      const el = wCont.querySelector(`[data-widget-id="${w.id}"]`);
      if (!el) return;
      el.classList.toggle('hidden', !w.visible);
      wCont.appendChild(el);
    });

    const scopeTx = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
    const isCycleMode = state.periodMode === 'cycle';
    const allPeriodIncome = scopeTx.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountMinor, 0);
    const salaryPeriodIncome = scopeTx.filter((t) => t.type === 'income' && isSalaryBudgetAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
    const periodIncome = isCycleMode ? salaryPeriodIncome : allPeriodIncome;

    const periodSpent = scopeTx.filter((t) => isSalaryCycleSpend(t)).reduce((s, t) => s + t.amountMinor, 0);

    const periodSaved = scopeTx.filter((t) => isSalaryCycleSaving(t)).reduce((s, t) => s + t.amountMinor, 0);
    const periodInvested = scopeTx.filter((t) => isSalaryCycleInvestment(t)).reduce((s, t) => s + t.amountMinor, 0);

    const effectiveBudget = periodIncome > 0 ? periodIncome : (isCycleMode ? state.salaryAmountMinor : 0);
    const isCurrentCycle = isCycleMode && state.cycleOffset === 0;
    const unpaidBillsMinor = (isCurrentCycle && state.modules.bills)
      ? state.bills.filter((b) => !b.paid && isSalaryBudgetAccount(b.account)).reduce((s, b) => s + getBillBaseMinor(b), 0) : 0;

    const rawLeft = effectiveBudget - periodSpent - periodSaved - periodInvested - unpaidBillsMinor;
    const nw = computeNetWorthBreakdown(c);
    const remainingBudget = Math.max(0, rawLeft);
    const netWorthMinor = nw.netWorthMinor;

    if (isCurrentCycle) {
      const daysLeft = Math.max(1, C.diffDaysInclusive(C.todayISO(), range.endISO));
      document.getElementById('hero-primary-label').textContent = dict.safeToSpend;
      document.getElementById('hero-days-left').textContent = `${daysLeft} day${daysLeft === 1 ? '' : 's'} left`;
      animateMoneyText('hero-safe-daily', Math.round(remainingBudget / daysLeft), c);
      document.getElementById('hero-subline').innerHTML = rawLeft >= 0
        ? `Income: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(effectiveBudget, c)}</span> • Safe left: <span class="sensitive tabular fw-bold" style="color:#6EE7B7;">${C.formatMoney(rawLeft, c)}</span>`
        : `Income: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(effectiveBudget, c)}</span> • Over by: <span class="sensitive tabular fw-bold" style="color:#FDA4AF;">${C.formatMoney(Math.abs(rawLeft), c)}</span>`;
    } else if (state.periodMode === 'all') {
      document.getElementById('hero-primary-label').textContent = 'All-Time Total Expenses';
      document.getElementById('hero-days-left').textContent = 'All Time';
      animateMoneyText('hero-safe-daily', periodSpent, c);
      document.getElementById('hero-subline').innerHTML = `All-Time Income: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(periodIncome, c)}</span> • Net Retained: <span class="sensitive tabular fw-bold" style="color:#6EE7B7;">${C.formatMoney(periodIncome - periodSpent, c)}</span>`;
    } else {
      document.getElementById('hero-primary-label').textContent = state.periodMode === 'year' ? 'Year Net Retained' : 'Period Net Retained';
      document.getElementById('hero-days-left').textContent = range.label;
      animateMoneyText('hero-safe-daily', periodIncome - periodSpent, c);
      document.getElementById('hero-subline').innerHTML = `Income in period: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(periodIncome, c)}</span>`;
    }
    animateMoneyText('hero-net-worth', netWorthMinor, c);

    // Paycheck Flow Proportional Bar
    const flowTotal = Math.max(1, effectiveBudget, periodSpent + periodSaved + periodInvested + unpaidBillsMinor);
    const segs = [
      { label: 'Spent', val: periodSpent, color: '#F43F5E' },
      { label: 'Saved', val: periodSaved, color: '#10B981' },
      { label: 'Invested', val: periodInvested, color: '#38BDF8' },
      { label: 'Upcoming Bills', val: unpaidBillsMinor, color: '#E5B85C' },
      { label: 'Safe Left', val: remainingBudget, color: 'rgba(255,255,255,0.28)' }
    ].filter((s) => s.val > 0);
    const track = document.getElementById('alloc-track');
    const readout = document.getElementById('alloc-hover-readout');
    readout.textContent = effectiveBudget > 0 ? `${Math.round(((periodSaved + periodInvested) / effectiveBudget) * 100)}% wealth rate` : 'No income yet';
    track.innerHTML = segs.map((s, idx) => {
      const wPct = Math.max(3, (s.val / flowTotal) * 100);
      return `<div class="alloc-seg" data-seg-idx="${idx}" style="width:${wPct}%; background:${s.color};" title="${s.label}: ${C.formatMoney(s.val, c)}"></div>`;
    }).join('');
    track.querySelectorAll('.alloc-seg').forEach((el) => {
      const s = segs[Number(el.dataset.segIdx)];
      const show = () => { readout.textContent = `${s.label}: ${C.formatMoney(s.val, c)} (${Math.round((s.val / flowTotal) * 100)}%)`; };
      el.addEventListener('mouseenter', show);
      el.addEventListener('click', show);
    });

    const pctOf = (val) => effectiveBudget > 0 ? `${Math.round((val / effectiveBudget) * 100)}% of income` : '—';
    document.getElementById('stat-period-spent').textContent = C.formatMoney(periodSpent, c);
    document.getElementById('stat-period-spent-pct').textContent = pctOf(periodSpent);
    document.getElementById('stat-period-saved').textContent = C.formatMoney(periodSaved, c);
    document.getElementById('stat-period-saved-pct').textContent = pctOf(periodSaved);
    document.getElementById('stat-period-invested').textContent = C.formatMoney(periodInvested, c);
    document.getElementById('stat-period-invested-pct').textContent = pctOf(periodInvested);

    document.getElementById('cycle-pill-header').textContent = `Payday: ${state.paydayDay}th (${state.weekendRule})`;
    document.getElementById('household-scope-label').textContent = state.householdJoint ? 'Joint Household' : 'Personal View';

    // Shortcuts
    const pillsRow = document.getElementById('quick-pills-row');
    pillsRow.innerHTML = state.shortcuts.length
      ? state.shortcuts.map((p) => `<button type="button" data-pill-id="${p.id}" class="shortcut-pill"><span>${escapeHtml(p.icon)}</span><span>${escapeHtml(p.label)}</span><span class="tabular text-accent">${C.formatMoney(p.amountMinor, c)}</span></button>`).join('')
      : '<span class="text-xs text-muted">No shortcuts yet — click + Customize Shortcuts.</span>';
    pillsRow.querySelectorAll('.shortcut-pill').forEach((btn) => btn.addEventListener('click', () => {
      const sc = state.shortcuts.find((x) => x.id === btn.dataset.pillId);
      if (!sc) return;
      logTransaction({ label: sc.label, amountMinor: sc.amountMinor, category: sc.cat, account: state.accounts[sc.account] ? sc.account : 'salary', type: 'expense', dateISO: C.todayISO() });
    }));

    // Budgets (Sorted from Most Spent → Lowest, with Remaining/Over & Tap-to-Filter)
    const spentByCat = {};
    scopeTx.filter((t) => isSalaryCycleSpend(t)).forEach((t) => { spentByCat[t.category] = (spentByCat[t.category] || 0) + t.amountMinor; });
    const mult = state.periodMode === 'year' || state.periodMode === 'all' ? 12 : 1;
    const budgetCats = state.categories
      .filter((cat) => cat.budgetMinor > 0)
      .slice()
      .sort((a, b) => ((spentByCat[b.name] || 0) - (spentByCat[a.name] || 0)) || (b.budgetMinor - a.budgetMinor));
    document.getElementById('budget-bars-list').innerHTML = budgetCats.length ? budgetCats.map((meta) => {
      const spent = spentByCat[meta.name] || 0, cap = meta.budgetMinor * mult;
      const ratio = cap > 0 ? Math.min(100, Math.round((spent / cap) * 100)) : 0, over = spent > cap;
      const remMinor = Math.abs(cap - spent);
      const activeCls = activeCatFilter === meta.name ? 'style="width:100%; text-align:start; padding:8px; border-radius:12px; background:var(--accent-soft);"' : 'style="width:100%; text-align:start;"';
      return `<button type="button" data-filter-cat="${escapeHtml(meta.name)}" class="cat-filter-btn" ${activeCls}>
        <div class="flex-between text-xs" style="margin-bottom:4px;">
          <span class="fw-bold">${escapeHtml(meta.icon)} ${escapeHtml(meta.name)}</span>
          <span class="sensitive tabular ${over ? 'text-rose fw-bold' : 'text-muted'}">${C.formatMoney(spent, c)} / ${C.formatMoney(cap, c)}</span>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${ratio}%; background:${over ? '#F43F5E' : meta.color};"></div></div>
        <div class="text-xxs ${over ? 'text-rose fw-bold' : 'text-muted'}" style="margin-top:3px;">${over ? `Over by ${C.formatMoney(remMinor, c)}` : `${C.formatMoney(remMinor, c)} left`}</div>
      </button>`;
    }).join('') : '<div class="text-xs text-muted">No category budgets set yet.</div>';
    document.querySelectorAll('.cat-filter-btn').forEach((btn) => btn.addEventListener('click', () => {
      const catName = btn.dataset.filterCat;
      activeCatFilter = activeCatFilter === catName ? '' : catName;
      renderPulse();
    }));

    // Clean Pulse Grouped Menu Meta + Drill-Down Panel State
    const unpaid = state.bills.filter((b) => !b.paid);
    const billsRowBtn = document.getElementById('pulse-tab-bills-btn');
    if (billsRowBtn) billsRowBtn.classList.toggle('hidden', !state.modules.bills);
    if (pulseMiddleTab === 'bills' && !state.modules.bills) openPulsePage(null);

    const pSubSum = document.getElementById('pulse-row-sub-summary');
    const pValSum = document.getElementById('pulse-row-val-summary');
    const wealthRate = periodIncome > 0 ? Math.round(((periodSaved + periodInvested) / periodIncome) * 100) : 0;
    if (pSubSum) pSubSum.textContent = `Spending donut, 6-cycle cash flow & monthly insights`;
    if (pValSum) pValSum.textContent = `${wealthRate}% saved`;

    const budgetedCats = state.categories.filter((k) => k.budgetMinor > 0);
    const overCats = budgetedCats.filter((k) => (spentByCat[k.name] || 0) > k.budgetMinor).length;
    const pSubBud = document.getElementById('pulse-row-sub-budgets');
    const pValBud = document.getElementById('pulse-row-val-budgets');
    if (pSubBud) pSubBud.textContent = `${budgetedCats.length} categories with monthly caps`;
    if (pValBud) {
      pValBud.textContent = overCats > 0 ? `${overCats} over cap` : 'All on track';
      pValBud.className = `text-xs fw-bold ${overCats > 0 ? 'text-rose' : 'text-accent'}`;
    }

    const pSubBill = document.getElementById('pulse-row-sub-bills');
    const pValBill = document.getElementById('pulse-row-val-bills');
    const unpaidMinor = unpaid.reduce((s, b) => s + (b.amountMinor || 0), 0);
    if (pSubBill) pSubBill.textContent = unpaid.length ? `${unpaid.length} unpaid bill${unpaid.length === 1 ? '' : 's'} due this cycle` : 'All bills paid this cycle';
    if (pValBill) pValBill.textContent = unpaid.length ? C.formatMoney(unpaidMinor, c) : 'Paid';

    document.getElementById('pulse-panel-summary').classList.toggle('hidden', pulseMiddleTab !== 'summary');
    document.getElementById('pulse-panel-budgets').classList.toggle('hidden', pulseMiddleTab !== 'budgets');
    document.getElementById('pulse-panel-bills').classList.toggle('hidden', pulseMiddleTab !== 'bills');
    if (pulseMiddleTab === 'summary') renderPulseAnalytics(scopeTx, c);
    document.getElementById('edit-cats-shortcut').textContent = pulseMiddleTab === 'budgets' ? 'Edit Budgets ›' : (pulseMiddleTab === 'bills' ? 'All Bills ›' : '');

    // Plain-Language Monthly Summary (compact 2x2 grid + Cycle Comparison)
    const intelBody = document.getElementById('pulse-intel-body');

    const liquidCash = getActiveAccounts(true)
      .filter((a) => a.type !== 'credit_card' && a.balanceMinor > 0)
      .reduce((s, a) => s + a.balanceMinor, 0);
    const monthExpMap = {};
    state.transactions.filter((t) => t.type === 'expense' && (state.householdJoint || t.owner !== 'spouse')).forEach((t) => {
      const ym = t.dateISO.slice(0, 7);
      monthExpMap[ym] = (monthExpMap[ym] || 0) + t.amountMinor;
    });
    const monthTotals = Object.values(monthExpMap);
    const avgMonthSpend = monthTotals.length ? monthTotals.reduce((a, b) => a + b, 0) / monthTotals.length : Math.max(1, periodSpent);
    const runwayMonths = avgMonthSpend > 0 ? (liquidCash / avgMonthSpend) : 0;

    const elapsedDays = state.periodMode === 'cycle' ? Math.max(1, C.diffDaysInclusive(range.startISO, C.todayISO())) : 30;
    const daysLeft = state.periodMode === 'cycle' ? Math.max(1, C.diffDaysInclusive(C.todayISO(), range.endISO)) : 1;
    const actualDaily = Math.round(periodSpent / elapsedDays);
    const safeDaily = Math.round(remainingBudget / daysLeft);

    let cycleCompNote = `Limit: <strong class="sensitive">${C.formatMoney(safeDaily, c)}/d</strong>`;
    if (state.periodMode === 'cycle') {
      const prevB = C.getCycleBounds(state.cycleOffset - 1, state.paydayDay, state.weekendRule);
      const prevSpent = state.transactions
        .filter((t) => isSalaryCycleSpend(t) && (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, prevB))
        .reduce((s, t) => s + t.amountMinor, 0);
      if (prevSpent > 0) {
        const diffPct = Math.round(((periodSpent - prevSpent) / prevSpent) * 100);
        cycleCompNote = diffPct <= 0
          ? `<span class="text-accent fw-bold">↓ ${Math.abs(diffPct)}%</span> vs last cycle`
          : `<span class="text-rose fw-bold">↑ ${diffPct}%</span> vs last cycle`;
      }
    }

    const topCat = Object.entries(spentByCat).sort((a, b) => b[1] - a[1])[0];
    const biggestTx = scopeTx.filter((t) => t.type === 'expense').sort((a, b) => b.amountMinor - a.amountMinor)[0];
    const unpaidList = state.bills.filter((b) => !b.paid);

    intelBody.innerHTML = `
      <div class="intel-grid">
        <div class="intel-tile">
          <div class="text-xxs text-muted fw-bold">Backup Savings</div>
          <div class="sensitive tabular fw-extra text-accent" style="font-size:17px; margin-top:3px;">${runwayMonths.toFixed(1)} mo</div>
          <div class="text-xxs text-muted" style="margin-top:2px;">${C.formatMoney(liquidCash, c)} in cash</div>
        </div>
        <div class="intel-tile">
          <div class="text-xxs text-muted fw-bold">Daily Spending</div>
          <div class="sensitive tabular fw-extra ${actualDaily > safeDaily && safeDaily > 0 ? 'text-rose' : ''}" style="font-size:17px; margin-top:3px;">${C.formatMoney(actualDaily, c)}</div>
          <div class="text-xxs text-muted" style="margin-top:2px;">${cycleCompNote}</div>
        </div>
        <div class="intel-tile">
          <div class="text-xxs text-muted fw-bold">Left After Bills</div>
          <div class="sensitive tabular fw-extra ${rawLeft >= 0 ? 'text-accent' : 'text-rose'}" style="font-size:17px; margin-top:3px;">${rawLeft >= 0 ? C.formatMoney(rawLeft, c) : '-' + C.formatMoney(Math.abs(rawLeft), c)}</div>
          <div class="text-xxs text-muted" style="margin-top:2px;">${unpaidList.length ? `${unpaidList.length} unpaid (${C.formatMoney(unpaidBillsMinor, c)})` : 'All bills paid ✓'}</div>
        </div>
        <div class="intel-tile">
          <div class="text-xxs text-muted fw-bold">Spent Most On</div>
          <div class="text-xs fw-extra truncate" style="margin-top:5px;">${topCat ? `${escapeHtml(getCatMeta(topCat[0]).icon)} ${escapeHtml(topCat[0])}` : 'No expenses yet'}</div>
          <div class="text-xxs text-muted" style="margin-top:2px;">${topCat ? `${C.formatMoney(topCat[1], c)}${biggestTx ? ` • Top: ${C.formatMoney(biggestTx.amountMinor, c)}` : ''}` : 'Log spending to track'}</div>
        </div>
      </div>
    `;

    // Upcoming Bills inside Unified Panel
    document.getElementById('pulse-bills-sub').textContent = unpaid.length ? `${unpaid.length} unpaid item${unpaid.length === 1 ? '' : 's'} totaling ${C.formatMoney(unpaid.reduce((s, b) => s + getBillBaseMinor(b), 0), c)}` : 'All monthly bills & subscriptions paid ✓';
    const billsStrip = document.getElementById('pulse-bills-strip');
    billsStrip.innerHTML = unpaid.length ? unpaid.map((b) => {
      const mBase = getBillBaseMinor(b);
      return `<button type="button" data-qpay-bill="${b.id}" class="shortcut-pill">
        <span>${b.kind === 'subscription' ? '🔄' : '📅'} Day ${b.day}</span>
        <span>${escapeHtml(b.name)}</span>
        <span class="tabular text-gold">${C.formatMoney(mBase, c)}</span>
        <span class="tag-chip tag-accent" style="font-size:10px; padding:2px 7px;">Pay</span>
      </button>`;
    }).join('') : '<span class="text-xs text-accent fw-bold">All recurring bills & subscriptions for this month are settled!</span>';
    billsStrip.querySelectorAll('[data-qpay-bill]').forEach((btn) => btn.addEventListener('click', () => {
      const b = state.bills.find((x) => x.id === btn.dataset.qpayBill);
      if (!b || b.paid) return;
      b.paid = true;
      b.lastLoggedYM = C.todayISO().slice(0, 7);
      b.lastTxId = logTransaction({ label: `${b.kind === 'subscription' ? 'Sub' : 'Bill'}: ${b.name}`, amountMinor: getBillBaseMinor(b), category: b.kind === 'subscription' ? 'Subscriptions' : 'Rent & Housing', account: b.account, type: 'expense', dateISO: C.todayISO() });
    }));

    // Activity Feed (show 5 newest by default to keep mobile serene)
    const q = (document.getElementById('tx-search-input').value || '').toLowerCase().trim();
    const accFilter = document.getElementById('tx-account-filter').value;
    const filtered = scopeTx
      .filter((t) => (!q || t.label.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)) && (accFilter === 'all' || t.account === accFilter || t.fromAccount === accFilter || t.toAccount === accFilter) && (!activeCatFilter || t.category === activeCatFilter))
      .sort((a, b) => b.dateISO.localeCompare(a.dateISO));

    document.getElementById('tx-count-sub').innerHTML = `${filtered.length} entr${filtered.length === 1 ? 'y' : 'ies'} in ${escapeHtml(range.label)}${activeCatFilter ? ` • <button id="clear-cat-filter-btn" type="button" class="text-accent fw-bold">${escapeHtml(activeCatFilter)} ×</button>` : ''}`;
    const clrCatBtn = document.getElementById('clear-cat-filter-btn');
    if (clrCatBtn) clrCatBtn.addEventListener('click', () => { activeCatFilter = ''; renderPulse(); });
    const listEl = document.getElementById('tx-list');
    const isFiltering = Boolean(q || accFilter !== 'all' || activeCatFilter);
    const limitCount = isFiltering ? Math.max(50, txPageLimit) : (showAllActivity ? txPageLimit : 5);
    const visibleTx = filtered.slice(0, limitCount);
    let moreBtnHtml = '';
    if (filtered.length > visibleTx.length) {
      const rem = filtered.length - visibleTx.length;
      moreBtnHtml = `<div style="padding-top:10px; text-align:center;"><button id="toggle-all-tx-btn" type="button" class="btn-secondary" style="width:100%;">${showAllActivity ? `${dict.showMore || 'Show 50 More'} (${rem} left)` : `Show More (${filtered.length} total)`}</button></div>`;
    } else if (!isFiltering && showAllActivity && filtered.length > 5) {
      moreBtnHtml = `<div style="padding-top:10px; text-align:center;"><button id="toggle-all-tx-btn" type="button" class="btn-secondary" style="width:100%;">${dict.showLess || 'Show Less'}</button></div>`;
    }
    listEl.innerHTML = visibleTx.length
      ? renderTxRowsHtml(visibleTx) + moreBtnHtml
      : `<div class="empty-state-box"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="10" width="36" height="28" rx="8" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.65"/><path d="M14 22h20M14 29h12" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-opacity="0.85"/><circle cx="34" cy="29" r="3" fill="var(--accent)"/></svg><div class="text-xs text-muted">No entries match this period/filter. Tap <strong>2-Tap Log</strong> to record one.</div></div>`;
    const toggleTxBtn = document.getElementById('toggle-all-tx-btn');
    if (toggleTxBtn) toggleTxBtn.addEventListener('click', () => {
      if (!showAllActivity) { showAllActivity = true; txPageLimit = 50; }
      else if (filtered.length > visibleTx.length) { txPageLimit += 50; }
      else { showAllActivity = false; txPageLimit = 50; }
      renderPulse();
    });
    bindTxRowActions(listEl);
  }

  function renderTxRowsHtml(list) {
    const c = state.currency;
    return list.map((t) => {
      const meta = getCatMeta(t.category);
      const isInc = t.type === 'income';
      const isOpen = t.type === 'opening';
      const amtClass = (t.type === 'saving' || isInc || isOpen) ? 'text-accent' : (t.type === 'investment' ? 'text-sky' : '');
      const signChar = (isInc || isOpen) ? '+' : (t.type === 'expense' ? '-' : '');
      const accTrail = (t.fromAccount && t.toAccount && t.fromAccount !== 'external' && t.toAccount !== 'external')
        ? `${accountLabel(t.fromAccount)} → ${accountLabel(t.toAccount)}`
        : accountLabel(t.account);
      return `<div class="tx-row">
        <div class="tx-avatar">${escapeHtml(meta.icon)}</div>
        <div class="tx-body">
          <div class="tx-top">
            <div class="tx-title">${escapeHtml(t.label)}</div>
            <div class="sensitive tabular fw-bold tx-amount ${amtClass}">${signChar}${C.formatMoney(t.amountMinor, c)}</div>
          </div>
          <div class="tx-bottom">
            <div class="tx-meta">
              <span>${escapeHtml(t.category)} • ${escapeHtml(accTrail)} • ${C.fmtShort(t.dateISO)}</span>
              ${t.splitNote ? `<span class="tag-chip tag-accent" style="font-size:10px; padding:1px 7px;">${escapeHtml(t.splitNote)}</span>` : ''}
              ${isOpen ? `<span class="tag-chip" style="font-size:10px; padding:1px 7px;">Opening / Repayment</span>` : ''}
              ${t.owner === 'spouse' ? `<span class="tag-chip tag-purple" style="font-size:10px; padding:1px 7px;">Partner</span>` : ''}
            </div>
            <div class="tx-actions">
              ${(t.hasReceipt || t.receiptUrl) ? `<button type="button" data-receipt-id="${t.id}" class="view-receipt-btn icon-btn" aria-label="View receipt">${C.icon('image', 14)}</button>` : ''}
              <button type="button" data-edit-tx="${t.id}" aria-label="Edit transaction" class="edit-tx-btn icon-btn">${C.icon('pencil', 14)}</button>
              <button type="button" data-del-id="${t.id}" aria-label="Delete transaction" class="del-tx-btn icon-btn">${C.icon('trash', 14)}</button>
            </div>
          </div>
        </div>
      </div>`;
    }).join('');
  }

  function bindTxRowActions(container) {
    const c = state.currency;
    container.querySelectorAll('.del-tx-btn').forEach((btn) => btn.addEventListener('click', () => deleteTransaction(btn.dataset.delId)));
    container.querySelectorAll('.edit-tx-btn').forEach((btn) => btn.addEventListener('click', () => {
      const tx = state.transactions.find((x) => x.id === btn.dataset.editTx);
      if (!tx) return;
      const catOpts = state.categories.map((k) => `<option value="${escapeHtml(k.name)}" ${k.name === tx.category ? 'selected' : ''}>${escapeHtml(k.icon)} ${escapeHtml(k.name)}</option>`).join('');
      const hasTransferEnds = Boolean(tx.fromAccount || tx.toAccount);
      openEditModal('Edit Entry', `
        <div><label class="field-label">Description</label><input name="label" value="${escapeHtml(tx.label)}" required /></div>
        <div class="grid-2">
          <div><label class="field-label">Amount (${c})</label><input name="amount" type="number" step="any" min="0.001" value="${C.fromMinor(tx.amountMinor, c)}" class="tabular" required /></div>
          <div><label class="field-label">Date</label><input name="dateISO" type="date" value="${tx.dateISO}" required /></div>
        </div>
        ${hasTransferEnds ? `
          <div class="grid-2">
            <div><label class="field-label">From Account</label><select name="fromAccount">${accOptionsHtml(tx.fromAccount || 'external', tx.fromAccount === 'external', false, true)}</select></div>
            <div><label class="field-label">To Account</label><select name="toAccount">${accOptionsHtml(tx.toAccount || 'external', tx.toAccount === 'external', false, true)}</select></div>
          </div>
          <div><label class="field-label">Category</label><select name="category">${catOpts}</select></div>
        ` : `
          <div class="grid-2">
            <div><label class="field-label">Category</label><select name="category">${catOpts}</select></div>
            <div><label class="field-label">Account</label><select name="account">${accOptionsHtml(tx.account, tx.account === 'external', false, true)}</select></div>
          </div>
        `}
      `, (fd) => {
        const newAmt = parseFloat(fd.get('amount'));
        if (!Number.isFinite(newAmt) || newAmt <= 0) { showToast('Amount must be greater than 0', false); return false; }
        if (hasTransferEnds) {
          const nextFrom = fd.get('fromAccount') || 'external';
          const nextTo = fd.get('toAccount') || 'external';
          if (nextFrom === nextTo && nextFrom !== 'external') {
            showToast('From and To accounts must be different', false);
            return false;
          }
        }
        const prevAutoLabel = hasTransferEnds ? `Transfer: ${accountLabel(tx.fromAccount)} → ${accountLabel(tx.toAccount)}` : '';
        applyTxToAccount(tx, -1);
        const enteredLabel = (fd.get('label') || '').trim();
        tx.amountMinor = C.toMinor(newAmt, c);
        tx.dateISO = fd.get('dateISO') || tx.dateISO;
        tx.category = fd.get('category');
        if (hasTransferEnds) {
          tx.fromAccount = fd.get('fromAccount') || 'external';
          tx.toAccount = fd.get('toAccount') || 'external';
          tx.account = tx.toAccount !== 'external' ? tx.toAccount : tx.fromAccount;
          const destAcc = state.accounts[tx.toAccount];
          if (tx.type === 'transfer' || tx.type === 'saving' || tx.type === 'investment') {
            tx.type = (destAcc && destAcc.type === 'savings') ? 'saving' : 'transfer';
          }
          tx.label = (!enteredLabel || enteredLabel === prevAutoLabel)
            ? `Transfer: ${accountLabel(tx.fromAccount)} → ${accountLabel(tx.toAccount)}`
            : enteredLabel;
        } else {
          tx.label = enteredLabel || tx.label;
          tx.account = fd.get('account');
        }
        applyTxToAccount(tx, 1);
        showToast(`Updated "${tx.label}"`, false);
      });
    }));
    container.querySelectorAll('.view-receipt-btn').forEach((btn) => btn.addEventListener('click', async () => {
      const tx = state.transactions.find((x) => x.id === btn.dataset.receiptId);
      if (!tx) return;
      const srcUrl = tx.receiptUrl || await C.ReceiptDB.get(tx.id);
      if (srcUrl) {
        document.getElementById('receipt-modal-title').textContent = `Receipt • ${tx.label}`;
        document.getElementById('receipt-modal-img').src = srcUrl;
        document.getElementById('receipt-modal').classList.add('open');
        syncModalBodyLock();
      } else {
        showToast('Receipt photo not found on this device', false);
      }
    }));
  }

  // --- VIEW 2: WALLETS & PLANS RENDER ---
  function renderAccounts() {
    const c = state.currency;
    const cMeta = C.CURRENCIES[c];
    const rMeta = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    const crossRate = Number(state.customRemitRate) || (rMeta.usdRate / cMeta.usdRate);

    document.getElementById('wallet-cards-grid').innerHTML = getActiveAccounts(true).map((acc) => {
      let subLine = acc.accountNumber ? `Acct: ${escapeHtml(acc.accountNumber)}` : '';
      let extraBar = '', actionBtn = '';
      if (acc.type === 'credit_card') {
        const util = acc.limitMinor > 0 ? Math.min(100, Math.round((acc.balanceMinor / acc.limitMinor) * 100)) : 0;
        subLine = `Bill • ${util}% of ${C.formatMoney(acc.limitMinor, c)} limit${acc.accountNumber ? ` • ${escapeHtml(acc.accountNumber)}` : ''}`;
        extraBar = `<div class="progress-track" style="margin-top:10px; background:rgba(255,255,255,0.16);"><div class="progress-fill" style="width:${util}%; background:#C084FC;"></div></div>`;
        actionBtn = `<button type="button" data-pay-cc="${acc.id}" class="pay-cc-btn btn-white" style="margin-top:12px; min-height:32px; font-size:11.5px;">Pay Card Bill</button>`;
      } else if (isRemitAccount(acc)) {
        const wInfo = getRemitWalletInfo(acc);
        const homeVal = (C.fromMinor(acc.balanceMinor, c) * wInfo.crossRate).toLocaleString('en-US', { maximumFractionDigits: 0 });
        subLine = `${wInfo.meta.flag} ≈ ${wInfo.meta.code} ${homeVal} (1 ${c} = ${wInfo.crossRate.toFixed(2)} ${wInfo.meta.code})${acc.accountNumber ? ` • ${escapeHtml(acc.accountNumber)}` : ''}`;
        actionBtn = `<button type="button" data-send-home="${acc.id}" class="send-home-btn btn-primary" style="margin-top:12px; min-height:32px; font-size:11.5px; background:var(--gold-bright); color:#09090B;">Send Home (${c} / ${wInfo.meta.code})</button>`;
      }
      const delBtn = !acc.isDefault ? `<button type="button" data-del-acc="${acc.id}" aria-label="Delete account" class="del-acc-btn" style="padding:5px; border-radius:8px; background:rgba(244,63,94,0.28); color:#fff;">${C.icon('trash', 13)}</button>` : '';
      const selectedCls = state.selectedWalletId === acc.id ? 'selected-wallet' : '';
      return `<div class="wallet-card ${acc.style || 'wallet-savings'} ${selectedCls}" data-wallet-card="${acc.id}">
        <div class="flex-between">
          <span class="text-xs fw-bold" style="color:rgba(255,255,255,0.9);">${isRemitAccount(acc) ? `${getRemitWalletInfo(acc).meta.flag} ` : ''}${escapeHtml(acc.name)}</span>
          <div class="flex-row" style="gap:6px;">
            <span class="badge-pill" style="background:rgba(255,255,255,0.16); color:#fff;">${escapeHtml(acc.type.replace('_', ' '))}</span>
            <button type="button" data-edit-acc="${acc.id}" aria-label="Edit account" class="edit-acc-btn">${C.icon('pencil', 15)}</button>
            ${delBtn}
          </div>
        </div>
        <div class="sensitive tabular fw-extra" style="font-size:26px; letter-spacing:-0.02em; margin-top:14px;">${C.formatMoney(acc.balanceMinor, c)}</div>
        <div class="text-xs" style="color:rgba(255,255,255,0.78); margin-top:4px;">${subLine}</div>
        ${extraBar}${actionBtn}
      </div>`;
    }).join('');

    // Tactile card click opens Wallet Inspector
    document.querySelectorAll('[data-wallet-card]').forEach((card) => card.addEventListener('click', (e) => {
      if (e.target.closest('button')) return;
      const id = card.dataset.walletCard;
      state.selectedWalletId = state.selectedWalletId === id ? null : id;
      renderAccounts();
    }));

    const insp = document.getElementById('wallet-inspector-card');
    if (state.selectedWalletId && state.accounts[state.selectedWalletId]) {
      const acc = state.accounts[state.selectedWalletId];
      const accTx = state.transactions.filter((t) => t.account === acc.id || t.fromAccount === acc.id || t.toAccount === acc.id).sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 8);
      insp.classList.remove('hidden');
      document.getElementById('wallet-inspector-title').textContent = `${acc.name} — Recent Activity`;
      document.getElementById('wallet-inspector-sub').textContent = `Showing latest ${accTx.length} entries on this card`;
      const txBox = document.getElementById('wallet-inspector-tx');
      txBox.innerHTML = accTx.length ? renderTxRowsHtml(accTx) : '<div class="text-xs text-muted">No entries on this card yet.</div>';
      bindTxRowActions(txBox);
    } else {
      insp.classList.add('hidden');
    }

    document.querySelectorAll('.edit-acc-btn').forEach((btn) => btn.addEventListener('click', () => {
      const acc = state.accounts[btn.dataset.editAcc];
      if (!acc) return;
      const logMinor = recalcAccountFromLogs(acc.id);
      openEditModal(`Customize ${acc.name}`, `
        <div><label class="field-label">Account Name</label><input name="name" value="${escapeHtml(acc.name)}" required /></div>
        <div class="grid-2">
          <div><label class="field-label">Card Theme</label><select name="style">
            <option value="wallet-salary" ${acc.style === 'wallet-salary' ? 'selected' : ''}>Emerald</option>
            <option value="wallet-savings" ${acc.style === 'wallet-savings' ? 'selected' : ''}>Obsidian Slate</option>
            <option value="wallet-cc" ${acc.style === 'wallet-cc' ? 'selected' : ''}>Royal Purple</option>
            <option value="wallet-remit" ${acc.style === 'wallet-remit' ? 'selected' : ''}>Amber Gold</option>
            <option value="wallet-brokerage" ${acc.style === 'wallet-brokerage' ? 'selected' : ''}>Deep Ocean</option>
            <option value="wallet-rose" ${acc.style === 'wallet-rose' ? 'selected' : ''}>Ruby Rose</option>
          </select></div>
          <div><label class="field-label">Account Number (Optional)</label><input name="accountNumber" value="${escapeHtml(acc.accountNumber || '')}" placeholder="Last 4 digits" /></div>
        </div>
        <div>
          <div class="flex-between" style="margin-bottom:4px;">
            <label class="field-label" style="margin:0;">${acc.type === 'credit_card' ? 'Current Bill Owed' : 'Balance'} (${c})</label>
            <button type="button" id="acc-sync-logs-btn" class="text-xxs fw-bold text-accent">Sync from Logs (${C.formatMoney(logMinor, c)})</button>
          </div>
          <input id="edit-acc-bal-in" name="balance" type="number" step="any" value="${C.fromMinor(acc.balanceMinor, c)}" class="tabular" required />
        </div>
        ${acc.type === 'credit_card' ? `<div><label class="field-label">Credit Limit (${c})</label><input name="limit" type="number" step="any" min="1" value="${C.fromMinor(acc.limitMinor || 0, c)}" class="tabular" required /></div>` : ''}
      `, (fd) => {
        acc.name = (fd.get('name') || '').trim() || acc.name;
        acc.style = fd.get('style') || acc.style;
        acc.accountNumber = (fd.get('accountNumber') || '').trim();
        acc.balanceMinor = C.toMinor(parseFloat(fd.get('balance')) || 0, c);
        if (acc.type === 'credit_card') acc.limitMinor = C.toMinor(parseFloat(fd.get('limit')) || 1000, c);
        showToast(`Updated ${acc.name}`, false);
      });
      const syncBtn = document.getElementById('acc-sync-logs-btn');
      if (syncBtn) syncBtn.addEventListener('click', () => {
        const inp = document.getElementById('edit-acc-bal-in');
        if (inp) inp.value = C.fromMinor(logMinor, c);
        showToast(`Synced to logs: ${C.formatMoney(logMinor, c)}`, false);
      });
    }));

    document.querySelectorAll('.del-acc-btn').forEach((btn) => btn.addEventListener('click', () => {
      const id = btn.dataset.delAcc, acc = state.accounts[id];
      if (!acc || acc.isDefault) return;
      state.transactions.forEach((t) => { if (t.account === id) t.account = 'salary'; });
      state.bills.forEach((b) => { if (b.account === id) b.account = 'salary'; });
      state.goals.forEach((g) => { if (g.account === id) g.account = 'savings'; });
      state.loans.forEach((l) => { if (l.account === id) l.account = 'salary'; });
      if (state.selectedWalletId === id) state.selectedWalletId = null;
      delete state.accounts[id];
      renderAll();
      showToast(`Deleted "${acc.name}" & reassigned linked items`, false);
    }));

    document.querySelectorAll('.pay-cc-btn').forEach((btn) => btn.addEventListener('click', () => {
      openTransferSheet('salary', btn.dataset.payCc, 'base');
    }));
    document.querySelectorAll('.send-home-btn').forEach((btn) => btn.addEventListener('click', () => {
      openTransferSheet('salary', btn.dataset.sendHome || 'remit', 'home');
    }));

    // Bills & Monthly Subscriptions
    const totalBills = state.bills.reduce((s, b) => s + getBillBaseMinor(b), 0);
    document.getElementById('bills-total-sub').textContent = `Total monthly committed: ${C.formatMoney(totalBills, c)}`;
    document.getElementById('bills-list').innerHTML = state.bills.length ? state.bills.map((b) => {
      const baseM = getBillBaseMinor(b);
      const foreignNote = (b.currency && b.currency !== c && b.origAmount) ? `${b.currency} ${Number(b.origAmount).toFixed(2)} ≈ ` : '';
      const kindBadge = b.kind === 'subscription' ? '<span class="tag-chip tag-purple" style="font-size:10px; padding:2px 7px;">Subscription</span>' : '';
      const autoBadge = b.autoLog ? '<span class="tag-chip tag-accent" style="font-size:10px; padding:2px 7px;">🔄 Auto</span>' : '';
      return `<div class="tx-row">
        <div>
          <div class="flex-row" style="gap:6px; flex-wrap:wrap;"><span class="fw-bold" style="font-size:13.5px;">${escapeHtml(b.name)}</span>${kindBadge}${autoBadge}</div>
          <div class="text-xxs text-muted">Day ${b.day} • ${foreignNote}${escapeHtml(accountLabel(b.account))}</div>
        </div>
        <div class="flex-row">
          <span class="sensitive tabular fw-bold" style="font-size:13.5px;">${C.formatMoney(baseM, c)}</span>
          <button type="button" data-bill-id="${b.id}" class="toggle-bill-btn tag-chip ${b.paid ? 'tag-accent' : 'tag-gold'}">${b.paid ? '✓ Paid' : 'Pay Now'}</button>
          <button type="button" data-edit-bill="${b.id}" aria-label="Edit bill" class="edit-bill-btn icon-btn">${C.icon('pencil', 14)}</button>
          <button type="button" data-del-bill="${b.id}" aria-label="Delete bill" class="del-bill-btn icon-btn">${C.icon('trash', 14)}</button>
        </div>
      </div>`;
    }).join('') : '<div class="text-xs text-muted" style="padding:20px 0; text-align:center;">No bills or subscriptions yet. Tap + Add Bill / Sub above.</div>';

    document.querySelectorAll('.toggle-bill-btn').forEach((btn) => btn.addEventListener('click', () => {
      const bill = state.bills.find((x) => x.id === btn.dataset.billId);
      if (!bill) return;
      const mBase = getBillBaseMinor(bill);
      bill.paid = !bill.paid;
      if (bill.paid) {
        bill.lastLoggedYM = C.todayISO().slice(0, 7);
        bill.lastTxId = logTransaction({ label: `${bill.kind === 'subscription' ? 'Sub' : 'Bill'}: ${bill.name}`, amountMinor: mBase, category: bill.kind === 'subscription' ? 'Subscriptions' : 'Rent & Housing', account: bill.account, type: 'expense', dateISO: C.todayISO() });
      } else {
        const txIdx = findBillTxIndex(bill);
        bill.lastLoggedYM = '';
        bill.lastTxId = '';
        if (txIdx !== -1) {
          const [removedBillTx] = state.transactions.splice(txIdx, 1);
          applyTxToAccount(removedBillTx, -1);
        } else {
          const bAcc = state.accounts[bill.account];
          if (bAcc && bAcc.type === 'credit_card') bAcc.balanceMinor = Math.max(0, bAcc.balanceMinor - mBase);
          else adjustAccountBalance(bill.account, mBase);
        }
        renderAll(); showToast(`Reversed "${bill.name}" payment`, false);
      }
    }));
    document.querySelectorAll('.edit-bill-btn').forEach((btn) => btn.addEventListener('click', () => {
      const b = state.bills.find((x) => x.id === btn.dataset.editBill);
      if (b) openAddBillSheet(b);
    }));
    document.querySelectorAll('.del-bill-btn').forEach((btn) => btn.addEventListener('click', () => { state.bills = state.bills.filter((x) => x.id !== btn.dataset.delBill); renderAll(); showToast('Deleted item', false); }));

    // Goals
    document.getElementById('goals-grid').innerHTML = state.goals.length ? state.goals.map((g) => {
      const pct = g.targetMinor > 0 ? Math.min(100, Math.round((g.currentMinor / g.targetMinor) * 100)) : 0;
      return `<div class="card-surface stack-md">
        <div class="flex-between">
          <div><div class="fw-bold" style="font-size:14px;">${escapeHtml(g.name)}</div><div class="text-xxs text-muted">Linked to ${escapeHtml(accountLabel(g.account))}</div></div>
          <div class="flex-row">
            <span class="tabular text-xs fw-extra text-accent">${pct}%</span>
            <button type="button" data-edit-goal="${g.id}" aria-label="Edit goal" class="edit-goal-btn icon-btn">${C.icon('pencil', 13)}</button>
            <button type="button" data-del-goal="${g.id}" aria-label="Delete goal" class="del-goal-btn icon-btn">${C.icon('trash', 13)}</button>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%; background:var(--accent-bright);"></div></div>
        <div class="flex-between">
          <span class="sensitive tabular text-xs text-muted">${C.formatMoney(g.currentMinor, c)} / ${C.formatMoney(g.targetMinor, c)}</span>
          <button type="button" data-contrib-goal="${g.id}" class="contrib-goal-btn btn-primary" style="min-height:32px; padding:5px 12px; font-size:11.5px;">+ Contribute</button>
        </div>
      </div>`;
    }).join('') : '<div class="card-surface text-xs text-muted">No goals yet — tap + Add Goal above.</div>';

    document.querySelectorAll('.contrib-goal-btn').forEach((btn) => btn.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === btn.dataset.contribGoal);
      if (!g) return;
      openEditModal(`Contribute to ${g.name}`, `
        <div><label class="field-label">Amount (${c})</label><input name="amount" type="number" step="any" min="0.01" placeholder="500" class="tabular" required /></div>
        <div><label class="field-label">Transfer From</label><select name="fromAcc">${accOptionsHtml('salary', true, true)}</select></div>
      `, (fd) => {
        const addMinor = C.toMinor(parseFloat(fd.get('amount')) || 0, c), fromAcc = fd.get('fromAcc');
        if (addMinor <= 0) return;
        g.currentMinor += addMinor; adjustAccountBalance(fromAcc, -addMinor); adjustAccountBalance(g.account, addMinor);
        logTransaction({ label: `Goal: ${g.name}`, amountMinor: addMinor, category: 'Savings', account: g.account, type: 'saving', dateISO: C.todayISO(), skipAccountAdjust: true, fromAccount: fromAcc, toAccount: g.account });
      }, 'Move to Goal');
    }));
    document.querySelectorAll('.edit-goal-btn').forEach((btn) => btn.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === btn.dataset.editGoal);
      if (!g) return;
      openEditModal('Edit Goal', `
        <div><label class="field-label">Goal Name</label><input name="name" value="${escapeHtml(g.name)}" required /></div>
        <div class="grid-2">
          <div><label class="field-label">Saved (${c})</label><input name="current" type="number" step="any" min="0" value="${C.fromMinor(g.currentMinor, c)}" class="tabular" required /></div>
          <div><label class="field-label">Target (${c})</label><input name="target" type="number" step="any" min="1" value="${C.fromMinor(g.targetMinor, c)}" class="tabular" required /></div>
        </div>
        <div><label class="field-label">Linked Account</label><select name="account">${accOptionsHtml(g.account, false, true)}</select></div>
      `, (fd) => {
        g.name = (fd.get('name') || '').trim() || g.name;
        g.currentMinor = C.toMinor(parseFloat(fd.get('current')) || 0, c);
        g.targetMinor = C.toMinor(parseFloat(fd.get('target')) || 1, c);
        g.account = fd.get('account'); showToast(`Updated "${g.name}"`, false);
      });
    }));
    document.querySelectorAll('.del-goal-btn').forEach((btn) => btn.addEventListener('click', () => { state.goals = state.goals.filter((x) => x.id !== btn.dataset.delGoal); renderAll(); showToast('Deleted goal', false); }));

    // Loans
    const totalGivenRem = state.loans.filter((l) => l.dir === 'given').reduce((s, l) => s + Math.max(0, l.amountMinor - l.repaidMinor), 0);
    const totalBorrowedRem = state.loans.filter((l) => l.dir === 'borrowed').reduce((s, l) => s + Math.max(0, l.amountMinor - l.repaidMinor), 0);
    document.getElementById('loans-total-given').textContent = C.formatMoney(totalGivenRem, c);
    const loansNwTog = document.getElementById('toggle-loans-in-nw');
    const loansNwSw = document.getElementById('switch-loans-in-nw');
    const loansNwOn = state.includeLoansGivenInNetWorth !== false;
    if (loansNwTog) loansNwTog.setAttribute('aria-checked', loansNwOn ? 'true' : 'false');
    if (loansNwSw) loansNwSw.classList.toggle('on', loansNwOn);
    document.getElementById('loans-total-borrowed').textContent = C.formatMoney(totalBorrowedRem, c);
    document.getElementById('loans-net-pos').textContent = C.formatMoney(totalGivenRem - totalBorrowedRem, c);

    document.getElementById('loans-list').innerHTML = state.loans.length ? state.loans.map((l) => {
      const rem = Math.max(0, l.amountMinor - l.repaidMinor), pct = l.amountMinor > 0 ? Math.min(100, Math.round((l.repaidMinor / l.amountMinor) * 100)) : 100, isGiven = l.dir === 'given';
      return `<div class="card-surface stack-md">
        <div class="flex-between">
          <div class="flex-row" style="flex-wrap:wrap;"><span class="tag-chip ${isGiven ? 'tag-accent' : 'tag-rose'}">${isGiven ? 'Owed to Me' : 'I Owe'}</span><span class="tag-chip">${isGiven ? 'From' : 'Into'}: ${escapeHtml(accountLabel(l.account))}</span></div>
          <div class="flex-row"><button type="button" data-edit-loan="${l.id}" aria-label="Edit loan" class="edit-loan-btn icon-btn">${C.icon('pencil', 13)}</button><button type="button" data-del-loan="${l.id}" aria-label="Delete loan" class="del-loan-btn icon-btn">${C.icon('trash', 13)}</button></div>
        </div>
        <div><div class="fw-bold" style="font-size:14px;">${escapeHtml(l.person)}</div><div class="text-xxs text-muted">${l.dueDate ? `Due ${l.dueDate}` : 'No due date'}${l.note ? ` • ${escapeHtml(l.note)}` : ''}</div></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%; background:${isGiven ? 'var(--accent-bright)' : 'var(--rose-bright)'};"></div></div>
        <div class="flex-between">
          <div><div class="sensitive tabular fw-extra" style="font-size:15px;">${C.formatMoney(rem, c)} <span class="text-xxs text-muted" style="font-weight:500;">left</span></div><div class="sensitive tabular text-xxs text-muted">Repaid ${C.formatMoney(l.repaidMinor, c)} of ${C.formatMoney(l.amountMinor, c)}</div></div>
          <button type="button" data-repay-loan="${l.id}" class="repay-loan-btn btn-primary" style="min-height:34px; padding:6px 12px; font-size:11.5px;" ${rem === 0 ? 'disabled' : ''}>${rem === 0 ? 'Settled ✓' : 'Repay'}</button>
        </div>
      </div>`;
    }).join('') : '<div class="card-surface text-xs text-muted">No loans recorded yet. Tap + Record Loan above.</div>';

    document.querySelectorAll('.repay-loan-btn').forEach((btn) => btn.addEventListener('click', () => {
      const l = state.loans.find((x) => x.id === btn.dataset.repayLoan);
      if (!l) return;
      const rem = Math.max(0, l.amountMinor - l.repaidMinor), isGiven = l.dir === 'given';
      openEditModal(`Repay • ${l.person}`, `
        <div><label class="field-label">Repayment Amount (${c})</label><input name="repayAmt" type="number" step="any" min="0.01" max="${C.fromMinor(rem, c)}" value="${C.fromMinor(rem, c)}" class="tabular" required /></div>
        <div><label class="field-label">${isGiven ? 'Deposit Into Account' : 'Pay From Account'}</label><select name="repayAcc">${accOptionsHtml('salary', true, true)}</select></div>
      `, (fd) => {
        const minor = Math.min(rem, C.toMinor(parseFloat(fd.get('repayAmt')) || 0, c)), acc = fd.get('repayAcc');
        if (minor <= 0) return;
        l.repaidMinor += minor; adjustAccountBalance(acc, isGiven ? minor : -minor);
        if (acc !== 'external' && state.accounts[acc]) {
          logTransaction({
            label: `${isGiven ? 'Loan Repaid' : 'Loan Payment'}: ${l.person}`,
            amountMinor: minor, category: 'Savings', account: acc,
            type: isGiven ? 'opening' : 'transfer',
            fromAccount: isGiven ? 'external' : acc,
            toAccount: isGiven ? acc : 'external',
            dateISO: C.todayISO(), skipAccountAdjust: true
          });
        }
        showToast(`Recorded ${C.formatMoney(minor, c)} repayment`, false);
      }, 'Record Repayment');
    }));
    document.querySelectorAll('.edit-loan-btn').forEach((btn) => btn.addEventListener('click', () => {
      const l = state.loans.find((x) => x.id === btn.dataset.editLoan);
      if (!l) return;
      openEditModal('Edit Loan', `
        <div class="grid-2">
          <div><label class="field-label">Direction</label><select name="dir"><option value="given" ${l.dir === 'given' ? 'selected' : ''}>Money Lent</option><option value="borrowed" ${l.dir === 'borrowed' ? 'selected' : ''}>Money Borrowed</option></select></div>
          <div><label class="field-label">Account</label><select name="account">${accOptionsHtml(l.account, true, true)}</select></div>
        </div>
        <div><label class="field-label">Person</label><input name="person" value="${escapeHtml(l.person)}" required /></div>
        <div class="grid-2">
          <div><label class="field-label">Principal (${c})</label><input name="amount" type="number" step="any" min="0.01" value="${C.fromMinor(l.amountMinor, c)}" class="tabular" required /></div>
          <div><label class="field-label">Repaid (${c})</label><input name="repaid" type="number" step="any" min="0" value="${C.fromMinor(l.repaidMinor, c)}" class="tabular" required /></div>
        </div>
        <div class="grid-2">
          <div><label class="field-label">Due Date</label><input name="dueDate" type="date" value="${l.dueDate || ''}" /></div>
          <div><label class="field-label">Note</label><input name="note" value="${escapeHtml(l.note || '')}" /></div>
        </div>
      `, (fd) => {
        l.dir = fd.get('dir'); l.account = fd.get('account'); l.person = (fd.get('person') || '').trim() || l.person;
        l.amountMinor = C.toMinor(parseFloat(fd.get('amount')) || 0, c);
        l.repaidMinor = Math.min(l.amountMinor, C.toMinor(parseFloat(fd.get('repaid')) || 0, c));
        l.dueDate = fd.get('dueDate') || ''; l.note = (fd.get('note') || '').trim();
        showToast('Updated loan', false);
      });
    }));
    document.querySelectorAll('.del-loan-btn').forEach((btn) => btn.addEventListener('click', () => {
      const idx = state.loans.findIndex((x) => x.id === btn.dataset.delLoan);
      if (idx === -1) return;
      const [l] = state.loans.splice(idx, 1), rem = Math.max(0, l.amountMinor - l.repaidMinor);
      adjustAccountBalance(l.account, l.dir === 'given' ? rem : -rem); renderAll(); showToast('Deleted loan & reversed principal', false);
    }));
  }

  async function refreshAllLivePrices(silent = false) {
    if (!state.holdings.length) return;
    const btn = document.getElementById('refresh-live-prices-btn');
    const statusEl = document.getElementById('holdings-sync-status');
    if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
    if (statusEl) statusEl.textContent = 'Fetching live prices...';

    let updated = 0;
    await Promise.all(state.holdings.map(async (h) => {
      const q = await C.fetchLiveStockQuote(h.yahoo || h.symbol);
      if (q && q.price > 0) {
        h.currentPrice = q.price;
        if (q.currency) h.currency = q.currency;
        if (q.name && h.name === h.symbol) h.name = q.name;
        updated++;
      }
    }));

    if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    if (updated > 0) {
      const nowStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
      state.lastLivePricesAt = `Updated ${updated}/${state.holdings.length} • ${nowStr}`;
      renderAll();
      if (!silent) showToast(`Updated live prices for ${updated} holding${updated === 1 ? '' : 's'}`, false);
    } else {
      if (statusEl) statusEl.textContent = state.lastLivePricesAt || 'Offline or market unavailable — showing last saved prices';
      if (!silent) showToast('Could not reach live market feed (offline or blocked)', false);
    }
  }

  async function refreshLiveMetals(silent = false) {
    const btn = document.getElementById('refresh-live-gold-btn');
    const statusEl = document.getElementById('gold-rate-status');
    if (btn) { btn.disabled = true; btn.style.opacity = '0.6'; }
    if (statusEl) statusEl.textContent = 'Fetching live XAU/XAG spot price...';
    try {
      const fx = state.liveFxUsd || await C.fetchLiveFxRates();
      if (fx) state.liveFxUsd = fx;
      const res = await C.fetchLivePreciousMetals(state.currency, state.liveFxUsd);
      if (res && res.gold24PerGram > 0) {
        const dec = C.CURRENCIES[state.currency].decimals;
        state.gold24PricePerGram = Number(res.gold24PerGram.toFixed(dec));
        if (res.silverPerGram > 0) state.silverPricePerGram = Number(res.silverPerGram.toFixed(dec));
        const nowStr = new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
        const ozNote = res.goldUsdOz > 0 ? ` ($${res.goldUsdOz.toFixed(0)}/oz)` : '';
        state.lastGoldSyncAt = `${res.source || 'Live'}${ozNote} • ${nowStr} • Tap Set to override with local souq rate`;
        renderAll();
        if (!silent) showToast(`Updated live 24K Gold rate: ${state.gold24PricePerGram} ${state.currency}/g`, false);
        return true;
      }
      if (statusEl) statusEl.textContent = state.lastGoldSyncAt || 'Offline or spot feed unavailable — using saved rate';
      if (!silent) showToast('Could not reach live gold feed (offline or blocked)', false);
      return false;
    } finally {
      if (btn) { btn.disabled = false; btn.style.opacity = '1'; }
    }
  }

  // --- VIEW 3: WEALTH & ZAKAT RENDER ---
  function renderWealth() {
    renderNetWorthCurve();
    renderOtherAssets();
    const c = state.currency;
    const cashMinor = getActiveAccounts(true).filter((a) => a.type !== 'credit_card').reduce((s, a) => s + Math.max(0, a.balanceMinor), 0);
    const totalInvestedMinor = state.modules.investments ? state.holdings.reduce((s, h) => s + getHoldingCostMinor(h, c), 0) : 0;
    const stocksMinor = state.modules.investments ? state.holdings.reduce((s, h) => s + getHoldingValueMinor(h, c), 0) : 0;
    const goldTotalMinor = state.modules.gold ? state.goldLots.reduce((s, g) => s + getGoldLotValueMinor(g, c), 0) : 0;

    const totalPlMinor = stocksMinor - totalInvestedMinor;
    const totalPlPct = totalInvestedMinor > 0 ? ((totalPlMinor / totalInvestedMinor) * 100).toFixed(2) : '0.00';
    const plUp = totalPlMinor >= 0;

    document.getElementById('port-total-invested').textContent = C.formatMoney(totalInvestedMinor, c);
    document.getElementById('port-market-value').textContent = C.formatMoney(stocksMinor, c);
    document.getElementById('port-brokerage-preview').textContent = C.formatMoney(state.accounts.brokerage.balanceMinor, c);
    const plEl = document.getElementById('port-total-pl');
    plEl.textContent = `${plUp ? '+' : ''}${C.formatMoney(totalPlMinor, c)} (${plUp ? '+' : ''}${totalPlPct}%)`;
    plEl.className = `sensitive tabular fw-extra ${plUp ? 'text-accent' : 'text-rose'}`;

    document.getElementById('holdings-sync-status').textContent = state.lastLivePricesAt || 'Live quotes update P&L automatically';
    document.getElementById('holdings-filter-select').value = state.holdingsFilter || 'ALL';
    document.getElementById('holdings-sort-select').value = state.holdingsSort || 'value_desc';

    document.getElementById('brokerage-cash-val').textContent = C.formatMoney(state.accounts.brokerage.balanceMinor, c);
    const otherAssetsMinor = (state.otherAssets || []).reduce((s, oa) => s + getOtherAssetValueMinor(oa), 0);
    const nwTotalMinor = computeNetWorthBreakdown(c).netWorthMinor;
    const nwHero = document.getElementById('wealth-hero-nw-val');
    if (nwHero) nwHero.textContent = C.formatMoney(nwTotalMinor, c);
    const wValNw = document.getElementById('wealth-val-networth');
    if (wValNw) wValNw.textContent = C.formatMoney(nwTotalMinor, c);
    const wValPort = document.getElementById('wealth-val-portfolio');
    if (wValPort) wValPort.textContent = C.formatMoney(stocksMinor, c);
    const wSubPort = document.getElementById('wealth-sub-lbl-portfolio');
    if (wSubPort) wSubPort.textContent = `${state.holdings.length} ${state.holdings.length === 1 ? 'holding' : 'holdings'} • ${plUp ? '+' : ''}${totalPlPct}% P/L`;
    const wValGold = document.getElementById('wealth-val-gold');
    if (wValGold) wValGold.textContent = C.formatMoney(goldTotalMinor, c);
    const totalGrams = state.goldLots.reduce((s, g) => s + (parseFloat(g.grams) || 0), 0);
    const wSubGold = document.getElementById('wealth-sub-lbl-gold');
    if (wSubGold) wSubGold.textContent = `${totalGrams.toFixed(1)}g across ${state.goldLots.length} ${state.goldLots.length === 1 ? 'item' : 'items'}`;
    const wValOther = document.getElementById('wealth-val-other');
    if (wValOther) wValOther.textContent = C.formatMoney(otherAssetsMinor, c);
    const wSubOther = document.getElementById('wealth-sub-lbl-other');
    if (wSubOther) wSubOther.textContent = (state.otherAssets || []).length ? `${state.otherAssets.length} tracked ${(state.otherAssets.length === 1 ? 'asset' : 'assets')}` : 'Property, vehicles, fixed deposits & equity';
    const wRowPort = document.getElementById('wealth-row-portfolio');
    if (wRowPort) wRowPort.classList.toggle('hidden', !state.modules.investments);
    const wRowGold = document.getElementById('wealth-row-gold');
    if (wRowGold) wRowGold.classList.toggle('hidden', !state.modules.gold);

    if (!document.getElementById('view-wealth').classList.contains('hidden') && state.wealthSub !== 'zakat' && activeAssetPage === 'portfolio') {
      const slices = [
        { label: 'Cash', value: C.fromMinor(cashMinor, c), color: '#10B981' },
        { label: 'Equities', value: C.fromMinor(stocksMinor, c), color: '#38BDF8' },
        { label: 'Gold', value: C.fromMinor(goldTotalMinor, c), color: '#E5B85C' }
      ];
      if (otherAssetsMinor > 0) slices.push({ label: 'Other Assets', value: C.fromMinor(otherAssetsMinor, c), color: '#A78BFA' });
      requestAnimationFrame(() => drawDonutChart(document.getElementById('wealth-donut-chart'), slices));
    }

    const filterType = state.holdingsFilter || 'ALL';
    const sortMode = state.holdingsSort || 'value_desc';
    const visibleHoldings = state.holdings
      .map((h, origIdx) => {
        const valMinor = getHoldingValueMinor(h, c), costMinor = getHoldingCostMinor(h, c), plMinor = valMinor - costMinor;
        const plPct = costMinor > 0 ? (plMinor / costMinor) * 100 : 0;
        return { h, origIdx, valMinor, costMinor, plMinor, plPct };
      })
      .filter((row) => filterType === 'ALL' || (row.h.assetClass || 'STOCK') === filterType);

    if (sortMode === 'value_desc') visibleHoldings.sort((a, b) => b.valMinor - a.valMinor);
    else if (sortMode === 'value_asc') visibleHoldings.sort((a, b) => a.valMinor - b.valMinor);
    else if (sortMode === 'pl_pct_desc') visibleHoldings.sort((a, b) => b.plPct - a.plPct);
    else if (sortMode === 'pl_amt_desc') visibleHoldings.sort((a, b) => b.plMinor - a.plMinor);
    else if (sortMode === 'name_asc') visibleHoldings.sort((a, b) => a.h.symbol.localeCompare(b.h.symbol));

    document.getElementById('holdings-list').innerHTML = visibleHoldings.length ? visibleHoldings.map(({ h, origIdx, valMinor, costMinor, plMinor, plPct }) => {
      const up = plMinor >= 0, hCurr = h.currency || c;
      const moveBtns = sortMode === 'manual'
        ? `<button type="button" data-move-up="${origIdx}" aria-label="Move up" class="move-hold-up icon-btn ${origIdx === 0 ? 'invisible' : ''}">${C.icon('arrowUp', 13)}</button>
           <button type="button" data-move-down="${origIdx}" aria-label="Move down" class="move-hold-down icon-btn ${origIdx === state.holdings.length - 1 ? 'invisible' : ''}">${C.icon('arrowDown', 13)}</button>`
        : '';
      return `<div class="hold-card">
        <div class="flex-between" style="flex-wrap:nowrap;">
          <div class="flex-row" style="gap:6px; min-width:0;">
            <span class="fw-extra" style="font-size:15px;">${escapeHtml(h.symbol)}</span>
            <span class="tag-chip" style="font-size:10px; padding:2px 7px;">${escapeHtml(h.assetClass || 'STOCK')}</span>
          </div>
          <span class="sensitive tabular fw-extra" style="font-size:15px; white-space:nowrap;">${C.formatMoney(valMinor, c)}</span>
        </div>
        <div class="flex-between" style="gap:8px;">
          <span class="text-xs text-muted truncate" style="flex:1; min-width:0;">${escapeHtml(h.name || h.symbol)} • ${h.shares} units</span>
          <span class="sensitive tabular text-xs fw-bold ${up ? 'text-accent' : 'text-rose'}" style="white-space:nowrap;">${up ? '+' : ''}${C.formatMoney(plMinor, c)} (${up ? '+' : ''}${plPct.toFixed(2)}%)</span>
        </div>
        <div class="flex-between" style="margin-top:2px; padding-top:8px; border-top:1px solid var(--border-subtle);">
          <span class="text-xxs text-muted tabular">Buy ${hCurr} ${Number(h.buyPrice).toFixed(2)} → Now ${hCurr} ${Number(h.currentPrice).toFixed(2)}</span>
          <div class="flex-row" style="gap:6px;">
            ${moveBtns}
            <button type="button" data-edit-hold="${h.id}" class="edit-hold-btn btn-secondary" style="min-height:30px; padding:4px 10px;">Update</button>
            <button type="button" data-sell-hold="${h.id}" class="sell-hold-btn btn-danger-soft" style="min-height:30px;">Sell</button>
          </div>
        </div>
      </div>`;
    }).join('') : '<div class="text-xs text-muted" style="padding:20px 0; text-align:center;">No investments match this filter. Tap + Buy / Add above.</div>';

    document.querySelectorAll('.move-hold-up').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.moveUp);
      if (i > 0) { [state.holdings[i - 1], state.holdings[i]] = [state.holdings[i], state.holdings[i - 1]]; renderAll(); }
    }));
    document.querySelectorAll('.move-hold-down').forEach((btn) => btn.addEventListener('click', () => {
      const i = Number(btn.dataset.moveDown);
      if (i < state.holdings.length - 1) { [state.holdings[i + 1], state.holdings[i]] = [state.holdings[i], state.holdings[i + 1]]; renderAll(); }
    }));

    document.querySelectorAll('.edit-hold-btn').forEach((btn) => btn.addEventListener('click', () => {
      const h = state.holdings.find((x) => x.id === btn.dataset.editHold); if (!h) return;
      const hCurr = h.currency || c;
      openEditModal(`Update Position • ${h.symbol}`, `
        <div class="text-xs text-muted">${escapeHtml(h.name || h.symbol)} (${hCurr})</div>
        <div class="grid-2">
          <div><label class="field-label">Shares / Units</label><input name="shares" type="number" step="any" min="0.0001" value="${h.shares}" class="tabular" required /></div>
          <div><label class="field-label">Currency</label><input name="currency" value="${hCurr}" style="text-transform:uppercase;" required /></div>
        </div>
        <div class="grid-2">
          <div><label class="field-label">Avg Buy Price (${hCurr})</label><input name="buyPrice" type="number" step="any" min="0.0001" value="${h.buyPrice}" class="tabular" required /></div>
          <div><label class="field-label">Current Price (${hCurr})</label><input name="currentPrice" type="number" step="any" min="0.0001" value="${h.currentPrice}" class="tabular" required /></div>
        </div>
        <div class="divider-top stack-sm">
          <div class="text-xxs fw-bold text-accent">Optional: Buy More Shares</div>
          <div class="grid-2">
            <div><label class="field-label">+ Extra Shares</label><input name="addShares" type="number" step="any" min="0" placeholder="0" class="tabular" /></div>
            <div><label class="field-label">New Buy Price (${hCurr})</label><input name="addPrice" type="number" step="any" min="0" value="${h.currentPrice}" class="tabular" /></div>
          </div>
          <div><label class="field-label">Deduct From</label><select name="addAcc">${accOptionsHtml('brokerage', true, true, true)}</select></div>
        </div>
      `, (fd) => {
        const newCurr = (fd.get('currency') || hCurr).trim().toUpperCase();
        let shares = parseFloat(fd.get('shares')) || h.shares, buyPrice = parseFloat(fd.get('buyPrice')) || h.buyPrice;
        const currentPrice = parseFloat(fd.get('currentPrice')) || h.currentPrice;
        const addShares = parseFloat(fd.get('addShares')) || 0, addPrice = parseFloat(fd.get('addPrice')) || currentPrice;
        if (addShares > 0) {
          const totalCost = shares * buyPrice + addShares * addPrice;
          shares = Number((shares + addShares).toFixed(4)); buyPrice = Number((totalCost / shares).toFixed(4));
          const addCostBase = C.convertAssetToBaseMinor(addShares * addPrice, newCurr, c, buildEffectiveAssetRates());
          const addAcc = fd.get('addAcc');
          adjustAccountBalance(addAcc, -addCostBase);
          logTransaction({ label: `Added ${addShares} ${h.symbol}`, amountMinor: addCostBase, category: 'Investments', account: addAcc === 'external' ? 'brokerage' : addAcc, type: 'investment', dateISO: C.todayISO(), skipAccountAdjust: true });
        }
        h.currency = newCurr; h.shares = shares; h.buyPrice = buyPrice; h.currentPrice = currentPrice;
        showToast(`Updated ${h.symbol}`, false);
      }, 'Save Position');
    }));

    document.querySelectorAll('.sell-hold-btn').forEach((btn) => btn.addEventListener('click', () => {
      const h = state.holdings.find((x) => x.id === btn.dataset.sellHold); if (!h) return;
      const hCurr = h.currency || c;
      openEditModal(`Sell ${h.symbol}`, `
        <div class="text-xs text-muted">Holding <strong class="tabular">${h.shares} units</strong> • Avg buy: ${hCurr} ${Number(h.buyPrice).toFixed(2)}</div>
        <div class="grid-3">
          <button type="button" data-pct="0.25" class="btn-secondary sell-pct-btn">25%</button>
          <button type="button" data-pct="0.5" class="btn-secondary sell-pct-btn">50%</button>
          <button type="button" data-pct="1" class="btn-secondary sell-pct-btn">100%</button>
        </div>
        <div class="grid-2">
          <div><label class="field-label">Units to Sell</label><input id="sell-shares-in" name="sellShares" type="number" step="any" min="0.0001" max="${h.shares}" value="${h.shares}" class="tabular fw-bold" required /></div>
          <div><label class="field-label">Sale Price (${hCurr})</label><input id="sell-price-in" name="sellPrice" type="number" step="any" min="0.0001" value="${h.currentPrice}" class="tabular fw-bold" required /></div>
        </div>
        <div id="sell-live-preview" class="tag-chip tag-accent" style="width:100%; border-radius:12px; padding:10px 12px; display:block;"></div>
        <div><label class="field-label">Deposit Proceeds Into</label><select name="destAcc">${accOptionsHtml('brokerage', false, true, true)}</select></div>
      `, (fd) => {
        const sellShares = Math.min(h.shares, parseFloat(fd.get('sellShares')) || 0), sellPrice = parseFloat(fd.get('sellPrice')) || h.currentPrice, destAcc = fd.get('destAcc');
        if (sellShares <= 0 || sellPrice <= 0) return;
        const proceedsMinor = C.convertAssetToBaseMinor(sellShares * sellPrice, hCurr, c, buildEffectiveAssetRates());
        h.shares = Number((h.shares - sellShares).toFixed(4));
        if (h.shares <= 0.00001) state.holdings = state.holdings.filter((x) => x.id !== h.id);
        adjustAccountBalance(destAcc, proceedsMinor);
        logTransaction({ label: `Sold ${sellShares} ${h.symbol} @ ${hCurr} ${sellPrice}`, amountMinor: proceedsMinor, category: 'Investments', account: destAcc, type: 'income', dateISO: C.todayISO(), skipAccountAdjust: true });
      }, 'Confirm Sale & Deposit Proceeds');
      const updateSellPreview = () => {
        const sh = parseFloat(document.getElementById('sell-shares-in').value) || 0, pr = parseFloat(document.getElementById('sell-price-in').value) || 0;
        const totalProceeds = C.convertAssetToBaseMinor(sh * pr, hCurr, c, buildEffectiveAssetRates());
        const pl = totalProceeds - C.convertAssetToBaseMinor(sh * h.buyPrice, hCurr, c, buildEffectiveAssetRates());
        document.getElementById('sell-live-preview').innerHTML = `<div>Proceeds: <strong class="tabular">${C.formatMoney(totalProceeds, c)}</strong></div><div>Realized P&L: <strong class="tabular ${pl >= 0 ? 'text-accent' : 'text-rose'}">${pl >= 0 ? '+' : ''}${C.formatMoney(pl, c)}</strong></div>`;
      };
      updateSellPreview();
      document.getElementById('sell-shares-in').addEventListener('input', updateSellPreview);
      document.getElementById('sell-price-in').addEventListener('input', updateSellPreview);
      editForm.querySelectorAll('.sell-pct-btn').forEach((pb) => pb.addEventListener('click', () => { document.getElementById('sell-shares-in').value = Number((h.shares * parseFloat(pb.dataset.pct)).toFixed(4)); updateSellPreview(); }));
    }));

    // Net Worth Constituents inside Wealth & Zakat
    const nwContainer = document.getElementById('wealth-nw-breakdown');
    if (nwContainer) {
      nwContainer.innerHTML = renderNetWorthHtml(computeNetWorthBreakdown(c), c);
      wireNetWorthRowClicks(nwContainer, false);
    }

    // Live Gold Rates Strip (24K, 22K, 21K, 18K) & Gold Vault Totals (Cost / Value / P&L)
    const per24 = Number(state.gold24PricePerGram) || C.fromMinor(C.scaleMinorFromQar(437, c), c);
    document.getElementById('gold-rate-status').textContent = state.lastGoldSyncAt || 'Live market rate — tap Set if your local souq price differs';
    document.getElementById('gold-24k-live').textContent = `${C.formatMoney(C.toMinor(per24, c), c)}/g`;
    document.getElementById('gold-22k-live').textContent = `${C.formatMoney(C.toMinor(per24 * (22 / 24), c), c)}/g`;
    document.getElementById('gold-21k-live').textContent = `${C.formatMoney(C.toMinor(per24 * (21 / 24), c), c)}/g`;
    document.getElementById('gold-18k-live').textContent = `${C.formatMoney(C.toMinor(per24 * (18 / 24), c), c)}/g`;

    const getGoldCostMinor = (g) => (typeof g.investedMinor === 'number' && g.investedMinor >= 0) ? g.investedMinor : getGoldLotValueMinor(g, c);
    const totalGoldGrams = state.goldLots.reduce((s, g) => s + (Number(g.grams) || 0), 0);
    const totalGoldCostMinor = state.goldLots.reduce((s, g) => s + getGoldCostMinor(g), 0);
    const totalGoldValueMinor = state.goldLots.reduce((s, g) => s + getGoldLotValueMinor(g, c), 0);
    const goldPlMinor = totalGoldValueMinor - totalGoldCostMinor;
    const goldPlPct = totalGoldCostMinor > 0 ? ((goldPlMinor / totalGoldCostMinor) * 100).toFixed(2) : '0.00';
    const goldUp = goldPlMinor >= 0;

    document.getElementById('gold-total-invested').textContent = C.formatMoney(totalGoldCostMinor, c);
    document.getElementById('gold-total-grams').textContent = `• ${totalGoldGrams.toFixed(1)}g (${state.goldLots.length})`;
    document.getElementById('gold-rate-summary').textContent = `${C.formatMoney(C.toMinor(per24, c), c)}/g`;
    document.getElementById('gold-market-value').textContent = C.formatMoney(totalGoldValueMinor, c);
    const goldPlEl = document.getElementById('gold-total-pl');
    goldPlEl.textContent = `${goldUp ? '+' : ''}${C.formatMoney(goldPlMinor, c)} (${goldUp ? '+' : ''}${goldPlPct}%)`;
    goldPlEl.className = `sensitive tabular fw-extra ${goldUp ? 'text-accent' : 'text-rose'}`;

    // Gold Lots
    document.getElementById('gold-lots-grid').innerHTML = state.goldLots.length ? state.goldLots.map((g) => {
      const curVal = getGoldLotValueMinor(g, c);
      const costVal = getGoldCostMinor(g);
      const lotPl = curVal - costVal;
      const lotPct = costVal > 0 ? ((lotPl / costVal) * 100).toFixed(1) : '0.0';
      const lotUp = lotPl >= 0;
      return `<div class="card-surface flex-between">
        <div>
          <div class="flex-row" style="gap:6px;"><span class="tag-chip tag-gold">${g.karat}K</span><span class="text-xxs text-muted">${g.grams}g • ${g.usage === 'jewelry' ? 'Personal Jewelry' : 'Investment Bullion'}</span></div>
          <div class="fw-bold" style="font-size:14px; margin-top:6px;">${escapeHtml(g.label)}</div>
          <div class="sensitive tabular text-gold fw-extra" style="font-size:17px; margin-top:4px;">${C.formatMoney(curVal, c)}</div>
          <div class="text-xxs text-muted tabular" style="margin-top:2px;">Paid: ${C.formatMoney(costVal, c)} • <span class="fw-bold ${lotUp ? 'text-accent' : 'text-rose'}">${lotUp ? '+' : ''}${C.formatMoney(lotPl, c)} (${lotUp ? '+' : ''}${lotPct}%)</span></div>
        </div>
        <div class="flex-row">
          <button type="button" data-sell-gold="${g.id}" class="sell-gold-btn btn-danger-soft">Sell</button>
          <button type="button" data-edit-gold="${g.id}" aria-label="Edit gold lot" class="edit-gold-btn icon-btn">${C.icon('pencil', 14)}</button>
          <button type="button" data-del-gold="${g.id}" aria-label="Delete gold lot" class="del-gold-btn icon-btn">${C.icon('trash', 14)}</button>
        </div>
      </div>`;
    }).join('') : '<div class="card-surface text-xs text-muted">No gold lots yet. Tap + Add Gold above.</div>';

    document.querySelectorAll('.sell-gold-btn').forEach((btn) => btn.addEventListener('click', () => {
      const g = state.goldLots.find((x) => x.id === btn.dataset.sellGold); if (!g) return;
      openEditModal(`Sell Gold • ${g.label}`, `
        <div class="text-xs text-muted">Available: <strong>${g.grams}g (${g.karat}K)</strong> • Current Value: ${C.formatMoney(getGoldLotValueMinor(g, c), c)}</div>
        <div class="grid-2"><button type="button" data-gpct="0.5" class="btn-secondary sell-gpct-btn">Sell 50%</button><button type="button" data-gpct="1" class="btn-secondary sell-gpct-btn">Sell All (${g.grams}g)</button></div>
        <div><label class="field-label">Grams to Sell</label><input id="sell-gold-grams-in" name="grams" type="number" step="0.1" min="0.1" max="${g.grams}" value="${g.grams}" class="tabular" required /></div>
        <div><label class="field-label">Deposit Proceeds Into</label><select name="destAcc">${accOptionsHtml('savings', false, true)}</select></div>
      `, (fd) => {
        const origGrams = g.grams;
        const sellG = Math.min(origGrams, parseFloat(fd.get('grams')) || 0), destAcc = fd.get('destAcc');
        if (sellG <= 0) return;
        const proceedsMinor = getGoldLotValueMinor({ karat: g.karat, grams: sellG }, c);
        if (typeof g.investedMinor === 'number' && origGrams > 0) {
          g.investedMinor = Math.round(g.investedMinor * ((origGrams - sellG) / origGrams));
        }
        g.grams = Number((origGrams - sellG).toFixed(2));
        if (g.grams <= 0) state.goldLots = state.goldLots.filter((x) => x.id !== g.id);
        adjustAccountBalance(destAcc, proceedsMinor);
        logTransaction({ label: `Sold ${sellG}g ${g.karat}K Gold`, amountMinor: proceedsMinor, category: 'Investments', account: destAcc, type: 'income', dateISO: C.todayISO(), skipAccountAdjust: true });
      }, 'Confirm Gold Sale');
      editForm.querySelectorAll('.sell-gpct-btn').forEach((pb) => pb.addEventListener('click', () => { document.getElementById('sell-gold-grams-in').value = Number((g.grams * parseFloat(pb.dataset.gpct)).toFixed(2)); }));
    }));
    document.querySelectorAll('.edit-gold-btn').forEach((btn) => btn.addEventListener('click', () => {
      const g = state.goldLots.find((x) => x.id === btn.dataset.editGold); if (!g) return;
      const curCost = C.fromMinor(getGoldCostMinor(g), c);
      openEditModal('Edit Gold Lot', `
        <div><label class="field-label">Label</label><input name="label" value="${escapeHtml(g.label)}" required /></div>
        <div class="grid-3">
          <div><label class="field-label">Karat</label><select name="karat"><option value="24" ${g.karat === 24 ? 'selected' : ''}>24K</option><option value="22" ${g.karat === 22 ? 'selected' : ''}>22K</option><option value="21" ${g.karat === 21 ? 'selected' : ''}>21K</option><option value="18" ${g.karat === 18 ? 'selected' : ''}>18K</option></select></div>
          <div><label class="field-label">Weight (g)</label><input name="grams" type="number" step="0.1" min="0.1" value="${g.grams}" class="tabular" required /></div>
          <div><label class="field-label">Paid / Cost (${c})</label><input name="cost" type="number" step="any" min="0" value="${curCost}" class="tabular" required /></div>
        </div>
        <div><label class="field-label">Usage</label><select name="usage"><option value="investment" ${g.usage === 'investment' ? 'selected' : ''}>Investment / Bullion</option><option value="jewelry" ${g.usage === 'jewelry' ? 'selected' : ''}>Personal Worn Jewelry</option></select></div>
      `, (fd) => {
        g.label = (fd.get('label') || '').trim() || g.label; g.karat = Number(fd.get('karat')) || 24;
        g.grams = parseFloat(fd.get('grams')) || g.grams; g.usage = fd.get('usage') || 'investment';
        const newCost = parseFloat(fd.get('cost'));
        if (newCost >= 0) g.investedMinor = C.toMinor(newCost, c);
        showToast(`Updated "${g.label}"`, false);
      });
    }));
    document.querySelectorAll('.del-gold-btn').forEach((btn) => btn.addEventListener('click', () => { state.goldLots = state.goldLots.filter((x) => x.id !== btn.dataset.delGold); renderAll(); showToast('Deleted gold lot', false); }));

    // Zakat
    const z = C.computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor);
    document.getElementById('zakat-status-pill').textContent = z.aboveNisab ? 'Above Nisab' : 'Below Nisab';
    document.getElementById('zakat-status-pill').className = `tag-chip ${z.aboveNisab ? 'tag-gold' : ''}`;
    document.getElementById('zakat-nisab-desc').textContent = z.nisabBasis === 'silver' ? 'Silver (612.36g)' : 'Gold (85.00g)';
    document.getElementById('nisab-silver-btn').classList.toggle('active', z.nisabBasis === 'silver');
    document.getElementById('nisab-gold-btn').classList.toggle('active', z.nisabBasis === 'gold');
    const zkStockDesc = document.getElementById('zakat-stock-method-desc');
    if (zkStockDesc) zkStockDesc.textContent = z.stockMethod === 'long_term' ? 'Long-Term / Dividend (25% proxy)' : 'Active Trading (100% of value)';
    const zkFullBtn = document.getElementById('zakat-stock-full-btn');
    const zkLtBtn = document.getElementById('zakat-stock-lt-btn');
    if (zkFullBtn) zkFullBtn.classList.toggle('active', z.stockMethod !== 'long_term');
    if (zkLtBtn) zkLtBtn.classList.toggle('active', z.stockMethod === 'long_term');
    document.getElementById('hawl-start-input').value = z.hawlStart;
    document.getElementById('zakat-hawl-days').textContent = `${z.elapsedDays} / 354 lunar days (${z.hawlDaysRemaining} left)`;
    document.getElementById('zakat-hawl-sub').textContent = `Hawl started ${C.fmtShort(z.hawlStart)} • ${z.hawlDaysRemaining === 0 ? 'Hawl complete!' : `${z.hawlDaysRemaining} days until due`}`;

    document.querySelectorAll('[data-madhhab]').forEach((b) => {
      const on = b.dataset.madhhab === z.madhhab;
      b.style.borderColor = on ? 'var(--accent)' : ''; b.style.background = on ? 'var(--accent-soft)' : ''; b.style.color = on ? 'var(--accent-bright)' : '';
    });
    document.getElementById('zakat-eligible-val').textContent = C.formatMoney(z.netZakatable, c);
    document.getElementById('zakat-nisab-val').textContent = C.formatMoney(z.nisabMinor, c);
    document.getElementById('zakat-due-val').textContent = C.formatMoney(z.remainingDue, c);
    document.getElementById('zakat-rule-note').textContent = z.ruleNote;
    const zkNudge = document.getElementById('zakat-assets-nudge');
    const zkNudgeTxt = document.getElementById('zakat-assets-nudge-text');
    if (zkNudge && zkNudgeTxt) {
      const stale = z.staleZakatableAssets || [];
      if (stale.length > 0) {
        zkNudgeTxt.textContent = `Zakat due in ${z.hawlDaysRemaining} day${z.hawlDaysRemaining === 1 ? '' : 's'} — review & update values for ${stale.length} zakatable asset${stale.length === 1 ? '' : 's'}.`;
        zkNudge.classList.remove('hidden');
      } else {
        zkNudge.classList.add('hidden');
      }
    }

    const breakdownPanel = document.getElementById('zakat-breakdown-panel');
    breakdownPanel.classList.toggle('hidden', !state.showZakatBreakdown);
    document.getElementById('zakat-breakdown-toggle-label').textContent = state.showZakatBreakdown ? 'Hide Zakatable Assets Breakdown' : 'Show Zakatable Assets Breakdown (Countercheck)';
    breakdownPanel.innerHTML = `
      <div class="flex-between"><span>Cash & Bank Accounts</span><strong class="sensitive tabular">+ ${C.formatMoney(z.cashMinor, c)}</strong></div>
      <div class="flex-between"><span>Stocks, ETFs, Funds & Sukuk (${z.stockMethod === 'long_term' ? '25% long-term' : '100%'})</span><strong class="sensitive tabular">+ ${C.formatMoney(z.stocksMinor, c)}</strong></div>
      <div class="flex-between"><span>Taxable Gold (${z.madhhab === 'hanafi' ? 'Bullion + Jewelry' : 'Bullion only — Jewelry exempt'})</span><strong class="sensitive tabular">+ ${C.formatMoney(z.taxableGoldMinor, c)}</strong></div>
      ${z.madhhab !== 'hanafi' && z.goldJewelryMinor > 0 ? `<div class="flex-between text-muted"><span>Exempt Personal Gold Jewelry</span><span class="sensitive tabular">${C.formatMoney(z.goldJewelryMinor, c)} (exempt)</span></div>` : ''}
      ${z.otherAssetsZakatableMinor > 0 ? `<div class="flex-between"><span>Zakatable Other Assets (Property / Deposits)</span><strong class="sensitive tabular">+ ${C.formatMoney(z.otherAssetsZakatableMinor, c)}</strong></div>` : ''}
      <div class="flex-between"><span>Recoverable Loans Given</span><strong class="sensitive tabular">+ ${C.formatMoney(z.loansGivenMinor, c)}</strong></div>
      <div class="flex-between text-rose"><span>Less: Credit Card & Loans Owed</span><strong class="sensitive tabular">- ${C.formatMoney(z.totalDebtsDeducted, c)}</strong></div>
      <div class="flex-between divider-top"><span>Gross 2.5% Zakat</span><strong class="sensitive tabular">${C.formatMoney(z.totalZakatDue, c)}</strong></div>
      <div class="flex-between text-accent"><span>Already Paid This Cycle</span><strong class="sensitive tabular">- ${C.formatMoney(z.paidMinor, c)}</strong></div>
    `;

    document.getElementById('zakat-history-list').innerHTML = state.zakatPayments.map((zp) => `
      <div class="card-elevated flex-between" style="padding:10px 14px;">
        <div><div class="text-xs fw-bold">${escapeHtml(zp.note)}</div><div class="text-xxs text-muted">${zp.date} • Paid from ${escapeHtml(accountLabel(zp.account))}</div></div>
        <div class="flex-row">
          <span class="sensitive tabular text-xs fw-bold text-accent">${C.formatMoney(zp.amountMinor, c)}</span>
          <button type="button" data-del-zp="${zp.id}" aria-label="Delete zakat payment" class="del-zp-btn icon-btn">${C.icon('trash', 13)}</button>
        </div>
      </div>`).join('');
    document.querySelectorAll('.del-zp-btn').forEach((btn) => btn.addEventListener('click', () => {
      const idx = state.zakatPayments.findIndex((x) => x.id === btn.dataset.delZp);
      if (idx === -1) return;
      const [removed] = state.zakatPayments.splice(idx, 1);
      adjustAccountBalance(removed.account, removed.amountMinor);
      renderAll(); showToast('Removed Zakat payment & restored account balance', false);
    }));
  }

  // --- VIEW 4: SETTINGS RENDER ---
  function renderSettings() {
    updateSettingsMenuMeta();
    const c = state.currency;
    const catsList = document.getElementById('settings-cats-list');
    catsList.innerHTML = state.categories.map((cat) => `
      <div class="card-elevated flex-between" style="padding:9px 12px;">
        <span class="text-xs fw-bold">${escapeHtml(cat.icon)} ${escapeHtml(cat.name)} <span class="text-muted">• ${cat.budgetMinor > 0 ? C.formatMoney(cat.budgetMinor, c) : 'System'}</span></span>
        <div class="flex-row">
          <button type="button" data-edit-cat="${cat.id}" class="edit-cat-btn icon-btn" aria-label="Edit category">${C.icon('pencil', 13)}</button>
          ${cat.isSystem ? '' : `<button type="button" data-del-cat="${cat.id}" class="del-cat-btn icon-btn" aria-label="Delete category">${C.icon('trash', 13)}</button>`}
        </div>
      </div>`).join('');
    catsList.querySelectorAll('.edit-cat-btn').forEach((b) => b.addEventListener('click', () => {
      const cat = state.categories.find((x) => x.id === b.dataset.editCat); if (!cat) return;
      openEditModal('Edit Category', `
        <div style="display:grid; grid-template-columns:minmax(0, 110px) minmax(0, 1fr); gap:12px;"><div><label class="field-label">Emoji</label><input name="icon" value="${escapeHtml(cat.icon)}" maxlength="4" style="text-align:center;" required /></div><div><label class="field-label">Color</label><input name="color" type="color" value="${cat.color || '#10B981'}" /></div></div>
        <div><label class="field-label">Category Name</label><input name="name" value="${escapeHtml(cat.name)}" required /></div>
        <div><label class="field-label">Monthly Budget (${c})</label><input name="budget" type="number" step="any" min="0" value="${C.fromMinor(cat.budgetMinor, c)}" class="tabular" required /></div>
      `, (fd) => {
        const oldName = cat.name;
        cat.icon = fd.get('icon') || cat.icon; cat.color = fd.get('color') || cat.color;
        cat.name = (fd.get('name') || '').trim() || oldName; cat.budgetMinor = C.toMinor(parseFloat(fd.get('budget')) || 0, c);
        state.transactions.forEach((t) => { if (t.category === oldName) t.category = cat.name; });
        state.shortcuts.forEach((sc) => { if (sc.cat === oldName) sc.cat = cat.name; });
        showToast(`Updated "${cat.name}"`, false);
      });
    }));
    catsList.querySelectorAll('.del-cat-btn').forEach((b) => b.addEventListener('click', () => { state.categories = state.categories.filter((x) => x.id !== b.dataset.delCat); renderAll(); showToast('Deleted category', false); }));

    const pillsList = document.getElementById('settings-pills-list');
    pillsList.innerHTML = state.shortcuts.map((sc) => `
      <div class="card-elevated flex-between" style="padding:9px 12px;">
        <span class="text-xs fw-bold">${escapeHtml(sc.icon)} ${escapeHtml(sc.label)} <span class="text-accent tabular">• ${C.formatMoney(sc.amountMinor, c)}</span></span>
        <div class="flex-row">
          <button type="button" data-edit-pill="${sc.id}" class="edit-pill-btn icon-btn" aria-label="Edit shortcut">${C.icon('pencil', 13)}</button>
          <button type="button" data-del-pill="${sc.id}" class="del-pill-btn icon-btn" aria-label="Delete shortcut">${C.icon('trash', 13)}</button>
        </div>
      </div>`).join('');
    pillsList.querySelectorAll('.edit-pill-btn').forEach((b) => b.addEventListener('click', () => {
      const sc = state.shortcuts.find((x) => x.id === b.dataset.editPill); if (!sc) return;
      const catOpts = state.categories.map((k) => `<option value="${escapeHtml(k.name)}" ${k.name === sc.cat ? 'selected' : ''}>${escapeHtml(k.icon)} ${escapeHtml(k.name)}</option>`).join('');
      openEditModal('Edit 1-Tap Shortcut', `
        <div class="grid-2"><div><label class="field-label">Emoji</label><input name="icon" value="${escapeHtml(sc.icon)}" required /></div><div><label class="field-label">Amount (${c})</label><input name="amount" type="number" step="any" min="0.01" value="${C.fromMinor(sc.amountMinor, c)}" class="tabular" required /></div></div>
        <div><label class="field-label">Label</label><input name="label" value="${escapeHtml(sc.label)}" required /></div>
        <div class="grid-2"><div><label class="field-label">Category</label><select name="cat">${catOpts}</select></div><div><label class="field-label">Account</label><select name="account">${accOptionsHtml(sc.account)}</select></div></div>
      `, (fd) => {
        sc.icon = fd.get('icon') || sc.icon; sc.label = (fd.get('label') || '').trim() || sc.label;
        sc.amountMinor = C.toMinor(parseFloat(fd.get('amount')) || 1, c); sc.cat = fd.get('cat'); sc.account = fd.get('account');
        showToast(`Updated "${sc.label}"`, false);
      });
    }));
    pillsList.querySelectorAll('.del-pill-btn').forEach((b) => b.addEventListener('click', () => { state.shortcuts = state.shortcuts.filter((x) => x.id !== b.dataset.delPill); renderAll(); showToast('Removed shortcut', false); }));

    document.getElementById('feature-toggles-list').innerHTML = C.MODULE_META.map((item) => {
      const on = Boolean(state.modules[item.key]);
      return `<div class="tx-row">
        <div><div class="fw-bold" style="font-size:13.5px;">${escapeHtml(item.title)}</div><div class="text-xs text-muted">${escapeHtml(item.desc)}</div></div>
        <button type="button" data-mod-key="${item.key}" aria-pressed="${on}" class="mod-toggle-btn toggle-track ${on ? 'on' : ''}"><span class="toggle-thumb"></span></button>
      </div>`;
    }).join('');
    document.querySelectorAll('.mod-toggle-btn').forEach((btn) => btn.addEventListener('click', () => {
      const k = btn.dataset.modKey;
      state.modules[k] = !state.modules[k]; applyModuleVisibility(); renderAll();
      showToast(`${C.MODULE_META.find((x) => x.key === k).title} ${state.modules[k] ? 'enabled' : 'hidden'}`, false);
    }));

    // Security & Backup Vault UI sync
    const hasPin = Boolean(state.pinHash);
    const hasBio = Boolean(state.biometricCredId);
    const lockActive = hasPin || hasBio;
    document.getElementById('lock-now-btn').classList.toggle('hidden', !lockActive);
    document.getElementById('remove-pin-btn').classList.toggle('hidden', !lockActive);
    document.getElementById('auto-lock-row').classList.toggle('hidden', !lockActive);
    document.getElementById('auto-lock-select').value = state.autoLockMode || 'hide';
    document.getElementById('fx-live-status').textContent = state.liveFxUsd ? 'Live FX active' : 'Default offline rates';
    document.getElementById('setup-pin-btn').textContent = hasPin ? 'Change PIN' : 'Set 4–6 Digit PIN';
    document.getElementById('toggle-bio-btn').textContent = hasBio ? 'Disable Biometrics' : 'Enable FaceID / Fingerprint';
    document.getElementById('security-status-sub').textContent = hasPin && hasBio
      ? 'App Lock Active: PIN + Biometric unlock enabled.'
      : (hasPin ? 'App Lock Active: PIN unlock enabled (add Biometrics for 1-tap unlock).'
      : (hasBio ? 'App Lock Active: Biometric unlock enabled.'
      : 'Protect your finances with a 4–6 digit PIN and FaceID / TouchID / Fingerprint.'));

    const rawPlat = (N.getPlatform && N.getPlatform()) || '';
    const isIosDev = rawPlat === 'ios' || rawPlat === 'ios-web';
    const isAndroidDev = rawPlat === 'android' || rawPlat === 'android-web';
    const plat = isIosDev ? 'ios' : (isAndroidDev ? 'android' : (state.backupPlatform || 'all'));
    document.getElementById('backup-plat-tabs').classList.toggle('hidden', isIosDev || isAndroidDev);
    document.querySelectorAll('[data-plat]').forEach((b) => b.classList.toggle('active', b.dataset.plat === plat));
    document.getElementById('backup-card-ios').classList.toggle('hidden', plat !== 'all' && plat !== 'ios');
    document.getElementById('backup-card-android').classList.toggle('hidden', plat !== 'all' && plat !== 'android');
    const isNativeIos = rawPlat === 'ios' && Boolean(window.MizanNativeCloud);
    const isNativeAnd = rawPlat === 'android' && Boolean(window.MizanNativeCloud);
    document.getElementById('icloud-sync-sub').textContent = state.icloudSyncedAt
      ? `Last iCloud backup: ${state.icloudSyncedAt}`
      : (isNativeIos ? 'Auto-saves silently to iPhone iCloud-backed Documents' : 'Saves encrypted .mizan backup cleanly (no popup)');
    document.getElementById('gdrive-sync-sub').textContent = state.gdriveSyncedAt
      ? `Last Google backup: ${state.gdriveSyncedAt}`
      : (isNativeAnd ? 'Auto-saves quietly to MizanWealth Documents' : 'Saves encrypted .mizan backup cleanly (no popup)');
  }

  // --- Command Palette & Native Calculator Keypad 2-Tap Sheet ---
  const quickModal = document.getElementById('quick-add-modal');
  const nlpInput = document.getElementById('nlp-input');
  let kpExpr = '';
  let kpAccountUserPicked = false;
  let kpEntryKind = 'expense';
  let kpIncomeType = 'salary';
  let kpCurrency = state.currency;

  function setKpTyping(isTyping) {
    const formEl = document.getElementById('nlp-form');
    if (formEl) formEl.classList.toggle('kp-typing', Boolean(isTyping));
    updateVisualViewportVar();
  }

  function evalKpExpr(rawExpr) {
    const clean = String(rawExpr || '').replace(/[^0-9.+\-*/]/g, '').replace(/[+\-*/.]+$/, '');
    if (!clean) return 0;
    const tokens = clean.match(/\d+(?:\.\d+)?|[+\-*/]/g);
    if (!tokens || !tokens.length) return 0;
    const vals = [parseFloat(tokens[0]) || 0];
    const ops = [];
    for (let i = 1; i < tokens.length; i += 2) {
      const op = tokens[i], rhs = parseFloat(tokens[i + 1]);
      if (!Number.isFinite(rhs)) break;
      if (op === '*' || op === '/') {
        const lhs = vals.pop();
        vals.push(op === '*' ? lhs * rhs : (rhs === 0 ? lhs : lhs / rhs));
      } else {
        ops.push(op);
        vals.push(rhs);
      }
    }
    let total = vals[0] || 0;
    for (let i = 0; i < ops.length; i++) {
      total = ops[i] === '+' ? total + vals[i + 1] : total - vals[i + 1];
    }
    return Number.isFinite(total) && total > 0 ? Number(total.toFixed(4)) : 0;
  }

  const INCOME_TYPES = [
    { id: 'salary', name: 'Monthly Salary', icon: '💼', color: '#10B981', hint: 'Sets monthly budget & payday' },
    { id: 'commission', name: 'Commission', icon: '🎯', color: '#38BDF8', hint: 'Sales commission or incentive' },
    { id: 'bonus', name: 'Bonus', icon: '🎁', color: '#F59E0B', hint: 'Performance bonus or overtime' },
    { id: 'other', name: 'Freelance & Other', icon: '💵', color: '#A78BFA', hint: 'Dividend, freelance or refund' }
  ];

  function renderKpCategoryStrip() {
    const strip = document.getElementById('kp-cat-strip');
    const sel = document.getElementById('nlp-category');
    if (!strip || !sel) return;

    if (kpEntryKind === 'income') {
      strip.innerHTML = INCOME_TYPES.map((item) => {
        const active = item.id === kpIncomeType;
        return `<button type="button" class="kp-cat-chip ${active ? 'active' : ''}" data-kp-inc="${item.id}" role="option" aria-selected="${active}">
          <span class="kp-cat-circle" style="background:${item.color}22; border-color:${active ? 'var(--accent-bright)' : 'transparent'};">${item.icon}</span>
          <span class="kp-cat-name">${escapeHtml(item.name)}</span>
        </button>`;
      }).join('');
      strip.querySelectorAll('[data-kp-inc]').forEach((btn) => btn.addEventListener('click', () => {
        kpIncomeType = btn.dataset.kpInc;
        const meta = INCOME_TYPES.find((x) => x.id === kpIncomeType) || INCOME_TYPES[0];
        if (!nlpInput.value.trim() || INCOME_TYPES.some((x) => x.name === nlpInput.value.trim())) {
          nlpInput.value = meta.name;
        }
        if (kpIncomeType === 'salary' && !kpExpr && state.salaryAmountMinor > 0) {
          kpExpr = String(C.fromMinor(state.salaryAmountMinor, state.currency));
        }
        N.haptic('light');
        renderKpCategoryStrip();
        refreshKpUI();
      }));
      return;
    }

    const expCats = state.categories.filter((k) => !k.isSystem);
    const activeCat = sel.value || (expCats[0] && expCats[0].name) || '';
    if (!sel.value && activeCat) sel.value = activeCat;
    strip.innerHTML = expCats.map((k) => {
      const active = k.name === activeCat;
      return `<button type="button" class="kp-cat-chip ${active ? 'active' : ''}" data-kp-cat="${escapeHtml(k.name)}" role="option" aria-selected="${active}">
        <span class="kp-cat-circle" style="background:${k.color}22; border-color:${active ? 'var(--accent-bright)' : 'transparent'};">${escapeHtml(k.icon)}</span>
        <span class="kp-cat-name">${escapeHtml(k.name)}</span>
      </button>`;
    }).join('') + `<button type="button" id="kp-edit-cats-btn" class="kp-cat-chip" aria-label="Edit categories">
      <span class="kp-cat-circle" style="background:rgba(255,255,255,0.06); border:1.5px dashed var(--border-strong); color:var(--accent-bright); font-size:20px; font-weight:700;">+</span>
      <span class="kp-cat-name" style="color:var(--accent-bright);">Edit</span>
    </button>`;
    strip.querySelectorAll('[data-kp-cat]').forEach((btn) => btn.addEventListener('click', () => {
      sel.value = btn.dataset.kpCat;
      if (!kpAccountUserPicked) {
        const hitRule = Object.values(state.merchantRules || {}).find((r) => r.category === sel.value && r.account && state.accounts[r.account]);
        if (hitRule) document.getElementById('nlp-account').value = hitRule.account;
      }
      N.haptic('light');
      renderKpCategoryStrip();
    }));
    const editCatsBtn = document.getElementById('kp-edit-cats-btn');
    if (editCatsBtn) editCatsBtn.addEventListener('click', () => {
      N.haptic('light');
      closeQuickAdd();
      setActiveView('settings');
      openSettingsPage('categories');
      renderAll();
    });
  }

  function populateKpCurrencySelect() {
    const sel = document.getElementById('kp-curr-select');
    if (!sel) return;
    const customRemitCurrs = Object.values(state.accounts).filter((a) => isRemitAccount(a) && a.remitCurrency).map((a) => a.remitCurrency);
    const ordered = Array.from(new Set([
      state.currency,
      ...(state.modules.homeWallet && state.remitCurrency ? [state.remitCurrency] : []),
      ...customRemitCurrs,
      'USD',
      ...C.ALL_BILL_CURRENCIES
    ]));
    sel.innerHTML = ordered.map((code) => `<option value="${code}">${code}</option>`).join('');
    sel.value = ordered.includes(kpCurrency) ? kpCurrency : state.currency;
  }

  function refreshKpUI() {
    const valEl = document.getElementById('kp-amount-display');
    const exprEl = document.getElementById('kp-expr-display');
    if (valEl && valEl.dataset.lastExpr !== kpExpr) {
      valEl.dataset.lastExpr = kpExpr;
      valEl.classList.remove('kp-tick');
      void valEl.offsetWidth;
      valEl.classList.add('kp-tick');
    }
    const currSel = document.getElementById('kp-curr-select');
    const subBtn = document.getElementById('nlp-submit-btn');
    const chipsBox = document.getElementById('nlp-preview-chips');
    if (!valEl) return;

    const evaluated = evalKpExpr(kpExpr);
    const hasOp = /[+\-*/]/.test(kpExpr);
    const dec = C.getDecimals(kpCurrency || state.currency);
    if (!kpExpr) {
      valEl.textContent = (0).toFixed(dec);
    } else if (hasOp) {
      valEl.textContent = evaluated > 0 ? evaluated.toLocaleString('en-US', { maximumFractionDigits: dec }) : '0';
    } else {
      valEl.textContent = kpExpr;
    }
    if (exprEl) {
      exprEl.textContent = hasOp
        ? `${kpExpr.replace(/\*/g, '×').replace(/\//g, '÷')} = ${evaluated.toLocaleString('en-US', { maximumFractionDigits: dec })}`
        : 'Tap category & digits below';
    }
    if (currSel) { if (!currSel.options.length || !Array.from(currSel.options).some((o) => o.value === kpCurrency)) populateKpCurrencySelect(); currSel.value = kpCurrency; }
    if (subBtn) subBtn.innerHTML = `${C.icon('check', 16)} <span>${kpEntryKind === 'income' ? 'Save Income' : 'Save Expense'}</span>`;
    if (exprEl && !hasOp) {
      if (kpEntryKind === 'income') {
        const im = INCOME_TYPES.find((x) => x.id === kpIncomeType) || INCOME_TYPES[0];
        exprEl.textContent = im.hint;
      } else {
        exprEl.textContent = 'Tap category & digits below';
      }
    }

    if (chipsBox) {
      const chips = [];
      if (evaluated > 0 && kpCurrency !== state.currency) {
        const baseMinor = C.convertAssetToBaseMinor(evaluated, kpCurrency, state.currency, buildEffectiveAssetRates());
        chips.push(`<span class="tag-chip tag-gold">≈ ${C.formatMoney(baseMinor, state.currency)}</span>`);
      }
      if (kpEntryKind === 'income' && state.salaryAmountMinor > 0 && evaluated !== C.fromMinor(state.salaryAmountMinor, state.currency)) {
        const salNum = C.fromMinor(state.salaryAmountMinor, state.currency);
        chips.push(`<button type="button" id="kp-fill-salary-chip" class="tag-chip tag-accent" style="cursor:pointer;">Use Salary (${C.formatMoney(state.salaryAmountMinor, state.currency)})</button>`);
      }
      chipsBox.innerHTML = chips.join('');
      const fillSalBtn = document.getElementById('kp-fill-salary-chip');
      if (fillSalBtn) fillSalBtn.addEventListener('click', () => {
        kpCurrency = state.currency;
        kpExpr = String(C.fromMinor(state.salaryAmountMinor, state.currency));
        N.haptic('light');
        refreshKpUI();
      });
    }
  }

  function openQuickAdd(mode = 'nlp') {
    document.getElementById('nlp-date').value = C.todayISO();
    kpExpr = '';
    kpCurrency = state.currency;
    kpAccountUserPicked = false;
    nlpInput.value = '';
    setKpTyping(false);
    const morePanel = document.getElementById('kp-more-panel');
    if (morePanel) morePanel.classList.add('hidden');
    const splitPanel = document.getElementById('split-panel');
    if (splitPanel) splitPanel.classList.add('hidden');
    const firstExpCat = state.categories.find((k) => !k.isSystem);
    if (firstExpCat) document.getElementById('nlp-category').value = firstExpCat.name;
    populateKpCurrencySelect();
    renderKpCategoryStrip();
    refreshKpUI();
    const sheetBody = quickModal.querySelector('.sheet-body');
    if (sheetBody) sheetBody.scrollTop = 0;
    quickModal.classList.add('open');
    syncModalBodyLock();
    switchEntryMode(mode);
    const isTouchPhone = (N.isNativeApp && N.isNativeApp()) || window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    if (!isTouchPhone && mode !== 'nlp') {
      setTimeout(() => {
        if (mode === 'sms') document.getElementById('sms-textarea').focus();
        else document.getElementById('cmd-search-input').focus();
      }, 60);
    }
  }
  function closeQuickAdd() { setKpTyping(false); quickModal.classList.remove('open'); syncModalBodyLock(); }
  function switchEntryMode(mode) {
    const isKeypad = mode === 'nlp' || mode === 'income';
    if (isKeypad) {
      kpEntryKind = mode === 'income' ? 'income' : 'expense';
      if (kpEntryKind === 'income') {
        kpIncomeType = 'salary';
        if (!kpExpr && state.salaryAmountMinor > 0) kpExpr = String(C.fromMinor(state.salaryAmountMinor, state.currency));
        if (!nlpInput.value.trim()) nlpInput.value = 'Monthly Salary';
        const accSel = document.getElementById('nlp-account');
        if (accSel && state.accounts[state.salaryAccount]) accSel.value = state.salaryAccount;
      } else {
        if (INCOME_TYPES.some((x) => x.name === nlpInput.value.trim())) nlpInput.value = '';
        if (kpExpr === String(C.fromMinor(state.salaryAmountMinor, state.currency)) && state.salaryAmountMinor > 0) kpExpr = '';
      }
      const splitBtn = document.getElementById('toggle-split-btn');
      if (splitBtn) splitBtn.classList.toggle('hidden', kpEntryKind === 'income');
      const remRow = document.getElementById('remember-merchant-chk') && document.getElementById('remember-merchant-chk').closest('label');
      if (remRow) remRow.classList.toggle('hidden', kpEntryKind === 'income');
      renderKpCategoryStrip();
      refreshKpUI();
    }
    document.getElementById('nlp-form').classList.toggle('hidden', !isKeypad);
    document.getElementById('sms-panel').classList.toggle('hidden', mode !== 'sms');
    document.getElementById('cmd-panel').classList.toggle('hidden', mode !== 'cmd');
    document.getElementById('mode-nlp-btn').classList.toggle('active', mode === 'nlp');
    const mInc = document.getElementById('mode-inc-btn'); if (mInc) mInc.classList.toggle('active', mode === 'income');
    document.getElementById('mode-sms-btn').classList.toggle('active', mode === 'sms');
    const mCmd = document.getElementById('mode-cmd-btn'); if (mCmd) mCmd.classList.toggle('active', mode === 'cmd');
    if (mode === 'cmd') renderCommandsList('');
  }

  function renderCommandsList(query) {
    const q = (query || '').toLowerCase().trim();
    const cmds = [
      { id: 'salary', title: 'Add Salary, Commission or Bonus', sub: 'Income & cycle payday', run: () => openLogSalaryModal() },
      { id: 'transfer', title: 'Transfer, Remit Home or Pay Card', sub: 'Move funds between wallets', run: () => openTransferSheet() },
      { id: 'dash', title: 'Customize Pulse Dashboard', sub: 'Reorder or hide home widgets', run: () => openDashboardCustomizerSheet() },
      { id: 'addAcc', title: 'Add Custom Wallet / Account', sub: 'Create bank, savings, or card', run: () => openAddAccountSheet() },
      { id: 'buyStock', title: 'Buy Stock, ETF, Fund or Crypto', sub: 'Search global catalog', run: () => openBuyHoldingSheet() },
      { id: 'addGold', title: 'Add Physical Gold Lot', sub: '24K/22K/21K/18K vault', run: () => openAddGoldSheet() },
      { id: 'payZakat', title: 'Log Zakat Payment', sub: '4-Madhhab Zakat & Hawl', run: () => openPayZakatSheet() },
      { id: 'theme', title: `Switch to ${state.theme === 'dark' ? 'Light' : 'Dark'} Mode`, sub: 'Appearance', run: () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; renderAll(); } },
      { id: 'privacy', title: `${state.privacyBlur ? 'Show' : 'Hide'} Sensitive Balances`, sub: 'Privacy blur toggle', run: () => { state.privacyBlur = !state.privacyBlur; renderAll(); } }
    ].filter((c) => !q || c.title.toLowerCase().includes(q) || c.sub.toLowerCase().includes(q));

    const box = document.getElementById('cmd-list');
    box.innerHTML = cmds.map((c) => `<button type="button" data-cmd-id="${c.id}" class="card-elevated flex-between" style="width:100%; padding:10px 12px; text-align:start;">
      <div><div class="text-xs fw-bold">${escapeHtml(c.title)}</div><div class="text-xxs text-muted">${escapeHtml(c.sub)}</div></div>
      ${C.icon('chevRight', 14)}
    </button>`).join('');
    box.querySelectorAll('[data-cmd-id]').forEach((b) => b.addEventListener('click', () => {
      const hit = cmds.find((x) => x.id === b.dataset.cmdId);
      closeQuickAdd();
      if (hit) hit.run();
    }));
  }

  function updateNlpPreview() {
    const raw = nlpInput.value.trim();
    if (!raw) { refreshKpUI(); return; }
    const p = C.parseNaturalInput(raw, state);
    if (p.amountFloat > 0) {
      kpExpr = String(p.amountFloat);
      if (p.origCurrencyExplicit) kpCurrency = p.origCurrency;
      if (p.accountExplicit && !kpAccountUserPicked && state.accounts[p.account]) {
        document.getElementById('nlp-account').value = p.account;
      }
      if (p.category !== 'Income' && state.categories.some((k) => k.name === p.category)) document.getElementById('nlp-category').value = p.category;
      renderKpCategoryStrip();
    } else {
      if (p.accountExplicit && !kpAccountUserPicked && state.accounts[p.account]) {
        document.getElementById('nlp-account').value = p.account;
      }
      if (p.category !== 'Income' && state.categories.some((k) => k.name === p.category)) {
        document.getElementById('nlp-category').value = p.category;
        renderKpCategoryStrip();
      }
    }
    refreshKpUI();
  }

  function renderStateSim(simState) {
    const stage = document.getElementById('state-simulator-stage');
    document.querySelectorAll('.sim-state-btn').forEach((b) => {
      const on = b.dataset.simState === simState;
      b.style.borderColor = on ? 'var(--accent)' : ''; b.style.color = on ? 'var(--accent-bright)' : '';
    });
    if (simState === 'idle') stage.innerHTML = `<div class="text-xs fw-bold">Ready & Synced (0ms Latency)</div><div class="text-xxs text-muted" style="margin-top:4px;">All wallets, cycle budget, and Zakat calculations up to date.</div>`;
    else if (simState === 'loading') stage.innerHTML = `<div style="width:100%; max-width:260px;" class="stack-sm"><div class="skeleton-line" style="width:65%; margin:0 auto;"></div><div class="skeleton-line" style="width:100%;"></div><div class="skeleton-line" style="width:82%; margin:0 auto;"></div></div>`;
    else if (simState === 'success') stage.innerHTML = `<div class="text-accent fw-bold" style="font-size:14px;">✓ Saved & Reconciled</div><div class="text-xxs text-muted" style="margin-top:4px;">Account balance, cycle safe-to-spend, and charts updated instantly.</div>`;
    else if (simState === 'error') stage.innerHTML = `<div class="text-gold fw-bold" style="font-size:13px;">Offline Mode Active</div><div class="text-xxs text-muted" style="margin-top:4px;">Changes saved locally on device with zero data loss.</div>`;
    else stage.innerHTML = `<div class="text-xs fw-bold">No Transactions Yet</div><div class="text-xxs text-muted" style="margin-top:4px;">Tap Quick Log or a 1-Tap Shortcut to add your first entry.</div>`;
  }

  // --- Wire All Events ---
  function bindEvents() {
    initStaticIcons();

    document.querySelectorAll('[data-nav]').forEach((btn) => btn.addEventListener('click', () => {
      if (btn.dataset.nav === 'pulse') openPulsePage(null);
      if (btn.dataset.nav === 'settings') openSettingsPage(null);
      if (btn.dataset.nav === 'wealth' && state.wealthSub !== 'zakat') openAssetPage(null);
      setActiveView(btn.dataset.nav);
      renderAll();
    }));
    document.querySelectorAll('[data-pulse-page]').forEach((btn) => btn.addEventListener('click', () => {
      openPulsePage(btn.dataset.pulsePage);
    }));
    const pBackBtn = document.getElementById('pulse-drilldown-back');
    if (pBackBtn) pBackBtn.addEventListener('click', () => openPulsePage(null));
    document.querySelectorAll('[data-asset-page]').forEach((btn) => btn.addEventListener('click', () => {
      openAssetPage(btn.dataset.assetPage);
    }));
    const wBackBtn = document.getElementById('wealth-drilldown-back');
    if (wBackBtn) wBackBtn.addEventListener('click', () => openAssetPage(null));
    document.querySelectorAll('[data-wealth-sub]').forEach((btn) => btn.addEventListener('click', () => { setWealthSub(btn.dataset.wealthSub); renderWealth(); persistState(); }));
    document.querySelectorAll('[data-settings-page]').forEach((btn) => btn.addEventListener('click', () => {
      openSettingsPage(btn.dataset.settingsPage);
    }));
    const sBackBtn = document.getElementById('settings-drilldown-back');
    if (sBackBtn) sBackBtn.addEventListener('click', () => openSettingsPage(null));
    const mPriv = document.getElementById('menu-toggle-privacy');
    if (mPriv) mPriv.addEventListener('click', () => { state.privacyBlur = !state.privacyBlur; renderAll(); });
    const mTheme = document.getElementById('menu-toggle-theme');
    if (mTheme) mTheme.addEventListener('click', () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; renderAll(); });

    const toggleTheme = () => { state.theme = state.theme === 'dark' ? 'light' : 'dark'; renderAll(); };
    const togglePrivacy = () => { state.privacyBlur = !state.privacyBlur; renderAll(); };
    document.getElementById('theme-toggle-desktop').addEventListener('click', toggleTheme);
    document.getElementById('theme-toggle-mobile').addEventListener('click', toggleTheme);
    document.getElementById('privacy-toggle-desktop').addEventListener('click', togglePrivacy);
    document.getElementById('privacy-toggle-mobile').addEventListener('click', togglePrivacy);

    document.getElementById('household-scope-btn').addEventListener('click', () => { state.householdJoint = !state.householdJoint; renderAll(); showToast(state.householdJoint ? 'Joint Household view' : 'Personal view', false); });
    document.getElementById('cycle-pill-header').addEventListener('click', () => { setActiveView('settings'); setSettingsTab('general'); renderAll(); });
    document.getElementById('customize-pills-btn').addEventListener('click', openAddShortcutSheet);
    document.getElementById('edit-cats-shortcut').addEventListener('click', () => {
      setActiveView('settings');
      openSettingsPage(pulseMiddleTab === 'bills' ? 'bills' : 'categories');
      renderAll();
    });
    document.getElementById('pulse-view-all-bills').addEventListener('click', () => { setActiveView('accounts'); setAccSub('bills'); renderAll(); });
    document.getElementById('open-dashboard-customizer').addEventListener('click', openDashboardCustomizerSheet);

    // Period & Middle Focus Tabs
    document.getElementById('period-mode-select').addEventListener('change', (e) => { state.periodMode = e.target.value; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('period-prev-btn').addEventListener('click', () => { state.cycleOffset -= 1; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('period-next-btn').addEventListener('click', () => { state.cycleOffset += 1; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('custom-start-date').addEventListener('change', (e) => { state.customStart = e.target.value; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('custom-end-date').addEventListener('change', (e) => { state.customEnd = e.target.value; showAllActivity = false; renderPulse(); persistState(); });

    document.getElementById('hero-nw-btn').addEventListener('click', openNetWorthSheet);

    const wealthCanvas = document.getElementById('wealth-donut-chart');
    const wealthTip = document.getElementById('wealth-chart-tooltip');
    wealthCanvas.addEventListener('mousemove', (e) => {
      const rect = wealthCanvas.getBoundingClientRect();
      const x = e.clientX - rect.left, y = e.clientY - rect.top;
      const first = wealthSliceHitboxes[0];
      if (!first) { wealthTip.classList.add('hidden'); return; }
      const dx = x - first.cx, dy = y - first.cy, dist = Math.hypot(dx, dy);
      if (dist < first.innerR || dist > first.radius) { wealthTip.classList.add('hidden'); return; }
      let ang = Math.atan2(dy, dx);
      if (ang < -Math.PI / 2) ang += Math.PI * 2;
      const hit = wealthSliceHitboxes.find((s) => ang >= s.start && ang <= s.end);
      if (hit) { wealthTip.textContent = hit.tip; wealthTip.style.left = `${x}px`; wealthTip.style.top = `${Math.max(24, y)}px`; wealthTip.classList.remove('hidden'); }
      else wealthTip.classList.add('hidden');
    });
    wealthCanvas.addEventListener('mouseleave', () => wealthTip.classList.add('hidden'));

    // Activity search/filter & CSV export
    document.getElementById('tx-search-input').addEventListener('input', renderPulse);
    document.getElementById('tx-account-filter').addEventListener('change', renderPulse);
    document.getElementById('export-csv-btn').addEventListener('click', () => {
      const range = getActivePeriodRange();
      const rows = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
      const esc = (v) => {
        const s = String(v || '').replace(/"/g, '""');
        return `"${/^[=+\-@]/.test(s) ? "'" + s : s}"`;
      };
      const csv = ['Date,Label,Category,Account,Type,Amount'].concat(
        rows.map((t) => [t.dateISO, esc(t.label), esc(t.category), esc(accountLabel(t.account)), t.type, C.fromMinor(t.amountMinor, state.currency)].join(','))
      ).join('\n');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }));
      a.download = `mizan-${range.startISO}-to-${range.endISO}.csv`; a.click();
      showToast(`Exported ${rows.length} entries to CSV`, false);
    });

    // Progressive-disclosure Sheet Buttons
    document.getElementById('hero-add-salary-btn').addEventListener('click', openLogSalaryModal);
    document.getElementById('open-log-salary-settings').addEventListener('click', openLogSalaryModal);
    document.getElementById('hero-transfer-btn').addEventListener('click', () => openTransferSheet());
    document.getElementById('open-transfer-sheet-btn').addEventListener('click', () => openTransferSheet());
    document.getElementById('add-custom-account-btn').addEventListener('click', openAddAccountSheet);
    document.getElementById('wallet-inspector-close').addEventListener('click', () => { state.selectedWalletId = null; renderAccounts(); });
    document.getElementById('open-add-bill-btn').addEventListener('click', () => openAddBillSheet(null));
    document.getElementById('open-add-goal-btn').addEventListener('click', openAddGoalSheet);
    document.getElementById('open-add-loan-btn').addEventListener('click', openAddLoanSheet);
    const loansNwToggleEl = document.getElementById('toggle-loans-in-nw');
    if (loansNwToggleEl) loansNwToggleEl.addEventListener('click', () => {
      N.haptic('light');
      state.includeLoansGivenInNetWorth = state.includeLoansGivenInNetWorth === false;
      renderAll();
      showToast(state.includeLoansGivenInNetWorth ? 'Loans Given included in Net Worth' : 'Loans Given excluded from Net Worth', false);
    });
    document.getElementById('refresh-live-prices-btn').addEventListener('click', () => refreshAllLivePrices(false));
    document.getElementById('holdings-filter-select').addEventListener('change', (e) => { state.holdingsFilter = e.target.value; renderWealth(); persistState(); });
    document.getElementById('holdings-sort-select').addEventListener('change', (e) => { state.holdingsSort = e.target.value; renderWealth(); persistState(); });
    document.getElementById('open-buy-holding-btn').addEventListener('click', openBuyHoldingSheet);
    document.getElementById('open-add-gold-btn').addEventListener('click', openAddGoldSheet);
    document.getElementById('open-pay-zakat-btn').addEventListener('click', openPayZakatSheet);
    document.getElementById('open-add-cat-btn').addEventListener('click', openAddCategorySheet);
    document.getElementById('open-add-pill-btn').addEventListener('click', openAddShortcutSheet);

    // Quick Log & Command Palette
    document.getElementById('sidebar-quick-add').addEventListener('click', () => openQuickAdd('nlp'));
    document.getElementById('hero-open-quick-add').addEventListener('click', () => openQuickAdd('nlp'));
    document.getElementById('mobile-fab-add').addEventListener('click', () => openQuickAdd('nlp'));

    document.getElementById('close-quick-add').addEventListener('click', closeQuickAdd);
    quickModal.addEventListener('click', (e) => { if (e.target === quickModal) closeQuickAdd(); });
    document.getElementById('mode-nlp-btn').addEventListener('click', () => switchEntryMode('nlp'));
    const mIncBtn = document.getElementById('mode-inc-btn'); if (mIncBtn) mIncBtn.addEventListener('click', () => switchEntryMode('income'));
    document.getElementById('mode-sms-btn').addEventListener('click', () => switchEntryMode('sms'));
    const mCmdBtn = document.getElementById('mode-cmd-btn'); if (mCmdBtn) mCmdBtn.addEventListener('click', () => switchEntryMode('cmd'));
    document.getElementById('cmd-search-input').addEventListener('input', (e) => renderCommandsList(e.target.value));

    document.addEventListener('keydown', (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); openQuickAdd('nlp'); }
      else if (e.key === 'Escape') {
        closeQuickAdd(); closeEditModal();
        document.getElementById('design-modal').classList.remove('open');
        document.getElementById('receipt-modal').classList.remove('open');
        syncModalBodyLock();
      }
    });

    // Native Keypad & NLP Form (auto-hide built-in numpad when iOS/mobile keyboard opens)
    const splitAmt2In = document.getElementById('split-amt-2');
    const handleKpInputBlur = () => {
      setTimeout(() => {
        const act = document.activeElement;
        if (act !== nlpInput && act !== splitAmt2In) setKpTyping(false);
      }, 120);
    };
    nlpInput.addEventListener('input', updateNlpPreview);
    nlpInput.addEventListener('focus', () => setKpTyping(true));
    nlpInput.addEventListener('blur', handleKpInputBlur);
    nlpInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && evalKpExpr(kpExpr) <= 0) {
        e.preventDefault();
        try { nlpInput.blur(); } catch (_) {}
        setKpTyping(false);
      }
    });
    if (splitAmt2In) {
      splitAmt2In.addEventListener('focus', () => setKpTyping(true));
      splitAmt2In.addEventListener('blur', handleKpInputBlur);
    }
    const kpDoneBtn = document.getElementById('kp-kb-done-btn');
    if (kpDoneBtn) kpDoneBtn.addEventListener('click', () => {
      try { nlpInput.blur(); if (splitAmt2In) splitAmt2In.blur(); } catch (_) {}
      setKpTyping(false);
      N.haptic('light');
    });
    const kpHeroEl = document.querySelector('#nlp-form .kp-hero');
    if (kpHeroEl) kpHeroEl.addEventListener('click', (e) => {
      if (e.target.closest('#kp-curr-select')) return;
      if (document.getElementById('nlp-form').classList.contains('kp-typing')) {
        try { nlpInput.blur(); if (splitAmt2In) splitAmt2In.blur(); } catch (_) {}
        setKpTyping(false);
      }
    });
    document.getElementById('kp-more-btn').addEventListener('click', () => {
      document.getElementById('kp-more-panel').classList.toggle('hidden');
      N.haptic('light');
    });
    document.getElementById('kp-curr-select').addEventListener('change', (e) => {
      kpCurrency = e.target.value || state.currency;
      N.haptic('light');
      refreshKpUI();
    });
    const nlpAccSel = document.getElementById('nlp-account');
    if (nlpAccSel) nlpAccSel.addEventListener('change', () => {
      kpAccountUserPicked = true;
      N.haptic('light');
    });
    document.querySelectorAll('[data-kp]').forEach((btn) => btn.addEventListener('click', () => {
      const key = btn.dataset.kp;
      N.haptic('light');
      if (key === 'back') {
        kpExpr = kpExpr.slice(0, -1);
      } else if (['+', '-', '*', '/'].includes(key)) {
        if (!kpExpr) return;
        kpExpr = /[+\-*/]$/.test(kpExpr) ? kpExpr.slice(0, -1) + key : kpExpr + key;
      } else if (key === '.') {
        const lastSeg = kpExpr.split(/[+\-*/]/).pop() || '';
        if (!lastSeg.includes('.')) kpExpr += (lastSeg ? '.' : '0.');
      } else {
        const lastSeg = kpExpr.split(/[+\-*/]/).pop() || '';
        if (lastSeg === '0') kpExpr = kpExpr.slice(0, -1) + key;
        else if (kpExpr.length < 18) kpExpr += key;
      }
      refreshKpUI();
    }));
    document.getElementById('toggle-split-btn').addEventListener('click', () => document.getElementById('split-panel').classList.toggle('hidden'));
    document.getElementById('receipt-file-input').addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0]; if (!file) return;
      document.getElementById('receipt-btn-label').textContent = 'Saving...';
      const compressed = await C.compressReceiptImage(file, 1080, 0.72);
      if (compressed) {
        state.pendingReceiptDataUrl = compressed;
        document.getElementById('receipt-btn-label').textContent = 'Ready ✓';
      } else {
        document.getElementById('receipt-btn-label').textContent = 'Receipt';
      }
    });
    document.getElementById('nlp-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const rawNote = nlpInput.value.trim();
      const parsed = rawNote ? C.parseNaturalInput(rawNote, state) : { label: '', amountFloat: 0, origCurrency: kpCurrency, type: 'expense' };
      const kpAmt = evalKpExpr(kpExpr);
      const amountFloat = kpAmt > 0 ? kpAmt : parsed.amountFloat;
      if (!amountFloat || amountFloat <= 0) {
        showToast('Tap digits on the keypad to enter an amount', false);
        N.haptic('warning');
        return;
      }
      const c = state.currency;
      const origCurr = kpCurrency || parsed.origCurrency || c;
      const totalMinor = C.convertAssetToBaseMinor(amountFloat, origCurr, c, buildEffectiveAssetRates());
      const fxNote = origCurr !== c ? `${origCurr} ${amountFloat}` : '';
      const account = document.getElementById('nlp-account').value;
      const category = document.getElementById('nlp-category').value || 'Dine Out';
      const dateISO = document.getElementById('nlp-date').value || C.todayISO();
      const cleanNote = rawNote.replace(/\b(qar|aed|sar|kwd|omr|bhd|usd|eur|gbp|inr|pkr|bdt|egp|php|salary|income|bonus|credit|cc|card|cash|savings|from)\b/gi, '').replace(/\d+(?:\.\d+)?/g, '').trim();
      const finalLabel = cleanNote || (parsed.label && !/^quick expense$/i.test(parsed.label) ? parsed.label : '') || category;
      const splitOpen = !document.getElementById('split-panel').classList.contains('hidden');
      const split2Minor = C.toMinor(parseFloat(document.getElementById('split-amt-2').value) || 0, c);
      const receiptUrl = state.pendingReceiptDataUrl;

      if (kpEntryKind === 'income') {
        const incMeta = INCOME_TYPES.find((x) => x.id === kpIncomeType) || INCOME_TYPES[0];
        const incLabel = rawNote || incMeta.name || 'Income';
        if (kpIncomeType === 'salary') {
          state.salaryAmountMinor = totalMinor;
          state.salaryAccount = account;
          const d = parseInt(dateISO.split('-')[2], 10);
          if (d >= 1 && d <= 31) state.paydayDay = d;
        }
        logTransaction({ label: incLabel, amountMinor: totalMinor, category: 'Income', account, type: 'income', dateISO, splitNote: fxNote, receiptUrl });
        state.periodMode = 'cycle';
        state.cycleOffset = 0;
      } else {
        // Merchant memory
        if (document.getElementById('remember-merchant-chk').checked && finalLabel) {
          const key = finalLabel.toLowerCase();
          if (key.length >= 2) state.merchantRules[key] = { category, account };
        }

        if (splitOpen && split2Minor > 0 && split2Minor < totalMinor) {
          const cat2 = document.getElementById('split-cat-2').value;
          logTransaction({ label: `${finalLabel} (Part 1)`, amountMinor: totalMinor - split2Minor, category, account, type: 'expense', dateISO, splitNote: fxNote || 'Split 1/2', receiptUrl });
          logTransaction({ label: `${finalLabel} (Part 2)`, amountMinor: split2Minor, category: cat2, account, type: 'expense', dateISO, splitNote: 'Split 2/2', receiptUrl });
        } else {
          logTransaction({ label: finalLabel, amountMinor: totalMinor, category, account, type: 'expense', dateISO, splitNote: fxNote, receiptUrl });
        }
      }
      kpExpr = ''; kpCurrency = c; nlpInput.value = '';
      document.getElementById('nlp-preview-chips').innerHTML = '';
      document.getElementById('split-amt-2').value = '';
      document.getElementById('split-panel').classList.add('hidden');
      document.getElementById('kp-more-panel').classList.add('hidden');
      document.getElementById('receipt-btn-label').textContent = 'Receipt';
      state.pendingReceiptDataUrl = null;
      closeQuickAdd();
    });

    // SMS Form
    document.getElementById('fill-sample-sms').addEventListener('click', () => {
      document.getElementById('sms-textarea').value = `QNB Alert: Purchase of ${state.currency} 142.50 at CARREFOUR DOHA using Credit Card.`;
    });
    document.getElementById('sms-log-btn').addEventListener('click', () => {
      const res = C.parseBankSms(document.getElementById('sms-textarea').value, state), out = document.getElementById('sms-parse-result');
      if (!res || res.error) { out.innerHTML = `<span class="text-rose fw-bold">${escapeHtml(res ? res.error : 'Paste an SMS first.')}</span>`; return; }
      const origCurr = res.origCurrency || state.currency;
      const baseM = C.convertAssetToBaseMinor(res.amountFloat, origCurr, state.currency, buildEffectiveAssetRates());
      logTransaction({ label: res.label, amountMinor: baseM, category: res.category, account: res.account, type: res.type, dateISO: C.todayISO(), splitNote: origCurr !== state.currency ? `${origCurr} ${res.amountFloat}` : '' });
      document.getElementById('sms-textarea').value = ''; out.innerHTML = ''; closeQuickAdd();
    });

    // Bank Statement CSV Importer (on-device preview & confirm)
    let pendingCsvRows = [];
    const csvInput = document.getElementById('csv-file-input');
    const csvPrev = document.getElementById('csv-import-preview');
    const csvActs = document.getElementById('csv-import-actions');
    const csvAccSel = document.getElementById('csv-import-account');
    if (csvInput && csvPrev && csvActs && csvAccSel) {
      csvInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          pendingCsvRows = C.parseBankCsv(reader.result, state);
          if (!pendingCsvRows.length) {
            showToast('No valid transactions found in CSV', false);
            csvPrev.classList.add('hidden'); csvActs.classList.add('hidden');
            return;
          }
          csvAccSel.innerHTML = accOptionsHtml('salary');
          csvPrev.innerHTML = pendingCsvRows.map((r, idx) => `
            <label class="flex-between text-xs" style="padding:5px 6px; border-bottom:1px solid var(--border); gap:8px; cursor:pointer;">
              <input type="checkbox" data-csv-idx="${idx}" checked style="width:auto;" />
              <span class="truncate" style="flex:1;">${escapeHtml(r.dateISO)} • ${escapeHtml(r.label)}</span>
              <strong class="tabular ${r.type === 'income' ? 'text-accent' : ''}">${r.type === 'income' ? '+' : '-'}${r.origCurrency} ${r.amountFloat}</strong>
            </label>`).join('');
          csvPrev.querySelectorAll('input[data-csv-idx]').forEach((chk) => chk.addEventListener('change', () => {
            const idx = Number(chk.dataset.csvIdx);
            if (pendingCsvRows[idx]) pendingCsvRows[idx].selected = chk.checked;
          }));
          csvPrev.classList.remove('hidden');
          csvActs.classList.remove('hidden');
        };
        reader.readAsText(file);
      });
      document.getElementById('csv-import-confirm-btn').addEventListener('click', () => {
        const chosen = pendingCsvRows.filter((r) => r.selected);
        if (!chosen.length) { showToast('Select at least one row to import', false); return; }
        const acc = csvAccSel.value || 'salary';
        const rates = buildEffectiveAssetRates();
        chosen.forEach((r) => {
          const baseM = C.convertAssetToBaseMinor(r.amountFloat, r.origCurrency, state.currency, rates);
          logTransaction({ label: r.label, amountMinor: baseM, category: r.category, account: acc, type: r.type, dateISO: r.dateISO, splitNote: r.origCurrency !== state.currency ? `${r.origCurrency} ${r.amountFloat}` : '' });
        });
        pendingCsvRows = [];
        csvInput.value = '';
        csvPrev.innerHTML = ''; csvPrev.classList.add('hidden'); csvActs.classList.add('hidden');
        closeQuickAdd();
        showToast(`Imported ${chosen.length} statement entr${chosen.length === 1 ? 'y' : 'ies'}`, false);
      });
    }

    document.getElementById('reset-cycle-bills-btn').addEventListener('click', () => {
      if (!state.bills.length) return;
      state.bills.forEach((b) => { b.paid = false; b.lastLoggedYM = ''; });
      renderAll(); showToast('Reset all bills & subscriptions to unpaid for new cycle', false);
    });

    // ICS export, Brokerage edit, Gold rate, Zakat controls
    document.getElementById('export-ics-btn').addEventListener('click', () => {
      const yr = new Date().getFullYear(), mo = String(new Date().getMonth() + 1).padStart(2, '0');
      const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Mizan Wealth//Bills//EN'];
      state.bills.forEach((b) => { const d = String(Math.min(28, b.day)).padStart(2, '0'); lines.push('BEGIN:VEVENT', `UID:${b.id}@mizan`, `DTSTART;VALUE=DATE:${yr}${mo}${d}`, `SUMMARY:Mizan Bill — ${b.name} (${C.formatMoney(b.amountMinor, state.currency)})`, 'END:VEVENT'); });
      lines.push('END:VCALENDAR');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\r\n')], { type: 'text/calendar' })); a.download = 'mizan-bills.ics'; a.click();
      showToast('Exported recurring bills to .ics', false);
    });

    document.getElementById('edit-brokerage-btn').addEventListener('click', () => {
      const c = state.currency;
      openEditModal('Edit Brokerage Cash', `<div><label class="field-label">Brokerage Cash (${c})</label><input name="bal" type="number" step="any" min="0" value="${C.fromMinor(state.accounts.brokerage.balanceMinor, c)}" class="tabular" required /></div>`, (fd) => {
        state.accounts.brokerage.balanceMinor = C.toMinor(parseFloat(fd.get('bal')) || 0, c); showToast('Updated Brokerage Cash', false);
      });
    });

    document.getElementById('save-gold-rate-btn').addEventListener('click', () => {
      const val = parseFloat(document.getElementById('gold-rate-input').value);
      if (val > 0) {
        state.gold24PricePerGram = val;
        state.lastGoldSyncAt = `Manual rate (${val} ${state.currency}/g)`;
        renderAll();
        showToast(`Updated 24K Gold rate to ${val} ${state.currency}/g`, false);
      }
    });
    document.getElementById('refresh-live-gold-btn').addEventListener('click', () => refreshLiveMetals(false));

    document.querySelectorAll('[data-madhhab]').forEach((b) => b.addEventListener('click', () => {
      state.madhhab = b.dataset.madhhab; state.nisabBasis = state.madhhab === 'hanafi' ? 'silver' : 'gold'; renderWealth(); persistState();
    }));
    document.getElementById('nisab-silver-btn').addEventListener('click', () => { state.nisabBasis = 'silver'; renderWealth(); persistState(); });
    document.getElementById('nisab-gold-btn').addEventListener('click', () => { state.nisabBasis = 'gold'; renderWealth(); persistState(); });
    const zkFullClick = document.getElementById('zakat-stock-full-btn');
    if (zkFullClick) zkFullClick.addEventListener('click', () => { state.zakatStockMethod = 'full'; renderWealth(); persistState(); });
    const zkLtClick = document.getElementById('zakat-stock-lt-btn');
    if (zkLtClick) zkLtClick.addEventListener('click', () => { state.zakatStockMethod = 'long_term'; renderWealth(); persistState(); });
    document.getElementById('hawl-start-input').addEventListener('change', (e) => { state.hawlStartDate = e.target.value || C.todayISO(); renderWealth(); persistState(); });
    document.getElementById('toggle-zakat-breakdown').addEventListener('click', () => { state.showZakatBreakdown = !state.showZakatBreakdown; renderWealth(); persistState(); });

    // Settings
    document.getElementById('salary-settings-form').addEventListener('submit', (e) => {
      e.preventDefault();
      state.salaryAmountMinor = C.toMinor(parseFloat(document.getElementById('set-salary-amount').value) || 0, state.currency);
      state.salaryAccount = document.getElementById('set-salary-account').value;
      state.paydayDay = Math.min(31, Math.max(1, parseInt(document.getElementById('set-payday-day').value, 10) || 25));
      state.weekendRule = document.getElementById('set-weekend-rule').value;
      renderAll(); showToast('Saved Payday & Salary settings', false);
    });
    document.getElementById('set-gcc-currency').addEventListener('change', (e) => switchBaseCurrency(e.target.value));
    document.getElementById('remit-select-settings').addEventListener('change', (e) => {
      state.remitCurrency = e.target.value;
      const rMeta = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
      state.accounts.remit.name = rMeta.label;
      state.customRemitRate = Number((rMeta.usdRate / C.CURRENCIES[state.currency].usdRate).toFixed(4));
      renderAll(); showToast(`Home Wallet set to ${rMeta.country} (${rMeta.code})`, false);
    });
    document.getElementById('lang-select').addEventListener('change', (e) => { state.lang = e.target.value; renderAll(); });
    document.getElementById('save-rates-btn').addEventListener('click', () => {
      const r = parseFloat(document.getElementById('set-custom-remit-rate').value), g = parseFloat(document.getElementById('set-gold-rate').value), s = parseFloat(document.getElementById('set-silver-rate').value);
      if (r > 0) state.customRemitRate = r; if (g > 0) state.gold24PricePerGram = g; if (s > 0) state.silverPricePerGram = s;
      renderAll(); showToast('Updated custom FX & precious metal rates', false);
    });
    document.getElementById('refresh-all-markets-btn').addEventListener('click', async () => {
      const btn = document.getElementById('refresh-all-markets-btn');
      btn.disabled = true; btn.style.opacity = '0.6';
      const rates = await C.fetchLiveFxRates().catch(() => null);
      if (rates) {
        state.liveFxUsd = rates;
        const baseUsd = rates[state.currency], homeUsd = rates[state.remitCurrency];
        if (baseUsd > 0 && homeUsd > 0) state.customRemitRate = Number((homeUsd / baseUsd).toFixed(4));
      }
      await Promise.all([refreshLiveMetals(true), state.holdings.length ? refreshAllLivePrices(true) : Promise.resolve()]);
      btn.disabled = false; btn.style.opacity = '1';
      renderAll();
      showToast(rates ? 'Refreshed Live FX, Stocks & Gold rates!' : 'Offline — showing last saved market rates', false);
    });
    document.getElementById('set-accent-select').addEventListener('change', (e) => { state.accent = e.target.value; renderAll(); });
    document.getElementById('set-density-select').addEventListener('change', (e) => { state.density = e.target.value; renderAll(); });

    // App Lock (PIN + Biometrics) & Cloud / Offline Backup
    let lockBuffer = '';
    const lockOverlay = document.getElementById('app-lock-overlay');
    const renderLockDots = (hasError = false) => {
      const dotsEl = document.getElementById('lock-pin-dots');
      if (!state.pinHash) { dotsEl.innerHTML = ''; dotsEl.classList.add('hidden'); return; }
      dotsEl.classList.remove('hidden');
      const len = state.pinLength || 4;
      dotsEl.innerHTML = Array.from({ length: len }, (_, i) => `<span class="pin-dot ${i < lockBuffer.length ? 'filled' : ''}${hasError ? ' error' : ''}"></span>`).join('');
    };
    const closeAppLock = () => { lockBuffer = ''; lockOverlay.classList.add('hidden'); };
    const isIncompatibleWebBio = () => {
      if (!state.biometricCredId) return false;
      if (C.isNativeBiometricAvailable && C.isNativeBiometricAvailable()) return false;
      const id = String(state.biometricCredId);
      if (id === 'native_device_biometric' || id === 'native_cap_bio') return true;
      return !(C.decodeBase64Any && C.decodeBase64Any(id));
    };
    const attemptBiometricUnlock = async () => {
      if (!state.biometricCredId) return;
      const errEl = document.getElementById('lock-error-msg');
      const resetBtn = document.getElementById('lock-bio-reset-btn');
      errEl.textContent = '';
      if (resetBtn) resetBtn.classList.add('hidden');
      try {
        const ok = await C.verifyBiometricCredential(state.biometricCredId);
        if (ok) { closeAppLock(); showToast('Unlocked with Biometrics', false); }
      } catch (err) {
        const code = err && err.code;
        if (code === 'BIO_NATIVE_ONLY' || code === 'BIO_INVALID_CRED' || code === 'BIOMETRIC_UNSUPPORTED') {
          errEl.textContent = err.message;
          if (!state.pinHash && resetBtn) resetBtn.classList.remove('hidden');
        } else {
          errEl.textContent = state.pinHash
            ? 'Biometric check failed — enter your PIN or tap the icon to retry.'
            : 'Biometric check failed — tap below to try again.';
        }
      }
    };
    const openAppLock = () => {
      if (!(state.pinHash || state.biometricCredId)) return;
      // Never trap the user on a dead lock screen if a native-app or corrupted biometric key is opened in a web browser without a PIN
      if (!state.pinHash && isIncompatibleWebBio()) {
        state.biometricCredId = '';
        persistState();
        renderAll();
        showToast('Biometric lock was reset for this browser — re-enable in Settings if needed.', false);
        return;
      }
      lockBuffer = '';
      const brand = state.brandName || 'Mizan Wealth';
      document.getElementById('lock-brand-mono').textContent = brand.trim().charAt(0).toUpperCase() || 'M';
      document.getElementById('lock-brand-title').textContent = `${brand} Locked`;
      document.getElementById('lock-subtitle').textContent = state.pinHash
        ? (state.biometricCredId ? 'Enter your PIN or use Biometrics' : 'Enter your PIN to unlock')
        : 'Use Face ID or Fingerprint to unlock';
      document.getElementById('lock-error-msg').textContent = '';
      const hasPin = Boolean(state.pinHash);
      const pinPad = document.getElementById('lock-pin-pad');
      const bioOnlyWrap = document.getElementById('lock-bio-only-wrap');
      const resetBtn = document.getElementById('lock-bio-reset-btn');
      if (pinPad) pinPad.classList.toggle('hidden', !hasPin);
      if (bioOnlyWrap) bioOnlyWrap.classList.toggle('hidden', hasPin);
      if (resetBtn) resetBtn.classList.add('hidden');
      document.getElementById('lock-bio-btn').style.visibility = (state.biometricCredId && !isIncompatibleWebBio()) ? 'visible' : 'hidden';
      document.querySelectorAll('#app-lock-overlay .pin-key[data-pkey], #lock-back-btn').forEach((k) => {
        k.style.visibility = hasPin ? 'visible' : 'hidden';
      });
      renderLockDots(false);
      lockOverlay.classList.remove('hidden');
      if (state.biometricCredId && !hasPin) setTimeout(() => attemptBiometricUnlock(), 180);
    };
    const handlePinDigit = async (digit) => {
      if (!state.pinHash || lockOverlay.classList.contains('hidden')) return;
      const targetLen = state.pinLength || 4;
      if (lockBuffer.length >= targetLen) return;
      lockBuffer += digit;
      N.haptic('light');
      document.getElementById('lock-error-msg').textContent = '';
      renderLockDots(false);
      if (lockBuffer.length === targetLen) {
        const ok = await C.verifyPin(lockBuffer, state.pinHash);
        if (ok) {
          if (!String(state.pinHash || '').startsWith('pbkdf2$')) {
            state.pinHash = await C.hashPin(lockBuffer);
            persistState();
          }
          N.haptic('success');
          closeAppLock();
        } else {
          N.haptic('error');
          renderLockDots(true);
          document.getElementById('lock-error-msg').textContent = 'Incorrect PIN. Please try again.';
          setTimeout(() => { lockBuffer = ''; renderLockDots(false); }, 380);
        }
      }
    };

    document.querySelectorAll('#app-lock-overlay .pin-key[data-pkey]').forEach((btn) => {
      btn.addEventListener('click', () => handlePinDigit(btn.dataset.pkey));
    });
    document.getElementById('lock-back-btn').addEventListener('click', () => {
      if (!lockBuffer.length) return;
      lockBuffer = lockBuffer.slice(0, -1);
      document.getElementById('lock-error-msg').textContent = '';
      renderLockDots(false);
    });
    document.getElementById('lock-bio-btn').addEventListener('click', attemptBiometricUnlock);
    const lockBioOnlyBtn = document.getElementById('lock-bio-only-btn');
    if (lockBioOnlyBtn) lockBioOnlyBtn.addEventListener('click', attemptBiometricUnlock);
    const lockBioResetBtn = document.getElementById('lock-bio-reset-btn');
    if (lockBioResetBtn) lockBioResetBtn.addEventListener('click', () => {
      if (state.pinHash) return;
      state.biometricCredId = '';
      persistState();
      closeAppLock();
      renderAll();
      showToast('Incompatible biometric lock cleared — you can set a new one in Settings.', false);
    });
    document.addEventListener('keydown', (e) => {
      if (lockOverlay.classList.contains('hidden')) return;
      if (/^\d$/.test(e.key)) { e.preventDefault(); handlePinDigit(e.key); }
      else if (e.key === 'Backspace') { e.preventDefault(); document.getElementById('lock-back-btn').click(); }
    });
    document.getElementById('header-lock-btn').addEventListener('click', openAppLock);
    document.getElementById('lock-now-btn').addEventListener('click', openAppLock);

    const openSetupPinSheet = () => {
      const hasExisting = Boolean(state.pinHash);
      openEditModal(hasExisting ? 'Change App PIN' : 'Set 4–6 Digit App PIN', `
        ${hasExisting ? '<div><label class="field-label">Current PIN</label><input name="curPin" type="password" inputmode="numeric" maxlength="6" class="tabular" required /></div>' : ''}
        <div><label class="field-label">New PIN (4–6 digits)</label><input name="newPin" type="password" inputmode="numeric" minlength="4" maxlength="6" pattern="\\d{4,6}" placeholder="e.g. 2580" class="tabular fw-bold" required /></div>
        <div><label class="field-label">Confirm New PIN</label><input name="confPin" type="password" inputmode="numeric" minlength="4" maxlength="6" pattern="\\d{4,6}" placeholder="Re-enter PIN" class="tabular fw-bold" required /></div>
      `, async (fd) => {
        if (hasExisting) {
          const cur = (fd.get('curPin') || '').trim();
          if ((await C.hashPin(cur)) !== state.pinHash) { showToast('Current PIN does not match', false); return false; }
        }
        const np = (fd.get('newPin') || '').trim(), cp = (fd.get('confPin') || '').trim();
        if (!/^\d{4,6}$/.test(np)) { showToast('PIN must be 4 to 6 digits only', false); return false; }
        if (np !== cp) { showToast('PIN entries do not match', false); return false; }
        state.pinHash = await C.hashPin(np);
        state.pinLength = np.length;
        showToast(`App Lock ${np.length}-digit PIN saved!`, false);
      }, hasExisting ? 'Update PIN' : 'Enable PIN Lock');
    };

    document.getElementById('setup-pin-btn').addEventListener('click', openSetupPinSheet);

    document.getElementById('toggle-bio-btn').addEventListener('click', async () => {
      if (state.biometricCredId) {
        state.biometricCredId = '';
        renderAll();
        showToast('Biometric unlock disabled', false);
        return;
      }
      try {
        const credId = await C.registerBiometricCredential(state.brandName || 'Mizan Wealth');
        state.biometricCredId = credId;
        renderAll();
        showToast('Biometric unlock enabled (FaceID / TouchID / Fingerprint)', false);
      } catch (err) {
        const msg = String((err && err.message) || '');
        const friendly = /not allowed|NotAllowedError|permission/i.test(msg)
          ? 'Face ID / Touch ID requires the updated iOS app build (with Native Biometric plugin) or Safari Passkey — set a 4–6 digit PIN for now.'
          : (msg || 'Face ID requires the iOS/Android app — set a PIN instead.');
        showToast(friendly, false);
        if (!state.pinHash) {
          setTimeout(() => openSetupPinSheet(), 600);
        }
      }
    });

    document.getElementById('remove-pin-btn').addEventListener('click', () => {
      state.pinHash = '';
      state.biometricCredId = '';
      renderAll();
      showToast('App Lock disabled', false);
    });
    document.getElementById('auto-lock-select').addEventListener('change', (e) => {
      state.autoLockMode = e.target.value;
      persistState();
      showToast('Updated auto-lock timing', false);
    });

    let idleLockTimer = null;
    const resetIdleTimer = () => {
      if (idleLockTimer) clearTimeout(idleLockTimer);
      if (!(state.pinHash || state.biometricCredId)) return;
      if (state.autoLockMode === '1m' || state.autoLockMode === '5m') {
        const ms = state.autoLockMode === '1m' ? 60000 : 300000;
        idleLockTimer = setTimeout(() => openAppLock(), ms);
      }
    };
    ['pointerdown', 'keydown'].forEach((ev) => document.addEventListener(ev, resetIdleTimer, { passive: true }));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden && state.autoLockMode === 'hide' && (state.pinHash || state.biometricCredId)) {
        openAppLock();
      }
    });

    document.querySelectorAll('[data-plat]').forEach((btn) => btn.addEventListener('click', () => {
      state.backupPlatform = btn.dataset.plat || 'all';
      renderSettings();
      persistState();
    }));

    const restoreFromJsonText = async (rawText) => {
      const cleaned = String(rawText || '').trim();
      if (!cleaned) throw new Error('Backup file or text is empty.');
      const parsed = JSON.parse(cleaned);
      const restored = await C.restoreBackupFileObject(parsed, document.getElementById('backup-passphrase').value);
      if (restored && restored.accounts) {
        state = normalizeStateObject(restored);
        renderAll();
        showToast('Backup restored!', false);
        return true;
      }
      const legacy = convertLegacyMizanV6(restored);
      if (legacy && legacy.migrated) {
        state = legacy.migrated;
        renderAll();
        if (state.holdings.length > 0) refreshAllLivePrices(true).catch(() => {});
        refreshLiveMetals(true).catch(() => {});
        showToast(`Imported Mizan Wealth backup (${legacy.summary})`, false);
        return true;
      }
      throw new Error('Unrecognized backup structure.');
    };

    const handleRestoreFile = async (file) => {
      if (!file) return;
      try {
        await restoreFromJsonText(await file.text());
      } catch (err) { showToast(err.message || 'Could not restore backup', false); }
    };

    document.getElementById('open-paste-backup-btn').addEventListener('click', () => {
      openEditModal('Paste Mizan Wealth Backup JSON', `
        <div class="text-xs text-muted">Supports both current backups (.mizan / .json) and earlier Mizan Wealth v6 backups.</div>
        <textarea id="paste-backup-json" name="rawJson" rows="7" placeholder='{"app":"Mizan Wealth","version":6,"state":{...}}' style="font-family:monospace; font-size:12px;" required></textarea>
      `, async (fd) => {
        try {
          await restoreFromJsonText(fd.get('rawJson'));
        } catch (err) {
          showToast(err.message || 'Invalid JSON backup text', false);
          return false;
        }
      }, 'Restore Backup Now');
    });

    const triggerCloudBackup = async (provider) => {
      try {
        const pass = document.getElementById('backup-passphrase').value;
        const obj = await C.createBackupFileObject(state, pass);
        const jsonText = JSON.stringify(obj, null, 2);
        const ext = obj.encrypted ? '.mizan' : '.json';
        const prefix = provider === 'icloud' ? 'mizan-icloud-backup' : 'mizan-gdrive-backup';
        const filename = `${prefix}-${C.todayISO()}${ext}`;
        const nowStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

        if (provider === 'icloud' && window.MizanNativeCloud?.backupToICloud) {
          await window.MizanNativeCloud.backupToICloud(jsonText, filename);
          state.icloudSyncedAt = nowStr; renderAll(); N.haptic('success');
          showToast('Saved quietly to iPhone iCloud backup folder ✓', false); return;
        }
        if (provider === 'gdrive' && window.MizanNativeCloud?.backupToGoogleDrive) {
          await window.MizanNativeCloud.backupToGoogleDrive(jsonText, filename);
          state.gdriveSyncedAt = nowStr; renderAll(); N.haptic('success');
          showToast('Saved quietly to device backup folder ✓', false); return;
        }

        const url = URL.createObjectURL(new Blob([jsonText], { type: 'application/json' }));
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1500);
        if (provider === 'icloud') state.icloudSyncedAt = nowStr;
        else state.gdriveSyncedAt = nowStr;
        renderAll();
        N.haptic('success');
        showToast(`Saved ${filename} (${provider === 'icloud' ? 'iCloud' : 'Google'} backup) ✓`, false);
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        showToast(err.message || 'Backup failed', false);
      }
    };

    document.getElementById('download-offline-backup').addEventListener('click', async () => {
      try {
        const obj = await C.createBackupFileObject(state, document.getElementById('backup-passphrase').value);
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
        a.download = `mizan-backup-${C.todayISO()}${obj.encrypted ? '.mizan' : '.json'}`; a.click();
        showToast(obj.encrypted ? 'Downloaded AES-256 encrypted backup' : 'Downloaded portable JSON backup', false);
      } catch (err) { showToast(err.message || 'Backup failed', false); }
    });
    document.getElementById('restore-offline-input').addEventListener('change', async (e) => {
      await handleRestoreFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('icloud-backup-btn').addEventListener('click', () => triggerCloudBackup('icloud'));
    document.getElementById('icloud-restore-input').addEventListener('change', async (e) => {
      await handleRestoreFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('gdrive-backup-btn').addEventListener('click', () => triggerCloudBackup('gdrive'));
    document.getElementById('gdrive-restore-input').addEventListener('change', async (e) => {
      await handleRestoreFile(e.target.files && e.target.files[0]);
      e.target.value = '';
    });
    document.getElementById('fill-sample-csv').addEventListener('click', () => {
      document.getElementById('csv-import-text').value = 'Lulu Hypermarket,185.50,Grocery\nTalabat Lunch,48.00,Dine Out\nWOQOD Fuel,95.00,Transport';
    });
    document.getElementById('run-csv-import-btn').addEventListener('click', () => {
      const lines = document.getElementById('csv-import-text').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      let count = 0;
      lines.forEach((line) => {
        const [desc, amtStr, cat] = line.split(',').map((x) => (x || '').trim()), amt = parseFloat(amtStr);
        if (desc && amt > 0) {
          const tx = { id: 'csv_' + Date.now() + '_' + count, label: desc, category: cat || 'Grocery', account: 'salary', type: 'expense', amountMinor: C.toMinor(amt, state.currency), dateISO: C.todayISO(), owner: 'me' };
          state.transactions.unshift(tx); applyTxToAccount(tx, 1); count++;
        }
      });
      if (count > 0) { document.getElementById('csv-import-text').value = ''; renderAll(); showToast(`Imported ${count} transactions`, false); }
      else showToast('No valid rows found (Description,Amount,Category)', false);
    });
    document.getElementById('start-fresh-btn').addEventListener('click', () => { state = buildInitialState(state.currency, state.remitCurrency, true); renderAll(); showToast('Workspace cleared — ready for your data!', false); });
    document.getElementById('reset-demo-btn').addEventListener('click', () => { state = buildInitialState(state.currency, state.remitCurrency, false); renderAll(); showToast('Sample GCC expat data restored', false); });

    // Design System & Receipt Modal
    const designModal = document.getElementById('design-modal');
    const openDesign = () => { renderStateSim('idle'); designModal.classList.add('open'); syncModalBodyLock(); };
    const sbDesign = document.getElementById('sidebar-design-btn'); if (sbDesign) sbDesign.addEventListener('click', openDesign);
    const setDesClick2 = document.getElementById('settings-design-btn'); if (setDesClick2) setDesClick2.addEventListener('click', openDesign);
    document.getElementById('close-design-modal').addEventListener('click', () => { designModal.classList.remove('open'); syncModalBodyLock(); });
    designModal.addEventListener('click', (e) => { if (e.target === designModal) { designModal.classList.remove('open'); syncModalBodyLock(); } });
    document.querySelectorAll('[data-accent-pick]').forEach((b) => b.addEventListener('click', () => { state.accent = b.dataset.accentPick; renderAll(); showToast(`Accent: ${state.accent}`, false); }));
    document.querySelectorAll('.sim-state-btn').forEach((b) => b.addEventListener('click', () => renderStateSim(b.dataset.simState)));
    document.getElementById('close-receipt-modal').addEventListener('click', () => { document.getElementById('receipt-modal').classList.remove('open'); syncModalBodyLock(); });
    document.getElementById('receipt-modal').addEventListener('click', (e) => { if (e.target.id === 'receipt-modal') { e.target.classList.remove('open'); syncModalBodyLock(); } });

    let lastViewportWidth = window.innerWidth;
    window.addEventListener('resize', () => {
      updateVisualViewportVar();
      if (window.innerWidth === lastViewportWidth) return;
      lastViewportWidth = window.innerWidth;
      if (state.activeView === 'pulse') renderPulse();
      if (state.activeView === 'wealth') renderWealth();
    });

    N.bindAndroidBack(() => {
      if (!lockOverlay.classList.contains('hidden')) return true;
      if (quickModal.classList.contains('open')) { closeQuickAdd(); return true; }
      if (editModal.classList.contains('open')) { closeEditModal(); return true; }
      if (designModal.classList.contains('open')) { designModal.classList.remove('open'); syncModalBodyLock(); return true; }
      const rModal = document.getElementById('receipt-modal');
      if (rModal.classList.contains('open')) { rModal.classList.remove('open'); syncModalBodyLock(); return true; }
      if (state.activeView !== 'pulse') { setActiveView('pulse'); renderAll(); return true; }
      return false;
    });

    return { openAppLock };
  }



  // --- OTHER ASSETS (Property, Vehicles, Fixed Deposits, Private Equity) ---
  function getOtherAssetValueMinor(asset, targetCurr = state.currency) {
    if (!asset) return 0;
    return C.convertAssetToBaseMinor(Number(asset.currentValue) || 0, asset.currency || targetCurr, targetCurr, buildEffectiveAssetRates());
  }

  function openAddOtherAssetSheet(existing = null) {
    const isEdit = Boolean(existing);
    const allOpts = C.ALL_BILL_CURRENCIES.map((code) => `<option value="${code}" ${(existing ? existing.currency : state.currency) === code ? 'selected' : ''}>${code}</option>`).join('');
    const types = [
      { id: 'property', label: '🏠 Real Estate / Plot', defaultZakat: true },
      { id: 'home', label: '🏡 Personal Residence (Exempt)', defaultZakat: false },
      { id: 'vehicle', label: '🚗 Vehicle / Car (Exempt)', defaultZakat: false },
      { id: 'deposit', label: '🏦 Fixed Deposit / Savings Cert', defaultZakat: true },
      { id: 'business', label: '💼 Private Business / Equity', defaultZakat: true },
      { id: 'other', label: '✨ Collectibles / Other', defaultZakat: false }
    ];
    const selType = existing ? existing.assetType : 'property';
    const typeOpts = types.map((t) => `<option value="${t.id}" ${t.id === selType ? 'selected' : ''}>${t.label}</option>`).join('');

    openEditModal(isEdit ? 'Edit Asset' : 'Add Other Asset', `
      <div><label class="field-label">Asset Category</label><select id="oa-type-sel" name="assetType">${typeOpts}</select></div>
      <div><label class="field-label">Asset Name</label><input name="name" placeholder="e.g. DHA Plot, Toyota Land Cruiser, Savings Cert" value="${escapeHtml(existing ? existing.name : '')}" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Native Currency</label><select name="currency">${allOpts}</select></div>
        <div><label class="field-label">Purchase Cost</label><input name="purchaseCost" type="number" step="any" min="0" value="${existing ? existing.purchaseCost : ''}" placeholder="0" class="tabular" /></div>
      </div>
      <div><label class="field-label">Current Estimated Value</label><input name="currentValue" type="number" step="any" min="0" value="${existing ? existing.currentValue : ''}" placeholder="0" class="tabular" required /></div>
      <label class="card-elevated flex-between" style="padding:10px 12px; cursor:pointer; gap:10px;">
        <div>
          <div class="text-xs fw-bold">Include in Zakat Calculation</div>
          <div class="text-xxs text-muted">If checked, we'll remind you to refresh its value near your Zakat due date. Personal cars & homes stay quiet.</div>
        </div>
        <input id="oa-zakat-chk" name="zakatable" type="checkbox" ${(existing ? existing.zakatable : true) ? 'checked' : ''} style="width:auto;" />
      </label>
    `, (fd) => {
      const name = (fd.get('name') || '').trim();
      const assetType = fd.get('assetType') || 'property';
      const currency = fd.get('currency') || state.currency;
      const purchaseCost = Math.max(0, parseFloat(fd.get('purchaseCost')) || 0);
      const currentValue = Math.max(0, parseFloat(fd.get('currentValue')) || 0);
      const zakatable = Boolean(document.getElementById('oa-zakat-chk')?.checked);
      if (!name || currentValue <= 0) { showToast('Enter a valid name and current value', false); return false; }
      if (!Array.isArray(state.otherAssets)) state.otherAssets = [];
      if (isEdit) {
        existing.name = name; existing.assetType = assetType; existing.currency = currency;
        existing.purchaseCost = purchaseCost; existing.currentValue = currentValue;
        existing.zakatable = zakatable; existing.updatedAtISO = C.todayISO();
        showToast(`Updated "${name}"`, false);
      } else {
        state.otherAssets.push({
          id: 'oa_' + Date.now(), name, assetType, currency, purchaseCost, currentValue,
          zakatable, updatedAtISO: C.todayISO()
        });
        showToast(`Added "${name}" to Net Worth`, false);
      }
    }, isEdit ? 'Save Changes' : 'Add to Net Worth');

    const typeSel = document.getElementById('oa-type-sel');
    const zkChk = document.getElementById('oa-zakat-chk');
    if (typeSel && zkChk && !isEdit) {
      typeSel.addEventListener('change', () => {
        const hit = types.find((t) => t.id === typeSel.value);
        if (hit) zkChk.checked = hit.defaultZakat;
      });
    }
  }

  function openQuickRevalueAsset(asset) {
    openEditModal(`Update Value • ${asset.name}`, `
      <div class="text-xs text-muted">Last updated: ${C.fmtShort(asset.updatedAtISO || C.todayISO())} • Native currency: <strong>${escapeHtml(asset.currency)}</strong></div>
      <div><label class="field-label">New Estimated Value (${escapeHtml(asset.currency)})</label><input name="currentValue" type="number" step="any" min="0" value="${asset.currentValue}" class="tabular" required /></div>
    `, (fd) => {
      const val = Math.max(0, parseFloat(fd.get('currentValue')) || 0);
      if (val <= 0) { showToast('Value must be greater than 0', false); return false; }
      asset.currentValue = val;
      asset.updatedAtISO = C.todayISO();
      showToast(`Refreshed value for "${asset.name}"`, false);
    }, 'Update Value');
  }

  function renderOtherAssets() {
    const grid = document.getElementById('other-assets-grid');
    const totalEl = document.getElementById('other-assets-total');
    const subEl = document.getElementById('other-assets-sub');
    const banner = document.getElementById('other-assets-zakat-banner');
    const bannerTxt = document.getElementById('other-assets-zakat-text');
    if (!grid) return;
    const c = state.currency;
    const list = Array.isArray(state.otherAssets) ? state.otherAssets : [];
    const totalMinor = list.reduce((s, a) => s + getOtherAssetValueMinor(a, c), 0);
    const zkMinor = list.filter((a) => a.zakatable).reduce((s, a) => s + getOtherAssetValueMinor(a, c), 0);
    if (totalEl) totalEl.textContent = C.formatMoney(totalMinor, c);
    if (subEl) subEl.textContent = list.length
      ? `${list.length} asset${list.length === 1 ? '' : 's'} tracked • Zakatable portion: ${C.formatMoney(zkMinor, c)}`
      : 'Real estate, vehicles, fixed deposits & private equity — auto-converted to ' + c;

    const z = C.computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor);
    const stale = z.staleZakatableAssets || [];
    if (banner && bannerTxt) {
      if (stale.length > 0) {
        bannerTxt.textContent = `Zakat due in ${z.hawlDaysRemaining} day${z.hawlDaysRemaining === 1 ? '' : 's'} — ${stale.length} zakatable asset${stale.length === 1 ? '' : 's'} due for a value check.`;
        banner.classList.remove('hidden');
      } else {
        banner.classList.add('hidden');
      }
    }

    if (!list.length) {
      grid.innerHTML = `<div class="card-surface empty-state-box" style="grid-column:1/-1;">
        <svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M8 22L24 10l16 12v16a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V22Z" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.7"/><path d="M19 40V28h10v12" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.85"/></svg>
        <div class="text-xs text-muted">No other assets added yet. Add property, a car, or fixed deposits to complete your Net Worth.</div>
      </div>`;
      return;
    }

    const icons = { property: '🏠', home: '🏡', vehicle: '🚗', deposit: '🏦', business: '💼', other: '✨' };
    grid.innerHTML = list.map((a) => {
      const valBase = getOtherAssetValueMinor(a, c);
      const costBase = C.convertAssetToBaseMinor(Number(a.purchaseCost) || 0, a.currency || c, c, buildEffectiveAssetRates());
      const diff = costBase > 0 ? valBase - costBase : 0;
      const pct = costBase > 0 ? Math.round((diff / costBase) * 100) : null;
      const needsZakatCheck = stale.some((x) => x.id === a.id);
      return `<div class="card-surface stack-sm" style="padding:14px;">
        <div class="flex-between" style="gap:8px;">
          <div class="flex-row" style="gap:8px; min-width:0;">
            <span style="font-size:20px;">${icons[a.assetType] || '✨'}</span>
            <div style="min-width:0;">
              <div class="fw-bold text-sm truncate">${escapeHtml(a.name)}</div>
              <div class="text-xxs text-muted">Updated ${C.fmtShort(a.updatedAtISO || C.todayISO())}${a.currency !== c ? ` • ${escapeHtml(a.currency)} ${Number(a.currentValue).toLocaleString('en-US')}` : ''}</div>
            </div>
          </div>
          <span class="tag-chip ${a.zakatable ? 'tag-gold' : ''}" style="font-size:10px; flex-shrink:0;">${a.zakatable ? 'Zakatable' : 'Exempt'}</span>
        </div>
        <div class="flex-between" style="align-items:baseline;">
          <div class="sensitive tabular fw-extra" style="font-size:18px;">${C.formatMoney(valBase, c)}</div>
          ${pct !== null ? `<span class="text-xxs fw-bold ${diff >= 0 ? 'text-accent' : 'text-rose'}">${diff >= 0 ? '+' : ''}${pct}% vs cost</span>` : ''}
        </div>
        ${needsZakatCheck ? '<div class="text-xxs fw-bold" style="color:#E5B85C;">Zakat due soon — confirm current market value</div>' : ''}
        <div class="flex-between" style="gap:6px; padding-top:4px;">
          <button type="button" class="btn-secondary oa-reval-btn" data-oa-id="${a.id}" style="flex:1; padding:6px 10px; font-size:12px;">Update Value</button>
          <button type="button" class="icon-btn oa-edit-btn" data-oa-id="${a.id}" aria-label="Edit asset">${C.icon('pencil', 14)}</button>
          <button type="button" class="icon-btn oa-del-btn" data-oa-id="${a.id}" aria-label="Delete asset">${C.icon('trash', 14)}</button>
        </div>
      </div>`;
    }).join('');

    grid.querySelectorAll('.oa-reval-btn').forEach((btn) => btn.addEventListener('click', () => {
      const item = state.otherAssets.find((x) => x.id === btn.dataset.oaId);
      if (item) openQuickRevalueAsset(item);
    }));
    grid.querySelectorAll('.oa-edit-btn').forEach((btn) => btn.addEventListener('click', () => {
      const item = state.otherAssets.find((x) => x.id === btn.dataset.oaId);
      if (item) openAddOtherAssetSheet(item);
    }));
    grid.querySelectorAll('.oa-del-btn').forEach((btn) => btn.addEventListener('click', () => {
      state.otherAssets = state.otherAssets.filter((x) => x.id !== btn.dataset.oaId);
      renderAll();
      showToast('Removed asset', false);
    }));
  }

  // --- CELEBRATION CONFETTI MICRO-INTERACTION ---
  function triggerCelebration() {
    const canvas = document.getElementById('mizan-confetti-canvas');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.style.display = 'block';
    const colors = ['#10B981', '#34D399', '#E5B85C', '#38BDF8', '#A78BFA', '#FFFFFF'];
    const parts = Array.from({ length: 58 }, () => ({
      x: canvas.width * (0.25 + Math.random() * 0.5),
      y: canvas.height * 0.38,
      vx: (Math.random() - 0.5) * 9,
      vy: -4 - Math.random() * 8,
      size: 4 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * Math.PI * 2,
      vrot: (Math.random() - 0.5) * 0.25,
      life: 1
    }));
    let frame = 0;
    const step = () => {
      frame++;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      parts.forEach((p) => {
        p.x += p.vx; p.y += p.vy; p.vy += 0.28; p.rot += p.vrot; p.life -= 0.016;
        if (p.life > 0 && p.y < canvas.height + 20) {
          alive = true;
          ctx.save();
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
          ctx.restore();
        }
      });
      if (alive && frame < 95) requestAnimationFrame(step);
      else { ctx.clearRect(0, 0, canvas.width, canvas.height); canvas.style.display = 'none'; }
    };
    requestAnimationFrame(step);
  }

  // --- INTERACTIVE ANALYTICS: CATEGORY DONUT + 6-CYCLE CASH-FLOW BARS ---
  function renderPulseAnalytics(scopeTx, c) {
    const donutEl = document.getElementById('pulse-donut-chart');
    const barEl = document.getElementById('pulse-cashflow-chart');
    if (!donutEl || !barEl) return;

    const catTotals = {};
    let totalExp = 0;
    scopeTx.filter((t) => t.type === 'expense').forEach((t) => {
      catTotals[t.category] = (catTotals[t.category] || 0) + t.amountMinor;
      totalExp += t.amountMinor;
    });
    const entries = Object.entries(catTotals).sort((a, b) => b[1] - a[1]).slice(0, 6);
    if (!entries.length || totalExp <= 0) {
      donutEl.innerHTML = '<div class="text-xs text-muted" style="padding:28px 0;">Log expenses to see your interactive category breakdown.</div>';
    } else {
      const r = 56, circ = 2 * Math.PI * r;
      let offset = 0;
      const slices = entries.map(([cat, amt]) => {
        const meta = getCatMeta(cat);
        const pct = amt / totalExp;
        const dash = Math.max(2, pct * circ);
        const seg = { cat, amt, pct: Math.round(pct * 100), color: meta.color || '#10B981', icon: meta.icon || '•', dash, offset };
        offset += dash;
        return seg;
      });
      donutEl.innerHTML = `
        <svg viewBox="0 0 150 150" width="148" height="148" aria-label="Category spending donut chart">
          <circle cx="75" cy="75" r="${r}" fill="none" stroke="var(--border)" stroke-width="18" />
          ${slices.map((s) => `<circle class="chart-svg-hit donut-slice" data-dcat="${escapeHtml(s.cat)}" data-damt="${escapeHtml(C.formatMoney(s.amt, c))}" data-dpct="${s.pct}" cx="75" cy="75" r="${r}" fill="none" stroke="${s.color}" stroke-width="18" stroke-dasharray="${s.dash} ${circ - s.dash}" stroke-dashoffset="${-s.offset}" transform="rotate(-90 75 75)" />`).join('')}
          <text id="donut-center-lbl" x="75" y="70" text-anchor="middle" fill="var(--muted)" font-size="9.5" font-weight="600">TOTAL SPENT</text>
          <text id="donut-center-val" x="75" y="86" text-anchor="middle" fill="var(--text)" font-size="11.5" font-weight="800" class="tabular">${escapeHtml(C.formatMoney(totalExp, c))}</text>
        </svg>
        <div class="donut-legend">
          ${slices.map((s) => `<button type="button" class="donut-leg-btn" data-dcat="${escapeHtml(s.cat)}" data-damt="${escapeHtml(C.formatMoney(s.amt, c))}" data-dpct="${s.pct}">
            <span class="flex-row truncate" style="gap:5px;"><span class="donut-swatch" style="background:${s.color};"></span><span class="truncate">${escapeHtml(s.cat)}</span></span>
            <strong class="tabular">${s.pct}%</strong>
          </button>`).join('')}
        </div>`;
      const pill = document.getElementById('donut-hover-pill');
      const cLbl = document.getElementById('donut-center-lbl');
      const cVal = document.getElementById('donut-center-val');
      donutEl.querySelectorAll('[data-dcat]').forEach((el) => {
        const showTip = () => {
          if (pill) pill.textContent = `${el.dataset.dcat}: ${el.dataset.damt} (${el.dataset.dpct}%)`;
          if (cLbl) cLbl.textContent = el.dataset.dcat.slice(0, 14).toUpperCase();
          if (cVal) cVal.textContent = el.dataset.damt;
        };
        el.addEventListener('mouseenter', showTip);
        el.addEventListener('click', () => {
          showTip();
          activeCatFilter = activeCatFilter === el.dataset.dcat ? '' : el.dataset.dcat;
          renderPulse();
        });
      });
    }

    const cycles = [];
    for (let off = -5; off <= 0; off++) {
      const b = C.getCycleBounds(off, state.paydayDay, state.weekendRule);
      const txs = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, b));
      const inc = txs.filter((t) => t.type === 'income' && isSalaryBudgetAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
      const exp = txs.filter((t) => isSalaryCycleSpend(t)).reduce((s, t) => s + t.amountMinor, 0);
      const sav = txs.filter((t) => isSalaryCycleSaving(t) || isSalaryCycleInvestment(t)).reduce((s, t) => s + t.amountMinor, 0);
      cycles.push({ label: b.shortMonth, inc, exp, sav });
    }
    const maxVal = Math.max(1, ...cycles.flatMap((x) => [x.inc, x.exp, x.sav]));
    const W = 310, H = 148, padB = 24, padT = 12, plotH = H - padB - padT;
    const grpW = W / cycles.length;
    barEl.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:175px;" aria-label="6-cycle cash flow chart">
        ${cycles.map((cy, i) => {
          const x0 = i * grpW + 8;
          const bw = 9;
          const hInc = Math.max(2, Math.round((cy.inc / maxVal) * plotH));
          const hExp = Math.max(2, Math.round((cy.exp / maxVal) * plotH));
          const hSav = Math.max(2, Math.round((cy.sav / maxVal) * plotH));
          const tip = `${cy.label}: In ${C.formatMoney(cy.inc, c)} • Out ${C.formatMoney(cy.exp, c)} • Saved ${C.formatMoney(cy.sav, c)}`;
          return `<g class="chart-svg-hit cf-bar-grp" data-cftip="${escapeHtml(tip)}">
            <rect x="${x0}" y="${padT + plotH - hInc}" width="${bw}" height="${hInc}" rx="3" fill="#34D399" />
            <rect x="${x0 + bw + 3}" y="${padT + plotH - hExp}" width="${bw}" height="${hExp}" rx="3" fill="#F43F5E" />
            <rect x="${x0 + (bw + 3) * 2}" y="${padT + plotH - hSav}" width="${bw}" height="${hSav}" rx="3" fill="#38BDF8" />
            <text x="${x0 + 15}" y="${H - 6}" text-anchor="middle" fill="var(--muted)" font-size="9">${escapeHtml(cy.label)}</text>
          </g>`;
        }).join('')}
      </svg>`;
    const cfPill = document.getElementById('cashflow-hover-pill');
    barEl.querySelectorAll('.cf-bar-grp').forEach((g) => {
      const upd = () => { if (cfPill) cfPill.textContent = g.dataset.cftip; };
      g.addEventListener('mouseenter', upd);
      g.addEventListener('click', upd);
    });
  }

  // --- INTERACTIVE WEALTH: NET WORTH GROWTH CURVE ---
  function renderNetWorthCurve() {
    const el = document.getElementById('wealth-nw-curve');
    const deltaEl = document.getElementById('nw-curve-delta');
    if (!el) return;
    const c = state.currency;
    const nwNow = computeNetWorthBreakdown(c).netWorthMinor;
    const pts = [];
    let running = nwNow;
    for (let off = 0; off >= -5; off--) {
      const b = C.getCycleBounds(off, state.paydayDay, state.weekendRule);
      pts.unshift({ label: b.shortMonth, val: Math.max(0, running) });
      const txs = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, b));
      const netFlow = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountMinor, 0) - txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountMinor, 0);
      running = Math.max(0, running - (netFlow || Math.round(nwNow * 0.025)));
    }
    const first = pts[0].val || 1;
    const pctDiff = Math.round(((nwNow - first) / Math.max(1, first)) * 100);
    if (deltaEl) deltaEl.textContent = `${pctDiff >= 0 ? '+' : ''}${pctDiff}% (6 cycles)`;
    const minV = Math.min(...pts.map((p) => p.val)) * 0.92;
    const maxV = Math.max(1, ...pts.map((p) => p.val)) * 1.04;
    const W = 540, H = 150, padX = 28, padT = 18, padB = 26;
    const coords = pts.map((p, i) => ({
      ...p,
      x: padX + (i / (pts.length - 1)) * (W - padX * 2),
      y: padT + (1 - (p.val - minV) / Math.max(1, maxV - minV)) * (H - padT - padB)
    }));
    const linePath = coords.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
    const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${H - padB} L${coords[0].x.toFixed(1)},${H - padB} Z`;
    el.innerHTML = `
      <svg viewBox="0 0 ${W} ${H}" style="width:100%; height:auto; max-height:165px;" aria-label="Net worth growth curve">
        <defs>
          <linearGradient id="nwGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#10B981" stop-opacity="0.38" />
            <stop offset="100%" stop-color="#10B981" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#nwGrad)" />
        <path d="${linePath}" fill="none" stroke="#10B981" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        ${coords.map((p) => `<g class="chart-svg-hit nw-pt" data-nwtip="${escapeHtml(p.label + ': ' + C.formatMoney(p.val, c))}">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="#10B981" stroke="var(--card)" stroke-width="2" />
          <text x="${p.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="var(--muted)" font-size="10">${escapeHtml(p.label)}</text>
        </g>`).join('')}
      </svg>`;
    el.querySelectorAll('.nw-pt').forEach((g) => {
      const upd = () => { if (deltaEl) deltaEl.textContent = g.dataset.nwtip; };
      g.addEventListener('mouseenter', upd);
      g.addEventListener('click', upd);
    });
  }

  // --- PRINTABLE MONTHLY WEALTH & ZAKAT REPORT (PDF) ---
  function openMonthlyReportModal() {
    const modal = document.getElementById('report-modal');
    const body = document.getElementById('report-print-body');
    if (!modal || !body) return;
    const c = state.currency;
    const range = getActivePeriodRange();
    const txs = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
    const inc = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountMinor, 0);
    const exp = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountMinor, 0);
    const sav = txs.filter((t) => t.type === 'saving').reduce((s, t) => s + t.amountMinor, 0);
    const inv = txs.filter((t) => t.type === 'investment').reduce((s, t) => s + t.amountMinor, 0);
    const nw = computeNetWorthBreakdown(c).netWorthMinor;
    const z = C.computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor);
    const catTotals = {};
    txs.filter((t) => t.type === 'expense').forEach((t) => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amountMinor; });
    const topCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

    body.innerHTML = `
      <div class="flex-between" style="border-bottom:1px solid var(--border); padding-bottom:10px;">
        <div>
          <div class="fw-extra" style="font-size:18px;">${escapeHtml(state.brandName || 'Mizan Wealth')} — Financial Statement</div>
          <div class="text-xs text-muted">Period: ${escapeHtml(range.label)} • Currency: ${escapeHtml(c)} • Generated ${C.todayISO()}</div>
        </div>
        <div style="text-align:end;">
          <div class="text-xxs text-muted">Total Net Worth</div>
          <div class="tabular fw-extra text-accent" style="font-size:18px;">${C.formatMoney(nw, c)}</div>
        </div>
      </div>
      <div class="grid-4">
        <div class="card-elevated" style="padding:10px;"><div class="text-xxs text-muted">Income</div><div class="tabular fw-bold text-accent">${C.formatMoney(inc, c)}</div></div>
        <div class="card-elevated" style="padding:10px;"><div class="text-xxs text-muted">Spent</div><div class="tabular fw-bold">${C.formatMoney(exp, c)}</div></div>
        <div class="card-elevated" style="padding:10px;"><div class="text-xxs text-muted">Saved</div><div class="tabular fw-bold text-accent">${C.formatMoney(sav, c)}</div></div>
        <div class="card-elevated" style="padding:10px;"><div class="text-xxs text-muted">Invested</div><div class="tabular fw-bold text-sky">${C.formatMoney(inv, c)}</div></div>
      </div>
      <div class="grid-2">
        <div class="card-elevated stack-sm" style="padding:12px;">
          <div class="text-xs fw-bold">Spending Breakdown</div>
          ${topCats.length ? topCats.map(([cat, amt]) => `<div class="flex-between text-xs"><span>${escapeHtml(cat)}</span><strong class="tabular">${C.formatMoney(amt, c)}</strong></div>`).join('') : '<div class="text-xs text-muted">No expenses in this period.</div>'}
        </div>
        <div class="card-elevated stack-sm" style="padding:12px;">
          <div class="text-xs fw-bold">4-Madhhab Zakat Summary (${escapeHtml(z.madhhab.toUpperCase())})</div>
          <div class="flex-between text-xs"><span>Net Zakatable Wealth</span><strong class="tabular">${C.formatMoney(z.netZakatable, c)}</strong></div>
          <div class="flex-between text-xs"><span>Nisab (${escapeHtml(z.nisabBasis)})</span><strong class="tabular">${C.formatMoney(z.nisabMinor, c)}</strong></div>
          <div class="flex-between text-xs"><span>Zakat Remaining Due</span><strong class="tabular text-accent">${C.formatMoney(z.remainingDue, c)}</strong></div>
          <div class="flex-between text-xs"><span>Hawl Progress</span><strong class="tabular">${z.elapsedDays} / 354 days</strong></div>
        </div>
      </div>
      <div class="card-elevated stack-sm" style="padding:12px;">
        <div class="text-xs fw-bold">Account Balances</div>
        ${getActiveAccounts(true).map((a) => `<div class="flex-between text-xs"><span>${escapeHtml(a.name)}</span><strong class="tabular">${C.formatMoney(a.balanceMinor, c)}</strong></div>`).join('')}
      </div>
    `;
    modal.classList.add('open');
    syncModalBodyLock();
  }


  function pdfAscii(str) {
    return String(str || '')
      .replace(/[\u2013\u2014]/g, '-')
      .replace(/[\u2022]/g, '*')
      .replace(/[\u2192]/g, '->')
      .replace(/[^\x20-\x7E]/g, ' ')
      .replace(/\\/g, '\\\\')
      .replace(/\(/g, '\\(')
      .replace(/\)/g, '\\)');
  }

  function buildReportPdfBytes(reportData) {
    const pageW = 595, pageH = 842, margin = 46;
    const pages = [];
    let ops = [];
    let y = pageH - margin;

    const pushPage = () => {
      if (ops.length) pages.push(ops.join('\n'));
      ops = [];
      y = pageH - margin;
    };
    const ensureSpace = (need) => {
      if (y - need < margin + 24) pushPage();
    };
    const drawRect = (x, yy, w, h, r, g, b) => {
      ops.push(`${r} ${g} ${b} rg ${x.toFixed(1)} ${yy.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)} re f`);
    };
    const drawLine = (x1, y1, x2, y2, r, g, b) => {
      ops.push(`${r} ${g} ${b} RG 0.6 w ${x1.toFixed(1)} ${y1.toFixed(1)} m ${x2.toFixed(1)} ${y2.toFixed(1)} l S`);
    };
    const drawText = (x, yy, text, size, bold, r, g, b) => {
      ops.push(`BT /${bold ? 'F2' : 'F1'} ${size} Tf ${r} ${g} ${b} rg 1 0 0 1 ${x.toFixed(1)} ${yy.toFixed(1)} Tm (${pdfAscii(text)}) Tj ET`);
    };
    const drawRight = (rightX, yy, text, size, bold, r, g, b) => {
      const clean = pdfAscii(text);
      const approxW = clean.length * size * (bold ? 0.54 : 0.50);
      drawText(Math.max(margin, rightX - approxW), yy, text, size, bold, r, g, b);
    };

    // Header Banner
    drawRect(margin, y - 58, pageW - margin * 2, 58, 0.05, 0.43, 0.32);
    drawText(margin + 16, y - 26, `${reportData.brand} - Financial & Zakat Report`, 15, true, 1, 1, 1);
    drawText(margin + 16, y - 44, `Period: ${reportData.period}   |   Currency: ${reportData.currency}   |   Generated: ${reportData.date}`, 9.5, false, 0.85, 0.96, 0.92);
    y -= 78;

    // Net Worth Hero Strip
    drawRect(margin, y - 44, pageW - margin * 2, 44, 0.95, 0.97, 0.96);
    drawText(margin + 14, y - 18, 'TOTAL NET WORTH', 8.5, true, 0.35, 0.42, 0.40);
    drawText(margin + 14, y - 35, reportData.netWorth, 15, true, 0.05, 0.43, 0.32);
    drawRight(pageW - margin - 14, y - 18, '4-MADHHAB ZAKAT DUE', 8.5, true, 0.35, 0.42, 0.40);
    drawRight(pageW - margin - 14, y - 35, reportData.zakatDue, 15, true, 0.09, 0.12, 0.16);
    y -= 62;

    // 4-Column Cash Flow Summary
    const colW = (pageW - margin * 2 - 18) / 4;
    const stats = [
      ['INCOME', reportData.income],
      ['SPENT', reportData.spent],
      ['SAVED', reportData.saved],
      ['INVESTED', reportData.invested]
    ];
    stats.forEach((st, idx) => {
      const bx = margin + idx * (colW + 6);
      drawRect(bx, y - 40, colW, 40, 0.96, 0.97, 0.98);
      drawText(bx + 10, y - 15, st[0], 8, true, 0.42, 0.46, 0.50);
      drawText(bx + 10, y - 31, st[1], 11, true, 0.09, 0.12, 0.16);
    });
    y -= 60;

    const addSection = (title, rows) => {
      ensureSpace(46);
      drawText(margin, y, title.toUpperCase(), 10, true, 0.05, 0.43, 0.32);
      drawLine(margin, y - 5, pageW - margin, y - 5, 0.82, 0.86, 0.88);
      y -= 20;
      if (!rows.length) {
        drawText(margin + 4, y, 'No entries recorded.', 9.5, false, 0.45, 0.48, 0.52);
        y -= 22;
        return;
      }
      rows.forEach(([label, val], idx) => {
        ensureSpace(22);
        if (idx % 2 === 0) drawRect(margin, y - 5, pageW - margin * 2, 18, 0.98, 0.985, 0.99);
        drawText(margin + 6, y, label, 9.5, false, 0.12, 0.15, 0.19);
        drawRight(pageW - margin - 6, y, val, 9.5, true, 0.09, 0.12, 0.16);
        y -= 19;
      });
      y -= 12;
    };

    addSection('Spending Breakdown', reportData.categories);
    addSection(`4-Madhhab Zakat Summary (${reportData.madhhab})`, reportData.zakatRows);
    addSection('Account Balances', reportData.accounts);
    if (reportData.otherAssets.length) addSection('Other Assets', reportData.otherAssets);

    // Footer on last page
    drawLine(margin, 36, pageW - margin, 36, 0.85, 0.87, 0.90);
    drawText(margin, 24, 'Generated locally & privately by Mizan Wealth (100% on-device).', 8, false, 0.48, 0.52, 0.56);
    pushPage();

    // Assemble PDF 1.4 objects
    const objs = [];
    const addObj = (body) => { objs.push(body); return objs.length; };
    const catalogId = addObj(''); // 1
    const pagesId = addObj('');   // 2
    const f1Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
    const f2Id = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
    const pageIds = [];
    pages.forEach((stream) => {
      const contentId = addObj(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`);
      const pageId = addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 ${pageW} ${pageH}] /Resources << /Font << /F1 ${f1Id} 0 R /F2 ${f2Id} 0 R >> >> /Contents ${contentId} 0 R >>`);
      pageIds.push(pageId);
    });
    objs[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
    objs[pagesId - 1] = `<< /Type /Pages /Kids [${pageIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${pageIds.length} >>`;

    let pdf = '%PDF-1.4\n';
    const offsets = [0];
    objs.forEach((body, idx) => {
      offsets.push(pdf.length);
      pdf += `${idx + 1} 0 obj\n${body}\nendobj\n`;
    });
    const xrefStart = pdf.length;
    pdf += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n`;
    for (let i = 1; i <= objs.length; i++) {
      pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size ${objs.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;
    const bytes = new Uint8Array(pdf.length);
    for (let i = 0; i < pdf.length; i++) bytes[i] = pdf.charCodeAt(i) & 0xff;
    return bytes;
  }

  function downloadMonthlyReportPdf() {
    const c = state.currency;
    const range = getActivePeriodRange();
    const txs = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
    const inc = txs.filter((t) => t.type === 'income').reduce((s, t) => s + t.amountMinor, 0);
    const exp = txs.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amountMinor, 0);
    const sav = txs.filter((t) => t.type === 'saving').reduce((s, t) => s + t.amountMinor, 0);
    const inv = txs.filter((t) => t.type === 'investment').reduce((s, t) => s + t.amountMinor, 0);
    const nw = computeNetWorthBreakdown(c).netWorthMinor;
    const z = C.computeZakat(state, getActiveAccounts, getHoldingValueMinor, getGoldLotValueMinor, getOtherAssetValueMinor);
    const catTotals = {};
    txs.filter((t) => t.type === 'expense').forEach((t) => { catTotals[t.category] = (catTotals[t.category] || 0) + t.amountMinor; });
    const topCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

    const pdfBytes = buildReportPdfBytes({
      brand: state.brandName || 'Mizan Wealth',
      period: range.label,
      currency: c,
      date: C.todayISO(),
      netWorth: C.formatMoney(nw, c),
      zakatDue: C.formatMoney(z.remainingDue, c),
      income: C.formatMoney(inc, c),
      spent: C.formatMoney(exp, c),
      saved: C.formatMoney(sav, c),
      invested: C.formatMoney(inv, c),
      categories: topCats.map(([cat, amt]) => [cat, C.formatMoney(amt, c)]),
      madhhab: z.madhhab.toUpperCase(),
      zakatRows: [
        ['Net Zakatable Wealth', C.formatMoney(z.netZakatable, c)],
        [`Nisab Threshold (${z.nisabBasis})`, C.formatMoney(z.nisabMinor, c)],
        ['Zakat Remaining Due (2.5%)', C.formatMoney(z.remainingDue, c)],
        ['Hawl Progress', `${z.elapsedDays} / 354 lunar days`]
      ],
      accounts: getActiveAccounts(true).map((a) => [a.name, C.formatMoney(a.balanceMinor, c)]),
      otherAssets: (state.otherAssets || []).map((oa) => [oa.name, C.formatMoney(getOtherAssetValueMinor(oa), c)])
    });

    const filename = `Mizan-Wealth-Report-${C.todayISO()}.pdf`;
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 1000);
    showToast(`Downloaded ${filename}`, false);
  }

  // --- 3-STEP LUXURY WELCOME ONBOARDING ---
  function bindOnboardingAndReport() {
    const obModal = document.getElementById('onboarding-modal');
    const repModal = document.getElementById('report-modal');
    const openRepBtn = document.getElementById('open-pdf-report-btn');
    if (openRepBtn) openRepBtn.addEventListener('click', openMonthlyReportModal);

    const setPdfClick = document.getElementById('settings-pdf-btn');
    if (setPdfClick) setPdfClick.addEventListener('click', openMonthlyReportModal);
    const addOtherBtn = document.getElementById('open-add-other-asset-btn');
    if (addOtherBtn) addOtherBtn.addEventListener('click', () => openAddOtherAssetSheet(null));
    const jumpOtherBtn = document.getElementById('zakat-jump-other-btn');
    if (jumpOtherBtn) jumpOtherBtn.addEventListener('click', () => setWealthSub('other'));
    const closeRepBtn = document.getElementById('close-report-modal');
    if (closeRepBtn) closeRepBtn.addEventListener('click', () => { repModal.classList.remove('open'); syncModalBodyLock(); });
    if (repModal) repModal.addEventListener('click', (e) => { if (e.target === repModal) { repModal.classList.remove('open'); syncModalBodyLock(); } });
    const dlPdfBtn = document.getElementById('download-report-pdf-btn');
    if (dlPdfBtn) dlPdfBtn.addEventListener('click', downloadMonthlyReportPdf);
    const printBtn = document.getElementById('print-report-btn');
    if (printBtn) printBtn.addEventListener('click', () => {
      try { window.print(); } catch (_) { downloadMonthlyReportPdf(); }
    });

    if (!obModal) return;
    let obStep = 1;
    let obCurr = state.currency || 'QAR';
    const stepTitles = [
      'Step 1 of 4 • Your Smart Money Co-Pilot',
      'Step 2 of 4 • 2-Tap Logging & Zero Double Counting',
      'Step 3 of 4 • Grow Wealth, Gold & Zakat',
      'Step 4 of 4 • 15-Second Personal Setup'
    ];
    const syncObUI = () => {
      [1, 2, 3, 4].forEach((n) => {
        const el = document.getElementById(`ob-step-${n}`);
        if (el) el.classList.toggle('hidden', n !== obStep);
        const dot = obModal.querySelector(`[data-ob-dot="${n}"]`);
        if (dot) dot.classList.toggle('active', n <= obStep);
      });
      document.getElementById('ob-step-label').textContent = stepTitles[obStep - 1];
      document.getElementById('ob-back-btn').classList.toggle('hidden', obStep === 1);
      document.getElementById('ob-next-btn').textContent = obStep === 4 ? 'Launch Mizan Wealth ✨' : (obStep === 3 ? 'Personalize Now →' : 'Next →');
    };
    const openOb = () => {
      obStep = 1; obCurr = state.currency || 'QAR';
      obModal.querySelectorAll('[data-ob-curr]').forEach((b) => b.classList.toggle('active', b.dataset.obCurr === obCurr));
      document.getElementById('ob-lang-select').value = state.lang || 'en';
      document.getElementById('ob-payday-input').value = state.paydayDay || 25;
      document.getElementById('ob-weekend-select').value = state.weekendRule || 'Fri/Sat → Thu';
      const obRemSel = document.getElementById('ob-remit-select');
      if (obRemSel) {
        obRemSel.innerHTML = Object.values(C.REMITTANCE_WALLETS).map((r) => `<option value="${r.code}">${r.flag} ${r.code} — ${r.country}</option>`).join('') + '<option value="NONE">Hide Home Wallet</option>';
        obRemSel.value = state.modules.homeWallet ? (state.remitCurrency || 'PKR') : 'NONE';
      }
      syncObUI();
      obModal.classList.add('open');
      syncModalBodyLock();
    };

    const setObBtn = document.getElementById('settings-onboarding-btn');
    if (setObBtn) setObBtn.addEventListener('click', openOb);
    const closeOb = () => {
      try { localStorage.setItem('mizan_onboarded_v5', '1'); } catch (_) {}
      state.onboardingDone = true;
      obModal.classList.remove('open');
      syncModalBodyLock();
    };
    document.getElementById('close-onboarding-btn').addEventListener('click', closeOb);
    obModal.addEventListener('click', (e) => { if (e.target === obModal) closeOb(); });
    obModal.querySelectorAll('[data-ob-curr]').forEach((btn) => btn.addEventListener('click', () => {
      N.haptic('light');
      obCurr = btn.dataset.obCurr;
      obModal.querySelectorAll('[data-ob-curr]').forEach((b) => b.classList.toggle('active', b === btn));
    }));
    document.getElementById('ob-back-btn').addEventListener('click', () => {
      N.haptic('light');
      if (obStep > 1) { obStep--; syncObUI(); }
    });
    document.getElementById('ob-next-btn').addEventListener('click', () => {
      N.haptic('light');
      if (obStep < 4) { obStep++; syncObUI(); return; }
      const startEmpty = document.getElementById('ob-start-empty').checked;
      const newLang = document.getElementById('ob-lang-select').value;
      const newPayday = Math.max(1, Math.min(31, parseInt(document.getElementById('ob-payday-input').value, 10) || 25));
      const newWk = document.getElementById('ob-weekend-select').value;
      const newRemit = document.getElementById('ob-remit-select').value;
      if (startEmpty) {
        state = buildInitialState(obCurr, newRemit === 'NONE' ? 'PKR' : newRemit, true);
      } else if (obCurr !== state.currency) {
        const oldC = state.currency;
        state.currency = obCurr;
        Object.values(state.accounts).forEach((a) => { a.balanceMinor = C.convertBaseMinor(a.balanceMinor, oldC, obCurr); if (a.limitMinor) a.limitMinor = C.convertBaseMinor(a.limitMinor, oldC, obCurr); });
        state.transactions.forEach((t) => { t.amountMinor = C.convertBaseMinor(t.amountMinor, oldC, obCurr); });
        state.categories.forEach((k) => { k.budgetMinor = C.convertBaseMinor(k.budgetMinor, oldC, obCurr); });
      }
      state.lang = newLang;
      state.paydayDay = newPayday;
      state.weekendRule = newWk;
      if (newRemit === 'NONE') { state.modules.homeWallet = false; }
      else { state.modules.homeWallet = true; state.remitCurrency = newRemit; }
      state.onboardingDone = true;
      try { localStorage.setItem('mizan_onboarded_v5', '1'); } catch (_) {}
      closeOb();
      renderAll();
      triggerCelebration();
      showToast('Welcome to Mizan Wealth! You are all set.', false);
    });

    // Auto-launch ONLY for brand-new users (never existing users or restored backups)
    if (IS_BRAND_NEW_INSTALL && !state.onboardingDone && !(state.security && state.security.enabled)) {
      setTimeout(openOb, 340);
    }
  }

  function renderActiveTabOnly() {
    if (state.activeView === 'pulse') renderPulse();
    else if (state.activeView === 'accounts') renderAccounts();
    else if (state.activeView === 'wealth') renderWealth();
    else if (state.activeView === 'settings') renderSettings();
  }

  let deferredRenderTimer = null;
  function renderAll() {
    applyShellPreferences();
    applyModuleVisibility();
    syncDynamicDropdowns();
    renderActiveTabOnly();
    persistState();
    clearTimeout(deferredRenderTimer);
    deferredRenderTimer = setTimeout(() => {
      if (state.activeView !== 'pulse') renderPulse();
      if (state.activeView !== 'accounts') renderAccounts();
      if (state.activeView !== 'wealth') renderWealth();
      if (state.activeView !== 'settings') renderSettings();
    }, 16);
  }


  // --- NATIVE-STYLE SWIPE TO GO BACK (Drill-Down Screens) ---
  (function initSwipeBack() {
    let sx = 0, sy = 0, st = 0, lastDx = 0;
    let skip = false, dragging = false, activeCtx = null, animating = false;

    function getActiveDrilldown() {
      if (state.activeView === 'settings' && activeSettingsPage) {
        return {
          wrap: document.getElementById('settings-drilldown-wrap'),
          home: document.getElementById('settings-menu-home'),
          back: () => openSettingsPage(null)
        };
      }
      if (state.activeView === 'wealth' && state.wealthSub !== 'zakat' && activeAssetPage) {
        return {
          wrap: document.getElementById('wealth-assets-drilldown'),
          home: document.getElementById('wealth-assets-home'),
          back: () => openAssetPage(null)
        };
      }
      if (state.activeView === 'pulse' && pulseMiddleTab) {
        return {
          wrap: document.getElementById('pulse-drilldown'),
          home: document.getElementById('pulse-home'),
          back: () => openPulsePage(null)
        };
      }
      return null;
    }

    function resetWrap(el) {
      if (!el) return;
      el.style.transition = '';
      el.style.transform = '';
      el.style.opacity = '';
      el.style.willChange = '';
    }

    document.addEventListener('touchstart', (e) => {
      if (animating || !e.touches || e.touches.length !== 1) { skip = true; return; }
      const ctx = getActiveDrilldown();
      if (!ctx || !ctx.wrap) { skip = true; return; }
      const t = e.touches[0];
      sx = t.clientX; sy = t.clientY; st = Date.now(); lastDx = 0;
      dragging = false;
      activeCtx = ctx;
      const el = e.target;
      skip = Boolean(el && el.closest && el.closest('.pills-scroll, .kp-cat-strip, .segmented, input, textarea, select, [data-no-swipe]'));
    }, { passive: true });

    document.addEventListener('touchmove', (e) => {
      if (skip || !activeCtx || !activeCtx.wrap || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      const dx = t.clientX - sx;
      const dy = t.clientY - sy;
      if (!dragging) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx)) { skip = true; return; }
        const allowLeft = dx < -10;
        const allowEdgeRight = dx > 10 && sx < 75;
        if (allowLeft || allowEdgeRight) {
          dragging = true;
          activeCtx.wrap.style.transition = 'none';
          activeCtx.wrap.style.willChange = 'transform, opacity';
        } else {
          return;
        }
      }
      lastDx = dx;
      const w = Math.max(320, window.innerWidth);
      const progress = Math.min(1, Math.abs(dx) / w);
      activeCtx.wrap.style.transform = `translate3d(${dx}px, 0, 0)`;
      activeCtx.wrap.style.opacity = String(Math.max(0.35, 1 - progress * 0.65));
    }, { passive: true });

    function finishSwipe(cancelled) {
      if (!dragging || !activeCtx || !activeCtx.wrap) {
        dragging = false; activeCtx = null; return;
      }
      const ctx = activeCtx;
      const wrap = ctx.wrap;
      const dt = Math.max(1, Date.now() - st);
      const velocity = Math.abs(lastDx) / dt;
      const shouldGoBack = !cancelled && (Math.abs(lastDx) >= 72 || (velocity > 0.42 && Math.abs(lastDx) >= 38));
      dragging = false;
      activeCtx = null;

      if (shouldGoBack) {
        animating = true;
        const dir = lastDx < 0 ? -1 : 1;
        wrap.style.transition = 'transform 0.23s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease';
        wrap.style.transform = `translate3d(${dir * 100}%, 0, 0)`;
        wrap.style.opacity = '0';
        N.haptic('light');
        setTimeout(() => {
          ctx.back();
          resetWrap(wrap);
          if (ctx.home) {
            ctx.home.classList.remove('ios-page-reveal');
            void ctx.home.offsetWidth;
            ctx.home.classList.add('ios-page-reveal');
          }
          animating = false;
        }, 220);
      } else {
        wrap.style.transition = 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease';
        wrap.style.transform = 'translate3d(0, 0, 0)';
        wrap.style.opacity = '1';
        setTimeout(() => resetWrap(wrap), 230);
      }
    }

    document.addEventListener('touchend', () => finishSwipe(false), { passive: true });
    document.addEventListener('touchcancel', () => finishSwipe(true), { passive: true });
  })();

  const appActions = bindEvents();
  bindOnboardingAndReport();
  const autoSubLogged = processMonthlySubscriptions();
  setActiveView(state.activeView || 'pulse');
  state.accSub = 'wallets';
  setWealthSub(state.wealthSub || 'assets');
  openSettingsPage(null);
  renderAll();
  N.hideSplash();
  if (state.pinHash || state.biometricCredId) appActions.openAppLock();
  if (autoSubLogged > 0) showToast(`Auto-logged ${autoSubLogged} monthly subscription${autoSubLogged === 1 ? '' : 's'}`, false);

  if ('serviceWorker' in navigator && /^https?:$/.test(window.location.protocol) && !(N.isNativeApp && N.isNativeApp())) {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  }

  // Daily Catalog Refresh, Live FX, Live Metals & Live Investment Prices (non-blocking)
  C.refreshDailyCatalog(false).catch(() => {});
  C.fetchLiveFxRates().then((rates) => {
    if (rates) { state.liveFxUsd = rates; renderAll(); }
    return refreshLiveMetals(true);
  }).catch(() => refreshLiveMetals(true).catch(() => {}));
  if (state.holdings.length > 0) { refreshAllLivePrices(true).catch(() => {}); }
})();
