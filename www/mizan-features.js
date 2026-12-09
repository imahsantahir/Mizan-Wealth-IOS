// ============================================================================
// Mizan Wealth — Feature Suite:
// 1. Accessible Modal Focus Trap, Esc & History Back-Button Support
// 2. SMS Review Queue + Clipboard Paste + Android Share Target
// 3. Per-Category Budgets & Written Financial Insights + End-of-Period Summary
// 4. Transaction Splits & Receipt Image Compression/Viewer
// 5. Spouse / Household Sharing & Partner File Merge
// 6. Bank Statement CSV Import & Lazy ExcelJS Loader
// 7. Chart Accessible Data Tables
// ============================================================================
(function () {
  // --- 1. Modal Focus Trap, Escape & Back-Button Manager ---
  const modalStack = [];
  const triggerStack = [];
  let handlingPopstate = false;

  function getFocusableElements(container) {
    if (!container) return [];
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]):not(.hidden), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => {
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden' && el.offsetParent !== null;
    });
  }

  function isModalOpen(el) {
    if (!el) return false;
    return el.classList.contains('open') || (!el.classList.contains('hidden') && el.getAttribute('role') === 'dialog');
  }

  function registerModalOpen(modalId, closeFn) {
    const el = document.getElementById(modalId);
    if (!el) return;
    if (document.activeElement && document.activeElement !== document.body) {
      triggerStack.push({ id: modalId, el: document.activeElement });
    }
    const existingIdx = modalStack.findIndex((m) => m.id === modalId);
    if (existingIdx !== -1) modalStack.splice(existingIdx, 1);
    modalStack.push({ id: modalId, closeFn });

    if (window.history && window.history.pushState && !handlingPopstate) {
      try {
        window.history.pushState({ mizanModal: modalId }, '');
      } catch (e) {}
    }

    setTimeout(() => {
      const focusables = getFocusableElements(el);
      const firstInput = focusables.find((f) => !f.hasAttribute('data-close-window') && !f.id.startsWith('close-')) || focusables[0];
      if (firstInput && typeof firstInput.focus === 'function') {
        firstInput.focus();
      }
    }, 30);
  }

  function registerModalClose(modalId, skipHistoryBack = false) {
    const idx = modalStack.findIndex((m) => m.id === modalId);
    if (idx !== -1) modalStack.splice(idx, 1);

    const trigIdx = triggerStack.findIndex((t) => t.id === modalId);
    if (trigIdx !== -1) {
      const trig = triggerStack.splice(trigIdx, 1)[0];
      if (trig && trig.el && typeof trig.el.focus === 'function' && document.body.contains(trig.el)) {
        setTimeout(() => trig.el.focus(), 10);
      }
    }

    if (!skipHistoryBack && !handlingPopstate && window.history && window.history.state && window.history.state.mizanModal === modalId) {
      try {
        handlingPopstate = true;
        window.history.back();
        setTimeout(() => { handlingPopstate = false; }, 60);
      } catch (e) {
        handlingPopstate = false;
      }
    }
  }

  document.addEventListener('keydown', (e) => {
    if (modalStack.length === 0) return;
    const top = modalStack[modalStack.length - 1];
    const el = document.getElementById(top.id);
    if (!el || !isModalOpen(el)) return;

    if (e.key === 'Escape') {
      // Do not close mandatory initial onboarding if close button is hidden
      if (top.id === 'onboarding-modal') {
        const closeOb = document.getElementById('close-onboarding-btn');
        if (closeOb && closeOb.classList.contains('hidden')) return;
      }
      e.preventDefault();
      if (typeof top.closeFn === 'function') top.closeFn();
      return;
    }

    if (e.key === 'Tab') {
      const focusables = getFocusableElements(el);
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey) {
        if (document.activeElement === first || !el.contains(document.activeElement)) {
          e.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !el.contains(document.activeElement)) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  window.addEventListener('popstate', () => {
    if (handlingPopstate) return;
    if (modalStack.length > 0) {
      const top = modalStack[modalStack.length - 1];
      if (top.id === 'onboarding-modal') {
        const closeOb = document.getElementById('close-onboarding-btn');
        if (closeOb && closeOb.classList.contains('hidden')) return;
      }
      handlingPopstate = true;
      try {
        if (typeof top.closeFn === 'function') top.closeFn(true);
      } finally {
        setTimeout(() => { handlingPopstate = false; }, 50);
      }
    }
  });

  // --- 2. Accessible In-App Prompt Modal (Replaces window.prompt) ---
  function askInputDialog({ title, message, label, placeholder = '', inputType = 'text', inputMode = 'text', defaultValue = '', confirmText = 'Confirm' }) {
    return new Promise((resolve) => {
      const modal = document.getElementById('win-prompt-dialog');
      const titleEl = document.getElementById('prompt-dialog-title');
      const msgEl = document.getElementById('prompt-dialog-msg');
      const lblEl = document.getElementById('prompt-dialog-label');
      const inpEl = document.getElementById('prompt-dialog-input');
      const formEl = document.getElementById('prompt-dialog-form');
      const cancelBtn = document.getElementById('prompt-dialog-cancel');
      const closeBtn = document.getElementById('prompt-dialog-close');
      const submitBtn = document.getElementById('prompt-dialog-submit');
      if (!modal || !inpEl || !formEl) {
        resolve(window.prompt(message || title, defaultValue));
        return;
      }

      if (titleEl) titleEl.textContent = title || 'Input';
      if (msgEl) {
        msgEl.textContent = message || '';
        msgEl.classList.toggle('hidden', !message);
      }
      if (lblEl) lblEl.textContent = label || 'Value';
      if (submitBtn) submitBtn.textContent = confirmText || 'Confirm';
      inpEl.type = inputMode === 'decimal' ? 'text' : inputType;
      inpEl.setAttribute('inputmode', inputMode);
      inpEl.placeholder = placeholder;
      inpEl.value = (inputMode === 'decimal' && defaultValue) ? formatCommaNumberInput(defaultValue) : (defaultValue || '');

      let settled = false;
      const cleanup = (val, skipHist = false) => {
        if (settled) return;
        settled = true;
        modal.classList.remove('open');
        registerModalClose('win-prompt-dialog', skipHist);
        formEl.removeEventListener('submit', onSubmit);
        if (cancelBtn) cancelBtn.removeEventListener('click', onCancel);
        if (closeBtn) closeBtn.removeEventListener('click', onCancel);
        modal.removeEventListener('click', onBackdrop);
        resolve(val);
      };
      const onSubmit = (ev) => {
        ev.preventDefault();
        cleanup(inpEl.value);
      };
      const onCancel = (skipHist) => cleanup(null, skipHist === true);
      const onBackdrop = (ev) => {
        if (ev.target === modal) cleanup(null);
      };

      formEl.addEventListener('submit', onSubmit);
      if (cancelBtn) cancelBtn.addEventListener('click', () => onCancel(false));
      if (closeBtn) closeBtn.addEventListener('click', () => onCancel(false));
      modal.addEventListener('click', onBackdrop);

      modal.classList.add('open');
      registerModalOpen('win-prompt-dialog', (skipHist) => onCancel(skipHist));
    });
  }

  // --- 3. Lazy-Load ExcelJS Only When Exporting ---
  let excelJsLoadingPromise = null;
  function loadExcelJsOnDemand() {
    if (typeof window.ExcelJS !== 'undefined') return Promise.resolve(true);
    if (excelJsLoadingPromise) return excelJsLoadingPromise;
    excelJsLoadingPromise = new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js';
      script.async = true;
      const timer = setTimeout(() => {
        excelJsLoadingPromise = null;
        resolve(false);
      }, 10000);
      script.onload = () => {
        clearTimeout(timer);
        resolve(typeof window.ExcelJS !== 'undefined');
      };
      script.onerror = () => {
        clearTimeout(timer);
        excelJsLoadingPromise = null;
        resolve(false);
      };
      document.head.appendChild(script);
    });
    return excelJsLoadingPromise;
  }

  // --- 4. Receipt Image Compression Helper (Client-side Canvas) ---
  function compressReceiptImage(file, maxDim = 900, quality = 0.62) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please select an image file.'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read image file.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Invalid image format.'));
        img.onload = () => {
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          let dataUrl = canvas.toDataURL('image/jpeg', quality);
          if (dataUrl.length > 260000) {
            dataUrl = canvas.toDataURL('image/jpeg', 0.42);
          }
          if (dataUrl.length > 360000) {
            reject(new Error('Receipt image is too large for browser storage. Try cropping it.'));
            return;
          }
          resolve(dataUrl);
        };
        img.src = String(reader.result);
      };
      reader.readAsDataURL(file);
    });
  }

  // --- 5. Expense Split & Category Amount Helpers ---
  function getExpenseCategoryBreakdown(exp) {
    if (exp && Array.isArray(exp.splits) && exp.splits.length > 0) {
      return exp.splits
        .filter((s) => s && s.category && Number(s.amount) > 0)
        .map((s) => ({
          category: s.category,
          amount: Number(s.amount),
          note: s.note || ''
        }));
    }
    return [{
      category: (exp && exp.category) || 'Other',
      amount: Number((exp && exp.amount) || 0),
      note: ''
    }];
  }

  // --- 6. Written Financial Insights Engine ---
  function computeWrittenInsights({
    expenses,
    incomes,
    categoryBudgets,
    currentCycle,
    prevCycle,
    getCycleIdForDate,
    formatMoney,
    daysLeftInCycle
  }) {
    const insights = [];
    const curExp = expenses.filter((e) => getCycleIdForDate(e.dateISO) === currentCycle.id);
    const prevExp = prevCycle ? expenses.filter((e) => getCycleIdForDate(e.dateISO) === prevCycle.id) : [];
    const curIncome = incomes
      .filter((i) => getCycleIdForDate(i.dateISO) === currentCycle.id)
      .reduce((s, i) => s + Number(i.amount || 0), 0);

    const curByCat = {};
    let curTotal = 0;
    curExp.forEach((e) => {
      getExpenseCategoryBreakdown(e).forEach((part) => {
        curByCat[part.category] = (curByCat[part.category] || 0) + part.amount;
        curTotal += part.amount;
      });
    });

    const prevByCat = {};
    let prevTotal = 0;
    prevExp.forEach((e) => {
      getExpenseCategoryBreakdown(e).forEach((part) => {
        prevByCat[part.category] = (prevByCat[part.category] || 0) + part.amount;
        prevTotal += part.amount;
      });
    });

    if (curTotal === 0) {
      insights.push({
        tone: 'neutral',
        text: 'Log expenses or import a statement in this pay period to unlock spending comparisons and trend insights.'
      });
      return insights;
    }

    // 1. Top category share
    const sortedCats = Object.entries(curByCat).sort((a, b) => b[1] - a[1]);
    if (sortedCats.length > 0) {
      const [topCat, topAmt] = sortedCats[0];
      const pct = Math.round((topAmt / curTotal) * 100);
      insights.push({
        tone: 'info',
        text: `${topCat} is your top spending category this period at ${formatMoney(topAmt, 0)} (${pct}% of total spending).`
      });
    }

    // 2. Biggest period-over-period category swing
    let bestSwing = null;
    Object.keys(curByCat).forEach((cat) => {
      const prevAmt = prevByCat[cat] || 0;
      const curAmt = curByCat[cat] || 0;
      if (prevAmt >= 25) {
        const diffPct = ((curAmt - prevAmt) / prevAmt) * 100;
        if (Math.abs(diffPct) >= 15) {
          if (!bestSwing || Math.abs(diffPct) > Math.abs(bestSwing.diffPct)) {
            bestSwing = { cat, diffPct, curAmt, prevAmt };
          }
        }
      }
    });
    if (bestSwing) {
      const dir = bestSwing.diffPct > 0 ? 'up' : 'down';
      const tone = bestSwing.diffPct > 0 ? 'warn' : 'good';
      insights.push({
        tone,
        text: `${bestSwing.cat} is ${dir} ${Math.abs(Math.round(bestSwing.diffPct))}% vs last pay period (${formatMoney(bestSwing.curAmt, 0)} vs ${formatMoney(bestSwing.prevAmt, 0)}).`
      });
    } else if (prevTotal > 0) {
      const totPct = ((curTotal - prevTotal) / prevTotal) * 100;
      const dir = totPct > 0 ? 'up' : 'down';
      insights.push({
        tone: totPct > 10 ? 'warn' : 'good',
        text: `Overall spending is ${dir} ${Math.abs(Math.round(totPct))}% compared to your previous pay period.`
      });
    }

    // 3. Category budget alerts
    if (categoryBudgets && typeof categoryBudgets === 'object') {
      const overCats = [];
      const nearCats = [];
      Object.entries(categoryBudgets).forEach(([cat, limit]) => {
        const lim = Number(limit || 0);
        if (lim <= 0) return;
        const spent = curByCat[cat] || 0;
        const ratio = spent / lim;
        if (ratio > 1) overCats.push({ cat, over: spent - lim });
        else if (ratio >= 0.85) nearCats.push({ cat, pct: Math.round(ratio * 100) });
      });
      if (overCats.length > 0) {
        const topOver = overCats[0];
        insights.push({
          tone: 'warn',
          text: `${topOver.cat} is ${formatMoney(topOver.over, 0)} over its category budget.`
        });
      } else if (nearCats.length > 0) {
        insights.push({
          tone: 'info',
          text: `${nearCats[0].cat} has reached ${nearCats[0].pct}% of its pay-period budget.`
        });
      }
    }

    // 4. Savings pace insight
    if (curIncome > 0) {
      const netRate = Math.round(((curIncome - curTotal) / curIncome) * 100);
      if (netRate >= 20) {
        insights.push({
          tone: 'good',
          text: `You have retained ${netRate}% of this period's income with ${daysLeftInCycle} days left until payday.`
        });
      } else if (netRate < 0) {
        insights.push({
          tone: 'warn',
          text: `Spending currently exceeds this period's logged income by ${formatMoney(curTotal - curIncome, 0)}.`
        });
      }
    }

    return insights.slice(0, 4);
  }

  // --- 7. RFC-4180 CSV Statement Parser ---
  function detectDelimiter(sampleLine) {
    const candidates = [',', ';', '\t'];
    let best = ',';
    let bestCount = -1;
    candidates.forEach((d) => {
      const c = (sampleLine.match(new RegExp(d === '\t' ? '\\t' : d, 'g')) || []).length;
      if (c > bestCount) {
        bestCount = c;
        best = d;
      }
    });
    return best;
  }

  function parseCsvMatrix(rawText) {
    const text = String(rawText || '').replace(/^\uFEFF/, '').trim();
    if (!text) return [];
    const firstLine = text.split(/\r?\n/)[0] || '';
    const delim = detectDelimiter(firstLine);

    const rows = [];
    let row = [];
    let cell = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      const next = text[i + 1];
      if (inQuotes) {
        if (ch === '"' && next === '"') {
          cell += '"';
          i++;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === delim) {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && next === '\n') i++;
        row.push(cell.trim());
        if (row.some((v) => v !== '')) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
    row.push(cell.trim());
    if (row.some((v) => v !== '')) rows.push(row);
    return rows;
  }

  function normalizeCsvDate(raw) {
    const s = String(raw || '').trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
    const isoPrefix = s.match(/^(\d{4})[\/-](\d{1,2})[\/-](\d{1,2})/);
    if (isoPrefix) {
      return `${isoPrefix[1]}-${isoPrefix[2].padStart(2, '0')}-${isoPrefix[3].padStart(2, '0')}`;
    }
    const dmy = s.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
    if (dmy) {
      let d = parseInt(dmy[1], 10);
      let m = parseInt(dmy[2], 10);
      let y = parseInt(dmy[3], 10);
      if (y < 100) y += 2000;
      if (m > 12 && d <= 12) {
        const tmp = d;
        d = m;
        m = tmp;
      }
      if (m >= 1 && m <= 12 && d >= 1 && d <= 31) {
        return `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      }
    }
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) {
      return `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
    }
    return '';
  }

  function parseCsvAmount(raw) {
    if (raw === undefined || raw === null) return NaN;
    let s = String(raw).trim();
    if (!s) return NaN;
    const isParenNeg = /^\(.*\)$/.test(s);
    s = s.replace(/[^0-9.\-]/g, '');
    if (!s || s === '-') return NaN;
    const val = parseFloat(s);
    if (Number.isNaN(val)) return NaN;
    return isParenNeg ? -Math.abs(val) : val;
  }

  function guessCsvColumns(headers) {
    const lower = headers.map((h) => String(h || '').toLowerCase());
    const findIdx = (rx) => lower.findIndex((h) => rx.test(h));
    return {
      dateIdx: findIdx(/\b(date|posted|txn\s*date|value\s*date|time)\b|التاريخ/),
      descIdx: findIdx(/\b(desc|description|merchant|narration|details|memo|payee|particulars|note|label)\b|الوصف|التفاصيل/),
      amountIdx: findIdx(/\b(amount|amt|total|value)\b|المبلغ/),
      debitIdx: findIdx(/\b(debit|withdrawal|outflow|spent|dr)\b|مدين|خصم/),
      creditIdx: findIdx(/\b(credit|deposit|inflow|cr)\b|دائن|إيداع/),
      currencyIdx: findIdx(/\b(curr|currency|ccy)\b|العملة/)
    };
  }

  // --- 8. Accessible Chart Table Builder ---
  function buildChartTableHtml({ caption, headers, rows }) {
    const ths = headers.map((h) => `<th scope="col" class="px-2 py-1.5 text-start font-bold text-slate-700">${h}</th>`).join('');
    const trs = rows.map((r) => `
      <tr class="border-t border-slate-100">
        ${r.map((cell, i) => i === 0
          ? `<th scope="row" class="px-2 py-1.5 text-start font-semibold text-slate-800">${cell}</th>`
          : `<td class="px-2 py-1.5 text-end tabular-nums text-slate-700">${cell}</td>`).join('')}
      </tr>
    `).join('');
    return `
      <table class="w-full text-xs border border-slate-200 rounded-xl overflow-hidden bg-slate-50/70">
        <caption class="sr-only">${caption}</caption>
        <thead class="bg-slate-100"><tr>${ths}</tr></thead>
        <tbody>${trs}</tbody>
      </table>
    `;
  }

  // --- 9. Live Comma Number Formatting Helpers ---
  function parseFormattedNumber(val) {
    if (typeof val === 'number') return val;
    let s = String(val === undefined || val === null ? '' : val).trim();
    if (!s) return NaN;
    const ar = '٠١٢٣٤٥٦٧٨٩';
    const fa = '۰۱۲۳۴۵۶۷۸۹';
    s = s
      .replace(/[٠-٩]/g, (d) => String(ar.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String(fa.indexOf(d)))
      .replace(/٫/g, '.')
      .replace(/,/g, '');
    const n = parseFloat(s);
    return Number.isNaN(n) ? NaN : n;
  }

  function formatCommaNumberInput(raw) {
    let s = String(raw === undefined || raw === null ? '' : raw);
    const ar = '٠١٢٣٤٥٦٧٨٩';
    const fa = '۰۱۲۳۴۵۶۷۸۹';
    s = s
      .replace(/[٠-٩]/g, (d) => String(ar.indexOf(d)))
      .replace(/[۰-۹]/g, (d) => String(fa.indexOf(d)))
      .replace(/٫/g, '.')
      .replace(/[^0-9.]/g, '');
    if (!s) return '';
    const dotIdx = s.indexOf('.');
    let intPart = dotIdx >= 0 ? s.slice(0, dotIdx) : s;
    const decPart = dotIdx >= 0 ? s.slice(dotIdx + 1).replace(/\./g, '') : null;
    if (intPart.length > 1) {
      intPart = intPart.replace(/^0+(?=\d)/, '');
    }
    const formattedInt = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decPart !== null ? `${formattedInt}.${decPart}` : formattedInt;
  }

  function formatInputDisplayValue(num, maxDecimals = 2) {
    const n = Number(num);
    if (Number.isNaN(n)) return '';
    const fixed = maxDecimals >= 0 ? Number(n.toFixed(maxDecimals)) : n;
    return formatCommaNumberInput(String(fixed));
  }

  document.addEventListener('input', (e) => {
    const el = e.target;
    if (!el || el.tagName !== 'INPUT') return;
    if (el.dataset.noComma === 'true') return;
    const mode = el.getAttribute('inputmode') || el.inputMode || '';
    if (mode !== 'decimal' || el.type !== 'text') return;

    const oldVal = el.value;
    const caret = typeof el.selectionStart === 'number' ? el.selectionStart : oldVal.length;
    const tokensBefore = oldVal.slice(0, caret).replace(/[^0-9.٠-٩۰-۹٫]/g, '').length;
    const formatted = formatCommaNumberInput(oldVal);
    if (formatted !== oldVal) {
      el.value = formatted;
      if (typeof el.setSelectionRange === 'function') {
        let seen = 0;
        let nextPos = formatted.length;
        for (let i = 0; i < formatted.length; i++) {
          if (formatted[i] !== ',') seen++;
          if (seen >= tokensBefore) {
            nextPos = tokensBefore === 0 ? 0 : i + 1;
            break;
          }
        }
        try { el.setSelectionRange(nextPos, nextPos); } catch (err) {}
      }
    }
  }, true);

  window.MizanFeatures = {
    registerModalOpen,
    registerModalClose,
    askInputDialog,
    loadExcelJsOnDemand,
    compressReceiptImage,
    getExpenseCategoryBreakdown,
    computeWrittenInsights,
    parseCsvMatrix,
    normalizeCsvDate,
    parseCsvAmount,
    guessCsvColumns,
    buildChartTableHtml,
    parseFormattedNumber,
    formatCommaNumberInput,
    formatInputDisplayValue
  };
})();
