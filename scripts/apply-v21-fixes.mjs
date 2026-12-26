import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';

function patchHtml(outDir) {
  const htmlPath = join(outDir, 'index.html');
  if (!existsSync(htmlPath)) return;
  let html = readFileSync(htmlPath, 'utf8');

  // 1. Ensure walkthrough overlays appear BEFORE <script src="stocks-data.js">
  const scriptAnchor = '<script src="stocks-data.js"></script>';
  const scriptIdx = html.indexOf(scriptAnchor);
  const welcomeDivIdx = html.indexOf('<div id="mw-welcome-overlay"');
  const spotDivIdx = html.indexOf('<div id="mw-spotlight-overlay"');
  const firstOverlayIdx = welcomeDivIdx !== -1 ? welcomeDivIdx : spotDivIdx;

  if (scriptIdx !== -1 && firstOverlayIdx > scriptIdx) {
    let startIdx = firstOverlayIdx;
    const prevComment = html.lastIndexOf('<!--', firstOverlayIdx);
    if (prevComment > scriptIdx && firstOverlayIdx - prevComment < 240) {
      startIdx = prevComment;
    }
    const bodyEnd = html.lastIndexOf('</body>');
    if (bodyEnd > startIdx) {
      const overlayBlock = html.slice(startIdx, bodyEnd);
      html =
        html.slice(0, scriptIdx) +
        overlayBlock +
        '\n  ' +
        html.slice(scriptIdx, startIdx) +
        html.slice(bodyEnd);
      console.log('[v21-fixes] Moved walkthrough overlays before scripts in www/index.html');
    }
  }

  // 2. Add Home / Remittance wallet picker to wizard Step 2 if missing
  if (!html.includes('id="mw-wiz-remit"') && html.includes('id="mw-wiz-curr-list"')) {
    html = html.replace(
      /(<div[^>]*id="mw-wiz-curr-list"[^>]*><\/div>)/,
      `$1\n          <div class="mw-wiz-field-card" style="margin-top:12px;">\n            <label class="mizan-auth-label" for="mw-wiz-remit">Home / Remittance wallet (optional)</label>\n            <select id="mw-wiz-remit" class="mw-wiz-big-input" style="width:100%;font-size:15px !important;font-weight:600;margin-top:4px;"></select>\n          </div>`
    );
    console.log('[v21-fixes] Added Home/Remittance wallet picker to www/index.html');
  }

  writeFileSync(htmlPath, html, 'utf8');
}

function patchCss(outDir) {
  const cssPath = join(outDir, 'styles.css');
  if (!existsSync(cssPath)) return;
  let css = readFileSync(cssPath, 'utf8');

  if (!css.includes('V22.3 SPOTLIGHT BOX-SHADOW & SUBPAGE SCROLL LOCK')) {
    css += `

/* === V22.3 SPOTLIGHT BOX-SHADOW & SUBPAGE SCROLL LOCK === */
.mw-spot-svg { display: none !important; }
.mw-spot-overlay {
  background: transparent !important;
  pointer-events: auto !important;
}
.mw-spot-ring {
  box-shadow:
    0 0 0 9999px rgba(2, 14, 11, 0.78),
    0 0 0 3px rgba(0, 224, 142, 0.36),
    0 0 28px rgba(0, 224, 142, 0.38) !important;
  border: 2px solid rgba(245, 196, 81, 0.92) !important;
  animation: none !important;
}
body.subpage-open .workspace, body.subpage-open .main-col {
  padding-bottom: max(24px, env(safe-area-inset-bottom, 16px)) !important;
  overscroll-behavior-y: contain !important;
}
`;
    writeFileSync(cssPath, css, 'utf8');
    console.log('[v21-fixes] Applied spotlight box-shadow & subpage scroll-lock CSS to www/styles.css');
  }
}

function patchJs(outDir) {
  const jsPath = join(outDir, 'app.js');
  if (!existsSync(jsPath)) return;
  let js = readFileSync(jsPath, 'utf8');

  // 1. Exclude drilldown titles from localizeLabels so Settings header never gets stuck on "Shortcuts"
  if (!js.includes("el.id==='settings-drilldown-title'")) {
    js = js.replace(
      /if\(!root\.contains\(el\)\)continue;\s*\n\s*el\.textContent=lang==='ar'\?staticCopy\[en\]\[0\]:en;/,
      `if(!root.contains(el))continue;\n      if(el.id==='settings-drilldown-title'||el.id==='pulse-drilldown-title'||el.id==='wealth-drilldown-title')continue;\n      el.textContent=lang==='ar'?staticCopy[en][0]:en;`
    );
  }

  // 2. Add syncSubpageScrollLock() and call it in openSettingsPage
  if (!js.includes('function syncSubpageScrollLock()')) {
    const helper = `  function syncSubpageScrollLock() {
    requestAnimationFrame(() => {
      const scrollers = [document.querySelector('.workspace'), document.querySelector('.main-col')].filter(Boolean);
      scrollers.forEach((scroller) => {
        if (!document.body.classList.contains('subpage-open')) {
          scroller.style.overflowY = '';
          return;
        }
        scroller.style.overflowY = 'auto';
        const needsScroll = scroller.scrollHeight > scroller.clientHeight + 6;
        scroller.style.overflowY = needsScroll ? 'auto' : 'hidden';
      });
    });
  }
`;
    js = js.replace('  function openSettingsPage(pageKey) {', helper + '  function openSettingsPage(pageKey) {');
    js = js.replace(
      /(scrollAllToTop\(\);\s*\n\s*return;\s*\n\s*\})/,
      'scrollAllToTop();\n      syncSubpageScrollLock();\n      return;\n    }'
    );
    js = js.replace(
      /(else renderSettings\(\);\s*\n\s*scrollAllToTop\(\);)/,
      '$1\n    syncSubpageScrollLock();'
    );
  }

  // 3. Fix Upcoming Recurring Bills date lookup (b.date || b.dueISO)
  js = js.replace(/const billDate = b\.dueISO \|\| C\.todayISO\(\);/g, 'const billDate = b.date || b.dueISO || C.todayISO();');

  // 4. Fix Spending Reports % left when wealthRate === 0
  if (!js.includes('${retainedRate}% left')) {
    js = js.replace(
      /if \(pValSum\) pValSum\.textContent = `\$\{wealthRate\}% saved`;/,
      'if (pValSum) pValSum.textContent = wealthRate > 0 ? `${wealthRate}% saved` : (periodIncome > 0 ? `${retainedRate}% left` : `0% saved`);'
    );
  }

  // 5. Guard native FirebaseAuthentication.signOut() to Google provider only (prevents iOS Sign Out crash)
  if (!js.includes("const wasGoogle = Boolean(store && store.session && store.session.provider === 'google')")) {
    js = js.replace(
      /const nativeFbAuth = window\.Capacitor && window\.Capacitor\.Plugins && window\.Capacitor\.Plugins\.FirebaseAuthentication;\s*\n\s*if \(nativeFbAuth && typeof nativeFbAuth\.signOut === 'function'\) \{\s*\n\s*try \{ await nativeFbAuth\.signOut\(\); \} catch \(_\) \{\}\s*\n\s*\}/,
      `const wasGoogle = Boolean(store && store.session && store.session.provider === 'google');
        if (wasGoogle) {
          const nativeFbAuth = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.FirebaseAuthentication;
          if (nativeFbAuth && typeof nativeFbAuth.signOut === 'function') {
            try { await nativeFbAuth.signOut(); } catch (_) {}
          }
        }`
    );
  }

  // 6. Direct REST Password Reset Email (accounts:sendOobCode)
  js = js.replace(
    /if \(auth && isHttpOrigin\(\)\) \{\s*\n\s*await auth\.sendPasswordResetEmail\(em\);\s*\n\s*\} else \{\s*\n\s*await fbRestAuth\('accounts:sendOobCode', \{ requestType: 'PASSWORD_RESET', email: em \}\);\s*\n\s*\}/g,
    `await fbRestAuth('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: em });`
  );
  js = js.replace(
    /if \(auth && isHttpOrigin\(\)\) await auth\.sendPasswordResetEmail\(sess\.email\);\s*\n\s*else await fbRestAuth\('accounts:sendOobCode', \{ requestType: 'PASSWORD_RESET', email: sess\.email \}\);/g,
    `await fbRestAuth('accounts:sendOobCode', { requestType: 'PASSWORD_RESET', email: sess.email });`
  );

  // 7. Fix walkthrough saveState() -> persistState()
  js = js.replace(/saveWT\(wt\);\s*\n\s*saveState\(\);/g, 'saveWT(wt);\n      persistState();');

  // 8. Wire Home/Remittance wallet picker in wizard
  if (!js.includes("document.getElementById('mw-wiz-remit')")) {
    js = js.replace(
      'if (wizPaydayIn) wizPaydayIn.value = state.paydayDay || 25;',
      `if (wizPaydayIn) wizPaydayIn.value = state.paydayDay || 25;
      const wizRemitEl = document.getElementById('mw-wiz-remit');
      if (wizRemitEl && C && C.REMITTANCE_WALLETS) {
        wizRemitEl.innerHTML = Object.values(C.REMITTANCE_WALLETS)
          .map((r) => \`<option value="\${r.code}">\${r.flag} \${r.code} — \${r.country}</option>\`)
          .join('') + '<option value="NONE">Hide Home Wallet</option>';
        wizRemitEl.value = (state.modules && state.modules.homeWallet) ? (state.remitCurrency || 'PKR') : 'NONE';
      }`
    );
    js = js.replace(
      'state.paydayDay = pDay;',
      `state.paydayDay = pDay;
      const wizRemitEl = document.getElementById('mw-wiz-remit');
      if (wizRemitEl) {
        if (wizRemitEl.value === 'NONE') {
          if (state.modules) state.modules.homeWallet = false;
        } else {
          if (state.modules) state.modules.homeWallet = true;
          state.remitCurrency = wizRemitEl.value;
        }
      }`
    );
  }

  // 9. Fix Spotlight scroll container (.workspace / .main-col) & click delegation on readyCard
  if (!js.includes("document.querySelector('.workspace'), document.querySelector('.main-col')")) {
    js = js.replace(
      'const findScrollParent = (node) => {',
      `const findScrollParent = (node) => {
        for (const cand of [document.querySelector('.workspace'), document.querySelector('.main-col')]) {
          if (cand && cand.contains(node) && cand.scrollHeight > cand.clientHeight + 10) return cand;
        }`
    );
  }

  // 10. Defer initMizanWalkthrough() until DOMContentLoaded if DOM is still loading so #mw-spotlight-overlay is NEVER null
  if (!js.includes("document.addEventListener('DOMContentLoaded', () => initMizanWalkthrough()")) {
    js = js.replace(
      '    initMizanWalkthrough();',
      `    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', () => initMizanWalkthrough(), { once: true });
    } else {
      initMizanWalkthrough();
    }`
    );
  }

  // 11. Add direct delegated click handler on readyCard for Take the interactive tour
  if (!js.includes("row.dataset.readyId === 'tour'")) {
    js = js.replace(
      'if (readyMascotBtn) readyMascotBtn.onclick = () => { N.haptic(\'light\'); startSpotlightTour(); };',
      `if (readyMascotBtn) readyMascotBtn.onclick = () => { N.haptic('light'); startSpotlightTour(); };
    if (readyCard) {
      readyCard.addEventListener('click', (ev) => {
        const row = ev.target && ev.target.closest ? ev.target.closest('.mw-ready-row') : null;
        if (row && row.dataset.readyId === 'tour') {
          ev.preventDefault();
          ev.stopPropagation();
          N.haptic('light');
          startSpotlightTour();
        }
      });
    }`
    );
  }

  writeFileSync(jsPath, js, 'utf8');
  execFileSync(process.execPath, ['--check', jsPath], { stdio: 'inherit' });
  console.log('[v21-fixes] Applied V21 fixes & verified syntax of www/app.js');
}

export function applyV21Fixes(outDir) {
  patchHtml(outDir);
  patchCss(outDir);
  patchJs(outDir);
}
