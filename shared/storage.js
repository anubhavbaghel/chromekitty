(() => {
  'use strict';

  const DEFAULT_SETTINGS = {
    enabled: true,
    visible: true,
    position: null // null means default bottom-right corner
  };

  function getSettings() {
    return new Promise((resolve) => {
      chrome.storage.local.get(DEFAULT_SETTINGS, (result) => {
        if (chrome.runtime.lastError) {
          resolve({ ...DEFAULT_SETTINGS });
          return;
        }
        resolve({
          enabled: Boolean(result.enabled),
          visible: Boolean(result.visible),
          position: result.position && typeof result.position.x === 'number' && typeof result.position.y === 'number'
            ? { x: result.position.x, y: result.position.y }
            : null
        });
      });
    });
  }

  function saveSettings(partial) {
    return new Promise((resolve) => {
      chrome.storage.local.set(partial, () => {
        resolve(!chrome.runtime.lastError);
      });
    });
  }

  function resetPosition() {
    return saveSettings({ position: null });
  }

  globalThis.ChromeKittyStorage = {
    DEFAULT_SETTINGS,
    getSettings,
    saveSettings,
    resetPosition
  };
})();
