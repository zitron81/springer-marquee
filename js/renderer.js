/**
 * Springer Elementary Marquee Maker - Canvas 2D Renderer & LED Matrix Simulator
 * Renders clean 256x96 artwork onto sourceCanvas for exact JPG export,
 * and renders a 4x (1024x384) interactive preview with LED dot simulation onto displayCanvas.
 */
(function (global) {
  'use strict';

  var SCALE = 4; // 256x96 -> 1024x384 preview
  var HANDLE_OFFSET = 10; // logical px distance from box edge to rotation handle

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function countWords(lines) {
    var count = 0;
    for (var i = 0; i < lines.length; i++) {
      var trimmed = (lines[i].text || '').trim();
      if (!trimmed) continue;
      count += trimmed.split(/\s+/).length;
    }
    return count;
  }

  function getRotationHandlePos(cx, cy, w, h, rotationDeg, preferredSign) {
    var rad = ((rotationDeg || 0) * Math.PI) / 180;
    var cos = Math.cos(rad);
    var sin = Math.sin(rad);

    function computeFor(sign) {
      var dist = h / 2 + HANDLE_OFFSET;
      var lx = 0;
      var ly = sign * dist;
      return {
        x: cx + lx * cos - ly * sin,
        y: cy + lx * sin + ly * cos,
        sign: sign
      };
    }

    if (preferredSign === 1 || preferredSign === -1) {
      return computeFor(preferredSign);
    }

    var top = computeFor(-1);
    if (top.y < 5) {
      return computeFor(1);
    }
    return top;
  }

  function getResizeHandlePos(cx, cy, w, h, rotationDeg) {
    var rad = ((rotationDeg || 0) * Math.PI) / 180;
    var cos = Math.cos(rad);
    var sin = Math.sin(rad);
    var lx = w / 2 + 1.5;
    var ly = h / 2 + 1.5;
    return {
      x: cx + lx * cos - ly * sin,
      y: cy + lx * sin + ly * cos
    };
  }

  function drawBadgePill(ctx, x, y, text) {
    ctx.save();
    ctx.fillStyle = '#111827';
    ctx.strokeStyle = '#ffd60a';
    ctx.lineWidth = 1.5;
    if (ctx.roundRect) {
      ctx.beginPath();
      ctx.roundRect(x, y - 12, 54, 24, 6);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillRect(x, y - 12, 54, 24);
      ctx.strokeRect(x, y - 12, 54, 24);
    }
    ctx.fillStyle = '#ffd60a';
    ctx.font = '700 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x + 27, y);
    ctx.restore();
  }

  function pointInRotatedBox(pt, cx, cy, w, h, rotationDeg, pad) {
    var rad = -((rotationDeg || 0) * Math.PI) / 180;
    var dx = pt.x - cx;
    var dy = pt.y - cy;
    var cos = Math.cos(rad);
    var sin = Math.sin(rad);
    var lx = dx * cos - dy * sin;
    var ly = dx * sin + dy * cos;
    var p = pad || 0;
    return Math.abs(lx) <= w / 2 + p && Math.abs(ly) <= h / 2 + p;
  }

  function drawSparkleStar(ctx, x, y, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.lineTo(x + r * 0.32, y - r * 0.32);
    ctx.lineTo(x + r, y);
    ctx.lineTo(x + r * 0.32, y + r * 0.32);
    ctx.lineTo(x, y + r);
    ctx.lineTo(x - r * 0.32, y + r * 0.32);
    ctx.lineTo(x - r, y);
    ctx.lineTo(x - r * 0.32, y - r * 0.32);
    ctx.closePath();
    ctx.fill();
  }

  function drawMiniHeart(ctx, x, y, size, color) {
    var s = size / 2;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, s * 0.85);
    ctx.bezierCurveTo(-s * 1.15, s * 0.1, -s * 1.1, -s * 0.85, -s * 0.45, -s * 0.85);
    ctx.bezierCurveTo(-s * 0.12, -s * 0.85, 0, -s * 0.48, 0, -s * 0.35);
    ctx.bezierCurveTo(0, -s * 0.48, s * 0.12, -s * 0.85, s * 0.45, -s * 0.85);
    ctx.bezierCurveTo(s * 1.1, -s * 0.85, s * 1.15, s * 0.1, 0, s * 0.85);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function traceRoundedRectPath(ctx, x, y, w, h, r) {
    var radius = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(x, y, w, h, radius);
      return;
    }
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawMotif(ctx, state, w, h) {
    var motif = state.motif;
    if (!motif || motif === 'none') return;

    ctx.save();
    if (motif === 'border') {
      ctx.strokeStyle = state.motifColor || '#ffd60a';
      ctx.lineWidth = 3;
      ctx.strokeRect(2.5, 2.5, w - 5, h - 5);
    } else if (motif === 'top-bar') {
      ctx.fillStyle = state.motifColor || '#ffd60a';
      ctx.fillRect(0, 0, w, 6);
      ctx.fillRect(0, h - 4, w, 4);
    } else if (motif === 'confetti') {
      var dots = [
        { x: 14, y: 12, r: 3, c: '#ffd60a' },
        { x: 34, y: 78, r: 3, c: '#ff4d8d' },
        { x: 22, y: 44, r: 2.5, c: '#22d3ee' },
        { x: 238, y: 14, r: 3, c: '#ff4d8d' },
        { x: 224, y: 76, r: 3, c: '#84cc16' },
        { x: 244, y: 48, r: 2.5, c: '#ffd60a' },
        { x: 56, y: 10, r: 2, c: '#84cc16' },
        { x: 200, y: 84, r: 2, c: '#22d3ee' },
        { x: 12, y: 84, r: 2, c: '#ff8c00' },
        { x: 242, y: 84, r: 2, c: '#15803d' }
      ];
      for (var i = 0; i < dots.length; i++) {
        ctx.fillStyle = dots[i].c;
        ctx.beginPath();
        ctx.arc(dots[i].x, dots[i].y, dots[i].r, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (motif === 'sparkles') {
      var primary = state.motifColor || '#ffd60a';
      var sparkles = [
        { x: 14, y: 14, r: 5.5, c: primary },
        { x: 26, y: 80, r: 4, c: '#ffffff' },
        { x: 10, y: 52, r: 3.5, c: primary },
        { x: 242, y: 14, r: 5.5, c: primary },
        { x: 228, y: 82, r: 4, c: '#ffffff' },
        { x: 246, y: 46, r: 3.5, c: primary },
        { x: 48, y: 11, r: 3, c: '#ffffff' },
        { x: 208, y: 12, r: 3, c: '#ffffff' }
      ];
      for (var s = 0; s < sparkles.length; s++) {
        drawSparkleStar(ctx, sparkles[s].x, sparkles[s].y, sparkles[s].r, sparkles[s].c);
      }
    } else if (motif === 'hearts') {
      var heartColor = state.motifColor || '#ff4d8d';
      var hearts = [
        { x: 14, y: 14, size: 10, c: heartColor },
        { x: 26, y: 82, size: 8, c: '#ffffff' },
        { x: 242, y: 14, size: 10, c: heartColor },
        { x: 230, y: 82, size: 8, c: '#ffffff' },
        { x: 12, y: 50, size: 7, c: heartColor },
        { x: 244, y: 50, size: 7, c: heartColor }
      ];
      for (var k = 0; k < hearts.length; k++) {
        drawMiniHeart(ctx, hearts[k].x, hearts[k].y, hearts[k].size, hearts[k].c);
      }
    }
    ctx.restore();
  }

  function renderFramedPhotoOnto(ctx, slot, cx, cy, boxSize) {
    if (!slot || !slot.img) return;
    var iw = slot.img.naturalWidth || slot.img.width;
    var ih = slot.img.naturalHeight || slot.img.height;
    if (!iw || !ih) return;

    var half = boxSize / 2;
    var innerHalf = half - 1;
    var scaleFactor = boxSize / 76;
    var borderWidth = (typeof slot.borderWidth === 'number' ? slot.borderWidth : 3) * scaleFactor;
    var cornerRadius = 13 * scaleFactor;
    var shape = slot.shape === 'rounded' ? 'rounded' : 'circle';

    // Subtle dark outer halo so portrait frame reads cleanly over bright backgrounds
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    if (shape === 'rounded') {
      traceRoundedRectPath(
        ctx,
        cx - half - 1 * scaleFactor,
        cy - half - 1 * scaleFactor,
        boxSize + 2 * scaleFactor,
        boxSize + 2 * scaleFactor,
        cornerRadius + 1 * scaleFactor
      );
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, half + 1 * scaleFactor, 0, Math.PI * 2);
    }
    ctx.fill();
    ctx.restore();

    // Clipped portrait image
    ctx.save();
    if (shape === 'rounded') {
      traceRoundedRectPath(ctx, cx - innerHalf, cy - innerHalf, innerHalf * 2, innerHalf * 2, cornerRadius);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, innerHalf, 0, Math.PI * 2);
    }
    ctx.clip();

    var coverScale = Math.max(boxSize / iw, boxSize / ih);
    var zoom = clamp(Number(slot.zoom) || 1, 1, 3);
    var drawW = iw * coverScale * zoom;
    var drawH = ih * coverScale * zoom;
    var offX = (Number(slot.offsetX) || 0) * scaleFactor;
    var offY = (Number(slot.offsetY) || 0) * scaleFactor;
    var drawX = cx - drawW / 2 + offX;
    var drawY = cy - drawH / 2 + offY;
    ctx.drawImage(slot.img, drawX, drawY, drawW, drawH);
    ctx.restore();

    // Crisp colored ring border
    ctx.save();
    ctx.strokeStyle = slot.borderColor || '#ffd60a';
    ctx.lineWidth = borderWidth;
    if (shape === 'rounded') {
      traceRoundedRectPath(ctx, cx - innerHalf, cy - innerHalf, innerHalf * 2, innerHalf * 2, cornerRadius);
    } else {
      ctx.beginPath();
      ctx.arc(cx, cy, innerHalf, 0, Math.PI * 2);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawPhotoSlot(ctx, slot, w, h) {
    if (!slot || !slot.img) return;
    var cx = slot.side === 'right' ? 208 : 48;
    var cy = Math.round(h / 2);
    renderFramedPhotoOnto(ctx, slot, cx, cy, 76);
  }

  function drawImageFitted(ctx, img, fit, zoom, offsetX, offsetY, w, h, scaleX, scaleY) {
    if (!img) return null;
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    if (!iw || !ih) return null;

    var baseW;
    var baseH;
    if (fit === 'stretch') {
      baseW = w;
      baseH = h;
    } else {
      var baseScale =
        fit === 'contain'
          ? Math.min(w / iw, h / ih)
          : Math.max(w / iw, h / ih);
      baseW = iw * baseScale;
      baseH = ih * baseScale;
    }

    var sx = typeof scaleX === 'number' ? clamp(scaleX, 0.2, 4) : clamp(zoom || 1, 0.2, 4);
    var sy = typeof scaleY === 'number' ? clamp(scaleY, 0.2, 4) : clamp(zoom || 1, 0.2, 4);
    var drawW = baseW * sx;
    var drawH = baseH * sy;
    var drawX = (w - drawW) / 2 + (offsetX || 0);
    var drawY = (h - drawH) / 2 + (offsetY || 0);

    ctx.save();
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
    ctx.restore();

    return {
      naturalWidth: iw,
      naturalHeight: ih,
      drawW: Math.round(drawW),
      drawH: Math.round(drawH)
    };
  }

  function drawOverlays(ctx, overlays, layerFilter) {
    if (!overlays || overlays.length === 0) return;
    for (var i = 0; i < overlays.length; i++) {
      var ov = overlays[i];
      var isBack = ov.layer === 'back';
      if (layerFilter === 'back' && !isBack) continue;
      if (layerFilter === 'front' && isBack) continue;

      if (ov.kind === 'qr') {
        if (!ov.qrMatrix || !ov.qrModules || !ov.qrScale) continue;
        var qz = typeof ov.qrQuietZone === 'number' ? ov.qrQuietZone : 4;
        var scale = ov.qrScale;
        var totalPx = (ov.qrModules + qz * 2) * scale;
        var left = Math.round(ov.x - totalPx / 2);
        var top = Math.round(ov.y - totalPx / 2);
        ov._drawW = totalPx;
        ov._drawH = totalPx;
        ov._left = left;
        ov._top = top;

        ctx.save();
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(left, top, totalPx, totalPx);
        ctx.fillStyle = '#000000';
        for (var r = 0; r < ov.qrModules; r++) {
          var row = ov.qrMatrix[r];
          var py = top + (r + qz) * scale;
          for (var c = 0; c < ov.qrModules; c++) {
            if (row[c]) {
              ctx.fillRect(left + (c + qz) * scale, py, scale, scale);
            }
          }
        }
        ctx.restore();
        continue;
      }

      if (!ov.img) continue;

      var iw = ov.img.naturalWidth || ov.img.width || 1;
      var ih = ov.img.naturalHeight || ov.img.height || 1;
      var aspect = iw / ih;
      var drawW;
      var drawH;
      if (aspect < 1) {
        drawH = ov.size;
        drawW = ov.size * aspect;
      } else {
        drawW = ov.size;
        drawH = ov.size / aspect;
      }
      ov._drawW = drawW;
      ov._drawH = drawH;

      ctx.save();
      ctx.translate(ov.x, ov.y);
      if (ov.rotation) {
        ctx.rotate((ov.rotation * Math.PI) / 180);
      }
      ctx.drawImage(ov.img, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }
  }

  function buildFontString(fontObj, sizePx) {
    var weight = fontObj.weight || '700';
    return weight + ' ' + sizePx + 'px ' + fontObj.css;
  }

  function renderSource(ctx, state) {
    var P = global.MarqueePresets;
    var A = global.MarqueeAnalyzer;
    var w = P.WIDTH;
    var h = P.HEIGHT;

    if (state.appMode === 'test') {
      ctx.save();
      ctx.fillStyle = state.testBgColor || '#000000';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      var testImageMetrics = null;
      if (state.testImage && state.testImage.img) {
        testImageMetrics = drawImageFitted(
          ctx,
          state.testImage.img,
          state.testFit,
          state.testZoom,
          state.testOffsetX,
          state.testOffsetY,
          w,
          h,
          state.testUnlockAspect ? state.testScaleX : undefined,
          state.testUnlockAspect ? state.testScaleY : undefined
        );
      }
      return {
        lines: [],
        hasOverflow: false,
        hasVerticalOverflow: false,
        minRenderedSize: null,
        totalWords: 0,
        testImageMetrics: testImageMetrics,
        bgImageMetrics: null
      };
    }

    // Create Mode:
    // 1. Always fill opaque background (required for clean JPG export)
    ctx.save();
    if (state.bgStyle === 'gradient') {
      var dir = state.bgGradDir || 'horizontal';
      var grad =
        dir === 'horizontal'
          ? ctx.createLinearGradient(0, 0, w, 0)
          : dir === 'vertical'
          ? ctx.createLinearGradient(0, 0, 0, h)
          : ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, state.bgColor || '#000000');
      grad.addColorStop(1, state.bgColor2 || '#120d31');
      ctx.fillStyle = grad;
    } else {
      ctx.fillStyle = state.bgColor || '#000000';
    }
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    // 2. Optional background image
    var bgImageMetrics = null;
    if (state.bgImage && state.bgImage.img) {
      bgImageMetrics = drawImageFitted(
        ctx,
        state.bgImage.img,
        state.bgFit,
        state.bgZoom,
        state.bgOffsetX,
        state.bgOffsetY,
        w,
        h,
        state.bgUnlockAspect ? state.bgScaleX : undefined,
        state.bgUnlockAspect ? state.bgScaleY : undefined
      );
    }

    // 3. Optional dark scrim over background photo
    if (state.bgImage && state.bgImage.img && state.bgScrim > 0) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 0, ' + clamp(state.bgScrim, 0, 0.9) + ')';
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 4. Optional decorative motif (behind text & overlays)
    drawMotif(ctx, state, w, h);

    // 5. Back-layer overlays (behind text)
    drawOverlays(ctx, state.overlays, 'back');

    // 5b. Framed child portrait slot (if active)
    var hasPhotoSlot = Boolean(state.photoSlot && state.photoSlot.img);
    if (hasPhotoSlot) {
      drawPhotoSlot(ctx, state.photoSlot, w, h);
    }

    // 6. Text lines
    var safeMarginX = 8;
    var zoneLeft = safeMarginX;
    var zoneRight = w - safeMarginX;
    var zoneCenter = w / 2;
    var maxSafeWidth = w - safeMarginX * 2; // 240px

    if (hasPhotoSlot) {
      if (state.photoSlot.side === 'right') {
        zoneLeft = 6;
        zoneRight = 164;
        zoneCenter = 85;
      } else {
        zoneLeft = 92;
        zoneRight = w - 6;
        zoneCenter = 171;
      }
      maxSafeWidth = 152;
    }

    var activeLines = [];
    for (var i = 0; i < state.lines.length; i++) {
      var raw = state.lines[i];
      var text = (raw.text || '').trim();
      if (!text) continue;

      var lineFontObj = P.getFontById(raw.fontId || state.fontId);
      var targetSize = clamp(Number(raw.size) || 18, 8, 56);
      var renderedSize = targetSize;

      ctx.font = buildFontString(lineFontObj, renderedSize);
      var measuredWidth = ctx.measureText(text).width;

      if (state.autoFit && measuredWidth > maxSafeWidth) {
        var scaleFactor = maxSafeWidth / measuredWidth;
        renderedSize = Math.max(8, targetSize * scaleFactor);
        ctx.font = buildFontString(lineFontObj, renderedSize);
        measuredWidth = ctx.measureText(text).width;
      }

      activeLines.push({
        index: i,
        text: text,
        fontObj: lineFontObj,
        color: raw.color || '#ffffff',
        offsetX: Number(raw.offsetX) || 0,
        offsetY: Number(raw.offsetY) || 0,
        rotation: Number(raw.rotation) || 0,
        targetSize: targetSize,
        renderedSize: renderedSize,
        width: measuredWidth,
        overflows: measuredWidth > (hasPhotoSlot ? zoneRight - zoneLeft : w - 2)
      });
    }

    var lineGap = activeLines.length >= 4 ? 2 : activeLines.length >= 3 ? 3 : 5;
    var totalHeight = 0;
    for (var k = 0; k < activeLines.length; k++) {
      totalHeight += activeLines[k].renderedSize;
      if (k > 0) totalHeight += lineGap;
    }

    var startY = (h - totalHeight) / 2;
    var hasVerticalOverflow = totalHeight > h - 2;
    var minRenderedSize = null;
    var hasOverflow = false;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    var cursorY = startY;
    for (var m = 0; m < activeLines.length; m++) {
      var line = activeLines[m];
      var baseY = cursorY + line.renderedSize / 2;
      var baseX = zoneCenter;
      if (state.align === 'left') baseX = zoneLeft + line.width / 2;
      else if (state.align === 'right') baseX = zoneRight - line.width / 2;

      var cx = baseX + line.offsetX;
      var cy = baseY + line.offsetY;
      line.cx = cx;
      line.cy = cy;
      line.boxW = Math.max(18, line.width);
      line.boxH = Math.max(12, line.renderedSize);

      ctx.save();
      ctx.translate(cx, cy);
      if (line.rotation) {
        ctx.rotate((line.rotation * Math.PI) / 180);
      }
      ctx.font = buildFontString(line.fontObj, line.renderedSize);

      if (state.textOutline) {
        var isDarkText = A && A.relativeLuminance(line.color) < 0.35;
        ctx.strokeStyle = isDarkText ? 'rgba(255, 255, 255, 0.92)' : 'rgba(0, 0, 0, 0.88)';
        ctx.lineWidth = Math.max(2, Math.round(line.renderedSize * 0.16));
        ctx.strokeText(line.text, 0, 0);
      }

      ctx.fillStyle = line.color;
      ctx.fillText(line.text, 0, 0);
      ctx.restore();

      cursorY += line.renderedSize + lineGap;
      if (minRenderedSize === null || line.renderedSize < minRenderedSize) {
        minRenderedSize = line.renderedSize;
      }
      if (line.overflows) {
        hasOverflow = true;
      }
    }
    ctx.restore();

    // 7. Front-layer overlays (in front of text)
    drawOverlays(ctx, state.overlays, 'front');

    return {
      lines: activeLines,
      hasOverflow: hasOverflow,
      hasVerticalOverflow: hasVerticalOverflow,
      minRenderedSize: minRenderedSize,
      totalWords: countWords(state.lines),
      bgImageMetrics: bgImageMetrics,
      testImageMetrics: null
    };
  }

  // Pre-build offscreen LED pitch mask & outdoor daylight louver texture (1024x384)
  var cachedLedMask = null;
  var cachedOutdoorLouver = null;
  var cachedLedSurface = null;

  function getLedMaskCanvas(w, h) {
    if (cachedLedMask && cachedLedMask.width === w && cachedLedMask.height === h) {
      return cachedLedMask;
    }
    var mask = document.createElement('canvas');
    mask.width = w;
    mask.height = h;
    var mctx = mask.getContext('2d');

    mctx.fillStyle = '#07080b';
    mctx.fillRect(0, 0, w, h);

    mctx.globalCompositeOperation = 'destination-out';
    for (var py = 0; py < h; py += SCALE) {
      for (var px = 0; px < w; px += SCALE) {
        mctx.beginPath();
        mctx.arc(px + 2, py + 2, 1.62, 0, Math.PI * 2);
        mctx.fill();
      }
    }
    cachedLedMask = mask;
    return mask;
  }

  function getOutdoorLouverCanvas(w, h) {
    if (cachedOutdoorLouver && cachedOutdoorLouver.width === w && cachedOutdoorLouver.height === h) {
      return cachedOutdoorLouver;
    }
    var louver = document.createElement('canvas');
    louver.width = w;
    louver.height = h;
    var lctx = louver.getContext('2d');

    // Subtle sunlit outdoor horizontal louver lip + top diode catchlight per 4x4 cell
    for (var py = 0; py < h; py += SCALE) {
      lctx.fillStyle = 'rgba(180, 198, 220, 0.35)';
      lctx.fillRect(0, py, w, 1);

      lctx.fillStyle = 'rgba(205, 222, 245, 0.9)';
      for (var px = 0; px < w; px += SCALE) {
        lctx.fillRect(px + 1, py + 1, 2, 1);
      }
    }
    cachedOutdoorLouver = louver;
    return louver;
  }

  function buildLedSurfaceCanvas(sourceCanvas, options) {
    var opts = options || {};
    var gridAlpha = typeof opts.gridAlpha === 'number' ? opts.gridAlpha : 0.45;
    var bloomAlpha = typeof opts.bloomAlpha === 'number' ? opts.bloomAlpha : 0.16;
    var ambientLiftAlpha = typeof opts.ambientLiftAlpha === 'number' ? opts.ambientLiftAlpha : 0;
    var louverAlpha = typeof opts.louverAlpha === 'number' ? opts.louverAlpha : 0;
    var w = sourceCanvas.width * SCALE;
    var h = sourceCanvas.height * SCALE;

    if (!cachedLedSurface) {
      cachedLedSurface = document.createElement('canvas');
    }
    if (cachedLedSurface.width !== w || cachedLedSurface.height !== h) {
      cachedLedSurface.width = w;
      cachedLedSurface.height = h;
    }

    var sctx = cachedLedSurface.getContext('2d');
    sctx.save();
    sctx.clearRect(0, 0, w, h);
    sctx.imageSmoothingEnabled = false;
    sctx.drawImage(sourceCanvas, 0, 0, w, h);

    if (ambientLiftAlpha > 0) {
      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      sctx.globalAlpha = ambientLiftAlpha;
      sctx.fillStyle = 'rgb(24, 30, 38)';
      sctx.fillRect(0, 0, w, h);
      sctx.restore();
    }

    if (bloomAlpha > 0) {
      sctx.save();
      sctx.globalCompositeOperation = 'lighter';
      sctx.globalAlpha = bloomAlpha;
      if ('filter' in sctx) {
        sctx.filter = 'blur(1.2px)';
      }
      sctx.drawImage(sourceCanvas, 0, 0, w, h);
      sctx.restore();
    }

    if (gridAlpha > 0) {
      sctx.save();
      sctx.globalAlpha = gridAlpha;
      sctx.drawImage(getLedMaskCanvas(w, h), 0, 0);
      sctx.restore();
    }

    if (louverAlpha > 0) {
      sctx.save();
      sctx.globalCompositeOperation = 'screen';
      sctx.globalAlpha = louverAlpha;
      sctx.drawImage(getOutdoorLouverCanvas(w, h), 0, 0);
      sctx.restore();
    }

    sctx.restore();
    return cachedLedSurface;
  }

  function findSelectionGeom(state, uiState, layoutMetrics) {
    var sel = uiState && uiState.selection;
    if (!sel || state.appMode !== 'create') return null;

    if (sel.type === 'overlay' && state.overlays) {
      for (var i = 0; i < state.overlays.length; i++) {
        var ov = state.overlays[i];
        if (ov.id === sel.id && ov._drawW && ov._drawH) {
          var isQr = ov.kind === 'qr';
          return {
            cx: isQr && typeof ov._left === 'number' ? ov._left + ov._drawW / 2 : ov.x,
            cy: isQr && typeof ov._top === 'number' ? ov._top + ov._drawH / 2 : ov.y,
            w: ov._drawW,
            h: ov._drawH,
            rotation: isQr ? 0 : ov.rotation || 0,
            locked: isQr
          };
        }
      }
    } else if (sel.type === 'text' && layoutMetrics && layoutMetrics.lines) {
      for (var j = 0; j < layoutMetrics.lines.length; j++) {
        var line = layoutMetrics.lines[j];
        if (line.index === sel.index) {
          return {
            cx: line.cx,
            cy: line.cy,
            w: line.boxW,
            h: line.boxH,
            rotation: line.rotation || 0
          };
        }
      }
    }
    return null;
  }

  function renderDisplay(displayCanvas, sourceCanvas, state, uiState, layoutMetrics) {
    var dw = displayCanvas.width;
    var dh = displayCanvas.height;
    var ctx = displayCanvas.getContext('2d');

    ctx.save();
    ctx.clearRect(0, 0, dw, dh);
    ctx.imageSmoothingEnabled = false;

    if (state.previewMode === 'led') {
      var ledSurface = buildLedSurfaceCanvas(sourceCanvas, {
        gridAlpha: 0.45,
        bloomAlpha: 0.16
      });
      ctx.drawImage(ledSurface, 0, 0, dw, dh);
    } else {
      ctx.drawImage(sourceCanvas, 0, 0, dw, dh);
    }

    // Test mode empty placeholder (never exported onto sourceCanvas)
    if (state.appMode === 'test' && !(state.testImage && state.testImage.img)) {
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
      ctx.fillRect(0, 0, dw, dh);
      ctx.strokeStyle = 'rgba(255, 214, 10, 0.45)';
      ctx.lineWidth = 3;
      ctx.setLineDash([12, 8]);
      ctx.strokeRect(24, 24, dw - 48, dh - 48);
      ctx.setLineDash([]);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 28px system-ui, -apple-system, sans-serif';
      ctx.fillText('Drop your finished image here or upload below', dw / 2, dh / 2 - 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.font = '600 18px system-ui, -apple-system, sans-serif';
      ctx.fillText('Local 256 × 96 LED mock-up preview — nothing goes live', dw / 2, dh / 2 + 22);
      ctx.restore();
    }

    // Interactive selection box, center snap guides & rotation handle (Create mode)
    var geom = findSelectionGeom(state, uiState, layoutMetrics);
    if (geom) {
      if (Math.abs(geom.cx - 128) < 1) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(128 * SCALE, 0);
        ctx.lineTo(128 * SCALE, dh);
        ctx.stroke();
      }
      if (Math.abs(geom.cy - 48) < 1) {
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.85)';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(0, 48 * SCALE);
        ctx.lineTo(dw, 48 * SCALE);
        ctx.stroke();
      }

      var preferredSign =
        uiState && uiState.drag && uiState.drag.type === 'rotate'
          ? uiState.drag.handleSign
          : undefined;
      var handle = getRotationHandlePos(geom.cx, geom.cy, geom.w, geom.h, geom.rotation, preferredSign);
      var rad = (geom.rotation * Math.PI) / 180;
      var boxW = geom.w * SCALE + 12;
      var boxH = geom.h * SCALE + 12;

      // Rotated bounding box + stem
      ctx.save();
      ctx.translate(geom.cx * SCALE, geom.cy * SCALE);
      ctx.rotate(rad);

      // Dark backing stroke so selection is visible on white/yellow backgrounds
      ctx.setLineDash([8, 5]);
      ctx.strokeStyle = 'rgba(17, 24, 39, 0.75)';
      ctx.lineWidth = 4.5;
      ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);

      ctx.strokeStyle = '#ffd60a';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(-boxW / 2, -boxH / 2, boxW, boxH);
      ctx.setLineDash([]);

      if (!geom.locked) {
        // Stem connecting box edge to handle
        var edgeY = handle.sign * (boxH / 2);
        var stemEndY = handle.sign * ((geom.h / 2 + HANDLE_OFFSET) * SCALE);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(0, edgeY);
        ctx.lineTo(0, stemEndY);
        ctx.stroke();
        ctx.strokeStyle = '#ffd60a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, edgeY);
        ctx.lineTo(0, stemEndY);
        ctx.stroke();
      }
      ctx.restore();

      if (!geom.locked) {
        // Rotation handle circle in world space
        var hx = handle.x * SCALE;
        var hy = handle.y * SCALE;
        ctx.save();
        ctx.beginPath();
        ctx.arc(hx, hy, 11, 0, Math.PI * 2);
        ctx.fillStyle = '#ffd60a';
        ctx.fill();
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#111827';
        ctx.stroke();

        // Tiny inner rotation arc icon
        ctx.beginPath();
        ctx.arc(hx, hy, 4.5, 0.3, Math.PI * 1.65);
        ctx.strokeStyle = '#111827';
        ctx.lineWidth = 1.8;
        ctx.stroke();
        ctx.restore();

        // Live angle badge while rotating
        if (uiState && uiState.drag && uiState.drag.type === 'rotate') {
          var label = Math.round(geom.rotation) + '°';
          var pillX = clamp(hx + 16, 40, dw - 60);
          var pillY = clamp(hy - 14, 18, dh - 24);
          drawBadgePill(ctx, pillX, pillY, label);
        }

        // Corner resize handle for selected stickers/PNGs
        if (uiState && uiState.selection && uiState.selection.type === 'overlay') {
          var rHandle = getResizeHandlePos(geom.cx, geom.cy, geom.w, geom.h, geom.rotation);
          var rx = rHandle.x * SCALE;
          var ry = rHandle.y * SCALE;
          ctx.save();
          ctx.translate(rx, ry);
          ctx.rotate(rad);
          ctx.fillStyle = '#ffffff';
          ctx.strokeStyle = '#111827';
          ctx.lineWidth = 3;
          ctx.fillRect(-8, -8, 16, 16);
          ctx.strokeRect(-8, -8, 16, 16);
          ctx.fillStyle = '#156136';
          ctx.fillRect(-3, -3, 6, 6);
          ctx.restore();

          if (uiState.drag && uiState.drag.type === 'resize') {
            var sizePillX = clamp(rx + 14, 12, dw - 60);
            var sizePillY = clamp(ry, 18, dh - 24);
            drawBadgePill(ctx, sizePillX, sizePillY, Math.round(Math.max(geom.w, geom.h)) + 'px');
          }
        }
      }
    }

    ctx.restore();
  }

  function exportJpgBlob(sourceCanvas, quality) {
    var P = global.MarqueePresets;
    if (sourceCanvas.width !== P.WIDTH || sourceCanvas.height !== P.HEIGHT) {
      return Promise.reject(
        new Error('Expected ' + P.WIDTH + 'x' + P.HEIGHT + ' canvas, got ' + sourceCanvas.width + 'x' + sourceCanvas.height)
      );
    }
    var q = clamp(typeof quality === 'number' ? quality : 0.95, 0.5, 1);
    return new Promise(function (resolve, reject) {
      if (sourceCanvas.toBlob) {
        sourceCanvas.toBlob(
          function (blob) {
            if (blob) resolve(blob);
            else reject(new Error('Failed to encode JPG image.'));
          },
          'image/jpeg',
          q
        );
      } else {
        try {
          var dataUrl = sourceCanvas.toDataURL('image/jpeg', q);
          var parts = dataUrl.split(',');
          var binary = atob(parts[1]);
          var arr = new Uint8Array(binary.length);
          for (var i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
          resolve(new Blob([arr], { type: 'image/jpeg' }));
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  function renderFramedPhotoDataUrl(slot) {
    if (!slot || !slot.img) return null;
    var canvas = document.createElement('canvas');
    canvas.width = 152;
    canvas.height = 152;
    var ctx = canvas.getContext('2d');
    renderFramedPhotoOnto(ctx, slot, 76, 76, 152);
    return canvas.toDataURL('image/png');
  }

  var photoAssetCache = {};

  function solveLinearSystem(A, b) {
    var n = b.length;
    var M = [];
    for (var i = 0; i < n; i++) {
      M.push(A[i].slice().concat([b[i]]));
    }
    for (var col = 0; col < n; col++) {
      var pivot = col;
      var maxAbs = Math.abs(M[col][col]);
      for (var row = col + 1; row < n; row++) {
        var v = Math.abs(M[row][col]);
        if (v > maxAbs) {
          maxAbs = v;
          pivot = row;
        }
      }
      if (maxAbs < 1e-12) return null;
      if (pivot !== col) {
        var tmp = M[col];
        M[col] = M[pivot];
        M[pivot] = tmp;
      }
      var div = M[col][col];
      for (var j = col; j <= n; j++) {
        M[col][j] /= div;
      }
      for (var r = 0; r < n; r++) {
        if (r === col) continue;
        var factor = M[r][col];
        if (factor === 0) continue;
        for (var k = col; k <= n; k++) {
          M[r][k] -= factor * M[col][k];
        }
      }
    }
    var x = [];
    for (var i2 = 0; i2 < n; i2++) {
      x.push(M[i2][n]);
    }
    return x;
  }

  function computeHomography(quad) {
    if (!quad || quad.length !== 4) return null;
    var srcPts = [
      [0, 0],
      [1, 0],
      [1, 1],
      [0, 1]
    ];
    var A = [];
    var b = [];
    for (var i = 0; i < 4; i++) {
      var u = srcPts[i][0];
      var v = srcPts[i][1];
      var x = quad[i][0];
      var y = quad[i][1];
      A.push([u, v, 1, 0, 0, 0, -u * x, -v * x]);
      b.push(x);
      A.push([0, 0, 0, u, v, 1, -u * y, -v * y]);
      b.push(y);
    }
    var h = solveLinearSystem(A, b);
    if (!h) return null;
    return [h[0], h[1], h[2], h[3], h[4], h[5], h[6], h[7], 1];
  }

  function projectPoint(H, u, v) {
    var w = H[6] * u + H[7] * v + H[8];
    if (Math.abs(w) < 1e-9) return { x: 0, y: 0 };
    return {
      x: (H[0] * u + H[1] * v + H[2]) / w,
      y: (H[3] * u + H[4] * v + H[5]) / w
    };
  }

  function expandPointFromCentroid(pt, cx, cy, expandPx) {
    var dx = pt.x - cx;
    var dy = pt.y - cy;
    var len = Math.hypot(dx, dy);
    if (len < 1e-6) return pt;
    return {
      x: pt.x + (dx / len) * expandPx,
      y: pt.y + (dy / len) * expandPx
    };
  }

  function drawAffineTriangle(ctx, img, s0, s1, s2, d0, d1, d2) {
    var den = (s1.x - s0.x) * (s2.y - s0.y) - (s2.x - s0.x) * (s1.y - s0.y);
    if (Math.abs(den) < 1e-6) return;

    var a = ((d1.x - d0.x) * (s2.y - s0.y) - (d2.x - d0.x) * (s1.y - s0.y)) / den;
    var c = ((s1.x - s0.x) * (d2.x - d0.x) - (s2.x - s0.x) * (d1.x - d0.x)) / den;
    var e = d0.x - a * s0.x - c * s0.y;

    var b = ((d1.y - d0.y) * (s2.y - s0.y) - (d2.y - d0.y) * (s1.y - s0.y)) / den;
    var d = ((s1.x - s0.x) * (d2.y - d0.y) - (s2.x - s0.x) * (d1.y - d0.y)) / den;
    var f = d0.y - b * s0.x - d * s0.y;

    var cx = (d0.x + d1.x + d2.x) / 3;
    var cy = (d0.y + d1.y + d2.y) / 3;
    var p0 = expandPointFromCentroid(d0, cx, cy, 0.45);
    var p1 = expandPointFromCentroid(d1, cx, cy, 0.45);
    var p2 = expandPointFromCentroid(d2, cx, cy, 0.45);

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p0.x, p0.y);
    ctx.lineTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.closePath();
    ctx.clip();
    ctx.transform(a, b, c, d, e, f);
    ctx.drawImage(img, 0, 0);
    ctx.restore();
  }

  function drawPerspectiveQuad(ctx, srcCanvas, quad, cols, rows) {
    var H = computeHomography(quad);
    if (!H) return;
    var nCols = cols || 16;
    var nRows = rows || 6;
    var sw = srcCanvas.width;
    var sh = srcCanvas.height;

    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    for (var r = 0; r < nRows; r++) {
      var v0 = r / nRows;
      var v1 = (r + 1) / nRows;
      for (var c = 0; c < nCols; c++) {
        var u0 = c / nCols;
        var u1 = (c + 1) / nCols;

        var sTL = { x: u0 * sw, y: v0 * sh };
        var sTR = { x: u1 * sw, y: v0 * sh };
        var sBR = { x: u1 * sw, y: v1 * sh };
        var sBL = { x: u0 * sw, y: v1 * sh };

        var dTL = projectPoint(H, u0, v0);
        var dTR = projectPoint(H, u1, v0);
        var dBR = projectPoint(H, u1, v1);
        var dBL = projectPoint(H, u0, v1);

        drawAffineTriangle(ctx, srcCanvas, sTL, sTR, sBR, dTL, dTR, dBR);
        drawAffineTriangle(ctx, srcCanvas, sTL, sBR, sBL, dTL, dBR, dBL);
      }
    }
    ctx.restore();
  }

  function loadMarqueePhoto(variant) {
    var key = variant === 'card' ? 'card' : 'preview';
    var store = global.SPRINGER_MARQUEE_PHOTO;
    if (!store || !store[key]) {
      return Promise.resolve(null);
    }
    if (photoAssetCache[key] && photoAssetCache[key].img) {
      return Promise.resolve(photoAssetCache[key]);
    }
    if (photoAssetCache[key] && photoAssetCache[key].promise) {
      return photoAssetCache[key].promise;
    }

    var def = store[key];
    var promise = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        var entry = { def: def, img: img };
        photoAssetCache[key] = entry;
        resolve(entry);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = def.src;
    });
    photoAssetCache[key] = { promise: promise };
    return promise;
  }

  function paintPhotoMockupSync(targetCanvas, sourceCanvas, entry, variant) {
    if (!targetCanvas || !sourceCanvas || !entry || !entry.img || !entry.def) return;
    var def = entry.def;
    if (targetCanvas.width !== def.width) targetCanvas.width = def.width;
    if (targetCanvas.height !== def.height) targetCanvas.height = def.height;

    var ctx = targetCanvas.getContext('2d');
    ctx.clearRect(0, 0, def.width, def.height);
    ctx.drawImage(entry.img, 0, 0, def.width, def.height);

    var isCard = variant === 'card';
    var ledSurface = buildLedSurfaceCanvas(sourceCanvas, {
      gridAlpha: isCard ? 0 : 0.56,
      bloomAlpha: isCard ? 0.08 : 0.15,
      ambientLiftAlpha: isCard ? 0 : 0.58,
      louverAlpha: isCard ? 0 : 0.15
    });

    var q = def.quad;
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(q[0][0], q[0][1]);
    ctx.lineTo(q[1][0], q[1][1]);
    ctx.lineTo(q[2][0], q[2][1]);
    ctx.lineTo(q[3][0], q[3][1]);
    ctx.closePath();
    ctx.clip();

    drawPerspectiveQuad(ctx, ledSurface, q, 16, 6);

    // Subtle cool outdoor sky reflection sheen so the LED panel blends into daylight
    var sheen = ctx.createLinearGradient(q[0][0], q[0][1], q[2][0], q[2][1]);
    sheen.addColorStop(0, 'rgba(220, 238, 255, 0.09)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.0)');
    sheen.addColorStop(1, 'rgba(0, 0, 0, 0.06)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, def.width, def.height);

    // Crisp inner metal-frame recess shadow
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.58)';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(q[0][0], q[0][1]);
    ctx.lineTo(q[1][0], q[1][1]);
    ctx.lineTo(q[2][0], q[2][1]);
    ctx.lineTo(q[3][0], q[3][1]);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();
  }

  function renderPhotoMockup(targetCanvas, sourceCanvas, variant) {
    var key = variant === 'card' ? 'card' : 'preview';
    var cached = photoAssetCache[key];
    if (cached && cached.img) {
      paintPhotoMockupSync(targetCanvas, sourceCanvas, cached, key);
      return Promise.resolve(true);
    }
    return loadMarqueePhoto(key).then(function (entry) {
      if (!entry) return false;
      paintPhotoMockupSync(targetCanvas, sourceCanvas, entry, key);
      return true;
    });
  }

  function canvasToPngBlob(canvas) {
    return new Promise(function (resolve, reject) {
      if (canvas.toBlob) {
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error('Failed to generate preview card PNG.'));
        }, 'image/png');
      } else {
        try {
          var dataUrl = canvas.toDataURL('image/png');
          var parts = dataUrl.split(',');
          var binary = atob(parts[1]);
          var arr = new Uint8Array(binary.length);
          for (var i = 0; i < binary.length; i++) arr[i] = binary.charCodeAt(i);
          resolve(new Blob([arr], { type: 'image/png' }));
        } catch (err) {
          reject(err);
        }
      }
    });
  }

  function exportShareMockupBlob(sourceCanvas, options) {
    var opts = options || {};
    var caption = opts.footerText || '$20 Milestone • Supports Springer PTA';
    if (opts.dateText) {
      caption = 'Requested Date: ' + opts.dateText + '  •  ' + caption;
    }

    return loadMarqueePhoto('preview').then(function (entry) {
      if (entry && entry.img && entry.def) {
        var photoCanvas = document.createElement('canvas');
        paintPhotoMockupSync(photoCanvas, sourceCanvas, entry, 'preview');

        var cardW = entry.def.width || 1024;
        var barH = 110;
        var cardH = entry.def.height + barH;
        var card = document.createElement('canvas');
        card.width = cardW;
        card.height = cardH;
        var ctx = card.getContext('2d');

        ctx.drawImage(photoCanvas, 0, 0, cardW, entry.def.height);

        // Clean Springer green & gold caption footer bar
        var barGrad = ctx.createLinearGradient(0, entry.def.height, cardW, cardH);
        barGrad.addColorStop(0, '#0b3d20');
        barGrad.addColorStop(1, '#156136');
        ctx.fillStyle = barGrad;
        ctx.fillRect(0, entry.def.height, cardW, barH);

        ctx.fillStyle = '#ffd60a';
        ctx.fillRect(0, entry.def.height, cardW, 5);

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = '#ffd60a';
        ctx.font = '800 24px system-ui, -apple-system, sans-serif';
        ctx.fillText(opts.title || 'SPRINGER ELEMENTARY MARQUEE PREVIEW', cardW / 2, entry.def.height + 40);

        ctx.fillStyle = '#e2f5ea';
        ctx.font = '700 20px system-ui, -apple-system, sans-serif';
        ctx.fillText(caption, cardW / 2, entry.def.height + 78);

        return canvasToPngBlob(card);
      }

      // Fallback flat bezel card if photo asset is absent
      var flatW = 1200;
      var flatH = 630;
      var flat = document.createElement('canvas');
      flat.width = flatW;
      flat.height = flatH;
      var fctx = flat.getContext('2d');

      var bgGrad = fctx.createLinearGradient(0, 0, flatW, flatH);
      bgGrad.addColorStop(0, '#09341b');
      bgGrad.addColorStop(1, '#14532d');
      fctx.fillStyle = bgGrad;
      fctx.fillRect(0, 0, flatW, flatH);

      fctx.fillStyle = '#ffd60a';
      fctx.fillRect(0, 0, flatW, 8);
      fctx.fillRect(0, flatH - 8, flatW, 8);

      fctx.fillStyle = '#ffd60a';
      fctx.textAlign = 'center';
      fctx.textBaseline = 'middle';
      fctx.font = '800 26px system-ui, -apple-system, sans-serif';
      fctx.fillText(opts.title || 'SPRINGER ELEMENTARY MARQUEE PREVIEW', flatW / 2, 54);

      var bezelW = 1072;
      var bezelH = 432;
      var bezelX = (flatW - bezelW) / 2;
      var bezelY = 92;

      fctx.save();
      fctx.fillStyle = '#0f172a';
      fctx.strokeStyle = '#334155';
      fctx.lineWidth = 4;
      traceRoundedRectPath(fctx, bezelX, bezelY, bezelW, bezelH, 22);
      fctx.fill();
      fctx.stroke();
      fctx.restore();

      fctx.save();
      fctx.imageSmoothingEnabled = false;
      fctx.drawImage(sourceCanvas, (flatW - 1024) / 2, bezelY + 24, 1024, 384);
      fctx.restore();

      fctx.fillStyle = '#e2f5ea';
      fctx.font = '700 22px system-ui, -apple-system, sans-serif';
      fctx.fillText(caption, flatW / 2, 574);

      return canvasToPngBlob(flat);
    });
  }

  var milestoneArtCache = { backgrounds: {}, samplePortraits: {} };

  function loadMilestoneImageFromStore(bucket, id) {
    if (!id) return Promise.resolve(null);
    var store = global.SPRINGER_MILESTONE_ART;
    var map = store && store[bucket];
    if (!map || !map[id]) return Promise.resolve(null);

    var cacheBucket = milestoneArtCache[bucket];
    if (cacheBucket[id] && cacheBucket[id].img) {
      return Promise.resolve(cacheBucket[id].img);
    }
    if (cacheBucket[id] && cacheBucket[id].promise) {
      return cacheBucket[id].promise;
    }

    var promise = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () {
        cacheBucket[id] = { img: img };
        resolve(img);
      };
      img.onerror = function () {
        resolve(null);
      };
      img.src = map[id];
    });
    cacheBucket[id] = { promise: promise };
    return promise;
  }

  function loadMilestoneArt(artId) {
    return loadMilestoneImageFromStore('backgrounds', artId);
  }

  function loadSamplePortrait(portraitId) {
    return loadMilestoneImageFromStore('samplePortraits', portraitId);
  }

  function getCachedMilestoneArt(artId) {
    var entry = milestoneArtCache.backgrounds[artId];
    return entry && entry.img ? entry.img : null;
  }

  function renderHighResSlide(targetCanvas, state, options) {
    var P = global.MarqueePresets;
    var A = global.MarqueeAnalyzer;
    var opts = options || {};
    var S = SCALE; // 4x (1024 x 384)
    var lw = P.WIDTH;
    var lh = P.HEIGHT;
    var hw = lw * S;
    var hh = lh * S;

    if (targetCanvas.width !== hw) targetCanvas.width = hw;
    if (targetCanvas.height !== hh) targetCanvas.height = hh;

    var ctx = targetCanvas.getContext('2d');
    ctx.save();
    ctx.clearRect(0, 0, hw, hh);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    // 1. Illustrated background or gradient + motif fallback
    var bgArtImg = opts.bgArtImg || (state.artId ? getCachedMilestoneArt(state.artId) : null);
    if (bgArtImg) {
      drawImageFitted(ctx, bgArtImg, 'cover', 1, 0, 0, hw, hh);
    } else {
      if (state.bgStyle === 'gradient') {
        var dir = state.bgGradDir || 'horizontal';
        var grad =
          dir === 'horizontal'
            ? ctx.createLinearGradient(0, 0, hw, 0)
            : dir === 'vertical'
            ? ctx.createLinearGradient(0, 0, 0, hh)
            : ctx.createLinearGradient(0, 0, hw, hh);
        grad.addColorStop(0, state.bgColor || '#000000');
        grad.addColorStop(1, state.bgColor2 || '#120d31');
        ctx.fillStyle = grad;
      } else {
        ctx.fillStyle = state.bgColor || '#000000';
      }
      ctx.fillRect(0, 0, hw, hh);

      ctx.save();
      ctx.scale(S, S);
      drawMotif(ctx, state, lw, lh);
      ctx.restore();
    }

    // 2. Framed child portrait slot (if active) at native 4x resolution
    var hasPhotoSlot = Boolean(state.photoSlot && state.photoSlot.img);
    if (hasPhotoSlot) {
      var pcx = (state.photoSlot.side === 'right' ? 208 : 48) * S;
      var pcy = Math.round(lh / 2) * S;
      renderFramedPhotoOnto(ctx, state.photoSlot, pcx, pcy, 76 * S);
    }

    // 3. Back overlays
    if (!hasPhotoSlot && state.overlays && state.overlays.length) {
      ctx.save();
      ctx.scale(S, S);
      drawOverlays(ctx, state.overlays, 'back');
      ctx.restore();
    }

    // 4. Text zone calculation in logical 256x96 units
    var hasSticker = !hasPhotoSlot && state.overlays && state.overlays.length > 0;
    var zoneCenter = lw / 2;
    var maxSafeWidth = bgArtImg ? 206 : 232;

    if (hasPhotoSlot) {
      zoneCenter = state.photoSlot.side === 'right' ? 85 : 171;
      maxSafeWidth = 148;
    } else if (hasSticker) {
      zoneCenter = state.stickerSide === 'right' ? 105 : 151;
      maxSafeWidth = 180;
    }

    var activeLines = [];
    for (var i = 0; i < state.lines.length; i++) {
      var raw = state.lines[i];
      var text = (raw.text || '').trim();
      if (!text) continue;

      var lineFontObj = P.getFontById(raw.fontId || state.fontId);
      var targetSize = clamp(Number(raw.size) || 18, 8, 56);
      var renderedSize = targetSize;

      ctx.font = buildFontString(lineFontObj, renderedSize * S);
      var measuredWidth = ctx.measureText(text).width / S;

      if (state.autoFit !== false && measuredWidth > maxSafeWidth) {
        var scaleFactor = maxSafeWidth / measuredWidth;
        renderedSize = Math.max(8, targetSize * scaleFactor);
        ctx.font = buildFontString(lineFontObj, renderedSize * S);
        measuredWidth = ctx.measureText(text).width / S;
      }

      activeLines.push({
        index: i,
        text: text,
        fontObj: lineFontObj,
        color: raw.color || '#ffffff',
        outlineColor: raw.outlineColor || '',
        ribbon: raw.ribbon || null,
        offsetX: Number(raw.offsetX) || 0,
        offsetY: Number(raw.offsetY) || 0,
        targetSize: targetSize,
        renderedSize: renderedSize,
        width: measuredWidth,
        overflows: measuredWidth > (hasPhotoSlot ? 156 : lw - 6)
      });
    }

    var lineGap = activeLines.length >= 3 ? 4 : 6;
    var totalHeight = 0;
    for (var k = 0; k < activeLines.length; k++) {
      totalHeight += activeLines[k].renderedSize + (activeLines[k].ribbon ? 3 : 0);
      if (k > 0) totalHeight += lineGap;
    }

    var startY = (lh - totalHeight) / 2;
    var hasVerticalOverflow = totalHeight > lh - 2;
    var minRenderedSize = null;
    var hasOverflow = false;

    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.miterLimit = 2;

    var cursorY = startY;
    for (var m = 0; m < activeLines.length; m++) {
      var line = activeLines[m];
      var ribbonPad = line.ribbon ? 3 : 0;
      var baseY = cursorY + (line.renderedSize + ribbonPad) / 2;
      var cx4 = (zoneCenter + (bgArtImg ? 0 : line.offsetX)) * S;
      if (hasSticker && bgArtImg) {
        cx4 = zoneCenter * S;
      }
      var cy4 = (baseY + line.offsetY) * S;

      // Optional celebratory ribbon pill behind text
      if (line.ribbon && line.ribbon.fill) {
        var pillW = Math.min((maxSafeWidth + 10) * S, (line.width + 16) * S);
        var pillH = (line.renderedSize + 5) * S;
        var pillX = cx4 - pillW / 2;
        var pillY = cy4 - pillH / 2;
        ctx.save();
        ctx.shadowColor = 'rgba(0, 0, 0, 0.35)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 3;
        traceRoundedRectPath(ctx, pillX, pillY, pillW, pillH, pillH * 0.42);
        ctx.fillStyle = line.ribbon.fill;
        ctx.fill();
        if (line.ribbon.stroke) {
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = line.ribbon.stroke;
          ctx.lineWidth = 4;
          ctx.stroke();
        }
        ctx.restore();
      }

      var fontSize4 = line.renderedSize * S;
      ctx.font = buildFontString(line.fontObj, fontSize4);

      if (state.textOutline || line.outlineColor) {
        var strokeCol = line.outlineColor;
        if (!strokeCol) {
          var isDarkText = A && A.relativeLuminance(line.color) < 0.35;
          strokeCol = isDarkText ? 'rgba(255, 255, 255, 0.96)' : 'rgba(15, 23, 42, 0.92)';
        }
        ctx.save();
        if (state.textStyle === 'sticker') {
          ctx.shadowColor = 'rgba(0, 0, 0, 0.38)';
          ctx.shadowBlur = 6;
          ctx.shadowOffsetY = 3;
        }
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = Math.max(6, Math.round(fontSize4 * 0.19));
        ctx.strokeText(line.text, cx4, cy4);
        ctx.restore();
      }

      ctx.fillStyle = line.color;
      ctx.fillText(line.text, cx4, cy4);

      cursorY += line.renderedSize + ribbonPad + lineGap;
      if (minRenderedSize === null || line.renderedSize < minRenderedSize) {
        minRenderedSize = line.renderedSize;
      }
      if (line.overflows) {
        hasOverflow = true;
      }
    }

    // 5. Front overlays (stickers)
    if (!hasPhotoSlot && state.overlays && state.overlays.length) {
      ctx.save();
      ctx.scale(S, S);
      drawOverlays(ctx, state.overlays, 'front');
      ctx.restore();
    }

    ctx.restore();

    return {
      lines: activeLines,
      hasOverflow: hasOverflow,
      hasVerticalOverflow: hasVerticalOverflow,
      minRenderedSize: minRenderedSize,
      totalWords: countWords(state.lines),
      bgImageMetrics: null,
      testImageMetrics: null
    };
  }

  function downsampleToSource(highResCanvas, sourceCanvas) {
    if (!highResCanvas || !sourceCanvas) return;
    var sctx = sourceCanvas.getContext('2d');
    sctx.save();
    sctx.clearRect(0, 0, sourceCanvas.width, sourceCanvas.height);
    sctx.imageSmoothingEnabled = true;
    sctx.imageSmoothingQuality = 'high';
    sctx.drawImage(highResCanvas, 0, 0, sourceCanvas.width, sourceCanvas.height);
    sctx.restore();
  }

  global.MarqueeRenderer = {
    SCALE: SCALE,
    HANDLE_OFFSET: HANDLE_OFFSET,
    getRotationHandlePos: getRotationHandlePos,
    getResizeHandlePos: getResizeHandlePos,
    pointInRotatedBox: pointInRotatedBox,
    renderSource: renderSource,
    renderDisplay: renderDisplay,
    exportJpgBlob: exportJpgBlob,
    renderFramedPhotoDataUrl: renderFramedPhotoDataUrl,
    exportShareMockupBlob: exportShareMockupBlob,
    loadMarqueePhoto: loadMarqueePhoto,
    drawPerspectiveQuad: drawPerspectiveQuad,
    renderPhotoMockup: renderPhotoMockup,
    loadMilestoneArt: loadMilestoneArt,
    loadSamplePortrait: loadSamplePortrait,
    renderHighResSlide: renderHighResSlide,
    downsampleToSource: downsampleToSource
  };
})(window);
