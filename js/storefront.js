/**
 * Springer Elementary Marquee Milestones - Parent Storefront & Mobile-First Builder
 */
(function (global) {
  'use strict';

  var P = global.MarqueePresets;
  var R = global.MarqueeRenderer;
  var A = global.MarqueeAnalyzer;
  var Proj = global.MarqueeProject;
  var Cfg = global.MarqueeConfig || {};

  var HANDOFF_KEY = 'springer_marquee_handoff_v1';
  var SHOWCASE_IDS = [
    'midnight-fireworks',
    'pastel-party',
    'neon-confetti',
    'gold-congrats',
    'teacher-love',
    'stinger-pride'
  ];

  var sourceCanvas = document.createElement('canvas');
  sourceCanvas.width = P.WIDTH;
  sourceCanvas.height = P.HEIGHT;
  var sourceCtx = sourceCanvas.getContext('2d');

  var highResCanvas = document.createElement('canvas');
  highResCanvas.width = P.WIDTH * R.SCALE;
  highResCanvas.height = P.HEIGHT * R.SCALE;

  var state = {
    appMode: 'create',
    themeId: 'midnight-fireworks',
    artId: 'midnight-fireworks',
    previewMode: 'photo',
    bgStyle: 'gradient',
    bgColor: '#0b132b',
    bgColor2: '#1e1b4b',
    bgGradDir: 'horizontal',
    motif: 'sparkles',
    motifColor: '#ffd60a',
    fontId: 'luckiest',
    align: 'center',
    textOutline: true,
    textStyle: 'sticker',
    autoFit: true,
    lines: [
      {
        text: 'Happy Birthday',
        fontId: 'pacifico',
        size: 18,
        color: '#ffffff',
        outlineColor: '#be185d',
        ribbon: { fill: '#f59e0b', stroke: '#fde68a' },
        offsetX: 0,
        offsetY: 0,
        rotation: 0
      },
      {
        text: 'MAYA!',
        fontId: 'luckiest',
        size: 31,
        color: '#ffffff',
        outlineColor: '#be185d',
        ribbon: null,
        offsetX: 0,
        offsetY: 0,
        rotation: 0
      },
      {
        text: 'TURNS 8  •  12/22',
        fontId: 'fredoka',
        size: 14,
        color: '#ffd60a',
        outlineColor: '#0f172a',
        ribbon: null,
        offsetX: 0,
        offsetY: 0,
        rotation: 0
      }
    ],
    bgImage: null,
    bgFit: 'cover',
    bgZoom: 1,
    bgUnlockAspect: false,
    bgScaleX: 1,
    bgScaleY: 1,
    bgOffsetX: 0,
    bgOffsetY: 0,
    bgScrim: 0,
    overlays: [],
    photoSlot: {
      img: null,
      dataUrl: '',
      side: 'left',
      shape: 'circle',
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      borderColor: '#ffd60a',
      borderWidth: 3
    },
    decoMode: 'none', // 'sticker' | 'photo' | 'none'
    stickerId: 'cake',
    stickerSide: 'left',
    displayDate: '', // YYYY-MM-DD
    jpgQuality: 0.95
  };

  var ui = {
    hasEditedText: false,
    userPickedSticker: false,
    stickerImageCache: {},
    sizeTimer: null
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

  function loadImageFromSrc(src) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () {
        resolve(img);
      };
      img.onerror = function () {
        reject(new Error('Could not load image.'));
      };
      img.src = src;
    });
  }

  function getStickerImage(stickerId) {
    if (ui.stickerImageCache[stickerId]) {
      return Promise.resolve(ui.stickerImageCache[stickerId]);
    }
    var def = P.getStickerById(stickerId);
    if (!def) return Promise.resolve(null);
    return loadImageFromSrc(def.src).then(function (img) {
      ui.stickerImageCache[stickerId] = { def: def, img: img };
      return ui.stickerImageCache[stickerId];
    });
  }

  function ensureFontLoaded(fontId) {
    if (!document.fonts || !document.fonts.load) return;
    var fontObj = P.getFontById(fontId);
    if (!fontObj) return;
    document.fonts.load((fontObj.weight || '700') + ' 24px ' + fontObj.css).then(function () {
      renderAll();
    });
  }

  function formatDisplayDateMmDdYyyy(isoDate) {
    if (!isoDate || !/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return '';
    var parts = isoDate.split('-');
    return parts[1] + '/' + parts[2] + '/' + parts[0];
  }

  function slugify(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 28);
  }

  function buildDownloadFilename() {
    var namePart = slugify(state.lines[1].text || state.lines[0].text) || 'milestone';
    var prefix = state.displayDate && /^\d{4}-\d{2}-\d{2}$/.test(state.displayDate) ? state.displayDate + '-' : '';
    return prefix + namePart + '-256x96.jpg';
  }

  function buildShareFilename() {
    var base = buildDownloadFilename().replace(/-256x96\.jpg$/, '');
    return base + '-marquee-preview.png';
  }

  function buildPaybeeMessage() {
    var parts = [];
    for (var i = 0; i < state.lines.length; i++) {
      var t = (state.lines[i].text || '').trim();
      if (t) parts.push(t);
    }
    var msgText = parts.join(' - ') || 'Marquee Milestone';
    var suffix = ' (Slide JPG: ' + buildDownloadFilename() + ')';
    var maxBody = Math.max(20, 140 - suffix.length);
    if (msgText.length > maxBody) {
      msgText = msgText.slice(0, maxBody - 1).trim() + '…';
    }
    var full = msgText + suffix;
    return full.slice(0, 140);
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
        else reject(new Error('Copy command blocked'));
      } catch (err) {
        reject(err);
      }
    });
  }

  function showFeedback(el, message) {
    if (!el) return;
    el.textContent = message;
    clearTimeout(el._timer);
    el._timer = setTimeout(function () {
      el.textContent = '';
    }, 3500);
  }

  function syncLayoutForDecoration() {
    var hasPhoto = state.decoMode === 'photo' && state.photoSlot && state.photoSlot.img;
    var hasSticker = state.decoMode === 'sticker' && Boolean(state.stickerId);

    // Offset text away from sticker side; photoSlot safe-zone is computed natively by renderer.js
    var textOffsetX = 0;
    if (hasSticker) {
      textOffsetX = state.stickerSide === 'right' ? -24 : 24;
    }
    for (var i = 0; i < state.lines.length; i++) {
      state.lines[i].offsetX = textOffsetX;
    }

    if (hasPhoto || !hasSticker) {
      state.overlays = [];
      return Promise.resolve();
    }

    return getStickerImage(state.stickerId).then(function (entry) {
      if (!entry) {
        state.overlays = [];
        return;
      }
      if (state.decoMode !== 'sticker' || state.stickerId !== entry.def.id) return;
      state.overlays = [
        {
          id: 'ms-sticker',
          kind: 'image',
          name: entry.def.name,
          src: entry.def.src,
          img: entry.img,
          x: state.stickerSide === 'right' ? 228 : 28,
          y: 48,
          size: Math.min(44, entry.def.defaultSize || 42),
          rotation: 0,
          layer: 'front'
        }
      ];
    });
  }

  function buildRenderState() {
    var activePhoto = state.decoMode === 'photo' && state.photoSlot && state.photoSlot.img ? state.photoSlot : null;
    return {
      appMode: 'create',
      artId: state.artId || null,
      previewMode: state.previewMode,
      bgStyle: state.bgStyle,
      bgColor: state.bgColor,
      bgColor2: state.bgColor2,
      bgGradDir: state.bgGradDir,
      motif: state.motif,
      motifColor: state.motifColor,
      fontId: state.fontId,
      align: 'center',
      textOutline: state.textOutline,
      textStyle: state.textStyle || 'sticker',
      autoFit: true,
      lines: state.lines,
      bgImage: null,
      bgFit: 'cover',
      bgZoom: 1,
      bgUnlockAspect: false,
      bgScaleX: 1,
      bgScaleY: 1,
      bgOffsetX: 0,
      bgOffsetY: 0,
      bgScrim: 0,
      overlays: activePhoto ? [] : state.overlays,
      stickerSide: state.stickerSide,
      photoSlot: activePhoto
    };
  }

  function updateReadabilityBadge(renderState, metrics) {
    if (!els.readabilityBadge || !A) return;
    var analyzeState = renderState.artId
      ? Object.assign({}, renderState, { bgImage: { img: true }, bgScrim: 0.5 })
      : renderState;
    var checks = A.analyze(analyzeState, metrics);
    var firstError = null;
    var firstWarn = null;
    for (var i = 0; i < checks.length; i++) {
      if (checks[i].level === 'error' && !firstError) firstError = checks[i];
      else if (checks[i].level === 'warn' && !firstWarn) firstWarn = checks[i];
    }

    els.readabilityBadge.className = 'status-pill-friendly';
    if (firstError) {
      els.readabilityBadge.classList.add('is-error');
      els.readabilityBadge.textContent = firstError.title + ' — try shortening a line';
    } else if (firstWarn) {
      els.readabilityBadge.classList.add('is-warn');
      els.readabilityBadge.textContent = firstWarn.title + ' — ' + firstWarn.detail;
    } else {
      els.readabilityBadge.textContent = 'Looking sharp & easy to read on the sign!';
    }
  }

  function updateCheckoutMeta() {
    var filename = buildDownloadFilename();
    var paybeeMsg = buildPaybeeMessage();
    var mmddyyyy = formatDisplayDateMmDdYyyy(state.displayDate);

    if (els.downloadFilenamePreview) els.downloadFilenamePreview.textContent = filename;
    if (els.paybeeMsgPreview) els.paybeeMsgPreview.textContent = paybeeMsg;
    if (els.paybeeDatePreview) {
      els.paybeeDatePreview.textContent = mmddyyyy || 'Pick a date in Step 2';
    }

    var email = Cfg.volunteerEmail || 'marquee@springerpta.org';
    var subject = 'Marquee Milestone Slide - ' + (mmddyyyy || 'Date TBD') + ' - ' + (state.lines[1].text || state.lines[0].text || 'Slide');
    var bodyLines = [
      'Hi Springer PTA Marquee Team,',
      '',
      'I donated ' + (Cfg.priceLabel || '$20') + ' on PayBee for a Marquee Milestone slide.',
      'Requested display date: ' + (mmddyyyy || '[Enter date]'),
      'Slide message: ' + paybeeMsg,
      '',
      '*** I have attached my 256x96 JPG slide: ' + filename + ' ***',
      '',
      'PayBee receipt / buyer email: [Your PayBee email or confirmation #]'
    ];
    if (els.emailPtaBtn) {
      els.emailPtaBtn.href =
        'mailto:' +
        encodeURIComponent(email) +
        '?subject=' +
        encodeURIComponent(subject) +
        '&body=' +
        encodeURIComponent(bodyLines.join('\n'));
    }
    els._emailDetailsText = 'To: ' + email + '\nSubject: ' + subject + '\n\n' + bodyLines.join('\n');
  }

  function scheduleSizeEstimate() {
    if (!els.downloadSizeBadge) return;
    clearTimeout(ui.sizeTimer);
    ui.sizeTimer = setTimeout(function () {
      R.exportJpgBlob(sourceCanvas, state.jpgQuality)
        .then(function (blob) {
          var kb = Math.max(1, Math.round(blob.size / 1024));
          els.downloadSizeBadge.textContent = '~' + kb + ' KB';
        })
        .catch(function () {
          els.downloadSizeBadge.textContent = '256×96 JPG';
        });
    }, 150);
  }

  function renderAll() {
    var renderState = buildRenderState();
    var metrics = R.renderHighResSlide(highResCanvas, renderState);
    R.downsampleToSource(highResCanvas, sourceCanvas);

    var isPhotoMode = state.previewMode === 'photo';
    if (els.photoPreviewWrap) els.photoPreviewWrap.hidden = !isPhotoMode;
    if (els.flatBezelWrap) els.flatBezelWrap.hidden = isPhotoMode;

    if (isPhotoMode && els.photoPreviewCanvas) {
      R.renderPhotoMockup(els.photoPreviewCanvas, sourceCanvas, 'preview');
    } else if (els.displayCanvas) {
      R.renderDisplay(els.displayCanvas, sourceCanvas, renderState, {}, metrics);
    }

    if (els.actualCanvas) {
      var actx = els.actualCanvas.getContext('2d');
      actx.clearRect(0, 0, P.WIDTH, P.HEIGHT);
      actx.drawImage(sourceCanvas, 0, 0);
    }

    updateReadabilityBadge(renderState, metrics);
    updateCheckoutMeta();
    scheduleSizeEstimate();
  }

  function applyTheme(themeId, forceSampleText) {
    var theme = P.getMilestoneThemeById(themeId);
    if (!theme) return;
    var c = theme.config;

    state.themeId = theme.id;
    state.artId = c.artId || null;
    state.bgStyle = c.bgStyle;
    state.bgColor = c.bgColor;
    state.bgColor2 = c.bgColor2;
    state.bgGradDir = c.bgGradDir;
    state.motif = c.motif;
    state.motifColor = c.motifColor;
    state.fontId = c.fontId;
    state.textOutline = Boolean(c.textOutline);
    state.textStyle = c.textStyle || 'sticker';
    state.photoSlot.borderColor = c.photoBorder || '#ffd60a';
    state.stickerId = c.stickerId || 'balloon';

    if (state.decoMode !== 'photo' && !ui.userPickedSticker) {
      state.decoMode = c.artId ? 'none' : 'sticker';
    }

    var keepUserText = ui.hasEditedText && !forceSampleText;
    for (var i = 0; i < 3; i++) {
      var tplLine = c.lines[i] || { text: '', size: 15, color: '#ffffff' };
      state.lines[i].fontId = tplLine.fontId || c.fontId;
      state.lines[i].size = tplLine.size;
      state.lines[i].color = tplLine.color;
      state.lines[i].outlineColor = tplLine.outlineColor || '';
      state.lines[i].ribbon = tplLine.ribbon || null;
      if (!keepUserText) {
        state.lines[i].text = tplLine.text;
      }
    }

    if (forceSampleText) {
      ui.hasEditedText = false;
    }

    ensureFontLoaded(state.fontId);
    for (var f = 0; f < state.lines.length; f++) {
      if (state.lines[f].fontId) ensureFontLoaded(state.lines[f].fontId);
    }
    syncControlsFromState();

    Promise.all([
      syncLayoutForDecoration(),
      state.artId ? R.loadMilestoneArt(state.artId) : Promise.resolve(null)
    ]).then(renderAll);
  }

  function syncControlsFromState() {
    if (els.lineInput1) els.lineInput1.value = state.lines[0].text;
    if (els.lineInput2) els.lineInput2.value = state.lines[1].text;
    if (els.lineInput3) els.lineInput3.value = state.lines[2].text;

    var themeButtons = document.querySelectorAll('#theme-grid .theme-btn');
    for (var i = 0; i < themeButtons.length; i++) {
      var active = themeButtons[i].getAttribute('data-theme-id') === state.themeId;
      themeButtons[i].classList.toggle('is-active', active);
      themeButtons[i].setAttribute('aria-pressed', active ? 'true' : 'false');
    }

    var stickerButtons = document.querySelectorAll('#sticker-grid .sticker-pick-btn');
    for (var j = 0; j < stickerButtons.length; j++) {
      var sActive = stickerButtons[j].getAttribute('data-sticker-id') === state.stickerId;
      stickerButtons[j].classList.toggle('is-active', sActive);
      stickerButtons[j].setAttribute('aria-pressed', sActive ? 'true' : 'false');
    }

    var decoButtons = document.querySelectorAll('[data-deco-mode]');
    for (var d = 0; d < decoButtons.length; d++) {
      var dActive = decoButtons[d].getAttribute('data-deco-mode') === state.decoMode;
      decoButtons[d].classList.toggle('is-active', dActive);
      decoButtons[d].setAttribute('aria-pressed', dActive ? 'true' : 'false');
    }

    if (els.decoStickerPanel) els.decoStickerPanel.hidden = state.decoMode !== 'sticker';
    if (els.decoPhotoPanel) els.decoPhotoPanel.hidden = state.decoMode !== 'photo';

    var sSideButtons = document.querySelectorAll('[data-sticker-side]');
    for (var ss = 0; ss < sSideButtons.length; ss++) {
      var ssActive = sSideButtons[ss].getAttribute('data-sticker-side') === state.stickerSide;
      sSideButtons[ss].classList.toggle('is-active', ssActive);
      sSideButtons[ss].setAttribute('aria-pressed', ssActive ? 'true' : 'false');
    }

    var hasPhoto = Boolean(state.photoSlot && state.photoSlot.img);
    if (els.photoControlsBox) els.photoControlsBox.hidden = !hasPhoto;
    if (els.photoRemoveBtn) els.photoRemoveBtn.hidden = !hasPhoto;
    if (els.photoUploadLabel) {
      els.photoUploadLabel.textContent = hasPhoto ? 'Change Photo' : "Choose Child's Photo";
    }

    var pSideButtons = document.querySelectorAll('[data-photo-side]');
    for (var ps = 0; ps < pSideButtons.length; ps++) {
      var psActive = pSideButtons[ps].getAttribute('data-photo-side') === state.photoSlot.side;
      pSideButtons[ps].classList.toggle('is-active', psActive);
      pSideButtons[ps].setAttribute('aria-pressed', psActive ? 'true' : 'false');
    }

    var pShapeButtons = document.querySelectorAll('[data-photo-shape]');
    for (var sh = 0; sh < pShapeButtons.length; sh++) {
      var shActive = pShapeButtons[sh].getAttribute('data-photo-shape') === state.photoSlot.shape;
      pShapeButtons[sh].classList.toggle('is-active', shActive);
      pShapeButtons[sh].setAttribute('aria-pressed', shActive ? 'true' : 'false');
    }

    if (els.photoZoomRange) els.photoZoomRange.value = String(state.photoSlot.zoom);
    if (els.photoZoomVal) els.photoZoomVal.textContent = Number(state.photoSlot.zoom).toFixed(1) + '×';
  }

  function renderShowcaseGallery() {
    if (!els.showcaseGrid) return;
    if (!els.showcaseGrid.children.length) {
      var html = '';
      for (var i = 0; i < SHOWCASE_IDS.length; i++) {
        var theme = P.getMilestoneThemeById(SHOWCASE_IDS[i]);
        if (!theme) continue;
        html +=
          '<button type="button" class="showcase-card" role="listitem" data-showcase-id="' +
          escapeHtml(theme.id) +
          '">' +
          '<div class="showcase-photo-frame">' +
          '<canvas class="showcase-canvas" width="1024" height="384" data-showcase-canvas="' +
          escapeHtml(theme.id) +
          '"></canvas>' +
          '</div>' +
          '<div class="showcase-meta">' +
          '<strong>' +
          escapeHtml(theme.name) +
          '</strong>' +
          '<span class="showcase-tag">' +
          escapeHtml(theme.occasion) +
          '</span>' +
          '</div>' +
          '</button>';
      }
      els.showcaseGrid.innerHTML = html;
    }

    // Render crisp 1024x384 illustrated showcase cards (with cartoon kid photo examples on birthdays)
    SHOWCASE_IDS.forEach(function (id) {
      var theme = P.getMilestoneThemeById(id);
      var canvas = els.showcaseGrid.querySelector('[data-showcase-canvas="' + id + '"]');
      if (!theme || !canvas) return;
      var c = theme.config;
      ensureFontLoaded(c.fontId);
      for (var f = 0; f < c.lines.length; f++) {
        if (c.lines[f].fontId) ensureFontLoaded(c.lines[f].fontId);
      }

      Promise.all([
        c.artId ? R.loadMilestoneArt(c.artId) : Promise.resolve(null),
        c.samplePortraitId ? R.loadSamplePortrait(c.samplePortraitId) : Promise.resolve(null),
        !c.artId ? getStickerImage(c.stickerId) : Promise.resolve(null)
      ]).then(function (results) {
        var bgArtImg = results[0];
        var portraitImg = results[1];
        var stickerEntry = results[2];

        var overlays = stickerEntry
          ? [
              {
                id: 'sc-' + id,
                kind: 'image',
                name: stickerEntry.def.name,
                src: stickerEntry.def.src,
                img: stickerEntry.img,
                x: 28,
                y: 48,
                size: 40,
                rotation: 0,
                layer: 'front'
              }
            ]
          : [];

        var photoSlot = portraitImg
          ? {
              img: portraitImg,
              side: 'left',
              shape: 'circle',
              zoom: 1,
              offsetX: 0,
              offsetY: 0,
              borderColor: c.photoBorder || '#ffd60a',
              borderWidth: 3
            }
          : null;

        var sampleState = {
          appMode: 'create',
          artId: c.artId || null,
          previewMode: 'pixel',
          bgStyle: c.bgStyle,
          bgColor: c.bgColor,
          bgColor2: c.bgColor2,
          bgGradDir: c.bgGradDir,
          motif: c.motif,
          motifColor: c.motifColor,
          fontId: c.fontId,
          align: 'center',
          textOutline: Boolean(c.textOutline),
          textStyle: c.textStyle || 'sticker',
          autoFit: true,
          lines: c.lines.map(function (ln) {
            return {
              text: ln.text,
              fontId: ln.fontId || c.fontId,
              size: ln.size,
              color: ln.color,
              outlineColor: ln.outlineColor || '',
              ribbon: ln.ribbon || null,
              offsetX: stickerEntry ? 22 : 0,
              offsetY: 0,
              rotation: 0
            };
          }),
          overlays: overlays,
          stickerSide: 'left',
          photoSlot: photoSlot
        };

        R.renderHighResSlide(canvas, sampleState, { bgArtImg: bgArtImg });
      });
    });
  }

  function populateThemeGrid() {
    if (!els.themeGrid) return;
    var themes = P.MILESTONE_THEMES || [];
    var html = '';
    for (var i = 0; i < themes.length; i++) {
      var t = themes[i];
      var dots = '';
      for (var c = 0; c < t.previewColors.length; c++) {
        dots += '<span class="theme-dot" style="background:' + escapeHtml(t.previewColors[c]) + '"></span>';
      }
      html +=
        '<button type="button" class="theme-btn" data-theme-id="' +
        escapeHtml(t.id) +
        '" aria-pressed="false">' +
        '<span class="theme-dots">' +
        dots +
        '</span>' +
        '<span class="theme-name">' +
        escapeHtml(t.name) +
        '</span>' +
        '<span class="theme-occasion">' +
        escapeHtml(t.occasion) +
        '</span>' +
        '</button>';
    }
    els.themeGrid.innerHTML = html;
  }

  function populateStickerGrid() {
    if (!els.stickerGrid) return;
    var stickers = P.BUILTIN_STICKERS || [];
    var html = '';
    for (var i = 0; i < stickers.length; i++) {
      var s = stickers[i];
      html +=
        '<button type="button" class="sticker-pick-btn" data-sticker-id="' +
        escapeHtml(s.id) +
        '" aria-pressed="false">' +
        '<img src="' +
        escapeHtml(s.src) +
        '" alt="">' +
        '<span>' +
        escapeHtml(s.name) +
        '</span>' +
        '</button>';
    }
    els.stickerGrid.innerHTML = html;
  }

  function handlePhotoUpload(file) {
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      var dataUrl = String(reader.result || '');
      loadImageFromSrc(dataUrl)
        .then(function (img) {
          state.photoSlot.img = img;
          state.photoSlot.dataUrl = dataUrl;
          state.photoSlot.zoom = 1;
          state.photoSlot.offsetX = 0;
          state.photoSlot.offsetY = 0;
          state.decoMode = 'photo';
          syncControlsFromState();
          syncLayoutForDecoration().then(renderAll);
        })
        .catch(function () {
          showFeedback(els.step1Feedback, 'Could not read that photo file. Please try another JPG or PNG.');
        });
    };
    reader.readAsDataURL(file);
  }

  function downloadBlob(blob, filename) {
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
  }

  function openInStudio() {
    if (!Proj) {
      window.location.href = 'studio.html';
      return;
    }

    var studioOverlays = state.overlays.slice();
    var studioLines = state.lines.map(function (ln) {
      return {
        text: ln.text,
        fontId: ln.fontId || state.fontId,
        size: ln.size,
        color: ln.color,
        offsetX: ln.offsetX,
        offsetY: ln.offsetY,
        rotation: 0
      };
    });

    if (state.decoMode === 'photo' && state.photoSlot && state.photoSlot.img) {
      var framedUrl = R.renderFramedPhotoDataUrl(state.photoSlot);
      if (framedUrl) {
        var isRight = state.photoSlot.side === 'right';
        studioOverlays = [
          {
            kind: 'image',
            name: 'Framed Photo',
            src: framedUrl,
            x: isRight ? 208 : 48,
            y: 48,
            size: 76,
            rotation: 0,
            layer: 'front'
          }
        ];
        var shift = isRight ? -43 : 43;
        for (var i = 0; i < studioLines.length; i++) {
          studioLines[i].offsetX = shift;
        }
      }
    }

    var artStore = global.SPRINGER_MILESTONE_ART;
    var bgDataUrl =
      state.artId && artStore && artStore.backgrounds && artStore.backgrounds[state.artId]
        ? artStore.backgrounds[state.artId]
        : null;

    var payload = Proj.serializeProject({
      presetId: null,
      previewMode: state.previewMode === 'photo' ? 'led' : state.previewMode,
      bgStyle: state.bgStyle,
      bgColor: state.bgColor,
      bgColor2: state.bgColor2,
      bgGradDir: state.bgGradDir,
      motif: state.motif,
      motifColor: state.motifColor,
      fontId: state.fontId,
      align: 'center',
      textOutline: state.textOutline,
      autoFit: true,
      lines: studioLines,
      bgImage: bgDataUrl ? { name: state.artId + '.jpg', dataUrl: bgDataUrl } : null,
      bgScrim: 0,
      overlays: studioOverlays,
      jpgQuality: state.jpgQuality
    });

    try {
      sessionStorage.setItem(HANDOFF_KEY, JSON.stringify(payload));
    } catch (e) {
      // Ignore storage quota errors and still navigate
    }
    window.location.href = 'studio.html';
  }

  function applyConfigUi() {
    if (els.heroPricePill && Cfg.priceLabel) {
      els.heroPricePill.textContent = Cfg.priceLabel + ' Donation';
    }
    if (els.heroLeadTime && Cfg.leadTimeNote) {
      els.heroLeadTime.textContent = Cfg.leadTimeNote;
    }
    if (els.paybeeCtaLink && Cfg.paybeeUrl) {
      els.paybeeCtaLink.href = Cfg.paybeeUrl;
    }
    if (els.ptaPageLink && Cfg.ptaMilestonesPageUrl) {
      els.ptaPageLink.href = Cfg.ptaMilestonesPageUrl;
    }
    if (Cfg.submissionFormUrl) {
      if (els.submitFormBtn) {
        els.submitFormBtn.href = Cfg.submissionFormUrl;
        els.submitFormBtn.hidden = false;
      }
      if (els.emailPtaBtn) els.emailPtaBtn.hidden = true;
      if (els.copyEmailDetailsBtn) els.copyEmailDetailsBtn.hidden = true;
      if (els.step3Description) {
        els.step3Description.textContent =
          'After paying on PayBee, upload the 256×96 JPG you saved in Step 1 using our quick PTA submission form.';
      }
    }
  }

  function bindEvents() {
    // Preview mode toggle
    var modeBtns = document.querySelectorAll('[data-preview-mode]');
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener('click', function () {
        var mode = this.getAttribute('data-preview-mode');
        state.previewMode = mode;
        for (var k = 0; k < modeBtns.length; k++) {
          var active = modeBtns[k] === this;
          modeBtns[k].classList.toggle('is-active', active);
          modeBtns[k].setAttribute('aria-pressed', active ? 'true' : 'false');
        }
        renderAll();
      });
    }

    // Showcase clicks
    if (els.showcaseGrid) {
      els.showcaseGrid.addEventListener('click', function (e) {
        var card = e.target.closest('[data-showcase-id]');
        if (!card) return;
        var id = card.getAttribute('data-showcase-id');
        applyTheme(id, !ui.hasEditedText);
        var builder = $('builder');
        if (builder && builder.scrollIntoView) {
          builder.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      });
    }

    // Theme clicks
    if (els.themeGrid) {
      els.themeGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-theme-id]');
        if (!btn) return;
        applyTheme(btn.getAttribute('data-theme-id'), false);
      });
    }

    // Line text inputs
    [els.lineInput1, els.lineInput2, els.lineInput3].forEach(function (input, idx) {
      if (!input) return;
      input.addEventListener('input', function () {
        ui.hasEditedText = true;
        state.lines[idx].text = input.value;
        renderAll();
      });
    });

    // Display date
    if (els.displayDateInput) {
      els.displayDateInput.addEventListener('change', function () {
        state.displayDate = els.displayDateInput.value || '';
        updateCheckoutMeta();
      });
    }

    // Decoration mode buttons
    var decoBtns = document.querySelectorAll('[data-deco-mode]');
    for (var d = 0; d < decoBtns.length; d++) {
      decoBtns[d].addEventListener('click', function () {
        state.decoMode = this.getAttribute('data-deco-mode');
        ui.userPickedSticker = state.decoMode === 'sticker';
        syncControlsFromState();
        syncLayoutForDecoration().then(renderAll);
      });
    }

    // Sticker side & sticker grid
    var sSideBtns = document.querySelectorAll('[data-sticker-side]');
    for (var ss = 0; ss < sSideBtns.length; ss++) {
      sSideBtns[ss].addEventListener('click', function () {
        state.stickerSide = this.getAttribute('data-sticker-side');
        syncControlsFromState();
        syncLayoutForDecoration().then(renderAll);
      });
    }

    if (els.stickerGrid) {
      els.stickerGrid.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-sticker-id]');
        if (!btn) return;
        state.stickerId = btn.getAttribute('data-sticker-id');
        state.decoMode = 'sticker';
        ui.userPickedSticker = true;
        syncControlsFromState();
        syncLayoutForDecoration().then(renderAll);
      });
    }

    // Photo controls
    if (els.photoFileInput) {
      els.photoFileInput.addEventListener('change', function () {
        if (this.files && this.files[0]) {
          handlePhotoUpload(this.files[0]);
          this.value = '';
        }
      });
    }

    if (els.photoRemoveBtn) {
      els.photoRemoveBtn.addEventListener('click', function () {
        state.photoSlot.img = null;
        state.photoSlot.dataUrl = '';
        state.decoMode = 'sticker';
        syncControlsFromState();
        syncLayoutForDecoration().then(renderAll);
      });
    }

    var pSideBtns = document.querySelectorAll('[data-photo-side]');
    for (var ps = 0; ps < pSideBtns.length; ps++) {
      pSideBtns[ps].addEventListener('click', function () {
        state.photoSlot.side = this.getAttribute('data-photo-side');
        syncControlsFromState();
        renderAll();
      });
    }

    var pShapeBtns = document.querySelectorAll('[data-photo-shape]');
    for (var sh = 0; sh < pShapeBtns.length; sh++) {
      pShapeBtns[sh].addEventListener('click', function () {
        state.photoSlot.shape = this.getAttribute('data-photo-shape');
        syncControlsFromState();
        renderAll();
      });
    }

    if (els.photoZoomRange) {
      els.photoZoomRange.addEventListener('input', function () {
        state.photoSlot.zoom = clamp(parseFloat(this.value) || 1, 1, 2.6);
        if (els.photoZoomVal) els.photoZoomVal.textContent = state.photoSlot.zoom.toFixed(1) + '×';
        renderAll();
      });
    }

    function nudgePhoto(dx, dy) {
      state.photoSlot.offsetX = clamp(state.photoSlot.offsetX + dx, -60, 60);
      state.photoSlot.offsetY = clamp(state.photoSlot.offsetY + dy, -60, 60);
      renderAll();
    }
    if (els.photoNudgeLeft) els.photoNudgeLeft.addEventListener('click', function () { nudgePhoto(-4, 0); });
    if (els.photoNudgeRight) els.photoNudgeRight.addEventListener('click', function () { nudgePhoto(4, 0); });
    if (els.photoNudgeUp) els.photoNudgeUp.addEventListener('click', function () { nudgePhoto(0, -4); });
    if (els.photoNudgeDown) els.photoNudgeDown.addEventListener('click', function () { nudgePhoto(0, 4); });
    if (els.photoCenterBtn) {
      els.photoCenterBtn.addEventListener('click', function () {
        state.photoSlot.offsetX = 0;
        state.photoSlot.offsetY = 0;
        state.photoSlot.zoom = 1;
        syncControlsFromState();
        renderAll();
      });
    }

    // Studio handoff
    if (els.openInStudioBtn) {
      els.openInStudioBtn.addEventListener('click', openInStudio);
    }

    // Step 1 Download JPG & Share Mockup
    if (els.downloadJpgBtn) {
      els.downloadJpgBtn.addEventListener('click', function () {
        var filename = buildDownloadFilename();
        R.exportJpgBlob(sourceCanvas, state.jpgQuality)
          .then(function (blob) {
            downloadBlob(blob, filename);
            showFeedback(els.step1Feedback, 'Saved ' + filename + '! Now continue to Step 2.');
          })
          .catch(function () {
            showFeedback(els.step1Feedback, 'Could not export JPG. Please try again.');
          });
      });
    }

    if (els.shareMockupBtn) {
      els.shareMockupBtn.addEventListener('click', function () {
        var dateLabel = formatDisplayDateMmDdYyyy(state.displayDate);
        R.exportShareMockupBlob(sourceCanvas, { dateText: dateLabel })
          .then(function (blob) {
            var shareName = buildShareFilename();
            if (navigator.share && typeof File === 'function') {
              var file = new File([blob], shareName, { type: 'image/png' });
              if (!navigator.canShare || navigator.canShare({ files: [file] })) {
                return navigator
                  .share({
                    title: 'Springer Marquee Slide Preview',
                    text: 'Look how our Springer marquee slide looks!',
                    files: [file]
                  })
                  .catch(function (err) {
                    if (err && err.name !== 'AbortError') {
                      downloadBlob(blob, shareName);
                      showFeedback(els.step1Feedback, 'Saved shareable preview card!');
                    }
                  });
              }
            }
            downloadBlob(blob, shareName);
            showFeedback(els.step1Feedback, 'Saved shareable preview card!');
          })
          .catch(function () {
            showFeedback(els.step1Feedback, 'Could not generate preview card.');
          });
      });
    }

    // Step 2 Copy Helpers
    if (els.copyPaybeeMsgBtn) {
      els.copyPaybeeMsgBtn.addEventListener('click', function () {
        copyText(buildPaybeeMessage())
          .then(function () {
            showFeedback(els.step2Feedback, 'Copied PayBee message!');
          })
          .catch(function () {
            showFeedback(els.step2Feedback, 'Select and copy the text above.');
          });
      });
    }

    if (els.copyPaybeeDateBtn) {
      els.copyPaybeeDateBtn.addEventListener('click', function () {
        var dStr = formatDisplayDateMmDdYyyy(state.displayDate);
        if (!dStr) {
          showFeedback(els.step2Feedback, 'Please pick a display date in Step 2 first.');
          return;
        }
        copyText(dStr)
          .then(function () {
            showFeedback(els.step2Feedback, 'Copied date ' + dStr + '!');
          })
          .catch(function () {
            showFeedback(els.step2Feedback, 'Copy ' + dStr + ' manually.');
          });
      });
    }

    // Step 3 Copy Email Details
    if (els.copyEmailDetailsBtn) {
      els.copyEmailDetailsBtn.addEventListener('click', function () {
        copyText(els._emailDetailsText || '')
          .then(function () {
            showFeedback(els.step3Feedback, 'Copied email address, subject & message!');
          })
          .catch(function () {
            showFeedback(els.step3Feedback, 'Email ' + (Cfg.volunteerEmail || 'marquee@springerpta.org'));
          });
      });
    }
  }

  function cacheElements() {
    els.brandLogoImg = $('brand-logo-img');
    els.heroPricePill = $('hero-price-pill');
    els.heroLeadTime = $('hero-lead-time');
    els.showcaseGrid = $('showcase-grid');
    els.photoPreviewWrap = $('photo-preview-wrap');
    els.photoPreviewCanvas = $('photo-preview-canvas');
    els.flatBezelWrap = $('flat-bezel-wrap');
    els.displayCanvas = $('display-canvas');
    els.actualCanvas = $('actual-canvas');
    els.readabilityBadge = $('readability-badge');
    els.openInStudioBtn = $('open-in-studio-btn');
    els.themeGrid = $('theme-grid');
    els.lineInput1 = $('line-input-1');
    els.lineInput2 = $('line-input-2');
    els.lineInput3 = $('line-input-3');
    els.displayDateInput = $('display-date-input');
    els.decoStickerPanel = $('deco-sticker-panel');
    els.decoPhotoPanel = $('deco-photo-panel');
    els.stickerGrid = $('sticker-grid');
    els.photoFileInput = $('photo-file-input');
    els.photoUploadLabel = $('photo-upload-label');
    els.photoRemoveBtn = $('photo-remove-btn');
    els.photoControlsBox = $('photo-controls-box');
    els.photoZoomRange = $('photo-zoom-range');
    els.photoZoomVal = $('photo-zoom-val');
    els.photoNudgeLeft = $('photo-nudge-left');
    els.photoNudgeUp = $('photo-nudge-up');
    els.photoNudgeDown = $('photo-nudge-down');
    els.photoNudgeRight = $('photo-nudge-right');
    els.photoCenterBtn = $('photo-center-btn');
    els.downloadFilenamePreview = $('download-filename-preview');
    els.downloadSizeBadge = $('download-size-badge');
    els.downloadJpgBtn = $('download-jpg-btn');
    els.shareMockupBtn = $('share-mockup-btn');
    els.step1Feedback = $('step1-feedback');
    els.paybeeMsgPreview = $('paybee-msg-preview');
    els.paybeeDatePreview = $('paybee-date-preview');
    els.copyPaybeeMsgBtn = $('copy-paybee-msg-btn');
    els.copyPaybeeDateBtn = $('copy-paybee-date-btn');
    els.step2Feedback = $('step2-feedback');
    els.paybeeCtaLink = $('paybee-cta-link');
    els.ptaPageLink = $('pta-page-link');
    els.step3Description = $('step3-description');
    els.submitFormBtn = $('submit-form-btn');
    els.emailPtaBtn = $('email-pta-btn');
    els.copyEmailDetailsBtn = $('copy-email-details-btn');
    els.step3Feedback = $('step3-feedback');
  }

  function init() {
    cacheElements();
    var logoSticker = P.getStickerById('stinger-bee');
    if (els.brandLogoImg && logoSticker) {
      els.brandLogoImg.src = logoSticker.src;
    }
    applyConfigUi();
    populateThemeGrid();
    populateStickerGrid();
    R.loadMarqueePhoto('preview');
    renderShowcaseGallery();
    bindEvents();
    applyTheme('midnight-fireworks', true);

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(function () {
        renderAll();
        renderShowcaseGallery();
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window);
