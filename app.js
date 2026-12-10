(() => {
  'use strict';

  const { SHAPES, ASCII_GLYPHS, buildShapePath } = window.SushilShapes;
  const {
    generateBoltCluster,
    drawBoltsPlasma,
    traceBoltPath,
    drawEtherField,
    applyCreativeFilter,
    drawAsciiPatternOverlay,
    getPatternString,
  } = window.SushilFX;

  const PALETTE = [
    { name: 'neon pink', hex: '#ff3d9a' },
    { name: 'electric cyan', hex: '#00e5ff' },
    { name: 'acid lime', hex: '#c6f03a' },
    { name: 'violet', hex: '#a855f7' },
    { name: 'obsidian', hex: '#0d1017' },
    { name: 'baby pink', hex: '#ffc8dd' },
    { name: 'mint', hex: '#00ff9d' },
    { name: 'amber', hex: '#ffb84d' },
    { name: 'cobalt', hex: '#2563eb' },
    { name: 'crimson', hex: '#ef4444' },
    { name: 'ivory', hex: '#f8fafc' },
  ];

  const RATIOS = {
    ig: { w: 1080, h: 1440, wide: false },
    sq: { w: 1080, h: 1080, wide: false },
    reels: { w: 1080, h: 1920, wide: false },
    wide: { w: 1440, h: 960, wide: true },
    hd: { w: 1920, h: 1080, wide: true },
  };

  function createSide(mode, color, color2) {
    return {
      mode, // 'placeholder' | 'image' | 'video' | 'color' | 'gradient'
      color,
      color2: color2 || '#00e5ff',
      gradAngle: 135,
      imageEl: null,
      videoEl: null,
      objectUrl: null,
      naturalW: 0,
      naturalH: 0,
      crop: { zoom: 1, panX: 0, panY: 0 },
      isSeeking: false,
      fx: {
        filter: 'none',
        strength: 10,
        bright: 100,
        contrast: 100,
        sat: 100,
        hue: 0,
        blur: 0,
      },
    };
  }

  // --- DOM Refs ---
  const board = document.getElementById('board');
  const cv = document.getElementById('cutCv');
  const ctx = cv.getContext('2d');
  const canvasHint = document.getElementById('canvasHint');
  const dropLabelA = document.getElementById('dropLabelA');
  const dropLabelB = document.getElementById('dropLabelB');

  const themeSelect = document.getElementById('themeSelect');
  const ratioSelect = document.getElementById('ratioSelect');
  const headUndo = document.getElementById('headUndo');
  const headRedo = document.getElementById('headRedo');
  const headRestart = document.getElementById('headRestart');
  const headSave = document.getElementById('headSave');

  const dockUndo = document.getElementById('dockUndo');
  const dockRedo = document.getElementById('dockRedo');
  const dockRestart = document.getElementById('dockRestart');
  const dockSave = document.getElementById('dockSave');

  const toolBtns = document.querySelectorAll('.tool-btn[data-tool]');
  const quickSprinkleBtn = document.getElementById('quickSprinkleBtn');
  const quickStrikeBtn = document.getElementById('quickStrikeBtn');

  const tabBtns = document.querySelectorAll('.tab-btn[data-tab]');
  const tabPanels = document.querySelectorAll('.tab-panel[data-panel]');

  const sideUI = {
    a: {
      label: document.getElementById('labelSideA'),
      status: document.getElementById('statusSideA'),
      fileInput: document.getElementById('cutFileA'),
      vidInput: document.getElementById('cutVidA'),
      colorBtn: document.getElementById('colorBtnA'),
      gradBtn: document.getElementById('gradBtnA'),
      cropBtn: document.getElementById('cropBtnA'),
      targetBtn: document.getElementById('targetBtnA'),
      fxTargetBtn: document.getElementById('fxTargetA'),
      vidBar: document.getElementById('vidBarA'),
      vidBadge: document.getElementById('vidBadgeA'),
      vidPlayBtn: document.getElementById('vidPlayBtnA'),
      vidMuteBtn: document.getElementById('vidMuteBtnA'),
      vidSeek: document.getElementById('vidSeekA'),
      vidTime: document.getElementById('vidTimeA'),
    },
    b: {
      label: document.getElementById('labelSideB'),
      status: document.getElementById('statusSideB'),
      fileInput: document.getElementById('cutFileB'),
      vidInput: document.getElementById('cutVidB'),
      colorBtn: document.getElementById('colorBtnB'),
      gradBtn: document.getElementById('gradBtnB'),
      cropBtn: document.getElementById('cropBtnB'),
      targetBtn: document.getElementById('targetBtnB'),
      fxTargetBtn: document.getElementById('fxTargetB'),
      vidBar: document.getElementById('vidBarB'),
      vidBadge: document.getElementById('vidBadgeB'),
      vidPlayBtn: document.getElementById('vidPlayBtnB'),
      vidMuteBtn: document.getElementById('vidMuteBtnB'),
      vidSeek: document.getElementById('vidSeekB'),
      vidTime: document.getElementById('vidTimeB'),
    },
  };

  const vidBars = document.getElementById('vidBars');
  const cutColorsEl = document.getElementById('cutColors');
  const cutCustom = document.getElementById('cutCustom');
  const cutCustom2 = document.getElementById('cutCustom2');
  const customPreview = document.getElementById('customPreview');
  const customPreview2 = document.getElementById('customPreview2');
  const gradAngle = document.getElementById('gradAngle');

  const layoutBtns = document.querySelectorAll('#cutLayouts [data-layout]');
  const swapBtn = document.getElementById('swapBtn');
  const frameGap = document.getElementById('frameGap');
  const frameRadius = document.getElementById('frameRadius');
  const gapVal = document.getElementById('gapVal');
  const radiusVal = document.getElementById('radiusVal');

  // Filter controls
  const sideFilterSelect = document.getElementById('sideFilterSelect');
  const resetFxBtn = document.getElementById('resetFxBtn');
  const fxStrength = document.getElementById('fxStrength');
  const fxBright = document.getElementById('fxBright');
  const fxContrast = document.getElementById('fxContrast');
  const fxSat = document.getElementById('fxSat');
  const fxHue = document.getElementById('fxHue');
  const fxBlur = document.getElementById('fxBlur');
  const fxStrengthVal = document.getElementById('fxStrengthVal');
  const fxBrightVal = document.getElementById('fxBrightVal');
  const fxContrastVal = document.getElementById('fxContrastVal');
  const fxSatVal = document.getElementById('fxSatVal');
  const fxHueVal = document.getElementById('fxHueVal');
  const fxBlurVal = document.getElementById('fxBlurVal');

  // Shape controls
  const shapeCountBadge = document.getElementById('shapeCountBadge');
  const selectedShapeName = document.getElementById('selectedShapeName');
  const shapeSearch = document.getElementById('shapeSearch');
  const shapeCatBtns = document.querySelectorAll('#shapeCategories [data-cat]');
  const shapeGrid = document.getElementById('shapeGrid');
  const stampStyleBtns = document.querySelectorAll('#stampStyleBtns [data-style]');
  const cutSize = document.getElementById('cutSize');
  const sizeVal = document.getElementById('sizeVal');
  const rotModeSelect = document.getElementById('rotModeSelect');
  const rotModeVal = document.getElementById('rotModeVal');
  const stampAnimSelect = document.getElementById('stampAnimSelect');
  const stampAccentColor = document.getElementById('stampAccentColor');
  const sprinkleBtn = document.getElementById('sprinkleBtn');
  const clearStampsBtn = document.getElementById('clearStampsBtn');

  // Text & ASCII controls
  const textInput = document.getElementById('textInput');
  const textFont = document.getElementById('textFont');
  const textMode = document.getElementById('textMode');
  const textSize = document.getElementById('textSize');
  const textSizeVal = document.getElementById('textSizeVal');
  const textAngle = document.getElementById('textAngle');
  const textAngleVal = document.getElementById('textAngleVal');
  const textColor = document.getElementById('textColor');
  const addTextBtn = document.getElementById('addTextBtn');
  const clearTextBtn = document.getElementById('clearTextBtn');
  const textLayerList = document.getElementById('textLayerList');

  const asciiCodeInput = document.getElementById('asciiCodeInput');
  const asciiCharPreview = document.getElementById('asciiCharPreview');
  const asciiCodeInfo = document.getElementById('asciiCodeInfo');
  const useAsciiStampBtn = document.getElementById('useAsciiStampBtn');
  const asciiBank = document.getElementById('asciiBank');

  const asciiPatEnable = document.getElementById('asciiPatEnable');
  const asciiPatPreset = document.getElementById('asciiPatPreset');
  const asciiPatMode = document.getElementById('asciiPatMode');
  const asciiPatSize = document.getElementById('asciiPatSize');
  const asciiPatSizeVal = document.getElementById('asciiPatSizeVal');
  const asciiPatAlpha = document.getElementById('asciiPatAlpha');
  const asciiPatAlphaVal = document.getElementById('asciiPatAlphaVal');
  const asciiPatCustom = document.getElementById('asciiPatCustom');
  const asciiPatColor = document.getElementById('asciiPatColor');

  // Ether & Lightning controls
  const lightningAuto = document.getElementById('lightningAuto');
  const strikeNowBtn = document.getElementById('strikeNowBtn');
  const lightningBrushBtn = document.getElementById('lightningBrushBtn');
  const clearBoltsBtn = document.getElementById('clearBoltsBtn');
  const boltColor = document.getElementById('boltColor');
  const boltMode = document.getElementById('boltMode');
  const boltDisp = document.getElementById('boltDisp');
  const boltDispVal = document.getElementById('boltDispVal');
  const boltWidth = document.getElementById('boltWidth');
  const boltWidthVal = document.getElementById('boltWidthVal');
  const boltBranch = document.getElementById('boltBranch');
  const boltBranchVal = document.getElementById('boltBranchVal');
  const boltGlow = document.getElementById('boltGlow');
  const boltGlowVal = document.getElementById('boltGlowVal');

  const etherEnable = document.getElementById('etherEnable');
  const etherStyle = document.getElementById('etherStyle');
  const etherBlend = document.getElementById('etherBlend');
  const etherAlpha = document.getElementById('etherAlpha');
  const etherAlphaVal = document.getElementById('etherAlphaVal');
  const etherSpeed = document.getElementById('etherSpeed');
  const etherSpeedVal = document.getElementById('etherSpeedVal');
  const etherColor1 = document.getElementById('etherColor1');
  const etherColor2 = document.getElementById('etherColor2');

  // Modals
  const cropModal = document.getElementById('cropModal');
  const cropCv = document.getElementById('cropCv');
  const cropCtx = cropCv.getContext('2d');
  const cropZoom = document.getElementById('cropZoom');
  const cropCancel = document.getElementById('cropCancel');
  const cropOk = document.getElementById('cropOk');

  const renderModal = document.getElementById('renderModal');
  const renderSub = document.getElementById('renderSub');
  const renderFill = document.getElementById('renderFill');
  const renderPct = document.getElementById('renderPct');
  const renderCancel = document.getElementById('renderCancel');

  const saveModal = document.getElementById('saveModal');
  const exportPreview = document.getElementById('exportPreview');
  const sheetDl = document.getElementById('sheetDl');
  const sheetPngFallback = document.getElementById('sheetPngFallback');
  const saveSub = document.getElementById('saveSub');
  const sheetClose = document.getElementById('sheetClose');

  const noticeModal = document.getElementById('noticeModal');
  const noticeMsg = document.getElementById('noticeMsg');
  const noticeClose = document.getElementById('noticeClose');

  // Offscreen side cache buffers (enables fast per-side filters + mutual cutouts)
  const sideBufA = document.createElement('canvas');
  const sideCtxA = sideBufA.getContext('2d');
  const sideBufB = document.createElement('canvas');
  const sideCtxB = sideBufB.getContext('2d');

  // --- App State ---
  let state = {
    ratio: 'ig',
    layout: 'stacked', // 'stacked' | 'side'
    gap: 0,
    radius: 0,
    tool: 'stamp', // 'stamp' | 'ascii-stamp' | 'lightning' | 'move-text'
    shape: 'star',
    stampStyle: 'cutout', // 'cutout' | 'outline' | 'ether' | 'sticker'
    size: 6,
    rotMode: 'scatter',
    stampAnim: 'none',
    stampAccent: '#00e5ff',
    asciiChar: '★',
    asciiPattern: {
      enabled: false,
      preset: 'matrix',
      mode: 'overlay',
      size: 28,
      alpha: 0.45,
      custom: 'SUSHILCUT*01',
      color: '#00ff9d',
    },
    lightning: {
      auto: false,
      color: '#00e5ff',
      mode: 'plasma',
      disp: 110,
      width: 4,
      branches: 3,
      glow: 28,
    },
    ether: {
      enabled: false,
      style: 'aurora',
      blend: 'screen',
      alpha: 0.65,
      speed: 1.0,
      color1: '#a855f7',
      color2: '#00e5ff',
    },
  };

  let sides = {
    a: createSide('placeholder', '#2563eb', '#a855f7'),
    b: createSide('color', '#ff3d9a', '#00e5ff'),
  };

  let strokes = []; // Array of stamp batches
  let textLayers = []; // Array of text objects
  let boltClusters = []; // Array of lightning clusters (normalized 0..1 coords)
  let autoStormClusters = [];
  let lastAutoStrikeMs = 0;

  let history = []; // Undo stack snapshots: { type: 'stroke'|'text'|'bolt', ... }
  let redoStack = [];

  let colorTarget = 'b';
  let fxTarget = 'a';
  let cropTarget = 'a';
  let pendingCrop = { zoom: 1, panX: 0, panY: 0 };

  let activeCat = 'all';
  let shapeQuery = '';

  let isPointerActive = false;
  let activePanelIdx = 0;
  let lastStampPt = null;
  let dragTextItem = null;
  let dragTextOffset = { x: 0, y: 0 };
  let lightningStartNorm = null;

  let rafId = null;
  let cropRafId = null;
  let activeExportUrl = null;
  let exportAbort = null;
  let isExporting = false;
  let startTimeMs = performance.now();

  // --- Helpers ---
  function showNotice(msg) {
    noticeMsg.textContent = msg;
    noticeModal.hidden = false;
  }

  function formatTime(sec) {
    if (!Number.isFinite(sec) || sec < 0) return '0:00';
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  }

  function getCanvasDims() {
    const r = RATIOS[state.ratio] || RATIOS.ig;
    return { w: r.w, h: r.h, wide: r.wide };
  }

  function getPanelRects() {
    const { w, h } = getCanvasDims();
    const g = state.gap / 2;
    if (state.layout === 'stacked') {
      const rectA = { x: 0, y: 0, w, h: Math.max(40, h / 2 - g) };
      const rectB = { x: 0, y: Math.min(h - 40, h / 2 + g), w, h: Math.max(40, h / 2 - g) };
      return { rectA, rectB, rects: [rectA, rectB] };
    }
    const rectA = { x: 0, y: 0, w: Math.max(40, w / 2 - g), h };
    const rectB = { x: Math.min(w - 40, w / 2 + g), y: 0, w: Math.max(40, w / 2 - g), h };
    return { rectA, rectB, rects: [rectA, rectB] };
  }

  function traceRoundedRect(targetCtx, x, y, w, h, rad) {
    const r = Math.min(rad, w / 2, h / 2);
    targetCtx.beginPath();
    if (r <= 0) {
      targetCtx.rect(x, y, w, h);
      return;
    }
    targetCtx.moveTo(x + r, y);
    targetCtx.lineTo(x + w - r, y);
    targetCtx.quadraticCurveTo(x + w, y, x + w, y + r);
    targetCtx.lineTo(x + w, y + h - r);
    targetCtx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    targetCtx.lineTo(x + r, y + h);
    targetCtx.quadraticCurveTo(x, y + h, x, y + h - r);
    targetCtx.lineTo(x, y + r);
    targetCtx.quadraticCurveTo(x, y, x + r, y);
    targetCtx.closePath();
  }

  function computeCoverPlacement(srcW, srcH, dstW, dstH, crop) {
    const safeW = Math.max(1, srcW);
    const safeH = Math.max(1, srcH);
    const coverScale = Math.max(dstW / safeW, dstH / safeH);
    const scale = coverScale * crop.zoom;
    const drawW = safeW * scale;
    const drawH = safeH * scale;
    const maxShiftX = Math.max(0, (drawW - dstW) / 2);
    const maxShiftY = Math.max(0, (drawH - dstH) / 2);
    const drawX = (dstW - drawW) / 2 + crop.panX * maxShiftX;
    const drawY = (dstH - drawH) / 2 + crop.panY * maxShiftY;
    return { drawX, drawY, drawW, drawH };
  }

  function drawPlaceholder(targetCtx, w, h) {
    const grad = targetCtx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#171c36');
    grad.addColorStop(0.5, '#2b194d');
    grad.addColorStop(1, '#0f293a');
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, w, h);

    // Subtle ether orb accent
    const rad = Math.min(w, h) * 0.24;
    const orb = targetCtx.createRadialGradient(w * 0.78, h * 0.22, 0, w * 0.78, h * 0.22, rad);
    orb.addColorStop(0, 'rgba(0, 229, 255, 0.45)');
    orb.addColorStop(1, 'transparent');
    targetCtx.fillStyle = orb;
    targetCtx.fillRect(0, 0, w, h);

    targetCtx.fillStyle = 'rgba(238, 242, 255, 0.85)';
    const fs = Math.round(Math.min(w, h) * 0.048);
    targetCtx.font = `600 ${fs}px "Cascadia Mono", "Consolas", monospace`;
    targetCtx.textAlign = 'center';
    targetCtx.textBaseline = 'middle';
    targetCtx.fillText('drop photo or video', w / 2, h / 2);
  }

  function renderSideToBuffer(side, bufCanvas, bufCtx, w, h, cropOverride) {
    const sw = Math.max(1, Math.round(w));
    const sh = Math.max(1, Math.round(h));
    if (bufCanvas.width !== sw || bufCanvas.height !== sh) {
      bufCanvas.width = sw;
      bufCanvas.height = sh;
    }

    bufCtx.save();
    bufCtx.clearRect(0, 0, sw, sh);

    // Apply CSS color grading filters if non-default
    const fx = side.fx;
    const hasGrading =
      fx.bright !== 100 ||
      fx.contrast !== 100 ||
      fx.sat !== 100 ||
      fx.hue !== 0 ||
      fx.blur !== 0;
    if (hasGrading && 'filter' in bufCtx) {
      bufCtx.filter = `brightness(${fx.bright}%) contrast(${fx.contrast}%) saturate(${fx.sat}%) hue-rotate(${fx.hue}deg) blur(${fx.blur}px)`;
    }

    if (side.mode === 'color') {
      bufCtx.fillStyle = side.color;
      bufCtx.fillRect(0, 0, sw, sh);
    } else if (side.mode === 'gradient') {
      const ang = (side.gradAngle * Math.PI) / 180;
      const cx = sw / 2;
      const cy = sh / 2;
      const len = Math.hypot(sw, sh) / 2;
      const grad = bufCtx.createLinearGradient(
        cx - Math.cos(ang) * len,
        cy - Math.sin(ang) * len,
        cx + Math.cos(ang) * len,
        cy + Math.sin(ang) * len
      );
      grad.addColorStop(0, side.color);
      grad.addColorStop(1, side.color2);
      bufCtx.fillStyle = grad;
      bufCtx.fillRect(0, 0, sw, sh);
    } else if (side.mode === 'image' && side.imageEl) {
      const { drawX, drawY, drawW, drawH } = computeCoverPlacement(
        side.naturalW,
        side.naturalH,
        sw,
        sh,
        cropOverride || side.crop
      );
      bufCtx.drawImage(side.imageEl, drawX, drawY, drawW, drawH);
    } else if (side.mode === 'video' && side.videoEl && side.videoEl.readyState >= 2) {
      const { drawX, drawY, drawW, drawH } = computeCoverPlacement(
        side.naturalW,
        side.naturalH,
        sw,
        sh,
        cropOverride || side.crop
      );
      bufCtx.drawImage(side.videoEl, drawX, drawY, drawW, drawH);
    } else {
      drawPlaceholder(bufCtx, sw, sh);
    }

    bufCtx.restore();

    if (fx.filter && fx.filter !== 'none') {
      applyCreativeFilter(bufCtx, { x: 0, y: 0, w: sw, h: sh }, fx.filter, fx.strength, state.stampAccent);
    }
  }

  function getStampRadius(sizeVal, panelRect) {
    const minSide = Math.min(panelRect.w, panelRect.h);
    const frac = 0.022 + (sizeVal - 2) * 0.0125;
    return minSide * frac;
  }

  function getTextFontString(item) {
    const px = item.size;
    switch (item.font) {
      case 'mono':
        return `700 ${px}px "Cascadia Mono", "Consolas", monospace`;
      case 'serif':
        return `700 ${px}px Georgia, "Times New Roman", serif`;
      case 'stencil':
        return `900 ${px}px Impact, "Arial Black", sans-serif`;
      case 'script':
        return `italic 700 ${px}px Georgia, cursive, serif`;
      default:
        return `800 ${px}px "Segoe UI Variable", "Segoe UI", Arial, sans-serif`;
    }
  }

  function drawAnimatedStampTransform(targetCtx, stamp, timeSec) {
    let scale = 1;
    let dx = 0;
    let dy = 0;
    let dRot = 0;

    if (state.stampAnim === 'pulse') {
      scale = 1 + Math.sin(timeSec * 4 + stamp.nx * 6) * 0.14;
    } else if (state.stampAnim === 'float') {
      dx = Math.sin(timeSec * 2 + stamp.ny * 8) * 10;
      dy = Math.cos(timeSec * 2.4 + stamp.nx * 8) * 10;
    } else if (state.stampAnim === 'spin') {
      dRot = timeSec * 1.6;
    } else if (state.stampAnim === 'glitch') {
      if (Math.sin(timeSec * 28 + stamp.nx * 31) > 0.78) {
        dx = (Math.random() - 0.5) * 22;
        dy = (Math.random() - 0.5) * 10;
      }
    }

    targetCtx.translate(dx, dy);
    targetCtx.rotate(stamp.rot + dRot);
    targetCtx.scale(scale, scale);
  }

  function renderStampOnSide(targetCtx, stamp, panelRect, revealBuffer, timeSec) {
    const r = getStampRadius(stamp.size, panelRect);
    const cx = panelRect.x + stamp.nx * panelRect.w;
    const cy = panelRect.y + stamp.ny * panelRect.h;

    if (stamp.kind === 'ascii') {
      targetCtx.save();
      traceRoundedRect(targetCtx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, state.radius);
      targetCtx.clip();

      targetCtx.translate(cx, cy);
      drawAnimatedStampTransform(targetCtx, stamp, timeSec);
      const fontPx = Math.round(r * 2.15);
      targetCtx.font = `700 ${fontPx}px "Cascadia Mono", "Consolas", monospace`;
      targetCtx.textAlign = 'center';
      targetCtx.textBaseline = 'middle';

      if (stamp.style === 'sticker') {
        targetCtx.fillStyle = stamp.accent;
        targetCtx.fillText(stamp.glyph, 0, 0);
      } else if (stamp.style === 'outline') {
        targetCtx.strokeStyle = stamp.accent;
        targetCtx.lineWidth = Math.max(2, r * 0.12);
        targetCtx.strokeText(stamp.glyph, 0, 0);
      } else {
        // Mutual cutout glyph using offscreen pattern/composite
        if (stamp.style === 'ether') {
          targetCtx.shadowColor = stamp.accent;
          targetCtx.shadowBlur = r * 0.55;
        }
        // Create tiny glyph mask on demand via fillText + source-in on temp or pattern
        const pat = targetCtx.createPattern(revealBuffer, 'no-repeat');
        if (pat && pat.setTransform) {
          pat.setTransform(new DOMMatrix().translate(-cx + panelRect.x, -cy + panelRect.y));
          // Undo stamp local rotation/scale only for pattern alignment? Simpler: draw directly in panel space via temp!
        }
        // Reliable clipped glyph cutout via scratch buffer
        const box = Math.ceil(fontPx * 1.5);
        const half = Math.ceil(box / 2);
        sideCtxTmp.canvas.width = box;
        sideCtxTmp.canvas.height = box;
        sideCtxTmp.clearRect(0, 0, box, box);
        sideCtxTmp.save();
        sideCtxTmp.translate(half, half);
        drawAnimatedStampTransform(sideCtxTmp, stamp, timeSec);
        sideCtxTmp.font = `700 ${fontPx}px "Cascadia Mono", "Consolas", monospace`;
        sideCtxTmp.textAlign = 'center';
        sideCtxTmp.textBaseline = 'middle';
        sideCtxTmp.fillStyle = '#ffffff';
        sideCtxTmp.fillText(stamp.glyph, 0, 0);
        sideCtxTmp.restore();

        sideCtxTmp.globalCompositeOperation = 'source-in';
        const sx = Math.max(0, Math.min(revealBuffer.width - box, cx - panelRect.x - half));
        const sy = Math.max(0, Math.min(revealBuffer.height - box, cy - panelRect.y - half));
        sideCtxTmp.drawImage(
          revealBuffer,
          cx - panelRect.x - half,
          cy - panelRect.y - half,
          box,
          box,
          0,
          0,
          box,
          box
        );
        void sx;
        void sy;
        sideCtxTmp.globalCompositeOperation = 'source-over';

        targetCtx.restore();
        targetCtx.save();
        traceRoundedRect(targetCtx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, state.radius);
        targetCtx.clip();
        if (stamp.style === 'ether') {
          targetCtx.shadowColor = stamp.accent;
          targetCtx.shadowBlur = r * 0.5;
        }
        targetCtx.drawImage(sideCtxTmp.canvas, cx - half, cy - half);
        targetCtx.restore();
        return;
      }
      targetCtx.restore();
      return;
    }

    // Vector Shape Stamp
    targetCtx.save();
    traceRoundedRect(targetCtx, panelRect.x, panelRect.y, panelRect.w, panelRect.h, state.radius);
    targetCtx.clip();

    if (stamp.style === 'sticker') {
      targetCtx.translate(cx, cy);
      drawAnimatedStampTransform(targetCtx, stamp, timeSec);
      buildShapePath(targetCtx, stamp.shape, r);
      targetCtx.fillStyle = stamp.accent;
      targetCtx.fill('evenodd');
      targetCtx.restore();
      return;
    }

    if (stamp.style === 'outline') {
      targetCtx.translate(cx, cy);
      drawAnimatedStampTransform(targetCtx, stamp, timeSec);
      buildShapePath(targetCtx, stamp.shape, r);
      targetCtx.strokeStyle = stamp.accent;
      targetCtx.lineWidth = Math.max(2, r * 0.14);
      targetCtx.shadowColor = stamp.accent;
      targetCtx.shadowBlur = r * 0.3;
      targetCtx.stroke();
      targetCtx.restore();
      return;
    }

    // Mutual cutout ('cutout' or 'ether' glow)
    if (stamp.style === 'ether') {
      targetCtx.save();
      targetCtx.translate(cx, cy);
      drawAnimatedStampTransform(targetCtx, stamp, timeSec);
      buildShapePath(targetCtx, stamp.shape, r);
      targetCtx.strokeStyle = stamp.accent;
      targetCtx.lineWidth = Math.max(3, r * 0.16);
      targetCtx.shadowColor = stamp.accent;
      targetCtx.shadowBlur = r * 0.65;
      targetCtx.stroke();
      targetCtx.restore();
    }

    targetCtx.save();
    targetCtx.translate(cx, cy);
    drawAnimatedStampTransform(targetCtx, stamp, timeSec);
    buildShapePath(targetCtx, stamp.shape, r);
    targetCtx.restore();
    targetCtx.clip('evenodd');
    targetCtx.drawImage(revealBuffer, panelRect.x, panelRect.y, panelRect.w, panelRect.h);
    targetCtx.restore();
  }

  const sideTmpCanvas = document.createElement('canvas');
  const sideCtxTmp = sideTmpCanvas.getContext('2d');

  // --- Main Render ---
  function render() {
    const nowMs = performance.now();
    const timeSec = (nowMs - startTimeMs) / 1000;
    const { w, h } = getCanvasDims();
    if (cv.width !== w || cv.height !== h) {
      cv.width = w;
      cv.height = h;
    }

    const { rectA, rectB } = getPanelRects();

    // 1. Render both sides to offscreen buffers (with grading + creative filters applied once!)
    renderSideToBuffer(sides.a, sideBufA, sideCtxA, rectA.w, rectA.h);
    renderSideToBuffer(sides.b, sideBufB, sideCtxB, rectB.w, rectB.h);

    // 2. Draw background & clipped base halves
    ctx.clearRect(0, 0, w, h);
    if (state.gap > 0 || state.radius > 0) {
      ctx.fillStyle = '#05070b';
      ctx.fillRect(0, 0, w, h);
    }

    ctx.save();
    traceRoundedRect(ctx, rectA.x, rectA.y, rectA.w, rectA.h, state.radius);
    ctx.clip();
    ctx.drawImage(sideBufA, rectA.x, rectA.y, rectA.w, rectA.h);
    ctx.restore();

    ctx.save();
    traceRoundedRect(ctx, rectB.x, rectB.y, rectB.w, rectB.h, state.radius);
    ctx.clip();
    ctx.drawImage(sideBufB, rectB.x, rectB.y, rectB.w, rectB.h);
    ctx.restore();

    // 3. Optional ASCII Pattern Cutout Mask or Overlay
    if (state.asciiPattern.enabled && state.asciiPattern.mode === 'cutout') {
      // Punch tiled ASCII characters across Side A revealing Side B, and vice versa
      const patStr = getPatternString(state.asciiPattern.preset, state.asciiPattern.custom);
      const step = Math.max(14, state.asciiPattern.size);
      [
        { rect: rectA, reveal: sideBufB },
        { rect: rectB, reveal: sideBufA },
      ].forEach(({ rect, reveal }) => {
        const pw = Math.round(rect.w);
        const ph = Math.round(rect.h);
        sideTmpCanvas.width = pw;
        sideTmpCanvas.height = ph;
        sideCtxTmp.clearRect(0, 0, pw, ph);
        sideCtxTmp.globalAlpha = state.asciiPattern.alpha;
        sideCtxTmp.fillStyle = '#ffffff';
        sideCtxTmp.font = `700 ${Math.round(step * 0.85)}px "Cascadia Mono", "Consolas", monospace`;
        sideCtxTmp.textAlign = 'center';
        sideCtxTmp.textBaseline = 'middle';
        const cols = Math.ceil(pw / step) + 1;
        const rows = Math.ceil(ph / step) + 1;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            const ch = patStr[(r * 3 + c) % patStr.length];
            if (ch !== ' ') sideCtxTmp.fillText(ch, (c + 0.5) * step, (r + 0.5) * step);
          }
        }
        sideCtxTmp.globalAlpha = 1;
        sideCtxTmp.globalCompositeOperation = 'source-in';
        sideCtxTmp.drawImage(reveal, 0, 0, pw, ph);
        sideCtxTmp.globalCompositeOperation = 'source-over';

        ctx.save();
        traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, state.radius);
        ctx.clip();
        ctx.drawImage(sideTmpCanvas, rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
      });
    }

    // 4. Render all Shape & ASCII Cutout Stamps
    for (const stroke of strokes) {
      for (const stamp of stroke) {
        renderStampOnSide(ctx, stamp, rectA, sideBufB, timeSec);
        renderStampOnSide(ctx, stamp, rectB, sideBufA, timeSec);
      }
    }

    // 5. Render Text Layers (Cutouts + Stickers)
    for (const item of textLayers) {
      const tx = item.nx * w;
      const ty = item.ny * h;
      const fontStr = getTextFontString(item);

      if (item.mode === 'cutout') {
        // Punch through whichever half (or both!) the text crosses
        [
          { rect: rectA, reveal: sideBufB },
          { rect: rectB, reveal: sideBufA },
        ].forEach(({ rect, reveal }) => {
          const pw = Math.round(rect.w);
          const ph = Math.round(rect.h);
          sideTmpCanvas.width = pw;
          sideTmpCanvas.height = ph;
          sideCtxTmp.clearRect(0, 0, pw, ph);
          sideCtxTmp.save();
          sideCtxTmp.translate(tx - rect.x, ty - rect.y);
          sideCtxTmp.rotate((item.angle * Math.PI) / 180);
          sideCtxTmp.font = fontStr;
          sideCtxTmp.textAlign = 'center';
          sideCtxTmp.textBaseline = 'middle';
          sideCtxTmp.fillStyle = '#ffffff';
          if (item.font === 'stencil') {
            sideCtxTmp.lineWidth = Math.max(4, item.size * 0.08);
            sideCtxTmp.strokeStyle = '#ffffff';
            sideCtxTmp.strokeText(item.text, 0, 0);
          } else {
            sideCtxTmp.fillText(item.text, 0, 0);
          }
          sideCtxTmp.restore();

          sideCtxTmp.globalCompositeOperation = 'source-in';
          sideCtxTmp.drawImage(reveal, 0, 0, pw, ph);
          sideCtxTmp.globalCompositeOperation = 'source-over';

          ctx.save();
          traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, state.radius);
          ctx.clip();
          ctx.drawImage(sideTmpCanvas, rect.x, rect.y, rect.w, rect.h);
          ctx.restore();
        });
      } else {
        ctx.save();
        ctx.translate(tx, ty);
        ctx.rotate((item.angle * Math.PI) / 180);
        ctx.font = fontStr;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        if (item.mode === 'neon') {
          ctx.shadowColor = item.color;
          ctx.shadowBlur = Math.max(12, item.size * 0.25);
        }
        if (item.font === 'stencil') {
          ctx.strokeStyle = item.color;
          ctx.lineWidth = Math.max(3, item.size * 0.06);
          ctx.strokeText(item.text, 0, 0);
        } else {
          ctx.fillStyle = item.color;
          ctx.fillText(item.text, 0, 0);
        }
        ctx.restore();
      }
    }

    // 6. ASCII Pattern Overlay (when mode === 'overlay')
    if (state.asciiPattern.enabled && state.asciiPattern.mode === 'overlay') {
      drawAsciiPatternOverlay(ctx, w, h, state.asciiPattern);
    }

    // 7. Ether & Aurora Field
    if (state.ether.enabled) {
      drawEtherField(ctx, w, h, timeSec, state.ether);
    }

    // 8. Procedural Lightning Bolts (user strokes + auto-storm)
    if (state.lightning.auto) {
      if (nowMs - lastAutoStrikeMs > 420) {
        lastAutoStrikeMs = nowMs;
        autoStormClusters = [];
        if (Math.random() < 0.78) {
          const sx = Math.random() * w;
          const ex = sx + (Math.random() - 0.5) * w * 0.5;
          autoStormClusters.push(
            generateBoltCluster(sx, 0, ex, h, state.lightning.disp, state.lightning.branches)
          );
        }
      }
    } else if (autoStormClusters.length > 0) {
      autoStormClusters = [];
    }

    const scaledUserClusters = boltClusters.map((c) =>
      c.map((b) => ({
        isBranch: b.isBranch,
        points: b.points.map((p) => ({ x: p.x * w, y: p.y * h })),
      }))
    );

    const allClusters = [...scaledUserClusters, ...autoStormClusters];
    if (allClusters.length > 0) {
      if (state.lightning.mode === 'cutout') {
        // Punch jagged electric arcs across Side A and Side B
        [
          { rect: rectA, reveal: sideBufB },
          { rect: rectB, reveal: sideBufA },
        ].forEach(({ rect, reveal }) => {
          const pw = Math.round(rect.w);
          const ph = Math.round(rect.h);
          sideTmpCanvas.width = pw;
          sideTmpCanvas.height = ph;
          sideCtxTmp.clearRect(0, 0, pw, ph);
          sideCtxTmp.lineCap = 'round';
          sideCtxTmp.lineJoin = 'round';
          sideCtxTmp.strokeStyle = '#ffffff';
          for (const cluster of allClusters) {
            for (const bolt of cluster) {
              sideCtxTmp.beginPath();
              if (bolt.points.length >= 2) {
                sideCtxTmp.moveTo(bolt.points[0].x - rect.x, bolt.points[0].y - rect.y);
                for (let i = 1; i < bolt.points.length; i++) {
                  sideCtxTmp.lineTo(bolt.points[i].x - rect.x, bolt.points[i].y - rect.y);
                }
              }
              sideCtxTmp.lineWidth = bolt.isBranch
                ? Math.max(2, state.lightning.width * 1.4)
                : state.lightning.width * 2.4;
              sideCtxTmp.stroke();
            }
          }
          sideCtxTmp.globalCompositeOperation = 'source-in';
          sideCtxTmp.drawImage(reveal, 0, 0, pw, ph);
          sideCtxTmp.globalCompositeOperation = 'source-over';

          ctx.save();
          traceRoundedRect(ctx, rect.x, rect.y, rect.w, rect.h, state.radius);
          ctx.clip();
          ctx.drawImage(sideTmpCanvas, rect.x, rect.y, rect.w, rect.h);
          ctx.restore();
        });
      } else {
        drawBoltsPlasma(ctx, allClusters, state.lightning);
      }
    }
  }

  function hasAnyVideo() {
    return sides.a.mode === 'video' || sides.b.mode === 'video';
  }

  function hasLiveAnimation() {
    return (
      hasAnyVideo() ||
      state.ether.enabled ||
      state.lightning.auto ||
      state.stampAnim !== 'none' ||
      sides.a.fx.filter === 'glitch' ||
      sides.b.fx.filter === 'glitch'
    );
  }

  function updateVideoSeekUI(key) {
    const side = sides[key];
    const ui = sideUI[key];
    if (side.mode !== 'video' || !side.videoEl) return;
    if (!side.isSeeking && Number.isFinite(side.videoEl.duration) && side.videoEl.duration > 0) {
      ui.vidSeek.value = String((side.videoEl.currentTime / side.videoEl.duration) * 100);
      ui.vidTime.textContent = `${formatTime(side.videoEl.currentTime)} / ${formatTime(side.videoEl.duration)}`;
    }
  }

  function syncRenderLoop() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (hasLiveAnimation()) {
      const tick = () => {
        if (!isExporting) {
          render();
          updateVideoSeekUI('a');
          updateVideoSeekUI('b');
        }
        rafId = requestAnimationFrame(tick);
      };
      rafId = requestAnimationFrame(tick);
    } else {
      render();
    }
  }

  // --- UI Sync ---
  function syncUI() {
    const isStacked = state.layout === 'stacked';
    const nameA = isStacked ? 'top' : 'left';
    const nameB = isStacked ? 'bottom' : 'right';

    sideUI.a.label.textContent = `${nameA} side`;
    sideUI.b.label.textContent = `${nameB} side`;
    sideUI.a.targetBtn.textContent = nameA;
    sideUI.b.targetBtn.textContent = nameB;
    sideUI.a.fxTargetBtn.textContent = nameA;
    sideUI.b.fxTargetBtn.textContent = nameB;
    sideUI.a.vidBadge.textContent = nameA;
    sideUI.b.vidBadge.textContent = nameB;
    dropLabelA.textContent = `drop on ${nameA}`;
    dropLabelB.textContent = `drop on ${nameB}`;

    ['a', 'b'].forEach((key) => {
      const side = sides[key];
      const ui = sideUI[key];
      const map = {
        placeholder: 'empty',
        image: 'photo',
        video: 'video',
        color: 'color',
        gradient: 'gradient',
      };
      ui.status.textContent = map[side.mode] || 'empty';
      ui.colorBtn.setAttribute('aria-pressed', side.mode === 'color' ? 'true' : 'false');
      ui.gradBtn.setAttribute('aria-pressed', side.mode === 'gradient' ? 'true' : 'false');
      ui.cropBtn.hidden = side.mode !== 'image' && side.mode !== 'video';
      ui.targetBtn.setAttribute('aria-pressed', colorTarget === key ? 'true' : 'false');
      ui.targetBtn.classList.toggle('active', colorTarget === key);
      ui.fxTargetBtn.setAttribute('aria-pressed', fxTarget === key ? 'true' : 'false');
      ui.fxTargetBtn.classList.toggle('active', fxTarget === key);

      if (side.mode === 'video' && side.videoEl) {
        ui.vidBar.hidden = false;
        ui.vidPlayBtn.textContent = side.videoEl.paused ? 'play' : 'pause';
        ui.vidMuteBtn.textContent = side.videoEl.muted ? 'muted' : 'sound on';
      } else {
        ui.vidBar.hidden = true;
      }
    });

    vidBars.hidden = !hasAnyVideo();

    const activeSide = sides[colorTarget];
    customPreview.style.backgroundColor = activeSide.color;
    customPreview2.style.backgroundColor = activeSide.color2;
    cutCustom.value = activeSide.color;
    cutCustom2.value = activeSide.color2;
    gradAngle.value = String(activeSide.gradAngle);

    const isPreset = PALETTE.some((p) => p.hex === activeSide.color);
    cutColorsEl.querySelectorAll('.swatch').forEach((btn) => {
      btn.setAttribute('aria-pressed', isPreset && btn.dataset.hex === activeSide.color ? 'true' : 'false');
    });

    // Sync Filter UI to fxTarget
    const fx = sides[fxTarget].fx;
    sideFilterSelect.value = fx.filter;
    fxStrength.value = String(fx.strength);
    fxStrengthVal.textContent = String(fx.strength);
    fxBright.value = String(fx.bright);
    fxBrightVal.textContent = `${fx.bright}%`;
    fxContrast.value = String(fx.contrast);
    fxContrastVal.textContent = `${fx.contrast}%`;
    fxSat.value = String(fx.sat);
    fxSatVal.textContent = `${fx.sat}%`;
    fxHue.value = String(fx.hue);
    fxHueVal.textContent = `${fx.hue}°`;
    fxBlur.value = String(fx.blur);
    fxBlurVal.textContent = `${fx.blur}px`;

    const dims = getCanvasDims();
    canvasHint.innerHTML = `click or drag on either half &middot; ${dims.w} &times; ${dims.h} &middot; tool: ${state.tool}`;
  }

  // --- Tabs & Tool Ribbon ---
  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      tabBtns.forEach((b) => {
        const active = b.dataset.tab === target;
        b.classList.toggle('active', active);
        b.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      tabPanels.forEach((p) => {
        p.classList.toggle('active', p.dataset.panel === target);
      });
    });
  });

  function setActiveTool(tool) {
    state.tool = tool;
    toolBtns.forEach((b) => {
      const active = b.dataset.tool === tool;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    lightningBrushBtn.classList.toggle('active', tool === 'lightning');
    syncUI();
  }

  toolBtns.forEach((btn) => {
    btn.addEventListener('click', () => setActiveTool(btn.dataset.tool));
  });

  // --- Theme & Ratio ---
  themeSelect.addEventListener('change', () => {
    document.documentElement.setAttribute('data-theme', themeSelect.value);
  });

  ratioSelect.addEventListener('change', () => {
    state.ratio = ratioSelect.value;
    const { wide } = getCanvasDims();
    board.classList.toggle('is-wide', wide || state.layout === 'side');
    syncUI();
    render();
  });

  // --- Color Swatches & Gradients ---
  function initSwatches() {
    cutColorsEl.innerHTML = '';
    PALETTE.forEach((swatch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'swatch';
      btn.style.backgroundColor = swatch.hex;
      btn.title = swatch.name;
      btn.setAttribute('aria-label', swatch.name);
      btn.dataset.hex = swatch.hex;
      btn.addEventListener('click', () => applyColorToTarget(swatch.hex));
      cutColorsEl.appendChild(btn);
    });
  }

  function applyColorToTarget(hex) {
    if (isExporting) return;
    const side = sides[colorTarget];
    if (side.mode !== 'color' && side.mode !== 'gradient') {
      cleanupSideMedia(colorTarget);
      side.mode = 'color';
    }
    side.color = hex;
    syncUI();
    syncRenderLoop();
  }

  cutCustom.addEventListener('input', (e) => applyColorToTarget(e.target.value));
  cutCustom2.addEventListener('input', (e) => {
    if (isExporting) return;
    const side = sides[colorTarget];
    side.color2 = e.target.value;
    if (side.mode !== 'gradient') {
      cleanupSideMedia(colorTarget);
      side.mode = 'gradient';
    }
    syncUI();
    syncRenderLoop();
  });

  gradAngle.addEventListener('input', (e) => {
    sides[colorTarget].gradAngle = Number(e.target.value);
    if (sides[colorTarget].mode !== 'gradient') {
      cleanupSideMedia(colorTarget);
      sides[colorTarget].mode = 'gradient';
    }
    syncUI();
    render();
  });

  ['a', 'b'].forEach((key) => {
    sideUI[key].targetBtn.addEventListener('click', () => {
      colorTarget = key;
      syncUI();
    });
    sideUI[key].fxTargetBtn.addEventListener('click', () => {
      fxTarget = key;
      syncUI();
    });
    sideUI[key].colorBtn.addEventListener('click', () => {
      if (isExporting) return;
      colorTarget = key;
      if (sides[key].mode !== 'color') {
        cleanupSideMedia(key);
        sides[key].mode = 'color';
      }
      syncUI();
      syncRenderLoop();
    });
    sideUI[key].gradBtn.addEventListener('click', () => {
      if (isExporting) return;
      colorTarget = key;
      if (sides[key].mode !== 'gradient') {
        cleanupSideMedia(key);
        sides[key].mode = 'gradient';
      }
      syncUI();
      syncRenderLoop();
    });
  });

  // --- Layout & Frame ---
  function setLayout(layout) {
    state.layout = layout;
    const { wide } = getCanvasDims();
    board.classList.toggle('is-side', layout === 'side');
    board.classList.toggle('is-wide', wide || layout === 'side');
    layoutBtns.forEach((b) => {
      const active = b.dataset.layout === layout;
      b.classList.toggle('active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    syncUI();
    render();
  }

  layoutBtns.forEach((btn) => btn.addEventListener('click', () => setLayout(btn.dataset.layout)));

  swapBtn.addEventListener('click', () => {
    if (isExporting) return;
    const tmp = sides.a;
    sides.a = sides.b;
    sides.b = tmp;
    colorTarget = colorTarget === 'a' ? 'b' : 'a';
    fxTarget = fxTarget === 'a' ? 'b' : 'a';
    syncUI();
    syncRenderLoop();
  });

  frameGap.addEventListener('input', (e) => {
    state.gap = Number(e.target.value);
    gapVal.textContent = `${state.gap}px`;
    render();
  });

  frameRadius.addEventListener('input', (e) => {
    state.radius = Number(e.target.value);
    radiusVal.textContent = `${state.radius}px`;
    render();
  });

  // --- Per-Side Filters & Grading ---
  function bindFilterControl(el, prop, suffix, valEl) {
    el.addEventListener('input', () => {
      const v = Number(el.value);
      sides[fxTarget].fx[prop] = v;
      valEl.textContent = `${v}${suffix}`;
      render();
    });
  }

  sideFilterSelect.addEventListener('change', () => {
    sides[fxTarget].fx.filter = sideFilterSelect.value;
    syncRenderLoop();
  });

  bindFilterControl(fxStrength, 'strength', '', fxStrengthVal);
  bindFilterControl(fxBright, 'bright', '%', fxBrightVal);
  bindFilterControl(fxContrast, 'contrast', '%', fxContrastVal);
  bindFilterControl(fxSat, 'sat', '%', fxSatVal);
  bindFilterControl(fxHue, 'hue', '°', fxHueVal);
  bindFilterControl(fxBlur, 'blur', 'px', fxBlurVal);

  resetFxBtn.addEventListener('click', () => {
    sides[fxTarget].fx = {
      filter: 'none',
      strength: 10,
      bright: 100,
      contrast: 100,
      sat: 100,
      hue: 0,
      blur: 0,
    };
    syncUI();
    syncRenderLoop();
  });

  // --- 54+ Shape Library Grid ---
  function renderShapeGrid() {
    shapeCountBadge.textContent = String(SHAPES.length);
    shapeGrid.innerHTML = '';
    const q = shapeQuery.trim().toLowerCase();
    const filtered = SHAPES.filter((s) => {
      const catOk = activeCat === 'all' || s.cat === activeCat;
      const qOk = !q || s.name.toLowerCase().includes(q) || s.id.toLowerCase().includes(q);
      return catOk && qOk;
    });

    filtered.forEach((s) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `shape-tile${state.shape === s.id ? ' active' : ''}`;
      btn.dataset.shapeId = s.id;
      btn.title = s.name;

      const mini = document.createElement('canvas');
      mini.width = 48;
      mini.height = 48;
      const mctx = mini.getContext('2d');
      mctx.translate(24, 24);
      buildShapePath(mctx, s.id, 15);
      mctx.fillStyle = state.shape === s.id ? '#00e5ff' : '#cbd5e1';
      mctx.fill('evenodd');

      const label = document.createElement('span');
      label.textContent = s.name;

      btn.appendChild(mini);
      btn.appendChild(label);
      btn.addEventListener('click', () => {
        state.shape = s.id;
        selectedShapeName.textContent = s.name;
        setActiveTool('stamp');
        renderShapeGrid();
      });
      shapeGrid.appendChild(btn);
    });
  }

  shapeSearch.addEventListener('input', () => {
    shapeQuery = shapeSearch.value;
    renderShapeGrid();
  });

  shapeCatBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCat = btn.dataset.cat;
      shapeCatBtns.forEach((b) => b.classList.toggle('active', b.dataset.cat === activeCat));
      renderShapeGrid();
    });
  });

  stampStyleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      state.stampStyle = btn.dataset.style;
      stampStyleBtns.forEach((b) => {
        const active = b.dataset.style === state.stampStyle;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    });
  });

  cutSize.addEventListener('input', (e) => {
    state.size = Number(e.target.value);
    sizeVal.textContent = String(state.size);
  });

  rotModeSelect.addEventListener('change', () => {
    state.rotMode = rotModeSelect.value;
    rotModeVal.textContent = state.rotMode;
  });

  stampAnimSelect.addEventListener('change', () => {
    state.stampAnim = stampAnimSelect.value;
    syncRenderLoop();
  });

  stampAccentColor.addEventListener('input', (e) => {
    state.stampAccent = e.target.value;
  });

  function computeStampRotation(isTrail) {
    if (state.rotMode === 'upright') return 0;
    if (state.rotMode === 'tilt') return (25 * Math.PI) / 180;
    return isTrail ? (Math.random() - 0.5) * 0.55 : (Math.random() - 0.5) * 0.35;
  }

  function doSprinkle() {
    if (isExporting) return;
    const count = 9;
    const batch = [];
    const useAscii = state.tool === 'ascii-stamp';
    for (let i = 0; i < count; i++) {
      batch.push({
        kind: useAscii ? 'ascii' : 'shape',
        shape: state.shape,
        glyph: state.asciiChar,
        style: state.stampStyle,
        accent: state.stampAccent,
        nx: 0.1 + Math.random() * 0.8,
        ny: 0.1 + Math.random() * 0.8,
        size: state.size,
        rot: state.rotMode === 'upright' ? 0 : (Math.random() - 0.5) * 0.9,
      });
    }
    strokes.push(batch);
    history.push({ type: 'stroke' });
    redoStack = [];
    render();
  }

  sprinkleBtn.addEventListener('click', doSprinkle);
  quickSprinkleBtn.addEventListener('click', doSprinkle);

  clearStampsBtn.addEventListener('click', () => {
    if (isExporting || strokes.length === 0) return;
    strokes = [];
    history = history.filter((h) => h.type !== 'stroke');
    redoStack = [];
    render();
  });

  // --- Text Layers ---
  function renderTextLayerList() {
    textLayerList.innerHTML = '';
    textLayers.forEach((item, idx) => {
      const row = document.createElement('div');
      row.className = 'layer-item';
      const lbl = document.createElement('span');
      lbl.textContent = `"${item.text}" (${item.mode})`;
      const del = document.createElement('button');
      del.type = 'button';
      del.className = 'mini-btn';
      del.textContent = 'remove';
      del.addEventListener('click', () => {
        textLayers.splice(idx, 1);
        renderTextLayerList();
        render();
      });
      row.appendChild(lbl);
      row.appendChild(del);
      textLayerList.appendChild(row);
    });
  }

  textSize.addEventListener('input', () => {
    textSizeVal.textContent = `${textSize.value}px`;
  });
  textAngle.addEventListener('input', () => {
    textAngleVal.textContent = `${textAngle.value}°`;
  });

  addTextBtn.addEventListener('click', () => {
    const val = textInput.value.trim();
    if (!val) return;
    const item = {
      text: val,
      font: textFont.value,
      mode: textMode.value,
      size: Number(textSize.value),
      angle: Number(textAngle.value),
      color: textColor.value,
      nx: 0.5,
      ny: 0.25 + (textLayers.length % 3) * 0.25,
    };
    textLayers.push(item);
    history.push({ type: 'text' });
    redoStack = [];
    setActiveTool('move-text');
    renderTextLayerList();
    render();
  });

  clearTextBtn.addEventListener('click', () => {
    textLayers = [];
    history = history.filter((h) => h.type !== 'text');
    redoStack = [];
    renderTextLayerList();
    render();
  });

  // --- ASCII Code & Pattern Controls ---
  function parseAsciiInput(raw) {
    const str = raw.trim();
    if (!str) return { char: '★', code: 9733 };
    if (/^0x[0-9a-f]+$/i.test(str) || /^u\+[0-9a-f]+$/i.test(str)) {
      const hex = str.replace(/^(0x|u\+)/i, '');
      const code = parseInt(hex, 16);
      if (Number.isFinite(code) && code >= 32 && code <= 0x10ffff) {
        return { char: String.fromCodePoint(code), code };
      }
    }
    if (/^\d+$/.test(str)) {
      const code = parseInt(str, 10);
      if (Number.isFinite(code) && code >= 32 && code <= 0x10ffff) {
        return { char: String.fromCodePoint(code), code };
      }
    }
    const ch = Array.from(str)[0];
    return { char: ch, code: ch.codePointAt(0) };
  }

  function setAsciiChar(char, code) {
    state.asciiChar = char;
    asciiCharPreview.textContent = char;
    const hex = code.toString(16).toUpperCase().padStart(4, '0');
    asciiCodeInfo.textContent = `code: U+${hex} (dec ${code}) · click canvas or sprinkle`;
    asciiBank.querySelectorAll('.ascii-chip').forEach((c) => {
      c.classList.toggle('active', c.dataset.glyph === char);
    });
  }

  function initAsciiBank() {
    asciiBank.innerHTML = '';
    ASCII_GLYPHS.forEach((g) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `ascii-chip${g === state.asciiChar ? ' active' : ''}`;
      btn.textContent = g;
      btn.dataset.glyph = g;
      btn.title = `U+${g.codePointAt(0).toString(16).toUpperCase()}`;
      btn.addEventListener('click', () => {
        asciiCodeInput.value = String(g.codePointAt(0));
        setAsciiChar(g, g.codePointAt(0));
        setActiveTool('ascii-stamp');
      });
      asciiBank.appendChild(btn);
    });
  }

  asciiCodeInput.addEventListener('input', () => {
    const parsed = parseAsciiInput(asciiCodeInput.value);
    setAsciiChar(parsed.char, parsed.code);
  });

  useAsciiStampBtn.addEventListener('click', () => setActiveTool('ascii-stamp'));

  asciiPatEnable.addEventListener('change', () => {
    state.asciiPattern.enabled = asciiPatEnable.checked;
    render();
  });
  asciiPatPreset.addEventListener('change', () => {
    state.asciiPattern.preset = asciiPatPreset.value;
    render();
  });
  asciiPatMode.addEventListener('change', () => {
    state.asciiPattern.mode = asciiPatMode.value;
    render();
  });
  asciiPatSize.addEventListener('input', () => {
    state.asciiPattern.size = Number(asciiPatSize.value);
    asciiPatSizeVal.textContent = `${state.asciiPattern.size}px`;
    render();
  });
  asciiPatAlpha.addEventListener('input', () => {
    const pct = Number(asciiPatAlpha.value);
    state.asciiPattern.alpha = pct / 100;
    asciiPatAlphaVal.textContent = `${pct}%`;
    render();
  });
  asciiPatCustom.addEventListener('input', () => {
    state.asciiPattern.custom = asciiPatCustom.value;
    render();
  });
  asciiPatColor.addEventListener('input', () => {
    state.asciiPattern.color = asciiPatColor.value;
    render();
  });

  // --- Ether & Lightning Controls ---
  function strikeBoltNorm(x1, y1, x2, y2) {
    const { w, h } = getCanvasDims();
    const raw = generateBoltCluster(
      x1 * w,
      y1 * h,
      x2 * w,
      y2 * h,
      state.lightning.disp,
      state.lightning.branches
    );
    const normCluster = raw.map((b) => ({
      isBranch: b.isBranch,
      points: b.points.map((p) => ({ x: p.x / w, y: p.y / h })),
    }));
    boltClusters.push(normCluster);
    history.push({ type: 'bolt' });
    redoStack = [];
    render();
  }

  function randomStrike() {
    if (isExporting) return;
    const sx = 0.15 + Math.random() * 0.7;
    const ex = Math.max(0.05, Math.min(0.95, sx + (Math.random() - 0.5) * 0.45));
    strikeBoltNorm(sx, 0.02, ex, 0.96);
  }

  strikeNowBtn.addEventListener('click', randomStrike);
  quickStrikeBtn.addEventListener('click', randomStrike);
  lightningBrushBtn.addEventListener('click', () => setActiveTool('lightning'));
  clearBoltsBtn.addEventListener('click', () => {
    boltClusters = [];
    history = history.filter((h) => h.type !== 'bolt');
    redoStack = [];
    render();
  });

  lightningAuto.addEventListener('change', () => {
    state.lightning.auto = lightningAuto.checked;
    syncRenderLoop();
  });
  boltColor.addEventListener('input', () => {
    state.lightning.color = boltColor.value;
    render();
  });
  boltMode.addEventListener('change', () => {
    state.lightning.mode = boltMode.value;
    render();
  });
  boltDisp.addEventListener('input', () => {
    state.lightning.disp = Number(boltDisp.value);
    boltDispVal.textContent = String(state.lightning.disp);
  });
  boltWidth.addEventListener('input', () => {
    state.lightning.width = Number(boltWidth.value);
    boltWidthVal.textContent = `${state.lightning.width}px`;
    render();
  });
  boltBranch.addEventListener('input', () => {
    state.lightning.branches = Number(boltBranch.value);
    boltBranchVal.textContent = String(state.lightning.branches);
  });
  boltGlow.addEventListener('input', () => {
    state.lightning.glow = Number(boltGlow.value);
    boltGlowVal.textContent = String(state.lightning.glow);
    render();
  });

  etherEnable.addEventListener('change', () => {
    state.ether.enabled = etherEnable.checked;
    syncRenderLoop();
  });
  etherStyle.addEventListener('change', () => {
    state.ether.style = etherStyle.value;
    render();
  });
  etherBlend.addEventListener('change', () => {
    state.ether.blend = etherBlend.value;
    render();
  });
  etherAlpha.addEventListener('input', () => {
    const pct = Number(etherAlpha.value);
    state.ether.alpha = pct / 100;
    etherAlphaVal.textContent = `${pct}%`;
    render();
  });
  etherSpeed.addEventListener('input', () => {
    state.ether.speed = Number(etherSpeed.value);
    etherSpeedVal.textContent = `${state.ether.speed.toFixed(1)}x`;
    syncRenderLoop();
  });
  etherColor1.addEventListener('input', () => {
    state.ether.color1 = etherColor1.value;
    render();
  });
  etherColor2.addEventListener('input', () => {
    state.ether.color2 = etherColor2.value;
    render();
  });

  // --- Canvas Pointer Interaction ---
  function clientToCanvas(e) {
    const rect = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * cv.width,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * cv.height,
    };
  }

  function pointToPanelNorm(pt, panelIdxOverride) {
    const { rects } = getPanelRects();
    let idx = panelIdxOverride;
    if (idx === undefined) {
      idx = rects.findIndex(
        (r) => pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h
      );
      if (idx === -1) idx = 0;
    }
    const r = rects[idx];
    return {
      idx,
      nx: Math.max(0, Math.min(1, (pt.x - r.x) / r.w)),
      ny: Math.max(0, Math.min(1, (pt.y - r.y) / r.h)),
      rect: r,
    };
  }

  function makeStamp(nx, ny, isTrail) {
    return {
      kind: state.tool === 'ascii-stamp' ? 'ascii' : 'shape',
      shape: state.shape,
      glyph: state.asciiChar,
      style: state.stampStyle,
      accent: state.stampAccent,
      nx,
      ny,
      size: state.size,
      rot: computeStampRotation(isTrail),
    };
  }

  cv.addEventListener('pointerdown', (e) => {
    if (isExporting) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    const pt = clientToCanvas(e);
    isPointerActive = true;

    if (state.tool === 'move-text') {
      const nxp = pt.x / cv.width;
      const nyp = pt.y / cv.height;
      let best = null;
      let bestDist = 0.22;
      for (const item of textLayers) {
        const d = Math.hypot(item.nx - nxp, item.ny - nyp);
        if (d < bestDist) {
          bestDist = d;
          best = item;
        }
      }
      if (best) {
        dragTextItem = best;
        dragTextOffset = { x: best.nx - nxp, y: best.ny - nyp };
      }
      return;
    }

    if (state.tool === 'lightning') {
      lightningStartNorm = { x: pt.x / cv.width, y: pt.y / cv.height };
      return;
    }

    const { idx, nx, ny } = pointToPanelNorm(pt);
    activePanelIdx = idx;
    lastStampPt = pt;
    strokes.push([makeStamp(nx, ny, false)]);
    history.push({ type: 'stroke' });
    redoStack = [];
    render();
  });

  cv.addEventListener('pointermove', (e) => {
    if (!isPointerActive || isExporting) return;
    const pt = clientToCanvas(e);

    if (state.tool === 'move-text' && dragTextItem) {
      dragTextItem.nx = Math.max(0.02, Math.min(0.98, pt.x / cv.width + dragTextOffset.x));
      dragTextItem.ny = Math.max(0.02, Math.min(0.98, pt.y / cv.height + dragTextOffset.y));
      render();
      return;
    }

    if (state.tool === 'lightning') return;

    const { nx, ny, rect } = pointToPanelNorm(pt, activePanelIdx);
    const r = getStampRadius(state.size, rect);
    const minDist = Math.max(18, r * 1.45);
    if (Math.hypot(pt.x - lastStampPt.x, pt.y - lastStampPt.y) >= minDist) {
      strokes[strokes.length - 1].push(makeStamp(nx, ny, true));
      lastStampPt = pt;
      render();
    }
  });

  function stopPointer(e) {
    if (!isPointerActive) return;
    isPointerActive = false;
    if (state.tool === 'lightning' && lightningStartNorm) {
      const pt = clientToCanvas(e);
      let ex = pt.x / cv.width;
      let ey = pt.y / cv.height;
      if (Math.hypot(ex - lightningStartNorm.x, ey - lightningStartNorm.y) < 0.03) {
        // Single click strikes from top toward clicked point
        strikeBoltNorm(
          Math.max(0.05, Math.min(0.95, ex + (Math.random() - 0.5) * 0.2)),
          0.02,
          ex,
          ey
        );
      } else {
        strikeBoltNorm(lightningStartNorm.x, lightningStartNorm.y, ex, ey);
      }
      lightningStartNorm = null;
    }
    dragTextItem = null;
    lastStampPt = null;
    if (cv.hasPointerCapture && cv.hasPointerCapture(e.pointerId)) {
      cv.releasePointerCapture(e.pointerId);
    }
  }

  cv.addEventListener('pointerup', stopPointer);
  cv.addEventListener('pointercancel', stopPointer);

  // --- Undo / Redo / Reset ---
  function handleUndo() {
    if (isExporting || history.length === 0) return;
    const act = history.pop();
    if (act.type === 'stroke' && strokes.length > 0) {
      redoStack.push({ type: 'stroke', data: strokes.pop() });
    } else if (act.type === 'text' && textLayers.length > 0) {
      redoStack.push({ type: 'text', data: textLayers.pop() });
      renderTextLayerList();
    } else if (act.type === 'bolt' && boltClusters.length > 0) {
      redoStack.push({ type: 'bolt', data: boltClusters.pop() });
    }
    render();
  }

  function handleRedo() {
    if (isExporting || redoStack.length === 0) return;
    const act = redoStack.pop();
    if (act.type === 'stroke') {
      strokes.push(act.data);
      history.push({ type: 'stroke' });
    } else if (act.type === 'text') {
      textLayers.push(act.data);
      history.push({ type: 'text' });
      renderTextLayerList();
    } else if (act.type === 'bolt') {
      boltClusters.push(act.data);
      history.push({ type: 'bolt' });
    }
    render();
  }

  function cleanupSideMedia(key) {
    const side = sides[key];
    if (side.videoEl) {
      side.videoEl.pause();
      side.videoEl.removeAttribute('src');
      side.videoEl.load();
    }
    if (side.objectUrl) URL.revokeObjectURL(side.objectUrl);
    side.imageEl = null;
    side.videoEl = null;
    side.objectUrl = null;
    side.naturalW = 0;
    side.naturalH = 0;
    side.crop = { zoom: 1, panX: 0, panY: 0 };
    side.isSeeking = false;
  }

  function handleReset() {
    if (exportAbort) exportAbort();
    closeCropModal();
    saveModal.hidden = true;
    clearExportPreview();
    cleanupSideMedia('a');
    cleanupSideMedia('b');

    sides.a = createSide('placeholder', '#2563eb', '#a855f7');
    sides.b = createSide('color', '#ff3d9a', '#00e5ff');
    strokes = [];
    textLayers = [];
    boltClusters = [];
    autoStormClusters = [];
    history = [];
    redoStack = [];
    colorTarget = 'b';
    fxTarget = 'a';

    state.ratio = 'ig';
    state.layout = 'stacked';
    state.gap = 0;
    state.radius = 0;
    state.shape = 'star';
    state.stampStyle = 'cutout';
    state.size = 6;
    state.rotMode = 'scatter';
    state.stampAnim = 'none';
    state.asciiPattern.enabled = false;
    state.lightning.auto = false;
    state.ether.enabled = false;

    ratioSelect.value = 'ig';
    frameGap.value = '0';
    gapVal.textContent = '0px';
    frameRadius.value = '0';
    radiusVal.textContent = '0px';
    cutSize.value = '6';
    sizeVal.textContent = '6';
    rotModeSelect.value = 'scatter';
    rotModeVal.textContent = 'scatter';
    stampAnimSelect.value = 'none';
    asciiPatEnable.checked = false;
    lightningAuto.checked = false;
    etherEnable.checked = false;

    setActiveTool('stamp');
    setLayout('stacked');
    renderShapeGrid();
    renderTextLayerList();
    syncUI();
    syncRenderLoop();
  }

  [headUndo, dockUndo].forEach((b) => b.addEventListener('click', handleUndo));
  [headRedo, dockRedo].forEach((b) => b.addEventListener('click', handleRedo));
  [headRestart, dockRestart].forEach((b) => b.addEventListener('click', handleReset));

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!cropModal.hidden) closeCropModal();
      if (!saveModal.hidden) {
        saveModal.hidden = true;
        clearExportPreview();
      }
      if (!noticeModal.hidden) noticeModal.hidden = true;
      return;
    }
    if ((e.ctrlKey || e.metaKey) && !e.target.matches('input, textarea')) {
      if (e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (e.key.toLowerCase() === 'y' || (e.key.toLowerCase() === 'z' && e.shiftKey)) {
        e.preventDefault();
        handleRedo();
      }
    }
  });

  // --- Media Loading (Photo & Video per side + Drag-and-Drop) ---
  function loadPhotoForSide(key, file) {
    if (!file || !file.type.startsWith('image/')) {
      showNotice('please choose a valid image file (png, jpg, webp, gif).');
      return;
    }
    cleanupSideMedia(key);
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = sides[key];
      side.mode = 'image';
      side.imageEl = img;
      side.objectUrl = url;
      side.naturalW = img.naturalWidth;
      side.naturalH = img.naturalHeight;
      side.crop = { zoom: 1, panX: 0, panY: 0 };
      syncUI();
      syncRenderLoop();
      openCropModal(key);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      showNotice('could not decode that image file.');
    };
    img.src = url;
  }

  function loadVideoForSide(key, file) {
    if (!file || !file.type.startsWith('video/')) {
      showNotice('please choose a valid video file (mp4, webm, mov).');
      return;
    }
    cleanupSideMedia(key);
    const url = URL.createObjectURL(file);
    const vid = document.createElement('video');
    vid.playsInline = true;
    vid.loop = true;
    vid.muted = true;
    vid.preload = 'auto';

    vid.addEventListener(
      'loadeddata',
      () => {
        const side = sides[key];
        side.mode = 'video';
        side.videoEl = vid;
        side.objectUrl = url;
        side.naturalW = vid.videoWidth || 1080;
        side.naturalH = vid.videoHeight || 720;
        side.crop = { zoom: 1, panX: 0, panY: 0 };
        vid.play().catch(() => {});
        syncUI();
        syncRenderLoop();
      },
      { once: true }
    );

    vid.addEventListener(
      'error',
      () => {
        URL.revokeObjectURL(url);
        showNotice('could not decode that video file. try an mp4 (h.264) or webm clip.');
      },
      { once: true }
    );

    vid.src = url;
    vid.load();
  }

  ['a', 'b'].forEach((key) => {
    const ui = sideUI[key];
    ui.fileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) loadPhotoForSide(key, file);
      e.target.value = '';
    });
    ui.vidInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) loadVideoForSide(key, file);
      e.target.value = '';
    });
    ui.cropBtn.addEventListener('click', () => openCropModal(key));
    ui.vidPlayBtn.addEventListener('click', () => {
      const vid = sides[key].videoEl;
      if (!vid) return;
      if (vid.paused) {
        vid.play().catch(() => {});
        ui.vidPlayBtn.textContent = 'pause';
      } else {
        vid.pause();
        ui.vidPlayBtn.textContent = 'play';
      }
    });
    ui.vidMuteBtn.addEventListener('click', () => {
      const vid = sides[key].videoEl;
      if (!vid) return;
      vid.muted = !vid.muted;
      ui.vidMuteBtn.textContent = vid.muted ? 'muted' : 'sound on';
    });
    ui.vidSeek.addEventListener('pointerdown', () => {
      sides[key].isSeeking = true;
    });
    ui.vidSeek.addEventListener('input', () => {
      const vid = sides[key].videoEl;
      if (!vid || !Number.isFinite(vid.duration)) return;
      vid.currentTime = (Number(ui.vidSeek.value) / 100) * vid.duration;
      render();
    });
    ui.vidSeek.addEventListener('change', () => {
      sides[key].isSeeking = false;
    });
  });

  function getDropSideKey(e) {
    const rect = board.getBoundingClientRect();
    if (state.layout === 'stacked') {
      return e.clientY - rect.top < rect.height / 2 ? 'a' : 'b';
    }
    return e.clientX - rect.left < rect.width / 2 ? 'a' : 'b';
  }

  board.addEventListener('dragover', (e) => {
    e.preventDefault();
    const key = getDropSideKey(e);
    board.classList.toggle('dragover-a', key === 'a');
    board.classList.toggle('dragover-b', key === 'b');
  });
  board.addEventListener('dragleave', (e) => {
    if (!board.contains(e.relatedTarget)) {
      board.classList.remove('dragover-a', 'dragover-b');
    }
  });
  board.addEventListener('drop', (e) => {
    e.preventDefault();
    const key = getDropSideKey(e);
    board.classList.remove('dragover-a', 'dragover-b');
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (!file) return;
    if (file.type.startsWith('video/')) loadVideoForSide(key, file);
    else if (file.type.startsWith('image/')) loadPhotoForSide(key, file);
    else showNotice('drop an image or video file onto either side.');
  });

  // --- Crop Modal ---
  let cropDragging = false;
  let cropLastPt = { x: 0, y: 0 };

  function renderCropPreview() {
    const side = sides[cropTarget];
    if (side.mode !== 'image' && side.mode !== 'video') return;
    renderSideToBuffer(side, cropCv, cropCtx, cropCv.width, cropCv.height, pendingCrop);
  }

  function openCropModal(key) {
    const side = sides[key];
    if (side.mode !== 'image' && side.mode !== 'video') return;
    cropTarget = key;
    const { rectA } = getPanelRects();
    const aspect = rectA.w / Math.max(1, rectA.h);
    cropCv.width = 720;
    cropCv.height = Math.max(240, Math.round(720 / aspect));
    pendingCrop = { ...side.crop };
    cropZoom.value = String(pendingCrop.zoom);
    cropModal.hidden = false;

    if (cropRafId) {
      cancelAnimationFrame(cropRafId);
      cropRafId = null;
    }
    if (side.mode === 'video') {
      const loopCrop = () => {
        if (!cropModal.hidden) {
          renderCropPreview();
          cropRafId = requestAnimationFrame(loopCrop);
        }
      };
      cropRafId = requestAnimationFrame(loopCrop);
    } else {
      renderCropPreview();
    }
  }

  function closeCropModal() {
    cropModal.hidden = true;
    if (cropRafId) {
      cancelAnimationFrame(cropRafId);
      cropRafId = null;
    }
  }

  cropCancel.addEventListener('click', closeCropModal);
  cropOk.addEventListener('click', () => {
    sides[cropTarget].crop = { ...pendingCrop };
    closeCropModal();
    render();
  });
  cropZoom.addEventListener('input', () => {
    pendingCrop.zoom = Number(cropZoom.value);
    renderCropPreview();
  });

  cropCv.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    cropDragging = true;
    cropLastPt = { x: e.clientX, y: e.clientY };
    cropCv.setPointerCapture(e.pointerId);
  });

  cropCv.addEventListener('pointermove', (e) => {
    const side = sides[cropTarget];
    if (!cropDragging || (side.mode !== 'image' && side.mode !== 'video')) return;
    const rect = cropCv.getBoundingClientRect();
    const dx = ((e.clientX - cropLastPt.x) / Math.max(1, rect.width)) * cropCv.width;
    const dy = ((e.clientY - cropLastPt.y) / Math.max(1, rect.height)) * cropCv.height;
    cropLastPt = { x: e.clientX, y: e.clientY };

    const coverScale = Math.max(cropCv.width / Math.max(1, side.naturalW), cropCv.height / Math.max(1, side.naturalH));
    const scale = coverScale * pendingCrop.zoom;
    const maxShiftX = (side.naturalW * scale - cropCv.width) / 2;
    const maxShiftY = (side.naturalH * scale - cropCv.height) / 2;

    if (maxShiftX > 1) pendingCrop.panX = Math.max(-1, Math.min(1, pendingCrop.panX + dx / maxShiftX));
    if (maxShiftY > 1) pendingCrop.panY = Math.max(-1, Math.min(1, pendingCrop.panY + dy / maxShiftY));
    renderCropPreview();
  });

  function stopCropDrag(e) {
    if (!cropDragging) return;
    cropDragging = false;
    if (cropCv.hasPointerCapture && cropCv.hasPointerCapture(e.pointerId)) {
      cropCv.releasePointerCapture(e.pointerId);
    }
  }
  cropCv.addEventListener('pointerup', stopCropDrag);
  cropCv.addEventListener('pointercancel', stopCropDrag);

  // --- Export Pipeline (PNG + Full-Resolution Video) ---
  function pickBestVideoMime(hasAudio) {
    const candidates = hasAudio
      ? ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
      : ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    if (typeof MediaRecorder === 'undefined') return null;
    for (const mime of candidates) {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    }
    return '';
  }

  function clearExportPreview() {
    const prevVid = exportPreview.querySelector('video');
    if (prevVid) {
      prevVid.pause();
      prevVid.removeAttribute('src');
      prevVid.load();
    }
    exportPreview.innerHTML = '';
    if (activeExportUrl) {
      URL.revokeObjectURL(activeExportUrl);
      activeExportUrl = null;
    }
  }

  function showPhotoExport() {
    render();
    clearExportPreview();
    const dataUrl = cv.toDataURL('image/png');
    const img = document.createElement('img');
    img.src = dataUrl;
    img.alt = 'SushilCut export preview';
    exportPreview.appendChild(img);

    sheetDl.href = dataUrl;
    sheetDl.download = 'sushilcut.png';
    sheetDl.textContent = 'download image (.png)';
    sheetPngFallback.hidden = true;
    saveSub.textContent = `exported at ${cv.width} × ${cv.height} png.`;
    saveModal.hidden = false;
  }

  async function exportVideo() {
    if (typeof MediaRecorder === 'undefined' || !cv.captureStream) {
      showNotice('video recording is unavailable — saving still frame png.');
      showPhotoExport();
      return;
    }

    const activeVideoKeys = ['a', 'b'].filter((k) => sides[k].mode === 'video' && sides[k].videoEl);
    const snapshots = activeVideoKeys.map((k) => {
      const vid = sides[k].videoEl;
      const dur = Number.isFinite(vid.duration) && vid.duration > 0 ? vid.duration : 4;
      return {
        key: k,
        vid,
        duration: dur,
        wasPaused: vid.paused,
        wasMuted: vid.muted,
        prevTime: vid.currentTime,
      };
    });

    let longestSnap = snapshots[0] || null;
    for (const s of snapshots) {
      if (s.duration > longestSnap.duration) longestSnap = s;
    }
    // If no uploaded video but live animation (ether / auto-storm / motion) is active, record 4s loop!
    const totalDuration = longestSnap ? longestSnap.duration : 4.0;

    isExporting = true;
    renderFill.style.width = '0%';
    renderPct.textContent = '0%';
    renderSub.textContent = `recording ${cv.width} × ${cv.height} video (${formatTime(totalDuration)})...`;
    renderModal.hidden = false;

    let aborted = false;
    let recorder = null;
    let audioCtx = null;
    let exportIntervalId = null;
    let endTimeoutId = null;
    const seekTimeouts = [];
    const chunks = [];

    const cleanupAfterExport = () => {
      isExporting = false;
      renderModal.hidden = true;
      if (exportIntervalId) clearInterval(exportIntervalId);
      if (endTimeoutId) clearTimeout(endTimeoutId);
      seekTimeouts.forEach((t) => clearTimeout(t));
      if (audioCtx) audioCtx.close().catch(() => {});

      snapshots.forEach((s) => {
        s.vid.loop = true;
        s.vid.muted = s.wasMuted;
        s.vid.currentTime = s.prevTime;
        if (s.wasPaused) s.vid.pause();
        else s.vid.play().catch(() => {});
      });
      syncUI();
      exportAbort = null;
    };

    exportAbort = () => {
      aborted = true;
      if (recorder && recorder.state !== 'inactive') {
        try { recorder.stop(); } catch (_) {}
      }
      cleanupAfterExport();
    };

    try {
      await Promise.all(
        snapshots.map(
          (s) =>
            new Promise((resolve) => {
              s.vid.pause();
              s.vid.loop = s !== longestSnap;
              if (Math.abs(s.vid.currentTime) < 0.01) {
                resolve();
                return;
              }
              let resolved = false;
              const done = () => {
                if (!resolved) {
                  resolved = true;
                  resolve();
                }
              };
              s.vid.addEventListener('seeked', done, { once: true });
              s.vid.currentTime = 0;
              seekTimeouts.push(setTimeout(done, 450));
            })
        )
      );

      if (aborted) return;

      render();
      const canvasStream = cv.captureStream(30);
      const tracks = [...canvasStream.getVideoTracks()];

      const unmutedAudio = [];
      for (const s of snapshots) {
        if (!s.wasMuted) {
          try {
            const vs = s.vid.captureStream ? s.vid.captureStream() : s.vid.mozCaptureStream ? s.vid.mozCaptureStream() : null;
            if (vs) vs.getAudioTracks().forEach((t) => unmutedAudio.push(t));
          } catch (_) {}
        }
      }
      if (unmutedAudio.length === 1) {
        tracks.push(unmutedAudio[0]);
      } else if (unmutedAudio.length > 1) {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            audioCtx = new AudioCtx();
            const dest = audioCtx.createMediaStreamDestination();
            unmutedAudio.forEach((t) => {
              audioCtx.createMediaStreamSource(new MediaStream([t])).connect(dest);
            });
            dest.stream.getAudioTracks().forEach((t) => tracks.push(t));
          } else {
            tracks.push(unmutedAudio[0]);
          }
        } catch (_) {
          tracks.push(unmutedAudio[0]);
        }
      }

      const hasAudio = tracks.some((t) => t.kind === 'audio');
      const mimeType = pickBestVideoMime(hasAudio);
      const combinedStream = new MediaStream(tracks);

      try {
        const opts = { videoBitsPerSecond: 8_000_000 };
        if (mimeType) opts.mimeType = mimeType;
        recorder = new MediaRecorder(combinedStream, opts);
      } catch (_) {
        recorder = new MediaRecorder(combinedStream);
      }

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      const recordingDone = new Promise((resolve) => {
        recorder.onstop = resolve;
      });

      recorder.start(200);
      if (snapshots.length > 0) {
        await Promise.all(snapshots.map((s) => s.vid.play()));
      }

      const recStartMs = performance.now();
      const masterVid = longestSnap ? longestSnap.vid : null;

      const updateFrame = () => {
        if (aborted || !isExporting) return;
        render();
        const elapsed = masterVid ? masterVid.currentTime : (performance.now() - recStartMs) / 1000;
        const pct = Math.min(100, Math.round((elapsed / totalDuration) * 100));
        renderFill.style.width = `${pct}%`;
        renderPct.textContent = `${pct}% · ${formatTime(elapsed)} / ${formatTime(totalDuration)}`;
      };

      const tick = () => {
        if (aborted || !isExporting) return;
        updateFrame();
        const elapsed = masterVid ? masterVid.currentTime : (performance.now() - recStartMs) / 1000;
        if (elapsed < totalDuration - 0.02 && (!masterVid || !masterVid.ended)) {
          requestAnimationFrame(tick);
        }
      };
      requestAnimationFrame(tick);
      exportIntervalId = setInterval(updateFrame, 33);

      await new Promise((resolve) => {
        let finished = false;
        const done = () => {
          if (!finished) {
            finished = true;
            resolve();
          }
        };
        if (masterVid) {
          masterVid.addEventListener('ended', done, { once: true });
        }
        endTimeoutId = setTimeout(done, Math.ceil((totalDuration + (masterVid ? 0.6 : 0)) * 1000));
      });

      if (aborted) return;

      renderFill.style.width = '100%';
      renderPct.textContent = '100% · finalizing...';
      await new Promise((r) => setTimeout(r, 120));
      if (recorder.state !== 'inactive') recorder.stop();
      await recordingDone;
      if (aborted) return;

      const finalMime = recorder.mimeType || mimeType || 'video/webm';
      const ext = finalMime.includes('mp4') ? 'mp4' : 'webm';
      const blob = new Blob(chunks, { type: finalMime });

      cleanupAfterExport();
      clearExportPreview();

      activeExportUrl = URL.createObjectURL(blob);
      const outVid = document.createElement('video');
      outVid.src = activeExportUrl;
      outVid.controls = true;
      outVid.autoplay = true;
      outVid.loop = true;
      outVid.playsInline = true;
      exportPreview.appendChild(outVid);

      sheetDl.href = activeExportUrl;
      sheetDl.download = `sushilcut.${ext}`;
      sheetDl.textContent = `download video (.${ext})`;
      sheetPngFallback.hidden = false;
      saveSub.textContent = `rendered at ${cv.width} × ${cv.height} (.${ext}).`;
      saveModal.hidden = false;
    } catch (err) {
      cleanupAfterExport();
      if (!aborted) showNotice(`video export issue: ${err.message || err}`);
    }
  }

  renderCancel.addEventListener('click', () => {
    if (exportAbort) exportAbort();
  });

  [headSave, dockSave].forEach((btn) => {
    btn.addEventListener('click', () => {
      if (isExporting) return;
      if (hasLiveAnimation()) {
        exportVideo();
      } else {
        showPhotoExport();
      }
    });
  });

  sheetPngFallback.addEventListener('click', showPhotoExport);
  sheetClose.addEventListener('click', () => {
    saveModal.hidden = true;
    clearExportPreview();
  });
  noticeClose.addEventListener('click', () => {
    noticeModal.hidden = true;
  });

  [cropModal, saveModal, noticeModal].forEach((modal) => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        if (modal === cropModal) closeCropModal();
        if (modal === saveModal) {
          saveModal.hidden = true;
          clearExportPreview();
        }
        if (modal === noticeModal) noticeModal.hidden = true;
      }
    });
  });

  // --- Boot ---
  initSwatches();
  initAsciiBank();
  renderShapeGrid();
  renderTextLayerList();
  setLayout('stacked');
  syncUI();
  syncRenderLoop();
})();
