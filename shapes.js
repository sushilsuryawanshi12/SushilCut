(() => {
  'use strict';

  // 54 distinct vector cutout shapes organized by category
  const SHAPES = [
    // Geo (12)
    { id: 'star', name: 'star', cat: 'geo' },
    { id: 'sparkle4', name: 'sparkle', cat: 'geo' },
    { id: 'burst8', name: '8-burst', cat: 'geo' },
    { id: 'sunburst', name: 'sunburst', cat: 'geo' },
    { id: 'circle', name: 'circle', cat: 'geo' },
    { id: 'ring', name: 'ring', cat: 'geo' },
    { id: 'square', name: 'square', cat: 'geo' },
    { id: 'squircle', name: 'squircle', cat: 'geo' },
    { id: 'diamond', name: 'diamond', cat: 'geo' },
    { id: 'triangle', name: 'triangle', cat: 'geo' },
    { id: 'hexagon', name: 'hexagon', cat: 'geo' },
    { id: 'octagon', name: 'octagon', cat: 'geo' },

    // Hearts & Love (6)
    { id: 'heart', name: 'heart', cat: 'hearts' },
    { id: 'doubleheart', name: 'twin heart', cat: 'hearts' },
    { id: 'pixelheart', name: 'pixel heart', cat: 'hearts' },
    { id: 'bow', name: 'ribbon bow', cat: 'hearts' },
    { id: 'lips', name: 'lips', cat: 'hearts' },
    { id: 'rose', name: 'blossom', cat: 'hearts' },

    // Sky & Ether (10)
    { id: 'crescent', name: 'moon', cat: 'sky' },
    { id: 'sun', name: 'sun', cat: 'sky' },
    { id: 'cloud', name: 'cloud', cat: 'sky' },
    { id: 'lightning', name: 'lightning', cat: 'sky' },
    { id: 'etherorb', name: 'ether orb', cat: 'sky' },
    { id: 'planet', name: 'saturn', cat: 'sky' },
    { id: 'comet', name: 'comet', cat: 'sky' },
    { id: 'snowflake', name: 'snowflake', cat: 'sky' },
    { id: 'raindrop', name: 'drop', cat: 'sky' },
    { id: 'swirl', name: 'vortex', cat: 'sky' },

    // Nature (8)
    { id: 'butterfly', name: 'butterfly', cat: 'nature' },
    { id: 'leaf', name: 'leaf', cat: 'nature' },
    { id: 'clover', name: '4-clover', cat: 'nature' },
    { id: 'mushroom', name: 'shroom', cat: 'nature' },
    { id: 'flame', name: 'flame', cat: 'nature' },
    { id: 'wave', name: 'wave', cat: 'nature' },
    { id: 'cactus', name: 'cactus', cat: 'nature' },
    { id: 'paw', name: 'paw', cat: 'nature' },

    // Symbols (10)
    { id: 'crown', name: 'crown', cat: 'symbols' },
    { id: 'skull', name: 'skull', cat: 'symbols' },
    { id: 'peace', name: 'peace', cat: 'symbols' },
    { id: 'yinyang', name: 'yin-yang', cat: 'symbols' },
    { id: 'smiley', name: 'smiley', cat: 'symbols' },
    { id: 'music', name: 'note', cat: 'symbols' },
    { id: 'eye', name: 'eye', cat: 'symbols' },
    { id: 'keyhole', name: 'keyhole', cat: 'symbols' },
    { id: 'crosshair', name: 'target', cat: 'symbols' },
    { id: 'infinity', name: 'infinity', cat: 'symbols' },

    // Cyber & Play (8)
    { id: 'cursor', name: 'cursor', cat: 'cyber' },
    { id: 'hourglass', name: 'hourglass', cat: 'cyber' },
    { id: 'puzzle', name: 'puzzle', cat: 'cyber' },
    { id: 'bubble', name: 'speech', cat: 'cyber' },
    { id: 'ghost', name: 'ghost', cat: 'cyber' },
    { id: 'alien', name: 'alien', cat: 'cyber' },
    { id: 'chip', name: 'microchip', cat: 'cyber' },
    { id: 'shield', name: 'shield', cat: 'cyber' },
  ];

  const ASCII_GLYPHS = [
    '★', '☆', '⚡', '✦', '✧', '❖', '◈', '▣', '▤', '▥',
    '▦', '▧', '▨', '▩', '░', '▒', '▓', '█', '▲', '▼',
    '◀', '▶', '◆', '◇', '○', '●', '◎', '☯', '☣', '☢',
    '♠', '♥', '♦', '♣', '♩', '♪', '♫', '♬', '⌘', '⏻',
    '∞', '≈', '∆', 'Ω', 'Σ', 'Ψ', '✿', '❀', '❄', '☽',
    '@', '#', '$', '%', '&', '*', '+', '=', '~', '?',
  ];

  function drawStar(ctx, spikes, outerR, innerR, startAngle = -Math.PI / 2) {
    let rot = startAngle;
    const step = Math.PI / spikes;
    ctx.moveTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
    for (let i = 0; i < spikes; i++) {
      rot += step;
      ctx.lineTo(Math.cos(rot) * innerR, Math.sin(rot) * innerR);
      rot += step;
      ctx.lineTo(Math.cos(rot) * outerR, Math.sin(rot) * outerR);
    }
    ctx.closePath();
  }

  function drawPoly(ctx, sides, r, offset = -Math.PI / 2) {
    for (let i = 0; i < sides; i++) {
      const a = offset + (i * Math.PI * 2) / sides;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
  }

  function drawHeartPath(ctx, cx, cy, s) {
    ctx.moveTo(cx, cy + s * 0.85);
    ctx.bezierCurveTo(cx - s * 1.15, cy + s * 0.12, cx - s * 1.05, cy - s * 0.88, cx - s * 0.48, cy - s * 0.88);
    ctx.bezierCurveTo(cx - s * 0.16, cy - s * 0.88, cx, cy - s * 0.56, cx, cy - s * 0.44);
    ctx.bezierCurveTo(cx, cy - s * 0.56, cx + s * 0.16, cy - s * 0.88, cx + s * 0.48, cy - s * 0.88);
    ctx.bezierCurveTo(cx + s * 1.05, cy - s * 0.88, cx + s * 1.15, cy + s * 0.12, cx, cy + s * 0.85);
    ctx.closePath();
  }

  function roundedRectPath(ctx, x, y, w, h, rad) {
    const r = Math.min(rad, w / 2, h / 2);
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function buildShapePath(ctx, id, r) {
    ctx.beginPath();
    switch (id) {
      case 'star':
        drawStar(ctx, 5, r * 1.12, r * 0.48);
        break;
      case 'sparkle4':
        drawStar(ctx, 4, r * 1.18, r * 0.28);
        break;
      case 'burst8':
        drawStar(ctx, 8, r * 1.12, r * 0.54);
        break;
      case 'sunburst':
        drawStar(ctx, 12, r * 1.12, r * 0.68);
        break;
      case 'circle':
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        break;
      case 'ring':
        ctx.arc(0, 0, r * 1.05, 0, Math.PI * 2, false);
        ctx.moveTo(r * 0.52, 0);
        ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2, true);
        break;
      case 'square':
        ctx.rect(-r * 0.9, -r * 0.9, r * 1.8, r * 1.8);
        break;
      case 'squircle':
        roundedRectPath(ctx, -r * 0.92, -r * 0.92, r * 1.84, r * 1.84, r * 0.45);
        break;
      case 'diamond':
        ctx.moveTo(0, -r * 1.15);
        ctx.lineTo(r * 0.85, 0);
        ctx.lineTo(0, r * 1.15);
        ctx.lineTo(-r * 0.85, 0);
        ctx.closePath();
        break;
      case 'triangle':
        drawPoly(ctx, 3, r * 1.12);
        break;
      case 'hexagon':
        drawPoly(ctx, 6, r * 1.05);
        break;
      case 'octagon':
        drawPoly(ctx, 8, r * 1.05, Math.PI / 8);
        break;

      // Hearts & Love
      case 'heart':
        drawHeartPath(ctx, 0, 0, r * 1.06);
        break;
      case 'doubleheart':
        drawHeartPath(ctx, -r * 0.34, -r * 0.14, r * 0.65);
        drawHeartPath(ctx, r * 0.34, r * 0.2, r * 0.65);
        break;
      case 'pixelheart': {
        const u = r * 0.26;
        const pts = [
          [-2, -2], [-1, -2], [1, -2], [2, -2],
          [-3, -1], [0, -1], [3, -1],
          [-3, 1], [-2, 2], [-1, 3], [0, 4],
          [1, 3], [2, 2], [3, 1],
        ];
        // Build clean stepped contour
        ctx.moveTo(-2 * u, -2.5 * u);
        ctx.lineTo(-0.5 * u, -2.5 * u);
        ctx.lineTo(-0.5 * u, -1.5 * u);
        ctx.lineTo(0.5 * u, -1.5 * u);
        ctx.lineTo(0.5 * u, -2.5 * u);
        ctx.lineTo(2.5 * u, -2.5 * u);
        ctx.lineTo(2.5 * u, -1.5 * u);
        ctx.lineTo(3.5 * u, -1.5 * u);
        ctx.lineTo(3.5 * u, 0.8 * u);
        ctx.lineTo(2.5 * u, 0.8 * u);
        ctx.lineTo(2.5 * u, 1.8 * u);
        ctx.lineTo(1.5 * u, 1.8 * u);
        ctx.lineTo(1.5 * u, 2.8 * u);
        ctx.lineTo(0.5 * u, 2.8 * u);
        ctx.lineTo(0.5 * u, 3.6 * u);
        ctx.lineTo(-0.5 * u, 3.6 * u);
        ctx.lineTo(-0.5 * u, 2.8 * u);
        ctx.lineTo(-1.5 * u, 2.8 * u);
        ctx.lineTo(-1.5 * u, 1.8 * u);
        ctx.lineTo(-2.5 * u, 1.8 * u);
        ctx.lineTo(-2.5 * u, 0.8 * u);
        ctx.lineTo(-3.5 * u, 0.8 * u);
        ctx.lineTo(-3.5 * u, -1.5 * u);
        ctx.lineTo(-2.5 * u, -1.5 * u);
        ctx.lineTo(-2.5 * u, -2.5 * u);
        ctx.closePath();
        void pts;
        break;
      }
      case 'bow':
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(-r * 0.95, -r * 0.85, -r * 1.15, r * 0.15, -r * 0.25, r * 0.15);
        ctx.lineTo(-r * 0.75, r * 0.9);
        ctx.lineTo(-r * 0.2, r * 0.65);
        ctx.lineTo(0, r * 0.25);
        ctx.lineTo(r * 0.2, r * 0.65);
        ctx.lineTo(r * 0.75, r * 0.9);
        ctx.lineTo(r * 0.25, r * 0.15);
        ctx.bezierCurveTo(r * 1.15, r * 0.15, r * 0.95, -r * 0.85, 0, 0);
        ctx.closePath();
        break;
      case 'lips':
        ctx.moveTo(-r * 1.15, 0);
        ctx.quadraticCurveTo(-r * 0.55, -r * 0.68, 0, -r * 0.28);
        ctx.quadraticCurveTo(r * 0.55, -r * 0.68, r * 1.15, 0);
        ctx.quadraticCurveTo(r * 0.5, r * 0.78, 0, r * 0.62);
        ctx.quadraticCurveTo(-r * 0.5, r * 0.78, -r * 1.15, 0);
        ctx.closePath();
        break;
      case 'rose': {
        const petals = 6;
        for (let i = 0; i < petals; i++) {
          const a = (i * Math.PI * 2) / petals;
          const px = Math.cos(a) * r * 0.52;
          const py = Math.sin(a) * r * 0.52;
          ctx.moveTo(px + r * 0.48, py);
          ctx.arc(px, py, r * 0.48, 0, Math.PI * 2);
        }
        break;
      }

      // Sky & Ether
      case 'crescent':
        ctx.arc(0, 0, r * 1.05, -Math.PI * 0.35, Math.PI * 1.35, true);
        ctx.arc(r * 0.42, -r * 0.12, r * 0.82, Math.PI * 1.25, -Math.PI * 0.25, false);
        ctx.closePath();
        break;
      case 'sun':
        drawStar(ctx, 10, r * 1.15, r * 0.76);
        break;
      case 'cloud':
        ctx.moveTo(-r * 0.75, r * 0.48);
        ctx.arc(-r * 0.55, r * 0.1, r * 0.42, Math.PI * 0.6, Math.PI * 1.6);
        ctx.arc(-r * 0.08, -r * 0.24, r * 0.5, Math.PI * 1.05, Math.PI * 1.95);
        ctx.arc(r * 0.52, r * 0.04, r * 0.44, Math.PI * 1.4, Math.PI * 0.42);
        ctx.lineTo(-r * 0.65, r * 0.48);
        ctx.closePath();
        break;
      case 'lightning':
        ctx.moveTo(r * 0.2, -r * 1.15);
        ctx.lineTo(-r * 0.55, r * 0.08);
        ctx.lineTo(-r * 0.04, r * 0.08);
        ctx.lineTo(-r * 0.28, r * 1.15);
        ctx.lineTo(r * 0.58, -r * 0.12);
        ctx.lineTo(r * 0.06, -r * 0.12);
        ctx.closePath();
        break;
      case 'etherorb':
        ctx.arc(0, 0, r * 0.62, 0, Math.PI * 2);
        ctx.moveTo(r * 1.15, 0);
        ctx.ellipse(0, 0, r * 1.15, r * 0.34, -0.45, 0, Math.PI * 2);
        break;
      case 'planet':
        ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
        ctx.moveTo(r * 1.2, 0);
        ctx.ellipse(0, 0, r * 1.2, r * 0.28, -0.35, 0, Math.PI * 2);
        break;
      case 'comet':
        ctx.moveTo(-r * 1.1, -r * 0.7);
        ctx.lineTo(r * 0.35, -r * 0.22);
        ctx.arc(r * 0.45, r * 0.22, r * 0.45, -Math.PI * 0.45, Math.PI * 0.85);
        ctx.closePath();
        break;
      case 'snowflake':
        for (let i = 0; i < 6; i++) {
          const a = (i * Math.PI) / 3;
          const dx = Math.cos(a);
          const dy = Math.sin(a);
          const nx = -dy;
          const ny = dx;
          ctx.moveTo(nx * r * 0.1, ny * r * 0.1);
          ctx.lineTo(dx * r * 1.05 + nx * r * 0.1, dy * r * 1.05 + ny * r * 0.1);
          ctx.lineTo(dx * r * 1.05 - nx * r * 0.1, dy * r * 1.05 - ny * r * 0.1);
          ctx.lineTo(-nx * r * 0.1, -ny * r * 0.1);
        }
        ctx.closePath();
        break;
      case 'raindrop':
        ctx.moveTo(0, -r * 1.1);
        ctx.bezierCurveTo(r * 0.9, -r * 0.1, r * 0.95, r * 0.95, 0, r * 0.95);
        ctx.bezierCurveTo(-r * 0.95, r * 0.95, -r * 0.9, -r * 0.1, 0, -r * 1.1);
        ctx.closePath();
        break;
      case 'swirl':
        for (let i = 0; i < 3; i++) {
          const a = (i * Math.PI * 2) / 3;
          ctx.moveTo(0, 0);
          ctx.quadraticCurveTo(
            Math.cos(a + 0.6) * r * 0.9,
            Math.sin(a + 0.6) * r * 0.9,
            Math.cos(a) * r * 1.05,
            Math.sin(a) * r * 1.05
          );
          ctx.quadraticCurveTo(
            Math.cos(a + 0.2) * r * 0.55,
            Math.sin(a + 0.2) * r * 0.55,
            0,
            0
          );
        }
        ctx.closePath();
        break;

      // Nature
      case 'butterfly':
        ctx.moveTo(0, -r * 0.35);
        ctx.bezierCurveTo(-r * 1.1, -r * 1.1, -r * 1.2, r * 0.1, -r * 0.15, r * 0.15);
        ctx.bezierCurveTo(-r * 1.0, r * 0.35, -r * 0.75, r * 1.1, 0, r * 0.45);
        ctx.bezierCurveTo(r * 0.75, r * 1.1, r * 1.0, r * 0.35, r * 0.15, r * 0.15);
        ctx.bezierCurveTo(r * 1.2, r * 0.1, r * 1.1, -r * 1.1, 0, -r * 0.35);
        ctx.closePath();
        break;
      case 'leaf':
        ctx.moveTo(0, -r * 1.1);
        ctx.bezierCurveTo(r * 0.95, -r * 0.55, r * 0.95, r * 0.65, 0, r * 1.05);
        ctx.bezierCurveTo(-r * 0.95, r * 0.65, -r * 0.95, -r * 0.55, 0, -r * 1.1);
        ctx.closePath();
        break;
      case 'clover':
        for (let i = 0; i < 4; i++) {
          const a = (i * Math.PI) / 2 + Math.PI / 4;
          const cx = Math.cos(a) * r * 0.48;
          const cy = Math.sin(a) * r * 0.48;
          ctx.moveTo(cx + r * 0.44, cy);
          ctx.arc(cx, cy, r * 0.44, 0, Math.PI * 2);
        }
        break;
      case 'mushroom':
        ctx.arc(0, -r * 0.08, r * 0.92, Math.PI, 0, false);
        ctx.lineTo(r * 0.35, -r * 0.08);
        ctx.lineTo(r * 0.35, r * 0.9);
        ctx.lineTo(-r * 0.35, r * 0.9);
        ctx.lineTo(-r * 0.35, -r * 0.08);
        ctx.closePath();
        break;
      case 'flame':
        ctx.moveTo(0, -r * 1.12);
        ctx.bezierCurveTo(r * 0.65, -r * 0.45, r * 1.0, r * 0.4, r * 0.42, r * 0.92);
        ctx.bezierCurveTo(r * 0.15, r * 1.05, -r * 0.15, r * 1.05, -r * 0.45, r * 0.92);
        ctx.bezierCurveTo(-r * 0.98, r * 0.42, -r * 0.62, -r * 0.22, -r * 0.25, -r * 0.55);
        ctx.quadraticCurveTo(-r * 0.12, -r * 0.15, 0, -r * 1.12);
        ctx.closePath();
        break;
      case 'wave':
        ctx.moveTo(-r * 1.05, r * 0.5);
        ctx.bezierCurveTo(-r * 0.95, -r * 0.75, r * 0.25, -r * 1.05, r * 0.75, -r * 0.2);
        ctx.bezierCurveTo(r * 0.15, -r * 0.35, -r * 0.1, r * 0.1, r * 0.45, r * 0.35);
        ctx.lineTo(r * 1.05, r * 0.5);
        ctx.lineTo(r * 1.05, r * 0.85);
        ctx.lineTo(-r * 1.05, r * 0.85);
        ctx.closePath();
        break;
      case 'cactus':
        roundedRectPath(ctx, -r * 0.26, -r * 0.95, r * 0.52, r * 1.9, r * 0.24);
        roundedRectPath(ctx, -r * 0.85, -r * 0.42, r * 0.65, r * 0.35, r * 0.16);
        roundedRectPath(ctx, r * 0.2, -r * 0.58, r * 0.65, r * 0.35, r * 0.16);
        break;
      case 'paw':
        ctx.ellipse(0, r * 0.32, r * 0.54, r * 0.44, 0, 0, Math.PI * 2);
        [[-0.62, -0.25], [-0.22, -0.58], [0.22, -0.58], [0.62, -0.25]].forEach(([tx, ty]) => {
          ctx.moveTo(tx * r + r * 0.2, ty * r);
          ctx.arc(tx * r, ty * r, r * 0.2, 0, Math.PI * 2);
        });
        break;

      // Symbols
      case 'crown':
        ctx.moveTo(-r * 0.95, r * 0.65);
        ctx.lineTo(-r * 1.05, -r * 0.55);
        ctx.lineTo(-r * 0.42, r * 0.05);
        ctx.lineTo(0, -r * 0.85);
        ctx.lineTo(r * 0.42, r * 0.05);
        ctx.lineTo(r * 1.05, -r * 0.55);
        ctx.lineTo(r * 0.95, r * 0.65);
        ctx.closePath();
        break;
      case 'skull':
        ctx.arc(0, -r * 0.15, r * 0.82, Math.PI * 0.85, Math.PI * 0.15, false);
        ctx.lineTo(r * 0.46, r * 0.78);
        ctx.lineTo(-r * 0.46, r * 0.78);
        ctx.closePath();
        break;
      case 'peace':
        ctx.arc(0, 0, r * 1.0, 0, Math.PI * 2);
        break;
      case 'yinyang':
        ctx.arc(0, 0, r * 1.0, -Math.PI / 2, Math.PI / 2, false);
        ctx.arc(0, r * 0.5, r * 0.5, Math.PI / 2, -Math.PI / 2, false);
        ctx.arc(0, -r * 0.5, r * 0.5, Math.PI / 2, -Math.PI / 2, true);
        ctx.closePath();
        break;
      case 'smiley':
        ctx.arc(0, 0, r * 0.98, 0, Math.PI * 2);
        ctx.moveTo(-r * 0.22, -r * 0.25);
        ctx.arc(-r * 0.36, -r * 0.25, r * 0.14, 0, Math.PI * 2, true);
        ctx.moveTo(r * 0.5, -r * 0.25);
        ctx.arc(r * 0.36, -r * 0.25, r * 0.14, 0, Math.PI * 2, true);
        break;
      case 'music':
        ctx.ellipse(-r * 0.22, r * 0.55, r * 0.42, r * 0.3, -0.35, 0, Math.PI * 2);
        ctx.rect(r * 0.08, -r * 0.9, r * 0.18, r * 1.45);
        ctx.moveTo(r * 0.1, -r * 0.9);
        ctx.lineTo(r * 0.85, -r * 0.55);
        ctx.lineTo(r * 0.85, -r * 0.25);
        ctx.lineTo(r * 0.2, -r * 0.55);
        ctx.closePath();
        break;
      case 'eye':
        ctx.moveTo(-r * 1.1, 0);
        ctx.quadraticCurveTo(0, -r * 0.88, r * 1.1, 0);
        ctx.quadraticCurveTo(0, r * 0.88, -r * 1.1, 0);
        ctx.closePath();
        break;
      case 'keyhole':
        ctx.arc(0, -r * 0.35, r * 0.48, Math.PI * 0.72, Math.PI * 0.28, false);
        ctx.lineTo(r * 0.48, r * 0.92);
        ctx.lineTo(-r * 0.48, r * 0.92);
        ctx.closePath();
        break;
      case 'crosshair':
        ctx.arc(0, 0, r * 0.92, 0, Math.PI * 2, false);
        ctx.moveTo(r * 0.48, 0);
        ctx.arc(0, 0, r * 0.48, 0, Math.PI * 2, true);
        break;
      case 'infinity':
        ctx.moveTo(0, 0);
        ctx.bezierCurveTo(r * 0.5, -r * 0.75, r * 1.2, -r * 0.4, r * 1.05, 0);
        ctx.bezierCurveTo(r * 1.2, r * 0.4, r * 0.5, r * 0.75, 0, 0);
        ctx.bezierCurveTo(-r * 0.5, -r * 0.75, -r * 1.2, -r * 0.4, -r * 1.05, 0);
        ctx.bezierCurveTo(-r * 1.2, r * 0.4, -r * 0.5, r * 0.75, 0, 0);
        ctx.closePath();
        break;

      // Cyber & Play
      case 'cursor':
        ctx.moveTo(-r * 0.55, -r * 1.0);
        ctx.lineTo(-r * 0.55, r * 0.85);
        ctx.lineTo(-r * 0.05, r * 0.42);
        ctx.lineTo(r * 0.35, r * 1.02);
        ctx.lineTo(r * 0.6, r * 0.88);
        ctx.lineTo(r * 0.2, r * 0.28);
        ctx.lineTo(r * 0.82, r * 0.22);
        ctx.closePath();
        break;
      case 'hourglass':
        ctx.moveTo(-r * 0.8, -r * 0.95);
        ctx.lineTo(r * 0.8, -r * 0.95);
        ctx.lineTo(r * 0.15, 0);
        ctx.lineTo(r * 0.8, r * 0.95);
        ctx.lineTo(-r * 0.8, r * 0.95);
        ctx.lineTo(-r * 0.15, 0);
        ctx.closePath();
        break;
      case 'puzzle':
        ctx.rect(-r * 0.72, -r * 0.72, r * 1.44, r * 1.44);
        ctx.moveTo(r * 0.28, -r * 0.72);
        ctx.arc(0, -r * 0.78, r * 0.28, 0, Math.PI * 2);
        ctx.moveTo(r * 1.0, 0);
        ctx.arc(r * 0.78, 0, r * 0.28, 0, Math.PI * 2);
        break;
      case 'bubble':
        roundedRectPath(ctx, -r * 0.95, -r * 0.78, r * 1.9, r * 1.28, r * 0.36);
        ctx.moveTo(-r * 0.45, r * 0.48);
        ctx.lineTo(-r * 0.65, r * 0.98);
        ctx.lineTo(-r * 0.05, r * 0.48);
        break;
      case 'ghost':
        ctx.arc(0, -r * 0.18, r * 0.82, Math.PI, 0, false);
        ctx.lineTo(r * 0.82, r * 0.88);
        ctx.lineTo(r * 0.42, r * 0.56);
        ctx.lineTo(0, r * 0.88);
        ctx.lineTo(-r * 0.42, r * 0.56);
        ctx.lineTo(-r * 0.82, r * 0.88);
        ctx.closePath();
        break;
      case 'alien':
        ctx.moveTo(0, r * 0.98);
        ctx.bezierCurveTo(r * 0.7, r * 0.85, r * 0.95, -r * 0.2, r * 0.62, -r * 0.72);
        ctx.bezierCurveTo(r * 0.28, -r * 1.12, -r * 0.28, -r * 1.12, -r * 0.62, -r * 0.72);
        ctx.bezierCurveTo(-r * 0.95, -r * 0.2, -r * 0.7, r * 0.85, 0, r * 0.98);
        ctx.closePath();
        break;
      case 'chip':
        roundedRectPath(ctx, -r * 0.65, -r * 0.65, r * 1.3, r * 1.3, r * 0.16);
        for (let i = -1; i <= 1; i++) {
          ctx.rect(i * r * 0.42 - r * 0.08, -r * 1.0, r * 0.16, r * 0.35);
          ctx.rect(i * r * 0.42 - r * 0.08, r * 0.65, r * 0.16, r * 0.35);
          ctx.rect(-r * 1.0, i * r * 0.42 - r * 0.08, r * 0.35, r * 0.16);
          ctx.rect(r * 0.65, i * r * 0.42 - r * 0.08, r * 0.35, r * 0.16);
        }
        break;
      case 'shield':
        ctx.moveTo(0, -r * 1.05);
        ctx.lineTo(r * 0.88, -r * 0.68);
        ctx.bezierCurveTo(r * 0.88, r * 0.25, r * 0.45, r * 0.78, 0, r * 1.08);
        ctx.bezierCurveTo(-r * 0.45, r * 0.78, -r * 0.88, r * 0.25, -r * 0.88, -r * 0.68);
        ctx.closePath();
        break;
      default:
        drawStar(ctx, 5, r * 1.12, r * 0.48);
        break;
    }
  }

  window.SushilShapes = {
    SHAPES,
    ASCII_GLYPHS,
    buildShapePath,
  };
})();
