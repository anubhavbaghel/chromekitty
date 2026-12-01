'use strict';

const DEFAULT_SETTINGS = {
  enabled: true,
  visible: true,
  position: null
};

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(DEFAULT_SETTINGS, (current) => {
    const toSet = {};
    if (typeof current.enabled !== 'boolean') {
      toSet.enabled = DEFAULT_SETTINGS.enabled;
    }
    if (typeof current.visible !== 'boolean') {
      toSet.visible = DEFAULT_SETTINGS.visible;
    }
    if (current.position === undefined) {
      toSet.position = DEFAULT_SETTINGS.position;
    }
    if (Object.keys(toSet).length > 0) {
      chrome.storage.local.set(toSet);
    }
  });
});
