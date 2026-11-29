/**
 * Springer Elementary Marquee Maker - Dedicated Quick Image Checker
 */
(function (global) {
  'use strict';

  var P = global.MarqueePresets;
  var R = global.MarqueeRenderer;
  var A = global.MarqueeAnalyzer;
  var Cfg = global.MarqueeConfig || {};

  var sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = P.WIDTH;
  sourceCanvas.height = P.HEIGHT;
  var sourceCtx = sourceCanvas.getContext('2d');

  var state = {
    appMode: 'test',
    previewMode: 'photo',
    testImage: null,
    testFit: 'contain',
    testZoom: 1,
    testUnlockAspect: false,
    testScaleX: 1,
    testScaleY: 1,
    testOffsetX: 0,
    testOffsetY: 0,
    testBgColor: '#000000',
    jpgQuality: 0.95
  };

  var ui = {
    sizeTimer: null,
    drag: null,
    lastMetrics: null
  };

  var els = {};

  function $(id) {
    return document.getElementById(id);
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderChecks(checks) {
    if (!els.checksList) return;
    var html = '';
    for (var i = 0; i < checks.length; i++) {
      var c = checks[i];
      var cls = c.level === 'error' ? 'is-error' : c.level === 'warn' ? 'is-warn' : 'is-ok';
      var icon = c.level === 'error' ? '!' : c.level === 'warn' ? '!' : '✓';
      html +=
        '<li class="check-item ' +
        cls +
        '">' +
        '<strong>[' +
        icon +
        '] ' +
        escapeHtml(c.title) +
        '</strong>' +
        '<span>' +
        escapeHtml(c.detail) +
        '</span>' +
        '</li>';
    }
    els.checksList.innerHTML = html;
  }

  function scheduleSizeEstimate() {
    if (!els.fileSizeBadge) return;
    clearTimeout(ui.sizeTimer);
    if (!(state.testImage && state.testImage.img)) {
      els.fileSizeBadge.textContent = '256×96 JPG';
      return;
    }
    ui.sizeTimer = setTimeout(function () {
      R.exportJpgBlob(sourceCanvas, state.jpgQuality)
        .then(function (blob) {
          var kb = Math.max(1, Math.round(blob.size / 1024));
          els.fileSizeBadge.textContent = '~' + kb + ' KB';
        })
        .catch(function () {
          els.fileSizeBadge.textContent = '256×96 JPG';
        });
    }, 150);
  }

  function buildDownloadFilename() {
    if (state.testImage && state.testImage.name) {
      var stem = state.testImage.name
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 32);
      return (stem || 'test-slide') + '-256x96.jpg';
    }
    return 'test-slide-256x96.jpg';
  }

  function buildEmptyPhotoPlaceholderCanvas() {
    var ph = document.createElement('canvas');
    ph.width = P.WIDTH;
    ph.height = P.HEIGHT;
    var ctx = ph.getContext('2d');
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, P.WIDTH, P.HEIGHT);
    ctx.strokeStyle = 'rgba(255, 214, 10, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 3]);
    ctx.strokeRect(5, 5, P.WIDTH - 10, P.HEIGHT - 10);
    ctx.setLineDash([]);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#ffffff';
    ctx.font = '700 13px system-ui, -apple-system, sans-serif';
    ctx.fillText('DROP YOUR IMAGE HERE', P.WIDTH / 2, P.HEIGHT / 2 - 8);
    ctx.fillStyle = '#ffd60a';
    ctx.font = '600 9px system-ui, -apple-system, sans-serif';
    ctx.fillText('Preview at 256 × 96 on the real sign', P.WIDTH / 2, P.HEIGHT / 2 + 10);
    return ph;
  }

  function renderAll() {
    var metrics = R.renderSource(sourceCtx, state);
    ui.lastMetrics = metrics;
    var hasImage = Boolean(state.testImage && state.testImage.img);
    var isPhotoMode = state.previewMode === 'photo';

    if (els.photoPreviewWrap) els.photoPreviewWrap.hidden = !isPhotoMode;
    if (els.marqueeBezel) els.marqueeBezel.hidden = isPhotoMode;

    if (isPhotoMode && els.photoPreviewCanvas) {
      var previewSrc = hasImage ? sourceCanvas : buildEmptyPhotoPlaceholderCanvas();
      R.renderPhotoMockup(els.photoPreviewCanvas, previewSrc, 'preview');
    } else if (els.displayCanvas) {
      R.renderDisplay(els.displayCanvas, sourceCanvas, state, {}, metrics);
      els.displayCanvas.style.cursor = hasImage ? 'grab' : 'default';
    }

    if (els.actualCanvas) {
      var actx = els.actualCanvas.getContext('2d');
      actx.imageSmoothingEnabled = false;
      actx.clearRect(0, 0, P.WIDTH, P.HEIGHT);
      actx.drawImage(sourceCanvas, 0, 0);
    }

    updateMetaLabel(metrics);

    var checks = A.analyze(state, metrics);
    renderChecks(checks);

    if (els.downloadBtn) els.downloadBtn.disabled = !hasImage;
    if (els.filenamePreview) els.filenamePreview.textContent = buildDownloadFilename();
    scheduleSizeEstimate();
  }

  function updateMetaLabel(metrics) {
    if (!els.testImageMeta || !(state.testImage && state.testImage.img)) return;
    var img = state.testImage.img;
    var iw = img.naturalWidth || img.width;
    var ih = img.naturalHeight || img.height;
    var dm = metrics && metrics.testImageMetrics;
    var label = state.testImage.name + ' • ' + iw + '×' + ih;
    if (dm && dm.drawW && dm.drawH) {
      label += ' → ' + dm.drawW + '×' + dm.drawH + ' px';
    } else {
      label += ' px';
    }
    els.testImageMeta.textContent = label;
  }

  function applyQuickResize(action) {
    if (!(state.testImage && state.testImage.img)) return;
    var img = state.testImage.img;
    var iw = img.naturalWidth || img.width || 1;
    var ih = img.naturalHeight || img.height || 1;

    if (action === 'stretch') {
      state.testFit = 'stretch';
      state.testZoom = 1;
    } else {
      state.testFit = 'contain';
      var containScale = Math.min(P.WIDTH / iw, P.HEIGHT / ih);
      var targetZoom = action === 'fit-w' ? P.WIDTH / (iw * containScale) : P.HEIGHT / (ih * containScale);
      state.testZoom = clamp(Math.round(targetZoom * 50) / 50, 0.2, 4);
    }
    state.testOffsetX = 0;
    state.testOffsetY = 0;
    syncControlsFromState();
    renderAll();
  }

  function syncControlsFromState() {
    var hasImage = Boolean(state.testImage && state.testImage.img);
    if (els.testImageControls) els.testImageControls.hidden = !hasImage;

    if (hasImage) {
      updateMetaLabel(ui.lastMetrics);
    }

    if (els.testFit) els.testFit.value = state.testFit;
    if (els.testBgColor) els.testBgColor.value = state.testBgColor;
    if (els.testZoomWrap) els.testZoomWrap.hidden = false;
    if (els.testZoom) els.testZoom.value = String(state.testZoom);
    if (els.testZoomVal) els.testZoomVal.textContent = state.testZoom.toFixed(2) + '×';
    if (els.testOffsetX) els.testOffsetX.value = String(state.testOffsetX);
    if (els.testOffsetXVal) els.testOffsetXVal.textContent = state.testOffsetX + ' px';
    if (els.testOffsetY) els.testOffsetY.value = String(state.testOffsetY);
    if (els.testOffsetYVal) els.testOffsetYVal.textContent = state.testOffsetY + ' px';
    if (els.jpgQuality) els.jpgQuality.value = String(Math.round(state.jpgQuality * 100));
    if (els.jpgQualityVal) els.jpgQualityVal.textContent = Math.round(state.jpgQuality * 100) + '%';
  }

  function loadImageFile(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || '');
      var img = new Image();
      img.onload = function () {
        state.testImage = {
          name: file.name || 'uploaded-image',
          img: img,
          dataUrl: dataUrl
        };
        state.testFit = 'contain';
        state.testZoom = 1;
        state.testOffsetX = 0;
        state.testOffsetY = 0;
        syncControlsFromState();
        renderAll();
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).catch(function () {
        return legacyCopyText(text);
      });
    }
    return legacyCopyText(text);
  }

  function legacyCopyText(text) {
    return new Promise(function (resolve, reject) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) resolve();
        else reject(new Error('Copy blocked'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function setupDropTarget(el, onDropFile) {
    if (!el) return;
    ['dragenter', 'dragover'].forEach(function (ev) {
      el.addEventListener(ev, function (e) {
        e.preventDefault();
        el.classList.add('is-dragover');
      });
    });
    ['dragleave', 'drop'].forEach(function (ev) {
      el.addEventListener(ev, function (e) {
        e.preventDefault();
        el.classList.remove('is-dragover');
      });
    });
    el.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]) {
        onDropFile(e.dataTransfer.files[0]);
      }
    });
  }

  function bindEvents() {
    var modeBtns = document.querySelectorAll('[data-preview-mode]');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function () {
        state.previewMode = this.getAttribute('data-preview-mode');
        for (var k = 0; k < modeBtns.length; k++) {
          var active = modeBtns[k] === this;
          modeBtns[k].classList.toggle('is-active', active);
          modeBtns[k].setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        renderAll();
      });
    }

    if (els.testFileInput) {
      els.testFileInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
          loadImageFile(this.files[0]);
          this.value = '';
        }
      });
    }

    setupDropTarget(els.testDropzone, loadImageFile);
    setupDropTarget(els.photoPreviewWrap, loadImageFile);
    setupDropTarget(els.marqueeBezel, loadImageFile);

    if (els.testRemoveBtn) {
      els.testRemoveBtn.addEventListener('click', function () {
        state.testImage = null;
        syncControlsFromState();
        renderAll();
      });
    }

    if (els.testFit) {
      els.testFit.addEventListener('change', function () {
        state.testFit = this.value;
        syncControlsFromState();
        renderAll();
      });
    }

    if (els.testBgColor) {
      els.testBgColor.addEventListener('input', function () {
        state.testBgColor = this.value;
        renderAll();
      });
    }

    if (els.testZoom) {
      els.testZoom.addEventListener('input', function () {
        state.testZoom = clamp(parseFloat(this.value) || 1, 0.2, 4);
        if (els.testZoomVal) els.testZoomVal.textContent = state.testZoom.toFixed(2) + '×';
        renderAll();
      });
    }

    if (els.testOffsetX) {
      els.testOffsetX.addEventListener('input', function () {
        state.testOffsetX = parseInt(this.value, 10) || 0;
        if (els.testOffsetXVal) els.testOffsetXVal.textContent = state.testOffsetX + ' px';
        renderAll();
      });
    }

    if (els.testOffsetY) {
      els.testOffsetY.addEventListener('input', function () {
        state.testOffsetY = parseInt(this.value, 10) || 0;
        if (els.testOffsetYVal) els.testOffsetYVal.textContent = state.testOffsetY + ' px';
        renderAll();
      });
    }

    if (els.testCenterBtn) {
      els.testCenterBtn.addEventListener('click', function () {
        state.testZoom = 1;
        state.testOffsetX = 0;
        state.testOffsetY = 0;
        syncControlsFromState();
        renderAll();
      });
    }

    document.addEventListener('click', function (ev) {
      var quickBtn = ev.target.closest('[data-test-quick]');
      if (quickBtn) {
        applyQuickResize(quickBtn.getAttribute('data-test-quick'));
        return;
      }
      var bgFillBtn = ev.target.closest('[data-test-bg-color]');
      if (bgFillBtn) {
        state.testBgColor = bgFillBtn.getAttribute('data-test-bg-color');
        if (els.testBgColor) els.testBgColor.value = state.testBgColor;
        renderAll();
      }
    });

    if (els.jpgQuality) {
      els.jpgQuality.addEventListener('input', function () {
        var q = clamp(Number(this.value) || 95, 85, 100);
        state.jpgQuality = q / 100;
        if (els.jpgQualityVal) els.jpgQualityVal.textContent = q + '%';
        scheduleSizeEstimate();
      });
    }

    if (els.displayCanvas) {
      var toLogical = function (ev) {
        var rect = els.displayCanvas.getBoundingClientRect();
        return {
          x: ((ev.clientX - rect.left) / rect.width) * P.WIDTH,
          y: ((ev.clientY - rect.top) / rect.height) * P.HEIGHT
        };
      };

      els.displayCanvas.addEventListener('pointerdown', function (ev) {
        if (!(state.testImage && state.testImage.img)) return;
        var pt = toLogical(ev);
        ui.drag = {
          startX: pt.x,
          startY: pt.y,
          origOffsetX: state.testOffsetX,
          origOffsetY: state.testOffsetY
        };
        els.displayCanvas.style.cursor = 'grabbing';
        if (els.displayCanvas.setPointerCapture) {
          els.displayCanvas.setPointerCapture(ev.pointerId);
        }
      });

      els.displayCanvas.addEventListener('pointermove', function (ev) {
        if (!ui.drag) return;
        var pt = toLogical(ev);
        state.testOffsetX = clamp(Math.round(ui.drag.origOffsetX + (pt.x - ui.drag.startX)), -220, 220);
        state.testOffsetY = clamp(Math.round(ui.drag.origOffsetY + (pt.y - ui.drag.startY)), -120, 120);
        if (els.testOffsetX) els.testOffsetX.value = String(state.testOffsetX);
        if (els.testOffsetXVal) els.testOffsetXVal.textContent = state.testOffsetX + ' px';
        if (els.testOffsetY) els.testOffsetY.value = String(state.testOffsetY);
        if (els.testOffsetYVal) els.testOffsetYVal.textContent = state.testOffsetY + ' px';
        renderAll();
      });

      var endDrag = function (ev) {
        if (!ui.drag) return;
        ui.drag = null;
        els.displayCanvas.style.cursor = state.testImage && state.testImage.img ? 'grab' : 'default';
        if (els.displayCanvas.hasPointerCapture && els.displayCanvas.hasPointerCapture(ev.pointerId)) {
          els.displayCanvas.releasePointerCapture(ev.pointerId);
        }
      };
      els.displayCanvas.addEventListener('pointerup', endDrag);
      els.displayCanvas.addEventListener('pointercancel', endDrag);
    }

    if (els.downloadBtn) {
      els.downloadBtn.addEventListener('click', function () {
        if (!(state.testImage && state.testImage.img)) return;
        var filename = buildDownloadFilename();
        R.exportJpgBlob(sourceCanvas, state.jpgQuality).then(function (blob) {
          var url = URL.createObjectURL(blob);
          var a = document.createElement('a');
          a.href = url;
          a.download = filename;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          setTimeout(function () {
            URL.revokeObjectURL(url);
          }, 1000);
        });
      });
    }

    if (els.copyAiPromptBtn && els.aiPromptText) {
      els.copyAiPromptBtn.addEventListener('click', function () {
        copyText(els.aiPromptText.textContent.trim()).then(function () {
          if (els.promptCopyFeedback) {
            els.promptCopyFeedback.textContent = 'Copied AI prompt to clipboard!';
            setTimeout(function () {
              els.promptCopyFeedback.textContent = '';
            }, 3000);
          }
        });
      });
    }
  }

  function cacheElements() {
    els.brandLogoImg = $('brand-logo-img');
    els.photoPreviewWrap = $('photo-preview-wrap');
    els.photoPreviewCanvas = $('photo-preview-canvas');
    els.marqueeBezel = $('marquee-bezel');
    els.displayCanvas = $('display-canvas');
    els.actualCanvas = $('actual-canvas');
    els.checksList = $('checks-list');
    els.downloadBtn = $('download-btn');
    els.fileSizeBadge = $('file-size-badge');
    els.filenamePreview = $('filename-preview');
    els.jpgQuality = $('jpg-quality');
    els.jpgQualityVal = $('jpg-quality-val');
    els.testDropzone = $('test-dropzone');
    els.testFileInput = $('test-file-input');
    els.testImageControls = $('test-image-controls');
    els.testImageMeta = $('test-image-meta');
    els.testRemoveBtn = $('test-remove-btn');
    els.testFit = $('test-fit');
    els.testBgColor = $('test-bg-color');
    els.testZoomWrap = $('test-zoom-wrap');
    els.testZoom = $('test-zoom');
    els.testZoomVal = $('test-zoom-val');
    els.testOffsetX = $('test-offset-x');
    els.testOffsetXVal = $('test-offset-x-val');
    els.testOffsetY = $('test-offset-y');
    els.testOffsetYVal = $('test-offset-y-val');
    els.testCenterBtn = $('test-center-btn');
    els.aiPromptText = $('ai-prompt-text');
    els.copyAiPromptBtn = $('copy-ai-prompt-btn');
    els.promptCopyFeedback = $('prompt-copy-feedback');
    els.testerPaybeeLink = $('tester-paybee-link');
  }

  function init() {
    cacheElements();
    var logoSticker = P.getStickerById('stinger-bee');
    if (els.brandLogoImg && logoSticker) {
      els.brandLogoImg.src = logoSticker.src;
    }
    if (els.testerPaybeeLink && Cfg.paybeeUrl) {
      els.testerPaybeeLink.href = Cfg.paybeeUrl;
    }
    bindEvents();
    R.loadMarqueePhoto('preview');
    syncControlsFromState();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
