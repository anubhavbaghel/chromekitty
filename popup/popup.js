(() => {
  'use strict';

  const Storage = globalThis.ChromeKittyStorage;

  const enabledToggle = document.getElementById('toggle-enabled');
  const visibleToggle = document.getElementById('toggle-visible');
  const statusBadge = document.getElementById('animation-status');
  const resetPosBtn = document.getElementById('btn-reset-pos');

  function updateUI(settings) {
    enabledToggle.checked = settings.enabled;
    visibleToggle.checked = settings.visible;
    visibleToggle.disabled = !settings.enabled;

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

    resetPosBtn.addEventListener('click', async () => {
      await Storage.resetPosition();
    });
  }

  document.addEventListener('DOMContentLoaded', init);
})();
