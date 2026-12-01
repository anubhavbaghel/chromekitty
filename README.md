# Chrome Kitty — V1 Foundation

A lightweight animated pixel-art desktop pet that lives on webpages, built with Chrome Extension Manifest V3, Vanilla JavaScript, HTML, and CSS.

## Project Structure

```
Chrome Kitty/
├── manifest.json                   # Manifest V3 configuration
├── README.md                       # Setup & testing instructions
├── background/
│   └── service-worker.js           # Initializes default storage settings on install
├── shared/
│   └── storage.js                  # Chrome Storage API wrapper (enabled, visible, position)
├── content/
│   ├── pet-asset.js                # Original SVG pixel-art orange-and-white cat
│   ├── animation-controller.js     # Idle bobbing, periodic blinking, click interaction
│   ├── pet-renderer.js             # Shadow DOM host, scoped CSS, viewport clamping
│   ├── interaction-controller.js   # Dragging, click detection, text-selection prevention
│   └── content-script.js           # Lifecycle & storage sync
├── popup/
│   ├── popup.html                  # Extension popup UI
│   ├── popup.css                   # Pixel-art inspired popup styling
│   └── popup.js                    # Popup controls & status
└── icons/
    ├── icon16.png
    ├── icon48.png
    └── icon128.png
```

## How to Load in Chrome

1. Open Chrome (or any Chromium-based browser) and navigate to `chrome://extensions/`.
2. Enable **Developer mode** using the toggle in the top-right corner.
3. Click **Load unpacked**.
4. Select the `Chrome Kitty` folder (`c:\Users\anubh\Desktop\Chrome Kitty`).
5. Open any normal webpage (e.g., `https://example.com`) to see Chrome Kitty at the bottom-right corner.

## Testing Checklist

- **Default Position**: Kitty appears at the bottom-right corner on a newly loaded webpage.
- **Animations**: Kitty gently bobs (idle) and blinks periodically.
- **Click Interaction**: Clicking the kitty triggers a happy bounce and `^ ^` eyes.
- **Dragging & Selection**: Dragging moves the kitty smoothly without selecting webpage text.
- **Persistence**: Refreshing the page preserves the kitty's dragged position.
- **Popup Controls**:
  - Toggle **Enable Pet** off/on to unmount/remount the kitty.
  - Toggle **Visibility** off/on to hide/show the kitty.
  - Click **Reset Position** to return the kitty to the bottom-right corner.
