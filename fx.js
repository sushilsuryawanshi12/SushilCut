(() => {
  'use strict';

  const ASCII_RAMP = ' .:-=+*#%@';
  const ASCII_PATTERNS = {
    matrix: '01011001 10110010 ',
    blocks: '░▒▓█▓▒░ ',
    circuit: '┌─┐│└─┘├┼┤ ',
    cross: '+ # * . + ',
    waves: '~≈~≈~≈ ',
    stars: '★ ✦ · + ',
    slashes: '/ / \\ \\ ',
  };

  // Offscreen reusable buffer for fast pixel/ASCII filters
  const fxCanvas = document.createElement('canvas');
  const fxCtx = fxCanvas.getContext('2d', { willReadFrequently: true });

  // --- 1. Procedural Midpoint-Displacement Lightning ---
  function generateSingleBolt(x1, y1, x2, y2, displace, branchBudget, outList) {
    const pts = [{ x: x1, y: y1 }];

    function subdivide(p1, p2, disp, depth) {
      if (disp < 3 || depth > 5) {
        pts.push(p2);
        return;
      }
      const dx = p2.x - p1.x;
      const dy = p2.y - p1.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const offset = (Math.random() - 0.5) * disp;
      const mid = {
        x: (p1.x + p2.x) / 2 + nx * offset,
        y: (p1.y + p2.y) / 2 + ny * offset,
      };

      if (branchBudget > 0 && Math.random() < 0.24 && depth >= 1 && depth <= 3) {
        const angle = Math.atan2(dy, dx) + (Math.random() - 0.5) * 1.4;
        const bLen = len * (0.35 + Math.random() * 0.45);
        generateSingleBolt(
          mid.x,
          mid.y,
          mid.x + Math.cos(angle) * bLen,
          mid.y + Math.sin(angle) * bLen,
          disp * 0.5,
          branchBudget - 1,
          outList
        );
      }

      subdivide(p1, mid, disp * 0.55, depth + 1);
      subdivide(mid, p2, disp * 0.55, depth + 1);
    }

    subdivide({ x: x1, y: y1 }, { x: x2, y: y2 }, displace, 0);
    outList.push({ points: pts, isBranch: branchBudget < 0 });
  }

  function generateBoltCluster(x1, y1, x2, y2, displace, branches) {
    const list = [];
    generateSingleBolt(x1, y1, x2, y2, displace, branches, list);
    // Mark sub-branches thinner
    for (let i = 1; i < list.length; i++) {
      list[i].isBranch = true;
    }
    return list;
  }

  function traceBoltPath(ctx, bolt) {
    if (!bolt.points || bolt.points.length < 2) return;
    ctx.moveTo(bolt.points[0].x, bolt.points[0].y);
    for (let i = 1; i < bolt.points.length; i++) {
      ctx.lineTo(bolt.points[i].x, bolt.points[i].y);
    }
  }

  function drawBoltsPlasma(ctx, clusters, opts) {
    if (!clusters || clusters.length === 0) return;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    for (const cluster of clusters) {
      for (const bolt of cluster) {
        const w = bolt.isBranch ? Math.max(1, opts.width * 0.55) : opts.width;

        // Outer neon aura
        ctx.beginPath();
        traceBoltPath(ctx, bolt);
        ctx.strokeStyle = opts.color;
        ctx.lineWidth = w * 2.2;
        ctx.shadowColor = opts.color;
        ctx.shadowBlur = opts.glow;
        ctx.stroke();

        // Crisp hot plasma core
        ctx.beginPath();
        traceBoltPath(ctx, bolt);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1, w * 0.65);
        ctx.shadowBlur = Math.max(2, opts.glow * 0.3);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // --- 2. Ether & Aurora Field ---
  function drawEtherField(ctx, w, h, timeSec, opts) {
    if (!opts.enabled) return;
    const t = timeSec * opts.speed;
    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.globalCompositeOperation = opts.blend || 'screen';

    if (opts.style === 'aurora') {
      const ribbons = 4;
      for (let i = 0; i < ribbons; i++) {
        const yBase = h * (0.2 + i * 0.2);
        const grad = ctx.createLinearGradient(0, yBase - h * 0.2, w, yBase + h * 0.2);
        grad.addColorStop(0, opts.color1);
        grad.addColorStop(0.5, opts.color2);
        grad.addColorStop(1, 'transparent');

        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w; x += Math.max(32, Math.floor(w / 18))) {
          const wave =
            Math.sin(x * 0.004 + t + i * 1.4) * (h * 0.08) +
            Math.cos(x * 0.009 - t * 0.7 + i) * (h * 0.04);
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      }
    } else if (opts.style === 'nebula') {
      for (let i = 0; i < 5; i++) {
        const cx = w * (0.2 + 0.6 * (0.5 + 0.5 * Math.sin(t * 0.6 + i * 1.7)));
        const cy = h * (0.18 + 0.64 * (0.5 + 0.5 * Math.cos(t * 0.5 + i * 2.1)));
        const r = Math.min(w, h) * (0.35 + (i % 2) * 0.16);
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        grad.addColorStop(0, i % 2 === 0 ? opts.color1 : opts.color2);
        grad.addColorStop(1, 'transparent');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
    } else if (opts.style === 'stardust') {
      const count = 48;
      for (let i = 0; i < count; i++) {
        const seed = i * 97.31;
        const x = ((Math.sin(seed + t * 0.25) * 0.5 + 0.5) * w);
        const y = ((Math.cos(seed * 1.3 - t * 0.3) * 0.5 + 0.5) * h);
        const rad = 2 + (i % 6) * 2.5 + Math.sin(t * 2 + i) * 1.2;
        ctx.fillStyle = i % 2 === 0 ? opts.color1 : opts.color2;
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(x, y, Math.max(1, rad), 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (opts.style === 'prism') {
      const cx = w * 0.5 + Math.sin(t * 0.8) * w * 0.12;
      const cy = h * 0.5 + Math.cos(t * 0.6) * h * 0.12;
      const grad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.04, cx, cy, Math.max(w, h) * 0.72);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.28, opts.color2);
      grad.addColorStop(0.62, opts.color1);
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    ctx.restore();
  }

  // --- 3. Per-Side Creative Filters ---
  function applyCreativeFilter(targetCtx, rect, filterType, strength, accentColor) {
    if (!filterType || filterType === 'none') return;

    const sw = Math.max(1, Math.round(rect.w));
    const sh = Math.max(1, Math.round(rect.h));

    if (filterType === 'scanlines') {
      targetCtx.save();
      targetCtx.beginPath();
      targetCtx.rect(rect.x, rect.y, rect.w, rect.h);
      targetCtx.clip();
      const step = Math.max(4, Math.round(strength * 0.5));
      targetCtx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      for (let y = rect.y; y < rect.y + rect.h; y += step * 2) {
        targetCtx.fillRect(rect.x, y, rect.w, step);
      }
      targetCtx.restore();
      return;
    }

    if (filterType === 'glitch') {
      targetCtx.save();
      const slices = Math.max(4, Math.round(strength * 0.7));
      for (let i = 0; i < slices; i++) {
        const sy = Math.floor(Math.random() * (sh - 24));
        const sliceH = Math.floor(8 + Math.random() * Math.min(48, strength * 2));
        const shift = (Math.random() - 0.5) * strength * 4;
        targetCtx.drawImage(
          targetCtx.canvas,
          rect.x,
          rect.y + sy,
          sw,
          sliceH,
          rect.x + shift,
          rect.y + sy,
          sw,
          sliceH
        );
      }
      targetCtx.globalCompositeOperation = 'screen';
      targetCtx.fillStyle = 'rgba(0, 229, 255, 0.08)';
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
      targetCtx.restore();
      return;
    }

    // Downsampled buffer filters (pixelate, halftone, asciify, duotone)
    const cell = Math.max(6, Math.round(strength * 1.4));
    const cols = Math.max(8, Math.floor(sw / cell));
    const rows = Math.max(8, Math.floor(sh / cell));

    if (fxCanvas.width !== cols || fxCanvas.height !== rows) {
      fxCanvas.width = cols;
      fxCanvas.height = rows;
    }
    fxCtx.clearRect(0, 0, cols, rows);
    fxCtx.drawImage(targetCtx.canvas, rect.x, rect.y, sw, sh, 0, 0, cols, rows);
    const imgData = fxCtx.getImageData(0, 0, cols, rows);
    const data = imgData.data;

    targetCtx.save();
    targetCtx.beginPath();
    targetCtx.rect(rect.x, rect.y, rect.w, rect.h);
    targetCtx.clip();

    const cw = rect.w / cols;
    const ch = rect.h / rows;

    if (filterType === 'pixelate') {
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          targetCtx.fillStyle = `rgb(${data[i]},${data[i + 1]},${data[i + 2]})`;
          targetCtx.fillRect(rect.x + x * cw, rect.y + y * ch, cw + 0.8, ch + 0.8);
        }
      }
    } else if (filterType === 'halftone') {
      targetCtx.fillStyle = '#090b10';
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const rad = Math.min(cw, ch) * 0.52 * lum;
          if (rad > 0.6) {
            targetCtx.fillStyle = `rgb(${r},${g},${b})`;
            targetCtx.beginPath();
            targetCtx.arc(rect.x + (x + 0.5) * cw, rect.y + (y + 0.5) * ch, rad, 0, Math.PI * 2);
            targetCtx.fill();
          }
        }
      }
    } else if (filterType === 'asciify') {
      targetCtx.fillStyle = '#05080d';
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
      const fontPx = Math.max(8, Math.round(Math.min(cw, ch) * 1.05));
      targetCtx.font = `700 ${fontPx}px "Cascadia Mono", "Consolas", monospace`;
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const i = (y * cols + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const chIdx = Math.min(ASCII_RAMP.length - 1, Math.floor(lum * ASCII_RAMP.length));
          const glyph = ASCII_RAMP[chIdx];
          if (glyph !== ' ') {
            targetCtx.fillStyle = `rgb(${r},${g},${b})`;
            targetCtx.fillText(glyph, rect.x + (x + 0.5) * cw, rect.y + (y + 0.5) * ch);
          }
        }
      }
    } else if (filterType === 'duotone') {
      targetCtx.globalCompositeOperation = 'saturation';
      targetCtx.fillStyle = '#000000';
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
      targetCtx.globalCompositeOperation = 'multiply';
      targetCtx.fillStyle = '#3b0764';
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
      targetCtx.globalCompositeOperation = 'screen';
      targetCtx.fillStyle = accentColor || '#00e5ff';
      targetCtx.globalAlpha = 0.55;
      targetCtx.fillRect(rect.x, rect.y, rect.w, rect.h);
    }

    targetCtx.restore();
  }

  // --- 4. Tiled ASCII Art Pattern Generator ---
  function getPatternString(preset, customStr) {
    if (preset === 'custom') {
      return customStr && customStr.length > 0 ? customStr + ' ' : 'SUSHILCUT*';
    }
    return ASCII_PATTERNS[preset] || ASCII_PATTERNS.matrix;
  }

  function drawAsciiPatternOverlay(ctx, w, h, opts) {
    if (!opts.enabled) return;
    const str = getPatternString(opts.preset, opts.custom);
    const step = Math.max(14, opts.size);
    const cols = Math.ceil(w / step) + 1;
    const rows = Math.ceil(h / step) + 1;

    ctx.save();
    ctx.globalAlpha = opts.alpha;
    ctx.fillStyle = opts.color;
    ctx.font = `700 ${Math.round(step * 0.85)}px "Cascadia Mono", "Consolas", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const ch = str[(r * 3 + c) % str.length];
        if (ch !== ' ') {
          ctx.fillText(ch, (c + 0.5) * step, (r + 0.5) * step);
        }
      }
    }
    ctx.restore();
  }

  window.SushilFX = {
    generateBoltCluster,
    drawBoltsPlasma,
    traceBoltPath,
    drawEtherField,
    applyCreativeFilter,
    drawAsciiPatternOverlay,
    getPatternString,
  };
})();
