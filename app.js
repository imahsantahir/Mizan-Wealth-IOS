/* ============================================================================
   MIZAN WEALTH v5.0 — INTERACTIVE APPLICATION ENGINE
   Progressive Disclosure Sheets • Interactive Charts • Full Customizability
   ============================================================================ */
(async function () {
  'use strict';

  const C = window.MizanCore;
  const N = window.MizanNative || {
    haptic: () => {}, syncStatusBar: () => {}, hideSplash: () => {},
    bindAndroidBack: () => {}, isNativeApp: () => false
  };
  const STORAGE_KEY = 'mizan_wealth_v5';

  // A protected record replaces the plain value in one storage write.
  let unlocked=null, ledgerKey=null, salt, revision=0, pendingWrite=false;
  const lock=document.getElementById('ledger-lock');
  const protect=document.getElementById('secure-ledger');
  const readLedger=()=>localStorage.getItem(STORAGE_KEY);
  const envelope=()=>{try{return JSON.parse(readLedger())?.ledgerVersion}catch{return null}};
  function protectDialog(existing,ar){
    const copy=(en,arabic)=>ar?arabic:en;
    lock.dir=ar?'rtl':'ltr';
    const form=lock.querySelector('form'), key=form.querySelector('#lock-key'), again=form.querySelector('#lock-again');
    const error=form.querySelector('p'), submit=form.querySelector('[type=submit]'), cancel=form.querySelector('[type=button]');
    form.reset();error.textContent='';
    lock.querySelector('label').textContent=existing?copy('Enter your passphrase','أدخل عبارة المرور'):copy('Protect local records only. Receipt images and exports are separate. Save a backup first. A lost passphrase cannot be reset. Use 12 or more characters.','لحماية السجلات المحلية فقط. الصور والملفات المصدرة منفصلة. احفظ نسخة احتياطية أولاً. لا يمكن استعادة عبارة المرور. استخدم ١٢ حرفاً على الأقل.');
    again.hidden=cancel.hidden=!!existing;
    again.placeholder=copy('Repeat passphrase','كرر عبارة المرور');
    submit.textContent=existing?copy('Unlock','فتح'):copy('Protect records','حماية السجلات');
    cancel.textContent=copy('Cancel','إلغاء');
    lock.oncancel=e=>{if(existing||submit.disabled)e.preventDefault()};
    cancel.onclick=()=>{form.reset();lock.close()};
    lock.showModal();
    return new Promise(resolve=>{
      form.onsubmit=async e=>{
        e.preventDefault();
        if(!existing&&(key.value.trim().length<12||key.value!==again.value)){
          error.textContent=copy('Enter the same 12+ characters twice.','أدخل عبارة متطابقة من ١٢ حرفاً على الأقل مرتين.');return;
        }
        cancel.disabled=submit.disabled=true;
        try{
          salt=existing?existing.salt:Array.from(crypto.getRandomValues(new Uint8Array(16)));
          const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(key.value),'PBKDF2',false,['deriveKey']);
          const derived=await crypto.subtle.deriveKey({name:'PBKDF2',salt:new Uint8Array(salt),iterations:600000,hash:'SHA-256'},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
          if(existing){
            const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(existing.iv)},derived,Uint8Array.from(atob(existing.data),c=>c.charCodeAt(0)));
            unlocked=JSON.parse(new TextDecoder().decode(bytes));
          }else{
            const before=readLedger();
            const sealed=await seal(derived,ledgerJSON(),ar);
            if(before!==readLedger())throw Error('retry');
            localStorage.setItem(STORAGE_KEY,sealed);
          }
          ledgerKey=derived;form.reset();lock.close();resolve();
        }catch{
          error.textContent=copy('Could not open or protect these records. Check your passphrase and storage.','تعذر فتح السجلات أو حمايتها. تحقق من عبارة المرور ومساحة التخزين.');
        }finally{cancel.disabled=submit.disabled=false}
      };
    });
  }
  async function seal(key,json,ar){
    const iv=crypto.getRandomValues(new Uint8Array(12));
    const bytes=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(json)));
    let binary='';
    for(let i=0;i<bytes.length;i+=8192)binary+=String.fromCharCode(...bytes.subarray(i,i+8192));
    return JSON.stringify({ledgerVersion:1,ar,salt,iv:Array.from(iv),data:btoa(binary)});
  }
  function ledgerJSON(){return JSON.stringify({...state,lastDeleted:null,pendingReceiptDataUrl:null})}
  if(envelope()){
    N.hideSplash?.();
    const existing=JSON.parse(readLedger());
    await protectDialog(existing,existing.ar);
  }
  window.addEventListener('beforeunload',e=>{if(pendingWrite){e.preventDefault();e.returnValue=''}});
  protect.onclick=async()=>{
    if(ledgerKey){if(!pendingWrite)location.reload();return}
    await protectDialog(null,state.lang==='ar');
    renderAll();
  };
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
      accent: 'aurora',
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
      hawlStartDate: emptyMode ? today : prev2Cycle.startISO,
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
      smsDrafts: [],
      modules: {
        homeWallet: true, bills: true, goals: true, loans: true,
        investments: true, gold: true, zakat: true, household: true
      },
      categories: [
        { id: 'c1', name: 'Dine Out', icon: '🍽️', color: '#10B981', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(1200, code) },
        { id: 'c2', name: 'Grocery', icon: '🛒', color: '#38BDF8', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(2200, code) },
        { id: 'c3', name: 'Transport', icon: '⛽', color: '#F59E0B', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(900, code) },
        { id: 'c4', name: 'Rent & Housing', icon: '🏠', color: '#818CF8', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(4500, code) },
        { id: 'c5', name: 'Family & Kids', icon: '👨‍👩‍👧‍👦', color: '#F472B6', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(1800, code) },
        { id: 'c6', name: 'Subscriptions', icon: '📺', color: '#A78BFA', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(450, code) },
        { id: 'c10', name: 'Utilities', icon: '⚡', color: '#FBBF24', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(450, code) },
        { id: 'c11', name: 'Telecom', icon: '📱', color: '#60A5FA', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(300, code) },
        { id: 'c12', name: 'School & Tuition', icon: '🎓', color: '#C084FC', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(2000, code) },
        { id: 'c13', name: 'Domestic Help', icon: '🏡', color: '#FB7185', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(1800, code) },
        { id: 'c14', name: 'Remittances', icon: '🌍', color: '#2DD4BF', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(2500, code) },
        { id: 'c15', name: 'Zakat & Charity', icon: '🕌', color: '#34D399', budgetMinor: emptyMode ? 0 : C.scaleMinorFromQar(500, code) },
        { id: 'c7', name: 'Income', icon: '💰', color: '#34D399', budgetMinor: 0, isSystem: true },
        { id: 'c8', name: 'Savings', icon: '🏦', color: '#10B981', budgetMinor: 0, isSystem: true },
        { id: 'c9', name: 'Investments', icon: '📈', color: '#38BDF8', budgetMinor: 0, isSystem: true }
      ],
      shortcuts: emptyMode ? [] : buildSampleShortcuts(code),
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
        category: b.category || '', account: mapAcc(b.account), autoLog: Boolean(b.autoLog), paid: Boolean(b.paid), lastLoggedYM: b.lastLoggedYM || '', lastCycleKey: b.lastCycleKey || '', paidCycles: (b.paidCycles && typeof b.paidCycles === 'object') ? { ...b.paidCycles } : {}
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
      lang:parsed.lang==='ar'?'ar':'en',
      modules: { ...defaults.modules, ...(parsed.modules || {}) },
      widgets: widgetsList,
      smsDrafts: Array.isArray(parsed.smsDrafts) ? parsed.smsDrafts.filter(d => d && d.id && Number.isFinite(d.amountFloat) && d.amountFloat > 0) : [],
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
      if (!raw) return buildInitialState('QAR', 'PKR', true);
      return normalizeStateObject(unlocked||JSON.parse(raw));
    } catch (_) {
      return buildInitialState('QAR', 'PKR', true);
    }
  }

  const IS_BRAND_NEW_INSTALL = (() => {
    try {
      return !localStorage.getItem(STORAGE_KEY) && !localStorage.getItem('mizan_onboarded_v5');
    } catch (_) {
      return false;
    }
  })();
  let state = loadPersistedState(); unlocked=null;
  let toastTimer = null;
  let activeEditSave = null;
  let wealthSliceHitboxes = [];
  let pulseMiddleTab = null;
  let showAllActivity = false;
  let customRangeOpen = false;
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
        // The shared Documents folder must never receive an automatic plaintext backup.
        if (!pass.trim()) return;
        const obj = await C.createBackupFileObject(state, pass);
        if (!obj.encrypted) return;
        const rawPlat = (N.getPlatform && N.getPlatform()) || '';
        const fn = 'mizan-auto-backup.mizan';
        if (rawPlat === 'ios' && window.MizanNativeCloud.backupToICloud) {
          await window.MizanNativeCloud.backupToICloud(JSON.stringify(obj), fn);
        } else if (rawPlat === 'android' && window.MizanNativeCloud.backupToGoogleDrive) {
          await window.MizanNativeCloud.backupToGoogleDrive(JSON.stringify(obj), fn);
        }
      } catch (_) {}
    }, 3000);
  }

  function persistState() {
    if(Array.isArray(state.dismissedRecurring)&&state.dismissedRecurring.length){
      const ids=new Set(state.transactions.map(t=>t.id));
      state.dismissedRecurring=state.dismissedRecurring.filter(id=>ids.has(id));
    }
    if(ledgerKey){
      const current=++revision;
      pendingWrite=true;
      seal(ledgerKey,ledgerJSON(),state.lang==='ar').then(value=>{
        if(current!==revision)return;
        try {
          localStorage.setItem(STORAGE_KEY,value);pendingWrite=false;
        } catch (_) {
          state.transactions.forEach((t) => {
            if (t.receiptUrl) { C.ReceiptDB.put(t.id, t.receiptUrl); t.hasReceipt = true; t.receiptUrl = null; }
          });
          return seal(ledgerKey,ledgerJSON(),state.lang==='ar').then(v2=>{
            if(current!==revision)return;
            localStorage.setItem(STORAGE_KEY,v2);pendingWrite=false;
          });
        }
      }).catch(()=>{if(current===revision)alert(state.lang==='ar'?'لم يتم الحفظ. صدّر نسخة احتياطية.':'Save failed. Export a backup before closing.')});
      scheduleNativeAutoBackup();
      if (typeof scheduleCloudSync === 'function') scheduleCloudSync();return;
    }
    if(envelope()){location.reload();return}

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
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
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
  function canSpendFromAccount(accId, amountMinor = 1) {
    if (!accId || accId === 'external') return { ok: true };
    const acc = state.accounts && state.accounts[accId];
    if (!acc) return { ok: false, reason: 'Select a valid account.' };
    if (acc.type === 'credit_card') return { ok: true, isCard: true, acc };
    const bal = Math.max(0, Number(acc.balanceMinor) || 0);
    const c = state.currency || 'QAR';
    if (bal <= 0) {
      return { ok: false, empty: true, acc, bal, reason: `${acc.name} has ${C.formatMoney(0, c)} balance. Add funds before using this account.` };
    }
    if (amountMinor > 0 && amountMinor > bal) {
      return { ok: false, insufficient: true, acc, bal, shortMinor: amountMinor - bal, reason: `Insufficient balance in ${acc.name} (${C.formatMoney(bal, c)} available).` };
    }
    return { ok: true, acc, bal, remainingMinor: Math.max(0, bal - Math.max(0, amountMinor || 0)) };
  }

  function formatRemainingBalanceHtml(accId, amountMinor = 0) {
    if (!accId || accId === 'external' || !state.accounts || !state.accounts[accId]) return '';
    const acc = state.accounts[accId];
    const c = state.currency || 'QAR';
    const money = (n) => C.formatMoney(n, c);
    const amt = Math.max(0, Math.round(Number(amountMinor) || 0));
    if (acc.type === 'credit_card') {
      const curDebt = Number(acc.balanceMinor) || 0;
      const afterDebt = curDebt + amt;
      const lim = Number(acc.limitMinor) || 0;
      const overLim = lim > 0 && afterDebt > lim;
      return `<span class="tag-chip ${overLim ? 'tag-rose' : 'tag-purple'}" style="font-size:11px;">${escapeHtml(acc.name)}: ${money(curDebt)}${amt > 0 ? ` → ${money(afterDebt)} owed` : ''}${overLim ? ' (Over limit)' : ''}</span>`;
    }
    const bal = Math.max(0, Number(acc.balanceMinor) || 0);
    if (bal <= 0) {
      return `<span class="tag-chip tag-rose" style="font-size:11px;">⚠️ ${escapeHtml(acc.name)} has ${money(0)} — cannot spend</span>`;
    }
    if (amt > bal) {
      return `<span class="tag-chip tag-rose" style="font-size:11px;">⚠️ ${escapeHtml(acc.name)}: ${money(bal)} (short by ${money(amt - bal)})</span>`;
    }
    if (amt > 0) {
      return `<span class="tag-chip tag-emerald" style="font-size:11px;">${escapeHtml(acc.name)}: ${money(bal)} → Remaining: <strong>${money(bal - amt)}</strong></span>`;
    }
    return `<span class="tag-chip" style="font-size:11px;background:rgba(148,163,184,0.16);">${escapeHtml(acc.name)} balance: <strong>${money(bal)}</strong></span>`;
  }

  function accOptionsHtml(selected = 'salary', includeExternal = false, excludeCc = false, includeZeroBrokerage = true, showBalances = true, blockZeroDebit = false) {
    const list = getActiveAccounts(includeZeroBrokerage).filter((a) => !(excludeCc && a.type === 'credit_card'));
    let effSelected = selected;
    if (blockZeroDebit) {
      const selObj = list.find((a) => a.id === selected);
      if (!selObj || (selObj.type !== 'credit_card' && (Number(selObj.balanceMinor) || 0) <= 0)) {
        const firstFunded = list.find((a) => a.type === 'credit_card' || (Number(a.balanceMinor) || 0) > 0);
        if (firstFunded) effSelected = firstFunded.id;
      }
    }
    let html = list.map((a) => {
      const isZeroDebit = blockZeroDebit && a.type !== 'credit_card' && (Number(a.balanceMinor) || 0) <= 0;
      const balStr = showBalances ? ` (${C.formatMoney(a.balanceMinor, state.currency)}${isZeroDebit ? ' — Empty' : ''})` : (isZeroDebit ? ' (Empty)' : '');
      return `<option value="${a.id}" ${a.id === effSelected ? 'selected' : ''} ${isZeroDebit ? 'disabled' : ''}>${escapeHtml(a.name)}${balStr}</option>`;
    }).join('');
    if (includeExternal) html += `<option value="external" ${effSelected === 'external' ? 'selected' : ''}>Opening Balance / External (No account change)</option>`;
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
    // Transfer to a card settles a liability, not a second purchase.
    if (isRemitAccountId(dest)) return true;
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
    if (!tx) return false;
    if (tx.fromAccount && isSalaryDebitAccount(tx.fromAccount) && isBrokerageAccountId(tx.toAccount)) return true;
    if (tx.type !== 'investment') return false;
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
  function getCurrentBillCycle() {
    return C.getCycleBounds(0, state.paydayDay, state.weekendRule);
  }
  function getActiveBillCycle() {
    return state.periodMode === 'cycle'
      ? C.getCycleBounds(state.cycleOffset, state.paydayDay, state.weekendRule)
      : C.getCycleBounds(0, state.paydayDay, state.weekendRule);
  }
  function getBillCycleKey(cycle) {
    const cy = cycle || getCurrentBillCycle();
    return `${cy.startISO}_${cy.endISO}`;
  }
  function getDefaultBillCategory(kind) {
    const cats = Array.isArray(state.categories) ? state.categories : [];
    const findBy = (rx) => {
      const hit = cats.find((k) => rx.test(String(k.name || '')));
      return hit ? hit.name : '';
    };
    if (kind === 'subscription') {
      return findBy(/subscrip|entertain/i) || (cats[0] ? cats[0].name : 'Subscriptions');
    }
    return findBy(/rent|housing|bill|utilit/i) || (cats[0] ? cats[0].name : 'Rent & Housing');
  }
  function getBillCategory(bill) {
    if (bill && bill.category && String(bill.category).trim()) return String(bill.category).trim();
    return getDefaultBillCategory(bill ? bill.kind : 'bill');
  }
  function getBillDueISOInCycle(bill, cycle) {
    const cy = cycle || getCurrentBillCycle();
    const start = C.parseISO(cy.startISO);
    const end = C.parseISO(cy.endISO);
    const targetDay = Math.min(31, Math.max(1, Number(bill && bill.day) || 1));
    const cursor = new Date(start.getFullYear(), start.getMonth(), 1);
    while (cursor <= end) {
      const yr = cursor.getFullYear(), mo = cursor.getMonth();
      const maxD = new Date(yr, mo + 1, 0).getDate();
      const iso = C.toISO(new Date(yr, mo, Math.min(maxD, targetDay)));
      if (iso >= cy.startISO && iso <= cy.endISO) return iso;
      cursor.setMonth(cursor.getMonth() + 1);
    }
    return cy.startISO;
  }
  function findBillTxIndexInCycle(bill, cycle) {
    if (!bill) return -1;
    const cy = cycle || getCurrentBillCycle();
    const cKey = getBillCycleKey(cy);
    if (bill.paidCycles && bill.paidCycles[cKey] && bill.paidCycles[cKey].txId) {
      const idx = state.transactions.findIndex((t) => t.id === bill.paidCycles[cKey].txId);
      if (idx !== -1) return idx;
    }
    if (bill.lastTxId) {
      const byId = state.transactions.findIndex((t) => t.id === bill.lastTxId && inRange(t.dateISO, cy));
      if (byId !== -1) return byId;
    }
    const baseM = getBillBaseMinor(bill);
    const nameLow = String(bill.name || '').trim().toLowerCase();
    const pref1 = `bill: ${nameLow}`;
    const pref2 = `sub: ${nameLow}`;
    return state.transactions.findIndex((t) => {
      if (t.type !== 'expense' || !inRange(t.dateISO, cy)) return false;
      if (t.billId && t.billId === bill.id) return true;
      if (t.account !== bill.account) return false;
      const lbl = String(t.label || '').trim().toLowerCase();
      if (lbl.startsWith(pref1) || lbl.startsWith(pref2)) return true;
      if (lbl === nameLow && Math.abs((Number(t.amountMinor) || 0) - baseM) <= 5) return true;
      return false;
    });
  }
  function isBillPaidInCycle(bill, cycle) {
    if (!bill) return false;
    const cy = cycle || getCurrentBillCycle();
    const cKey = getBillCycleKey(cy);
    if (bill.paidCycles && typeof bill.paidCycles === 'object') {
      if (Object.prototype.hasOwnProperty.call(bill.paidCycles, cKey)) {
        return Boolean(bill.paidCycles[cKey]);
      }
    }
    if (findBillTxIndexInCycle(bill, cy) !== -1) return true;
    if (bill.lastCycleKey) return bill.lastCycleKey === cKey && Boolean(bill.paid);
    // Legacy migration: if paid before paidCycles existed, only count if due month matches lastLoggedYM
    if (bill.paid && bill.lastLoggedYM) {
      const dueYM = getBillDueISOInCycle(bill, cy).slice(0, 7);
      return bill.lastLoggedYM === dueYM;
    }
    return false;
  }
  function syncBillPaidFlag(bill) {
    if (!bill) return;
    const curCy = getCurrentBillCycle();
    const curKey = getBillCycleKey(curCy);
    const paidNow = isBillPaidInCycle(bill, curCy);
    bill.paid = paidNow;
    if (paidNow) bill.lastCycleKey = curKey;
  }
  function markBillPaidInCycle(bill, cycle) {
    if (!bill) return false;
    const cy = cycle || getActiveBillCycle();
    const cKey = getBillCycleKey(cy);
    const mBase = getBillBaseMinor(bill);
    const chk = canSpendFromAccount(bill.account, mBase);
    if (!chk.ok) { showToast(chk.reason, false); return false; }
    const today = C.todayISO();
    const dateISO = inRange(today, cy) ? today : getBillDueISOInCycle(bill, cy);
    const cat = getBillCategory(bill);
    if (!bill.paidCycles || typeof bill.paidCycles !== 'object') bill.paidCycles = {};
    bill.paidCycles[cKey] = { txId: '', dateISO };
    bill.lastCycleKey = cKey;
    bill.lastLoggedYM = dateISO.slice(0, 7);
    syncBillPaidFlag(bill);
    const txId = logTransaction({
      label: `${bill.kind === 'subscription' ? 'Sub' : 'Bill'}: ${bill.name}`,
      amountMinor: mBase,
      category: cat,
      account: bill.account,
      type: 'expense',
      dateISO,
      billId: bill.id
    });
    bill.paidCycles[cKey].txId = txId || '';
    bill.lastTxId = txId || '';
    persistState();
    return true;
  }
  function unmarkBillPaidInCycle(bill, cycle) {
    if (!bill) return;
    const cy = cycle || getActiveBillCycle();
    const cKey = getBillCycleKey(cy);
    const mBase = getBillBaseMinor(bill);
    if (bill.observedMonth && bill.observedMonth === bill.lastLoggedYM && !bill.lastTxId && findBillTxIndexInCycle(bill, cy) === -1) {
      if (bill.paidCycles) delete bill.paidCycles[cKey];
      bill.lastLoggedYM = '';
      bill.observedMonth = '';
      bill.lastCycleKey = '';
      syncBillPaidFlag(bill);
      renderAll();
      showToast('Reminder reopened. Payment history unchanged.', false);
      return;
    }
    const txIdx = findBillTxIndexInCycle(bill, cy);
    if (bill.paidCycles && typeof bill.paidCycles === 'object') delete bill.paidCycles[cKey];
    if (bill.lastCycleKey === cKey) {
      bill.lastCycleKey = '';
      bill.lastLoggedYM = '';
      bill.lastTxId = '';
    }
    if (txIdx !== -1) {
      const [removedBillTx] = state.transactions.splice(txIdx, 1);
      applyTxToAccount(removedBillTx, -1);
    } else {
      const bAcc = state.accounts[bill.account];
      if (bAcc && bAcc.type === 'credit_card') bAcc.balanceMinor = Math.max(0, bAcc.balanceMinor - mBase);
      else adjustAccountBalance(bill.account, mBase);
    }
    syncBillPaidFlag(bill);
    renderAll();
    showToast(`Reversed "${bill.name}" payment`, false);
  }

  function processMonthlySubscriptions() {
    if (!state.modules.bills || !Array.isArray(state.bills)) return 0;
    const today = C.todayISO();
    const curCy = getCurrentBillCycle();
    const curKey = getBillCycleKey(curCy);
    let loggedCount = 0;

    state.bills.forEach((b) => {
      if (!b.paidCycles || typeof b.paidCycles !== 'object') b.paidCycles = {};
      const alreadyPaid = isBillPaidInCycle(b, curCy);
      b.paid = alreadyPaid;
      if (alreadyPaid) {
        if (!b.paidCycles[curKey]) {
          const exIdx = findBillTxIndexInCycle(b, curCy);
          b.paidCycles[curKey] = { txId: exIdx !== -1 ? state.transactions[exIdx].id : (b.lastTxId || ''), dateISO: exIdx !== -1 ? state.transactions[exIdx].dateISO : today };
        }
        b.lastCycleKey = curKey;
        return;
      }
      if (b.autoLog && !alreadyPaid) {
        const dueISO = getBillDueISOInCycle(b, curCy);
        if (today >= dueISO && inRange(dueISO, curCy)) {
          const existingIdx = findBillTxIndexInCycle(b, curCy);
          if (existingIdx !== -1) {
            const ex = state.transactions[existingIdx];
            b.paidCycles[curKey] = { txId: ex.id, dateISO: ex.dateISO };
            b.paid = true;
            b.lastCycleKey = curKey;
            b.lastLoggedYM = ex.dateISO.slice(0, 7);
            b.lastTxId = ex.id;
            return;
          }
          const baseMinor = getBillBaseMinor(b);
          const cat = getBillCategory(b);
          const lblPrefix = b.kind === 'subscription' ? 'Sub' : 'Bill';
          const origTag = (b.currency && b.currency !== state.currency && b.origAmount) ? ` (${b.currency} ${b.origAmount})` : '';
          const tx = {
            id: 'sub_' + b.id + '_' + curKey,
            label: `${lblPrefix}: ${b.name}${origTag}`,
            category: cat,
            account: state.accounts[b.account] ? b.account : 'salary',
            type: 'expense',
            amountMinor: baseMinor,
            dateISO: dueISO,
            billId: b.id,
            owner: 'me'
          };
          state.transactions.unshift(tx);
          applyTxToAccount(tx, 1);
          b.paidCycles[curKey] = { txId: tx.id, dateISO: dueISO };
          b.paid = true;
          b.lastCycleKey = curKey;
          b.lastLoggedYM = dueISO.slice(0, 7);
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
        if (toAcc.type === 'credit_card') toAcc.balanceMinor -= sign * tx.amountMinor;
        else toAcc.balanceMinor += sign * (tx.amountMinor-(tx.feeMinor||0));
      }
      return;
    }
    const acc = state.accounts[tx.account];
    if (!acc) return;
    acc.balanceMinor += sign * C.transactionBalanceDelta(tx.type, acc.type, tx.amountMinor);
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
          if (acc.type === 'credit_card') bal -= tx.amountMinor;
          else bal += tx.amountMinor-(tx.feeMinor||0);
        }
        return;
      }
      if (tx.account !== accId) return;
      bal += C.transactionBalanceDelta(tx.type, acc.type, tx.amountMinor);
    });
    return bal;
  }

  function showToast(message, showUndo = false) {
    const root = document.getElementById('toast-root');
    if (toastTimer) clearTimeout(toastTimer);
    root.innerHTML = `<div class="toast-pill">
      <span>${escapeHtml(message)}</span>
      ${showUndo ? '<button id="toast-undo-btn" type="button" class="btn-primary" style="min-height:44px; min-width:64px; padding:8px 16px; font-size:13px;">' + (state.lang === 'ar' ? 'تراجع' : 'Undo') + '</button>' : ''}
    </div>`;
    if (showUndo) {
      const btn = document.getElementById('toast-undo-btn');
      if (btn) btn.addEventListener('click', undoLastDelete);
    }
    toastTimer = setTimeout(() => { root.innerHTML = ''; }, showUndo ? 6000 : 4200);
  }

  function logTransaction({ label, amountMinor, category, account, type = 'expense', dateISO = C.todayISO(), splitNote = '', receiptUrl = null, remittance=null, skipAccountAdjust = false, fromAccount = null, toAccount = null, sfId = null, sfAction = null, goalId = null, goalAction = null, billId = null }) {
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
    if(remittance){tx.remittance=remittance;tx.feeMinor=remittance.feeMinor}
    if (fromAccount && toAccount) { tx.fromAccount = fromAccount; tx.toAccount = toAccount; }
    if (sfId) { tx.sfId = sfId; tx.sfAction = sfAction || (type === 'expense' ? 'spend' : 'topup'); }
    if (goalId) { tx.goalId = goalId; tx.goalAction = goalAction || 'contribute'; }
    if (billId) { tx.billId = billId; }
    state.transactions.unshift(tx);
    if (!skipAccountAdjust) applyTxToAccount(tx, 1);
    renderAll();
    N.haptic('success');
    showToast(`Logged ${label} (${C.formatMoney(tx.amountMinor, state.currency)})`, false);
    return txId;
  }

  function applyLinkedFundGoalDelta(tx, direction = -1) {
    // direction = -1 when deleting a transaction, +1 when undoing delete
    if (!tx) return;
    const amt = Math.max(0, Math.round(Number(tx.amountMinor) || 0));
    if (amt <= 0) return;
    const lbl = String(tx.label || '').trim();
    const lblLow = lbl.toLowerCase();

    // 1. Sinking Funds sync (direct sfId or label fallback)
    const sfs = ensureSinkingFunds();
    let sf = tx.sfId ? sfs.find((x) => x.id === tx.sfId) : null;
    let sfAct = tx.sfAction || null;
    if (!sf) {
      if (lblLow.startsWith('sinking fund:')) {
        const nm = lbl.slice('sinking fund:'.length).trim().toLowerCase();
        sf = sfs.find((x) => String(x.name || '').trim().toLowerCase() === nm);
        sfAct = 'topup';
      } else if (tx.category === 'Sinking Fund') {
        sf = sfs.find((x) => {
          const n = String(x.name || '').trim().toLowerCase();
          return lblLow === n || lblLow.startsWith(n + ':');
        });
        sfAct = tx.type === 'expense' ? 'spend' : 'topup';
      }
    }
    if (sf) {
      if (sfAct === 'spend') {
        // Deleting a spend adds back to savedMinor; undoing deducts again
        sf.savedMinor = Math.max(0, (sf.savedMinor || 0) - direction * amt);
      } else {
        // Deleting a top-up subtracts from savedMinor; undoing adds back
        sf.savedMinor = Math.max(0, (sf.savedMinor || 0) + direction * amt);
      }
      return;
    }

    // 2. Savings Goals sync (direct goalId or label fallback)
    const goals = Array.isArray(state.goals) ? state.goals : [];
    let goal = tx.goalId ? goals.find((x) => x.id === tx.goalId) : null;
    if (!goal && lblLow.startsWith('goal:')) {
      const nm = lbl.slice('goal:'.length).trim().toLowerCase();
      goal = goals.find((x) => String(x.name || '').trim().toLowerCase() === nm);
    }
    if (goal) {
      goal.currentMinor = Math.max(0, (goal.currentMinor || 0) + direction * amt);
    }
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
    applyLinkedFundGoalDelta(removed, -1);
    if (removed.type === 'expense' && Array.isArray(state.bills)) {
      const rLow = String(removed.label || '').trim().toLowerCase();
      state.bills.forEach((b) => {
        const bLow = String(b.name || '').trim().toLowerCase();
        const match = (removed.billId && removed.billId === b.id)
          || (b.lastTxId && b.lastTxId === removed.id)
          || (b.account === removed.account && (rLow.startsWith(`bill: ${bLow}`) || rLow.startsWith(`sub: ${bLow}`) || (rLow === bLow && Math.abs((Number(removed.amountMinor) || 0) - getBillBaseMinor(b)) <= 5)));
        if (match) {
          if (b.paidCycles && typeof b.paidCycles === 'object') {
            Object.keys(b.paidCycles).forEach((ck) => {
              const ent = b.paidCycles[ck];
              const [sISO, eISO] = ck.split('_');
              if ((ent && ent.txId === removed.id) || (sISO && eISO && removed.dateISO >= sISO && removed.dateISO <= eISO)) {
                delete b.paidCycles[ck];
              }
            });
          }
          if (b.lastTxId === removed.id) { b.lastTxId = ''; b.lastLoggedYM = ''; b.lastCycleKey = ''; }
          syncBillPaidFlag(b);
        }
      });
    }
    renderAll();
    renderSinkingFunds();
    updateSettingsMenuMeta();
    showToast(`Removed "${removed.label}"`, true);
  }

  function undoLastDelete() {
    if (!state.lastDeleted) return;
    const { tx, idx } = state.lastDeleted;
    state.transactions.splice(idx, 0, tx);
    applyTxToAccount(tx, 1);
    applyLinkedFundGoalDelta(tx, 1);
    state.lastDeleted = null;
    renderAll();
    renderSinkingFunds();
    updateSettingsMenuMeta();
    showToast('Restored entry', false);
  }

  function switchBaseCurrency(newCode) {
    const oldCode = state.currency;
    if (oldCode === newCode || !C.CURRENCIES[newCode]) return;
    const conv = (m) => C.convertBaseMinor(m, oldCode, newCode);
if(state.strategy?.currency===oldCode){
      for(const k of ['income','reserve','expenses'])if(Number.isFinite(state.strategy[k]))state.strategy[k]=conv(state.strategy[k]);
      state.strategy.currency=newCode;
    }
    state.salaryAmountMinor = conv(state.salaryAmountMinor);
    state.categories.forEach((cat) => { cat.budgetMinor = conv(cat.budgetMinor); });
    state.shortcuts.forEach((sc) => { sc.amountMinor = conv(sc.amountMinor); });
    Object.values(state.accounts).forEach((acc) => {
      if(acc.type==='credit_card' && C.cardProgress(acc,state.transactions)){
        acc.statement.total=conv(acc.statement.total);
        acc.statement.minimum=conv(acc.statement.minimum);
      }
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
    state.transactions.forEach((t) => { t.amountMinor = conv(t.amountMinor); if(t.remittance)t.feeMinor=conv(t.feeMinor); });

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

  function openTransferSheet(defaultFrom = 'salary', defaultTo = 'savings', initialCurrMode = 'base', smsSource=null) {
    const c = state.currency;
    const getToRemitInfo = (id) => getRemitWalletInfo(state.accounts[id]);
    const initRemit = getToRemitInfo(defaultTo);
    let currMode = initialCurrMode;

    const fixedCard=state.accounts[defaultTo]?.type==='credit_card'?state.accounts[defaultTo]:null;
    openEditModal(fixedCard?'Record a card payment':'Record a transfer', `
      <small>Record a payment you already made. Mizan won’t move money.</small>
      <small id="payment-guide" class="sensitive"></small>
      <div class="grid-2">
        <div>
          <label class="field-label">From Account</label>
          <select id="tr-from-sel" name="fromAcc">${accOptionsHtml(defaultFrom, false, true, true, true, true)}</select>
          <div id="tr-from-bal" class="text-xxs text-muted tabular" style="margin-top:4px;"></div>
        </div>
        <div>
          <label class="field-label">To Account</label>
          <select id="tr-to-sel" name="toAcc">${fixedCard?`<option value="${escapeHtml(fixedCard.id)}" selected>${escapeHtml(fixedCard.name)}</option>`:accOptionsHtml(defaultTo, false, false, true)}</select>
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
      <div id="remit-options" hidden>
        <label class="field-label" id="remit-rate-label" for="remit-rate"></label>
        <input type="number" id="remit-rate" name="rate" step="any" min="0" inputmode="decimal">
        <label class="field-label" for="remit-fee">${cardText('Extra fee','رسوم إضافية')} (${c})</label>
        <input type="number" id="remit-fee" name="fee" min="0" step="any" value="0" inputmode="decimal">
        <small>${cardText('Check your receipt rate. Enter the amount before fees.','تحقق من سعر الصرف وأدخل المبلغ قبل الرسوم.')}</small>
      </div>
      <div id="tr-bal-warn" class="hidden tag-chip tag-rose" style="width:100%; border-radius:12px; padding:9px 12px;"></div>
      <div id="tr-fx-preview" class="hidden tag-chip tag-gold" style="width:100%; border-radius:12px; padding:9px 12px;"></div>
      <div><label class="field-label">Date</label><input name="dateISO" type="date" value="${C.todayISO()}" required /></div>
    `, (fd) => {
      const fromId = fd.get('fromAcc'), toId = fixedCard?.id || fd.get('toAcc');
      const rawAmt = parseFloat(fd.get('amount')) || 0;
      const dateISO = fd.get('dateISO') || C.todayISO();
      if (fromId === toId || rawAmt <= 0) { showToast('Select two different accounts and a valid amount', false); return false; }
      const toAccObj = state.accounts[toId];
      const toRemitInfo = getToRemitInfo(toId);
      const isHomeInput = isRemitAccount(toAccObj) && currMode === 'home';
      const quote=isRemitAccount(toAccObj)?C.remitQuote(rawAmt,c,Number(fd.get('rate')),Number(fd.get('fee')),isHomeInput):null;
      const minor=quote?quote.total:C.toMinor(rawAmt,c);
      if(!toAccObj || dateISO>C.todayISO() || !Number.isSafeInteger(minor) || minor<=0 ||
         (isRemitAccount(toAccObj)?!quote:C.fromMinor(minor,c)!==rawAmt)){
        showToast('Check the date, amount, exchange rate and fee.');return false;
      }
      if(smsSource && (!smsDraftList().includes(smsSource)||state.transactions.some(t=>t.fromAccount===fromId&&t.toAccount===toId&&t.dateISO===dateISO&&t.amountMinor===minor)&&!window.confirm('A matching transfer already exists. Save a separate one?')))return false;
      const fromAcc = state.accounts[fromId];
      if(toAccObj?.type==='credit_card' && (dateISO>C.todayISO() || !Number.isSafeInteger(minor) || minor<=0 || C.fromMinor(minor,c)!==rawAmt)){
        showToast('Enter a valid completed payment and date.');return false;
      }
      if (!fromAcc || minor > fromAcc.balanceMinor) {
        showToast(`Blocked: Insufficient balance in ${accountLabel(fromId)}`, false);
        return false;
      }
      if(smsSource)state.smsDrafts=smsDraftList().filter(d=>d.id!==smsSource.id);
      adjustAccountBalance(fromId, -minor);
      if (toAccObj && toAccObj.type === 'credit_card') {
        toAccObj.balanceMinor -= minor;
      } else {
        adjustAccountBalance(toId, quote?quote.principal:minor);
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
        remittance:quote?{...quote,currency:toRemitInfo.code}:null,
        splitNote:quote?`${toRemitInfo.code} ${quote.received} · 1 ${c} = ${quote.rate} ${toRemitInfo.code} · Fee ${C.formatMoney(quote.feeMinor,c)}`:'',
        account: toId, type: moveType, dateISO, skipAccountAdjust: true,
        fromAccount: fromId, toAccount: toId
      });
    }, 'Save transfer');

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

    const rate=document.getElementById('remit-rate'),fee=document.getElementById('remit-fee');
    fromSel.value=defaultFrom;toSel.value=defaultTo;
    if(smsSource){
      amtIn.value=smsSource.amountFloat;
      editForm.querySelector('[name=dateISO]').value=smsSource.dateISO;
      const empty=document.createElement('option');empty.textContent='Choose destination';empty.value='';toSel.prepend(empty);toSel.value='';
      toSel.required=true;
    }
    let previousTo;
    const refreshFx = () => {
      const fromAcc = state.accounts[fromSel.value];
      const toAcc = state.accounts[toSel.value];
      fromBalEl.textContent = fromAcc ? `Available: ${C.formatMoney(fromAcc.balanceMinor, c)}` : '';
      toBalEl.textContent = toAcc ? `${toAcc.type === 'credit_card' ? 'Owed' : 'Current'}: ${C.formatMoney(toAcc.balanceMinor, c)}` : '';

      const payment=toAcc?.type==='credit_card'?C.cardProgress(toAcc,state.transactions):null;
      document.getElementById('payment-guide').textContent=payment?'Statement left '+C.formatMoney(payment.remaining,c)+' · Minimum left '+C.formatMoney(payment.minimum,c):'';
      submitBtn.textContent=toAcc?.type==='credit_card'?'Save card payment':'Save transfer';
      const isRemit = isRemitAccount(toAcc);
      const trInfo = getToRemitInfo(toSel.value);
      const rMeta = trInfo.meta;
      document.getElementById('remit-options').hidden=!isRemit;
      fee.disabled=rate.disabled=!isRemit;
      if(previousTo!==toSel.value){
        previousTo=toSel.value;rate.value=trInfo.crossRate.toFixed(6);fee.value=0;currMode=isRemit?initialCurrMode:'base';
      }
      document.getElementById('remit-rate-label').textContent='1 '+c+' = ('+trInfo.code+')';
      const crossRate = Number(rate.value);
      const homeBtn = document.getElementById('tr-curr-home-btn');
      if (homeBtn) homeBtn.textContent = rMeta.code;
      toggle.classList.toggle('hidden', !isRemit);
      if (!isRemit) currMode = 'base';
      toggle.querySelectorAll('[data-trc]').forEach((b) => b.classList.toggle('active', b.dataset.trc === currMode));
      lbl.textContent = (isRemit && currMode === 'home') ? rMeta.code : c;
      const val = parseFloat(amtIn.value) || 0;
      const quote=isRemit?C.remitQuote(val,c,crossRate,Number(fee.value),currMode==='home'):null;
      const deductMinor=quote?quote.total:C.toMinor(val,c);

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
        prev.textContent=quote?cardText('You pay ','تدفع ')+C.formatMoney(quote.total,c)+' · '+cardText('Recipient gets ','يستلم المستفيد ')+rMeta.code+' '+quote.received.toLocaleString('en-US',{maximumFractionDigits:2}):'Check the amount, rate and fee.';
      } else {
        prev.classList.add('hidden');
      }
    };
    rate.oninput=fee.oninput=refreshFx;
    fromSel.addEventListener('change', refreshFx);
    toSel.addEventListener('change', refreshFx);
    amtIn.addEventListener('input', refreshFx);
    toggle.querySelectorAll('[data-trc]').forEach((b) => b.addEventListener('click', () => { currMode = b.dataset.trc; refreshFx(); }));
    refreshFx();
  }

  function openAddAccountSheet() {
    const c = state.currency;
    const remitOpts = Object.values(C.REMITTANCE_WALLETS).map((r) => `<option value="${r.code}">${r.flag} ${r.code} — ${r.country}</option>`).join('');
    openEditModal('Add an account', `
      <div><label class="field-label">Account name</label><input name="name" placeholder="e.g. Travel savings" required /></div>
      <div class="grid-2">
        <div><label class="field-label">Account type</label><select id="add-acc-type-sel" name="type">
          <option value="debit">Bank / Debit</option><option value="savings">Savings Vault</option>
          <option value="remit">Foreign currency account</option>
          <option value="credit_card">Credit Card</option><option value="brokerage">Investment Cash</option>
        </select></div>
        <div><label class="field-label">Card Color</label><select name="style">
          <option value="wallet-salary">Emerald</option><option value="wallet-savings">Obsidian Slate</option>
          <option value="wallet-remit">Amber Gold</option><option value="wallet-cc">Royal Purple</option>
          <option value="wallet-brokerage">Deep Ocean</option><option value="wallet-rose">Ruby Rose</option>
        </select></div>
      </div>
      <div id="add-acc-remit-row" class="hidden">
        <label class="field-label">Account currency</label>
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
      showToast(`Created account "${state.accounts[id].name}"`, false);
    }, 'Create account');
    const tSel = document.getElementById('add-acc-type-sel');
    const rRow = document.getElementById('add-acc-remit-row');
    if (tSel && rRow) {
      tSel.addEventListener('change', () => rRow.classList.toggle('hidden', tSel.value !== 'remit'));
    }
  }

  function openAddBillSheet(existing = null, defaultKind = 'subscription') {
    const c = state.currency;
    const isEdit = Boolean(existing);
    const curBillCurr = (existing && existing.currency) || c;
    const curOrigAmt = (existing && existing.origAmount) || (existing ? C.fromMinor(existing.amountMinor, c) : '');
    const curKind = (existing && existing.kind) || defaultKind || 'subscription';
    const curCat = (existing && existing.category) || getDefaultBillCategory(curKind);
    const catList = Array.isArray(state.categories) ? [...state.categories] : [];
    if (curCat && !catList.some((k) => k.name === curCat)) {
      catList.unshift({ name: curCat, icon: getCatMeta(curCat).icon || '🏷️' });
    }
    const catOpts = catList.map((k) => `<option value="${escapeHtml(k.name)}" ${k.name === curCat ? 'selected' : ''}>${escapeHtml(k.icon || '🏷️')} ${escapeHtml(k.name)}</option>`).join('');
    const currOpts = C.ALL_BILL_CURRENCIES.map((code) => `<option value="${code}" ${code === curBillCurr ? 'selected' : ''}>${code}</option>`).join('');
    const presetsHtml = isEdit ? '' : `
      <div>
        <label class="field-label">Quick Subscription Presets</label>
        <div class="pills-scroll">${C.SUBSCRIPTION_PRESETS.map((p, idx) => `<button type="button" data-sub-pre="${idx}" class="shortcut-pill" style="min-height:32px; padding:4px 10px; font-size:11.5px;"><span>${p.icon}</span><span>${p.name}</span></button>`).join('')}</div>
      </div>`;

    openEditModal(isEdit ? `Edit ${existing.name}` : 'Add Bill, Subscription or Recurring Expense', `
      ${presetsHtml}
      <div class="grid-2">
        <div><label class="field-label">Type</label><select id="bl-kind" name="kind"><option value="subscription" ${curKind === 'subscription' ? 'selected' : ''}>🔄 Monthly Subscription</option><option value="bill" ${curKind === 'bill' ? 'selected' : ''}>🧾 Recurring Bill</option><option value="recurring_expense" ${curKind === 'recurring_expense' ? 'selected' : ''}>🔁 Recurring Expense</option></select></div>
        <div><label class="field-label">Name</label><input id="bl-name" name="name" value="${existing ? escapeHtml(existing.name) : ''}" placeholder="e.g. Netflix / Adobe / Rent" required /></div>
      </div>
      <div class="grid-3">
        <div><label class="field-label">Currency</label><select id="bl-curr" name="currency">${currOpts}</select></div>
        <div><label class="field-label">Amount</label><input id="bl-amt" name="amount" type="number" step="any" min="0.01" value="${curOrigAmt}" placeholder="15.99" class="tabular fw-bold" required /></div>
        <div><label class="field-label">Billing Day (1–31)</label><input name="day" type="number" min="1" max="31" value="${existing ? existing.day : 15}" class="tabular" required /></div>
      </div>
      <div id="bl-fx-prev" class="hidden tag-chip tag-gold" style="width:100%; border-radius:12px; padding:8px 12px;"></div>
      <div class="grid-2">
        <div><label class="field-label">Category</label><select id="bl-cat" name="category">${catOpts}</select></div>
        <div><label class="field-label">Deduct From Account</label><select name="account">${accOptionsHtml(existing ? existing.account : 'cc')}</select></div>
      </div>
      <label class="flex-row text-xs text-muted" style="cursor:pointer; width:auto;">
        <input id="bl-autolog" name="autoLog" type="checkbox" ${(existing ? existing.autoLog : true) ? 'checked' : ''} style="width:auto;" />
        Auto-log & deduct every month on billing day (no manual entry needed)
      </label>
    `, (fd) => {
      const name = (fd.get('name') || '').trim();
      const kind = fd.get('kind') || 'subscription';
      const category = (fd.get('category') || '').trim() || getDefaultBillCategory(kind);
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
        Object.assign(existing, { name, kind, category, currency, origAmount, amountMinor, day, account, autoLog });
        showToast(`Updated "${name}"`, false);
      } else {
        state.bills.push({ id: 'b_' + Date.now(), name, kind, category, currency, origAmount, amountMinor, day, account, autoLog, paid: false, lastLoggedYM: '', lastCycleKey: '', paidCycles: {} });
        const newlyLogged = processMonthlySubscriptions();
        showToast(newlyLogged ? `Added "${name}" & logged this cycle` : `Added "${name}"`, false);
      }
    }, isEdit ? 'Save Changes' : 'Save Bill / Subscription');

    const blCurr = document.getElementById('bl-curr');
    const blAmt = document.getElementById('bl-amt');
    const blPrev = document.getElementById('bl-fx-prev');
    const blName = document.getElementById('bl-name');
    const blKind = document.getElementById('bl-kind');
    const blCat = document.getElementById('bl-cat');
    const blAuto = document.getElementById('bl-autolog');
    let userPickedCat = isEdit;
    if (blCat) blCat.addEventListener('change', () => { userPickedCat = true; });
    if (blKind && blCat) blKind.addEventListener('change', () => {
      if (!userPickedCat) {
        const defCat = getDefaultBillCategory(blKind.value);
        if (Array.from(blCat.options).some((o) => o.value === defCat)) blCat.value = defCat;
      }
    });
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
      if (blCat && !userPickedCat) {
        const subCat = getDefaultBillCategory('subscription');
        if (Array.from(blCat.options).some((o) => o.value === subCat)) blCat.value = subCat;
      }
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
      if (dir === 'given') {
        const chk = canSpendFromAccount(account, amountMinor);
        if (!chk.ok) { showToast(chk.reason, false); return false; }
      }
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
        if (state.customRules && typeof state.customRules === 'object') {
      const hay = (text + ' ' + (result.label || '')).toLowerCase();
      for (const [kw, cat] of Object.entries(state.customRules)) {
        if (kw && hay.includes(kw.toLowerCase())) { result.category = cat; break; }
      }
    }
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
      <div class="text-xs text-muted">Estimated Remaining Zakat: <strong class="text-accent tabular">${C.formatMoney(z.remainingDue, c)}</strong></div>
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
    openEditModal('Add a shortcut', `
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
      return 'Cash and bank accounts';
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
    openEditModal('What you own and owe', `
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
  const staticCopy={
  "Which currency do you spend in?": [
    "ما عملة مصروفاتك؟"
  ],
  "App Language": [
    "لغة التطبيق"
  ],
  "Monthly Payday (1–31)": [
    "يوم الراتب (١–٣١)"
  ],
  "Weekend pay & money sent home": [
    "العطلات والتحويلات للوطن"
  ],
  "Weekend Payday Rule": [
    "موعد الراتب في العطلة"
  ],
  "Currency for money sent home": [
    "عملة التحويل للوطن"
  ],
  "Explore with fictional demo data instead": [
    "تجربة ببيانات افتراضية"
  ],
  "Review Bank Alert": [
    "مراجعة رسالة البنك"
  ],
  "Bank SMS": [
    "رسالة البنك"
  ],
  "Expense": [
    "مصروف"
  ],
  "Income": [
    "دخل"
  ],
  "Try Sample": [
    "تجربة مثال"
  ],
  "Paste a bank alert or import with iPhone Shortcuts. Review before saving. OTPs are rejected.": [
    "الصق رسالة البنك أو استخدم اختصارات آيفون. راجعها قبل الحفظ. تُرفض رموز التحقق."
  ],
  "Bank alerts & pending purchases": [
    "تنبيهات البنك والمشتريات المعلقة"
  ],
  "Review alerts or settle a pending purchase.": [
    "راجع الرسائل أو أكّد عملية معلقة."
  ],
  "Accounts": [
    "الحسابات"
  ],
  "Select a wallet to see activity.": [
    "اختر حساباً لعرض العمليات."
  ],
  "Tap an account to see its payments or check its balance.": [
    "اضغط على الحساب لمراجعة المدفوعات أو الرصيد."
  ],
  "Net worth & Zakat": [
    "صافي الثروة والزكاة"
  ],
  "Net worth is what you own minus what you owe. You can also track investments, gold and Zakat here.": [
    "صافي الثروة هو ما تملكه بعد خصم الديون. تابع استثماراتك والذهب والزكاة هنا."
  ],
  "What you own and owe": [
    "ممتلكاتك وديونك"
  ],
  "Spending reports": [
    "تقارير الإنفاق"
  ],
  "Spending by Category": [
    "الإنفاق حسب الفئة"
  ],
  "Manage": [
    "إدارة"
  ],
  "Settings": [
    "الإعدادات"
  ],
  "Salary & pay date": [
    "الراتب وموعده"
  ],
  "Salary and pay date": [
    "الراتب وموعده"
  ],
  "Currencies and language": [
    "العملات واللغة"
  ],
  "Budget": [
    "الميزانية"
  ],
  "Year": [
    "السنة"
  ],
  "Custom": [
    "مخصص"
  ],
  "All Time": [
    "كل الفترات"
  ],
  "Shortcuts": [
    "الاختصارات"
  ],
  "Export or restore an encrypted backup": [
    "تصدير نسخة مشفرة أو استعادتها"
  ],
  "Recent Activity": [
    "آخر العمليات"
  ],
  "Close": [
    "إغلاق"
  ],
  "Start with your pay": [
    "ابدأ براتبك"
  ],
  "Choose your currency and usual payday. Then tap + and choose Income to record what arrived.": [
    "حدد العملة وموعد الراتب ثم اضغط + واختر الدخل لتسجيل المبلغ."
  ],
  "Home": [
    "الرئيسية"
  ],
  "See what you have left and how much you could spend today after bills.": [
    "راجع المتبقي وما يمكنك إنفاقه اليوم بعد الفواتير."
  ],
  "Tap + to record a payment": [
    "اضغط + لتسجيل دفعة"
  ],
  "Choose Expense for a purchase. Use Transfer to record money moved between accounts, sent home or paid toward a card. Mizan only records the transfer.": [
    "اختر مصروف للمشتريات وتحويل لتسجيل تحويلاتك أو سداد بطاقة. ميزان لا يحوّل الأموال."
  ],
  "Plan your spending": [
    "خطط لإنفاقك"
  ],
  "Open My plan to set goals, track bills and decide how to split your pay.": [
    "افتح الخطة لتحديد أهدافك ومتابعة الفواتير وتوزيع راتبك."
  ],
  "Net worth": [
    "صافي الثروة"
  ],
  "Review net worth, investments, gold and Zakat. Tap Accounts for an individual account’s activity.": [
    "راجع الثروة والاستثمارات والذهب والزكاة. اختر الحسابات لمراجعة عملياتك."
  ],
  "Backups": [
    "النسخ الاحتياطية"
  ],
  "All": [
    "الكل"
  ],
  "Web": [
    "الويب"
  ],
  "Protect records on this device": [
    "حماية السجلات على هذا الجهاز"
  ]
};
  // Capture original UI strings before any account or transaction is rendered.
  const translatedLabels=Array.from(document.querySelectorAll('button,option,label,h2,h3,p,span,div,summary,strong,small')).filter(el=>!el.children.length && Object.hasOwn(staticCopy,el.textContent.trim())).map(el=>[el,el.textContent.trim()]);
  function localizeLabels(lang,root=document){
    for(const [el,en] of translatedLabels){
      if(!root.contains(el))continue;
      if(el.id==='settings-drilldown-title'||el.id==='pulse-drilldown-title'||el.id==='wealth-drilldown-title')continue;
      el.textContent=lang==='ar'?staticCopy[en][0]:en;
    }
  }
  function applyShellPreferences() {
    const html = document.documentElement;
    html.classList.toggle('dark', state.theme === 'dark');
    N.syncStatusBar(state.theme === 'dark');
    const themeMeta = document.getElementById('meta-theme-color');
    if (themeMeta) themeMeta.setAttribute('content', state.theme === 'dark' ? '#090D19' : '#F4F6FC');
    html.setAttribute('data-accent', state.accent || 'emerald');
    html.setAttribute('data-density', state.density || 'comfortable');
    document.body.classList.toggle('privacy-blur', Boolean(state.privacyBlur));

    const dict = C.I18N[state.lang] || C.I18N.en;
    document.getElementById('backup-passphrase').placeholder=state.lang==='ar'?'عبارة المرور للنسخ الاحتياطية المشفرة':'Passphrase for encrypted backups';
    protect.textContent=ledgerKey?(state.lang==='ar'?'قفل الآن':'Lock now'):(state.lang==='ar'?'حماية السجلات على هذا الجهاز':'Protect records on this device');
    html.lang = state.lang; html.dir = dict.dir;
    localizeLabels(state.lang);
    const quickTitle=document.getElementById('sheet-title');
    quickTitle.textContent=state.lang==='ar'?'إضافة عملية':'Add transaction';

    const brand = 'Mizan Wealth';
    state.brandName = brand;
    document.getElementById('sidebar-brand-name').textContent = brand;
    document.getElementById('mobile-brand-name').textContent = brand;

    document.getElementById('sidebar-quick-label').innerHTML = `${C.icon('plus', 15)} <span>${state.lang==='en'?'Add transaction':dict.quickLog}</span>`;
    document.getElementById('dnav-pulse').innerHTML = `${C.icon('activity', 16)} <span>${dict.navPulse}</span>`;
    document.getElementById('dnav-accounts').innerHTML = `${C.icon('wallet', 16)} <span>${dict.navAccounts}</span>`;
    document.getElementById('dnav-wealth').innerHTML = `${C.icon('sparkles', 16)} <span>${dict.navWealth}</span>`;
    document.getElementById('dnav-settings').innerHTML = `${C.icon('settings', 16)} <span>${dict.navSettings}</span>`;

    document.getElementById('mnav-pulse').innerHTML = `${C.icon('activity', 16)}<span>${dict.mPulse || 'Pulse'}</span>`;
    document.getElementById('mnav-accounts').innerHTML = `${C.icon('wallet', 16)}<span>${dict.mAccounts || 'Accounts'}</span>`;
    document.getElementById('mnav-wealth').innerHTML = `${C.icon('sparkles', 16)}<span>${dict.mWealth || 'Net worth'}</span>`;
    document.getElementById('mnav-settings').innerHTML = `${C.icon('settings', 16)}<span>${dict.mSettings || 'Settings'}</span>`;
    document.getElementById('mnav-settings').setAttribute('aria-label',dict.navSettings);
    document.getElementById('settings-find').placeholder=state.lang==='ar'?'البحث في الإعدادات':'Find a setting';
    document.getElementById('mode-transfer-btn').textContent=dict.transfer||'Transfer';

    const nlpSub = document.getElementById('nlp-submit-btn');
    if (nlpSub) nlpSub.innerHTML = `${C.icon('check', 16)} <span>${dict.saveExpense || 'Save Expense'}</span>`;

    document.getElementById('lbl-stat-spent').textContent = dict.spent;
    document.getElementById('lbl-stat-saved').textContent = dict.saved;
    document.getElementById('lbl-stat-invested').textContent = dict.invested;
    document.getElementById('lbl-shortcuts').textContent = dict.shortcuts;
    document.getElementById('lbl-budgets').textContent = dict.budgets;
    document.getElementById('lbl-activity').textContent = dict.activity;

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
    document.getElementById('export-csv-btn').innerHTML=C.icon('spreadsheet',16);
    document.getElementById('add-custom-account-btn').innerHTML = `${C.icon('plus', 15)} Add Account`;
    document.getElementById('export-ics-btn').innerHTML = `${C.icon('calendar', 14)} Calendar (.ics)`;
    document.getElementById('open-add-bill-btn').innerHTML = `${C.icon('plus', 14)} Add Bill / Recurring`;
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
    const _icIco = document.getElementById('icloud-icon'); if (_icIco) _icIco.innerHTML = C.icon('cloud', 15);
    const _gdIco = document.getElementById('gdrive-icon'); if (_gdIco) _gdIco.innerHTML = C.icon('cloud', 15);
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
    ;[...document.querySelectorAll('[data-sicon]'),...planning.querySelectorAll('[data-sicon]'),...categoryManager.querySelectorAll('[data-sicon]')].forEach((el) => {
      const sz = el.classList.contains('settings-row-chev') ? 15 : 17;
      el.innerHTML = C.icon(el.dataset.sicon, sz);
    });
  }

  function setActiveView(viewName) {
    const changed = state.activeView !== viewName;
    state.activeView = viewName;
    ['pulse', 'accounts', 'wealth', 'strategy', 'settings'].forEach((v) => {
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
    document.querySelectorAll('.nav-item, .mobile-nav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.nav === viewName);
      if (btn.dataset.nav === viewName) btn.setAttribute('aria-current','page');
      else btn.removeAttribute('aria-current');
    });
    if (changed) {
      if (viewName !== 'accounts') {
        state.selectedWalletId = null;
        const ah = document.getElementById('accounts-home-wrap');
        const wi = document.getElementById('wallet-inspector-card');
        if (ah) ah.classList.remove('hidden');
        if (wi) wi.classList.add('hidden');
      }
      if (viewName !== 'pulse' && pulseMiddleTab) {
        pulseMiddleTab = null;
        const ph = document.getElementById('pulse-home');
        const pd = document.getElementById('pulse-drilldown');
        if (ph) ph.classList.remove('hidden');
        if (pd) pd.classList.add('hidden');
      }
      if (viewName !== 'wealth' && activeAssetPage) {
        activeAssetPage = null;
        const wh = document.getElementById('wealth-page-header');
        const wah = document.getElementById('wealth-assets-home');
        const wad = document.getElementById('wealth-assets-drilldown');
        if (wh) wh.classList.remove('hidden');
        if (wah && state.wealthSub !== 'zakat') wah.classList.remove('hidden');
        if (wad) wad.classList.add('hidden');
      }
      if (viewName !== 'settings' && activeSettingsPage) {
        activeSettingsPage = null;
        const sh = document.getElementById('settings-menu-home');
        const sw = document.getElementById('settings-drilldown-wrap');
        if (sh) sh.classList.remove('hidden');
        if (sw) sw.classList.add('hidden');
      }
    }
    document.body.classList.remove('subpage-open');
    scrollAllToTop();
    N.haptic('light');
    persistState();
  }

  function scrollAllToTop() {
    const doScroll = () => {
      try { window.scrollTo(0, 0); } catch (_) {}
      if (document.documentElement) document.documentElement.scrollTop = 0;
      if (document.body) document.body.scrollTop = 0;
      const ws = document.querySelector('.workspace');
      if (ws) ws.scrollTop = 0;
      const mc = document.querySelector('.main-col');
      if (mc) mc.scrollTop = 0;
    };
    doScroll();
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(doScroll);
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
    calendar: 'Payday & Bill Calendar',
    sinking: 'Sinking Funds (Cap & Refill)',
    rules: 'Auto-Categorization Rules',
    bills: 'Bills, Subscriptions & Recurring',
    goals: 'Savings Goals',
    loans: 'Debts & Loans',
    categories: 'Categories & Budgets',
    shortcuts: 'Shortcuts',
    salary: 'Salary and pay date',
    currency: 'Currencies & Remittance',
    appearance: 'Brand, Accent & Layout',
    modules: 'Show or Hide Modules',
    lock: 'App Lock (PIN & Biometrics)',
    backup: 'Backups',
    csv: 'Bank Statement CSV Import',
    account: 'Account & Cloud Sign-In',
    data: 'Workspace Data & Reset'
  };
  let activeSettingsPage = null;


  // --- 1. Payday & Bill Cashflow Calendar (Copilot Upcoming + Monarch Forecast) ---
  function fmtDateDMY(iso) {
    if (!iso || typeof iso !== 'string') return '';
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso.trim());
    if (!m) return iso;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const moIdx = parseInt(m[2], 10) - 1;
    if (moIdx < 0 || moIdx > 11) return iso;
    return `${m[3]}-${months[moIdx]}-${m[1].slice(2)}`;
  }

  function renderCashflowCalendar() {
    const listEl = document.getElementById('cal-forecast-list');
    const warnEl = document.getElementById('cal-warning-banner');
    if (!listEl) return;
    const c = state.currency || 'QAR';
    const money = (n) => C.formatMoney(n, c);
    const local = (en, ar) => state.lang === 'ar' ? ar : en;
    const range = C.getCycleBounds(0, state.paydayDay, state.weekendRule);
    const today = C.todayISO();
    const debitCash = getActiveAccounts(true).filter((a) => a.type === 'debit').reduce((s, a) => s + a.balanceMinor, 0);
    const cardDebt = getActiveAccounts(true).filter((a) => a.type === 'credit_card').reduce((s, a) => s + Math.max(0, a.balanceMinor), 0);
    const holds = heldMinor(isSalaryBudgetAccount);
    let running = debitCash - cardDebt - holds;

    const events = [];
    if (state.modules.bills) {
      const schedCyKey = getBillCycleKey(range);
      const sched = C.paydaySchedule(
        state.bills.filter((b) => isSalaryBudgetAccount(b.account) && !isBillPaidInCycle(b, range)).map((b) => ({ ...b, amountMinor: getBillBaseMinor(b) })),
        today,
        range.endISO,
        range.startISO,
        schedCyKey
      );
      sched.forEach((b) => events.push({ date: b.date || b.dueISO || today, name: b.name || 'Recurring Bill', delta: -b.amountMinor, kind: 'bill' }));
    }
    // Add credit card statement due dates if set
    getActiveAccounts(true).filter((a) => a.type === 'credit_card' && a.statement?.due).forEach((a) => {
      const prog = C.cardProgress(a, state.transactions, today);
      if (prog && prog.remaining > 0 && a.statement.due >= today && a.statement.due <= range.endISO) {
        events.push({ date: a.statement.due, name: `${a.name} Statement Due`, delta: -prog.remaining, kind: 'card' });
      }
    });
    // Add next payday marker
    events.push({ date: range.endISO, name: local('Cycle Ends / Next Payday', 'نهاية الدورة / الراتب القادم'), delta: state.salaryAmountMinor || 0, kind: 'payday' });
    events.sort((a, b) => String(a.date || '').localeCompare(String(b.date || '')));

    let minBal = running;
    let dipDate = null;
    const rows = [`<div class="cal-row cal-today"><div><strong>${escapeHtml(local('Today (Starting Cash)', 'اليوم (الرصيد الابتدائي)'))}</strong><div class="text-xs text-muted">${escapeHtml(fmtDateDMY(today))}</div></div><strong class="tabular" style="white-space:nowrap;flex-shrink:0;">${escapeHtml(money(running))}</strong></div>`];

    events.forEach((ev) => {
      running += ev.delta;
      if (running < minBal) { minBal = running; if (running < 0 && !dipDate) dipDate = ev.date; }
      const sign = ev.delta > 0 ? '+' : '';
      const cls = ev.kind === 'payday' ? 'pos' : (running < 0 ? 'neg' : '');
      rows.push(`<div class="cal-row ${running < 0 ? 'cal-dip' : ''}">
        <div style="min-width:0;flex:1;">
          <strong>${ev.kind === 'payday' ? '💰 ' : ev.kind === 'card' ? '💳 ' : '📅 '}${escapeHtml(ev.name)}</strong>
          <div class="text-xs text-muted">${escapeHtml(fmtDateDMY(ev.date))} • ${escapeHtml(local('Projected balance:', 'الرصيد المتوقع:'))} <span class="tabular ${cls}">${escapeHtml(money(running))}</span></div>
        </div>
        <strong class="tabular ${ev.delta > 0 ? 'text-accent' : ''}" style="white-space:nowrap;flex-shrink:0;">${ev.delta !== 0 ? escapeHtml(sign + money(ev.delta)) : '—'}</strong>
      </div>`);
    });

    const outflows = events.filter((e) => e.delta < 0);
    const totalOutflows = outflows.reduce((s, e) => s + Math.abs(e.delta), 0);
    const daysLeft = Math.max(1, C.diffDaysInclusive(today, range.endISO));
    const startCash = debitCash - cardDebt - holds;
    const cushion = startCash - totalOutflows;
    const safeDaily = Math.max(0, Math.floor(cushion / daysLeft));
    const salaryRef = Math.max(1, state.salaryAmountMinor || 0);
    const fixedRatio = state.salaryAmountMinor > 0 ? Math.round((totalOutflows / salaryRef) * 100) : null;
    const biggest = outflows.slice().sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta))[0] || null;

    const insGrid = document.getElementById('cal-insights-grid');
    if (insGrid) {
      insGrid.innerHTML = `
        <div class="cal-kpi"><span>${escapeHtml(local('Upcoming Outflows', 'الالتزامات القادمة'))}</span><strong class="tabular" style="color:var(--gold,#F59E0B);">${escapeHtml(money(totalOutflows))}</strong></div>
        <div class="cal-kpi"><span>${escapeHtml(local('Lowest Projected', 'أدنى رصيد متوقع'))}</span><strong class="tabular" style="color:${minBal < 0 ? '#FB7185' : 'var(--accent)'};">${escapeHtml(money(minBal))}</strong></div>
        <div class="cal-kpi"><span>${escapeHtml(local('Safe Daily Burn', 'الصرف اليومي الآمن'))}</span><strong class="tabular">${escapeHtml(money(safeDaily))}${escapeHtml(local('/day', '/يوم'))}</strong></div>
        <div class="cal-kpi"><span>${escapeHtml(local('Fixed-Cost Ratio', 'نسبة الالتزامات'))}</span><strong class="tabular" style="color:${fixedRatio !== null && fixedRatio > 50 ? '#F59E0B' : 'var(--accent)'};">${fixedRatio !== null ? fixedRatio + '%' : '—'}</strong></div>
      `;
    }
    const hlEl = document.getElementById('cal-highlight-line');
    if (hlEl) {
      if (biggest) {
        hlEl.classList.remove('hidden');
        hlEl.innerHTML = `📌 <strong>${escapeHtml(local('Largest upcoming:', 'أكبر دفعة قادمة:'))}</strong> ${escapeHtml(biggest.name)} (<span class="tabular">${escapeHtml(money(Math.abs(biggest.delta)))}</span> ${escapeHtml(local('on', 'بتاريخ'))} ${escapeHtml(fmtDateDMY(biggest.date))}) • ${escapeHtml(local('Post-bill cushion:', 'الفائض بعد الفواتير:'))} <strong class="tabular">${escapeHtml(money(cushion))}</strong>`;
      } else {
        hlEl.classList.remove('hidden');
        hlEl.innerHTML = `✨ ${escapeHtml(local(`No unpaid recurring bills left this cycle (${daysLeft} days to payday). Full cushion: `, `لا توجد فواتير متكررة متبقية هذه الدورة (متبقي ${daysLeft} يوم). الرصيد الحر: `))}<strong class="tabular">${escapeHtml(money(startCash))}</strong>`;
      }
    }

    if (warnEl) {
      if (dipDate) {
        warnEl.classList.remove('hidden');
        warnEl.innerHTML = `⚠️ <strong>${escapeHtml(local('Cashflow Dip Alert:', 'تنبيه انخفاض السيولة:'))}</strong> ${escapeHtml(local(`Projected balance dips below zero (${money(minBal)}) on ${fmtDateDMY(dipDate)}.`, `الرصيد المتوقع ينخفض تحت الصفر (${money(minBal)}) بتاريخ ${fmtDateDMY(dipDate)}.`))}`;
      } else {
        warnEl.classList.add('hidden');
      }
    }
    listEl.innerHTML = rows.join('');
  }

  // --- 2. Capped Sinking Funds ("Cap & Refill" Rollover Buckets) ---
  function ensureSinkingFunds() {
    const defSrc = state.accounts?.salary ? 'salary' : (Object.keys(state.accounts || {})[0] || 'salary');
    const defHold = state.accounts?.savings ? 'savings' : defSrc;
    const c = state.currency || 'QAR';
    if (!Array.isArray(state.sinkingFunds)) {
      state.sinkingFunds = [
        { id: 'sf_flights', name: 'Annual Flights Home', savedMinor: 0, capMinor: C.toMinor(4000, c), monthlyMinor: C.toMinor(350, c), sourceAccount: defSrc, holdingAccount: defHold },
        { id: 'sf_car', name: 'Car Insurance & Service', savedMinor: 0, capMinor: C.toMinor(2500, c), monthlyMinor: C.toMinor(250, c), sourceAccount: defSrc, holdingAccount: defHold },
        { id: 'sf_eid', name: 'Eid & Ramadan Gifts', savedMinor: 0, capMinor: C.toMinor(1500, c), monthlyMinor: C.toMinor(200, c), sourceAccount: defSrc, holdingAccount: defHold }
      ];
    }
    // Auto-heal old pre-seeded sample savedMinor values when holding account is QAR 0 and no sinking-fund transactions were ever logged
    const holdBal = Math.max(0, Number(state.accounts?.[defHold]?.balanceMinor) || 0);
    const hasSfTx = Array.isArray(state.transactions) && state.transactions.some((t) => t.sfId || String(t.label || '').toLowerCase().startsWith('sinking fund:') || t.category === 'Sinking Fund');
    if (holdBal === 0 && !hasSfTx && !state._sfSampleHealed) {
      const sampleIds = new Set(['sf_flights', 'sf_car', 'sf_eid']);
      state.sinkingFunds.forEach((f) => {
        if (sampleIds.has(f.id) && f.holdingAccount === defHold && f.savedMinor > 0) {
          f.savedMinor = 0;
        }
      });
      state._sfSampleHealed = true;
    }
    state.sinkingFunds.forEach((f) => {
      if (!f.sourceAccount || !state.accounts?.[f.sourceAccount]) f.sourceAccount = defSrc;
      if (!f.holdingAccount || !state.accounts?.[f.holdingAccount]) f.holdingAccount = defHold;
    });
    return state.sinkingFunds;
  }

  function computeAccountFundAlignment() {
    const sfs = ensureSinkingFunds();
    const goals = Array.isArray(state.goals) ? state.goals : [];
    const byAcc = {};
    const ensureAcc = (accId) => {
      if (!accId || !state.accounts?.[accId]) return null;
      if (!byAcc[accId]) {
        const acc = state.accounts[accId];
        byAcc[accId] = {
          accId,
          accName: acc.name || accId,
          actualMinor: Math.max(0, acc.balanceMinor || 0),
          allocatedMinor: 0,
          sinkingAllocatedMinor: 0,
          goalsAllocatedMinor: 0,
          items: []
        };
      }
      return byAcc[accId];
    };
    sfs.forEach((f) => {
      const bucket = ensureAcc(f.holdingAccount);
      if (!bucket) return;
      const amt = Math.max(0, f.savedMinor || 0);
      bucket.allocatedMinor += amt;
      bucket.sinkingAllocatedMinor += amt;
      bucket.items.push({ kind: 'sf', ref: f, allocatedMinor: amt });
    });
    goals.forEach((g) => {
      const bucket = ensureAcc(g.account);
      if (!bucket) return;
      const amt = Math.max(0, g.currentMinor || 0);
      bucket.allocatedMinor += amt;
      bucket.goalsAllocatedMinor += amt;
      bucket.items.push({ kind: 'goal', ref: g, allocatedMinor: amt });
    });

    const itemMap = new Map();
    Object.values(byAcc).forEach((b) => {
      b.shortfallMinor = Math.max(0, b.allocatedMinor - b.actualMinor);
      b.unassignedMinor = Math.max(0, b.actualMinor - b.allocatedMinor);
      const ratio = b.allocatedMinor > 0 ? Math.min(1, b.actualMinor / b.allocatedMinor) : 1;
      let remaining = b.actualMinor;
      b.items.forEach((it, idx) => {
        let backed = it.allocatedMinor;
        if (b.shortfallMinor > 0) {
          if (idx === b.items.length - 1) {
            backed = Math.min(it.allocatedMinor, Math.max(0, remaining));
          } else {
            backed = Math.min(it.allocatedMinor, Math.floor(it.allocatedMinor * ratio));
            remaining -= backed;
          }
        }
        itemMap.set(it.ref, {
          accId: b.accId,
          accName: b.accName,
          actualAccountMinor: b.actualMinor,
          allocatedMinor: it.allocatedMinor,
          backedMinor: backed,
          shortfallMinor: Math.max(0, it.allocatedMinor - backed),
          accountShortfallMinor: b.shortfallMinor
        });
      });
    });

    const accounts = Object.values(byAcc);
    const shortfalls = accounts.filter((b) => b.shortfallMinor > 0);
    return { byAcc, accounts, itemMap, shortfalls };
  }

  function syncFundsAndGoalsToAccounts(targetAccId = null) {
    const alignment = computeAccountFundAlignment();
    let adjustedCount = 0;
    alignment.itemMap.forEach((info, ref) => {
      if (targetAccId && info.accId !== targetAccId) return;
      if (info.shortfallMinor > 0) {
        if ('savedMinor' in ref && 'capMinor' in ref) {
          ref.savedMinor = info.backedMinor;
          adjustedCount++;
        } else if ('currentMinor' in ref && 'targetMinor' in ref) {
          ref.currentMinor = info.backedMinor;
          adjustedCount++;
        }
      }
    });
    if (adjustedCount > 0) {
      persistState();
      renderAll();
      renderSinkingFunds();
      updateSettingsMenuMeta();
      showToast(state.lang === 'ar'
        ? `تمت مزامنة ${adjustedCount} صناديق/أهداف مع الرصيد الفعلي للحساب.`
        : `Synced ${adjustedCount} fund(s)/goal(s) to actual account balance.`, false);
    }
  }

  function renderAccountAlignmentBanner(elId, scope) {
    const el = document.getElementById(elId);
    if (!el) return;
    const c = state.currency || 'QAR';
    const money = (n) => C.formatMoney(n, c);
    const local = (en, ar) => state.lang === 'ar' ? ar : en;
    const align = computeAccountFundAlignment();
    const relevant = align.accounts.filter((b) => scope === 'sf' ? b.sinkingAllocatedMinor > 0 : b.goalsAllocatedMinor > 0);
    if (!relevant.length) { el.innerHTML = ''; return; }

    const shortAccs = relevant.filter((b) => b.shortfallMinor > 0);
    if (shortAccs.length) {
      el.innerHTML = shortAccs.map((b) => `
        <div style="padding:11px 13px;border-radius:12px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.42);margin-bottom:8px;display:flex;flex-direction:column;gap:8px;">
          <div style="font-size:12.5px;line-height:1.45;">
            <strong style="color:#b45309;">⚠️ ${escapeHtml(local('Account Shortfall', 'عجز في رصيد الحساب'))} — ${escapeHtml(b.accName)}</strong><br/>
            <span>${escapeHtml(local(
              `${b.accName} currently holds ${money(b.actualMinor)}, while ${money(b.allocatedMinor)} is allocated across your linked Sinking Funds & Savings Goals (short by ${money(b.shortfallMinor)}). Balances below show your real available cash.`,
              `رصيد ${b.accName} الفعلي هو ${money(b.actualMinor)} بينما المخصص للصناديق والأهداف ${money(b.allocatedMinor)} (عجز ${money(b.shortfallMinor)}). الأرصدة أدناه تعرض المتاح فعلياً.`
            ))}</span>
          </div>
          <div class="flex-row" style="gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn-primary sync-acc-align-btn" data-acc-id="${escapeHtml(b.accId)}" style="min-height:34px;padding:5px 12px;font-size:12px;">${escapeHtml(local(`Sync Allocations to ${money(b.actualMinor)}`, `مزامنة المخصص مع ${money(b.actualMinor)}`))}</button>
          </div>
        </div>`).join('');
      el.querySelectorAll('.sync-acc-align-btn').forEach((btn) => {
        btn.onclick = () => syncFundsAndGoalsToAccounts(btn.dataset.accId);
      });
    } else {
      const summary = relevant.map((b) => `${b.accName}: ${money(b.actualMinor)} (${money(b.allocatedMinor)} ${local('reserved', 'محجوز')})`).join(' · ');
      el.innerHTML = `<div style="padding:9px 12px;border-radius:11px;background:rgba(16,185,129,0.09);border:1px solid rgba(16,185,129,0.28);font-size:12px;margin-bottom:8px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
        <span style="color:var(--accent);font-weight:700;">✓ ${escapeHtml(local('Aligned with accounts', 'متطابق مع الحسابات'))}</span>
        <span class="text-muted tabular">${escapeHtml(summary)}</span>
      </div>`;
    }
  }

  function renderSinkingFunds() {
    const listEl = document.getElementById('sf-list');
    if (!listEl) return;
    const c = state.currency || 'QAR';
    const money = (n) => C.formatMoney(n, c);
    const local = (en, ar) => state.lang === 'ar' ? ar : en;
    const funds = ensureSinkingFunds();
    const alignment = computeAccountFundAlignment();
    renderAccountAlignmentBanner('sf-alignment-banner', 'sf');

    // Populate Add Sinking Fund account pickers
    const srcSel = document.getElementById('sf-source-acc');
    const holdSel = document.getElementById('sf-hold-acc');
    const accOptsAll = (selId) => getActiveAccounts(true).map((a) => `<option value="${escapeHtml(a.id)}" ${a.id === selId ? 'selected' : ''}>${escapeHtml(a.name)} (${escapeHtml(money(a.balanceMinor || 0))})</option>`).join('');
    if (srcSel) srcSel.innerHTML = accOptsAll(srcSel.value || (state.accounts?.salary ? 'salary' : ''));
    if (holdSel) holdSel.innerHTML = accOptsAll(holdSel.value || (state.accounts?.savings ? 'savings' : 'salary'));

    if (!funds.length) {
      listEl.innerHTML = `<p class="text-xs text-muted">${escapeHtml(local('No sinking funds yet. Add one below for annual expenses.', 'لا توجد صناديق ادخار متجددة بعد.'))}</p>`;
      return;
    }

    listEl.innerHTML = funds.map((f) => {
      const info = alignment.itemMap.get(f) || { backedMinor: f.savedMinor, shortfallMinor: 0, allocatedMinor: f.savedMinor };
      const realSaved = info.backedMinor;
      const isShort = info.shortfallMinor > 0;
      const cap = Math.max(1, f.capMinor || 1);
      const pct = Math.min(100, Math.round((realSaved / cap) * 100));
      const full = !isShort && realSaved >= cap;
      const srcName = state.accounts?.[f.sourceAccount]?.name || 'Salary Account';
      const holdName = state.accounts?.[f.holdingAccount]?.name || srcName;
      const linkTxt = f.sourceAccount === f.holdingAccount
        ? local(`Held in ${holdName}`, `محفوظ في ${holdName}`)
        : `${srcName} → ${holdName}`;
      const status = isShort
        ? `<span class="tag-chip" style="background:rgba(245,158,11,0.16);color:#b45309;">⚠️ ${escapeHtml(local('Short', 'عجز'))} ${escapeHtml(money(info.shortfallMinor))}</span>`
        : (full
          ? `<span class="tag-chip tag-emerald">✓ ${escapeHtml(local('Capped & Ready', 'مكتمل وجاهز'))}</span>`
          : `<span class="tag-chip tag-gold">${escapeHtml(local('Top up', 'أضف'))} <span class="tabular">${escapeHtml(money(f.monthlyMinor))}</span>${escapeHtml(local('/mo', '/شهر'))}</span>`);
      const amountLine = isShort
        ? `<span class="tabular"><strong>${escapeHtml(money(realSaved))}</strong> ${escapeHtml(local('available', 'متاح'))} <span style="opacity:0.75;">(${escapeHtml(local('allocated', 'مخصص'))} ${escapeHtml(money(f.savedMinor))})</span> / ${escapeHtml(money(cap))}</span>`
        : `<span class="tabular">${escapeHtml(money(realSaved))} / ${escapeHtml(money(cap))}</span>`;
      const defaultTopup = Math.min(Math.max(0, cap - f.savedMinor), f.monthlyMinor) || f.monthlyMinor;
      const defaultSpend = Math.min(realSaved, f.monthlyMinor) || realSaved;
      return `<div class="sf-card" style="${isShort ? 'border-color:rgba(245,158,11,0.45);' : ''}">
        <div class="flex-between" style="gap:8px;margin-bottom:4px;">
          <div>
            <strong>${escapeHtml(f.name)}</strong>
            <div class="text-xs text-muted" style="margin-top:1px;">🔗 ${escapeHtml(linkTxt)}</div>
          </div>
          ${status}
        </div>
        <div class="flex-between text-xs text-muted" style="margin:6px 0 5px;">
          ${amountLine}
          <span class="tabular">${pct}%</span>
        </div>
        <div class="pace-track" style="height:7px;background:rgba(148,163,184,0.22);border-radius:999px;overflow:hidden;margin-bottom:9px;">
          <div style="height:100%;width:${pct}%;background:${isShort ? '#f59e0b' : (full ? 'var(--accent)' : 'var(--gold,#F59E0B)')};border-radius:999px;"></div>
        </div>
        <div class="flex-row" style="gap:6px;flex-wrap:wrap;">
          ${!full ? `<button type="button" class="btn-primary sf-topup-btn" data-sf-id="${escapeHtml(f.id)}" style="min-height:36px;padding:5px 11px;font-size:12px;">＋ ${escapeHtml(local('Top Up', 'إيداع'))}</button>` : ''}
          <button type="button" class="btn-secondary sf-spend-btn" data-sf-id="${escapeHtml(f.id)}" style="min-height:36px;padding:5px 11px;font-size:12px;">− ${escapeHtml(local('Use Fund', 'سحب'))}</button>
          <button type="button" class="btn-ghost sf-del-btn" data-sf-id="${escapeHtml(f.id)}" style="min-height:36px;padding:5px 10px;font-size:12px;">✕</button>
        </div>
        <div class="sf-topup-form hidden" data-sf-topup-form="${escapeHtml(f.id)}" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:7px;">
          <div class="text-xs fw-bold">${escapeHtml(local(`Top up "${f.name}" → ${holdName}`, `إيداع في "${f.name}" ← ${holdName}`))}</div>
          <div class="grid-2" style="gap:6px;">
            <input type="number" step="any" min="0.01" class="sf-topup-input" value="${defaultTopup > 0 ? C.fromMinor(defaultTopup, c) : ''}" placeholder="Amount (${escapeHtml(c)})" style="padding:6px 10px;" />
            <select class="sf-topup-acc" style="padding:6px 10px;">${accOptionsHtml(f.sourceAccount, false, true, true, true, true)}</select>
          </div>
          <div class="sf-topup-preview" style="min-height:20px;"></div>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn-primary sf-topup-confirm" data-sf-id="${escapeHtml(f.id)}" style="min-height:38px;padding:6px 12px;font-size:12px;">${escapeHtml(local('Confirm Top Up', 'تأكيد الإيداع'))}</button>
            <button type="button" class="btn-ghost sf-topup-cancel" data-sf-id="${escapeHtml(f.id)}" style="min-height:38px;padding:6px 10px;font-size:12px;">${escapeHtml(local('Cancel', 'إلغاء'))}</button>
          </div>
        </div>
        <div class="sf-spend-form hidden" data-sf-form="${escapeHtml(f.id)}" style="margin-top:8px;padding-top:8px;border-top:1px solid var(--border);display:flex;flex-direction:column;gap:7px;">
          <div class="grid-2" style="gap:6px;">
            <input type="number" step="any" min="0.01" class="sf-spend-input" value="${defaultSpend > 0 ? C.fromMinor(defaultSpend, c) : ''}" placeholder="Amount (${escapeHtml(c)})" style="padding:6px 10px;" />
            <input type="text" class="sf-spend-note" placeholder="${escapeHtml(local('Note / Merchant (optional)', 'ملاحظة / التاجر (اختياري)'))}" style="padding:6px 10px;" />
          </div>
          <div class="sf-spend-preview" style="min-height:20px;"></div>
          <div class="flex-row" style="gap:6px;flex-wrap:wrap;align-items:center;">
            <select class="sf-spend-acc" style="flex:1;min-width:130px;padding:6px 10px;">${accOptionsHtml(f.holdingAccount, false, false, true, true, true)}</select>
            <button type="button" class="btn-primary sf-spend-confirm" data-sf-id="${escapeHtml(f.id)}" style="min-height:38px;padding:6px 12px;font-size:12px;">${escapeHtml(local('Spend & Deduct', 'صرف وخصم'))}</button>
            <button type="button" class="btn-ghost sf-spend-cancel" data-sf-id="${escapeHtml(f.id)}" style="min-height:38px;padding:6px 10px;font-size:12px;">${escapeHtml(local('Cancel', 'إلغاء'))}</button>
          </div>
        </div>
      </div>`;
    }).join('');

    const bindPreview = (form, inpSel, accSel, prevSel) => {
      if (!form) return;
      const inp = form.querySelector(inpSel);
      const sel = form.querySelector(accSel);
      const prev = form.querySelector(prevSel);
      if (!inp || !sel || !prev) return;
      const update = () => {
        const val = parseFloat(inp.value) || 0;
        const minor = val > 0 ? C.toMinor(val, c) : 0;
        prev.innerHTML = formatRemainingBalanceHtml(sel.value, minor);
      };
      inp.addEventListener('input', update);
      sel.addEventListener('change', update);
      update();
    };

    listEl.querySelectorAll('.sf-topup-form').forEach((form) => bindPreview(form, '.sf-topup-input', '.sf-topup-acc', '.sf-topup-preview'));
    listEl.querySelectorAll('.sf-spend-form').forEach((form) => bindPreview(form, '.sf-spend-input', '.sf-spend-acc', '.sf-spend-preview'));

    listEl.querySelectorAll('.sf-topup-btn').forEach((btn) => {
      btn.onclick = () => {
        const tForm = listEl.querySelector(`[data-sf-topup-form="${btn.dataset.sfId}"]`);
        const sForm = listEl.querySelector(`[data-sf-form="${btn.dataset.sfId}"]`);
        if (sForm) sForm.classList.add('hidden');
        if (tForm) {
          tForm.classList.toggle('hidden');
          const inp = tForm.querySelector('.sf-topup-input');
          if (inp && !tForm.classList.contains('hidden')) inp.focus();
        }
      };
    });
    listEl.querySelectorAll('.sf-topup-cancel').forEach((btn) => {
      btn.onclick = () => {
        const form = listEl.querySelector(`[data-sf-topup-form="${btn.dataset.sfId}"]`);
        if (form) form.classList.add('hidden');
      };
    });
    listEl.querySelectorAll('.sf-topup-confirm').forEach((btn) => {
      btn.onclick = () => {
        const f = funds.find((x) => x.id === btn.dataset.sfId);
        const form = listEl.querySelector(`[data-sf-topup-form="${btn.dataset.sfId}"]`);
        const inp = form ? form.querySelector('.sf-topup-input') : null;
        const accIn = form ? form.querySelector('.sf-topup-acc') : null;
        if (!f || !inp || !accIn) return;
        const val = parseFloat(inp.value);
        if (!Number.isFinite(val) || val <= 0) { showToast(local('Enter a valid top-up amount.', 'أدخل مبلغ إيداع صحيحاً.'), false); return; }
        const addAmt = C.toMinor(val, c);
        const fromAccId = accIn.value;
        const chk = canSpendFromAccount(fromAccId, addAmt);
        if (!chk.ok) { showToast(chk.reason, false); return; }
        const holdAccId = f.holdingAccount || fromAccId;
        const srcName = state.accounts?.[fromAccId]?.name || fromAccId;
        const holdName = state.accounts?.[holdAccId]?.name || holdAccId;
        f.savedMinor += addAmt;
        if (fromAccId !== holdAccId) {
          logTransaction({
            label: `Sinking Fund: ${f.name}`,
            amountMinor: addAmt,
            category: 'Savings',
            account: fromAccId,
            type: 'transfer',
            fromAccount: fromAccId,
            toAccount: holdAccId,
            sfId: f.id,
            sfAction: 'topup'
          });
          showToast(local(`Moved ${money(addAmt)} from ${srcName} → ${holdName} (${f.name})`, `تم تحويل ${money(addAmt)} من ${srcName} ← ${holdName}`), false);
        } else {
          logTransaction({
            label: `Sinking Fund: ${f.name}`,
            amountMinor: addAmt,
            category: 'Savings',
            account: holdAccId,
            type: 'saving',
            skipAccountAdjust: true,
            sfId: f.id,
            sfAction: 'topup'
          });
          showToast(local(`Reserved ${money(addAmt)} in ${holdName} for ${f.name}`, `تم حجز ${money(addAmt)} في ${holdName}`), false);
        }
        persistState(); renderAll(); renderSinkingFunds(); updateSettingsMenuMeta();
      };
    });
    listEl.querySelectorAll('.sf-spend-btn').forEach((btn) => {
      btn.onclick = () => {
        const sForm = listEl.querySelector(`[data-sf-form="${btn.dataset.sfId}"]`);
        const tForm = listEl.querySelector(`[data-sf-topup-form="${btn.dataset.sfId}"]`);
        if (tForm) tForm.classList.add('hidden');
        if (sForm) {
          sForm.classList.toggle('hidden');
          const inp = sForm.querySelector('.sf-spend-input');
          if (inp && !sForm.classList.contains('hidden')) inp.focus();
        }
      };
    });
    listEl.querySelectorAll('.sf-spend-cancel').forEach((btn) => {
      btn.onclick = () => {
        const form = listEl.querySelector(`[data-sf-form="${btn.dataset.sfId}"]`);
        if (form) form.classList.add('hidden');
      };
    });
    listEl.querySelectorAll('.sf-spend-confirm').forEach((btn) => {
      btn.onclick = () => {
        const f = funds.find((x) => x.id === btn.dataset.sfId);
        const form = listEl.querySelector(`[data-sf-form="${btn.dataset.sfId}"]`);
        const inp = form ? form.querySelector('.sf-spend-input') : null;
        const noteIn = form ? form.querySelector('.sf-spend-note') : null;
        const accIn = form ? form.querySelector('.sf-spend-acc') : null;
        if (!f || !inp) return;
        const val = parseFloat(inp.value);
        if (!Number.isFinite(val) || val <= 0) { showToast(local('Enter a valid amount to deduct.', 'أدخل مبلغاً صحيحاً.'), false); return; }
        const deduct = C.toMinor(val, c);
        const payAcc = (accIn && accIn.value) || f.holdingAccount || 'salary';
        const chk = canSpendFromAccount(payAcc, deduct);
        if (!chk.ok) { showToast(chk.reason, false); return; }
        const payAccName = state.accounts?.[payAcc]?.name || payAcc;
        const label = (noteIn && noteIn.value.trim()) ? `${f.name}: ${noteIn.value.trim()}` : f.name;
        f.savedMinor = Math.max(0, f.savedMinor - deduct);
        logTransaction({
          label,
          amountMinor: deduct,
          category: 'Sinking Fund',
          account: payAcc,
          type: 'expense',
          sfId: f.id,
          sfAction: 'spend'
        });
        showToast(local(`Spent ${money(deduct)} from ${payAccName} & deducted ${f.name}`, `تم صرف ${money(deduct)} من ${payAccName} وخصمها من ${f.name}`), false);
        persistState(); renderAll(); renderSinkingFunds(); updateSettingsMenuMeta();
      };
    });
    listEl.querySelectorAll('.sf-del-btn').forEach((btn) => {
      btn.onclick = () => {
        state.sinkingFunds = funds.filter((x) => x.id !== btn.dataset.sfId);
        persistState(); renderAll(); renderSinkingFunds(); updateSettingsMenuMeta();
      };
    });
  }

  // --- 3. Transparent Auto-Categorization Rules Manager ---
  function renderRulesManager() {
    const listEl = document.getElementById('rules-list');
    if (!listEl) return;
    const local = (en, ar) => state.lang === 'ar' ? ar : en;
    if (!state.customRules || typeof state.customRules !== 'object') state.customRules = {};
    const entries = Object.entries(state.customRules);
    if (!entries.length) {
      listEl.innerHTML = `<p class="text-xs text-muted">${escapeHtml(local('No custom rules yet. Add a merchant keyword above to auto-categorize expenses and Bank SMS.', 'لا توجد قواعد مخصصة بعد. أضف كلمة مفتاحية للتاجر أعلاه.'))}</p>`;
      return;
    }
    listEl.innerHTML = entries.map(([kw, cat]) => `<div class="cal-row">
      <div><strong>${escapeHtml(kw)}</strong> <span class="text-xs text-muted">→ ${escapeHtml(cat)}</span></div>
      <button type="button" class="btn-ghost rule-del-btn" data-kw="${escapeHtml(kw)}" style="min-height:36px;padding:5px 10px;font-size:12px;">✕</button>
    </div>`).join('');
    listEl.querySelectorAll('.rule-del-btn').forEach((btn) => {
      btn.onclick = () => {
        delete state.customRules[btn.dataset.kw];
        persistState(); renderRulesManager(); updateSettingsMenuMeta();
      };
    });
  }

  function syncSubpageScrollLock() {
    const apply = () => {
      if (document.body.classList.contains('subpage-open')) {
        const pane = document.querySelector(
          '#settings-drilldown-wrap > [data-spane]:not(.hidden), #wealth-assets-drilldown > [data-apane]:not(.hidden), #pulse-drilldown-body, #wallet-inspector-card:not(.hidden)'
        );
        if (pane) {
          pane.style.overflowY = 'auto';
          pane.style.touchAction = 'pan-y';
        }
        return;
      }
      const ws = document.querySelector('.workspace');
      if (!ws) return;
      ws.style.overflowY = 'auto';
      const needsScroll = ws.scrollHeight > ws.clientHeight + 4;
      ws.style.overflowY = needsScroll ? 'auto' : 'hidden';
      ws.style.touchAction = needsScroll ? 'pan-x pan-y' : 'pan-x';
      if (!needsScroll && ws.scrollTop !== 0) ws.scrollTop = 0;
    };
    requestAnimationFrame(() => {
      apply();
      setTimeout(apply, 120);
    });
  }
  function openSettingsPage(pageKey) {
    activeSettingsPage = pageKey || null;
    const dest = state.lang === 'ar' ? 'الإعدادات' : 'Settings';
    document.getElementById('settings-drilldown-back').lastElementChild.textContent=dest;
    const home = document.getElementById('settings-menu-home');
    const wrap = document.getElementById('settings-drilldown-wrap');
    const titleEl = document.getElementById('settings-drilldown-title');
    if (!home || !wrap) return;
    if (!activeSettingsPage) {
      home.classList.remove('hidden');
      if (window.__mizanSuppressReveal) { window.__mizanSuppressReveal = false; home.classList.remove('ios-page-reveal'); } else { home.classList.remove('ios-page-reveal'); void home.offsetWidth; home.classList.add('ios-page-reveal'); }
      wrap.classList.add('hidden');
      document.body.classList.remove('subpage-open');
      updateSettingsMenuMeta();
      syncSubpageScrollLock();
      return;
    }
    document.body.classList.add('subpage-open');
    if (window.__mizanAnimatePush) {
      window.__mizanAnimatePush(wrap, home);
    } else {
      home.classList.add('hidden');
      wrap.classList.remove('hidden');
    }
    if (titleEl) titleEl.textContent = SETTINGS_PAGE_TITLES[activeSettingsPage] || 'Settings';
    document.querySelectorAll('[data-spane]').forEach((el) => {
      el.classList.toggle('hidden', el.dataset.spane !== activeSettingsPage);
    });
    if (['bills', 'goals', 'loans'].includes(activeSettingsPage)) renderAccounts();
    else if (activeSettingsPage === 'calendar') renderCashflowCalendar();
    else if (activeSettingsPage === 'sinking') renderSinkingFunds();
    else if (activeSettingsPage === 'rules') renderRulesManager();
    else if (activeSettingsPage === 'account' || activeSettingsPage === 'backup') { renderSettings(); renderAccountSettingsPage(); }
    else renderSettings();
    scrollAllToTop();
    syncSubpageScrollLock();
  }

  function updateSettingsMenuMeta() {
    const c = state.currency || 'QAR';
    const bills = state.bills || [];
    const goals = state.goals || [];
    const loans = state.loans || [];
    const cats = state.categories || [];
    const pills = state.pills || state.shortcuts || state.quickPills || [];
    const _metaCy = getActiveBillCycle();
    const unpaid = bills.filter((b) => !isBillPaidInCycle(b, _metaCy));
    const bEl = document.getElementById('menu-sub-bills');
    if (bEl) bEl.textContent = unpaid.length ? `${unpaid.length} unpaid • ${C.formatMoney(unpaid.reduce((s, b) => s + (b.amountMinor || 0), 0), c)}` : `${bills.length} recurring bills tracked`;
    const gEl = document.getElementById('menu-sub-goals');
    const _al = computeAccountFundAlignment();
    const _goalShort = _al.accounts.filter((b) => b.items.some((i) => i.kind === 'goal') && b.shortfallMinor > 0).reduce((s, b) => s + b.shortfallMinor, 0);
    if (gEl) gEl.textContent = _goalShort > 0 ? `⚠️ Shortfall ${C.formatMoney(_goalShort, c)} • ${goals.length} savings ${goals.length === 1 ? 'goal' : 'goals'}` : `${goals.length} active savings ${goals.length === 1 ? 'goal' : 'goals'}`;
    const lEl = document.getElementById('menu-sub-loans');
    if (lEl) lEl.textContent = `${loans.length} active ${loans.length === 1 ? 'record' : 'records'}`;
    const cEl = document.getElementById('menu-sub-categories');
    if (cEl) cEl.textContent = `${cats.length} spending categories`;
    const sEl = document.getElementById('menu-sub-shortcuts');
    if (sEl) sEl.textContent = `${pills.length} instant-log shortcuts`;
    const sfEl = document.getElementById('menu-sub-sinking');
    if (sfEl) {
      const sfs = ensureSinkingFunds();
      const _sfShort = _al.accounts.filter((b) => b.items.some((i) => i.kind === 'sf') && b.shortfallMinor > 0).reduce((s, b) => s + b.shortfallMinor, 0);
      const readyCount = sfs.filter((f) => { const info = _al.itemMap.get(f); return (info ? info.backedMinor : f.savedMinor) >= f.capMinor; }).length;
      sfEl.textContent = _sfShort > 0 ? `⚠️ Shortfall ${C.formatMoney(_sfShort, c)} • ${sfs.length} buckets` : `${sfs.length} buckets • ${readyCount} capped & ready`;
    }
    const rEl = document.getElementById('menu-sub-rules');
    if (rEl) {
      const rc = state.customRules ? Object.keys(state.customRules).length : 0;
      rEl.textContent = rc ? `${rc} active merchant rule${rc === 1 ? '' : 's'}` : 'Auto-categorize merchants & Bank SMS';
    }
    const salEl = document.getElementById('menu-sub-salary');
    if (salEl) salEl.textContent = `${C.formatMoney(state.salaryMinor || 0, c)} • Payday ${state.paydayDay || 25} (${state.weekendRule || 'Fri/Sat → Thu'})`;
    const curEl = document.getElementById('menu-sub-currency');
    const rm = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    if (curEl) curEl.textContent = `${c} base • ${state.modules && state.modules.homeWallet ? `${rm.flag} ${rm.code} home currency` : 'Local only'} • 32 countries`;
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
    summary: 'Spending reports',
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
      if (window.__mizanSuppressReveal) { window.__mizanSuppressReveal = false; home.classList.remove('ios-page-reveal'); } else { home.classList.remove('ios-page-reveal'); void home.offsetWidth; home.classList.add('ios-page-reveal'); }
      dd.classList.add('hidden');
      document.body.classList.remove('subpage-open');
      scrollAllToTop();
      syncSubpageScrollLock();
      return;
    }
    document.body.classList.add('subpage-open');
    if (window.__mizanAnimatePush) {
      window.__mizanAnimatePush(dd, home);
    } else {
      home.classList.add('hidden');
      dd.classList.remove('hidden');
    }
    if (titleEl) titleEl.textContent = PULSE_PAGE_TITLES[pulseMiddleTab] || 'Insights';
    renderPulse();
    scrollAllToTop();
    syncSubpageScrollLock();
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
    const header = document.getElementById('wealth-page-header');
    const home = document.getElementById('wealth-assets-home');
    const wrap = document.getElementById('wealth-assets-drilldown');
    const titleEl = document.getElementById('wealth-drilldown-title');
    if (!home || !wrap) return;
    if (state.wealthSub === 'zakat') {
      if (header) header.classList.remove('hidden');
      home.classList.add('hidden');
      wrap.classList.add('hidden');
      document.body.classList.remove('subpage-open');
      scrollAllToTop();
      syncSubpageScrollLock();
      return;
    }
    if (!activeAssetPage) {
      if (header) header.classList.remove('hidden');
      home.classList.remove('hidden');
      wrap.classList.add('hidden');
      document.body.classList.remove('subpage-open');
      scrollAllToTop();
      syncSubpageScrollLock();
      return;
    }
    document.body.classList.add('subpage-open');
    if (window.__mizanAnimatePush) {
      window.__mizanAnimatePush(wrap, home);
    } else {
      home.classList.add('hidden');
      wrap.classList.remove('hidden');
    }
    if (titleEl) titleEl.textContent = ASSET_PAGE_TITLES[activeAssetPage] || 'Assets';
    document.querySelectorAll('[data-apane]').forEach((el) => {
      el.classList.toggle('hidden', el.dataset.apane !== activeAssetPage);
    });
    renderWealth();
    scrollAllToTop();
    syncSubpageScrollLock();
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
    scrollAllToTop();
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
  let lastCardDay=C.todayISO();
  function refreshCardDay(){
    if(document.hidden||lastCardDay===C.todayISO())return;
    lastCardDay=C.todayISO();
    renderCardAlerts();
    if(state.activeView==='accounts')renderAccounts();
  }
  document.addEventListener('visibilitychange',refreshCardDay);
  setInterval(refreshCardDay,60000);

  // --- On-Device Mizan AI Spending Leakage & Savings Coach ---
  function analyzeSpendingAI() {
    const c = state.currency;
    const range = getActivePeriodRange();
    const prevRange = state.periodMode === 'cycle'
      ? C.getCycleBounds((state.cycleOffset || 0) - 1, state.paydayDay, state.weekendRule)
      : null;
    const money = (n) => C.formatMoney(n, c);
    const isAr = state.lang === 'ar';
    const local = (en, ar) => isAr ? ar : en;

    const curTx = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range) && isSalaryCycleSpend(t));
    const prevTx = prevRange ? state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, prevRange) && isSalaryCycleSpend(t)) : [];
    const totalSpent = curTx.reduce((s, t) => s + t.amountMinor, 0);
    const prevTotal = prevTx.reduce((s, t) => s + t.amountMinor, 0);

    const byCat = {};
    curTx.forEach((t) => { const k = t.category || 'Other'; byCat[k] = (byCat[k] || 0) + t.amountMinor; });
    const prevByCat = {};
    prevTx.forEach((t) => { const k = t.category || 'Other'; prevByCat[k] = (prevByCat[k] || 0) + t.amountMinor; });

    const sortedCats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);
    const topCat = sortedCats[0] || null;

    // Small "drip" expenses (<= 60 base units, e.g., coffee, karak, snacks, small delivery)
    const dripThresh = C.toMinor(60, c);
    const drips = curTx.filter((t) => t.amountMinor > 0 && t.amountMinor <= dripThresh);
    const dripMinor = drips.reduce((s, t) => s + t.amountMinor, 0);

    // Biggest category jump vs previous cycle
    let biggestJump = null;
    sortedCats.forEach(([cat, val]) => {
      const prev = prevByCat[cat] || 0;
      const diff = val - prev;
      if (diff > 0 && (!biggestJump || diff > biggestJump.diff)) {
        biggestJump = { cat, val, prev, diff };
      }
    });

    // Recurring bills load
    const billsMinor = state.modules.bills
      ? state.bills.filter((b) => isSalaryBudgetAccount(b.account)).reduce((s, b) => s + getBillBaseMinor(b), 0)
      : 0;

    const prevSortedCats = Object.entries(prevByCat).sort((a, b) => b[1] - a[1]);
    return { c, money, local, range, prevRange, curTx, prevTx, totalSpent, prevTotal, sortedCats, prevSortedCats, topCat, drips, dripMinor, biggestJump, billsMinor };
  }

  function renderAiCoach() {
    const listEl = document.getElementById('ai-leakage-list');
    if (!listEl) return;
    const d = analyzeSpendingAI();
    const titleEl = document.getElementById('ai-coach-title');
    const subEl = document.getElementById('ai-coach-sub');
    const toggleBtn = document.getElementById('ai-coach-toggle');
    if (titleEl) titleEl.textContent = d.local('Spending Leakage & Savings Coach', 'مدرب كشف تسرب المصروفات والادخار');
    if (subEl) subEl.textContent = d.local('AI analysis of your live finances', 'تحليل ذكي فوري لبياناتك المالية');
    if (toggleBtn) {
      const panel = document.getElementById('ai-chat-panel');
      const isOpen = panel && !panel.classList.contains('hidden');
      toggleBtn.textContent = isOpen ? d.local('Hide AI', 'إخفاء') : d.local('Ask AI', 'اسأل الذكاء');
    }

    if (d.totalSpent <= 0) {
      listEl.innerHTML = `<div class="ai-insight-row"><span>💡</span><span>${escapeHtml(d.local('Log a few expenses or paste a bank SMS to detect spending leaks and personalized saving tips.', 'سجّل بعض المصروفات أو الصق رسالة بنكية لاكتشاف تسرب المصروفات ونصائح التوفير.'))}</span></div>`;
      return;
    }

    const items = [];
    if (d.topCat) {
      const [cat, amt] = d.topCat;
      const share = Math.round((amt / d.totalSpent) * 100);
      const save20 = Math.round(amt * 0.20);
      items.push(`<div class="ai-insight-row"><span class="ai-dot rose"></span><span><strong>${escapeHtml(d.local('Top leak:', 'أكبر تسرب:'))} ${escapeHtml(cat)}</strong> (${share}% · <span class="tabular">${escapeHtml(d.money(amt))}</span>). ${escapeHtml(d.local('Trimming 20% saves', 'خفض 20% يوفّر'))} <strong class="tabular">${escapeHtml(d.money(save20))}${escapeHtml(d.local('/cycle', '/دورة'))}</strong>.</span></div>`);
    }
    if (d.drips.length >= 3) {
      const yearly = d.dripMinor * 12;
      items.push(`<div class="ai-insight-row"><span class="ai-dot amber"></span><span><strong>${escapeHtml(d.local('Small-spend drip:', 'تسرب المشتريات الصغيرة:'))}</strong> ${d.drips.length} ${escapeHtml(d.local('small purchases total', 'عمليات صغيرة بقيمة'))} <strong class="tabular">${escapeHtml(d.money(d.dripMinor))}</strong> (${escapeHtml(d.local('~', 'حوالي '))}<span class="tabular">${escapeHtml(d.money(yearly))}</span>${escapeHtml(d.local('/yr', '/سنة'))}).</span></div>`);
    }
    if (d.biggestJump && d.prevTotal > 0) {
      items.push(`<div class="ai-insight-row"><span class="ai-dot sky"></span><span><strong>${escapeHtml(d.local('Up vs last cycle:', 'ارتفاع عن الدورة السابقة:'))}</strong> ${escapeHtml(d.biggestJump.cat)} +<span class="tabular">${escapeHtml(d.money(d.biggestJump.diff))}</span>.</span></div>`);
    }
    if (items.length === 1 && d.billsMinor > 0) {
      items.push(`<div class="ai-insight-row"><span class="ai-dot emerald"></span><span><strong>${escapeHtml(d.local('Recurring bills:', 'الفواتير المتكررة:'))}</strong> <span class="tabular">${escapeHtml(d.money(d.billsMinor))}</span> ${escapeHtml(d.local('reserved each cycle. Review unused subscriptions in Settings → Bills.', 'محجوزة كل دورة. راجع الاشتراكات غير المستخدمة في الإعدادات ← الفواتير.'))}</span></div>`);
    }
    listEl.innerHTML = items.join('');
  }

  const MIZAN_AI_CONFIG = {
    projectId: 'mizan-wealth-1b7af',
    appId: '1:841190984741:ios:13ea92c78e40f3cea203cc',
    apiKey: 'AIzaSyBCiQ5i5ZTWJWk-OUR1_jHBlJEw_ogYSJY',
    debugToken: '2A521075-743B-4ECE-941E-DAEE973D919C',
    model: 'gemini-3.5-flash-lite'
  };
  let _cachedAppCheckToken = null;
  let _cachedAppCheckExp = 0;

  async function getFirebaseAppCheckJwt() {
    const now = Date.now();
    if (_cachedAppCheckToken && now < _cachedAppCheckExp) return _cachedAppCheckToken;
    const url = `https://firebaseappcheck.googleapis.com/v1/projects/${encodeURIComponent(MIZAN_AI_CONFIG.projectId)}/apps/${encodeURIComponent(MIZAN_AI_CONFIG.appId)}:exchangeDebugToken?key=${encodeURIComponent(MIZAN_AI_CONFIG.apiKey)}`;
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ debugToken: MIZAN_AI_CONFIG.debugToken })
    });
    if (!res.ok) {
      const t = await res.text().catch(() => '');
      throw new Error(`AppCheck HTTP ${res.status}: ${t.slice(0, 120)}`);
    }
    const data = await res.json();
    if (!data || !data.token) throw new Error('Missing AppCheck token');
    _cachedAppCheckToken = data.token;
    const ttlSec = parseInt(String(data.ttl || '3600s'), 10) || 3600;
    _cachedAppCheckExp = now + Math.max(60, ttlSec - 300) * 1000;
    return _cachedAppCheckToken;
  }

  function buildGeminiFinancialContext() {
    const c = state.currency || 'QAR';
    const fmt = (m) => Number(C.fromMinor(m || 0, c));
    const curRange = getActivePeriodRange();
    const prevRange = C.getCycleBounds((state.cycleOffset || 0) - 1, state.paydayDay, state.weekendRule);
    const allTx = state.transactions.filter((t) => state.householdJoint || t.owner !== 'spouse');
    const sumByCat = (txs) => {
      const m = {};
      txs.filter((t) => t.type === 'expense').forEach((t) => { m[t.category || 'Other'] = (m[t.category || 'Other'] || 0) + (t.amountMinor || 0); });
      return Object.entries(m).sort((a, b) => b[1] - a[1]).map(([cat, amt]) => ({ category: cat, amount: fmt(amt) }));
    };
    const summarizeRange = (r) => {
      const txs = allTx.filter((t) => inRange(t.dateISO, r));
      const inc = txs.filter((t) => t.type === 'income' && isSalaryDebitAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
      const exp = txs.filter((t) => isSalaryCycleSpend(t)).reduce((s, t) => s + t.amountMinor, 0);
      const sav = txs.filter((t) => isSalaryCycleSaving(t) || isSalaryCycleInvestment(t)).reduce((s, t) => s + t.amountMinor, 0);
      const topExpenses = txs.filter((t) => t.type === 'expense').sort((a, b) => b.amountMinor - a.amountMinor).slice(0, 15)
        .map((t) => ({ date: fmtDateDMY(t.dateISO), label: t.label, category: t.category, amount: fmt(t.amountMinor), account: accountLabel(t.account) }));
      return { label: r.label, start: fmtDateDMY(r.startISO), end: fmtDateDMY(r.endISO), income: fmt(inc), spent: fmt(exp), saved: fmt(sav), categories: sumByCat(txs), topExpenses };
    };
    const recentCycles = [];
    for (let off = -5; off <= 0; off++) {
      const cy = C.getCycleBounds(off, state.paydayDay, state.weekendRule);
      const txs = allTx.filter((t) => inRange(t.dateISO, cy));
      recentCycles.push({
        label: cy.label,
        income: fmt(txs.filter((t) => t.type === 'income' && isSalaryDebitAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0)),
        spent: fmt(txs.filter((t) => isSalaryCycleSpend(t)).reduce((s, t) => s + t.amountMinor, 0)),
        saved: fmt(txs.filter((t) => isSalaryCycleSaving(t) || isSalaryCycleInvestment(t)).reduce((s, t) => s + t.amountMinor, 0))
      });
    }
    const activeBillCy = getActiveBillCycle();
    return {
      today: fmtDateDMY(C.todayISO()),
      currency: c,
      paydayDay: state.paydayDay || 25,
      configuredSalary: fmt(state.salaryAmountMinor || 0),
      currentCycle: summarizeRange(curRange),
      lastCycle: summarizeRange(prevRange),
      sixCycleHistory: recentCycles,
      accounts: getActiveAccounts(true).map((a) => ({ name: a.name, type: a.type, balance: fmt(a.balanceMinor) })),
      budgets: (state.categories || []).filter((k) => k.budgetMinor > 0).map((k) => ({ category: k.name, monthlyBudget: fmt(k.budgetMinor) })),
      subscriptions: (state.bills || []).filter((b) => b.kind === 'subscription').map((b) => ({ name: b.name, category: getBillCategory(b), amount: fmt(getBillBaseMinor(b)), day: b.day, paidThisCycle: isBillPaidInCycle(b, activeBillCy) })),
      recurringBills: (state.bills || []).filter((b) => b.kind !== 'subscription').map((b) => ({ name: b.name, kind: b.kind || 'bill', category: getBillCategory(b), amount: fmt(getBillBaseMinor(b)), day: b.day, paidThisCycle: isBillPaidInCycle(b, activeBillCy) })),
      goals: (state.goals || []).map((g) => ({ name: g.name, saved: fmt(g.currentMinor), target: fmt(g.targetMinor) })),
      sinkingFunds: (state.sinkingFunds || []).map((f) => ({ name: f.name, saved: fmt(f.savedMinor), cap: fmt(f.capMinor), monthly: fmt(f.monthlyMinor) })),
      recentTransactions: allTx.slice().sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 60)
        .map((t) => ({ date: fmtDateDMY(t.dateISO), type: t.type, label: t.label, category: t.category, amount: fmt(t.amountMinor), account: accountLabel(t.account) }))
    };
  }

  async function askFirebaseAiLive(question) {
    const ctx = buildGeminiFinancialContext();
    const langHint = state.lang === 'ar' ? 'Reply in clear, concise Arabic.' : 'Reply in clear, concise English (or match the language of the user question).';
    const sysPrompt = `You are Mizan Wealth's personal finance AI assistant. Answer the user's question accurately using ONLY the provided JSON financial snapshot. Always format currency with "${ctx.currency}" and dates as dd-mmm-yy. Keep answers concise (2-5 short sentences or clean bullet lines, no markdown headings). Distinguish "subscriptions" (Netflix, Xbox, iCloud, etc.) from "recurringBills" (Rent, Maid's Salary, etc.) when asked specifically about subscriptions. If the user asks about "last cycle", use lastCycle data; if "this cycle" or unspecified, use currentCycle data. ${langHint}`;
    const jwt = await getFirebaseAppCheckJwt();
    const url = `https://firebasevertexai.googleapis.com/v1beta/projects/${encodeURIComponent(MIZAN_AI_CONFIG.projectId)}/models/${encodeURIComponent(MIZAN_AI_CONFIG.model)}:generateContent`;
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': MIZAN_AI_CONFIG.apiKey,
        'X-Firebase-AppCheck': jwt
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: sysPrompt }] },
        contents: [{ role: 'user', parts: [{ text: `Financial Data JSON:\n${JSON.stringify(ctx)}\n\nUser Question: ${question}` }] }],
        generationConfig: { temperature: 0.2, maxOutputTokens: 380 }
      })
    });
    if (!res.ok) {
      if (res.status === 401) { _cachedAppCheckToken = null; _cachedAppCheckExp = 0; }
      const errBody = await res.text().catch(() => '');
      throw new Error(`Firebase AI HTTP ${res.status}: ${errBody.slice(0, 140)}`);
    }
    const data = await res.json();
    const txt = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('').trim();
    if (!txt) throw new Error('Empty AI response');
    return txt;
  }

  function answerAiQuestion(qText) {
    const box = document.getElementById('ai-answer-box');
    if (!box) return;
    const rawPrompt = String(qText || '').trim();
    const chipMap = {
      leak: 'Where is my biggest spending leak this cycle?',
      save: 'How can I save more money this cycle?',
      drips: 'Summarize my small drip expenses this cycle.',
      compare: 'Compare my spending this cycle vs last cycle.'
    };
    const naturalQ = chipMap[rawPrompt] || rawPrompt;
    if (!naturalQ) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      box.style.whiteSpace = 'pre-line';
      box.textContent = computeLocalAiAnswer(qText);
      box.classList.remove('hidden');
      return;
    }
    box.style.whiteSpace = 'pre-line';
    box.textContent = state.lang === 'ar' ? '✦ جاري التحليل بالذكاء الاصطناعي...' : '✦ Analyzing your finances...';
    box.classList.remove('hidden');
    askFirebaseAiLive(naturalQ).then((reply) => {
      box.style.whiteSpace = 'pre-line';
      box.textContent = reply;
      box.classList.remove('hidden');
    }).catch((err) => {
      console.warn('Firebase AI fallback to on-device:', err);
      box.style.whiteSpace = 'pre-line';
      box.textContent = computeLocalAiAnswer(qText);
      box.classList.remove('hidden');
    });
  }

  function computeLocalAiAnswer(qText) {
    const d = analyzeSpendingAI();
    const c = state.currency || 'QAR';
    const money = (n) => C.formatMoney(n || 0, c);
    const local = d.local;
    const rawQ = String(qText || '').trim();
    const q = rawQ.toLowerCase();
    const range = getActivePeriodRange();
    const scopeTx = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
    const allTx = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse'));

    // Live ledger metrics across the whole app
    const accounts = Object.values(state.accounts || {});
    const debitCash = accounts.filter((a) => ['debit', 'savings', 'cash'].includes(a.type)).reduce((s, a) => s + (a.balanceMinor || 0), 0);
    const cardDebt = accounts.filter((a) => a.type === 'credit_card' && a.balanceMinor < 0).reduce((s, a) => s + Math.abs(a.balanceMinor), 0);
    const holdings = Array.isArray(state.holdings) ? state.holdings : [];
    const rates = typeof buildEffectiveAssetRates === 'function' ? buildEffectiveAssetRates() : {};
    const holdingItems = holdings.map((h) => {
      const val = C.convertAssetToBaseMinor((Number(h.shares) || 0) * (Number(h.currentPrice) || 0), h.currency || c, c, rates);
      const cost = C.convertAssetToBaseMinor((Number(h.shares) || 0) * (Number(h.buyPrice) || 0), h.currency || c, c, rates);
      return { symbol: h.symbol || h.name, name: h.name || h.symbol, shares: Number(h.shares) || 0, val, gain: val - cost };
    });
    const portfolioVal = holdingItems.reduce((s, h) => s + h.val, 0);
    const invAccMinor = accounts.filter((a) => a.type === 'investment').reduce((s, a) => s + (a.balanceMinor || 0), 0);
    const invTxMinor = scopeTx.filter((t) => t.type === 'investment').reduce((s, t) => s + (t.amountMinor || 0), 0);
    const allInvTx = allTx.filter((t) => t.type === 'investment');

    const goldLots = Array.isArray(state.gold) ? state.gold : [];
    const goldGrams = goldLots.reduce((s, g) => s + (Number(g.grams) || 0), 0);
    const goldVal = goldLots.reduce((s, g) => s + (typeof getGoldLotValueMinor === 'function' ? getGoldLotValueMinor(g, c) : 0), 0);

    const otherAssets = Array.isArray(state.otherAssets) ? state.otherAssets : [];
    const otherAssetsVal = otherAssets.reduce((s, a) => s + (typeof getOtherAssetValueMinor === 'function' ? getOtherAssetValueMinor(a, c) : 0), 0);

    const loans = Array.isArray(state.loans) ? state.loans : [];
    const owedToMe = loans.filter((l) => l.direction === 'lent' && l.remainingMinor > 0).reduce((s, l) => s + l.remainingMinor, 0);
    const iOweLoans = loans.filter((l) => l.direction === 'borrowed' && l.remainingMinor > 0).reduce((s, l) => s + l.remainingMinor, 0);

    const totalAssets = debitCash + invAccMinor + portfolioVal + goldVal + otherAssetsVal + owedToMe;
    const totalLiabilities = cardDebt + iOweLoans;
    const netWorth = totalAssets - totalLiabilities;

    const bills = Array.isArray(state.bills) ? state.bills : [];
    const unpaidBills = bills.filter((b) => !b.paid);
    const unpaidBillsTotal = unpaidBills.reduce((s, b) => s + (typeof getBillBaseMinor === 'function' ? getBillBaseMinor(b) : (b.amountMinor || 0)), 0);

    const periodIncome = scopeTx.filter((t) => t.type === 'income' && !isCreditCardAccount(t.account)).reduce((s, t) => s + (t.amountMinor || 0), 0);
    const periodSaved = scopeTx.filter((t) => typeof isSalaryCycleSaving === 'function' && isSalaryCycleSaving(t)).reduce((s, t) => s + (t.amountMinor || 0), 0);
    const safeToSpend = Math.max(0, accounts.filter((a) => a.type === 'debit' || a.type === 'cash').reduce((s, a) => s + (a.balanceMinor || 0), 0) - cardDebt - unpaidBillsTotal);

    let ans = '';

    // 1. Investments / Stocks / Portfolio
    if (/\b(invest|investing|investment|investments|stock|stocks|etf|share|shares|portfolio|holding|holdings|crypto)\b/.test(q) || q.includes('استثمار') || q.includes('أسهم') || q.includes('محفظة')) {
      const parts = [];
      if (holdingItems.length) {
        const list = holdingItems.sort((a, b) => b.val - a.val).slice(0, 6).map((h) => `${h.symbol} (${h.shares} sh · ${money(h.val)})`).join(', ');
        parts.push(local(`Portfolio holdings (${money(portfolioVal)}): ${list}.`, `محفظة الأسهم (${money(portfolioVal)}): ${list}.`));
      }
      if (invAccMinor > 0) parts.push(local(`Investment accounts balance: ${money(invAccMinor)}.`, `رصيد حسابات الاستثمار: ${money(invAccMinor)}.`));
      if (goldVal > 0) parts.push(local(`Gold Vault: ${goldGrams.toFixed(1)}g (${money(goldVal)}).`, `الذهب: ${goldGrams.toFixed(1)} جم (${money(goldVal)}).`));
      if (otherAssetsVal > 0) parts.push(local(`Other assets: ${otherAssets.map((a) => `${a.name} (${money(getOtherAssetValueMinor(a, c))})`).slice(0, 4).join(', ')}.`, `أصول أخرى: ${money(otherAssetsVal)}.`));
      if (invTxMinor > 0) parts.push(local(`Invested this period: ${money(invTxMinor)}.`, `تم استثماره هذه الفترة: ${money(invTxMinor)}.`));
      else if (allInvTx.length) parts.push(local(`All-time investment entries: ${allInvTx.length} totaling ${money(allInvTx.reduce((s, t) => s + t.amountMinor, 0))}.`, `إجمالي عمليات الاستثمار المسجلة: ${allInvTx.length}.`));
      if (!parts.length) {
        ans = local(`You don't have any stocks, ETFs, or investment holdings logged yet (QAR 0.00 invested in ${range.label}). Open Net worth → Investments & Portfolio (or Gold Vault / Other Assets) to track your investments.`, `لا توجد استثمارات أو أسهم مسجلة بعد. افتح تبويب صافي الثروة لإضافة استثماراتك أو الذهب.`);
      } else {
        ans = parts.join(' ');
      }
    }
    // 2. Gold Vault
    else if (/\b(gold|karat|gram|grams)\b/.test(q) || q.includes('ذهب')) {
      if (!goldLots.length) {
        ans = local('No gold holdings logged yet. You can add gold grams & karats in Net worth → Gold Vault.', 'لا يوجد ذهب مسجل بعد. يمكنك إضافته من صافي الثروة ← خزنة الذهب.');
      } else {
        const lots = goldLots.map((g) => `${g.grams}g ${g.karat}K (${money(getGoldLotValueMinor(g, c))})`).join(', ');
        ans = local(`Gold Vault total: ${goldGrams.toFixed(2)}g worth ${money(goldVal)} (${lots}).`, `إجمالي الذهب: ${goldGrams.toFixed(2)} جم بقيمة ${money(goldVal)}.`);
      }
    }
    // 3. Net Worth / Wealth
    else if (/\b(net worth|networth|wealth|rich|assets|liabilities)\b/.test(q) || q.includes('صافي الثروة') || q.includes('ثروتي')) {
      ans = local(
        `Your Net Worth is ${money(netWorth)} (Assets ${money(totalAssets)} minus Liabilities ${money(totalLiabilities)}). Breakdown: Cash & Bank ${money(debitCash)} · Investments ${money(portfolioVal + invAccMinor)} · Gold ${money(goldVal)}${otherAssetsVal > 0 ? ` · Other Assets ${money(otherAssetsVal)}` : ''}${totalLiabilities > 0 ? ` · Debt/Cards -${money(totalLiabilities)}` : ''}.`,
        `صافي ثروتك ${money(netWorth)} (الأصول ${money(totalAssets)} ناقص الالتزامات ${money(totalLiabilities)}). النقد والبنوك ${money(debitCash)} · الاستثمارات ${money(portfolioVal + invAccMinor)} · الذهب ${money(goldVal)}.`
      );
    }
    // 4. Affordability check ("can i afford 500", "buy 1200")
    else if (/\b(afford|can i buy|should i buy)\b/.test(q) || q.includes('أقدر أشتري') || q.includes('أستطيع شراء')) {
      const m = rawQ.match(/(\d[\d,]*(?:\.\d+)?)/);
      if (m) {
        const amt = Number(m[1].replace(/,/g, ''));
        const amtMinor = C.toMinor(amt, c);
        const after = safeToSpend - amtMinor;
        ans = after >= 0
          ? local(`Yes — you can afford ${money(amtMinor)}. Your current Safe to Spend (after unpaid bills & card debt) is ${money(safeToSpend)}, leaving ${money(after)} remaining.`, `نعم، يمكنك شراء بمبلغ ${money(amtMinor)}. المتاح للصرف بأمان هو ${money(safeToSpend)} وسيبقى لديك ${money(after)}.`)
          : local(`Caution — ${money(amtMinor)} exceeds your Safe to Spend (${money(safeToSpend)}) by ${money(Math.abs(after))} after accounting for unpaid bills (${money(unpaidBillsTotal)}) and card debt (${money(cardDebt)}).`, `تنبيه: مبلغ ${money(amtMinor)} يتجاوز المتاح للصرف بأمان (${money(safeToSpend)}) بمقدار ${money(Math.abs(after))}.`);
      } else {
        ans = local(`Your current Safe to Spend is ${money(safeToSpend)} (after ${money(unpaidBillsTotal)} unpaid bills and ${money(cardDebt)} card balance). Ask "Can I afford 500?" with any amount to check!`, `المتاح للصرف بأمان حالياً هو ${money(safeToSpend)}.`);
      }
    }
    // 5. Accounts / Balances / Cash / Cards
    else if (/\b(account|accounts|balance|balances|bank|cash|wallet|credit card|card)\b/.test(q) || q.includes('حساب') || q.includes('رصيد') || q.includes('بطاقة')) {
      const list = accounts.map((a) => `${a.name}: ${money(a.balanceMinor)}`).join(' · ');
      ans = local(`Accounts (${accounts.length}): ${list}. Total Cash/Savings: ${money(debitCash)} · Card balance owed: ${money(cardDebt)} · Safe to Spend: ${money(safeToSpend)}.`, `حساباتك: ${list}. إجمالي النقد والادخار: ${money(debitCash)} · البطاقات: ${money(cardDebt)}.`);
    }
    // 6. Bills & Subscriptions (distinguishes subscriptions from recurring bills + uses b.day)
    else if (/\b(bill|bills|subscription|subscriptions|sub|subs|recurring|upcoming|due)\b/.test(q) || q.includes('فاتورة') || q.includes('فواتير') || q.includes('اشتراك')) {
      const asksSubsOnly = /\b(subscription|subscriptions|sub|subs)\b/.test(q) || q.includes('اشتراك');
      const asksBillsToo = /\b(bill|bills|recurring)\b/.test(q) || q.includes('فاتورة') || q.includes('فواتير');
      const subs = bills.filter((b) => b.kind === 'subscription');
      if (asksSubsOnly && !asksBillsToo) {
        if (!subs.length) {
          ans = local(
            `You have 0 active subscriptions tracked right now${bills.length ? ` (your ${bills.length} recurring items are set as Bills/Recurring Expenses, not Subscriptions)` : ''}. Add subscriptions like Netflix or Xbox under Settings → Bills, Subscriptions & Recurring.`,
            `لا توجد اشتراكات مضافة حالياً. يمكنك إضافتها من الإعدادات ← الفواتير والاشتراكات.`
          );
        } else {
          const subTotal = subs.reduce((s, b) => s + getBillBaseMinor(b), 0);
          const subList = subs.map((b) => `${b.name} (${money(getBillBaseMinor(b))}, day ${b.day || 1})`).join(', ');
          ans = local(
            `You have ${subs.length} subscription${subs.length === 1 ? '' : 's'} totaling ${money(subTotal)}/mo: ${subList}.`,
            `لديك ${subs.length} اشتراكات بإجمالي ${money(subTotal)}/شهر: ${subList}.`
          );
        }
      } else if (!bills.length) {
        ans = local('No recurring bills or subscriptions tracked yet. Add them in Settings → Bills, Subscriptions & Recurring.', 'لا توجد فواتير متكررة مسجلة بعد.');
      } else {
        const billCy = getActiveBillCycle();
        const cyUnpaid = bills.filter((b) => !isBillPaidInCycle(b, billCy));
        const cyUnpaidTotal = cyUnpaid.reduce((s, b) => s + getBillBaseMinor(b), 0);
        const upList = cyUnpaid.slice(0, 6).map((b) => `${b.name} (${money(getBillBaseMinor(b))}, day ${b.day || 1})`).join(', ');
        ans = cyUnpaid.length
          ? local(`You have ${cyUnpaid.length} unpaid recurring item${cyUnpaid.length === 1 ? '' : 's'} this cycle totaling ${money(cyUnpaidTotal)}: ${upList}.`, `لديك ${cyUnpaid.length} فواتير غير مدفوعة لهذه الدورة بإجمالي ${money(cyUnpaidTotal)}: ${upList}.`)
          : local(`All ${bills.length} recurring bills & subscriptions for this cycle are paid!`, `جميع الفواتير المتكررة (${bills.length}) مدفوعة لهذه الدورة!`);
      }
    }
    // 7. Sinking Funds & Savings Goals
    else if (/\b(goal|goals|sinking|bucket|buckets|target|targets)\b/.test(q) || q.includes('هدف') || q.includes('أهداف') || q.includes('صندوق')) {
      const sfs = typeof ensureSinkingFunds === 'function' ? ensureSinkingFunds() : (state.sinkingFunds || []);
      const goals = Array.isArray(state.goals) ? state.goals : [];
      const parts = [];
      if (goals.length) {
        parts.push(local(`Savings Goals (${goals.length}): ${goals.map((g) => `${g.name} ${money(g.savedMinor)}/${money(g.targetMinor)}`).join(', ')}.`, `أهداف الادخار: ${goals.map((g) => `${g.name} ${money(g.savedMinor)}/${money(g.targetMinor)}`).join('، ')}.`));
      }
      if (sfs.length) {
        parts.push(local(`Sinking Funds (${sfs.length}): ${sfs.map((f) => `${f.name} ${money(f.savedMinor)}/${money(f.capMinor)}`).join(', ')}.`, `صناديق الطوارئ: ${sfs.map((f) => `${f.name} ${money(f.savedMinor)}/${money(f.capMinor)}`).join('، ')}.`));
      }
      ans = parts.length ? parts.join(' ') : local('No savings goals or sinking funds set up yet. Add them in Settings → Planning.', 'لا توجد أهداف ادخار أو صناديق مسجلة بعد.');
    }
    // 8. Debts & Loans
    else if (/\b(debt|debts|loan|loans|owe|borrow|lent)\b/.test(q) || q.includes('دين') || q.includes('ديون') || q.includes('قرض')) {
      ans = local(
        `Credit card balance owed: ${money(cardDebt)}. Loans you owe: ${money(iOweLoans)}. Money others owe you: ${money(owedToMe)}. Total liabilities: ${money(totalLiabilities)}.`,
        `رصيد البطاقات المستحق: ${money(cardDebt)} · القروض عليك: ${money(iOweLoans)} · لك عند الآخرين: ${money(owedToMe)}.`
      );
    }
    // 9. Zakat & Hawl
    else if (/\b(zakat|nisab|hawl)\b/.test(q) || q.includes('زكاة') || q.includes('نصاب')) {
      const zakatable = Math.max(0, debitCash + goldVal + portfolioVal + invAccMinor + owedToMe - totalLiabilities);
      const estZakat = Math.round(zakatable * 0.025);
      ans = local(
        `Estimated zakatable wealth: ${money(zakatable)} (Cash ${money(debitCash)} + Gold ${money(goldVal)} + Investments ${money(portfolioVal + invAccMinor)} − Liabilities ${money(totalLiabilities)}). At 2.5%, estimated Zakat is ${money(estZakat)} if Hawl is complete. Open Net worth → Zakat & Hawl for Nisab details.`,
        `إجمالي المال الخاضع للزكاة تقديرياً: ${money(zakatable)}. الزكاة التقديرية (2.5%): ${money(estZakat)}. افتح صافي الثروة ← الزكاة للتفاصيل.`
      );
    }
    // 10. Income / Salary / Payday
    else if (/\b(income|salary|payday|earn|earned|leftover|left)\b/.test(q) || q.includes('راتب') || q.includes('دخل') || q.includes('متبقي')) {
      const netLeft = periodIncome - d.totalSpent - periodSaved - invTxMinor;
      const saveRate = periodIncome > 0 ? Math.round(((periodSaved + invTxMinor) / periodIncome) * 100) : 0;
      ans = local(
        `In ${range.label}: Income ${money(periodIncome)} · Spent ${money(d.totalSpent)} · Saved ${money(periodSaved)} (${saveRate}% saved) · Net leftover ${money(netLeft)}. Configured salary: ${money(state.salaryAmountMinor || state.salaryMinor || 0)} on payday ${state.paydayDay || 25}.`,
        `في ${range.label}: الدخل ${money(periodIncome)} · المصروف ${money(d.totalSpent)} · المدخر ${money(periodSaved)} (${saveRate}%) · المتبقي الصافي ${money(netLeft)}.`
      );
    }
    // 11. Small-spend drip
    else if (q.includes('drip') || q.includes('small') || q.includes('صغير')) {
      ans = d.drips.length
        ? local(`You made ${d.drips.length} small purchases totaling ${money(d.dripMinor)} in ${range.label} (~${money(d.dripMinor * 12)}/year). Cutting half saves ${money(Math.round(d.dripMinor / 2))}/cycle.`, `لديك ${d.drips.length} عمليات صغيرة بإجمالي ${money(d.dripMinor)} (~${money(d.dripMinor * 12)} سنوياً).`)
        : local('Nice discipline — no small-spend drip detected in this period.', 'انضباط ممتاز — لم يتم رصد تسرب من المشتريات الصغيرة في هذه الفترة.');
    }
    // 12. Biggest / Largest / Top expenses (supports BOTH current cycle AND last/previous cycle!)
    else if (/\b(biggest|largest|highest|most expensive|leak|top spend|top expense|top expenses)\b/.test(q) || q.includes('أكبر') || q.includes('أغلى') || q.includes('تسرب')) {
      const asksPrev = /\b(last cycle|previous cycle|last month|previous month|prior cycle)\b/.test(q) || q.includes('الدورة السابقة') || q.includes('الشهر الماضي');
      const targetRange = (asksPrev && d.prevRange) ? d.prevRange : range;
      const targetTx = (asksPrev && d.prevRange) ? d.prevTx : scopeTx.filter((t) => t.type === 'expense');
      const targetTotal = (asksPrev && d.prevRange) ? d.prevTotal : d.totalSpent;
      const targetCats = (asksPrev && d.prevRange) ? d.prevSortedCats : d.sortedCats;
      const expTx = targetTx.filter((t) => t.type === 'expense').sort((a, b) => b.amountMinor - a.amountMinor);
      const topItems = expTx.slice(0, 3).map((t) => `"${t.label}" (${money(t.amountMinor)}, ${fmtDateDMY(t.dateISO)})`).join(' · ');
      const top3Cats = targetCats.slice(0, 3).map(([cat, amt]) => `${cat} (${money(amt)}, ${Math.round((amt / Math.max(1, targetTotal)) * 100)}%)`).join(' · ');
      ans = expTx.length
        ? local(
            `Biggest expenses in ${targetRange.label} (total ${money(targetTotal)}):\n• Top categories: ${top3Cats}\n• Top entries: ${topItems}`,
            `أكبر المصروفات في ${targetRange.label} (الإجمالي ${money(targetTotal)}):\n• أكبر الفئات: ${top3Cats}\n• أكبر العمليات: ${topItems}`
          )
        : local(`No expenses logged in ${targetRange.label}.`, `لا توجد مصروفات مسجلة في ${targetRange.label}.`);
    }
    // 13. Compare vs last cycle (or general last cycle summary)
    else if (q.includes('compare') || q.includes('vs') || q.includes('last cycle') || q.includes('previous') || q.includes('السابق')) {
      if (d.prevTotal <= 0) {
        ans = local('No prior cycle expenses found yet to compare against.', 'لا توجد مصروفات في الدورة السابقة للمقارنة بعد.');
      } else {
        const delta = d.totalSpent - d.prevTotal;
        const pct = Math.round((Math.abs(delta) / d.prevTotal) * 100);
        ans = delta > 0
          ? local(`Spending is UP by ${money(delta)} (+${pct}%) vs last cycle (${money(d.prevTotal)}). Biggest driver: ${d.biggestJump ? d.biggestJump.cat + ' (+' + money(d.biggestJump.diff) + ')' : 'general spend'}.`, `مصروفاتك ارتفعت بمقدار ${money(delta)} (+${pct}%) مقارنة بالدورة السابقة (${money(d.prevTotal)}).`)
          : local(`Great job — spending is DOWN by ${money(Math.abs(delta))} (-${pct}%) compared to last cycle (${money(d.prevTotal)}).`, `عمل رائع — مصروفاتك أقل بمقدار ${money(Math.abs(delta))} (-${pct}%) مقارنة بالدورة السابقة.`);
      }
    }
    // 14. Saving plan / How to save more
    else if (/\b(save|saving|savings|cut|reduce)\b/.test(q) || q.includes('توفير') || q.includes('ادخار')) {
      const top2 = d.sortedCats.slice(0, 2);
      const savePlan = top2.map(([cat, amt]) => `${cat}: -20% saves ${money(Math.round(amt * 0.2))}`).join(' • ');
      const totalSave = Math.round(top2.reduce((s, [, amt]) => s + amt * 0.2, 0));
      ans = top2.length
        ? local(`Fastest savings plan (${money(totalSave)}/cycle = ${money(totalSave * 12)}/year): ${savePlan}. You already saved ${money(periodSaved)} this period.`, `أسرع خطة توفير (${money(totalSave)}/دورة = ${money(totalSave * 12)}/سنة): ${savePlan}.`)
        : local(`You saved ${money(periodSaved)} in ${range.label}. Log expenses to get personalized cut recommendations.`, `وفّرت ${money(periodSaved)} في هذه الفترة.`);
    }
    // 15. Dynamic Category & Merchant / Keyword Search across transactions!
    else {
      const stopWords = new Set(['how','much','did','i','spend','spent','on','at','in','for','my','the','is','are','was','what','where','total','show','me','all','about','any','of','to','a','an','am','this','period','month','cycle','year']);
      const tokens = q.replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ').split(/\s+/).filter((w) => w.length >= 2 && !stopWords.has(w));
      let matchedPeriod = [];
      let matchedAll = [];
      if (tokens.length) {
        const matchFn = (t) => {
          const hay = `${t.label || ''} ${t.category || ''} ${t.note || ''}`.toLowerCase();
          return tokens.some((tok) => hay.includes(tok));
        };
        matchedPeriod = scopeTx.filter(matchFn);
        matchedAll = allTx.filter(matchFn);
      }
      if (matchedPeriod.length) {
        const sum = matchedPeriod.reduce((s, t) => s + (t.amountMinor || 0), 0);
        const pct = d.totalSpent > 0 ? Math.round((sum / d.totalSpent) * 100) : 0;
        const latest = matchedPeriod.sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 3).map((t) => `${t.label} (${money(t.amountMinor)}, ${fmtDateDMY(t.dateISO)})`).join(' · ');
        ans = local(
          `Found ${matchedPeriod.length} matching entry${matchedPeriod.length === 1 ? '' : 's'} in ${range.label} totaling ${money(sum)}${pct > 0 ? ` (${pct}% of spend)` : ''}: ${latest}.`,
          `وُجدت ${matchedPeriod.length} عمليات مطابقة في ${range.label} بإجمالي ${money(sum)}: ${latest}.`
        );
      } else if (matchedAll.length) {
        const sum = matchedAll.reduce((s, t) => s + (t.amountMinor || 0), 0);
        const latest = matchedAll.sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 3).map((t) => `${t.label} (${money(t.amountMinor)}, ${fmtDateDMY(t.dateISO)})`).join(' · ');
        ans = local(
          `None in ${range.label}, but found ${matchedAll.length} all-time matching entries totaling ${money(sum)}: ${latest}.`,
          `لا توجد في ${range.label}، لكن وُجدت ${matchedAll.length} عمليات إجمالاً بقيمة ${money(sum)}: ${latest}.`
        );
      } else {
        // Complete financial snapshot fallback
        const topCatTxt = d.topCat ? `${d.topCat[0]} (${money(d.topCat[1])})` : 'None';
        ans = local(
          `Snapshot (${range.label}): Income ${money(periodIncome)} · Spent ${money(d.totalSpent)} · Saved ${money(periodSaved)} · Top category: ${topCatTxt} · Net Worth: ${money(netWorth)} (Investments ${money(portfolioVal + invAccMinor)}, Gold ${money(goldVal)}). Try asking about any merchant, category, account, bill, goal, Zakat, investments, or "Can I afford 500?".`,
          `ملخص (${range.label}): الدخل ${money(periodIncome)} · المصروف ${money(d.totalSpent)} · المدخر ${money(periodSaved)} · صافي الثروة ${money(netWorth)}. يمكنك السؤال عن أي فئة أو متجر أو حساب أو استثمار أو زكاة.`
        );
      }
    }
    return ans;
  }

  function renderPulse(onlyActivity = false) {
    const c = state.currency;
    const range = getActivePeriodRange();
    const dict = C.I18N[state.lang] || C.I18N.en;
    const scopeTx = state.transactions.filter((t) => (state.householdJoint || t.owner !== 'spouse') && inRange(t.dateISO, range));
    if (!onlyActivity) {
    renderCardAlerts();
    document.getElementById('period-label-pill').textContent = range.label;
    document.getElementById('period-prev-btn').classList.toggle('invisible', state.periodMode !== 'cycle');
    document.getElementById('period-next-btn').classList.toggle('invisible', state.periodMode !== 'cycle');
    document.getElementById('custom-range-bar').classList.toggle('hidden', !(state.periodMode === 'custom' && customRangeOpen));
    document.getElementById('custom-start-date').value = state.customStart;
    document.getElementById('custom-end-date').value = state.customEnd;
    document.getElementById('period-mode-select').value = state.periodMode || 'cycle';

    // Apply widget ordering & visibility without detaching focused inputs
    const wCont = document.getElementById('pulse-widgets-container');
    const curOrder = Array.from(wCont.children).map((el) => el.dataset.widgetId).filter(Boolean);
    const targetOrder = state.widgets.map((w) => w.id);
    const needsReorder = curOrder.join(',') !== targetOrder.join(',');
    state.widgets.forEach((w) => {
      const el = wCont.querySelector(`[data-widget-id="${w.id}"]`);
      if (!el) return;
      el.classList.toggle('hidden', !w.visible);
      if (needsReorder) wCont.appendChild(el);
    });

    wCont.classList.toggle('custom-layout',state.widgets.filter(w=>w.visible).map(w=>w.id).join(',')!=='shortcuts,insights,activity');
    const isCycleMode = state.periodMode === 'cycle';
    const allPeriodIncome = scopeTx.filter((t) => t.type === 'income' && !isCreditCardAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
    const salaryPeriodIncome = scopeTx.filter((t) => t.type === 'income' && isSalaryDebitAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
    const periodIncome = isCycleMode ? salaryPeriodIncome : allPeriodIncome;

    const cardRefundsMinor = scopeTx.filter(t => t.type === 'income' && isCreditCardAccount(t.account)).reduce((s,t)=>s+t.amountMinor,0);
    const periodSpent = Math.max(0, scopeTx.filter((t) => isSalaryCycleSpend(t)).reduce((s, t) => s + t.amountMinor, 0) - cardRefundsMinor);

    const periodSaved = scopeTx.filter((t) => isSalaryCycleSaving(t)).reduce((s, t) => s + t.amountMinor, 0);
    const periodInvested = scopeTx.filter((t) => isSalaryCycleInvestment(t)).reduce((s, t) => s + t.amountMinor, 0);

    const effectiveBudget = periodIncome > 0 ? periodIncome : (isCycleMode ? state.salaryAmountMinor : 0);
    const isCurrentCycle = isCycleMode && state.cycleOffset === 0;
    const curCyKey = getBillCycleKey(range);
    const schedule=isCurrentCycle&&state.modules.bills
      ? C.paydaySchedule(state.bills.filter(b=>isSalaryBudgetAccount(b.account) && !isBillPaidInCycle(b, range))
        .map(b=>({...b,amountMinor:getBillBaseMinor(b)})),C.todayISO(),range.endISO,range.startISO,curCyKey) : [];
    const unpaidBillsMinor=schedule.reduce((sum,b)=>sum+b.amountMinor,0);
    const holds=isCurrentCycle?heldMinor(isSalaryBudgetAccount):0;
    const rawLeft = effectiveBudget - holds - periodSpent - periodSaved - periodInvested - unpaidBillsMinor;
    const nw = computeNetWorthBreakdown(c);
    const remainingBudget = Math.max(0, rawLeft);
    const debitCashMinor=getActiveAccounts(true).filter(a=>a.type==='debit').reduce((s,a)=>s+a.balanceMinor,0);
    const cardDebtMinor = getActiveAccounts(true).filter(a => a.type === 'credit_card').reduce((sum,a)=>sum + Math.max(0,a.balanceMinor),0);
    const spendLimit = C.computeDailySpendLimit(remainingBudget, Math.max(1, C.diffDaysInclusive(C.todayISO(), range.endISO)), debitCashMinor, cardDebtMinor, unpaidBillsMinor+holds);
    const netWorthMinor = nw.netWorthMinor;

    const local = (en,ar) => state.lang === 'ar' ? ar : en;
document.getElementById('flow-label').textContent=local('Where my money went','أين ذهبت أموالي');
    document.getElementById('home-totals').hidden=false;
    document.getElementById('hero-days-left').hidden=false;
    const paceWrap = document.getElementById('home-pace-wrap');
    if (paceWrap) paceWrap.classList.toggle('hidden', !isCurrentCycle);
    if (isCurrentCycle) {
      const set=(id,value)=>{ const el=document.getElementById(id); if(el) el.textContent=value; };
      const money=n=>C.formatMoney(n,c);
      const cashBeforeBills=debitCashMinor-cardDebtMinor-holds;
      const safeAfterBills=cashBeforeBills-unpaidBillsMinor;
      const gap=unpaidBillsMinor-cashBeforeBills;
      const daysLeft=Math.max(1, C.diffDaysInclusive(C.todayISO(), range.endISO));
      const totalCycleDays=Math.max(1, C.diffDaysInclusive(range.startISO, range.endISO));
      const elapsedDays=Math.min(totalCycleDays, Math.max(1, C.diffDaysInclusive(range.startISO, C.todayISO())));
      const elapsedPct=Math.min(100, Math.round((elapsedDays / totalCycleDays) * 100));
      const spendBase=Math.max(1, effectiveBudget - unpaidBillsMinor, effectiveBudget);
      const spentPct=effectiveBudget > 0 ? Math.min(100, Math.round((periodSpent / spendBase) * 100)) : 0;

      set('hero-days-left', local(`${daysLeft} ${daysLeft===1?'day':'days'} left`, `متبقي ${daysLeft} يوم`));
      set('hero-primary-label', local('Safe to spend','المتاح للصرف بأمان'));
      set('hero-balance', money(Math.max(0, safeAfterBills)));

      const dailyTag = `${money(spendLimit.dailyMinor)}${local('/day','/يوم')}`;
      const note = gap > 0
        ? local(`Short ${money(gap)} for upcoming recurring bills & payments.`, `تحتاج إلى ${money(gap)} إضافية لتغطية الفواتير المتكررة.`)
        : !effectiveBudget && !cashBeforeBills && !periodSpent
          ? local('Tap + and choose Income to get started.','اضغط + واختر الدخل للبدء.')
          : local(`After recurring bills, card debt & holds • ${dailyTag}`, `بعد الفواتير المتكررة والبطاقات والمبالغ المعلقة • ${dailyTag}`);
      set('hero-subline', note);

      // Payday Pace Bar
      const paceFill = document.getElementById('home-pace-fill');
      const paceMarker = document.getElementById('home-pace-marker');
      const paceStatus = spentPct <= elapsedPct + 5
        ? local('On track','ضمن المسار')
        : spentPct <= 92
          ? local('Ahead of pace','أسرع من الوتيرة')
          : local('Near limit','قريب من الحد');
      set('home-pace-label', effectiveBudget > 0
        ? local(`${spentPct}% spent • ${paceStatus}`, `تم صرف ${spentPct}% • ${paceStatus}`)
        : local('Add salary/income to track pace', 'أضف الراتب لتتبع وتيرة الصرف'));
      set('home-pace-day', local(`Day ${elapsedDays} of ${totalCycleDays}`, `اليوم ${elapsedDays} من ${totalCycleDays}`));
      if (paceFill) {
        paceFill.style.width = `${spentPct}%`;
        paceFill.style.background = spentPct > 92 ? 'var(--rose, #FB7185)' : (spentPct > elapsedPct + 5 ? 'var(--amber, #F59E0B)' : 'var(--accent)');
      }
      if (paceMarker) paceMarker.style.insetInlineStart = `${elapsedPct}%`;

      const row=(key,title,n)=>{
        set('home-'+key+'-label',title);
        set('home-'+key,money(n));
      };
      row('income',local('In','الدخل'),periodIncome);
      row('expenses',local('Out','المصروف'),periodSpent);
      row('savings',local('Saved','المدخرات'),periodSaved);
      row('bills',local('Recurring bills','الفواتير المتكررة'),unpaidBillsMinor);
      row('daily',local('Daily budget','المتاح اليوم'),spendLimit.dailyMinor);

      // Render Upcoming Recurring Bills strip directly on Home
      const upWrap = document.getElementById('home-upcoming-wrap');
      const upStrip = document.getElementById('home-upcoming-strip');
      const upTitle = document.getElementById('lbl-home-upcoming');
      const upBtn = document.getElementById('home-upcoming-plan-btn');
      if (upTitle) upTitle.textContent = local('Upcoming Recurring Bills', 'الفواتير المتكررة القادمة');
      if (upBtn) upBtn.textContent = local('Manage Bills →', 'إدارة الفواتير ←');
      if (upWrap && upStrip) {
        if (schedule.length > 0) {
          upWrap.classList.remove('hidden');
          upStrip.innerHTML = schedule.slice(0, 5).map((b) => {
            const billDate = b.date || b.dueISO || C.todayISO();
            const dLeft = b.overdue ? -1 : Math.max(0, C.diffDaysInclusive(C.todayISO(), billDate) - 1);
            const dueLbl = dLeft < 0
              ? local('Overdue', 'متأخرة')
              : dLeft === 0
                ? local('Due today', 'تستحق اليوم')
                : dLeft === 1
                  ? local('Tomorrow', 'غداً')
                  : local(`In ${dLeft}d`, `خلال ${dLeft} يوم`);
            return `<div class="home-bill-pill">
              <div class="hbp-top"><span>${escapeHtml(dueLbl)}</span><span>📅</span></div>
              <div class="hbp-name">${escapeHtml(b.name || 'Recurring Bill')}</div>
              <div class="hbp-amt tabular">${escapeHtml(money(b.amountMinor))}</div>
            </div>`;
          }).join('');
        } else {
          upWrap.classList.add('hidden');
          upStrip.innerHTML = '';
        }
      }
    } else if (state.periodMode === 'all') {
      const upWrap = document.getElementById('home-upcoming-wrap');
      if (upWrap) upWrap.classList.add('hidden');
      const setP = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      const netAll = periodIncome - periodSpent - periodSaved - periodInvested;
      setP('hero-primary-label', local('Total spent', 'إجمالي المصروف'));
      setP('hero-days-left', local('All Time', 'كل الوقت'));
      setP('hero-balance', C.formatMoney(periodSpent, c));
      document.getElementById('hero-subline').innerHTML = `${local('Income', 'الدخل')}: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(periodIncome, c)}</span> • ${local('Net left', 'المتبقي الصافي')}: <span class="sensitive tabular fw-bold" style="color:#6EE7B7;">${C.formatMoney(netAll, c)}</span>`;
      setP('home-income-label', local('In', 'الدخل')); setP('home-income', C.formatMoney(periodIncome, c));
      setP('home-expenses-label', local('Out', 'المصروف')); setP('home-expenses', C.formatMoney(periodSpent, c));
      setP('home-savings-label', local('Saved', 'المدخرات')); setP('home-savings', C.formatMoney(periodSaved + periodInvested, c));
    } else {
      const upWrap = document.getElementById('home-upcoming-wrap');
      if (upWrap) upWrap.classList.add('hidden');
      const setP = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      const savedAndInv = periodSaved + periodInvested;
      const netLeft = periodIncome - periodSpent - savedAndInv;
      const lbl = state.periodMode === 'year'
        ? local('Net leftover this year', 'المتبقي الصافي هذا العام')
        : (savedAndInv > 0
            ? local('Left after spending & savings', 'المتبقي بعد الصرف والادخار')
            : local('Income minus spending', 'الدخل ناقص المصروف'));
      setP('hero-primary-label', lbl);
      setP('hero-days-left', range.label);
      setP('hero-balance', C.formatMoney(netLeft, c));
      const subParts = [
        `${local('Income', 'الدخل')}: <span class="sensitive tabular fw-bold" style="color:#fff;">${C.formatMoney(periodIncome, c)}</span>`,
        `${local('Spent', 'المصروف')}: <span class="sensitive tabular fw-bold" style="color:#fda4af;">${C.formatMoney(periodSpent, c)}</span>`
      ];
      if (savedAndInv > 0) {
        subParts.push(`${local('Saved', 'المدخرات')}: <span class="sensitive tabular fw-bold" style="color:#6EE7B7;">${C.formatMoney(savedAndInv, c)}</span>`);
      }
      document.getElementById('hero-subline').innerHTML = subParts.join(' • ');
      setP('home-income-label', local('In', 'الدخل')); setP('home-income', C.formatMoney(periodIncome, c));
      setP('home-expenses-label', local('Out', 'المصروف')); setP('home-expenses', C.formatMoney(periodSpent, c));
      setP('home-savings-label', local('Saved', 'المدخرات')); setP('home-savings', C.formatMoney(savedAndInv, c));
    }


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
    readout.textContent = effectiveBudget > 0 ? `${Math.round(((periodSaved + periodInvested) / effectiveBudget) * 100)}% saved or invested` : 'No income yet';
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
    renderAiCoach();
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
      : '<span class="text-xs text-muted">Use Manage to pin frequent payments.</span>';
    pillsRow.querySelectorAll('.shortcut-pill').forEach((btn) => btn.addEventListener('click', () => {
      const sc = state.shortcuts.find((x) => x.id === btn.dataset.pillId);
      if (!sc) return;
      const pillAcc = state.accounts[sc.account] ? sc.account : 'salary';
      const chk = canSpendFromAccount(pillAcc, sc.amountMinor);
      if (!chk.ok) { showToast(chk.reason, false); return; }
      logTransaction({ label: sc.label, amountMinor: sc.amountMinor, category: sc.cat, account: pillAcc, type: 'expense', dateISO: C.todayISO() });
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
    const activeBillCy = getActiveBillCycle();
    const unpaid = state.bills.filter((b) => !isBillPaidInCycle(b, activeBillCy));
    const billsRowBtn = document.getElementById('pulse-tab-bills-btn');
    if (billsRowBtn) billsRowBtn.classList.toggle('hidden', !state.modules.bills);
    if (pulseMiddleTab === 'bills' && !state.modules.bills) openPulsePage(null);

    const pSubSum = document.getElementById('pulse-row-sub-summary');
    const pValSum = document.getElementById('pulse-row-val-summary');
    const wealthRate = periodIncome > 0 ? Math.round(((periodSaved + periodInvested) / periodIncome) * 100) : 0;
    const retainedRate = periodIncome > 0 ? Math.max(0, Math.round(((periodIncome - periodSpent) / periodIncome) * 100)) : 0;
    if (pSubSum) pSubSum.textContent = `See what you spent and compare recent months`;
    if (pValSum) pValSum.textContent = wealthRate > 0 ? `${wealthRate}% saved` : (periodIncome > 0 ? `${retainedRate}% left` : `0% saved`);

    const budgetedCats = state.categories.filter((k) => k.budgetMinor > 0);
    const overCats = budgetedCats.filter((k) => (spentByCat[k.name] || 0) > k.budgetMinor).length;
    const pSubBud = document.getElementById('pulse-row-sub-budgets');
    const pValBud = document.getElementById('pulse-row-val-budgets');
    if (pSubBud) pSubBud.textContent = !budgetedCats.length ? 'Set a monthly limit for a category' : `${budgetedCats.length} categories with monthly caps`;
    if (pValBud) {
      pValBud.textContent = !budgetedCats.length ? 'Set up' : overCats > 0 ? `${overCats} over cap` : 'All on track';
      pValBud.className = `text-xs fw-bold ${overCats > 0 ? 'text-rose' : 'text-accent'}`;
    }

    const pSubBill = document.getElementById('pulse-row-sub-bills');
    const pValBill = document.getElementById('pulse-row-val-bills');
    const unpaidMinor = unpaid.reduce((s, b) => s + (b.amountMinor || 0), 0);
    if (pSubBill) pSubBill.textContent = !state.bills.length ? 'Add your first upcoming bill' : unpaid.length ? `${unpaid.length} unpaid bill${unpaid.length === 1 ? '' : 's'} due this cycle` : 'All bills paid this cycle';
    if (pValBill) pValBill.textContent = !state.bills.length ? 'Set up' : unpaid.length ? C.formatMoney(unpaidMinor, c) : 'Paid';

    document.getElementById('pulse-panel-summary').classList.toggle('hidden', pulseMiddleTab !== 'summary');
    document.getElementById('pulse-panel-budgets').classList.toggle('hidden', !['summary','budgets'].includes(pulseMiddleTab));
    document.getElementById('pulse-panel-bills').classList.toggle('hidden', !state.modules.bills||!['summary','bills'].includes(pulseMiddleTab));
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
    const safeDaily = isCurrentCycle ? spendLimit.dailyMinor : Math.round(remainingBudget / daysLeft);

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
    const unpaidList = state.bills.filter((b) => !isBillPaidInCycle(b, activeBillCy));

    intelBody.innerHTML = `
      <div class="intel-grid">
        <div class="intel-tile">
          <div class="text-xxs text-muted fw-bold">Months of spending covered</div>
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
          <div class="text-xxs text-muted" style="margin-top:2px;">${unpaidList.length ? `${unpaidList.length} unpaid (${C.formatMoney(unpaidList.reduce((sum,b)=>sum+getBillBaseMinor(b),0), c)})` : 'All bills paid ✓'}</div>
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
      const cy = getActiveBillCycle();
      if (!b || isBillPaidInCycle(b, cy)) return;
      markBillPaidInCycle(b, cy);
    }));

    } // end if (!onlyActivity)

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
      : `<div class="empty-state-box"><svg width="48" height="48" viewBox="0 0 48 48" fill="none" aria-hidden="true"><rect x="6" y="10" width="36" height="28" rx="8" stroke="var(--accent)" stroke-width="2" stroke-opacity="0.65"/><path d="M14 22h20M14 29h12" stroke="var(--accent)" stroke-width="2" stroke-linecap="round" stroke-opacity="0.85"/><circle cx="34" cy="29" r="3" fill="var(--accent)"/></svg><div class="text-xs text-muted">No matching entries. Use <strong>+</strong> to add a transaction.</div></div>`;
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
        if(tx.remittance && (C.toMinor(newAmt,c)!==tx.amountMinor||fd.get('fromAccount')!==tx.fromAccount||fd.get('toAccount')!==tx.toAccount)){
          showToast('To change a transfer rate or amount, delete and record it again.');return false;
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
  const cardText=(en,ar)=>state.lang==='ar'?ar:en;
  function cardDate(iso){
    return C.parseISO(iso).toLocaleDateString({ar:'ar-QA'}[state.lang]||'en-GB',{day:'numeric',month:'short',year:'numeric'});
  }
  function cardStatus(acc,p){
    const t=cardText, due=acc.statement.due,today=C.todayISO();
    if(!p.remaining)return t('Statement paid','تم سداد الكشف');
    if(due<today)return p.minimum?t('Minimum overdue','تأخر الحد الأدنى'):t('Due date','تاريخ الاستحقاق')+' · '+cardDate(due);
    return due===today?t('Due today','مستحق اليوم'):t('Due ','موعد الدفع ')+cardDate(due);
  }
  function renderCardAlerts(){
    const root=document.getElementById('card-alerts');
    root.replaceChildren();
    for(const acc of getActiveAccounts().filter(a=>a.type==='credit_card')){
      const p=C.cardProgress(acc,state.transactions);
      if(!p?.remind)continue;
      const btn=document.createElement('button');
      btn.type='button';
      btn.className='card-surface sensitive card-alert';
      btn.textContent=acc.name+' · '+cardStatus(acc,p)+' · '+(p.minimum?cardText('Minimum ','الحد الأدنى ')+C.formatMoney(p.minimum,state.currency):cardText('Minimum covered','تمت تغطية الحد الأدنى'));
      btn.onclick=()=>{
        state.selectedWalletId=acc.id;
        setActiveView('accounts');renderAccounts();
        document.querySelector('#wallet-cards-grid .selected-wallet')?.scrollIntoView?.({block:'nearest'});
      };
      root.append(btn);
    }
  }
  function statementPanel(acc){
    const t=cardText,p=C.cardProgress(acc,state.transactions),s=acc.statement;
    const money=n=>C.formatMoney(n,state.currency);
    const calendar=p?.remaining && s.lead>=0 && s.due>=C.todayISO();
    const payBtn = (acc.balanceMinor>0||p?.remaining)
      ? `<div class="cc-pay-row"><button type="button" class="btn-primary" data-stmt="pay">${t('Pay Card','سداد البطاقة')}</button></div>`
      : '';
    return `${payBtn}<details class="cc-stmt-details" onclick="event.stopPropagation()">
      <summary><span>${p ? `${t('Statement due','موعد السداد')}: ${money(p.remaining)}` : t('Statement & due date (optional)','كشف البطاقة وتاريخ الاستحقاق (اختياري)')}</span><span>▾</span></summary>
      <div class="card-statement" style="margin-top:8px;">
        ${p?`<strong class="sensitive">${cardStatus(acc,p)}</strong>
          <small class="sensitive">${cardDate(s.issued)} · ${money(s.total)} · ${t('Paid','المدفوع')} ${money(p.paid)}</small>`:''}
        <div class="statement-actions">
          <button type="button" class="btn-secondary" data-stmt="edit">${p?t('Edit statement','تعديل الكشف'):t('Add statement','إضافة كشف')}</button>
          ${calendar?`<button type="button" class="btn-secondary" data-stmt="calendar">${t('Add to calendar','أضف للتقويم')}</button>`:''}
        </div>
      </div>
    </details>`;
  }
  function editStatement(acc){
    const t=cardText,c=state.currency,p=C.cardProgress(acc,state.transactions),s=p?acc.statement:null;
    const field=(key,label,type,value,attrs='')=>`<label class="field-label">${label}<input required name="${key}" type="${type}" value="${value}" ${attrs}></label>`;
    const amount=(key,label)=>field(key,label+' ('+c+')','number',s?C.fromMinor(s[key],c):'','min="0" step="any" inputmode="decimal"');
    openEditModal(t('Latest card statement','آخر كشف للبطاقة'),`
      <p>${t('Copy the original amounts from your bank statement. Saving replaces the previous statement for this card. It does not change your balance.','أدخل المبالغ الأصلية من كشف البنك. يحل الكشف الجديد محل السابق دون تغيير الرصيد.')}</p>
      ${field('issued',t('Statement date','تاريخ الكشف'),'date',s?.issued||'','max="'+C.todayISO()+'"')}
      ${field('due',t('Payment due date','آخر موعد للدفع'),'date',s?.due||'')}
      ${amount('total',t('Full statement amount','إجمالي الكشف'))}
      ${amount('minimum',t('Minimum payment','الحد الأدنى للدفع'))}
      <label class="field-label">${t('Remind me in Mizan','ذكّرني في ميزان')}
      <select name="lead">${[7,3,1,0,-1].map(n=>`<option value="${n}" ${(s?.lead??3)===n?'selected':''}>${n===-1?t('Off','إيقاف'):n===0?t('On the due date','يوم الاستحقاق'):t(n===1?'1 day before':n+' days before','قبل '+n+' أيام',n+' دن پہلے')}</option>`).join('')}</select></label>
      <small>${t('Only recorded transfers to this card after the statement date count as payments. Check same-day payments and refunds with your bank.','نحسب التحويلات المسجلة للبطاقة بعد تاريخ الكشف فقط. راجع البنك للدفعات في نفس اليوم والمبالغ المستردة.')}</small>
      <p id="stmt-error" role="alert"></p>
      ${s?'<button type="button" class="btn-secondary" id="stmt-remove">'+t('Remove statement','حذف الكشف')+'</button>':''}`,fd=>{
        const read=k=>{
          const x=Number(fd.get(k)),n=C.toMinor(x,c);
          return fd.get(k)!==''&&C.fromMinor(n,c)===x?n:NaN;
        };
        const statement={issued:fd.get('issued'),due:fd.get('due'),total:read('total'),minimum:read('minimum'),lead:Number(fd.get('lead'))};
        if(!C.cardProgress({statement},[])){
          document.getElementById('stmt-error').textContent=t('Check the dates and amounts. The due date must follow the statement date. The minimum cannot exceed the full amount.','تحقق من التواريخ والمبالغ. يجب أن يكون الاستحقاق بعد الكشف وألا يتجاوز الحد الأدنى الإجمالي.');
          return false;
        }
        acc.statement=statement;
      },t('Save statement','حفظ الكشف'));
    if(s)document.getElementById('stmt-remove').onclick=()=>{
      if(!window.confirm(t('Remove this statement and its in-app reminder? Recorded payments stay.','حذف الكشف والتذكير مع إبقاء المدفوعات؟')))return;
      delete acc.statement;closeEditModal();renderAll();
    };
  }

  function renderAccounts() {
    const c = state.currency;
    const cMeta = C.CURRENCIES[c];
    const rMeta = C.REMITTANCE_WALLETS[state.remitCurrency] || C.REMITTANCE_WALLETS.PKR;
    const crossRate = Number(state.customRemitRate) || (rMeta.usdRate / cMeta.usdRate);

    const liveAccounts=getActiveAccounts(true);
    const totalFor=types=>liveAccounts.filter(a=>types.includes(a.type)).reduce((sum,a)=>sum+a.balanceMinor,0);
    const debitTotal = totalFor(['debit']);
    const savTotal = totalFor(['savings']);
    const cardTotal = totalFor(['credit_card']);
    const names = state.lang==='ar' ? ['النقد', 'المدخرات', 'البطاقات'] : ['Debit', 'Savings', 'Card balance'];
    document.getElementById('wallet-summary').innerHTML = `
      <div class="acc-sum-card"><span class="acc-sum-lbl">${names[0]}</span><strong class="acc-sum-val is-cash sensitive">${C.formatMoney(debitTotal, c)}</strong></div>
      <div class="acc-sum-card"><span class="acc-sum-lbl">${names[1]}</span><strong class="acc-sum-val is-cash sensitive">${C.formatMoney(savTotal, c)}</strong></div>
      <div class="acc-sum-card"><span class="acc-sum-lbl">${names[2]}</span><strong class="acc-sum-val ${cardTotal > 0 ? 'is-debt' : ''} sensitive">${C.formatMoney(Math.abs(cardTotal), c)}</strong></div>`;
    const grid=document.getElementById('wallet-cards-grid');
    const accAlignment = computeAccountFundAlignment();
    const renderWalletCard = (acc) => {
      let subLine = acc.accountNumber ? `Acct: ${escapeHtml(acc.accountNumber)}` : '';
      let extraBar = '', actionBtn = '';
      if (acc.type !== 'credit_card') {
        const b = accAlignment.byAcc[acc.id];
        const totalAlloc = b ? b.allocatedMinor : 0;
        if (totalAlloc > 0) {
          const bal = Math.max(0, acc.balanceMinor || 0);
          const freeMinor = Math.max(0, bal - totalAlloc);
          const shortMinor = b ? b.shortfallMinor : 0;
          const pctRes = bal > 0 ? Math.min(100, Math.round((totalAlloc / bal) * 100)) : 100;
          extraBar = `<div class="wallet-alloc-strip">
            <div class="wallet-alloc-bar"><div class="wallet-alloc-fill${shortMinor > 0 ? ' is-short' : ''}" style="width:${pctRes}%;"></div></div>
            <div class="wallet-alloc-row">
              <span class="wallet-alloc-item"><span class="wallet-alloc-lbl">Reserved</span><span class="wallet-alloc-val sensitive">${C.formatMoney(totalAlloc, c)}</span></span>
              <span class="wallet-alloc-item">
                ${shortMinor > 0
                  ? `<span class="wallet-alloc-val is-short sensitive">Short ${C.formatMoney(shortMinor, c)}</span>`
                  : `<span class="wallet-alloc-lbl">Free</span><span class="wallet-alloc-val${freeMinor > 0 ? ' is-free' : ''} sensitive">${C.formatMoney(freeMinor, c)}</span>`}
                <span class="wallet-alloc-chev">›</span>
              </span>
            </div>
          </div>`;
        }
      }
      if (acc.type === 'credit_card') {
        const pending=heldMinor(id=>id===acc.id);
        const used=acc.balanceMinor+pending;
        const util=acc.limitMinor>0?Math.max(0,Math.min(100,Math.round(used*100/acc.limitMinor))):0;
        subLine = `${C.formatMoney(Math.max(0,acc.limitMinor-used),c)} available of ${C.formatMoney(acc.limitMinor, c)} limit${pending?` · ${C.formatMoney(pending,c)} pending`:''}${acc.accountNumber ? ` • ${escapeHtml(acc.accountNumber)}` : ''}`;
        extraBar = `<div class="progress-track" style="margin-top:10px; background:rgba(255,255,255,0.16);"><div class="progress-fill" style="width:${util}%; background:#C084FC;"></div></div>`;
        actionBtn = statementPanel(acc);
      } else if (isRemitAccount(acc)) {
        const wInfo = getRemitWalletInfo(acc);
        const homeVal = (C.fromMinor(acc.balanceMinor, c) * wInfo.crossRate).toLocaleString('en-US', { maximumFractionDigits: 0 });
        subLine = `${wInfo.meta.flag} ≈ ${wInfo.meta.code} ${homeVal} (1 ${c} = ${wInfo.crossRate.toFixed(2)} ${wInfo.meta.code})${acc.accountNumber ? ` • ${escapeHtml(acc.accountNumber)}` : ''}`;
        actionBtn = `<button type="button" data-send-home="${acc.id}" class="send-home-btn btn-primary" style="margin-top:12px; min-height:32px; font-size:11.5px; background:var(--gold-bright); color:#09090B;">Send Home (${c} / ${wInfo.meta.code})</button>`;
      }
      const delBtn = !acc.isDefault ? `<button type="button" data-del-acc="${acc.id}" aria-label="Delete account" class="del-acc-btn" style="padding:5px; border-radius:8px; background:rgba(244,63,94,0.28); color:#fff;">${C.icon('trash', 13)}</button>` : '';
      const selectedCls = state.selectedWalletId === acc.id ? 'selected-wallet' : '';
      return `<div tabindex="0" class="wallet-card ${acc.style || 'wallet-savings'} ${selectedCls}" data-wallet-card="${acc.id}">
        <div class="flex-between">
          <span class="text-xs fw-bold" style="color:rgba(255,255,255,0.9);">${isRemitAccount(acc) ? `${getRemitWalletInfo(acc).meta.flag} ` : ''}${escapeHtml(acc.name)}</span>
          <div class="flex-row" style="gap:6px;">
            <span class="badge-pill" style="background:rgba(255,255,255,0.16); color:#fff;">${escapeHtml(acc.type.replace('_', ' '))}</span>
            <button type="button" data-edit-acc="${acc.id}" aria-label="Edit account" class="edit-acc-btn">${C.icon('pencil', 15)}</button>
            ${delBtn}
          </div>
        </div>
        <div class="sensitive tabular fw-extra" style="font-size:26px; letter-spacing:-0.02em; margin-top:14px;">${acc.type==='credit_card'?(acc.balanceMinor<0?cardText('In credit','رصيد دائن'):cardText('You owe','عليك'))+' · ':''}${C.formatMoney(acc.type==='credit_card'?Math.abs(acc.balanceMinor):acc.balanceMinor, c)}</div>
        <div class="text-xs sensitive" style="color:rgba(255,255,255,0.78); margin-top:4px;">${subLine}</div>
        ${extraBar}${actionBtn}
      </div>`;
    };
    const cashAccs = liveAccounts.filter((a) => a.type === 'debit' || a.type === 'savings');
    const cardAccs = liveAccounts.filter((a) => a.type === 'credit_card');
    const otherAccs = liveAccounts.filter((a) => a.type !== 'debit' && a.type !== 'savings' && a.type !== 'credit_card');
    const grp = (title, items) => items.length ? `<div class="acc-group-label">${title}</div>${items.map(renderWalletCard).join('')}` : '';
    grid.innerHTML = [
      grp(state.lang==='ar' ? 'الحسابات النقدية والمدخرات' : 'Cash & Bank', cashAccs),
      grp(state.lang==='ar' ? 'بطاقات الائتمان' : 'Credit Cards', cardAccs),
      grp(state.lang==='ar' ? 'الحوالات والمحافظ الأخرى' : 'Remittance & Other', otherAccs)
    ].join('');

    document.querySelectorAll('[data-wallet-card]').forEach(card=>card.addEventListener('keydown',e=>{
      if(e.target===card && (e.key==='Enter'||e.key===' ')){e.preventDefault();card.click()}
    }));
    // Tactile card click opens dedicated Full-Page Account Detail View
    document.querySelectorAll('[data-wallet-card]').forEach((card) => card.addEventListener('click', (e) => {
      if (e.target.closest('button') || e.target.closest('details')) return;
      state.selectedWalletId = card.dataset.walletCard;
      renderAccounts();
      scrollAllToTop();
    }));

    const accHomeWrap = document.getElementById('accounts-home-wrap');
    const insp = document.getElementById('wallet-inspector-card');
    if (state.selectedWalletId && state.accounts[state.selectedWalletId]) {
      const acc = state.accounts[state.selectedWalletId];
      const wasHidden = insp.classList.contains('hidden');
      if (state.activeView === 'accounts') document.body.classList.add('subpage-open');
      if (wasHidden && window.__mizanAnimatePush) {
        window.__mizanAnimatePush(insp, accHomeWrap);
      } else {
        insp.classList.remove('hidden');
      }
      walletCheck(acc,c);
      const accTx = state.transactions.filter((t) => t.account === acc.id || t.fromAccount === acc.id || t.toAccount === acc.id).sort((a, b) => b.dateISO.localeCompare(a.dateISO)).slice(0, 15);
      document.getElementById('wallet-inspector-title').textContent = `${acc.name}`;
      document.getElementById('wallet-inspector-sub').textContent = `${accTx.length} recent`;
      const typeEl = document.getElementById('wallet-inspector-type');
      const balEl = document.getElementById('wallet-inspector-bal');
      const editBtn = document.getElementById('wallet-inspector-edit-btn');
      if (typeEl) typeEl.textContent = acc.type.replace('_', ' ');
      if (balEl) balEl.textContent = (acc.type === 'credit_card' ? (acc.balanceMinor < 0 ? 'In credit · ' : 'Owed · ') : '') + C.formatMoney(acc.type === 'credit_card' ? Math.abs(acc.balanceMinor) : acc.balanceMinor, c);
      if (editBtn) editBtn.onclick = () => {
        const realEditBtn = document.querySelector(`.edit-acc-btn[data-edit-acc="${acc.id}"]`);
        if (realEditBtn) realEditBtn.click();
      };
      const allocBox = document.getElementById('wallet-inspector-alloc');
      if (allocBox) {
        if (acc.type === 'credit_card') {
          allocBox.innerHTML = '';
        } else {
          const b = accAlignment.byAcc[acc.id];
          const sfItems = b ? b.items.filter((i) => i.kind === 'sf') : [];
          const gItems = b ? b.items.filter((i) => i.kind === 'goal') : [];
          const sfAlloc = b ? b.sinkingAllocatedMinor : 0;
          const gAlloc = b ? b.goalsAllocatedMinor : 0;
          const freeMinor = Math.max(0, (acc.balanceMinor || 0) - sfAlloc - gAlloc);
          const shortMinor = b ? b.shortfallMinor : 0;
          allocBox.innerHTML = `<div style="padding:11px 13px;border-radius:12px;background:var(--bg-elevated);border:1px solid ${shortMinor > 0 ? 'rgba(245,158,11,0.42)' : 'var(--border)'};display:flex;flex-direction:column;gap:8px;">
            <div style="display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;">
              <div>
                <div class="text-xxs text-muted">Sinking Funds</div>
                <div class="sensitive tabular fw-bold" style="font-size:13.5px;margin-top:2px;">${C.formatMoney(sfAlloc, c)}</div>
              </div>
              <div>
                <div class="text-xxs text-muted">Savings Goals</div>
                <div class="sensitive tabular fw-bold" style="font-size:13.5px;margin-top:2px;">${C.formatMoney(gAlloc, c)}</div>
              </div>
              <div>
                <div class="text-xxs" style="color:${shortMinor > 0 ? '#b45309' : 'var(--accent)'};font-weight:700;">${shortMinor > 0 ? '⚠️ Shortfall' : 'Free Cash'}</div>
                <div class="sensitive tabular fw-bold" style="font-size:13.5px;margin-top:2px;color:${shortMinor > 0 ? '#b45309' : 'var(--accent)'};">${C.formatMoney(shortMinor > 0 ? shortMinor : freeMinor, c)}</div>
              </div>
            </div>
            ${(sfItems.length || gItems.length) ? `<div style="display:flex;flex-wrap:wrap;gap:6px;padding-top:6px;border-top:1px solid var(--border);">
              ${sfItems.map((i) => `<span class="tag-chip tag-gold" style="font-size:11px;">🪣 ${escapeHtml(i.ref.name)}: ${C.formatMoney(i.allocatedMinor, c)}</span>`).join('')}
              ${gItems.map((i) => `<span class="tag-chip tag-emerald" style="font-size:11px;">🎯 ${escapeHtml(i.ref.name)}: ${C.formatMoney(i.allocatedMinor, c)}</span>`).join('')}
            </div>` : '<div class="text-xxs text-muted">No Sinking Funds or Savings Goals linked to this account yet.</div>'}
            ${shortMinor > 0 ? `<button type="button" id="insp-sync-acc-btn" class="btn-primary" style="align-self:flex-start;min-height:32px;padding:4px 11px;font-size:11.5px;">Sync Allocations to ${C.formatMoney(Math.max(0, acc.balanceMinor || 0), c)}</button>` : ''}
          </div>`;
          const syncBtn = document.getElementById('insp-sync-acc-btn');
          if (syncBtn) syncBtn.onclick = () => syncFundsAndGoalsToAccounts(acc.id);
        }
      }
      const txBox = document.getElementById('wallet-inspector-tx');
      txBox.innerHTML = accTx.length ? renderTxRowsHtml(accTx) : '<div class="text-xs text-muted">No entries in this account yet.</div>';
      bindTxRowActions(txBox);
    } else {
      if (accHomeWrap) accHomeWrap.classList.remove('hidden');
      insp.classList.add('hidden');
      if (state.activeView === 'accounts') document.body.classList.remove('subpage-open');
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
            <label class="field-label" style="margin:0;">${acc.type === 'credit_card' ? 'Total owed today' : 'Balance'} (${c})</label>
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
      if(smsDraftList().some(d=>d.pending&&d.account===id))return showToast('Resolve pending purchases before deleting this account.',false);
      state.transactions.forEach((t) => { if (t.account === id) t.account = 'salary'; });
      state.bills.forEach((b) => { if (b.account === id) b.account = 'salary'; });
      state.goals.forEach((g) => { if (g.account === id) g.account = 'savings'; });
      state.loans.forEach((l) => { if (l.account === id) l.account = 'salary'; });
      if (state.selectedWalletId === id) state.selectedWalletId = null;
      delete state.accounts[id];
      renderAll();
      showToast(`Deleted "${acc.name}" & reassigned linked items`, false);
    }));

    grid.querySelectorAll('[data-stmt]').forEach(btn=>btn.onclick=()=>{
      const acc=state.accounts[btn.closest('[data-wallet-card]').dataset.walletCard];
      if(btn.dataset.stmt==='edit')return editStatement(acc);
      if(btn.dataset.stmt==='pay')return openTransferSheet('salary',acc.id);
      const s=acc.statement;
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([C.cardCalendar(s.due,s.lead,crypto.randomUUID())],{type:'text/calendar'}));
      a.download='payment.ics';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      showToast(cardText('Import the file in Calendar. Later changes won’t sync.','استورد الملف في التقويم. لا تتم مزامنة التعديلات.'));
    });
    document.querySelectorAll('.send-home-btn').forEach((btn) => btn.addEventListener('click', () => {
      openTransferSheet('salary', btn.dataset.sendHome || 'remit', 'home');
    }));

    // Bills & Monthly Subscriptions (Cycle-Aware)
    const billCy = getActiveBillCycle();
    const totalBills = state.bills.reduce((s, b) => s + getBillBaseMinor(b), 0);
    const paidInCyCount = state.bills.filter((b) => isBillPaidInCycle(b, billCy)).length;
    document.getElementById('bills-total-sub').textContent = `Cycle: ${billCy.label} • ${paidInCyCount}/${state.bills.length} paid • ${C.formatMoney(totalBills, c)}/mo`;
    document.getElementById('bills-list').innerHTML = state.bills.length ? state.bills.map((b) => {
      const baseM = getBillBaseMinor(b);
      const isPaidCy = isBillPaidInCycle(b, billCy);
      const catName = getBillCategory(b);
      const catMeta = getCatMeta(catName);
      const foreignNote = (b.currency && b.currency !== c && b.origAmount) ? `${b.currency} ${Number(b.origAmount).toFixed(2)} ≈ ` : '';
      const kindBadge = b.kind === 'subscription' ? '<span class="tag-chip tag-purple" style="font-size:10px; padding:2px 7px;">Subscription</span>' : '';
      const autoBadge = b.autoLog ? '<span class="tag-chip tag-accent" style="font-size:10px; padding:2px 7px;">🔄 Auto</span>' : '';
      return `<div class="bill-item-row">
        <div class="bill-item-top">
          <div class="bill-item-title-wrap">
            <span class="fw-bold bill-item-name">${escapeHtml(b.name)}</span>${kindBadge}${autoBadge}
          </div>
          <span class="sensitive tabular fw-bold bill-item-amt">${C.formatMoney(baseM, c)}</span>
        </div>
        <div class="bill-item-bottom">
          <div class="text-xxs text-muted bill-item-meta">Day ${b.day} • ${escapeHtml(catMeta.icon || '🏷️')} ${escapeHtml(catName)} • ${foreignNote}${escapeHtml(accountLabel(b.account))}</div>
          <div class="bill-item-actions">
            <button type="button" data-bill-id="${b.id}" class="toggle-bill-btn tag-chip ${isPaidCy ? 'tag-accent' : 'tag-gold'}">${isPaidCy ? '✓ Paid' : 'Pay Now'}</button>
            <button type="button" data-edit-bill="${b.id}" aria-label="Edit bill" class="edit-bill-btn icon-btn">${C.icon('pencil', 14)}</button>
            <button type="button" data-del-bill="${b.id}" aria-label="Delete bill" class="del-bill-btn icon-btn">${C.icon('trash', 14)}</button>
          </div>
        </div>
      </div>`;
    }).join('') : '<div class="text-xs text-muted" style="padding:20px 0; text-align:center;">No bills or subscriptions yet. Tap + Add Bill / Sub above.</div>';

    document.querySelectorAll('.toggle-bill-btn').forEach((btn) => btn.addEventListener('click', () => {
      const bill = state.bills.find((x) => x.id === btn.dataset.billId);
      if (!bill) return;
      const cy = getActiveBillCycle();
      if (!isBillPaidInCycle(bill, cy)) {
        markBillPaidInCycle(bill, cy);
      } else {
        unmarkBillPaidInCycle(bill, cy);
      }
    }));
    document.querySelectorAll('.edit-bill-btn').forEach((btn) => btn.addEventListener('click', () => {
      const b = state.bills.find((x) => x.id === btn.dataset.editBill);
      if (b) openAddBillSheet(b);
    }));
    document.querySelectorAll('.del-bill-btn').forEach((btn) => btn.addEventListener('click', () => { state.bills = state.bills.filter((x) => x.id !== btn.dataset.delBill); renderAll(); showToast('Deleted item', false); }));

    // Goals (account-aligned)
    const goalAlign = computeAccountFundAlignment();
    renderAccountAlignmentBanner('goals-alignment-banner', 'goal');
    document.getElementById('goals-grid').innerHTML = state.goals.length ? state.goals.map((g) => {
      const info = goalAlign.itemMap.get(g) || { backedMinor: g.currentMinor, shortfallMinor: 0 };
      const realSaved = info.backedMinor;
      const isShort = info.shortfallMinor > 0;
      const pct = g.targetMinor > 0 ? Math.min(100, Math.round((realSaved / g.targetMinor) * 100)) : 0;
      const amtLine = isShort
        ? `<span class="sensitive tabular text-xs"><strong>${C.formatMoney(realSaved, c)}</strong> available <span class="text-muted">(allocated ${C.formatMoney(g.currentMinor, c)})</span> / ${C.formatMoney(g.targetMinor, c)}</span>`
        : `<span class="sensitive tabular text-xs text-muted">${C.formatMoney(realSaved, c)} / ${C.formatMoney(g.targetMinor, c)}</span>`;
      return `<div class="card-surface stack-md" style="${isShort ? 'border-color:rgba(245,158,11,0.45);' : ''}">
        <div class="flex-between">
          <div>
            <div class="fw-bold" style="font-size:14px;">${escapeHtml(g.name)}</div>
            <div class="text-xxs text-muted">🔗 Linked to ${escapeHtml(accountLabel(g.account))}${isShort ? ` · <span style="color:#b45309;font-weight:700;">⚠️ ${C.formatMoney(info.shortfallMinor, c)} short</span>` : ''}</div>
          </div>
          <div class="flex-row">
            <span class="tabular text-xs fw-extra ${isShort ? '' : 'text-accent'}" style="${isShort ? 'color:#b45309;' : ''}">${pct}%</span>
            <button type="button" data-edit-goal="${g.id}" aria-label="Edit goal" class="edit-goal-btn icon-btn">${C.icon('pencil', 13)}</button>
            <button type="button" data-del-goal="${g.id}" aria-label="Delete goal" class="del-goal-btn icon-btn">${C.icon('trash', 13)}</button>
          </div>
        </div>
        <div class="progress-track"><div class="progress-fill" style="width:${pct}%; background:${isShort ? '#f59e0b' : 'var(--accent-bright)'};"></div></div>
        <div class="flex-between">
          ${amtLine}
          <button type="button" data-contrib-goal="${g.id}" class="contrib-goal-btn btn-primary" style="min-height:32px; padding:5px 12px; font-size:11.5px;">+ Contribute</button>
        </div>
      </div>`;
    }).join('') : '<div class="card-surface text-xs text-muted">No goals yet — tap + Add Goal above.</div>';

    document.querySelectorAll('.contrib-goal-btn').forEach((btn) => btn.addEventListener('click', () => {
      const g = state.goals.find((x) => x.id === btn.dataset.contribGoal);
      if (!g) return;
      openEditModal(`Contribute to ${g.name}`, `
        <div><label class="field-label">Amount (${c})</label><input id="goal-contrib-amt" name="amount" type="number" step="any" min="0.01" placeholder="500" class="tabular" required /></div>
        <div><label class="field-label">Transfer From</label><select id="goal-contrib-from" name="fromAcc">${accOptionsHtml('salary', true, true, true, true, true)}</select></div>
        <div id="goal-contrib-preview" style="min-height:20px;"></div>
      `, (fd) => {
        const addMinor = C.toMinor(parseFloat(fd.get('amount')) || 0, c), fromAcc = fd.get('fromAcc');
        if (addMinor <= 0) return false;
        const chk = canSpendFromAccount(fromAcc, addMinor);
        if (!chk.ok) { showToast(chk.reason, false); return false; }
        g.currentMinor += addMinor; adjustAccountBalance(fromAcc, -addMinor); adjustAccountBalance(g.account, addMinor);
        logTransaction({ label: `Goal: ${g.name}`, amountMinor: addMinor, category: 'Savings', account: g.account, type: 'saving', dateISO: C.todayISO(), skipAccountAdjust: true, fromAccount: fromAcc, toAccount: g.account, goalId: g.id, goalAction: 'contribute' });
      }, 'Move to Goal');
      setTimeout(() => {
        const amtIn = document.getElementById('goal-contrib-amt');
        const fromSel = document.getElementById('goal-contrib-from');
        const prev = document.getElementById('goal-contrib-preview');
        if (!amtIn || !fromSel || !prev) return;
        const upd = () => {
          const val = parseFloat(amtIn.value) || 0;
          prev.innerHTML = formatRemainingBalanceHtml(fromSel.value, val > 0 ? C.toMinor(val, c) : 0);
        };
        amtIn.addEventListener('input', upd);
        fromSel.addEventListener('change', upd);
        upd();
      }, 20);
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
        <div><div class="fw-bold" style="font-size:14px;">${escapeHtml(l.person)}</div><div class="text-xxs text-muted">${l.dueDate ? `Due ${fmtDateDMY(l.dueDate)}` : 'No due date'}${l.note ? ` • ${escapeHtml(l.note)}` : ''}</div></div>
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

    // Net Worth Constituents inside Net worth & Zakat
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
    document.getElementById('zakat-rule-note').textContent = z.ruleNote + ' This is an estimate; review your school-specific rules, asset values and liabilities with a qualified scholar. The long-term stock percentage is a proxy only.';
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

    // Security & Backups UI sync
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
    const _bpTabs = document.getElementById('backup-plat-tabs'); if (_bpTabs) _bpTabs.classList.toggle('hidden', isIosDev || isAndroidDev);
    document.querySelectorAll('[data-plat]').forEach((b) => b.classList.toggle('active', b.dataset.plat === plat));
    const _bcIos = document.getElementById('backup-card-ios'); if (_bcIos) _bcIos.classList.toggle('hidden', plat !== 'all' && plat !== 'ios');
    const _bcAnd = document.getElementById('backup-card-android'); if (_bcAnd) _bcAnd.classList.toggle('hidden', plat !== 'all' && plat !== 'android');
    const isNativeIos = rawPlat === 'ios' && Boolean(window.MizanNativeCloud);
    const isNativeAnd = rawPlat === 'android' && Boolean(window.MizanNativeCloud);
    document.getElementById('icloud-sync-sub').textContent = state.icloudSyncedAt
      ? `Last iPhone export: ${state.icloudSyncedAt}`
      : (isNativeIos ? 'Encrypted auto-backup while a passphrase is entered' : 'Enter a passphrase to export an encrypted file');
    const _gdSub = document.getElementById('gdrive-sync-sub'); if (_gdSub) _gdSub.textContent = state.gdriveSyncedAt
      ? `Last Android export: ${state.gdriveSyncedAt}`
      : (isNativeAnd ? 'Encrypted auto-backup while a passphrase is entered' : 'Enter a passphrase to export an encrypted file');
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
    { id: 'salary', name: 'Monthly Salary', icon: '💼', color: '#10B981', hint: 'Updates salary amount, keeps your payday' },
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
      document.getElementById('apply-suggestion').hidden=true;
      sel.value = btn.dataset.kpCat;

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
      const evalBaseMinor = evaluated > 0 ? C.convertAssetToBaseMinor(evaluated, kpCurrency || state.currency, state.currency, buildEffectiveAssetRates()) : 0;
      if (evaluated > 0 && kpCurrency !== state.currency) {
        chips.push(`<span class="tag-chip tag-gold">≈ ${C.formatMoney(evalBaseMinor, state.currency)}</span>`);
      }
      if (kpEntryKind !== 'income') {
        const accEl = document.getElementById('nlp-account');
        if (accEl && accEl.value) {
          const remHtml = formatRemainingBalanceHtml(accEl.value, evalBaseMinor);
          if (remHtml) chips.push(remHtml);
        }
      }
      if (kpEntryKind === 'income' && kpIncomeType==='salary' && state.salaryAmountMinor > 0 && evaluated !== C.fromMinor(state.salaryAmountMinor, state.currency)) {
        const salNum = C.fromMinor(state.salaryAmountMinor, state.currency);
        chips.push(`<button type="button" id="kp-fill-salary-chip" class="tag-chip tag-accent" style="cursor:pointer;">Use Salary (${C.formatMoney(state.salaryAmountMinor, state.currency)})</button>`);
      }
      chipsBox.innerHTML = chips.join('');
      const fillSalBtn = document.getElementById('kp-fill-salary-chip');
      if (fillSalBtn) fillSalBtn.addEventListener('click', () => {
        kpCurrency = state.currency;
        kpCurrency=state.currency; kpExpr = String(C.fromMinor(state.salaryAmountMinor, state.currency));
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
        else if(mode==='cmd')document.getElementById('cmd-search-input').focus();
      }, 60);
    }
  }
function closeQuickAdd(){ document.getElementById('sms-textarea').value='';state.pendingReceiptDataUrl=null;document.getElementById('receipt-btn-label').textContent='Receipt';setKpTyping(false);quickModal.classList.remove('open');syncModalBodyLock(); }
  // Bank alerts are drafts until the user explicitly confirms. Store only parsed
  // transaction details locally, not the full SMS, sender address or security codes.
  let recentSmsPayload = '';
  let recentSmsAt = 0;
  let autoReviewSms = false;

  function smsDraftList() {
    if (!Array.isArray(state.smsDrafts)) state.smsDrafts = [];
    return state.smsDrafts;
  }

  function heldMinor(predicate) {
    const rates=buildEffectiveAssetRates();
    return smsDraftList().reduce((sum,d)=>{
      if(!d.pending || d.type!=='expense'||!predicate(d.account))return sum;
      const n=C.convertAssetToBaseMinor(d.amountFloat,d.origCurrency,state.currency,rates);
      return Number.isSafeInteger(n)&&n>0?sum+n:sum;
    },0);
  }

  function walletCheck(acc,c){
    const box=document.getElementById('wallet-check');
    const hold=heldMinor(id=>id===acc.id);
    const card=acc.type==='credit_card';
    const money=n=>C.formatMoney(n,c);
    box.innerHTML=`<summary>Match my balance</summary>
      <p class="sensitive">In Mizan · ${card?'Amount owed':'Balance'} · ${money(acc.balanceMinor)}</p>
      ${hold?`<p class="sensitive">Pending · ${money(hold)} — ${card?'Total if completed':'After pending payments'} · ${money(acc.balanceMinor+(card?hold:-hold))}</p>`:''}
      <label for="bank-posted">Enter ${card?'what you owe on this card':'your bank balance'} (${c}). Leave out pending payments.</label>
      <input type="number" class="sensitive" id="bank-posted" step="any" autocomplete="off">
      <output class="sensitive" id="bank-difference" aria-live="polite"></output>
      <small>Check for missing payments first. This only updates Mizan.</small>
      <button type="button" id="match-wallet" class="btn-primary" hidden>Review correction</button>`;
    const input=box.querySelector('input');
    const button=box.querySelector('#match-wallet');
    const before=acc.balanceMinor;
    function compare(){
      const value=Number(input.value), n=C.toMinor(value,c), delta=n-before;
      const valid=input.value!=='' && Number.isSafeInteger(n) && Number.isSafeInteger(delta)
        && C.fromMinor(n,c)===value && (!card || n>=0);
      button.hidden=!valid || !delta;
      box.querySelector('#bank-difference').textContent=input.value===''?'':!valid?'Check the amount':
        delta===0?'Balances match':('Bank is '+money(Math.abs(delta))+(delta>0?' higher':' lower')+'.');
      return valid && delta ? n : null;
    }
    input.oninput=compare;
    button.onclick=()=>{
      const target=compare();
      if(target===null || !button.isConnected || state.accounts[acc.id]!==acc || acc.balanceMinor!==before) return;
      if(!window.confirm(`Change ${acc.name} ${card?'debt':'balance'} from ${money(before)} to ${money(target)} in Mizan? Pending payments stay separate. No income or expense will be recorded.`)) return;
      acc.balanceMinor=target;
      renderAll();
      showToast('Balance updated in Mizan');
    };
  }

  function renderSmsInboxCount() {
    const count = smsDraftList().length;
    const home = document.getElementById('sms-inbox-home');
    const homeCount = document.getElementById('sms-inbox-home-count');

    if (home) home.classList.toggle('hidden', count === 0);
    if (homeCount) homeCount.textContent = String(count);

  }

  function queueBankSms(raw, incoming = false) {
    const text = String(raw || '').trim();
    if (!text) return { error: 'Paste a bank alert first.' };
    const result = C.parseBankSms(text, state);
    if (!result || result.error) return { error: result?.error || 'No transaction detected in this alert.' };
    if (incoming && recentSmsPayload === text && Date.now() - recentSmsAt < 2500) return { duplicateEvent: true };
    if (incoming) {
      recentSmsPayload = text; recentSmsAt = Date.now();
      setTimeout(() => { if (Date.now() - recentSmsAt >= 2400) recentSmsPayload = ''; }, 2600);
    }
    const list = smsDraftList();
    if (list.length >= 100) return { error: 'Review existing drafts before importing more bank alerts.' };
    const normLabel = String(result.label || '').trim().toLowerCase();
    const isDupDraft = list.some((d) =>
      String(d.label || '').trim().toLowerCase() === normLabel &&
      Number(d.amountFloat) === Number(result.amountFloat) &&
      String(d.origCurrency || '') === String(result.origCurrency || '') &&
      String(d.dateISO || '') === C.todayISO()
    );
    if (isDupDraft) return { error: state.lang === 'ar' ? 'هذه الرسالة موجودة بالفعل في مسودات المراجعة.' : 'This bank alert is already waiting in your review drafts.' };
    const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : 'sms_' + Date.now() + '_' + Math.random().toString(36).slice(2);
    list.push({
      id, isTransfer:result.isTransfer, label: result.label, amountFloat: result.amountFloat, origCurrency: result.origCurrency,
      type: result.type, account: result.account, category: result.category, dateISO: C.todayISO()
    });
    renderSmsInboxCount();
    persistState();
    if (incoming) { autoReviewSms = true; maybeAutoOpenSmsReview(); }
    return { id };
  }

  function removeSmsDraft(id) {
    state.smsDrafts = smsDraftList().filter(d => d.id !== id);
    renderSmsInboxCount();
    persistState();
  }

  function showSmsInbox() {
    const drafts = smsDraftList();
    if (!drafts.length) { showToast('No bank alerts waiting for review', false); return; }
    closeQuickAdd();
    openEditModal('Bank alerts & pending purchases', `
      <p class="text-xs text-muted">Pending purchases reserve money until you settle or release them. Unreviewed alerts have no effect.</p>
      <div class="stack-sm">${drafts.map(d => `
        <button type="button" data-review-draft="${escapeHtml(d.id)}" class="sensitive card-elevated flex-between" style="width:100%;padding:12px;text-align:start;">
          <span><strong>${d.pending?'Pending · ':''}${escapeHtml(d.label)}</strong><br><span class="text-xs text-muted">${escapeHtml(d.dateISO)} · ${d.type === 'income' ? 'Money in' : 'Money out'}</span></span>
          <strong class="tabular">${escapeHtml(d.origCurrency)} ${escapeHtml(d.amountFloat)}</strong>
        </button>`).join('')}</div>
      `, null, '', true);
    editForm.querySelectorAll('[data-review-draft]').forEach(btn => btn.addEventListener('click', () => reviewSmsDraft(btn.dataset.reviewDraft)));
  }

  function reviewSmsDraft(id) {
    const draft = smsDraftList().find(d => d.id === id);
    if (!draft) return;
    const c = state.currency;
    const currencies = Object.keys(C.ASSET_USD_RATES);
    const options = currencies.map(cur => `<option value="${escapeHtml(cur)}" ${cur === draft.origCurrency ? 'selected' : ''}>${escapeHtml(cur)}</option>`).join('');
    const categories = [...new Set(['Income', draft.category, ...state.categories.map(k => k.name)])].filter(Boolean);
    const categoryOptions = categories.map(k => `<option value="${escapeHtml(k)}" ${k === draft.category ? 'selected' : ''}>${escapeHtml(k)}</option>`).join('');
    // A changed merchant description should never bypass review.
    const matchSaved = (account,type,date,minor) => state.transactions.find(t =>
      t.owner !== 'spouse' && t.account===account && t.type===type &&
      t.dateISO===date && t.amountMinor===minor);
    let displayedMatch = '';
    closeQuickAdd();
    const tr = (en,ar) => state.lang === 'ar' ? ar : en;
    openEditModal(tr('Review bank transaction','مراجعة العملية'), `
      <p class="text-xs text-muted">${tr('Check the detected details against your bank alert. Nothing is saved until you confirm.','راجع التفاصيل قبل التأكيد. لم تُسجّل العملية بعد.')}</p>
      ${draft.isTransfer&&draft.origCurrency===state.currency&&!draft.pending?'<button type="button" class="btn-secondary" id="sms-transfer">'+tr('Between your accounts? Review as transfer','بين حساباتك؟ راجع التحويل')+'</button>':''}
      <div id="sms-match" class="card-elevated stack-sm" hidden style="padding:12px">
        <strong>${tr('Already recorded?','مسجلة من قبل؟')}</strong>
        <p id="sms-match-detail" class="sensitive" aria-live="polite"></p>
        <label class="flex-row"><input type="checkbox" id="sms-separate" style="width:auto">
          ${tr('This is a separate transaction','هذه عملية منفصلة')}</label>
      </div>
      <div><label class="field-label" for="sms-review-label">${tr('Merchant / description','المتجر أو الوصف')}</label><input id="sms-review-label" name="label" value="${escapeHtml(draft.label)}" required maxlength="120" /></div>
      <div class="grid-2">
        <div><label class="field-label" for="sms-review-amount">${tr('Amount','المبلغ')}</label><input id="sms-review-amount" name="amount" type="number" inputmode="decimal" step="any" min="0.001" value="${escapeHtml(draft.amountFloat)}" required /></div>
        <div><label class="field-label" for="sms-review-currency">${tr('Currency','العملة')}</label><select id="sms-review-currency" name="currency">${options}</select></div>
      </div>
      <div class="grid-2">
        <div><label class="field-label" for="sms-review-type">${tr('Transaction type','نوع العملية')}</label><select id="sms-review-type" name="type"><option value="expense" ${draft.type !== 'income' ? 'selected' : ''}>${tr('Money out / expense','مصروف')}</option><option value="income" ${draft.type === 'income' ? 'selected' : ''}>${tr('Money in / refund','إيداع أو استرداد')}</option></select></div>
        <div><label class="field-label" for="sms-review-date">${tr('Date','التاريخ')}</label><input id="sms-review-date" name="date" type="date" value="${escapeHtml(draft.dateISO)}" required /></div>
      </div>
      <div><label class="field-label" for="sms-review-account">${tr('Account or card','المحفظة أو البطاقة')}</label><select id="sms-review-account" name="account">${accOptionsHtml(state.accounts[draft.account] ? draft.account : 'salary')}</select></div>
      <div><label class="field-label" for="sms-review-cat">${tr('Category','الفئة')}</label><select id="sms-review-cat" name="category">${categoryOptions}</select></div>
      <div id="hold-options">
        <label for="purchase-status">${tr('Purchase status','حالة الشراء')}</label>
        <select name="status" id="purchase-status">
          <option value="posted">${tr('Completed','تم القيد')}</option>
          <option value="pending" ${draft.pending?'selected':''}>${tr('Pending — set money aside','معلقة — حجز فقط')}</option>
        </select>
      </div>
      <div id="sms-review-base" aria-live="polite" class="text-xs text-muted"></div>
      <button id="sms-review-dismiss" type="button" class="btn-secondary" style="width:100%;">${draft.pending?tr('Cancel pending purchase in Mizan','إلغاء الحجز دون تسجيل'):tr('Dismiss alert (do not save)','تجاهل دون تسجيل')}</button>
    `, fd => {
      if (!smsDraftList().some(d => d.id === id)) return false;
      const label = String(fd.get('label') || '').trim();
      const amount = Number(fd.get('amount'));
      const curr = String(fd.get('currency') || '');
      const account = String(fd.get('account') || '');
      const dateISO = String(fd.get('date') || '');
      const type = fd.get('type') === 'income' ? 'income' : 'expense';
      if (!label || !Number.isFinite(amount) || amount <= 0 || !currencies.includes(curr) || !state.accounts[account] || !dateISO || dateISO>C.todayISO() || C.fromMinor(C.toMinor(amount,curr),curr)!==amount) {
        showToast('Check all transaction details before saving.', false); return false;
      }
      const minor = C.convertAssetToBaseMinor(amount, curr, state.currency, buildEffectiveAssetRates());
      if (!Number.isSafeInteger(minor) || minor <= 0) { showToast('Amount is too small or invalid.', false); return false; }
      if(type==='expense'&&smsDraftList().some(d=>d.id!==id&&d.pending&&d.account===account&&d.dateISO===dateISO&&d.origCurrency===curr&&d.amountFloat===amount)&&!document.getElementById('sms-separate').checked){
        updateReview();showToast('Check the pending purchase on Home first.',false);return false;
      }
      const match=matchSaved(account,type,dateISO,minor);
      if(match && (displayedMatch!==JSON.stringify([match.id,account,type,dateISO,minor,curr,amount]) ||
          !document.getElementById('sms-separate').checked)){
        updateReview();
        document.getElementById('sms-separate').focus();
        showToast(tr('Check the matching entry first','راجع العملية المطابقة أولاً'),false);
        return false;
      }
      if(type==='expense'&&fd.get('status')==='pending'){
        Object.assign(draft,{pending:true,label,account,dateISO,type,origCurrency:curr,amountFloat:amount,category:fd.get('category')});
        showToast('Reserved. Settle or release from Home.',false);
        return;
      }
      state.smsDrafts = smsDraftList().filter(d => d.id !== id);
      logTransaction({label,amountMinor:minor,category:type === 'income' ? 'Income' : (fd.get('category') || 'Dine Out'),account,type,dateISO,splitNote:curr !== state.currency ? curr+' '+amount : ''});
      renderSmsInboxCount();
    }, tr('Confirm & save transaction','تأكيد وتسجيل'));
    const transfer=document.getElementById('sms-transfer');
    if(transfer)transfer.onclick=()=>openTransferSheet('salary','savings','base',draft);
    document.getElementById('sms-review-currency').value = draft.origCurrency;
    document.getElementById('sms-review-account').value = state.accounts[draft.account] ? draft.account : 'salary';
    document.getElementById('sms-review-type').value = draft.type === 'income' ? 'income' : 'expense';
    document.getElementById('sms-review-cat').value = draft.category;
    document.getElementById('sms-review-dismiss').addEventListener('click', () => {
      removeSmsDraft(id); closeEditModal();renderAll(); showToast('Alert dismissed. No transaction recorded.', false);
    });
    const updateReview = () => {
      const amount=Number(document.getElementById('sms-review-amount').value);
      const curr=document.getElementById('sms-review-currency').value;
      const minor=C.convertAssetToBaseMinor(amount,curr,state.currency,buildEffectiveAssetRates());
      const account=document.getElementById('sms-review-account').value;
      const type=document.getElementById('sms-review-type').value;
      const date=document.getElementById('sms-review-date').value;
      document.getElementById('hold-options').hidden=type!=='expense';
      const pending=type==='expense'&&document.getElementById('purchase-status').value==='pending';
      editForm.querySelector('button[type=submit]').textContent=pending?tr('Confirm pending purchase','تأكيد الحجز'):tr('Confirm & save transaction','تأكيد وتسجيل');
      const other=type==='expense'&&smsDraftList().find(d=>d.id!==id&&d.pending&&d.account===account&&d.dateISO===date&&d.origCurrency===curr&&d.amountFloat===amount);
      const match=matchSaved(account,type,date,minor)||(other?{id:other.id,label:'Pending · '+other.label+' — settle from Home instead if this is the same purchase'}:null);
      displayedMatch=match?JSON.stringify([match.id,account,type,date,minor,curr,amount]):'';
      document.getElementById('sms-match').hidden=!match;
      document.getElementById('sms-separate').checked=false;
      document.getElementById('sms-match-detail').textContent=match?
        [match.label,C.formatMoney(minor,state.currency),state.accounts[account]?.name,date].join(' · '):'';
      document.getElementById('sms-review-base').textContent=curr===state.currency?'': 'Estimated in your base currency: '+C.formatMoney(minor,state.currency);
    };
    document.getElementById('sms-review-amount').addEventListener('input',updateReview);
    document.getElementById('purchase-status').onchange=updateReview;
    for(const field of ['currency','account','type','date'])document.getElementById('sms-review-'+field).addEventListener('change',updateReview);
    updateReview();
  }

  function maybeAutoOpenSmsReview() {
    if (!autoReviewSms || !smsDraftList().length) return;
    const lock = document.getElementById('app-lock-overlay');
    if (lock && !lock.classList.contains('hidden')) return;
    if (document.getElementById('onboarding-modal')?.classList.contains('open') || editModal.classList.contains('open') || quickModal.classList.contains('open')) return;
    autoReviewSms = false;
    if (smsDraftList().length === 1) reviewSmsDraft(smsDraftList()[0].id);
    else showSmsInbox();
  }

  function intakeBankSmsUrl(url) {
    const payload = C.extractBankSmsFromUrl(url);
    if (!payload) return;
    const result = queueBankSms(payload, true);
    if (result.error) showToast(result.error, false);
    else if (!result.duplicateEvent) showToast('Bank alert ready for review',false);
  }

  function consumeBrowserSmsLink() {
    const raw = window.location.href;
    if (!C.extractBankSmsFromUrl(raw)) return;
    // Remove sensitive parameters before further navigation; prefer #sms links
    // instead of legacy query parameters, which can already appear in server logs.
    try {
      const url = new URL(raw);
      url.searchParams.delete('sms'); url.searchParams.delete('share_text'); url.hash = '';
      window.history.replaceState(null,'',url.pathname+url.search);
    } catch (_) {}
    intakeBankSmsUrl(raw);
  }

  function switchEntryMode(mode) {
    document.getElementById('apply-suggestion').hidden=true;
    const isKeypad = mode === 'nlp' || mode === 'income';
if(isKeypad){
      if(kpEntryKind!==(mode==='income'?'income':'expense')){
        kpExpr='';kpCurrency=state.currency;nlpInput.value='';kpAccountUserPicked=false;
        document.getElementById('split-panel').classList.add('hidden');
        document.getElementById('split-amt-2').value='';
        state.pendingReceiptDataUrl=null;
      }
      kpEntryKind = mode === 'income' ? 'income' : 'expense';
      const accSel = document.getElementById('nlp-account');
      if (kpEntryKind === 'income') {
        kpIncomeType = 'salary';
        if (!nlpInput.value.trim()) nlpInput.value = 'Monthly Salary';
        if (accSel) accSel.innerHTML = accOptionsHtml(state.accounts[state.salaryAccount] ? state.salaryAccount : 'salary', false, false, true, true, false);
      } else {
        if (INCOME_TYPES.some((x) => x.name === nlpInput.value.trim())) nlpInput.value = '';
        if (accSel) accSel.innerHTML = accOptionsHtml(accSel.value || 'salary', false, false, true, true, true);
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
    if(mode!=='sms')document.getElementById('sms-textarea').value='';
    if (mode === 'cmd') renderCommandsList('');
  }

  function renderCommandsList(query) {
    const q = (query || '').toLowerCase().trim();
    const cmds = [
      { id: 'salary', title: 'Add Salary, Commission or Bonus', sub: 'Income', run: () => openQuickAdd('income') },
      { id: 'transfer', title: 'Record a transfer', sub: 'Between accounts, to family or to a card', run: () => openTransferSheet() },
      { id: 'dash', title: 'Customize Pulse Dashboard', sub: 'Reorder or hide home widgets', run: () => openDashboardCustomizerSheet() },
      { id: 'addAcc', title: 'Add an account', sub: 'Create bank, savings, or card', run: () => openAddAccountSheet() },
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

  // Nearest matching confirmed merchants vote for a category. Do not train on other people's records.
  function similarCategory(note) {
    const split=s=>new Set((s||'').toLowerCase().match(/[\p{L}]{3,}/gu)||[]);
    const words=split(note);
    if(!words.size)return '';
    const votes=new Map();
    for(const t of state.transactions.slice(0,500)){
      if(t.type!=='expense'||t.owner==='spouse'||!t.label)continue;
      const old=split(t.label);
      if(!old.size)continue;
      const score=[...words].filter(w=>old.has(w)).length/Math.sqrt(old.size*words.size);
      if(score>=.65)votes.set(t.category,(votes.get(t.category)||0)+score);
    }
    const [best,next]=[...votes].sort((a,b)=>b[1]-a[1]);
    return best&&best[1]>(next?.[1]||0)*1.5?best[0]:'';
  }

  function updateNlpPreview() {
    const hint=document.getElementById('apply-suggestion');
    hint.hidden=true;
    const raw=nlpInput.value.trim();
    if(!raw)return;
    const p=C.parseNaturalInput(raw,state);
    const category=document.getElementById('nlp-category');
    const wallet=document.getElementById('nlp-account');
    const useAmount=!kpExpr&&p.amountFloat>0;
    const predicted=kpEntryKind==='expense'&&(state.merchantRules?.[p.label.toLowerCase()]?.category||similarCategory(p.label)||p.category);
    const useCategory=predicted&&predicted!==category.value&&state.categories.some(k=>k.name===predicted&&!k.isSystem);
    const useWallet=p.accountExplicit&&!kpAccountUserPicked&&p.account!==wallet.value&&Array.from(wallet.options).some(o=>o.value===p.account);
    const parts=[];
    if(useAmount)parts.push((p.origCurrencyExplicit?p.origCurrency:kpCurrency)+' '+p.amountFloat);
    if(useCategory)parts.push(predicted);
    if(useWallet)parts.push(state.accounts[p.account].name);
    if(!parts.length)return;
    hint.hidden=false;
    hint.textContent='Use '+parts.join(' · ');
    hint.onclick=()=>{
      if(useAmount&&!kpExpr){kpExpr=String(p.amountFloat);if(p.origCurrencyExplicit)kpCurrency=p.origCurrency;}
      if(useCategory)category.value=predicted;
      if(useWallet)wallet.value=p.account;
      hint.hidden=true;
      renderKpCategoryStrip();refreshKpUI();
    };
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
    const finder=document.getElementById('settings-find');
    finder.addEventListener('input',()=>{
      const query=finder.value.trim().toLowerCase();
      let count=0;
      document.querySelectorAll('#settings-menu-home .settings-menu-card').forEach(group=>{
        let matches=0;
        group.querySelectorAll('.settings-row').forEach(row=>{
          const hit=row.textContent.toLowerCase().includes(query);
          row.classList.toggle('filtered-out',!hit);
          if(hit && !row.classList.contains('hidden')) matches++;
        });
        count+=matches;
        group.classList.toggle('filtered-out',!matches&&!!query);
        if(group.previousElementSibling?.classList.contains('settings-group-label')) group.previousElementSibling.classList.toggle('filtered-out',!matches&&!!query);
      });
      document.getElementById('settings-empty').hidden=count>0||!query;
    });

    document.querySelectorAll('[data-nav]').forEach((btn) => btn.addEventListener('click', () => {
      if (btn.dataset.nav === 'pulse') openPulsePage(null);
      if (btn.dataset.nav === 'settings') { openSettingsPage(null); finder.value=''; finder.dispatchEvent(new Event('input')); }
      if (btn.dataset.nav === 'wealth' && state.wealthSub !== 'zakat') openAssetPage(null);
      setActiveView(btn.dataset.nav);
      renderAll();
    }));
    document.querySelectorAll('[data-pulse-page]').forEach((btn) => btn.addEventListener('click', () => {
      openPulsePage(btn.dataset.pulsePage);
    }));
    const pBackBtn = document.getElementById('pulse-drilldown-back');
    if (pBackBtn) pBackBtn.addEventListener('click', () => window.__mizanAnimatedBack ? window.__mizanAnimatedBack() : openPulsePage(null));
    document.querySelectorAll('[data-asset-page]').forEach((btn) => btn.addEventListener('click', () => {
      openAssetPage(btn.dataset.assetPage);
    }));
    const wBackBtn = document.getElementById('wealth-drilldown-back');
    if (wBackBtn) wBackBtn.addEventListener('click', () => window.__mizanAnimatedBack ? window.__mizanAnimatedBack() : openAssetPage(null));
    document.querySelectorAll('[data-wealth-sub]').forEach((btn) => btn.addEventListener('click', () => { setWealthSub(btn.dataset.wealthSub); renderWealth(); persistState(); }));
    document.querySelectorAll('[data-settings-page]').forEach((btn) => btn.addEventListener('click', () => {
      setActiveView('settings');openSettingsPage(btn.dataset.settingsPage);renderAll();
    }));
    const sBackBtn = document.getElementById('settings-drilldown-back');
    if (sBackBtn) sBackBtn.addEventListener('click', () => window.__mizanAnimatedBack ? window.__mizanAnimatedBack() : returnFromSettings());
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
    document.getElementById('customize-pills-btn').onclick=()=>{setActiveView('settings');openSettingsPage('shortcuts');renderAll()};
    document.getElementById('edit-cats-shortcut').addEventListener('click', () => {
      setActiveView('settings');
      openSettingsPage(pulseMiddleTab === 'bills' ? 'bills' : 'categories');
      renderAll();
    });
    document.getElementById('pulse-view-all-bills').addEventListener('click', () => { setActiveView('accounts'); setAccSub('bills'); renderAll(); });
    document.getElementById('open-dashboard-customizer').addEventListener('click', openDashboardCustomizerSheet);

    // Period & Middle Focus Tabs
    document.getElementById('period-mode-select').addEventListener('change', (e) => {
      try { e.target.blur(); } catch (_) {} customRangeOpen = (e.target.value === 'custom'); state.periodMode = e.target.value; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('period-prev-btn').addEventListener('click', () => { state.cycleOffset -= 1; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('period-next-btn').addEventListener('click', () => { state.cycleOffset += 1; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('custom-start-date').addEventListener('change', (e) => { state.customStart = e.target.value; showAllActivity = false; renderPulse(); persistState(); });
    document.getElementById('custom-end-date').addEventListener('change', (e) => { state.customEnd = e.target.value; showAllActivity = false; renderPulse(); persistState(); });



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
    document.getElementById('tx-search-input').addEventListener('input', () => renderPulse(true));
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
document.getElementById('mode-transfer-btn').onclick=()=>{closeQuickAdd();openTransferSheet()};
    document.getElementById('add-custom-account-btn').addEventListener('click', openAddAccountSheet);
    document.getElementById('wallet-inspector-close').addEventListener('click', () => { if (window.__mizanAnimatedBack) { window.__mizanAnimatedBack(); } else { state.selectedWalletId = null; document.body.classList.remove('subpage-open'); renderAccounts(); } });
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

    document.getElementById('mobile-fab-add').addEventListener('click', () => openQuickAdd('nlp'));

    document.getElementById('close-quick-add').addEventListener('click', closeQuickAdd);
    quickModal.addEventListener('click', (e) => { if (e.target === quickModal) closeQuickAdd(); });
    document.getElementById('mode-nlp-btn').addEventListener('click', () => switchEntryMode('nlp'));
    const mIncBtn = document.getElementById('mode-inc-btn'); if (mIncBtn) mIncBtn.addEventListener('click', () => switchEntryMode('income'));
    document.getElementById('mode-sms-btn').addEventListener('click', () => switchEntryMode('sms'));
    const mCmdBtn = document.getElementById('mode-cmd-btn'); if (mCmdBtn) mCmdBtn.addEventListener('click', () => switchEntryMode('cmd'));
    document.getElementById('cmd-search-input').addEventListener('input', (e) => renderCommandsList(e.target.value));

    document.addEventListener('keydown', (e) => {
      const lockEl = document.getElementById('app-lock-overlay');
      const ledgerDlg = document.getElementById('ledger-lock');
      const isLocked = (lockEl && !lockEl.classList.contains('hidden')) || (ledgerDlg && ledgerDlg.open);
      if (isLocked) return;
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
      document.getElementById('apply-suggestion').hidden=true;kpAccountUserPicked = true;
      N.haptic('light');
      refreshKpUI();
    });
    document.querySelectorAll('[data-kp]').forEach((btn) => btn.addEventListener('click', () => {
      document.getElementById('apply-suggestion').hidden=true;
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
      const amountFloat = kpAmt;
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
      const cleanNote = rawNote && parsed.amountFloat!==kpAmt ? rawNote : (parsed.label || '');
      const finalLabel = cleanNote || (parsed.label && !/^quick expense$/i.test(parsed.label) ? parsed.label : '') || category;
      const splitOpen = !document.getElementById('split-panel').classList.contains('hidden');
      const split2Minor = C.toMinor(parseFloat(document.getElementById('split-amt-2').value) || 0, c);
      if(!Number.isSafeInteger(totalMinor)||totalMinor<=0)return showToast('Check the amount and currency',false);
      const receiptUrl = state.pendingReceiptDataUrl;

      if (kpEntryKind === 'income') {
        const incMeta = INCOME_TYPES.find((x) => x.id === kpIncomeType) || INCOME_TYPES[0];
        const incLabel = rawNote || incMeta.name || 'Income';
        if (kpIncomeType === 'salary') {
if(!isSalaryDebitAccount(account))return showToast('Choose the bank account that received your salary',false); state.salaryAmountMinor=totalMinor;
          state.salaryAccount = account;

        }
        logTransaction({ label: incLabel, amountMinor: totalMinor, category: 'Income', account, type: 'income', dateISO, splitNote: fxNote, receiptUrl });
        state.periodMode = 'cycle';
        state.cycleOffset = 0;
      } else {
        const spendChk = canSpendFromAccount(account, totalMinor);
        if (!spendChk.ok) { showToast(spendChk.reason, false); N.haptic('warning'); return; }
if(splitOpen&&!(split2Minor>0&&split2Minor<totalMinor))return showToast('The second amount must be above zero and below the total',false);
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
    document.getElementById('sms-inbox-home').addEventListener('click', showSmsInbox);

    document.getElementById('fill-sample-sms').addEventListener('click', () => {
      document.getElementById('sms-textarea').value = `QNB Alert: Purchase of ${state.currency} 142.50 at CARREFOUR DOHA using Credit Card.`;
    });
    document.getElementById('sms-log-btn').addEventListener('click', () => {
      const out = document.getElementById('sms-parse-result');
      const result = queueBankSms(document.getElementById('sms-textarea').value);
      if (result.error) { document.getElementById('sms-textarea').value=''; out.textContent = result.error; return; }
      document.getElementById('sms-textarea').value = ''; out.textContent = '';
      reviewSmsDraft(result.id);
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
      const cy = getActiveBillCycle();
      const cKey = getBillCycleKey(cy);
      state.bills.forEach((b) => {
        if (b.paidCycles && typeof b.paidCycles === 'object') delete b.paidCycles[cKey];
        if (!b.lastCycleKey || b.lastCycleKey === cKey) {
          b.paid = false;
          b.lastCycleKey = '';
          b.lastLoggedYM = '';
          b.lastTxId = '';
        }
        syncBillPaidFlag(b);
      });
      renderAll(); showToast(`Reset bills & subscriptions for ${cy.label}`, false);
    });

    // ICS export, Brokerage edit, Gold rate, Zakat controls
    document.getElementById('export-ics-btn').addEventListener('click', () => {
      if(!state.bills.length)return showToast('Add a bill first.',false);
      const tr=(en,ar)=>state.lang==='ar'?ar:en;
      openEditModal(tr('Calendar reminders','تذكيرات التقويم'),`
        <p>${tr('Download the next due date for each bill. Import the file into your calendar. Names and amounts are hidden by default.', 'نزّل الموعد القادم لكل فاتورة واستورد الملف في التقويم. الأسماء والمبالغ مخفية افتراضياً.')}</p>
        <label class="flex-row"><input type="checkbox" name="details" style="width:auto">${tr('Include names and amounts','تضمين الأسماء والمبالغ')}</label>
      `,fd=>{
        const content=C.billCalendar(state.bills.map(b=>({...b,amountMinor:getBillBaseMinor(b)})),C.todayISO(),state.currency,fd.get('details')==='on');
        const a=document.createElement('a');
        a.href=URL.createObjectURL(new Blob([content],{type:'text/calendar'}));
        a.download='mizan-bills.ics';a.click();
        setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      },tr('Download .ics','تنزيل .ics'));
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
      renderAll(); showToast(`Home currency set to ${rMeta.country} (${rMeta.code})`, false);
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
    const closeAppLock = () => { lockBuffer = ''; lockOverlay.classList.add('hidden'); setTimeout(maybeAutoOpenSmsReview, 0); };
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
          if (!(await C.verifyPin(cur, state.pinHash))) { showToast('Current PIN does not match', false); return false; }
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
      C.checkRestore(restored);
      if(!window.confirm(cardText('Replace current records with this backup?','استبدال السجلات الحالية بالنسخة الاحتياطية؟')))return false;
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
        if(!pass.trim())return showToast('Enter a passphrase to protect your backup.');
        const obj = await C.createBackupFileObject(state, pass);
        const jsonText = JSON.stringify(obj, null, 2);
        const ext = obj.encrypted ? '.mizan' : '.json';
        const prefix = provider === 'icloud' ? 'mizan-icloud-backup' : 'mizan-gdrive-backup';
        const filename = `${prefix}-${C.todayISO()}${ext}`;
        const nowStr = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });

        if (provider === 'icloud' && window.MizanNativeCloud?.backupToICloud) {
          await window.MizanNativeCloud.backupToICloud(jsonText, filename);
          state.icloudSyncedAt = nowStr; renderAll(); N.haptic('success');
          showToast('Saved to Documents on this device', false); return;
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
        showToast(`Download requested · ${filename}`, false);
      } catch (err) {
        if (err && err.name === 'AbortError') return;
        showToast(err.message || 'Backup failed', false);
      }
    };

    document.getElementById('download-offline-backup').addEventListener('click', async () => {
      try {
        const pass=document.getElementById('backup-passphrase').value;
        if(!pass.trim()&&!window.confirm('This file will contain readable financial records. Download without encryption?'))return;
        const obj = await C.createBackupFileObject(state, pass.trim()?pass:'');
        const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }));
        a.download = `mizan-backup-${C.todayISO()}${obj.encrypted ? '.mizan' : '.json'}`; a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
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
    document.getElementById('start-fresh-btn').addEventListener('click', () => { state = buildInitialState(state.currency, state.remitCurrency, true); openSettingsPage(null); setActiveView('pulse'); renderAll(); showToast('Workspace cleared — ready for your data!', false); });
    document.getElementById('reset-demo-btn').addEventListener('click', () => { state = buildInitialState(state.currency, state.remitCurrency, false); openSettingsPage(null); setActiveView('pulse'); renderAll(); showToast('Sample GCC expat data restored', false); });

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
      const openDialog = document.querySelector('dialog[open]');
      if (openDialog) {
        if (openDialog.id !== 'ledger-lock' && typeof openDialog.close === 'function') openDialog.close();
        return true;
      }
      if (quickModal.classList.contains('open')) { closeQuickAdd(); return true; }
      if (editModal.classList.contains('open')) { closeEditModal(); return true; }
      if (designModal.classList.contains('open')) { designModal.classList.remove('open'); syncModalBodyLock(); return true; }
      const rModal = document.getElementById('receipt-modal');
      if (rModal.classList.contains('open')) { rModal.classList.remove('open'); syncModalBodyLock(); return true; }
      if(state.activeView==='settings'&&activeSettingsPage){returnFromSettings();return true;}
      if (state.activeView !== 'pulse') { setActiveView('pulse'); renderAll(); return true; }
      return false;
    });

    const txFilterToggle = document.getElementById('tx-filter-toggle-btn');
    const txFilterBar = document.getElementById('tx-filter-bar');
    if (txFilterToggle && txFilterBar) {
      txFilterToggle.addEventListener('click', () => {
        const open = txFilterBar.classList.toggle('hidden');
        txFilterToggle.textContent = open
          ? (state.lang === 'ar' ? 'تصفية' : 'Filter')
          : (state.lang === 'ar' ? 'إخفاء' : 'Hide');
      });
    }
    const homeUpPlanBtn = document.getElementById('home-upcoming-plan-btn');
    if (homeUpPlanBtn) {
      homeUpPlanBtn.addEventListener('click', () => { setActiveView('settings'); openSettingsPage('bills'); renderAll(); });
    }
    const applyCustomBtn = document.getElementById('custom-range-apply-btn');
    if (applyCustomBtn) {
      applyCustomBtn.addEventListener('click', () => {
        customRangeOpen = false;
        showAllActivity = false;
        renderPulse();
        persistState();
      });
    }
    const periodLabelPill = document.getElementById('period-label-pill');
    if (periodLabelPill) {
      periodLabelPill.style.cursor = 'pointer';
      periodLabelPill.addEventListener('click', () => {
        if (state.periodMode === 'custom') {
          customRangeOpen = !customRangeOpen;
          renderPulse();
        }
      });
    }
    const accTransferBtn = document.getElementById('accounts-transfer-btn');
    if (accTransferBtn) {
      accTransferBtn.addEventListener('click', () => {
        if (typeof openTransferSheet === 'function') openTransferSheet();
      });
    }
    const aiToggle = document.getElementById('ai-coach-toggle');
    const aiPanel = document.getElementById('ai-chat-panel');
    if (aiToggle && aiPanel) {
      aiToggle.addEventListener('click', () => {
        const hidden = aiPanel.classList.toggle('hidden');
        aiToggle.textContent = hidden
          ? (state.lang === 'ar' ? 'اسأل الذكاء' : 'Ask AI')
          : (state.lang === 'ar' ? 'إخفاء' : 'Hide AI');
      });
    }
    document.querySelectorAll('.ai-q-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        const key = chip.getAttribute('data-ai-q') || chip.textContent;
        answerAiQuestion(key);
      });
    });
    const aiAskBtn = document.getElementById('ai-ask-btn');
    const aiAskInput = document.getElementById('ai-ask-input');
    if (aiAskBtn && aiAskInput) {
      const runAsk = () => {
        if (aiAskInput.value.trim()) answerAiQuestion(aiAskInput.value.trim());
      };
      aiAskBtn.addEventListener('click', runAsk);
      aiAskInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); runAsk(); } });
    }

    const sfAddBtn = document.getElementById('sf-add-btn');
    if (sfAddBtn) {
      sfAddBtn.addEventListener('click', () => {
        const name = (document.getElementById('sf-name-in')?.value || '').trim();
        const cap = parseFloat(document.getElementById('sf-cap-in')?.value || '0');
        const mo = parseFloat(document.getElementById('sf-monthly-in')?.value || '0');
        if (!name || !Number.isFinite(cap) || cap <= 0 || !Number.isFinite(mo) || mo <= 0) {
          showToast('Enter a bucket name, cap target, and monthly top-up.'); return;
        }
        const c = state.currency || 'QAR';
        const srcAcc = document.getElementById('sf-source-acc')?.value || 'salary';
        const holdAcc = document.getElementById('sf-hold-acc')?.value || 'savings';
        ensureSinkingFunds().push({ id: 'sf_' + Date.now(), name, savedMinor: 0, capMinor: C.toMinor(cap, c), monthlyMinor: C.toMinor(mo, c), sourceAccount: srcAcc, holdingAccount: holdAcc });
        document.getElementById('sf-name-in').value = '';
        document.getElementById('sf-cap-in').value = '';
        document.getElementById('sf-monthly-in').value = '';
        persistState(); renderSinkingFunds(); updateSettingsMenuMeta();
      });
    }
    const ruleAddBtn = document.getElementById('rule-add-btn');
    if (ruleAddBtn) {
      ruleAddBtn.addEventListener('click', () => {
        const kw = (document.getElementById('rule-kw-in')?.value || '').trim().toLowerCase();
        const cat = (document.getElementById('rule-cat-in')?.value || '').trim();
        if (!kw || !cat) { showToast('Enter both a merchant keyword and a category.'); return; }
        if (!state.customRules) state.customRules = {};
        state.customRules[kw] = cat;
        document.getElementById('rule-kw-in').value = '';
        document.getElementById('rule-cat-in').value = '';
        persistState(); renderRulesManager(); updateSettingsMenuMeta();
      });
    }
    initMizanAuthScreen();
    return { openAppLock };
  }




  // --- MIZAN REAL FIREBASE AUTHENTICATION & CLOUD SYNC ---
  const AUTH_STORE_KEY = 'mizan_auth_v1';
  const MIZAN_FIREBASE_CONFIG = {
    apiKey: "AIzaSyAxcONRDeTjZbJt4VCYkLqQe7bksNlXsbQ",
    authDomain: "mizan-wealth-1b7af.firebaseapp.com",
    projectId: "mizan-wealth-1b7af",
    storageBucket: "mizan-wealth-1b7af.firebasestorage.app",
    messagingSenderId: "841190984741",
    appId: "1:841190984741:web:ed080db189e7dc71a203cc"
  };

  let _fbApp = null;
  let _fbAuth = null;
  let _fbDb = null;

  function ensureFirebase() {
    if (_fbAuth) return { app: _fbApp, auth: _fbAuth, db: _fbDb };
    if (typeof window !== 'undefined' && window.firebase && typeof window.firebase.initializeApp === 'function') {
      try {
        _fbApp = window.firebase.apps && window.firebase.apps.length
          ? window.firebase.app()
          : window.firebase.initializeApp(MIZAN_FIREBASE_CONFIG);
        _fbAuth = window.firebase.auth ? window.firebase.auth() : null;
        _fbDb = window.firebase.firestore ? window.firebase.firestore() : null;
      } catch (_) {}
    }
    return { app: _fbApp, auth: _fbAuth, db: _fbDb };
  }

  function loadAuthStore() {
    try { return JSON.parse(localStorage.getItem(AUTH_STORE_KEY) || '{}') || {}; } catch (_) { return {}; }
  }
  function saveAuthStore(obj) {
    try { localStorage.setItem(AUTH_STORE_KEY, JSON.stringify(obj || {})); } catch (_) {}
  }

  function friendlyFirebaseError(err) {
    const code = (err && err.code) ? String(err.code) : '';
    const msg = (err && err.message) ? String(err.message) : '';
    if (code.includes('email-already-in-use') || msg.includes('EMAIL_EXISTS')) return 'An account with this email already exists. Switch to Sign in.';
    if (code.includes('user-not-found') || code.includes('wrong-password') || code.includes('invalid-credential') || msg.includes('INVALID_LOGIN_CREDENTIALS') || msg.includes('INVALID_PASSWORD') || msg.includes('EMAIL_NOT_FOUND')) return 'Incorrect email or password. Try again or tap Forgot password?';
    if (code.includes('weak-password') || msg.includes('WEAK_PASSWORD')) return 'Password must be at least 6 characters.';
    if (code.includes('invalid-email') || msg.includes('INVALID_EMAIL')) return 'Please enter a valid email address.';
    if (code.includes('too-many-requests') || msg.includes('TOO_MANY_ATTEMPTS')) return 'Too many attempts. Please wait a minute and try again.';
    if (code.includes('popup-closed-by-user') || code.includes('cancelled-popup-request')) return 'Sign-in window was closed before completing.';
    if (code.includes('unauthorized-domain')) return 'This preview domain is not yet authorized for Google popups. Use Email Sign-In here, or open the installed app on your phone.';
    if (code.includes('network-request-failed')) return 'No internet connection. Check your connection and try again.';
    return msg.replace(/^Firebase:\s*/i, '').replace(/\s*\(auth\/[^)]+\)\.?$/i, '') || 'Could not complete sign-in. Please try again.';
  }

  // REST fallback for Email/Password/Reset when Firebase JS SDK hasn't loaded
  async function fbRestAuth(endpoint, payload) {
    const res = await fetch(`https://identitytoolkit.googleapis.com/v1/${endpoint}?key=${encodeURIComponent(MIZAN_FIREBASE_CONFIG.apiKey)}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    const data = await res.json();
    if (!res.ok) {
      const errMsg = (data && data.error && data.error.message) || 'AUTH_FAILED';
      throw new Error(errMsg);
    }
    return data;
  }

  let _cloudSyncTimer = null;
  function scheduleCloudSync() {
    const store = loadAuthStore();
    if (!store.session || !store.session.cloud || !store.session.userId) return;
    clearTimeout(_cloudSyncTimer);
    _cloudSyncTimer = setTimeout(() => { pushCloudState(true); }, 2500);
  }

  async function pushCloudState(silent = true) {
    const { auth, db } = ensureFirebase();
    const user = auth && auth.currentUser;
    if (!user || !db) return false;
    try {
      const payloadStr = typeof ledgerJSON === 'function' ? ledgerJSON() : JSON.stringify(state);
      await db.collection('users').doc(user.uid).collection('mizan').doc('ledger').set({
        payload: payloadStr,
        updatedAt: Date.now()
      }, { merge: true });
      const store = loadAuthStore();
      if (store.session) { store.session.lastSyncedAt = Date.now(); saveAuthStore(store); }
      renderAccountSettingsPage();
      if (!silent) showToast('Synced to Cloud', false);
      return true;
    } catch (err) {
      if (!silent) showToast('Cloud backup needs Firestore Rules enabled in Firebase Console.', true);
      return false;
    }
  }

  async function pullCloudState(silent = true) {
    const { auth, db } = ensureFirebase();
    const user = auth && auth.currentUser;
    if (!user || !db) return false;
    try {
      const snap = await db.collection('users').doc(user.uid).collection('mizan').doc('ledger').get();
      if (snap && snap.exists) {
        const d = snap.data();
        if (d && d.payload) {
          const remote = JSON.parse(d.payload);
          if (remote && typeof remote === 'object' && (remote.accounts || remote.transactions)) {
            Object.assign(state, C.normalizeState ? C.normalizeState(remote) : remote);
            persistState();
            renderAll();
            const store = loadAuthStore();
            if (store.session) { store.session.lastSyncedAt = Date.now(); saveAuthStore(store); }
            renderAccountSettingsPage();
            if (!silent) showToast('Synced your cloud data', false);
            return true;
          }
        }
      } else {
        await pushCloudState(true);
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  function updateAuthSettingsMeta() {
    const sub = document.getElementById('menu-sub-auth');
    if (!sub) return;
    const store = loadAuthStore();
    if (store.session && store.session.cloud && store.session.email) {
      sub.textContent = `${store.session.email} • Signed in`;
    } else if (store.session && store.session.mode === 'guest') {
      sub.textContent = 'Guest mode • Tap to sign in or create account';
    } else {
      sub.textContent = 'Sign in with Google or Email';
    }
  }

  function renderAccountSettingsPage() {
    const store = loadAuthStore();
    const avatarEl = document.getElementById('acc-auth-avatar');
    const titleEl = document.getElementById('acc-auth-status-title');
    const subEl = document.getElementById('acc-auth-status-sub');
    const badgeEl = document.getElementById('acc-cloud-badge');
    const livePill = document.getElementById('acc-sync-live-pill');
    const syncMeta = document.getElementById('acc-sync-meta');
    const openBtn = document.getElementById('acc-open-auth-btn');
    const syncBtn = document.getElementById('acc-sync-now-btn');
    const pullBtn = document.getElementById('acc-pull-now-btn');
    const resetRow = document.getElementById('acc-reset-pass-row');
    const signOutBtn = document.getElementById('acc-signout-btn');
    const stTx = document.getElementById('acc-stat-tx');
    const stAccs = document.getElementById('acc-stat-accs');
    const stAssets = document.getElementById('acc-stat-assets');
    const sess = store.session;

    const txCount = Array.isArray(state.transactions) ? state.transactions.length : 0;
    const accCount = Object.keys(state.accounts || {}).length;
    const assetCount = (state.holdings ? state.holdings.length : 0) + (state.gold ? state.gold.length : 0) + (state.otherAssets ? state.otherAssets.length : 0);
    if (stTx) stTx.textContent = String(txCount);
    if (stAccs) stAccs.textContent = String(accCount);
    if (stAssets) stAssets.textContent = String(assetCount);

    const isCloud = Boolean(sess && sess.cloud);
    if (avatarEl) {
      const nm = (sess && (sess.name || sess.email)) || 'MW';
      const parts = nm.replace(/@.*/, '').split(/[\s._-]+/).filter(Boolean);
      avatarEl.textContent = parts.length >= 2 ? (parts[0][0] + parts[1][0]).toUpperCase() : nm.slice(0, 2).toUpperCase();
    }
    if (titleEl && subEl && badgeEl) {
      if (isCloud) {
        titleEl.textContent = sess.name || sess.email || 'Mizan Account';
        subEl.textContent = `${sess.email || ''} • Signed in via ${sess.provider === 'google' ? 'Google' : 'Email'}`;
        badgeEl.textContent = sess.provider === 'google' ? 'Google' : 'Email';
        badgeEl.style.background = 'var(--accent-soft)';
        badgeEl.style.color = 'var(--accent-bright)';
      } else {
        titleEl.textContent = 'Guest Mode';
        subEl.textContent = 'Your data stays private on this device. Sign in to sync across devices.';
        badgeEl.textContent = 'On-Device';
        badgeEl.style.background = '';
        badgeEl.style.color = '';
      }
    }
    if (livePill) livePill.classList.toggle('hidden', !isCloud);
    if (syncMeta) {
      syncMeta.textContent = (sess && sess.lastSyncedAt)
        ? `Cloud Synced · ${new Date(sess.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
        : 'Cloud Sync Active';
    }
    if (openBtn) openBtn.classList.toggle('hidden', isCloud);
    if (syncBtn) syncBtn.classList.toggle('hidden', !isCloud);
    if (pullBtn) pullBtn.classList.toggle('hidden', !isCloud);
    if (resetRow) resetRow.classList.toggle('hidden', !(isCloud && sess.provider !== 'google' && sess.email));
    if (signOutBtn) signOutBtn.classList.toggle('hidden', !isCloud);

    // Also keep Backups -> Cloud tab in sync
    const bkTitle = document.getElementById('bk-cloud-title');
    const bkSub = document.getElementById('bk-cloud-sub');
    const bkChip = document.getElementById('bk-cloud-chip');
    const bkSignIn = document.getElementById('bk-cloud-signin-btn');
    const bkPush = document.getElementById('bk-cloud-push-btn');
    const bkPull = document.getElementById('bk-cloud-pull-btn');
    if (bkTitle && bkSub && bkChip) {
      if (isCloud) {
        bkTitle.textContent = sess.email || 'Cloud Account';
        bkSub.textContent = sess.lastSyncedAt
          ? `Last cloud backup: ${new Date(sess.lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} • ${txCount} entries`
          : `Automatic cloud sync enabled • ${txCount} entries`;
        bkChip.textContent = 'Synced';
      } else {
        bkTitle.textContent = 'Not Signed In';
        bkSub.textContent = 'Sign in with Email or Google to enable automatic cloud backup.';
        bkChip.textContent = 'Off';
      }
    }
    if (bkSignIn) bkSignIn.classList.toggle('hidden', isCloud);
    if (bkPush) bkPush.disabled = !isCloud;
    if (bkPull) bkPull.disabled = !isCloud;
  }

  function initMizanAuthScreen() {
    const screen = document.getElementById('mizan-auth-screen');
    if (!screen) return;
    const tabIn = document.getElementById('auth-tab-signin');
    const tabUp = document.getElementById('auth-tab-signup');
    const nameField = document.getElementById('auth-name-field');
    const nameIn = document.getElementById('auth-name-in');
    const emailIn = document.getElementById('auth-email-in');
    const passIn = document.getElementById('auth-pass-in');
    const forgotBtn = document.getElementById('auth-forgot-btn');
    const eyeBtn = document.getElementById('auth-eye-btn');
    const feedback = document.getElementById('auth-feedback');
    const submitBtn = document.getElementById('auth-submit-btn');
    const form = document.getElementById('mizan-auth-form');
    const appleBtn = document.getElementById('auth-apple-btn');
    const googleBtn = document.getElementById('auth-google-btn');
    const guestBtn = document.getElementById('auth-guest-btn');
    let authMode = 'signin';

    const setFeedback = (msg, isInfo = false) => {
      if (!feedback) return;
      if (!msg) { feedback.classList.add('hidden'); feedback.textContent = ''; return; }
      feedback.textContent = msg;
      feedback.classList.toggle('is-info', isInfo);
      feedback.classList.remove('hidden');
      if (!isInfo && typeof shakeCard === 'function') shakeCard();
    };

    const segWrap = screen.querySelector('.mizan-auth-seg');
    const strengthWrap = document.getElementById('auth-strength-wrap');
    const strengthBars = document.getElementById('auth-strength-bars');
    const strengthText = document.getElementById('auth-strength-text');
    const authCard = document.getElementById('mizan-auth-card');
    const submitLabelEl = submitBtn ? (submitBtn.querySelector('.mw-submit-label') || submitBtn) : null;
    const authLangBtn = document.getElementById('auth-lang-toggle');

    const getAuthLang = () => (state && state.lang === 'ar') ? 'ar' : 'en';
    const applyAuthLocale = () => {
      const ar = getAuthLang() === 'ar';
      screen.dir = ar ? 'rtl' : 'ltr';
      const setTxt = (id, en, arStr) => { const el = document.getElementById(id); if (el) el.textContent = ar ? arStr : en; };
      if (authLangBtn) authLangBtn.textContent = ar ? 'English' : 'العربية';
      setTxt('auth-eyebrow-txt', 'PRIVATE WEALTH VAULT', 'خزنة الثروة الخاصة');
      setTxt('auth-subtitle-txt', 'Salary-cycle clarity & net worth, in balance.', 'وضوح دورة الراتب وصافي الثروة بتوازن.');
      setTxt('auth-tab-signin', 'Sign in', 'تسجيل الدخول');
      setTxt('auth-tab-signup', 'Create account', 'إنشاء حساب');
      setTxt('auth-name-lbl', 'Full name', 'الاسم الكامل');
      setTxt('auth-email-lbl', 'Email', 'البريد الإلكتروني');
      setTxt('auth-pass-lbl', 'Password', 'كلمة المرور');
      setTxt('auth-forgot-btn', 'Forgot password?', 'نسيت كلمة المرور؟');
      setTxt('auth-divider-txt', 'or continue with', 'أو المتابعة عبر');
      setTxt('auth-guest-txt', 'Continue without an account', 'المتابعة بدون حساب');
      setTxt('auth-trust-txt', 'End-to-end private · Face ID & encrypted cloud sync', 'خصوصية تامة · Face ID ومزامنة سحابية مشفرة');
      if (submitLabelEl && (!submitBtn || !submitBtn.disabled)) {
        submitLabelEl.textContent = authMode === 'signup' ? (ar ? 'إنشاء حساب' : 'Create account') : (ar ? 'تسجيل الدخول' : 'Sign in');
      }
    };
    if (authLangBtn) {
      authLangBtn.onclick = () => {
        N.haptic('light');
        state.lang = getAuthLang() === 'ar' ? 'en' : 'ar';
        persistState();
        applyAuthLocale();
        renderAll();
      };
    }

    const updatePassStrength = () => {
      if (!passIn || !strengthBars || !strengthText) return;
      const v = passIn.value || '';
      let score = 0;
      if (v.length >= 6) score++;
      if (v.length >= 8) score++;
      if (/[0-9]/.test(v)) score++;
      if (/[^A-Za-z0-9]/.test(v) || (/[A-Z]/.test(v) && /[a-z]/.test(v))) score++;
      strengthBars.setAttribute('data-lvl', String(v.length ? Math.max(1, score) : 0));
      const ar = getAuthLang() === 'ar';
      const labels = ar
        ? ['استخدم 8 أحرف على الأقل مع رقم', 'كلمة مرور ضعيفة', 'متوسطة — أضف رقماً أو رمزاً', 'قوية ومناسبة', 'قوية جداً ومشفرة']
        : ['Use 8+ characters with a number', 'Weak password', 'Fair — add a number or symbol', 'Strong password', 'Excellent vault-grade password'];
      strengthText.textContent = labels[v.length ? Math.max(1, score) : 0];
    };
    if (passIn) passIn.addEventListener('input', updatePassStrength);

    const shakeCard = () => {
      if (!authCard) return;
      authCard.classList.remove('mw-shake');
      void authCard.offsetWidth;
      authCard.classList.add('mw-shake');
    };

    const setBusy = (busy, label) => {
      const ar = getAuthLang() === 'ar';
      if (submitBtn) {
        submitBtn.disabled = busy;
        if (submitLabelEl) {
          submitLabelEl.textContent = busy ? (label || (ar ? 'يرجى الانتظار...' : 'Please wait...')) : (authMode === 'signup' ? (ar ? 'إنشاء حساب' : 'Create account') : (ar ? 'تسجيل الدخول' : 'Sign in'));
        }
      }
      if (googleBtn) googleBtn.disabled = busy;
    };

    const setMode = (mode) => {
      authMode = mode;
      const isUp = mode === 'signup';
      const ar = getAuthLang() === 'ar';
      if (segWrap) segWrap.classList.toggle('is-signup', isUp);
      if (tabIn) { tabIn.classList.toggle('active', !isUp); tabIn.setAttribute('aria-selected', String(!isUp)); }
      if (tabUp) { tabUp.classList.toggle('active', isUp); tabUp.setAttribute('aria-selected', String(isUp)); }
      if (nameField) nameField.classList.toggle('open', isUp);
      if (strengthWrap) strengthWrap.classList.toggle('open', isUp);
      if (forgotBtn) forgotBtn.classList.toggle('hidden', isUp);
      if (submitLabelEl) submitLabelEl.textContent = isUp ? (ar ? 'إنشاء حساب' : 'Create account') : (ar ? 'تسجيل الدخول' : 'Sign in');
      if (passIn) passIn.setAttribute('autocomplete', isUp ? 'new-password' : 'current-password');
      if (isUp) updatePassStrength();
      setFeedback('');
    };
    applyAuthLocale();

    const cancelBtn = document.getElementById('auth-cancel-btn');
    const openAuth = (allowCancel = false) => {
      setFeedback('');
      if (cancelBtn) cancelBtn.classList.toggle('hidden', !allowCancel);
      screen.classList.remove('hidden', 'auth-leaving');
      screen.classList.remove('auth-entering');
      void screen.offsetWidth;
      screen.classList.add('auth-entering');
      document.body.style.overflow = 'hidden';
    };
    const closeAuth = () => {
      if (screen.classList.contains('hidden')) return;
      screen.classList.remove('auth-entering');
      screen.classList.add('auth-leaving');
      setTimeout(() => {
        screen.classList.add('hidden');
        screen.classList.remove('auth-leaving');
        document.body.style.overflow = '';
        updateAuthSettingsMeta();
        renderAccountSettingsPage();
      }, 270);
    };
    if (cancelBtn) cancelBtn.onclick = () => closeAuth();

    const saveCloudSession = (user, providerHint) => {
      const store = loadAuthStore();
      const email = user.email || '';
      const name = user.displayName || (email ? email.split('@')[0] : 'Mizan User');
      const prov = providerHint || ((user.providerData && user.providerData[0] && user.providerData[0].providerId === 'google.com') ? 'google' : 'email');
      store.session = {
        mode: 'cloud',
        cloud: true,
        provider: prov,
        userId: user.uid || user.localId || '',
        email,
        name,
        at: Date.now()
      };
      saveAuthStore(store);
      closeAuth();
      return store.session;
    };

    // Listen for Firebase Auth state & redirect results once SDK is ready
    const isHttpOrigin = () => /^https?:$/.test(window.location.protocol);
    const attachFirebaseListeners = () => {
      const { auth } = ensureFirebase();
      if (!auth) return false;
      if (isHttpOrigin()) {
        auth.getRedirectResult().then((res) => {
          if (res && res.user) {
            const sess = saveCloudSession(res.user, 'google');
            showToast(`Signed in as ${sess.email || sess.name}`, false);
            pullCloudState(true);
          }
        }).catch((err) => {
          if (err && err.code && err.code !== 'auth/operation-not-supported-in-this-environment') {
            setFeedback(friendlyFirebaseError(err));
          }
        });
      }
      try {
        auth.onAuthStateChanged((user) => {
          if (user) {
            saveCloudSession(user);
            pullCloudState(true);
          }
        });
      } catch (_) {}
      return true;
    };
    if (!attachFirebaseListeners()) {
      window.addEventListener('load', () => { attachFirebaseListeners(); }, { once: true });
    }

    if (tabIn) tabIn.onclick = () => setMode('signin');
    if (tabUp) tabUp.onclick = () => setMode('signup');
    if (eyeBtn && passIn) {
      eyeBtn.onclick = () => {
        const show = passIn.type === 'password';
        passIn.type = show ? 'text' : 'password';
        eyeBtn.setAttribute('aria-label', show ? 'Hide password' : 'Show password');
      };
    }

    if (googleBtn) {
      googleBtn.onclick = async () => {
        setFeedback('');
        const nativeFbAuth = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
        const isNativeCap = Boolean(window.Capacitor && typeof window.Capacitor.isNativePlatform === 'function' && window.Capacitor.isNativePlatform());

        // 1. Native iOS / Android Google Sign-In via @capacitor-firebase/authentication
        if (nativeFbAuth && typeof nativeFbAuth.signInWithGoogle === 'function') {
          try {
            setBusy(true, 'Connecting to Google...');
            const res = await nativeFbAuth.signInWithGoogle();
            const { auth } = ensureFirebase();
            if (auth && window.firebase && window.firebase.auth && res && res.credential && res.credential.idToken) {
              try {
                const cred = window.firebase.auth.GoogleAuthProvider.credential(res.credential.idToken, res.credential.accessToken || null);
                await auth.signInWithCredential(cred);
              } catch (_) {}
            }
            setBusy(false);
            if (res && res.user) {
              const sess = saveCloudSession({
                uid: res.user.uid,
                email: res.user.email,
                displayName: res.user.displayName
              }, 'google');
              showToast(`Signed in as ${sess.email || sess.name}`, false);
              pullCloudState(true);
              return;
            }
          } catch (err) {
            setBusy(false);
            const em = String((err && err.message) || '');
            if (/cancel/i.test(em)) {
              setFeedback('Google Sign-In was canceled.', true);
            } else {
              setFeedback(friendlyFirebaseError(err));
            }
            return;
          }
        }

        // 1b. Android APK Google Sign-In via system browser bridge
        if (window.MizanAndroid && typeof window.MizanAndroid.startGoogleSignIn === 'function') {
          setBusy(true, 'Complete sign-in in your browser...');
          let settled = false;
          const resetIfCanceled = () => {
            if (!settled && document.visibilityState === 'visible') {
              setTimeout(() => {
                if (!settled) setBusy(false);
              }, 1500);
            }
          };
          document.addEventListener('visibilitychange', resetIfCanceled);
          window.__onAndroidGoogleAuth = async (payload) => {
            settled = true;
            document.removeEventListener('visibilitychange', resetIfCanceled);
            try {
              if (!payload || payload.error) {
                setBusy(false);
                setFeedback(payload && payload.error ? String(payload.error) : 'Google Sign-In was canceled.', true);
                return;
              }
              const { auth } = ensureFirebase();
              let userObj = payload;
              if (auth && window.firebase && window.firebase.auth && (payload.idToken || payload.accessToken)) {
                const cred = window.firebase.auth.GoogleAuthProvider.credential(
                  payload.idToken || null,
                  payload.accessToken || null
                );
                const res = await auth.signInWithCredential(cred);
                if (res && res.user) userObj = res.user;
              }
              setBusy(false);
              const sess = saveCloudSession({
                uid: userObj.uid,
                email: userObj.email,
                displayName: userObj.displayName
              }, 'google');
              showToast(`Signed in as ${sess.email || sess.name}`, false);
              pullCloudState(true);
            } catch (err) {
              setBusy(false);
              setFeedback(friendlyFirebaseError(err));
            }
          };
          try {
            window.MizanAndroid.startGoogleSignIn();
          } catch (err) {
            settled = true;
            document.removeEventListener('visibilitychange', resetIfCanceled);
            setBusy(false);
            setFeedback('Could not open browser for Google Sign-In. Please try Email Sign-In below.', true);
          }
          return;
        }

        if (isNativeCap) {
          setFeedback('Please rebuild the app with the latest ZIP to activate native Google Sign-In on iPhone, or use Email Sign-In below.', true);
          return;
        }

        // 2. Web / Desktop Google Sign-In via Firebase JS SDK
        if (!isHttpOrigin()) {
          setFeedback('Google Sign-In works in the installed iPhone app or live web link. You can test Email Sign-In or Continue without an account here in preview.', true);
          return;
        }
        const { auth } = ensureFirebase();
        if (!auth || !window.firebase || !window.firebase.auth) {
          setFeedback('Google Sign-In is still loading. Please try again in a moment, or sign in with Email below.', true);
          return;
        }
        try {
          setBusy(true, 'Connecting to Google...');
          const provider = new window.firebase.auth.GoogleAuthProvider();
          provider.setCustomParameters({ prompt: 'select_account' });
          const res = await auth.signInWithPopup(provider);
          setBusy(false);
          if (res && res.user) {
            const sess = saveCloudSession(res.user, 'google');
            showToast(`Signed in as ${sess.email || sess.name}`, false);
            pullCloudState(true);
          }
        } catch (err) {
          setBusy(false);
          if (err && (err.code === 'auth/popup-blocked' || err.code === 'auth/operation-not-supported-in-this-environment')) {
            try {
              const provider = new window.firebase.auth.GoogleAuthProvider();
              await auth.signInWithRedirect(provider);
              return;
            } catch (e2) {
              setFeedback(friendlyFirebaseError(e2));
              return;
            }
          }
          setFeedback(friendlyFirebaseError(err));
        }
      };
    }

    if (appleBtn) {
      appleBtn.onclick = () => {
        setFeedback('Sign in with Apple activates when published with an Apple Developer account. Use Continue with Google or Email below.', true);
      };
    }

    if (forgotBtn) {
      forgotBtn.onclick = async () => {
        const em = (emailIn?.value || '').trim().toLowerCase();
        if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) {
          setFeedback('Enter your email address above first, then tap Forgot password?');
          return;
        }
        try {
          setBusy(true, 'Sending reset email...');
          await fbRestAuth('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: em });
          setBusy(false);
          setFeedback(`Password reset email sent to ${em}. Check your inbox (and spam folder).`, true);
        } catch (err) {
          setBusy(false);
          setFeedback(friendlyFirebaseError(err));
        }
      };
    }

    if (guestBtn) {
      guestBtn.onclick = () => {
        const store = loadAuthStore();
        store.session = { mode: 'guest', cloud: false, at: Date.now() };
        saveAuthStore(store);
        closeAuth();
      };
    }

    if (form) {
      form.onsubmit = async (e) => {
        e.preventDefault();
        const email = (emailIn?.value || '').trim().toLowerCase();
        const pass = passIn?.value || '';
        const fullName = (nameIn?.value || '').trim();
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setFeedback('Please enter a valid email address.');
          return;
        }
        if (pass.length < 6) {
          setFeedback('Password must be at least 6 characters.');
          return;
        }
        setFeedback('');
        const { auth } = ensureFirebase();
        try {
          if (authMode === 'signup') {
            setBusy(true, 'Creating account...');
            if (auth && isHttpOrigin()) {
              const cred = await auth.createUserWithEmailAndPassword(email, pass);
              if (fullName && cred.user && cred.user.updateProfile) {
                try { await cred.user.updateProfile({ displayName: fullName }); } catch (_) {}
              }
              const sess = saveCloudSession(cred.user, 'email');
              setBusy(false);
              showToast(`Welcome to Mizan, ${fullName || sess.name}!`, false);
              pushCloudState(true);
            } else {
              const data = await fbRestAuth('accounts:signUp', { email, password: pass, returnSecureToken: true });
              const sess = saveCloudSession({ uid: data.localId, email: data.email, displayName: fullName || email.split('@')[0] }, 'email');
              setBusy(false);
              showToast(`Welcome to Mizan, ${sess.name}!`, false);
            }
          } else {
            setBusy(true, 'Signing in...');
            if (auth && isHttpOrigin()) {
              const cred = await auth.signInWithEmailAndPassword(email, pass);
              const sess = saveCloudSession(cred.user, 'email');
              setBusy(false);
              showToast(`Signed in as ${sess.email}`, false);
              pullCloudState(true);
            } else {
              const data = await fbRestAuth('accounts:signInWithPassword', { email, password: pass, returnSecureToken: true });
              const sess = saveCloudSession({ uid: data.localId, email: data.email, displayName: data.displayName || email.split('@')[0] }, 'email');
              setBusy(false);
              showToast(`Signed in as ${sess.email}`, false);
            }
          }
        } catch (err) {
          setBusy(false);
          setFeedback(friendlyFirebaseError(err));
        }
      };
    }

    // Wire clean Settings -> Account & Sign In buttons
    const openAuthBtn = document.getElementById('acc-open-auth-btn');
    if (openAuthBtn) openAuthBtn.onclick = () => openAuth(true);

    const switchRow = document.getElementById('acc-switch-row');
    if (switchRow) switchRow.onclick = () => openAuth(true);

    const appLockRow = document.getElementById('acc-applock-row');
    if (appLockRow) appLockRow.onclick = () => openSettingsPage('lock');

    const syncNowBtn = document.getElementById('acc-sync-now-btn');
    if (syncNowBtn) syncNowBtn.onclick = async () => { await pushCloudState(false); };

    const pullNowBtn = document.getElementById('acc-pull-now-btn');
    if (pullNowBtn) pullNowBtn.onclick = async () => { await pullCloudState(false); };

    const resetPassRow = document.getElementById('acc-reset-pass-row');
    if (resetPassRow) {
      resetPassRow.onclick = async () => {
        const sess = loadAuthStore().session;
        if (!sess || !sess.email) return;
        try {
          await fbRestAuth('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: sess.email });
          showToast(`Reset link sent to ${sess.email}. Please check Inbox and Spam/Junk.`, false);
        } catch (err) {
          showToast(friendlyFirebaseError(err), true);
        }
      };
    }

    // Wire Revamped Backups 3-Tab Switcher (Cloud | Export | Restore)
    const bkTabs = document.getElementById('backup-logical-tabs');
    if (bkTabs) {
      bkTabs.querySelectorAll('[data-bktab]').forEach((btn) => {
        btn.onclick = () => {
          const tab = btn.dataset.bktab;
          bkTabs.querySelectorAll('[data-bktab]').forEach((b) => {
            const act = b.dataset.bktab === tab;
            b.classList.toggle('active', act);
            b.setAttribute('aria-selected', String(act));
          });
          ['cloud', 'export', 'restore'].forEach((k) => {
            const p = document.getElementById(`bk-pane-${k}`);
            if (p) p.classList.toggle('hidden', k !== tab);
          });
          if (tab === 'cloud') renderAccountSettingsPage();
        };
      });
    }
    const bkPushBtn = document.getElementById('bk-cloud-push-btn');
    if (bkPushBtn) bkPushBtn.onclick = async () => { await pushCloudState(false); };
    const bkPullBtn = document.getElementById('bk-cloud-pull-btn');
    if (bkPullBtn) bkPullBtn.onclick = async () => { await pullCloudState(false); };
    const bkSignInBtn = document.getElementById('bk-cloud-signin-btn');
    if (bkSignInBtn) bkSignInBtn.onclick = () => openSettingsPage('account');
    const bkRestorePass = document.getElementById('bk-restore-pass');
    const bkExportPass = document.getElementById('backup-passphrase');
    if (bkRestorePass && bkExportPass) {
      bkRestorePass.addEventListener('input', () => { bkExportPass.value = bkRestorePass.value; });
    }
    const bkCopyJson = document.getElementById('bk-copy-json-btn');
    if (bkCopyJson) {
      bkCopyJson.onclick = async () => {
        try {
          const txt = typeof ledgerJSON === 'function' ? ledgerJSON() : JSON.stringify(state);
          await navigator.clipboard.writeText(txt);
          showToast('Backup JSON copied to clipboard', false);
        } catch (_) {
          showToast('Could not copy automatically — use Download File instead.', true);
        }
      };
    }

    const signOutBtn = document.getElementById('acc-signout-btn');
    if (signOutBtn) {
      signOutBtn.onclick = async () => {
        const store = loadAuthStore();
        const wasGoogle = Boolean(store && store.session && store.session.provider === 'google');
        if (wasGoogle) {
          const nativeFbAuth = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
          if (nativeFbAuth && typeof nativeFbAuth.signOut === 'function') {
            try { await nativeFbAuth.signOut(); } catch (_) {}
          }
        }
        try {
          const { auth } = ensureFirebase();
          if (auth && isHttpOrigin()) await auth.signOut();
        } catch (_) {}
        store.session = null;
        saveAuthStore(store);
        updateAuthSettingsMeta();
        renderAccountSettingsPage();
        showToast('Signed out', false);
        openAuth(true);
      };
    }

    updateAuthSettingsMeta();
    renderAccountSettingsPage();
    const initStore = loadAuthStore();
    if (!initStore.session) {
      openAuth();
    }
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
      const cfPill = document.getElementById('cashflow-hover-pill');
      if (pill) {
        const activeSlice = activeCatFilter ? slices.find((s) => s.cat === activeCatFilter) : null;
        pill.textContent = activeSlice
          ? `${activeSlice.cat}: ${C.formatMoney(activeSlice.amt, c)} (${activeSlice.pct}%)`
          : 'Tap slice to inspect';
      }
      if (cfPill) cfPill.textContent = 'Income • Spent • Saved';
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
      const inc = txs.filter((t) => t.type === 'income' && isSalaryDebitAccount(t.account)).reduce((s, t) => s + t.amountMinor, 0);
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
    const history=state.transactions.filter(t=>(state.householdJoint||t.owner!=='spouse') && t.dateISO<=C.todayISO() && (t.type==='income'||isSalaryCycleSpend(t)));
    for (let off = 0; off >= -5; off--) {
      const b = C.getCycleBounds(off,state.paydayDay,state.weekendRule);
      if (!history.some(t=>t.dateISO<=b.endISO)) break;
      pts.unshift({ label:b.shortMonth, val:running });
      for(const t of history) if(inRange(t.dateISO,b)) running += t.type==='income' ? -t.amountMinor : t.amountMinor;
    }
    if(pts.length<2){
      if(deltaEl) deltaEl.textContent='';
      el.innerHTML='<p class="text-muted text-xs">Your trend will appear once there is activity from a previous pay period.</p>';
      return;
    }
    const first=pts[0].val;
    const pctDiff=first>0 ? Math.round((nwNow-first)*100/first) : null;
    if(deltaEl) deltaEl.textContent=(pctDiff===null?'':(pctDiff>=0?'+':'')+pctDiff+'% · ')+pts.length+' cycles';
    const low=Math.min(...pts.map(p=>p.val)),high=Math.max(...pts.map(p=>p.val));
    const padding=Math.max(1,(high-low)*.12);
    const minV=low-padding,maxV=high+padding;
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
            <stop offset="0%" stop-color="var(--accent-bright)" stop-opacity="0.38" />
            <stop offset="100%" stop-color="var(--accent-bright)" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        <path d="${areaPath}" fill="url(#nwGrad)" />
        <path d="${linePath}" fill="none" stroke="var(--accent-bright)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
        ${coords.map((p) => `<g class="chart-svg-hit nw-pt" data-nwtip="${escapeHtml(p.label + ': ' + C.formatMoney(p.val, c))}">
          <circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="var(--accent-bright)" stroke="var(--bg-card)" stroke-width="2" />
          <text x="${p.x.toFixed(1)}" y="${H - 7}" text-anchor="middle" fill="var(--text-muted)" font-size="16">${escapeHtml(p.label)}</text>
        </g>`).join('')}
      </svg><p class="text-xs text-muted">Estimated from income and spending at current asset values.</p>`;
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
    let obFirstRun = false;
    let obCurr = state.currency || 'QAR';
    const stepTitles = ['Your first payday','Adding a transaction','Planning ahead','Your preferences'];
    const syncObUI = () => {
      [1, 2, 3, 4].forEach((n) => {
        const el = document.getElementById(`ob-step-${n}`);
        if (el) el.classList.toggle('hidden', n !== obStep);
        const dot = obModal.querySelector(`[data-ob-dot="${n}"]`);
        if (dot) dot.classList.toggle('active', n <= obStep);
        if(dot)dot.hidden=!obFirstRun&&n===4;
      });
      document.getElementById('ob-back-btn').textContent = obFirstRun && obStep === 4 ? 'Take a tour' : 'Back';
      const setup = obFirstRun && obStep === 4;
      obModal.querySelector('.ob-progress').classList.toggle('hidden',setup);
      document.getElementById('ob-step-label').textContent = setup ? 'Choose your currency and payday' : stepTitles[obStep - 1];
      document.getElementById('ob-back-btn').classList.toggle('hidden', obStep === 1);
      document.getElementById('ob-next-btn').textContent = obStep === 4 ? 'Save & continue' : (obStep===3?(obFirstRun?'Set up my account':'Done'):'Next');
      setupLanguage();
    };
    const language=document.getElementById('ob-lang-select');
    function setupLanguage(){
      const lang=language.value;
      obModal.dir=lang==='en'?'ltr':'rtl';obModal.lang=lang;
      localizeLabels(lang,obModal);
      const t=(en,ar)=>lang==='ar'?ar:en;
      document.getElementById('ob-title').textContent=t('Welcome to Mizan Wealth','أهلاً بك في ميزان');
      if(obStep===4){
        document.getElementById('ob-step-label').textContent=t('Choose your currency and payday','اختر العملة ويوم الراتب');
        document.getElementById('ob-next-btn').textContent=t('Save & continue','حفظ ومتابعة');
        document.getElementById('ob-back-btn').textContent=obFirstRun?t('Take a tour','جولة تعريفية'):t('Back','رجوع');
      }else if(lang!=='en'){
        document.getElementById('ob-step-label').textContent=obStep+' / 3';
        document.getElementById('ob-next-btn').textContent=obStep===3&&!obFirstRun?t('Done','تم'):t('Next','التالي');
        document.getElementById('ob-back-btn').textContent=t('Back','رجوع');
      }
    }
    language.onchange=setupLanguage;
    const openOb = () => {
      obStep = 1;
      obFirstRun = IS_BRAND_NEW_INSTALL && !state.onboardingDone;
      obStep = obFirstRun ? 4 : 1;
      const demo = document.getElementById('ob-start-empty');
      demo.checked = false;
      demo.closest('label').classList.toggle('hidden', !obFirstRun); obCurr = state.currency || 'QAR';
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
      setTimeout(maybeAutoOpenSmsReview, 0);
    };
    document.getElementById('close-onboarding-btn').addEventListener('click', closeOb);
    obModal.addEventListener('click', (e) => { if (e.target === obModal) closeOb(); });
    obModal.querySelectorAll('[data-ob-curr]').forEach((btn) => btn.addEventListener('click', () => {
      N.haptic('light');
      obCurr = btn.dataset.obCurr;
      if (obFirstRun) document.getElementById('ob-weekend-select').value = obCurr === 'AED' ? 'Sat/Sun → Fri' : 'Fri/Sat → Thu';
      obModal.querySelectorAll('[data-ob-curr]').forEach((b) => b.classList.toggle('active', b === btn));
    }));
    document.getElementById('ob-back-btn').addEventListener('click', () => {
      N.haptic('light');
      if (obFirstRun && obStep === 4) { obStep = 1; syncObUI(); return; }
      if (obStep > 1) { obStep--; syncObUI(); }
    });
    document.getElementById('ob-next-btn').addEventListener('click', () => {
      N.haptic('light');
      if(!obFirstRun&&obStep===3){closeOb();return}
      if (obStep < 4) { obStep++; syncObUI(); return; }
      const useDemo = obFirstRun && document.getElementById('ob-start-empty').checked;
      const newLang = document.getElementById('ob-lang-select').value;
      const newPayday = Math.max(1, Math.min(31, parseInt(document.getElementById('ob-payday-input').value, 10) || 25));
      const newWk = document.getElementById('ob-weekend-select').value;
      const newRemit = document.getElementById('ob-remit-select').value;
      if (obFirstRun) {
        const pendingDrafts = state.smsDrafts || [];
        state = buildInitialState(obCurr, newRemit === 'NONE' ? 'PKR' : newRemit, !useDemo);
        state.smsDrafts = pendingDrafts;
      } else if (obCurr !== state.currency) {
        switchBaseCurrency(obCurr);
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

    // Legacy modal auto-launch superseded by Mizan V22 Interactive Walkthrough
  }

  // Local nearest-neighbour classifier. Only question tokens enter the model.
  const intents = {
    cards:['card debt','how much do i owe on credit cards','ديون البطاقات','کارڈ کا قرض'],
    home:['sent home','money sent home','remittance','تحويلات للوطن','گھر بھیجی رقم'],
    bills:['bills to pay','unpaid bills','الفواتير','بل'],
    savings:['my savings','money saved','how much did i save','مدخرات','میری بچت'],
    spent:['how much did i spend','total expenses','my spending','کتنا خرچ کیا','كم أنفقت'],
    top:['where did my money go','largest expense category','top spending category','biggest expense','سب سے زیادہ خرچ','أكبر مصروف'],
    income:['how much did i earn','my income','salary received','آمدنی','الدخل'],
    buffer:['how long will my money last','cash runway','emergency fund','safety buffer','بچت کتنے ماہ','احتياطي الطوارئ'],
    budget:['which budgets are over','budget limits','over budget','بجٹ','الميزانية']
  };
  function predictIntent(query){
    const tokens=s=>new Set(s.toLowerCase().match(/[\p{L}]+/gu)?.filter(w=>!['how','much','i','did','my','are','the','a','is'].includes(w)));
    const q=tokens(query);
    if(!q.size||/\p{N}|last (month|week|year)|yesterday|tomorrow|next |today|weekly|forecast|yesterday/iu.test(query))return null;
    const scores=Object.entries(intents).map(([id,examples])=>[id,Math.max(...examples.map(example=>{
      const e=tokens(example);
      return [...e].filter(w=>q.has(w)).length/Math.sqrt(q.size*e.size);
    }))]).sort((a,b)=>b[1]-a[1]);
    return scores[0][1]>=0.55&&scores[0][1]-scores[1][1]>.08?scores[0][0]:null;
  }
  function bindQuestions(get,tx,recorded,liquid,expenses,money){
    const t=cardText;
    const amounts=new Map();
    let spent=0;
    for(const entry of tx){
      if(isSalaryCycleSpend(entry)){
        spent+=entry.amountMinor;
        const key=entry.category||'Other';
        amounts.set(key,(amounts.get(key)||0)+entry.amountMinor);
      }else if(entry.type==='income'&&isCreditCardAccount(entry.account))spent-=entry.amountMinor;
    }
    const top=[...amounts].sort((a,b)=>b[1]-a[1])[0];
    const over=state.categories.filter(k=>k.budgetMinor>0&&amounts.get(k.name)>k.budgetMinor);
    const sum=items=>items.reduce((s,i)=>s+i.amountMinor,0);
    const cycle=C.getCycleBounds(0,state.paydayDay,state.weekendRule);
    const due=state.modules.bills?C.paydaySchedule(state.bills.filter(b=>isSalaryBudgetAccount(b.account) && !isBillPaidInCycle(b, cycle)).map(b=>({...b,amountMinor:getBillBaseMinor(b)})),C.todayISO(),cycle.endISO,cycle.startISO,getBillCycleKey(cycle)):[];
    const cards=getActiveAccounts().filter(a=>a.type==='credit_card');
    const answers={
      spent:t('Money spent after card refunds','الإنفاق بعد المبالغ المستردة')+' · '+money(Math.max(0,spent)),
      income:t('Money received','الدخل')+' · '+money(recorded),
      top:top?t('Largest category before card credits','أكبر فئة قبل الاسترداد')+' · '+top[0]+' · '+money(top[1]):t('No spending recorded.','لا توجد مصروفات.'),
      buffer:expenses?t('Months of essentials covered','أشهر تغطية الأساسيات')+' · '+Math.floor(liquid*10/expenses)/10:t('Set monthly essentials first.','أدخل النفقات الأساسية أولاً.'),
      budget:over.length?over.map(k=>k.name+t(' over by ',' تجاوز بمقدار ')+money(amounts.get(k.name)-k.budgetMinor)).join(' · '):state.categories.some(k=>k.budgetMinor>0)?t('Within category limits','ضمن الميزانية'):t('No limits set yet.','لم تحدد ميزانية.'),
      savings:t('Money saved','المدخرات')+' · '+money(sum(tx.filter(isSalaryCycleSaving))),
      cards:t('Current card debt','ديون البطاقات')+' · '+money(cards.reduce((s,a)=>s+Math.max(0,a.balanceMinor),0)),
      bills:t('Bills still to pay','فواتير مستحقة')+' · '+money(sum(due)),
      home:t('Sent home including fees','تحويلات للوطن مع الرسوم')+' · '+money(sum(tx.filter(e=>e.type==='transfer'&&isRemitAccountId(e.toAccount))))
    };
    const nearLimit=state.categories.filter(k=>k.budgetMinor>0&&(amounts.get(k.name)||0)>=k.budgetMinor*.8)
      .sort((a,b)=>amounts.get(b.name)/b.budgetMinor-amounts.get(a.name)/a.budgetMinor)[0];
    if(nearLimit){
      const left=nearLimit.budgetMinor-amounts.get(nearLimit.name);
      get('answer').textContent=nearLimit.name+' · '+(left<0?t('Over budget by ','تجاوزت الميزانية بمقدار '):t('Left to spend ','المتبقي للإنفاق '))+money(Math.abs(left));
    }
    const respond=()=>{
      const q=get('question').value.trim();
      const cat=state.categories.find(k=>!k.isSystem&&k.name.toLowerCase()===q.toLowerCase());
      get('answer').textContent=cat?cat.name+' · '+money(amounts.get(cat.name)||0):answers[predictIntent(q)]||t('I can only check this pay period. Try a category name or a question below.','يمكنني مراجعة هذه الفترة فقط. اختر سؤالاً أو أدخل اسم الفئة.');
    };
    get('ask').onsubmit=e=>{e.preventDefault();respond()};
    for(const label of [t('Bills to pay','الفواتير'),t('Card debt','ديون البطاقات'),t('Sent home','تحويلات للوطن'),t('Top spending category','أكبر مصروف')]){
      const b=document.createElement('button');b.type='button';b.className='btn-secondary';b.textContent=label;
      b.onclick=()=>{get('question').value=label;respond()};
      get('examples').append(b);
    }
  }

  let strategyPage = 2;
  const planning = document.getElementById('menu-row-bills')?.parentElement || document.createElement('div');
  const categoryManager = planning.querySelector('[data-settings-page="categories"]') || document.createElement('button');
  function returnFromSettings(){
    openSettingsPage(null);
    renderSettings();
  }
  const translatedPlans={"ar": [["متوازنة", "دخل ثابت", "مجال للترفيه", "الإيجار المرتفع قد يضغط على الميزانية"], ["العيش في المدينة", "إيجار مرتفع", "مبلغ أكبر للأساسيات", "أقل للترفيه"], ["احتياطي للمغتربين", "تكاليف الانتقال", "ادخار أسرع", "الأساسيات ضمن ٤٠٪"], ["سداد الديون الأعلى تكلفة", "تسريع السداد", "مبلغ أكبر للديون المكلفة", "١٠٪ فقط للكماليات"], ["نفقات ثابتة مرتفعة", "رسوم المدارس أو الإيجار", "حماية الأساسيات", "مرونة محدودة"], ["الادخار أولاً", "متابعة بسيطة", "تحديد الادخار أولاً", "تدير الباقي بنفسك"]]};
  const defaultPlans = [
    ['Balanced',50,20,'Steady income','Room for leisure','Rent may crowd out essentials'],
    ['Metro balance',60,20,'Higher city rents','More for necessities','Less room for leisure'],
    ['GCC expat conservative',40,40,'Building a relocation fund','Faster savings','Needs must fit within 40%'],
    ['Pay high-interest debt first',50,40,'Prioritising debt repayment','More for high-cost debt','Only 10% for extras'],
    ['High fixed costs',70,20,'School fees or a large rent bill','Protects essential spending','Little flexibility'],
    ['Anti-budget',0,20,'Simple tracking','Set savings first','You manage the remaining spending yourself']
  ];
  function renderRecurring(root) {
    const t=(en,ar)=>state.lang==='ar'?ar:en;
    const c=state.currency,today=C.todayISO(),month=today.slice(0,7);
    const money=n=>C.formatMoney(n,c);
    const future=C.parseISO(today);
    future.setDate(future.getDate()+7);
    const due=C.paydaySchedule(state.bills.map(b=>({...b,amountMinor:getBillBaseMinor(b)})),today,C.toISO(future));
    const box=document.createElement('div');
    box.className='stack-md recurring';
    root.append(box);
    if(due.length){
      const list=document.createElement('details');
      list.className='card-surface';
      const summary=document.createElement('summary');
      summary.textContent=t('Due soon or overdue','مستحقة قريبًا أو متأخرة')+' · '+due.length;
      list.append(summary);
      list.open=due.length<=3;
      for(const b of due){
        const row=document.createElement('div');
        row.className='rec-row sensitive';
        const label=document.createElement('span'),amount=document.createElement('bdi');
        const when=b.overdue?t('Overdue','متأخر'):b.date===today?t('Today','اليوم'):C.parseISO(b.date).toLocaleDateString({ar:'ar-QA'}[state.lang]||'en-GB',{day:'numeric',month:'short'});
        label.textContent=b.name+' · '+when;
        amount.textContent=money(b.amountMinor);
        row.append(label,amount);list.append(row);
      }
      box.append(list);
    }
    const hidden=new Set(Array.isArray(state.dismissedRecurring)?state.dismissedRecurring:[]);
    const suggestions=C.recurringCandidates(state.transactions,state.bills,today)
      .filter(x=>state.accounts[x.account]&&x.sourceId&&!hidden.has(x.sourceId));
    const item=suggestions[0];
    if(item){
      const card=document.createElement('article');
      card.className='card-surface stack-sm';
      const title=document.createElement('h3');
      title.textContent=t('Possible monthly payment','دفعة شهرية محتملة');
      const desc=document.createElement('p');
      desc.className='sensitive';
      desc.textContent=item.name+' · '+money(item.amountMinor)+' · '+t('3 months in a row','٣ أشهر متتالية');
      const actions=document.createElement('div');
      actions.className='grid-2';
      const button=(id,name,fn)=>{
        const b=document.createElement('button');b.id=id;b.type='button';b.textContent=name;
        b.className=id==='rec-review'?'btn-primary':'btn-secondary';
        b.onclick=fn;return b;
      };
      actions.append(button('rec-review',t('Review','مراجعة'),()=>{
        const paid=item.dateISO.slice(0,7)===month;
        openEditModal(t('Review reminder','مراجعة التذكير'),`
          <strong class="sensitive">${escapeHtml(item.name)} · ${escapeHtml(state.accounts[item.account].name)}</strong>
          <p>${t('Only adds a reminder in Plan. No payment will be recorded.','تذكير في الخطة فقط. لن تُسجّل دفعة.')}</p>
          <p class="sensitive">${t('Last payment','آخر دفعة')} · ${fmtDateDMY(item.dateISO)} · ${money(item.amountMinor)}</p>
          <label>${t('Monthly amount','المبلغ الشهري')} (${c})<input class="sensitive" type="number" name="amount" min="0" step="any" required value="${C.fromMinor(item.amountMinor,c)}"></label>
          <label>${t('Day of month','يوم الشهر')}<input type="number" name="day" min="1" max="31" step="1" required value="${item.day}"></label>
        `,fd=>{
          const value=Number(fd.get('amount')),amountMinor=C.toMinor(value,c),day=Number(fd.get('day'));
          if(!Number.isSafeInteger(amountMinor)||amountMinor<=0||C.fromMinor(amountMinor,c)!==value||!Number.isInteger(day)||day<1||day>31){
            showToast(t('Check amount and day','تحقق من المبلغ واليوم'),false);return false;
          }
          if(c!==state.currency||today!==C.todayISO()||!state.accounts[item.account]||
            !C.recurringCandidates(state.transactions,state.bills,today).some(x=>x.key===item.key&&x.dateISO===item.dateISO&&x.amountMinor===item.amountMinor)){
            showToast(t('Reopen Plan to refresh','أعد فتح الخطة'),false);return false;
          }
          state.bills.push({id:'rec_'+Date.now(),name:item.name,kind:'subscription',account:item.account,
            amountMinor,origAmount:value,currency:c,day,autoLog:false,paid,lastLoggedYM:paid?month:'',
            observedMonth:paid?month:''});
        },t('Add reminder','إضافة تذكير'));
      }),button('rec-dismiss',t('Dismiss','تجاهل'),()=>{
        hidden.add(item.sourceId);state.dismissedRecurring=[...hidden];renderAll();
      }));
      card.append(title,desc);
      if(item.amountMinor!==item.previousMinor){
        const change=document.createElement('small');
        change.className='sensitive';
        change.textContent=t('Previously','سابقًا')+' · '+money(item.previousMinor);
        card.append(change);
      }
      card.append(actions);box.append(card);
    }
    if(hidden.size){
      const restore=document.createElement('button');
      restore.className='btn-ghost';restore.textContent=t('Restore dismissed suggestions','استعادة الاقتراحات');
      restore.onclick=()=>{state.dismissedRecurring=[];renderAll()};
      box.append(restore);
    }
    if(!box.childNodes.length)box.remove();
  }

  function renderStrategy() {
    const root=document.getElementById('view-strategy'), c=state.currency;
    const money=n=>C.formatMoney(n,c), amount=n=>C.fromMinor(n,c);
    const cycle=C.getCycleBounds(0,state.paydayDay,state.weekendRule);
    const tx=state.transactions.filter(t=>(state.householdJoint||t.owner!=='spouse')&&inRange(t.dateISO,cycle));
    const recorded=tx.filter(t=>t.type==='income'&&isSalaryDebitAccount(t.account)).reduce((s,t)=>s+t.amountMinor,0);
    const plans=defaultPlans.map((row,i)=>{
      const copy=translatedPlans[state.lang]?.[i];
      return copy?[copy[0],row[1],row[2],...copy.slice(1)]:row;
    });
    const saved=state.strategy||{};
    const valid=n=>Number.isSafeInteger(n)&&n>=0&&n<=Number.MAX_SAFE_INTEGER/100;
    const index=Number.isInteger(saved.index)&&plans[saved.index]?saved.index:0;
    const plan=plans[index], flexible=index===5;
    const custom=valid(saved.needs)&&valid(saved.save)&&saved.needs+saved.save<=100&&(!flexible||!saved.needs);
    const needs=custom?saved.needs:plan[1], save=custom?saved.save:plan[2];
    const same=saved.currency===c;
    const automatic=recorded||state.salaryAmountMinor||0;
    const income=same&&valid(saved.income)?saved.income:automatic;
    const reserve=same&&valid(saved.reserve)?saved.reserve:0;
    const expenses=same&&valid(saved.expenses)?saved.expenses:0;
    const net=Math.max(0,income-reserve);
    const accounts=Object.values(state.accounts);
    const cash=accounts.filter(a=>['debit','savings'].includes(a.type)).reduce((s,a)=>s+a.balanceMinor,0);
    const debt=accounts.filter(a=>a.type==='credit_card').reduce((s,a)=>s+Math.max(0,a.balanceMinor),0);
    const liquid=Math.max(0,cash-debt-heldMinor(()=>true)), gap=Math.max(0,3*expenses-liquid);
    const pct=(v,t)=>t>0?Math.max(0,Math.min(100,Math.floor(v*100/t))):0;
    const bar=(n,s)=>`<div class="plan-bar"><i style="width:${n}%"></i><i style="width:${s}%"></i><i style="width:${100-n-s}%"></i></div>`;
    const tr=cardText;
    const labels=[tr('Needs','الأساسيات'),tr('Savings & debt payments','الادخار وسداد الديون'),flexible?tr('Flexible','مرن'):tr('Wants','الرغبات')];
    const limits=state.categories.filter(k=>k.budgetMinor>0);
    const spendFor=k=>tx.filter(t=>isSalaryCycleSpend(t)&&t.category===k.name).reduce((sum,t)=>sum+t.amountMinor,0);
    const room=limits.reduce((sum,k)=>sum+k.budgetMinor-spendFor(k),0);
    const days=Math.max(1,C.diffDaysInclusive(C.todayISO(),cycle.endISO));
    const allowance=(v,t)=>v<t?money(Math.floor((t-v)/days))+tr(' per day left',' متبقي يومياً'):'';

    const field=(id,label,value,max='')=>`<label>${label}<input class="sensitive" id="plan-${id}" type="number" min="0" step="${max?1:'any'}" ${max?'max="100" required':''} inputmode="decimal" value="${value}"></label>`;
    const tabs=state.lang==='ar'?['اسأل ميزان','الأهداف والميزانيات','خطتك']:['Ask Mizan','Goals & limits','Strategy'];
    tabs.push(state.lang==='ar'?'التزامات':'Bills & debt');
    const progress=(v,t)=>`<progress class="sensitive" max="100" value="${pct(v,t)}"></progress>`;
    const row=(name,v,t,i,goal)=>`<article class="card-surface stack-sm"><div class="flex-between"><strong>${escapeHtml(name)}</strong><button class="btn-secondary" data-edit="${goal?'goal':'cat'}" data-index="${i}">Edit</button></div>
      <span class="sensitive">${money(v)} / ${money(t)} · ${pct(v,t)}%</span>${progress(v,t)}
      ${!goal&&v<t?`<small class="sensitive">${allowance(v,t)}</small>`:''}
      <div class="flex-between"><span class="sensitive">${goal&&v>=t?tr('Goal reached','تم تحقيق الهدف'):money(Math.abs(t-v))+(v>t?tr(' over budget',' فوق الميزانية'):tr(' remaining',' متبقي'))}</span>${goal?`<button class="btn-secondary" data-edit="delete" data-index="${i}">Delete</button><button class="btn-secondary" data-edit="contrib" data-index="${i}">Add money</button>`:''}</div></article>`;
    const panels=[
      `<form id="plan-ask" class="card-surface stack-md" autocomplete="off">
      <h3>${tr('Ask about this pay period','اسأل عن هذه الفترة')}</h3><p>${cycle.startISO} – ${cycle.endISO} · ${tr('Mizan answers using records on this device.','تستخدم الإجابات سجلات هذا الجهاز.')}</p>
      <label for="plan-question">${tr('Ask a question or enter a category name','اكتب سؤالاً أو اسم الفئة')}</label>
      <input type="text" autocorrect="off" spellcheck="false" id="plan-question" maxlength="150" required placeholder="${tr('Where did my money go?','أكبر مصروف')}">
      <button class="btn-primary">${tabs[0]}</button><div id="plan-examples" class="statement-actions"></div><output id="plan-answer" class="sensitive" aria-live="polite"></output></form>
      <article class="card-surface stack-md"><h3>${tr('What would a purchase change?','ما أثر هذا الشراء؟')}</h3><p>${tr('See how a purchase affects emergency savings. This excludes upcoming bills and other loans.','راجع أثر الشراء على مدخرات الطوارئ دون الفواتير المقبلة والقروض الأخرى.')}</p>
      ${field('cost',tr('Purchase amount','مبلغ الشراء')+' · '+c,'')}<output id="plan-result" class="sensitive" aria-live="polite"></output></article>`,
      `<h3>${tr('Savings goals','أهداف الادخار')}</h3>${state.goals.map((g,i)=>row(g.name,g.currentMinor,g.targetMinor,i,true)).join('')}
      <button class="btn-secondary" id="plan-goal">+ ${tr('Add a goal','أضف هدفاً')}</button><h3>${tr('Category budgets','ميزانيات الفئات')}</h3>
      ${limits.length?`<p class="sensitive">${room<0?tr('Over total budget','تجاوز الميزانية'):tr('Left across budgets','إجمالي المتبقي')} · ${money(Math.abs(room))}</p>`:''}<p> ${cycle.startISO} – ${cycle.endISO}</p>
      ${state.categories.map((k,i)=>k.budgetMinor>0?row(k.name,spendFor(k),k.budgetMinor,i,false):'').join('')}
      <button class="btn-secondary" id="plan-budget">+ ${tr('Add a category budget','أضف ميزانية')}</button>`,
      `<article class="card-surface stack-md plan-main"><div class="flex-between"><h2>${plan[0]}</h2><button id="plan-tune" class="btn-secondary">${tr('Edit plan','تعديل الخطة')}</button></div>
      <p>${needs!==plan[1]||save!==plan[2]?tr('Adjusted split · ','توزيع مخصص · '):''}${same&&valid(saved.income)?tr('Monthly plan','الخطة الشهرية'):recorded?tr('Current income','الدخل الحالي'):tr('Salary setting','الراتب')} · <span class="sensitive">${money(income)}</span></p>
      ${reserve?`<p class="sensitive">Zakat reserve − ${money(reserve)} · ${money(net)} left to allocate</p>`:''}
      ${!net?`<p>${tr("Use Edit plan to enter income or adjust your reserve.","اختر تعديل الخطة لإدخال الدخل.","آمدنی کے لیے منصوبہ بدلیں۔")}</p>`:''}
      <div id="plan-breakdown" aria-live="polite"></div>
      <form id="plan-form" class="stack-md" hidden>
      ${field('income',tr('Monthly income · blank for automatic','الدخل الشهري · اتركه فارغاً للحساب التلقائي'),same&&valid(saved.income)?amount(income):'')}
      ${field('reserve',tr('Optional monthly Zakat reserve','مبلغ الزكاة الشهري الاختياري')+' · '+c,amount(reserve))}

      <div class="grid-2">${flexible?'':field('needs',labels[0]+' %',needs,true)}${field('save',labels[1]+' %',save,true)}</div>
      <p>${tr('Remaining amount','المبلغ المتبقي')} · ${labels[2]}</p><button class="btn-primary">${tr('Save plan','احفظ الخطة')}</button></form></article>
      <h3>${tr('Compare strategies','قارن الخطط')}</h3><p>${labels.join(' / ')}</p>
      <div class="plan-deck">${plans.map(([title,n,s,fit,plus,minus],i)=>`<article class="card-surface stack-md" data-current="${i===index}"><h3>${title}</h3>${bar(n,s)}<b>${i===5?tr('20% savings · 80% flexible','٢٠٪ ادخار · ٨٠٪ مرن'):[n,s,100-n-s].join(' / ')}</b><p><b>${tr('Best for','تناسب')}</b><br>${fit}</p><p><b>${tr('Benefit','الميزة')}</b><br>${plus}</p><p><b>${tr('Trade-off','التحدي')}</b><br>${minus}</p><button class="btn-secondary" data-plan="${i}" ${i===index&&n===needs&&s===save?'disabled':''}>${i===index?n===needs&&s===save?tr('✓ Current','✓ الحالية'):tr('Restore preset','استعادة الأصل'):tr('Select','اختيار')}</button></article>`).join('')}</div>`];
    root.innerHTML=`<h1>${state.lang==='ar'?'الخطة':'My plan'}</h1><article class="card-surface stack-sm"><h3>${tr('Emergency savings for 3 months','احتياطي طوارئ لثلاثة أشهر')}</h3>
      <div class="plan-grid sensitive"><span>${tr('Cash','النقد')}<b>${money(cash)}</b></span><span>${tr('Card debt','ديون البطاقات')}<b>${money(debt)}</b></span><span>${tr('Months covered','عدد الأشهر')}<b>${expenses?(Math.floor(liquid*10/expenses)/10)+' mo':'—'}</b></span></div>
      ${progress(liquid,expenses*3)}<p class="sensitive">${expenses?(gap?money(gap)+tr(' to reach your target',' للوصول لهدفك'):tr('Target covered','اكتمل الهدف')):tr('Enter your monthly costs to see how long your money could last.','أدخل نفقاتك الشهرية لحساب المدة.')}</p><small>${tr('Cash and savings after card debt and pending purchases.','النقد والادخار بعد الديون والمشتريات المعلقة.')}</small>
      <button id="plan-buffer" class="btn-secondary">${expenses?tr('Edit monthly essentials','تعديل النفقات الأساسية'):tr('Set monthly essentials','أدخل النفقات الأساسية')}</button></article>
      <div class="plan-tabs">${[2,1,3,0].map(i=>`<button id="plan-tab-${i}" aria-pressed="${strategyPage===i}">${tabs[i]}</button>`).join('')}</div>${panels[strategyPage]||""}`;
    const get=id=>document.getElementById('plan-'+id);
    root.querySelector('h1').after(root.querySelector('.plan-tabs'));
    tabs.forEach((_,i)=>get('tab-'+i).onclick=()=>{strategyPage=i;renderStrategy()});
    get('buffer').onclick=()=>openEditModal(tr('Emergency savings','ادخار الطوارئ'),`
      <label class="field-label" for="buffer-month">${tr('Monthly essentials','النفقات الشهرية الأساسية')} (${c})</label>
      <input id="buffer-month" name="monthly" type="number" min="0" step="any" inputmode="decimal" required value="${expenses?amount(expenses):''}">
      <p>${tr('Include rent, groceries, essential transfers and repayments. The target is three months of these costs.','أدخل الإيجار والطعام والتحويلات والأقساط الأساسية. الهدف تكاليف ثلاثة أشهر.')}</p>`,fd=>{
        const v=Number(fd.get('monthly')),minor=C.toMinor(v,c);
        if(!valid(minor)||amount(minor)!==v){showToast('Check the amount',false);return false}
        state.strategy={index,needs,save,currency:c,income:same&&valid(saved.income)?saved.income:null,reserve,expenses:minor};
      });
    const safety=get('buffer').parentElement;
    safety.hidden=strategyPage!==2;
    if(strategyPage===3){
      root.append(planning);updateSettingsMenuMeta();
      if(state.modules.bills)renderRecurring(root);

      applyModuleVisibility();
      if(!state.modules.bills&&!state.modules.loans)planning.insertAdjacentHTML('beforebegin','<p>Enable bills or loans in Settings → Modules.</p>');
      return;
    }
    if(strategyPage===0){
      bindQuestions(get,tx,recorded,liquid,expenses,money);
      get('cost').oninput=()=>{
        const cost=C.toMinor(Number(get('cost').value),c);
        get('result').textContent=!valid(cost)||amount(cost)!==Number(get('cost').value)||!get('cost').checkValidity()?'Check the amount':cost>liquid?'Above recorded cash after card debt':money(liquid-cost)+' remaining after card debt. '+(expenses?money(Math.max(0,3*expenses-liquid+cost))+' buffer shortfall.':'Set monthly essentials to check your buffer.');
      };
    } else if(strategyPage===1){
      if(!state.modules.goals){
        const goals=get('goal');
        let prev=goals.previousElementSibling;
        while(prev&&prev.tagName!=='H3'){prev.hidden=true;prev=prev.previousElementSibling}
        if(prev)prev.hidden=true;
        goals.hidden=true;
      }
      const cats=categoryManager;
      cats.hidden=false;root.append(cats);
      get('goal').onclick=openAddGoalSheet;
      get('budget').onclick=()=>{
        const choices=state.categories.map((k,i)=>!k.isSystem&&!k.budgetMinor?`<option value="${i}">${escapeHtml(k.name)}</option>`:'').join('');
        if(!choices) return openAddCategorySheet();
        openEditModal('Set a category budget',`<label class="field-label" for="plan-category">Category</label>
          <select id="plan-category" name="category">${choices}</select>
          <label class="field-label" for="plan-limit">Spending limit per pay period (${c})</label>
          <input id="plan-limit" name="limit" type="number" min="0" step="any" inputmode="decimal" required>
          <button type="button" class="btn-secondary" id="plan-new">Create a new category</button>`,fd=>{
            const v=Number(fd.get('limit')),minor=C.toMinor(v,c);
            if(!valid(minor)||!minor||amount(minor)!==v){showToast('Enter a valid positive limit',false);return false}
            state.categories[Number(fd.get('category'))].budgetMinor=minor;
          });
        get('new').onclick=openAddCategorySheet;
      };
      root.querySelectorAll('[data-edit]').forEach(btn=>btn.onclick=()=>{
        const action=btn.dataset.edit;
        if(action==='delete'){
          if(window.confirm('Delete this goal? Recorded transactions will stay.')){
            state.goals.splice(Number(btn.dataset.index),1);renderAll()
          }
          return;
        }
        if(action==='cat') renderSettings(); else renderAccounts();
        const attr=action==='cat'?'edit-cat':action==='goal'?'edit-goal':'contrib-goal';
        const obj=(action==='cat'?state.categories:state.goals)[Number(btn.dataset.index)];
        Array.from(document.querySelectorAll('[data-'+attr+']')).find(b=>b.getAttribute('data-'+attr)===String(obj.id))?.click();
      });
    } else {
      const form=get('form');
      const commit=values=>{state.strategy=values;persistState();renderStrategy();showToast('Strategy saved on this device',false)};
      root.querySelectorAll('[data-plan]').forEach(btn=>btn.onclick=()=>{
        const i=Number(btn.dataset.plan);
        commit({index:i,needs:plans[i][1],save:plans[i][2],currency:c,income:same&&valid(saved.income)?saved.income:null,reserve,expenses});
        get('tune').scrollIntoView?.({block:'center'});
      });
      const preview=()=>{
        const read=id=>{
          const value=Number(get(id).value),minor=C.toMinor(value,c);
          return amount(minor)===value?minor:NaN;
        };
        const n=flexible?0:Number(get('needs').value),s=Number(get('save').value);
        const override=get('income').value===''?null:read('income'), base=override??automatic;
        const r=read('reserve'),e=expenses, total=base-r;
        const output=get('breakdown');
        if(![n,s,base,r,e].every(valid)||n+s>100||total<0){
          output.textContent='Check the amounts. Reserve cannot exceed income and percentages cannot exceed 100%.';
          return;
        }
        const weights=[n,s,100-n-s];
        const portions=weights.map(w=>Math.floor(total*w/100));
        const order=[0,1,2].sort((a,b)=>total*weights[b]%100-total*weights[a]%100);
        const remainder=total-portions.reduce((a,b)=>a+b,0);
        for(let i=0;i<remainder;i++) portions[order[i]]++;
        output.innerHTML=bar(n,s)+`<div class="plan-grid">${portions.map((v,i)=>`<span>${labels[i]}<b>${[n,s,100-n-s][i]}%</b><small class="sensitive">${money(v)}</small></span>`).join('')}</div>`;
        return {index,needs:n,save:s,currency:c,income:override,reserve:r,expenses:e};
      };
      get('tune').onclick=()=>{form.hidden=!form.hidden;if(form.hidden){form.reset();preview()}};
      form.addEventListener('input',preview);
      form.addEventListener('submit',event=>{event.preventDefault();const values=preview();if(values)commit(values)});
      preview();
    }
  }

  function renderActiveTabOnly() {
    for(const prefix of ['d','m']) document.getElementById(prefix+'nav-strategy').innerHTML=C.icon('target',18)+'<span>'+({ar:'الخطة'}[state.lang]||'My plan')+'</span>';
    if(state.activeView==='strategy') return renderStrategy();
    if (state.activeView === 'pulse') renderPulse();
    else if (state.activeView === 'accounts') renderAccounts();
    else if (state.activeView === 'wealth') renderWealth();
    else if (state.activeView === 'settings') renderSettings();
  }

  let deferredRenderTimer = null;

  // --- Complete EN / AR Static UI Localization (Gulf Arabic, EN/AR only) ---
  const AR_STATIC_MAP = {
    'Personal View': 'العرض الشخصي',
    'Household View': 'العرض العائلي',
    'Quick Log': 'تسجيل سريع',
    'Bank alerts & pending purchases': 'تنبيهات البنك والعمليات المعلقة',
    'Spending reports': 'تقارير المصروفات',
    'Shortcuts': 'الاختصارات',
    'Activity in Period': 'العمليات خلال الفترة',
    'All Accounts': 'جميع الحسابات',
    'All Categories': 'جميع الفئات',
    'Available to Spend': 'المتاح للصرف',
    'Income this cycle': 'الدخل هذه الدورة',
    'Left to spend': 'المتبقي للصرف',
    'Upcoming bills': 'الفواتير القادمة',
    'Safe daily spending': 'الصرف اليومي الآمن',
    'Add Expense': 'إضافة مصروف',
    'Add Income': 'إضافة دخل',
    'Transfer': 'تحويل',
    'Bank SMS': 'رسالة بنكية',
    'Wallets': 'المحافظ',
    'Accounts': 'الحسابات',
    'Net worth': 'صافي الثروة',
    'Net Worth Breakdown': 'تفصيل صافي الثروة',
    'Cycle': 'دورة الراتب',
    'Apply Dates': 'تطبيق التاريخ',
    'My plan': 'خطتي',
    'Settings': 'الإعدادات',
    'Home': 'الرئيسية',
    'Wealth': 'الثروة',
    'Gold Vault': 'خزينة الذهب',
    'Investments': 'الاستثمارات',
    'Zakat': 'الزكاة',
    'Budgets': 'الميزانيات',
    'Goals': 'الأهداف',
    'Bills & debt': 'الفواتير والديون',
    'Backups & Privacy': 'النسخ الاحتياطي والخصوصية',
    'App Lock': 'قفل التطبيق',
    'Language': 'اللغة',
    'Currency': 'العملة',
    'Payday': 'يوم الراتب',
    'Save': 'حفظ',
    'Cancel': 'إلغاء',
    'Delete': 'حذف',
    'Edit': 'تعديل',
    'Close': 'إغلاق',
    'Confirm': 'تأكيد',
    'Dismiss': 'تجاهل',
    'Export': 'تصدير',
    'Import': 'استيراد',
    'Restore': 'استعادة',
    'Search transactions...': 'ابحث في العمليات...',
    'Search holdings...': 'ابحث في الاستثمارات...'
  };
  function syncStaticArabicLabels() {
    const isAr = state.lang === 'ar';
    document.querySelectorAll('h1,h2,h3,h4,label,button,span,option,.card-title,.section-title,.pill-btn').forEach((el) => {
      if (el.children.length > 0) return;
      if (el.classList.contains('drilldown-title') || el.id === 'settings-drilldown-title' || el.id === 'pulse-drilldown-title' || el.id === 'wealth-drilldown-title') return;
      const orig = el.dataset.enOrig || el.textContent.trim();
      if (!orig) return;
      if (AR_STATIC_MAP[orig]) {
        if (!el.dataset.enOrig) el.dataset.enOrig = orig;
        el.textContent = isAr ? AR_STATIC_MAP[orig] : orig;
      }
    });
    document.querySelectorAll('input[placeholder]').forEach((el) => {
      const orig = el.dataset.enPh || el.getAttribute('placeholder') || '';
      if (AR_STATIC_MAP[orig]) {
        if (!el.dataset.enPh) el.dataset.enPh = orig;
        el.setAttribute('placeholder', isAr ? AR_STATIC_MAP[orig] : orig);
      }
    });
  }

  function renderAll() {
    try { syncStaticArabicLabels(); } catch (_) {}
    renderSmsInboxCount();
    if(state.activeView!=='pulse')renderCardAlerts();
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
    // Portal full-screen subpage overlays directly to document.body so they NEVER get trapped under .topbar / .mobile-nav
    ['settings-drilldown-wrap', 'wallet-inspector-card', 'wealth-assets-drilldown', 'pulse-drilldown'].forEach((id) => {
      const el = document.getElementById(id);
      if (el && el.parentElement !== document.body) document.body.appendChild(el);
    });
    let sx = 0, sy = 0, st = 0, lastDx = 0;
    let skip = false, dragging = false, activeCtx = null, animating = false;

    function getActiveDrilldown() {
      if (state.activeView === 'settings' && activeSettingsPage) {
        return {
          wrap: document.getElementById('settings-drilldown-wrap'),
          home: document.getElementById('settings-menu-home'),
          back: returnFromSettings
        };
      }
      if (state.activeView === 'accounts' && state.selectedWalletId) {
        return {
          wrap: document.getElementById('wallet-inspector-card'),
          home: document.getElementById('accounts-home-wrap'),
          back: () => {
            state.selectedWalletId = null;
            const insp = document.getElementById('wallet-inspector-card');
            if (insp) insp.classList.add('hidden');
            document.body.classList.remove('subpage-open');
            syncSubpageScrollLock();
          }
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

    function clearWrapInline(el) {
      if (!el) return;
      el.style.transition = '';
      el.style.transform = '';
      el.style.willChange = '';
    }

    // Ultra-clean native iOS slide-in push (main screen stays 100% untouched underneath — zero black space, zero flicker!)
    window.__mizanAnimatePush = function(wrap) {
      if (!wrap) return;
      if (animating) { wrap.classList.remove('hidden'); return; }
      animating = true;
      const isRtl = document.documentElement.dir === 'rtl';
      const dir = isRtl ? -1 : 1;
      wrap.classList.remove('hidden', 'ios-page-push');
      wrap.style.transition = 'none';
      wrap.style.willChange = 'transform';
      wrap.style.transform = `translate3d(${dir * 100}%, 0, 0)`;
      void wrap.offsetWidth;
      wrap.style.transition = 'transform 0.27s cubic-bezier(0.32, 0.72, 0, 1)';
      wrap.style.transform = 'translate3d(0, 0, 0)';
      setTimeout(() => {
        clearWrapInline(wrap);
        animating = false;
        syncSubpageScrollLock();
      }, 280);
    };

    // Ultra-clean native iOS slide-out pop for Back button taps
    window.__mizanAnimatedBack = function() {
      if (animating) return;
      const ctx = getActiveDrilldown();
      if (!ctx || !ctx.wrap) return;
      animating = true;
      const isRtl = document.documentElement.dir === 'rtl';
      const dir = isRtl ? -1 : 1;
      ctx.wrap.style.transition = 'transform 0.25s cubic-bezier(0.32, 0.72, 0, 1)';
      ctx.wrap.style.willChange = 'transform';
      ctx.wrap.style.transform = `translate3d(${dir * 100}%, 0, 0)`;
      N.haptic('light');
      setTimeout(() => {
        window.__mizanSuppressReveal = true;
        ctx.back();
        clearWrapInline(ctx.wrap);
        animating = false;
      }, 260);
    };

    document.addEventListener('touchstart', (e) => {
      if (animating || !e.touches || e.touches.length !== 1) { skip = true; return; }
      const ctx = getActiveDrilldown();
      if (!ctx || !ctx.wrap) { skip = true; return; }
      const t = e.touches[0];
      const isRtl = document.documentElement.dir === 'rtl';
      const w = window.innerWidth || 390;
      const onEdge = isRtl ? (t.clientX >= w - 72) : (t.clientX <= 72);
      if (!onEdge) { skip = true; return; }
      sx = t.clientX; sy = t.clientY; st = Date.now(); lastDx = 0;
      dragging = false;
      activeCtx = ctx;
      const el = e.target;
      skip = Boolean(el && el.closest && el.closest('input, textarea, select, [data-no-swipe]'));
    }, { passive: true, capture: true });

    document.addEventListener('touchmove', (e) => {
      if (skip || !activeCtx || !activeCtx.wrap || !e.touches || e.touches.length !== 1) return;
      const t = e.touches[0];
      const isRtl = document.documentElement.dir === 'rtl';
      const rawDx = t.clientX - sx;
      const dx = isRtl ? -rawDx : rawDx;
      const dy = t.clientY - sy;
      if (!dragging) {
        if (Math.abs(dy) > 14 && Math.abs(dy) > Math.abs(dx) * 1.1) { skip = true; return; }
        if (dx > 8 && dx > Math.abs(dy) * 1.1) {
          dragging = true;
          activeCtx.wrap.style.transition = 'none';
          activeCtx.wrap.style.willChange = 'transform';
        } else {
          return;
        }
      }
      if (e.cancelable) e.preventDefault();
      const clampedDx = Math.max(0, dx);
      lastDx = clampedDx;
      const dir = isRtl ? -1 : 1;
      activeCtx.wrap.style.transform = `translate3d(${dir * clampedDx}px, 0, 0)`;
    }, { passive: false, capture: true });

    function finishSwipe(cancelled) {
      if (!dragging || !activeCtx || !activeCtx.wrap) {
        dragging = false; activeCtx = null; return;
      }
      const ctx = activeCtx;
      const wrap = ctx.wrap;
      const isRtl = document.documentElement.dir === 'rtl';
      const dir = isRtl ? -1 : 1;
      const w = Math.max(320, window.innerWidth || 390);
      const dt = Math.max(1, Date.now() - st);
      const velocity = lastDx / dt;
      const shouldGoBack = !cancelled && (lastDx >= w * 0.22 || (velocity > 0.35 && lastDx >= 36));
      dragging = false;
      activeCtx = null;

      if (shouldGoBack) {
        animating = true;
        wrap.style.transition = 'transform 0.24s cubic-bezier(0.32, 0.72, 0, 1)';
        wrap.style.transform = `translate3d(${dir * 100}%, 0, 0)`;
        N.haptic('light');
        setTimeout(() => {
          window.__mizanSuppressReveal = true;
          ctx.back();
          clearWrapInline(wrap);
          animating = false;
        }, 250);
      } else {
        animating = true;
        wrap.style.transition = 'transform 0.22s cubic-bezier(0.32, 0.72, 0, 1)';
        wrap.style.transform = 'translate3d(0, 0, 0)';
        setTimeout(() => {
          clearWrapInline(wrap);
          animating = false;
        }, 230);
      }
    }

    document.addEventListener('touchend', () => finishSwipe(false), { passive: true, capture: true });
    document.addEventListener('touchcancel', () => finishSwipe(true), { passive: true, capture: true });
  })();

  // --- Prevent iOS WKWebView pinch-zoom & double-tap zoom globally ---
  if (!window.__mizanNoZoomInstalled) {
    window.__mizanNoZoomInstalled = true;
    ['gesturestart', 'gesturechange', 'gestureend'].forEach((ev) => {
      document.addEventListener(ev, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    });
    document.addEventListener('touchstart', (e) => {
      if (e.touches && e.touches.length > 1 && e.cancelable) e.preventDefault();
    }, { passive: false });
    let _lastTapTs = 0;
    document.addEventListener('touchend', (e) => {
      const now = Date.now();
      if (now - _lastTapTs < 280 && e.cancelable && !(e.target && e.target.closest && e.target.closest('input, textarea, select, button, a, summary'))) {
        e.preventDefault();
      }
      _lastTapTs = now;
    }, { passive: false });
  }

  window.addEventListener('error', (ev) => {
    try { console.error('[Mizan] Runtime error:', ev?.message || ev); } catch (_) {}
    if (typeof N.hideSplash === 'function') N.hideSplash();
  });
  window.addEventListener('unhandledrejection', (ev) => {
    try { console.error('[Mizan] Unhandled rejection:', ev?.reason?.message || ev?.reason); } catch (_) {}
    if (typeof N.hideSplash === 'function') N.hideSplash();
  });
  setTimeout(() => { if (typeof N.hideSplash === 'function') N.hideSplash(); }, 4000);

  // === MIZAN V22 MIZI MASCOT & INTERACTIVE GUIDED WALKTHROUGH ===
  function renderMiziSvg(mood = 'wave', size = 64) {
    const cls = `mizi-svg mood-${mood}`;
    const shieldPart = mood === 'shield'
      ? `<g transform="translate(68,48)"><path d="M12 2L22 6V14C22 20 17.5 24.5 12 27C6.5 24.5 2 20 2 14V6L12 2Z" fill="#00E08E" stroke="#F5C451" stroke-width="2"/><path d="M8.5 14L11 16.5L16 11" fill="none" stroke="#031510" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></g>`
      : '';
    const sparkles = (mood === 'celebrate' || mood === 'think')
      ? `<path class="mizi-sparkle" d="M16 20L18 14L20 20L26 22L20 24L18 30L16 24L10 22Z" fill="#F5C451"/>
         <circle class="mizi-sparkle" cx="84" cy="24" r="3.5" fill="#00E08E"/>`
      : `<circle class="mizi-sparkle" cx="82" cy="22" r="2.6" fill="#F5C451"/>`;
    return `<svg class="${cls}" width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <radialGradient id="miziPearl" cx="38%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#FFFDF7"/>
          <stop offset="55%" stop-color="#E6F4EE"/>
          <stop offset="100%" stop-color="#9EC9B8"/>
        </radialGradient>
        <linearGradient id="miziGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FDE68A"/>
          <stop offset="100%" stop-color="#D99B26"/>
        </linearGradient>
        <linearGradient id="miziVisor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#07281F"/>
          <stop offset="100%" stop-color="#031410"/>
        </linearGradient>
      </defs>
      <!-- Soft floating shadow -->
      <ellipse cx="50" cy="91" rx="22" ry="4.5" fill="rgba(0, 224, 142, 0.22)"/>
      ${sparkles}
      <g class="mizi-body-group">
        <!-- Golden balance halo -->
        <ellipse cx="50" cy="18" rx="16" ry="4" fill="none" stroke="url(#miziGold)" stroke-width="2.6" opacity="0.9"/>
        <!-- Left arm -->
        <path d="M26 58 C18 62, 18 72, 26 73" fill="none" stroke="url(#miziPearl)" stroke-width="8" stroke-linecap="round"/>
        <!-- Right animated arm -->
        <g class="mizi-arm-r">
          <path d="M74 58 C84 52, 87 42, 82 36" fill="none" stroke="url(#miziPearl)" stroke-width="8" stroke-linecap="round"/>
          <circle cx="82" cy="36" r="4.5" fill="url(#miziGold)"/>
        </g>
        <!-- Ceramic pearl body -->
        <rect x="24" y="26" width="52" height="54" rx="25" fill="url(#miziPearl)" stroke="rgba(255,255,255,0.75)" stroke-width="1.5"/>
        <!-- Brushed gold collar -->
        <path d="M32 71 Q50 78 68 71" fill="none" stroke="url(#miziGold)" stroke-width="3.2" stroke-linecap="round"/>
        <!-- Dark emerald glass visor face -->
        <rect x="31" y="37" width="38" height="23" rx="11.5" fill="url(#miziVisor)" stroke="rgba(0,224,142,0.55)" stroke-width="1.4"/>
        <!-- Tiny gold M crest on forehead -->
        <circle cx="50" cy="31.5" r="2.6" fill="url(#miziGold)"/>
        <!-- Blinking luminous emerald eyes -->
        <ellipse class="mizi-eye" cx="42" cy="48.5" rx="3.4" ry="4.4" fill="#00E08E"/>
        <ellipse class="mizi-eye" cx="58" cy="48.5" rx="3.4" ry="4.4" fill="#00E08E"/>
        <circle cx="43.2" cy="46.8" r="1.2" fill="#FFFFFF"/>
        <circle cx="59.2" cy="46.8" r="1.2" fill="#FFFFFF"/>
        <!-- Gentle smile -->
        <path d="M46 54.5 Q50 57.5 54 54.5" fill="none" stroke="#7DF7C5" stroke-width="1.8" stroke-linecap="round"/>
        ${shieldPart}
      </g>
    </svg>`;
  }

  function triggerMiziSparkles(anchorEl) {
    try {
      const rect = anchorEl ? anchorEl.getBoundingClientRect() : { left: window.innerWidth / 2, top: window.innerHeight / 2, width: 0, height: 0 };
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const wrap = document.createElement('div');
      wrap.className = 'mw-sparkle-burst';
      wrap.style.left = `${cx}px`;
      wrap.style.top = `${cy}px`;
      const colors = ['#00E08E', '#F5C451', '#5EEAD4', '#FDE68A', '#34D399'];
      for (let i = 0; i < 14; i++) {
        const pt = document.createElement('span');
        pt.className = 'mw-sparkle-pt';
        const angle = (Math.PI * 2 * i) / 14 + (Math.random() * 0.35);
        const dist = 26 + Math.random() * 44;
        pt.style.setProperty('--tx', `${Math.cos(angle) * dist}px`);
        pt.style.setProperty('--ty', `${Math.sin(angle) * dist}px`);
        pt.style.background = colors[i % colors.length];
        wrap.appendChild(pt);
      }
      document.body.appendChild(wrap);
      setTimeout(() => wrap.remove(), 850);
    } catch (_) {}
  }

  function initMizanWalkthrough() {
    const STORE_KEY = 'mizan_walkthrough_v22';
    const loadWT = () => {
      try {
        const raw = localStorage.getItem(STORE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (_) {}
      return {
        welcomeDone: false,
        wizardDone: false,
        tourDone: false,
        checklistDismissed: false,
        steps: { tour: false, payday: false, account: false, cloud: false }
      };
    };
    const saveWT = (wt) => {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(wt)); } catch (_) {}
      try {
        if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Preferences) {
          window.Capacitor.Plugins.Preferences.set({ key: STORE_KEY, value: JSON.stringify(wt) }).catch(() => {});
        }
      } catch (_) {}
    };

    const wt = loadWT();
    const isAr = () => state && state.lang === 'ar';
    const t = (en, ar) => isAr() ? ar : en;

    // Auto-sync checklist completion with real app state
    const syncAutoSteps = () => {
      const store = loadAuthStore();
      if (store && store.session && store.session.cloud) wt.steps.cloud = true;
      if (state.accounts && state.accounts.length > 2) wt.steps.account = true;
      if (state.paydayDay && state.onboardingDone) wt.steps.payday = true;
    };

    // --- A. HOME "GET MIZAN READY" CHECKLIST CARD ---
    const readyCard = document.getElementById('mizan-ready-card');
    const readyList = document.getElementById('mw-ready-list');
    const readyFill = document.getElementById('mw-ready-bar-fill');
    const readySub = document.getElementById('mw-ready-progress-txt');
    const readyHeading = document.getElementById('mw-ready-heading');
    const readyMascotBtn = document.getElementById('mw-ready-mascot-btn');
    const readyDismiss = document.getElementById('mw-ready-dismiss');

    const renderReadyCard = () => {
      if (!readyCard || !readyList) return;
      syncAutoSteps();
      if (wt.checklistDismissed) {
        readyCard.classList.add('hidden');
        return;
      }
      readyCard.classList.remove('hidden');
      const items = [
        { id: 'tour', icon: '✦', title: t('Take the interactive tour', 'خذ الجولة التفاعلية'), sub: t('8-step full-app guide with Mizi', 'دليل شامل من 8 خطوات مع ميزي') },
        { id: 'payday', icon: '📅', title: t('Set your salary cycle & payday', 'حدد دورة راتبك ويوم الصرف'), sub: t(`Current payday: day ${state.paydayDay || 25}`, `يوم الراتب الحالي: ${state.paydayDay || 25}`) },
        { id: 'account', icon: '🏦', title: t('Add your bank or wallet', 'أضف حسابك البنكي أو محفظتك'), sub: t('Track balances, cards & gold', 'تابع الأرصدة والبطاقات والذهب') },
        { id: 'cloud', icon: '☁️', title: t('Connect Cloud Sync or Backup', 'فعّل المزامنة السحابية أو النسخ'), sub: t('Keep your wealth safely backed up', 'احفظ بياناتك المالية بأمان') }
      ];
      const doneCount = items.filter((it) => wt.steps[it.id]).length;
      if (readyHeading) readyHeading.textContent = t('Get Mizan ready', 'جهّز ميزان');
      if (readySub) readySub.textContent = t(`${doneCount} of ${items.length} done`, `تم إنجاز ${doneCount} من ${items.length}`);
      if (readyFill) readyFill.style.width = `${Math.round((doneCount / items.length) * 100)}%`;
      if (readyMascotBtn) readyMascotBtn.innerHTML = renderMiziSvg(doneCount === items.length ? 'celebrate' : 'wave', 54);

      readyList.innerHTML = items.map((it) => {
        const done = !!wt.steps[it.id];
        return `<button type="button" class="mw-ready-row ${done ? 'done' : ''}" data-ready-id="${it.id}">
          <span class="mw-ready-circle">${done ? '✓' : it.icon}</span>
          <span class="mw-ready-row-txt">
            <div class="mw-ready-row-title">${it.title}</div>
            <div class="mw-ready-row-sub">${it.sub}</div>
          </span>
          <span class="mw-ready-chev">›</span>
        </button>`;
      }).join('');

      readyList.querySelectorAll('.mw-ready-row').forEach((btn) => {
        btn.onclick = () => {
          N.haptic('light');
          const id = btn.dataset.readyId;
          if (id === 'tour') {
            startSpotlightTour();
          } else if (id === 'payday') {
            wt.steps.payday = true;
            saveWT(wt);
            triggerMiziSparkles(btn);
            setActiveView('settings');
            openSettingsPage('salary');
            renderReadyCard();
          } else if (id === 'account') {
            wt.steps.account = true;
            saveWT(wt);
            setActiveView('accounts');
            renderReadyCard();
            setTimeout(() => {
              showContextualSpotlight(
                '#add-custom-account-btn',
                t('Add a bank or wallet', 'أضف بنكاً أو محفظة'),
                t('Tap here to add your salary bank, savings vault, or credit card.', 'اضغط هنا لإضافة حساب راتبك أو بطاقتك.'),
                'point'
              );
            }, 340);
          } else if (id === 'cloud') {
            wt.steps.cloud = true;
            saveWT(wt);
            triggerMiziSparkles(btn);
            setActiveView('settings');
            openSettingsPage('account');
            renderReadyCard();
          }
        };
      });
    };

    if (readyMascotBtn) readyMascotBtn.onclick = () => { N.haptic('light'); startSpotlightTour(); };
    if (readyCard) {
      readyCard.addEventListener('click', (ev) => {
        const row = ev.target && ev.target.closest ? ev.target.closest('.mw-ready-row') : null;
        if (!row) return;
        const id = row.dataset.readyId;
        if (id === 'tour') {
          ev.preventDefault();
          ev.stopPropagation();
          N.haptic('light');
          startSpotlightTour();
        }
      });
    }
    if (readyDismiss) readyDismiss.onclick = () => { N.haptic('light'); wt.checklistDismissed = true; saveWT(wt); renderReadyCard(); };

    // --- B. INTERACTIVE 5-STEP SPOTLIGHT WALKTHROUGH ---
    const spotOverlay = document.getElementById('mw-spotlight-overlay');
    const spotCutout = document.getElementById('mw-spot-cutout');
    const spotRing = document.getElementById('mw-spot-ring');
    const spotCard = document.getElementById('mw-spot-card');
    const spotMascot = document.getElementById('mw-spot-mascot');
    const spotStepEl = document.getElementById('mw-spot-step');
    const spotTitleEl = document.getElementById('mw-spot-title');
    const spotDescEl = document.getElementById('mw-spot-desc');
    const spotSkipBtn = document.getElementById('mw-spot-skip');
    const spotBackBtn = document.getElementById('mw-spot-back');
    const spotNextBtn = document.getElementById('mw-spot-next');

    let spotSteps = [];
    let spotIdx = 0;

    const getVisibleTarget = (selectors) => {
      for (const sel of selectors) {
        const el = document.querySelector(sel);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.width > 6 && r.height > 6) return el;
        }
      }
      return null;
    };

    const positionSpotlight = (el, pad = 6, isNavTarget = false) => {
      if (!spotRing || !spotCard) return;
      const vw = window.innerWidth || 390;
      const vh = window.innerHeight || 844;
      let r = el ? el.getBoundingClientRect() : null;
      if (!r || r.width < 8 || r.height < 8 || r.bottom < 10 || r.top > vh - 10) {
        r = { left: vw / 2 - 140, top: Math.max(96, vh * 0.22), width: 280, height: 140 };
      }
      const topLimit = 12;
      const bottomLimit = isNavTarget ? (vh - 6) : (vh - 96);
      const rawTop = Math.max(topLimit, r.top - pad);
      const rawBottom = Math.min(bottomLimit, r.bottom + pad);
      const x = Math.max(6, r.left - pad);
      const y = Math.min(rawTop, bottomLimit - 64);
      const w = Math.max(44, Math.min(vw - x - 6, r.width + pad * 2));
      let targetEl = el;
      if (targetEl && !isNavTarget && r.height > vh * 0.56) {
        const innerCard = targetEl.querySelector('.settings-menu-card, .wallet-card, .option-a-hero, .card');
        if (innerCard) {
          const ir = innerCard.getBoundingClientRect();
          if (ir.width > 40 && ir.height > 40 && ir.height <= vh * 0.62) {
            targetEl = innerCard;
            r = ir;
          }
        }
      }
      const adjTop = Math.max(topLimit, r.top - pad);
      const adjBottom = Math.min(bottomLimit, r.bottom + pad);
      const finalY = Math.min(adjTop, bottomLimit - 64);
      const h = Math.max(56, Math.min(bottomLimit - finalY, Math.max(56, adjBottom - finalY)));
      const isRound = Boolean(el && (el.id === 'mobile-fab-add' || el.classList.contains('fab-add')));

      const finalX = Math.max(6, r.left - pad);
      const finalW = Math.max(44, Math.min(vw - finalX - 6, r.width + pad * 2));
      spotRing.style.borderRadius = isRound ? '50%' : '18px';
      spotRing.style.left = `${finalX}px`;
      spotRing.style.top = `${finalY}px`;
      spotRing.style.width = `${finalW}px`;
      spotRing.style.height = `${h}px`;

      // Smart collision placement: place tooltip below if room, otherwise neatly above target
      const cardH = spotCard.offsetHeight || 205;
      const cardW = spotCard.offsetWidth || Math.min(340, vw - 28);
      const spaceBelow = (isNavTarget ? vh : bottomLimit) - (finalY + h) - 14;
      const spaceAbove = finalY - 58;
      let cardTop;
      if (spaceBelow >= cardH + 12) {
        cardTop = finalY + h + 16;
      } else if (spaceAbove >= cardH + 12) {
        cardTop = finalY - cardH - 22;
      } else {
        cardTop = Math.max(58, Math.min(bottomLimit - cardH - 12, vh / 2 - cardH / 2));
      }
      const cardLeft = Math.max(14, Math.min(vw - cardW - 14, x + w / 2 - cardW / 2));
      spotCard.style.top = `${cardTop}px`;
      spotCard.style.left = `${cardLeft}px`;
    };

    const renderSpotStep = () => {
      if (!spotOverlay || !spotSteps.length) return;
      const step = spotSteps[spotIdx];
      if (step.view) {
        setActiveView(step.view);
        if (step.view === 'pulse') {
          const ph = document.getElementById('pulse-home');
          const pd = document.getElementById('pulse-drilldown');
          if (ph) ph.classList.remove('hidden');
          if (pd) pd.classList.add('hidden');
          document.body.classList.remove('subpage-open');
        } else if (step.view === 'settings') {
          openSettingsPage(null);
        } else if (step.view === 'wealth' && step.wealthSub && typeof setWealthSub === 'function') {
          setWealthSub(step.wealthSub);
        }
      }
      spotCard.dir = isAr() ? 'rtl' : 'ltr';
      if (spotStepEl) spotStepEl.textContent = spotSteps.length > 1 ? t(`${spotIdx + 1} of ${spotSteps.length}`, `${spotIdx + 1} من ${spotSteps.length}`) : t('Quick tip', 'نصيحة سريعة');
      if (spotTitleEl) spotTitleEl.textContent = step.title;
      if (spotDescEl) spotDescEl.textContent = step.desc;
      if (spotMascot) spotMascot.innerHTML = renderMiziSvg(step.mood || 'point', 66);
      if (spotSkipBtn) spotSkipBtn.textContent = t('Skip', 'تخطي');
      if (spotBackBtn) {
        spotBackBtn.textContent = t('Back', 'رجوع');
        spotBackBtn.classList.toggle('hidden', spotIdx === 0);
      }
      if (spotNextBtn) {
        const isLast = spotIdx === spotSteps.length - 1;
        spotNextBtn.textContent = isLast ? t('Got it', 'فهمت') : t('Next', 'التالي');
      }

      const scrollAndMeasure = () => {
        const target = getVisibleTarget(step.selectors);
        if (target && !step.noScroll) {
          const ws = document.querySelector('.workspace');
          if (ws && ws.contains(target) && ws.scrollHeight > ws.clientHeight + 8) {
            const wsRect = ws.getBoundingClientRect();
            const tRect = target.getBoundingClientRect();
            const desired = Math.max(0, tRect.top - wsRect.top + ws.scrollTop - 86);
            ws.scrollTop = desired;
          } else {
            try { target.scrollIntoView({ behavior: 'auto', block: 'center' }); } catch (_) {}
          }
        }
        positionSpotlight(getVisibleTarget(step.selectors), step.pad || 6, Boolean(step.isNav));
      };

      // Run after setActiveView's rAF scrollAllToTop() finishes so scroll position sticks on iOS
      scrollAndMeasure();
      setTimeout(scrollAndMeasure, 90);
      setTimeout(scrollAndMeasure, 240);
    };

    const closeSpotlight = (completed = false) => {
      if (!spotOverlay) return;
      spotOverlay.classList.add('hidden');
      document.body.classList.remove('tour-active');
      syncSubpageScrollLock();
      if (completed) {
        wt.tourDone = true;
        wt.steps.tour = true;
        saveWT(wt);
        renderReadyCard();
        triggerMiziSparkles(readyMascotBtn || spotCard);
        N.haptic('success');
      }
    };

    const startSpotlightTour = () => {
      if (!spotOverlay) return;
      spotSteps = [
        {
          view: 'pulse',
          selectors: ['section.daybook.option-a-hero', '#hero-balance'],
          title: t('Your Salary Cycle Balance', 'رصيد دورة راتبك'),
          desc: t('Tracks your safe-to-spend balance, income, spending, and reserved recurring bills for every payday cycle.', 'يتابع المبلغ المتاح للصرف والدخل والمصاريف والفواتير المتكررة لكل دورة راتب.'),
          mood: 'wave'
        },
        {
          view: 'pulse',
          selectors: ['#mizan-ai-coach', '#pulse-upcoming-bills'],
          title: t('On-Device AI Coach & Bills', 'المدرب المالي والفواتير'),
          desc: t('Ask anything about your spending leaks, bills, gold, or whether you can afford a purchase—100% private on your phone.', 'اسأل عن تسرب المصاريف أو الفواتير أو الذهب أو قدرتك على الشراء بخصوصية تامة.'),
          mood: 'think'
        },
        {
          view: 'pulse',
          selectors: ['#mobile-fab-add', '#sidebar-quick-add'],
          title: t('Quick-Add Any Transaction', 'إضافة سريعة لأي عملية'),
          desc: t('Tap + anytime to log an expense, salary, transfer, or savings entry in two seconds.', 'اضغط على + في أي وقت لتسجيل مصروف أو دخل أو تحويل في ثانيتين.'),
          mood: 'point',
          noScroll: true,
          isNav: true
        },
        {
          view: 'accounts',
          selectors: ['#accounts-home-wrap .wallet-card', '#accounts-home-wrap', '#view-accounts'],
          title: t('Wallets, Cards & Home Remittances', 'المحافظ والبطاقات والحوالات'),
          desc: t('Manage your salary bank, savings vault, credit cards, and Home/Remittance wallet across 32 currencies.', 'أدر حساب الراتب والادخار والبطاقات ومحفظة التحويل لبلدك بـ 32 عملة.'),
          mood: 'point'
        },
        {
          view: 'wealth',
          wealthSub: 'assets',
          selectors: ['#wealth-assets-home .card', '#wealth-assets-home .settings-menu-card', '#wealth-assets-home'],
          title: t('Investments, Stocks & 24K Gold', 'الاستثمارات والأسهم والذهب'),
          desc: t('Track GCC, US, and PSX stocks, Sukuk, ETFs, and live 24K/22K/21K gold holdings in one net worth view.', 'تابع أسهم الخليج وأمريكا وباكستان والصكوك والذهب عيار 24 و22 و21 في مكان واحد.'),
          mood: 'wave'
        },
        {
          view: 'wealth',
          wealthSub: 'zakat',
          selectors: ['#wealth-sub-zakat .card-surface', '#wealth-sub-zakat .card', '#wealth-sub-zakat'],
          title: t('4-Madhhab Zakat Calculator', 'حاسبة الزكاة على المذاهب الأربعة'),
          desc: t('Auto-calculates Nisab, Hawl, cash, stocks, and gold Zakat using Hanafi, Shafi\'i, Maliki, or Hanbali rules.', 'تحسب النصاب والحول وزكاة النقد والأسهم والذهب تلقائياً وفق المذاهب الأربعة.'),
          mood: 'think'
        },
        {
          view: 'settings',
          selectors: ['#settings-menu-home .settings-menu-card:last-of-type', '#menu-row-auth', '#settings-finder'],
          title: t('Backups, Face ID & Settings', 'النسخ الاحتياطي والإعدادات'),
          desc: t('Customize your salary payday, recurring bills, Face ID lock, Google Cloud Sync, and Arabic/English language.', 'خصّص يوم الراتب والفواتير وقفل Face ID والنسخ السحابي واللغة العربية أو الإنجليزية.'),
          mood: 'point'
        },
        {
          view: 'pulse',
          selectors: ['#mizan-ready-card', '#mnav-settings', '[data-nav="settings"]'],
          title: t('Mizi Is Always Here', 'ميزي معك دائماً'),
          desc: t('Tap Mizi on your Home checklist or open Settings → How to use Mizan anytime to replay this full tour.', 'اضغط على ميزي في الشاشة الرئيسية أو من الإعدادات لإعادة هذه الجولة في أي وقت.'),
          mood: 'celebrate'
        }
      ];
      spotIdx = 0;
      spotOverlay.classList.remove('hidden');
      document.body.classList.add('tour-active');
      renderSpotStep();
    };

    const showContextualSpotlight = (selector, title, desc, mood = 'point') => {
      if (!spotOverlay) return;
      spotSteps = [{ selectors: [selector], title, desc, mood }];
      spotIdx = 0;
      spotOverlay.classList.remove('hidden');
      document.body.classList.add('tour-active');
      renderSpotStep();
    };

    if (spotOverlay && !spotOverlay.dataset.touchLocked) {
      spotOverlay.dataset.touchLocked = '1';
      spotOverlay.addEventListener('touchmove', (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
    }
    if (spotSkipBtn) spotSkipBtn.onclick = () => { N.haptic('light'); closeSpotlight(false); };
    if (spotBackBtn) spotBackBtn.onclick = () => {
      N.haptic('light');
      if (spotIdx > 0) { spotIdx--; renderSpotStep(); }
    };
    if (spotNextBtn) spotNextBtn.onclick = () => {
      N.haptic('light');
      if (spotIdx < spotSteps.length - 1) {
        spotIdx++;
        renderSpotStep();
      } else {
        closeSpotlight(spotSteps.length > 1);
      }
    };
    window.addEventListener('resize', () => {
      if (spotOverlay && !spotOverlay.classList.contains('hidden') && spotSteps[spotIdx]) {
        const tEl = getVisibleTarget(spotSteps[spotIdx].selectors);
        positionSpotlight(tEl, spotSteps[spotIdx].pad || 8);
      }
    });

    // --- C. ANIMATED WELCOME SCREEN (LIVE MINI-PHONE PREVIEW) ---
    const welcomeScreen = document.getElementById('mw-welcome-screen');
    const welcomeMascot = document.getElementById('mw-welcome-mascot');
    const welcomeBeginBtn = document.getElementById('mw-welcome-begin');
    const welcomeSkipBtn = document.getElementById('mw-welcome-skip');
    const pausePreviewBtn = document.getElementById('mw-preview-pause');
    const mockScenes = welcomeScreen ? Array.from(welcomeScreen.querySelectorAll('.mw-mock-scene')) : [];
    const mockDots = welcomeScreen ? Array.from(welcomeScreen.querySelectorAll('#mw-mock-dots span')) : [];
    let mockIdx = 0;
    let mockPaused = false;
    let mockTimer = null;

    const showMockScene = (idx) => {
      mockIdx = idx % Math.max(1, mockScenes.length);
      mockScenes.forEach((s, i) => s.classList.toggle('active', i === mockIdx));
      mockDots.forEach((d, i) => d.classList.toggle('active', i === mockIdx));
    };
    const startMockLoop = () => {
      if (mockTimer) clearInterval(mockTimer);
      mockTimer = setInterval(() => {
        if (!mockPaused && welcomeScreen && !welcomeScreen.classList.contains('hidden')) {
          showMockScene(mockIdx + 1);
        }
      }, 3200);
    };
    if (pausePreviewBtn) {
      pausePreviewBtn.onclick = () => {
        mockPaused = !mockPaused;
        pausePreviewBtn.textContent = mockPaused ? '▶' : '❚❚';
        pausePreviewBtn.setAttribute('aria-label', mockPaused ? 'Play preview animation' : 'Pause preview animation');
      };
    }

    const openWelcome = () => {
      if (!welcomeScreen) return;
      if (welcomeMascot) welcomeMascot.innerHTML = renderMiziSvg('wave', 72);
      welcomeScreen.classList.remove('hidden');
      showMockScene(0);
      startMockLoop();
    };
    const closeWelcome = () => {
      if (welcomeScreen) welcomeScreen.classList.add('hidden');
      if (mockTimer) { clearInterval(mockTimer); mockTimer = null; }
    };

    // --- D. 4-STEP CALM SETUP WIZARD ---
    const wizScreen = document.getElementById('mw-wizard-screen');
    const wizBackBtn = document.getElementById('mw-wiz-back');
    const wizStepTxt = document.getElementById('mw-wiz-step-txt');
    const wizMascot = document.getElementById('mw-wiz-mascot');
    const wizNextBtn = document.getElementById('mw-wiz-next');
    const wizNextLbl = document.getElementById('mw-wiz-next-lbl');
    const wizSkipBtn = document.getElementById('mw-wiz-skip');
    const wizCurrList = document.getElementById('mw-wiz-curr-list');
    const wizCurrSearch = document.getElementById('mw-wiz-curr-search');
    const wizIncomeIn = document.getElementById('mw-wiz-income');
    const wizPaydayIn = document.getElementById('mw-wiz-payday');
    const wizBalanceIn = document.getElementById('mw-wiz-balance');

    const CURRENCY_CATALOG = [
      { code: 'QAR', name: 'Qatari Riyal', sym: 'QAR' },
      { code: 'SAR', name: 'Saudi Riyal', sym: 'SAR' },
      { code: 'AED', name: 'UAE Dirham', sym: 'AED' },
      { code: 'OMR', name: 'Omani Rial', sym: 'OMR' },
      { code: 'KWD', name: 'Kuwaiti Dinar', sym: 'KWD' },
      { code: 'BHD', name: 'Bahraini Dinar', sym: 'BHD' },
      { code: 'USD', name: 'US Dollar', sym: '$' },
      { code: 'EUR', name: 'Euro', sym: '€' },
      { code: 'GBP', name: 'British Pound', sym: '£' }
    ];

    let wizStep = 1;
    let wizLang = (state && state.lang === 'ar') ? 'ar' : 'en';
    let wizCurr = (state && state.currency) || 'QAR';

    const renderWizCurrencies = (filter = '') => {
      if (!wizCurrList) return;
      const q = filter.trim().toLowerCase();
      const rows = CURRENCY_CATALOG.filter((c) => !q || c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q));
      wizCurrList.innerHTML = rows.map((c) => `
        <button type="button" class="mw-wiz-choice ${c.code === wizCurr ? 'active' : ''}" data-wiz-curr="${c.code}">
          <div class="mw-wiz-curr-left">
            <span class="mw-wiz-curr-code">${c.code}</span>
            <div><strong>${c.name}</strong><small>${c.code}</small></div>
          </div>
          <span class="mw-wiz-check">✓</span>
        </button>`).join('');
      wizCurrList.querySelectorAll('[data-wiz-curr]').forEach((b) => {
        b.onclick = () => {
          N.haptic('light');
          wizCurr = b.dataset.wizCurr;
          renderWizCurrencies(wizCurrSearch ? wizCurrSearch.value : '');
        };
      });
    };
    if (wizCurrSearch) wizCurrSearch.addEventListener('input', () => renderWizCurrencies(wizCurrSearch.value));

    if (wizScreen) {
      wizScreen.querySelectorAll('[data-wiz-lang]').forEach((btn) => {
        btn.onclick = () => {
          N.haptic('light');
          wizLang = btn.dataset.wizLang;
          wizScreen.querySelectorAll('[data-wiz-lang]').forEach((b) => b.classList.toggle('active', b === btn));
          wizScreen.dir = wizLang === 'ar' ? 'rtl' : 'ltr';
        };
      });
    }

    const syncWizardUI = () => {
      if (!wizScreen) return;
      wizScreen.dir = wizLang === 'ar' ? 'rtl' : 'ltr';
      wizScreen.querySelectorAll('[data-wiz-pane]').forEach((p) => {
        p.classList.toggle('hidden', Number(p.dataset.wizPane) !== wizStep);
      });
      wizScreen.querySelectorAll('[data-wiz-seg]').forEach((s) => {
        s.classList.toggle('active', Number(s.dataset.wizSeg) <= wizStep);
      });
      const ar = wizLang === 'ar';
      if (wizStepTxt) wizStepTxt.textContent = ar ? `الخطوة ${wizStep} من 4` : `Step ${wizStep} of 4`;
      const moods = ['shield', 'think', 'think', 'celebrate'];
      if (wizMascot) wizMascot.innerHTML = renderMiziSvg(moods[wizStep - 1] || 'wave', 46);
      if (wizNextLbl) wizNextLbl.textContent = wizStep === 4 ? (ar ? 'إنهاء وبدء الجولة' : 'Finish & Start Tour') : (ar ? 'متابعة' : 'Continue');
      if (wizSkipBtn) wizSkipBtn.classList.toggle('hidden', wizStep < 3);
      const b1 = document.getElementById('mw-wiz-curr-badge-1');
      const b2 = document.getElementById('mw-wiz-curr-badge-2');
      if (b1) b1.textContent = wizCurr;
      if (b2) b2.textContent = wizCurr;
      if (wizStep === 2) renderWizCurrencies(wizCurrSearch ? wizCurrSearch.value : '');
    };

    const openWizard = () => {
      if (!wizScreen) return;
      wizStep = 1;
      wizLang = (state && state.lang === 'ar') ? 'ar' : 'en';
      wizCurr = (state && state.currency) || 'QAR';
      if (wizPaydayIn) wizPaydayIn.value = state.paydayDay || 25;
      const wizRemitEl = document.getElementById('mw-wiz-remit');
      if (wizRemitEl && C && C.REMITTANCE_WALLETS) {
        wizRemitEl.innerHTML = Object.values(C.REMITTANCE_WALLETS)
          .map((r) => `<option value="${r.code}">${r.flag} ${r.code} — ${r.country}</option>`)
          .join('') + '<option value="NONE">Hide Home Wallet</option>';
        wizRemitEl.value = (state.modules && state.modules.homeWallet) ? (state.remitCurrency || 'PKR') : 'NONE';
      }
      wizScreen.querySelectorAll('[data-wiz-lang]').forEach((b) => b.classList.toggle('active', b.dataset.wizLang === wizLang));
      syncWizardUI();
      wizScreen.classList.remove('hidden');
    };

    const finishWizard = (launchTour = true) => {
      if (wizCurr && wizCurr !== state.currency && typeof switchBaseCurrency === 'function') {
        try { switchBaseCurrency(wizCurr); } catch (_) { state.currency = wizCurr; }
      }
      state.lang = wizLang;
      const pDay = wizPaydayIn ? Math.max(1, Math.min(31, parseInt(wizPaydayIn.value, 10) || 25)) : (state.paydayDay || 25);
      state.paydayDay = pDay;
      const wizRemitEl = document.getElementById('mw-wiz-remit');
      if (wizRemitEl) {
        if (wizRemitEl.value === 'NONE') {
          if (state.modules) state.modules.homeWallet = false;
        } else {
          if (state.modules) state.modules.homeWallet = true;
          state.remitCurrency = wizRemitEl.value;
        }
      }
      const incVal = wizIncomeIn ? parseFloat(wizIncomeIn.value) : 0;
      if (incVal > 0 && state.budget) {
        state.budget.monthlyIncomeMinor = Math.round(incVal * 100);
      }
      const balVal = wizBalanceIn ? parseFloat(wizBalanceIn.value) : 0;
      if (balVal > 0 && state.accounts && state.accounts[0]) {
        state.accounts[0].balanceMinor = Math.round(balVal * 100);
      }
      state.onboardingDone = true;
      wt.welcomeDone = true;
      wt.wizardDone = true;
      wt.steps.payday = true;
      wt.checklistDismissed = false;
      saveWT(wt);
      persistState();
      if (wizScreen) wizScreen.classList.add('hidden');
      renderAll();
      renderReadyCard();
      if (launchTour) {
        setTimeout(() => startSpotlightTour(), 320);
      }
    };

    if (welcomeBeginBtn) welcomeBeginBtn.onclick = () => { N.haptic('light'); closeWelcome(); openWizard(); };
    if (welcomeSkipBtn) welcomeSkipBtn.onclick = () => {
      N.haptic('light');
      closeWelcome();
      wt.welcomeDone = true;
      wt.wizardDone = true;
      state.onboardingDone = true;
      saveWT(wt);
      persistState();
      renderReadyCard();
    };
    if (wizBackBtn) wizBackBtn.onclick = () => {
      N.haptic('light');
      if (wizStep > 1) { wizStep--; syncWizardUI(); }
      else { if (wizScreen) wizScreen.classList.add('hidden'); openWelcome(); }
    };
    if (wizNextBtn) wizNextBtn.onclick = () => {
      N.haptic('light');
      if (wizStep < 4) { wizStep++; syncWizardUI(); }
      else { finishWizard(true); }
    };
    if (wizSkipBtn) wizSkipBtn.onclick = () => {
      N.haptic('light');
      if (wizStep < 4) { wizStep++; syncWizardUI(); }
      else { finishWizard(true); }
    };

    // Re-wire Settings -> "How to use Mizan" to open the new Animated Welcome & Guide
    const setObBtn = document.getElementById('settings-onboarding-btn');
    if (setObBtn) {
      const clone = setObBtn.cloneNode(true);
      setObBtn.parentNode.replaceChild(clone, setObBtn);
      clone.addEventListener('click', () => {
        N.haptic('light');
        wt.checklistDismissed = false;
        saveWT(wt);
        renderReadyCard();
        openWelcome();
      });
    }

    // Expose globally for easy replay or debugging
    window.mizanStartTour = startSpotlightTour;
    window.mizanOpenWelcome = openWelcome;
    renderReadyCard();

    // Auto-launch Welcome ONLY for brand-new installs after auth closes
    if (IS_BRAND_NEW_INSTALL && !state.onboardingDone && !wt.welcomeDone) {
      const checkAuthAndLaunch = () => {
        const authEl = document.getElementById('mizan-auth-screen');
        if (!authEl || authEl.classList.contains('hidden')) {
          openWelcome();
        } else {
          setTimeout(checkAuthAndLaunch, 600);
        }
      };
      setTimeout(checkAuthAndLaunch, 500);
    }
  }

  let appActions = { openAppLock: () => {} };
  let autoSubLogged = 0;
  try {
    appActions = bindEvents();
    bindOnboardingAndReport();
    autoSubLogged = processMonthlySubscriptions();
    setActiveView(state.activeView || 'pulse');
    state.accSub = 'wallets';
    setWealthSub(state.wealthSub || 'assets');
    openSettingsPage(null);
    renderAll();
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initMizanWalkthrough(), { once: true });
    } else {
      initMizanWalkthrough();
    }
  } finally {
    N.hideSplash();
  }
  if (state.pinHash || state.biometricCredId) appActions.openAppLock();
  // A one-shot intake on load plus new links from the native iOS wrapper.
  if (typeof N.bindBankSmsUrl === 'function') N.bindBankSmsUrl(intakeBankSmsUrl);
  window.addEventListener('hashchange', consumeBrowserSmsLink);
  consumeBrowserSmsLink();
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
