/* ============================================================================
   MIZAN WEALTH — CROSS-PLATFORM NATIVE BRIDGE (Web / PWA / iOS / Android)
   Connects seamlessly to Capacitor 6 Native Plugins when packaged for App Store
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
    if (/iPhone|iPad|iPod/i.test(ua)) return 'ios-web';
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
    const statusBar = getPlugin('StatusBar');
    if (!statusBar) return;
    try {
      await statusBar.setStyle({ style: isDark ? 'DARK' : 'LIGHT' });
      if (getPlatform() === 'android' && typeof statusBar.setBackgroundColor === 'function') {
        await statusBar.setBackgroundColor({ color: isDark ? '#08090C' : '#F2F4F7' });
      }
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

  // --- Native Cloud Storage Bridge (iCloud Documents on iOS & Drive Share Sheet on Android) ---
  async function writeNativeDocumentAndShare(jsonText, filename, providerLabel) {
    const fs = getPlugin('Filesystem');
    const share = getPlugin('Share');
    if (fs && typeof fs.writeFile === 'function') {
      const path = `MizanWealth/${filename}`;
      await fs.writeFile({
        path,
        data: jsonText,
        directory: 'DOCUMENTS',
        encoding: 'utf8',
        recursive: true
      });
      if (share && typeof share.share === 'function' && typeof fs.getUri === 'function') {
        try {
          const uriRes = await fs.getUri({ path, directory: 'DOCUMENTS' });
          if (uriRes && uriRes.uri) {
            await share.share({
              title: 'Mizan Wealth Encrypted Backup',
              text: `Save backup to ${providerLabel}`,
              url: uriRes.uri,
              dialogTitle: `Back Up to ${providerLabel}`
            });
          }
        } catch (_) {}
      }
      return true;
    }
    return false;
  }

  if (getPlugin('Filesystem')) {
    global.MizanNativeCloud = {
      async backupToICloud(jsonText, filename) {
        const ok = await writeNativeDocumentAndShare(jsonText, filename, 'iCloud Drive');
        if (!ok) throw new Error('Native Filesystem unavailable');
      },
      async backupToGoogleDrive(jsonText, filename) {
        const ok = await writeNativeDocumentAndShare(jsonText, filename, 'Google Drive');
        if (!ok) throw new Error('Native Filesystem unavailable');
      }
    };
  }

  global.MizanNative = {
    isNativeApp,
    getPlatform,
    haptic,
    syncStatusBar,
    hideSplash,
    bindAndroidBack
  };
})(window);
