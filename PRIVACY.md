# Privacy Policy — Chrome Kitty

**Last updated:** December 29, 2026

Chrome Kitty does **not** collect, store on external servers, sell, or share any personal data, browsing history, webpage content, or usage analytics.

## Local Storage Only

Chrome Kitty uses `chrome.storage.local` solely on your own device to save:

- Extension preferences (enabled, visibility, sound effects, Laser Toy / Chase modes, popup light/dark theme, facing direction, and pet position)
- Virtual pet care stats (energy, fullness, happiness, hygiene, bond XP, and care streak)

This data never leaves your browser and can be cleared at any time by removing the extension or clearing its storage.

## Permissions

- **`storage`**: Saves the local preferences and virtual pet stats listed above.
- **Content script access (`<all_urls>`)**: Renders the animated cat overlay inside an isolated Shadow DOM on webpages you visit. Chrome Kitty does not read, modify, or transmit webpage content, cookies, form inputs, or browsing history.

## Contact

If you have questions about this privacy policy, please open an issue at:
https://github.com/anubhavbaghel/chromekitty/issues
