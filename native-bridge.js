/* ============================================================================
   MIZAN WEALTH — CROSS-PLATFORM NATIVE BRIDGE (Web / PWA / iOS / Android)
   Connects seamlessly to Capacitor Native Plugins when packaged for App Store
   & Google Play, while degrading gracefully to standard Web APIs in browsers.
   ============================================================================ */
(function (global) {
  'use strict';

  function getCap() {
    return global.Capacitor || null;
  }

  function getPlugin(name) {
    const cap = getCap();
    return (cap && cap.Plugins && cap.Plugins[name]) ? cap.Plugins[name] : null;
  }

  function isNativeApp() {
    const cap = getCap();
    return Boolean(cap && typeof cap.isNativePlatform === 'function' && cap.isNativePlatform());
  }

  function getPlatform() {
    const cap = getCap();
    if (cap && typeof cap.getPlatform === 'function') return cap.getPlatform();
    const ua = String(navigator.userAgent || '');
    if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) return 'ios-web';
    if (/Android/i.test(ua)) return 'android-web';
    return 'web';
  }

  async function haptic(kind = 'light') {
    const haptics = getPlugin('Haptics');
    if (haptics) {
      try {
        if (kind === 'success' || kind === 'warning' || kind === 'error') {
          const map = { success: 'SUCCESS', warning: 'WARNING', error: 'ERROR' };
          await haptics.notification({ type: map[kind] });
          return;
        }
        const style = kind === 'medium' ? 'MEDIUM' : (kind === 'heavy' ? 'HEAVY' : 'LIGHT');
        await haptics.impact({ style });
        return;
      } catch (_) {}
    }
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        if (kind === 'error') navigator.vibrate([24, 36, 24]);
        else if (kind === 'success') navigator.vibrate([12, 24, 16]);
        else if (kind === 'medium') navigator.vibrate(14);
        else navigator.vibrate(8);
      } catch (_) {}
    }
  }

  async function syncStatusBar(isDark) {
    const style = isDark ? 'DARK' : 'LIGHT';
    const systemBars = getPlugin('SystemBars');
    if (systemBars && typeof systemBars.setStyle === 'function') {
      try {
        await systemBars.setStyle({ bar: 'STATUS_BAR', style });
        if (getPlatform() === 'android') {
          await systemBars.setStyle({ bar: 'NAVIGATION_BAR', style });
        }
        return;
      } catch (_) {}
    }
    const statusBar = getPlugin('StatusBar');
    if (!statusBar) return;
    try {
      await statusBar.setStyle({ style });
    } catch (_) {}
  }

  async function hideSplash() {
    const splash = getPlugin('SplashScreen');
    if (splash && typeof splash.hide === 'function') {
      try { await splash.hide({ fadeOutDuration: 220 }); } catch (_) {}
    }
  }

  function bindAndroidBack(handler) {
    const appPlugin = getPlugin('App');
    if (!appPlugin || typeof appPlugin.addListener !== 'function') return;
    try {
      appPlugin.addListener('backButton', ({ canGoBack }) => {
        const handled = typeof handler === 'function' ? handler() : false;
        if (!handled && !canGoBack && typeof appPlugin.minimizeApp === 'function') {
          appPlugin.minimizeApp();
        }
      });
    } catch (_) {}
  }

  // --- Native iOS FaceID / TouchID & Android BiometricPrompt Hook ---
  async function nativeBioVerify(reasonText) {
    const capgo = getPlugin('NativeBiometric');
    if (capgo && typeof capgo.verifyIdentity === 'function') {
      if (typeof capgo.isAvailable === 'function') {
        const avail = await capgo.isAvailable();
        if (!avail || !avail.isAvailable) {
          const err = new Error('Device biometrics are not enrolled in system Settings.');
          err.code = 'BIOMETRIC_UNSUPPORTED';
          throw err;
        }
      }
      await capgo.verifyIdentity({
        reason: reasonText || 'Unlock Mizan Wealth',
        title: 'Mizan Wealth',
        subtitle: 'Verify with FaceID / Fingerprint',
        useFallback: true,
        maxAttempts: 3
      });
      return true;
    }

    const bioAuth = getPlugin('BiometricAuth');
    if (bioAuth && typeof bioAuth.authenticate === 'function') {
      await bioAuth.authenticate({
        reason: reasonText || 'Unlock Mizan Wealth',
        cancelTitle: 'Use PIN',
        allowDeviceCredential: true
      });
      return true;
    }

    if (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.mizanBiometric) {
      return new Promise((resolve, reject) => {
        global.__mizanBioResolve = () => resolve(true);
        global.__mizanBioReject = (msg) => reject(new Error(msg || 'Biometric verification failed'));
        global.webkit.messageHandlers.mizanBiometric.postMessage({ reason: reasonText || 'Unlock Mizan Wealth' });
      });
    }
    return null;
  }

  const hasNativeBioPlugin = Boolean(
    getPlugin('NativeBiometric') ||
    getPlugin('BiometricAuth') ||
    (global.webkit && global.webkit.messageHandlers && global.webkit.messageHandlers.mizanBiometric)
  );

  if (hasNativeBioPlugin) {
    global.MizanNativeBiometric = {
      async enroll() {
        await nativeBioVerify('Confirm FaceID / Fingerprint to enable App Lock');
        return 'native_device_biometric';
      },
      async verify() {
        const ok = await nativeBioVerify('Unlock Mizan Wealth');
        return Boolean(ok);
      }
    };
  }

  // --- Silent Native Backup Storage (Documents/MizanWealth) ---
  async function writeNativeDocumentSilent(jsonText, filename) {
    const fs = getPlugin('Filesystem');
    if (!fs || typeof fs.writeFile !== 'function') return false;
    const primaryPath = `MizanWealth/${filename}`;
    await fs.writeFile({
      path: primaryPath,
      data: jsonText,
      directory: 'DOCUMENTS',
      encoding: 'utf8',
      recursive: true
    });
    if (filename !== 'mizan-auto-backup.mizan') {
      await fs.writeFile({
        path: 'MizanWealth/mizan-auto-backup.mizan',
        data: jsonText,
        directory: 'DOCUMENTS',
        encoding: 'utf8',
        recursive: true
      });
    }
    return true;
  }

  async function readNativeLatestBackup() {
    const fs = getPlugin('Filesystem');
    if (!fs || typeof fs.readFile !== 'function') return null;
    try {
      const res = await fs.readFile({
        path: 'MizanWealth/mizan-auto-backup.mizan',
        directory: 'DOCUMENTS',
        encoding: 'utf8'
      });
      return res && res.data ? res.data : null;
    } catch (_) {
      return null;
    }
  }

  if (getPlugin('Filesystem')) {
    global.MizanNativeCloud = {
      async backupToICloud(jsonText, filename) {
        const ok = await writeNativeDocumentSilent(jsonText, filename);
        if (!ok) throw new Error('Native storage unavailable');
      },
      async backupToGoogleDrive(jsonText, filename) {
        const ok = await writeNativeDocumentSilent(jsonText, filename);
        if (!ok) throw new Error('Native storage unavailable');
      },
      readLatestBackup: readNativeLatestBackup
    };
  }

  function bindBankSmsUrl(handler) {
    const app = getPlugin('App');
    if (!app || typeof handler !== 'function') return;
    const handle = event => { if (event?.url && /^mizanwealth:\/\/review(?:[/?#]|$)/i.test(event.url)) handler(event.url); };
    try {
      if (typeof app.addListener === 'function') app.addListener('appUrlOpen', handle);
      if (typeof app.getLaunchUrl === 'function') app.getLaunchUrl().then(handle).catch(() => {});
    } catch (_) {}
  }
  
  global.MizanNative = {
    isNativeApp,
    getPlatform,
    haptic,
    syncStatusBar,
    hideSplash,
    bindAndroidBack,
    bindBankSmsUrl
  };
})(window);


// Android APK Native BiometricPrompt Bridge
if (typeof window !== 'undefined' && window.MizanAndroid && typeof window.MizanAndroid.authenticateBiometric === 'function') {
  window.MizanNativeBiometric = {
    enroll: function () {
      return new Promise(function (resolve, reject) {
        window.__onAndroidBiometricResult = function (res) {
          if (res && res.ok) resolve('native_android_bio');
          else reject(new Error((res && res.error) || 'Fingerprint authentication canceled.'));
        };
        window.MizanAndroid.authenticateBiometric('Enable Fingerprint Lock');
      });
    },
    verify: function () {
      return new Promise(function (resolve, reject) {
        window.__onAndroidBiometricResult = function (res) {
          if (res && res.ok) resolve(true);
          else reject(new Error((res && res.error) || 'Fingerprint authentication failed.'));
        };
        window.MizanAndroid.authenticateBiometric('Unlock Mizan Wealth');
      });
    }
  };
}
// --- Capgo Over-the-Air (OTA) Live Update via Firebase Hosting ---
(function () {
  async function checkLiveUpdate() {
    const cap = window.Capacitor;
    const updater = cap && cap.Plugins && cap.Plugins.CapacitorUpdater;
    if (!cap || typeof cap.isNativePlatform !== 'function' || !cap.isNativePlatform() || !updater) {
      return;
    }

    try {
      await updater.notifyAppReady();
      const res = await fetch(`https://mizan-wealth.web.app/ota/manifest.json?t=${Date.now()}`);
      if (!res.ok) return;
      const latest = await res.json();
      const current = await updater.current();

      if (latest.version && latest.version !== current.bundle.version) {
        const bundle = await updater.download({
          url: latest.url,
          version: latest.version,
          checksum: latest.checksum
        });
        await updater.set(bundle);
      }
    } catch (err) {
      console.log('OTA check skipped:', err);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkLiveUpdate);
  } else {
    checkLiveUpdate();
  }
})();
