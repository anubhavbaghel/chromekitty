(() => {
  'use strict';

  const SVG_NS = 'http://www.w3.org/2000/svg';

  const PALETTE = {
    K: '#231B24', // Dark pixel outline
    O: '#F59645', // Orange fur
    D: '#D97326', // Darker orange shading
    C: '#FFF5E4', // Cream face & body
    S: '#F2DFC4', // Cream shadow
    P: '#F7A1A8', // Pink inner ear & blush
    R: '#9E2A3B', // Burgundy collar
    G: '#F7C948', // Golden bell
    E: '#1E1620', // Eye dark
    W: '#FFFFFF'  // Eye highlight
  };

  // 24x24 pixel grid for the sitting cat base
  // '.' = transparent
  const BASE_GRID = [
    '........................',
    '....KK..........KK......',
    '...KOOK........KOOK.....',
    '...KOPOK......KOPOK.....',
    '...KOOOKKKKKKKKOOOK.....',
    '..KOOOOOOOCCOOOOOOOK....',
    '..KOOOOOOCCCCOOOOOOK....',
    '..KOOOCCCCCCCCCOOOOK....',
    '..KOCCCCCCCCCCCCCCOK....',
    '..KCCCCCCCCCCCCCCCCK....',
    '..KCPCCCCCCCCCCCCPCK....',
    '...KCCCCCCCCCCCCCCK.....',
    '....KKKKKKKKKKKKKK......',
    '....KRRRRGGGGGRRRK......',
    '.....KKKGGGGGGKKK.......',
    '....KOOCCCCCCCCCCK......',
    '...KOOOCCCCCCCCCCCK.....',
    '..KOOOOCCCCCCCCCCCK.....',
    '..KO.OOCCCCCCCCCCCK.....',
    '.KK..OOCCCSCCCSCCCK.....',
    '.KO..OOCCCSCCCSCCCK.....',
    '.KKK.KKKKKKKKKKKKKK.....',
    '........................',
    '........................'
  ];

  // Eye overlays (row, col, colorKey)
  const EYES_OPEN = [
    [8, 7, 'E'], [8, 8, 'W'], [9, 7, 'E'], [9, 8, 'E'],
    [8, 15, 'E'], [8, 16, 'W'], [9, 15, 'E'], [9, 16, 'E'],
    [10, 11, 'K'], [10, 12, 'K'] // cute nose
  ];

  const EYES_BLINK = [
    [9, 7, 'K'], [9, 8, 'K'],
    [9, 15, 'K'], [9, 16, 'K'],
    [10, 11, 'K'], [10, 12, 'K']
  ];

  const EYES_HAPPY = [
    [8, 7, 'K'], [8, 8, 'K'], [9, 6, 'K'], [9, 9, 'K'],
    [8, 15, 'K'], [8, 16, 'K'], [9, 14, 'K'], [9, 17, 'K'],
    [10, 11, 'K'], [10, 12, 'K'],
    [11, 10, 'P'], [11, 13, 'P']
  ];

  function createPixelRect(x, y, fill) {
    const rect = document.createElementNS(SVG_NS, 'rect');
    rect.setAttribute('x', String(x));
    rect.setAttribute('y', String(y));
    rect.setAttribute('width', '1');
    rect.setAttribute('height', '1');
    rect.setAttribute('fill', fill);
    return rect;
  }

  function buildOverlayGroup(pixels, className) {
    const group = document.createElementNS(SVG_NS, 'g');
    group.setAttribute('class', className);
    for (const [y, x, key] of pixels) {
      const color = PALETTE[key];
      if (color) {
        group.appendChild(createPixelRect(x, y, color));
      }
    }
    return group;
  }

  function createPetSvg() {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', '64');
    svg.setAttribute('height', '64');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-label', 'Chrome Kitty');
    svg.setAttribute('class', 'kitty-svg');

    const baseGroup = document.createElementNS(SVG_NS, 'g');
    baseGroup.setAttribute('class', 'kitty-base');

    for (let y = 0; y < BASE_GRID.length; y++) {
      const row = BASE_GRID[y];
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        if (ch !== '.' && PALETTE[ch]) {
          baseGroup.appendChild(createPixelRect(x, y, PALETTE[ch]));
        }
      }
    }

    svg.appendChild(baseGroup);
    svg.appendChild(buildOverlayGroup(EYES_OPEN, 'kitty-eyes kitty-eyes-open'));
    svg.appendChild(buildOverlayGroup(EYES_BLINK, 'kitty-eyes kitty-eyes-blink'));
    svg.appendChild(buildOverlayGroup(EYES_HAPPY, 'kitty-eyes kitty-eyes-happy'));

    return svg;
  }

  globalThis.ChromeKittyAsset = {
    createPetSvg
  };
})();
