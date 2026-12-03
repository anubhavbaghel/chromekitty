(() => {
  'use strict';

  const Storage = globalThis.ChromeKittyStorage;

  const enabledToggle = document.getElementById('toggle-enabled');
  const visibleToggle = document.getElementById('toggle-visible');
  const statusBadge = document.getElementById('animation-status');
  const resetPosBtn = document.getElementById('btn-reset-pos');
  const feedBtn = document.getElementById('btn-feed');
  const testSelect = document.getElementById('test-animation-select');
  const testBtn = document.getElementById('btn-test-anim');
  const catButtons = document.querySelectorAll('.cat-btn');

  function updateUI(settings) {
    enabledToggle.checked = settings.enabled;
    visibleToggle.checked = settings.visible;
    visibleToggle.disabled = !settings.enabled;

    const activeChar = settings.character === 'white' ? 'white' : 'orange';
    catButtons.forEach((btn) => {
      const isSelected = btn.dataset.character === activeChar;
      btn.classList.toggle('is-active', isSelected);
      btn.setAttribute('aria-pressed', String(isSelected));
    });

    if (!settings.enabled) {
      statusBadge.textContent = 'Disabled';
      statusBadge.classList.add('is-paused');
    } else if (!settings.visible) {
      statusBadge.textContent = 'Hidden';
      statusBadge.classList.add('is-paused');
    } else {
      statusBadge.textContent = 'Idle & Blinking';
      statusBadge.classList.remove('is-paused');
    }
  }

  async function init() {
    const settings = await Storage.getSettings();
    updateUI(settings);

    enabledToggle.addEventListener('change', async () => {
      await Storage.saveSettings({ enabled: enabledToggle.checked });
      const updated = await Storage.getSettings();
      updateUI(updated);
    });

    visibleToggle.addEventListener('change', async () => {
      await Storage.saveSettings({ visible: visibleToggle.checked });
      const updated = await Storage.getSettings();
      updateUI(updated);
    });

    catButtons.forEach((btn) => {
      btn.addEventListener('click', async () => {
        const character = btn.dataset.character === 'white' ? 'white' : 'orange';
        await Storage.saveSettings({ character });
        const updated = await Storage.getSettings();
        updateUI(updated);
      });
    });

    resetPosBtn.addEventListener('click', async () => {
      await Storage.resetPosition();
    });

    function sendAnimationToActiveTab(animation) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].id !== undefined) {
          chrome.tabs.sendMessage(tabs[0].id, {
            type: 'CHROME_KITTY_TEST_ANIMATION',
            animation
          }, () => {
            void chrome.runtime.lastError;
          });
        }
      });
    }

    feedBtn.addEventListener('click', () => {
      sendAnimationToActiveTab('eat');
    });

    testBtn.addEventListener('click', () => {
      sendAnimationToActiveTab(testSelect.value);
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
