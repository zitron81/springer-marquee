/**
 * Springer Elementary Marquee Maker - Presets, Fonts, Swatches, and Built-in Stickers
 * All assets are self-contained (zero external image URLs) so canvas export never taints.
 */
(function (global) {
  'use strict';

  var WIDTH = 256;
  var HEIGHT = 96;

  var FONTS = [
    {
      id: 'baloo',
      group: 'Cute & Playful',
      label: 'Baloo 2 Chubby (Bubble Bold)',
      css: '"Baloo 2", "Fredoka", "Arial Rounded MT Bold", sans-serif',
      weight: '800'
    },
    {
      id: 'dynapuff',
      group: 'Cute & Playful',
      label: 'DynaPuff (Puffy Bouncy)',
      css: '"DynaPuff", "Fredoka", "Comic Sans MS", cursive',
      weight: '700'
    },
    {
      id: 'chewy',
      group: 'Cute & Playful',
      label: 'Chewy (Chunky Marker)',
      css: '"Chewy", "Comic Sans MS", cursive',
      weight: '400'
    },
    {
      id: 'luckiest',
      group: 'Cute & Playful',
      label: 'Luckiest Guy (Cartoon Pop)',
      css: '"Luckiest Guy", Impact, cursive',
      weight: '400'
    },
    {
      id: 'bubblegum',
      group: 'Cute & Playful',
      label: 'Bubblegum Sans (Cute Rounded)',
      css: '"Bubblegum Sans", "Comic Sans MS", cursive',
      weight: '400'
    },
    {
      id: 'fredoka',
      group: 'Cute & Playful',
      label: 'Fredoka Bold (Friendly Rounded)',
      css: '"Fredoka", "Trebuchet MS", "Arial Rounded MT Bold", sans-serif',
      weight: '700'
    },
    {
      id: 'pacifico',
      group: 'Cute & Playful',
      label: 'Pacifico (Festive Script)',
      css: '"Pacifico", "Brush Script MT", cursive',
      weight: '400'
    },
    {
      id: 'patrick-hand',
      group: 'Cute & Playful',
      slim: true,
      label: 'Patrick Hand (Cute Slim Marker)',
      css: '"Patrick Hand", "Comic Sans MS", cursive',
      weight: '400'
    },
    {
      id: 'fredoka-slim',
      group: 'Cute & Playful',
      slim: true,
      label: 'Fredoka Regular (Slim Rounded)',
      css: '"Fredoka", "Trebuchet MS", Arial, sans-serif',
      weight: '400'
    },
    {
      id: 'montserrat',
      group: 'Bold & Impact',
      label: 'Montserrat Bold (Clean)',
      css: '"Montserrat", "Arial Black", "Segoe UI", sans-serif',
      weight: '800'
    },
    {
      id: 'anton',
      group: 'Bold & Impact',
      label: 'Anton (Tall Impact)',
      css: '"Anton", Impact, "Arial Black", sans-serif',
      weight: '400'
    },
    {
      id: 'oswald',
      group: 'Bold & Impact',
      label: 'Oswald Bold (Condensed)',
      css: '"Oswald", "Arial Narrow", Impact, sans-serif',
      weight: '700'
    },
    {
      id: 'system-bold',
      group: 'Bold & Impact',
      label: 'Classic Block (Offline Safe)',
      css: '"Arial Black", Impact, system-ui, sans-serif',
      weight: '900'
    },
    {
      id: 'oswald-slim',
      group: 'Slim & Clean',
      slim: true,
      label: 'Oswald Slim (Narrow)',
      css: '"Oswald", "Arial Narrow", Arial, sans-serif',
      weight: '400'
    },
    {
      id: 'barlow-slim',
      group: 'Slim & Clean',
      slim: true,
      label: 'Barlow Condensed (Slim Modern)',
      css: '"Barlow Condensed", "Arial Narrow", Arial, sans-serif',
      weight: '500'
    },
    {
      id: 'roboto-slim',
      group: 'Slim & Clean',
      slim: true,
      label: 'Roboto Condensed (Slim Sans)',
      css: '"Roboto Condensed", "Arial Narrow", Arial, sans-serif',
      weight: '400'
    },
    {
      id: 'montserrat-med',
      group: 'Slim & Clean',
      slim: true,
      label: 'Montserrat Medium (Clean)',
      css: '"Montserrat", "Segoe UI", Arial, sans-serif',
      weight: '500'
    },
    {
      id: 'space-mono',
      group: 'Slim & Clean',
      slim: true,
      label: 'Space Mono (Slim Dates/URLs)',
      css: '"Space Mono", Consolas, monospace',
      weight: '400'
    },
    {
      id: 'system-slim',
      group: 'Slim & Clean',
      slim: true,
      label: 'Clean Sans Slim (Offline Safe)',
      css: '"Segoe UI", "Helvetica Neue", Arial, sans-serif',
      weight: '400'
    }
  ];

  var SWATCHES = [
    { name: 'Crisp White', hex: '#ffffff' },
    { name: 'Stinger Gold', hex: '#ffd60a' },
    { name: 'Sky Blue', hex: '#38bdf8' },
    { name: 'Bright Mint', hex: '#34d399' },
    { name: 'Bright Orange', hex: '#fb923c' },
    { name: 'Coral Pink', hex: '#ff4d8d' },
    { name: 'Springer Green', hex: '#15803d' },
    { name: 'Royal Blue', hex: '#2563eb' },
    { name: 'Dark Green', hex: '#0b4f26' },
    { name: 'Deep Navy', hex: '#120d31' },
    { name: 'Dark Charcoal', hex: '#111827' },
    { name: 'Pure Black', hex: '#000000' }
  ];

  function encodeSvg(svg) {
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.trim());
  }

  var BUILTIN_STICKERS = [
    {
      id: 'stinger-bee',
      name: 'Stinger Logo',
      defaultSize: 48,
      src: encodeSvg(
        global.SPRINGER_STINGER_SVG ||
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><circle cx="32" cy="32" r="28" fill="#ffd60a"/></svg>'
      )
    },
    {
      id: 'balloon',
      name: 'Balloon',
      defaultSize: 44,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 80">' +
          '<path d="M32 52 C28 60, 36 68, 30 78" fill="none" stroke="#334155" stroke-width="3" stroke-linecap="round"/>' +
          '<ellipse cx="32" cy="28" rx="22" ry="26" fill="#ff4d8d" stroke="#1e293b" stroke-width="2.5"/>' +
          '<polygon points="32,52 26,58 38,58" fill="#ff4d8d" stroke="#1e293b" stroke-width="1.8" stroke-linejoin="round"/>' +
          '<ellipse cx="23" cy="19" rx="5" ry="9" transform="rotate(-22 23 19)" fill="#ffd1e3" opacity="0.9"/>' +
        '</svg>'
      )
    },
    {
      id: 'cake',
      name: 'Birthday Cake',
      defaultSize: 44,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<rect x="29" y="10" width="6" height="14" rx="2" fill="#22d3ee" stroke="#1e293b" stroke-width="1.8"/>' +
          '<path d="M32 2 C36 6, 36 11, 32 12 C28 11, 28 6, 32 2 Z" fill="#ffd60a" stroke="#92400e" stroke-width="1.5"/>' +
          '<rect x="12" y="24" width="40" height="15" rx="4" fill="#ff4d8d" stroke="#1e293b" stroke-width="2.2"/>' +
          '<rect x="8" y="38" width="48" height="20" rx="5" fill="#ffd60a" stroke="#1e293b" stroke-width="2.2"/>' +
          '<path d="M12 31 Q18 36 24 31 T36 31 T48 31" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>' +
        '</svg>'
      )
    },
    {
      id: 'star',
      name: 'Gold Star',
      defaultSize: 40,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<polygon points="32,4 40,22 60,24 45,37 49,57 32,47 15,57 19,37 4,24 24,22" fill="#ffd60a" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>' +
        '</svg>'
      )
    },
    {
      id: 'confetti',
      name: 'Confetti Burst',
      defaultSize: 44,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<polygon points="10,54 22,22 42,42" fill="#ffd60a" stroke="#1e293b" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<circle cx="44" cy="18" r="5" fill="#ff4d8d" stroke="#1e293b" stroke-width="1.5"/>' +
          '<circle cx="54" cy="34" r="4.5" fill="#22d3ee" stroke="#1e293b" stroke-width="1.5"/>' +
          '<circle cx="28" cy="12" r="4.5" fill="#84cc16" stroke="#1e293b" stroke-width="1.5"/>' +
          '<rect x="47" y="45" width="9" height="9" rx="2" transform="rotate(20 51 49)" fill="#ff8c00" stroke="#1e293b" stroke-width="1.5"/>' +
          '<rect x="16" y="14" width="8" height="8" rx="2" transform="rotate(-15 20 18)" fill="#ffffff" stroke="#1e293b" stroke-width="1.5"/>' +
        '</svg>'
      )
    },
    {
      id: 'heart',
      name: 'Heart',
      defaultSize: 38,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<path d="M32 56 C14 43 6 31 6 20 C6 11 13 6 21 6 C26 6 30 9 32 13 C34 9 38 6 43 6 C51 6 58 11 58 20 C58 31 50 43 32 56 Z" fill="#ff4d8d" stroke="#1e293b" stroke-width="3" stroke-linejoin="round"/>' +
        '</svg>'
      )
    },
    {
      id: 'trophy',
      name: 'Trophy',
      defaultSize: 42,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<path d="M18 10 H46 V26 C46 35 40 42 32 42 C24 42 18 35 18 26 Z" fill="#ffd60a" stroke="#1e293b" stroke-width="2.5"/>' +
          '<path d="M18 14 H10 C10 24 14 28 18 28" fill="none" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>' +
          '<path d="M46 14 H54 C54 24 50 28 46 28" fill="none" stroke="#92400e" stroke-width="4" stroke-linecap="round"/>' +
          '<rect x="28" y="42" width="8" height="10" fill="#ffd60a" stroke="#1e293b" stroke-width="2"/>' +
          '<rect x="20" y="52" width="24" height="6" rx="2" fill="#334155" stroke="#1e293b" stroke-width="2"/>' +
        '</svg>'
      )
    },
    {
      id: 'grad-cap',
      name: 'Grad Cap',
      defaultSize: 44,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<polygon points="32,12 6,25 32,38 58,25" fill="#1e293b" stroke="#ffd60a" stroke-width="2.5" stroke-linejoin="round"/>' +
          '<path d="M16 31 V44 C16 49 23 53 32 53 C41 53 48 49 48 44 V31" fill="#334155" stroke="#ffd60a" stroke-width="2.2" stroke-linejoin="round"/>' +
          '<line x1="52" y1="28" x2="52" y2="46" stroke="#ffd60a" stroke-width="3" stroke-linecap="round"/>' +
          '<circle cx="52" cy="48" r="4" fill="#ffd60a"/>' +
        '</svg>'
      )
    },
    {
      id: 'apple',
      name: 'Teacher Apple',
      defaultSize: 42,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<path d="M32 16 C32 10 36 6 41 6" fill="none" stroke="#78350f" stroke-width="3.2" stroke-linecap="round"/>' +
          '<path d="M33 14 C39 8 47 9 49 15 C43 18 37 17 33 14 Z" fill="#22c55e" stroke="#14532d" stroke-width="1.8"/>' +
          '<path d="M32 20 C24 15 12 19 12 33 C12 46 21 56 28 56 C30 56 31 54 32 54 C33 54 34 56 36 56 C43 56 52 46 52 33 C52 19 40 15 32 20 Z" fill="#ef4444" stroke="#7f1d1d" stroke-width="2.4"/>' +
          '<ellipse cx="22" cy="29" rx="3.5" ry="7" transform="rotate(-18 22 29)" fill="#fecaca" opacity="0.85"/>' +
        '</svg>'
      )
    },
    {
      id: 'soccer',
      name: 'Sports Ball',
      defaultSize: 40,
      src: encodeSvg(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">' +
          '<circle cx="32" cy="32" r="25" fill="#ffffff" stroke="#0f172a" stroke-width="3"/>' +
          '<polygon points="32,20 42,27 38,39 26,39 22,27" fill="#0f172a"/>' +
          '<polygon points="32,7 40,12 37,16 27,16 24,12" fill="#0f172a"/>' +
          '<polygon points="56,28 52,37 47,34 48,25 53,23" fill="#0f172a"/>' +
          '<polygon points="8,28 12,37 17,34 16,25 11,23" fill="#0f172a"/>' +
          '<polygon points="20,54 27,48 37,48 44,54 32,57" fill="#0f172a"/>' +
        '</svg>'
      )
    }
  ];

  var PRESETS = [
    {
      id: 'springer-stingers',
      name: 'Springer Stingers',
      tagline: 'School green + gold & Stinger bee',
      previewColors: ['#0b4f26', '#ffd60a', '#ffffff'],
      config: {
        bgStyle: 'solid',
        bgColor: '#0b4f26',
        bgColor2: '#052e16',
        bgGradDir: 'horizontal',
        motif: 'border',
        motifColor: '#ffd60a',
        fontId: 'montserrat',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'SPRINGER PTA', size: 15, color: '#ffd60a', offsetX: 18, offsetY: 0, rotation: 0 },
          { text: 'GO STINGERS!', size: 23, color: '#ffffff', offsetX: 18, offsetY: 0, rotation: 0 },
          { text: 'BEE KIND & SAFE', size: 14, color: '#ffd60a', offsetX: 18, offsetY: 0, rotation: 0 }
        ],
        starterSticker: { stickerId: 'stinger-bee', x: 24, y: 48, size: 36, rotation: 0, layer: 'front' }
      }
    },
    {
      id: 'milestones-paybee',
      name: 'Milestones + PayBee QR',
      tagline: 'Chubby playful fonts + PayBee QR code',
      previewColors: ['#ffffff', '#be123c', '#ffd60a', '#1e3a8a'],
      config: {
        bgStyle: 'solid',
        bgColor: '#ffffff',
        bgColor2: '#f8fafc',
        bgGradDir: 'horizontal',
        motif: 'top-bar',
        motifColor: '#ffd60a',
        fontId: 'baloo',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'Submit your', fontId: 'chewy', size: 16, color: '#1e3a8a', offsetX: -43, offsetY: 0, rotation: 0 },
          { text: 'Milestones', fontId: 'baloo', size: 25, color: '#be123c', offsetX: -43, offsetY: 0, rotation: 0 },
          { text: 'TODAY!', fontId: 'dynapuff', size: 22, color: '#1e3a8a', offsetX: -43, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null,
        starterQr: {
          url: 'https://paybee.io/quickpay.html?handle=springerpta#optionList',
          uppercase: false,
          scaleMode: 'auto',
          quietZoneMode: 'auto',
          ecc: 'L',
          snap: 'right'
        }
      }
    },
    {
      id: 'stinger-gold',
      name: 'Sunny Stinger Gold',
      tagline: 'Bright gold gradient + dark text',
      previewColors: ['#ffe033', '#f59e0b', '#111827'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#ffe033',
        bgColor2: '#f59e0b',
        bgGradDir: 'horizontal',
        motif: 'top-bar',
        motifColor: '#0b4f26',
        fontId: 'montserrat',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'SPRINGER PTA', size: 15, color: '#0b4f26', offsetX: -18, offsetY: 0, rotation: 0 },
          { text: 'GO STINGERS!', size: 23, color: '#111827', offsetX: -18, offsetY: 0, rotation: 0 },
          { text: 'MEETING TONIGHT 6PM', size: 14, color: '#0b4f26', offsetX: -18, offsetY: 0, rotation: 0 }
        ],
        starterSticker: { stickerId: 'stinger-bee', x: 232, y: 48, size: 36, rotation: 0, layer: 'front' }
      }
    },
    {
      id: 'sunny-birthday',
      name: 'Sunny Birthday',
      tagline: 'Bright sunshine yellow-to-pink + confetti',
      previewColors: ['#fef08a', '#fbcfe8', '#be123c'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#fef08a',
        bgColor2: '#fbcfe8',
        bgGradDir: 'horizontal',
        motif: 'confetti',
        motifColor: '#be123c',
        fontId: 'fredoka',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'HAPPY BIRTHDAY', size: 17, color: '#be123c', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'MAYA!', size: 32, color: '#111827', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'HAVE A GREAT DAY!', size: 14, color: '#0f766e', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: { stickerId: 'balloon', x: 26, y: 48, size: 42, rotation: -10, layer: 'front' }
      }
    },
    {
      id: 'bright-sky-event',
      name: 'Bright Sky Event',
      tagline: 'Daylight sky gradient + navy banner',
      previewColors: ['#e0f2fe', '#38bdf8', '#0f172a'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#e0f2fe',
        bgColor2: '#38bdf8',
        bgGradDir: 'vertical',
        motif: 'top-bar',
        motifColor: '#0f172a',
        fontId: 'oswald',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'BOOK FAIR THIS WEEK', size: 23, color: '#0f172a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'MON - FRI  |  8AM - 3PM', size: 16, color: '#1e3a8a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: '', size: 14, color: '#0f172a', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'clean-white',
      name: 'Clean White Notice',
      tagline: 'Crisp white card + Springer green',
      previewColors: ['#ffffff', '#156136', '#111827'],
      config: {
        bgStyle: 'solid',
        bgColor: '#ffffff',
        bgColor2: '#f1f5f9',
        bgGradDir: 'horizontal',
        motif: 'border',
        motifColor: '#156136',
        fontId: 'montserrat',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'WALK TO SCHOOL DAY', size: 19, color: '#0b4f26', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'FRIDAY 8:00 AM', size: 22, color: '#111827', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'FRONT GATE', size: 14, color: '#15803d', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'birthday-party',
      name: 'Birthday Spotlight',
      tagline: 'Deep indigo-to-purple glow',
      previewColors: ['#1e1b4b', '#6b21a8', '#ffd60a'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#1e1b4b',
        bgColor2: '#6b21a8',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'fredoka',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'HAPPY BIRTHDAY', size: 17, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'MAYA!', size: 30, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'HAVE A GREAT DAY!', size: 14, color: '#ff4d8d', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: { stickerId: 'balloon', x: 24, y: 50, size: 42, rotation: -6, layer: 'front' }
      }
    },
    {
      id: 'birthday-confetti',
      name: 'Birthday Confetti',
      tagline: 'Dark slate + crisp LED confetti',
      previewColors: ['#111827', '#22d3ee', '#ffd60a'],
      config: {
        bgStyle: 'solid',
        bgColor: '#111827',
        bgColor2: '#0b4f26',
        bgGradDir: 'horizontal',
        motif: 'confetti',
        motifColor: '#ffd60a',
        fontId: 'montserrat',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'HAPPY 8TH', size: 18, color: '#22d3ee', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'BIRTHDAY LEO!', size: 24, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: '', size: 14, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'high-visibility',
      name: 'Traffic High-Contrast',
      tagline: 'Pure black + bright yellow',
      previewColors: ['#000000', '#ffe600', '#ffffff'],
      config: {
        bgStyle: 'solid',
        bgColor: '#000000',
        bgColor2: '#111827',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffe600',
        fontId: 'anton',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'NO SCHOOL FRIDAY', size: 26, color: '#ffe600', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'ENJOY THE WEEKEND!', size: 18, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: '', size: 14, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'qr-walkup',
      name: 'QR Code + Short Link',
      tagline: 'Pixel-locked 3×3 QR + walk-up text',
      previewColors: ['#0b4f26', '#ffffff', '#ffd60a'],
      config: {
        bgStyle: 'solid',
        bgColor: '#0b4f26',
        bgColor2: '#052e16',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'montserrat',
        align: 'center',
        textOutline: false,
        autoFit: true,
        lines: [
          { text: 'SCAN AT PICKUP', size: 14, color: '#ffd60a', offsetX: -46, offsetY: 0, rotation: 0 },
          { text: 'PTA SIGN-UP', size: 21, color: '#ffffff', offsetX: -46, offsetY: 0, rotation: 0 },
          { text: 'SPRINGERPTA.ORG', size: 14, color: '#ffd60a', offsetX: -46, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null,
        starterQr: {
          url: 'https://springerpta.org',
          uppercase: true,
          scaleMode: 'auto',
          quietZoneMode: 'auto',
          ecc: 'L',
          snap: 'right'
        }
      }
    },
    {
      id: 'art-midnight-fireworks',
      name: 'Midnight Fireworks (Art)',
      tagline: 'Fireworks, gold glitter & cupcake',
      previewColors: ['#0b132b', '#ffd60a', '#ec4899'],
      config: {
        artId: 'midnight-fireworks',
        bgStyle: 'gradient',
        bgColor: '#0b132b',
        bgColor2: '#1e1b4b',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'luckiest',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Happy Birthday', fontId: 'pacifico', size: 17, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'MAYA!', fontId: 'luckiest', size: 30, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'TURNS 8  •  12/22', fontId: 'fredoka', size: 14, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'art-pastel-party',
      name: 'Sweet Pastel Party (Art)',
      tagline: 'Balloons, bunting & birthday cake',
      previewColors: ['#fef9e7', '#ec4899', '#6d28d9'],
      config: {
        artId: 'pastel-party',
        bgStyle: 'gradient',
        bgColor: '#fef9e7',
        bgColor2: '#fde68a',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#a855f7',
        fontId: 'baloo',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Happy Birthday', fontId: 'pacifico', size: 17, color: '#5b21b6', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'LEO!', fontId: 'baloo', size: 30, color: '#be185d', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'TURNS 10  •  12/7', fontId: 'fredoka', size: 14, color: '#5b21b6', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'art-neon-confetti',
      name: 'Neon Confetti (Art)',
      tagline: 'Glowing purple + party balloons',
      previewColors: ['#312e81', '#22d3ee', '#ffd60a'],
      config: {
        artId: 'neon-confetti',
        bgStyle: 'gradient',
        bgColor: '#1e1b4b',
        bgColor2: '#581c87',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'chewy',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Hip Hip Hooray!', fontId: 'pacifico', size: 16, color: '#22d3ee', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'ZOE TURNS 10!', fontId: 'chewy', size: 26, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'DOUBLE DIGITS!', fontId: 'fredoka', size: 14, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'art-gold-achievement',
      name: 'Gold Star Congrats (Art)',
      tagline: 'Royal navy + grad cap & trophy',
      previewColors: ['#0f172a', '#1e3a8a', '#ffd60a'],
      config: {
        artId: 'gold-achievement',
        bgStyle: 'gradient',
        bgColor: '#0f172a',
        bgColor2: '#1e3a8a',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'luckiest',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Way To Go', fontId: 'pacifico', size: 16, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: '5TH GRADE!', fontId: 'luckiest', size: 27, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'SO PROUD OF YOU!', fontId: 'fredoka', size: 14, color: '#38bdf8', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'art-teacher-appreciation',
      name: 'Thank a Teacher (Art)',
      tagline: 'Warm cream + glossy apple & hearts',
      previewColors: ['#fef3c7', '#e11d48', '#15803d'],
      config: {
        artId: 'teacher-appreciation',
        bgStyle: 'gradient',
        bgColor: '#fffbeb',
        bgColor2: '#fde68a',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#e11d48',
        fontId: 'baloo',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Thank You', fontId: 'pacifico', size: 17, color: '#be123c', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'MS. GARCIA!', fontId: 'baloo', size: 27, color: '#111827', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'BEST TEACHER EVER!', fontId: 'fredoka', size: 14, color: '#0b4f26', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    },
    {
      id: 'art-springer-spirit',
      name: 'Springer Spirit (Art)',
      tagline: 'Forest green + stadium gold stars',
      previewColors: ['#0b4f26', '#15803d', '#ffd60a'],
      config: {
        artId: 'springer-spirit',
        bgStyle: 'gradient',
        bgColor: '#0b4f26',
        bgColor2: '#15803d',
        bgGradDir: 'horizontal',
        motif: 'none',
        motifColor: '#ffd60a',
        fontId: 'montserrat',
        align: 'center',
        textOutline: true,
        autoFit: true,
        lines: [
          { text: 'Go Springer', fontId: 'pacifico', size: 17, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'STINGERS!', fontId: 'montserrat', size: 28, color: '#ffffff', offsetX: 0, offsetY: 0, rotation: 0 },
          { text: 'WE LOVE OUR SCHOOL', fontId: 'fredoka', size: 14, color: '#ffd60a', offsetX: 0, offsetY: 0, rotation: 0 }
        ],
        starterSticker: null
      }
    }
  ];

  var ILLUSTRATED_BACKGROUNDS = [
    { id: 'midnight-fireworks', name: 'Midnight Fireworks', artId: 'midnight-fireworks' },
    { id: 'pastel-party', name: 'Sweet Pastel Party', artId: 'pastel-party' },
    { id: 'neon-confetti', name: 'Neon Confetti', artId: 'neon-confetti' },
    { id: 'gold-achievement', name: 'Gold Star Congrats', artId: 'gold-achievement' },
    { id: 'teacher-appreciation', name: 'Thank a Teacher', artId: 'teacher-appreciation' },
    { id: 'springer-spirit', name: 'Springer Spirit', artId: 'springer-spirit' }
  ];

  var MILESTONE_THEMES = [
    {
      id: 'midnight-fireworks',
      name: 'Midnight Fireworks',
      occasion: 'Birthday',
      tagline: 'Fireworks, gold glitter & cupcake',
      previewColors: ['#0b132b', '#ffd60a', '#ec4899'],
      config: {
        artId: 'midnight-fireworks',
        samplePortraitId: 'kid-1',
        bgStyle: 'gradient',
        bgColor: '#0b132b',
        bgColor2: '#1e1b4b',
        bgGradDir: 'horizontal',
        motif: 'sparkles',
        motifColor: '#ffd60a',
        fontId: 'luckiest',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#ffd60a',
        stickerId: 'cake',
        lines: [
          {
            text: 'Happy Birthday',
            fontId: 'pacifico',
            size: 18,
            color: '#ffffff',
            outlineColor: '#be185d',
            ribbon: { fill: '#f59e0b', stroke: '#fde68a' }
          },
          {
            text: 'MAYA!',
            fontId: 'luckiest',
            size: 31,
            color: '#ffffff',
            outlineColor: '#be185d'
          },
          {
            text: 'TURNS 8  •  12/22',
            fontId: 'fredoka',
            size: 14,
            color: '#ffd60a',
            outlineColor: '#0f172a'
          }
        ]
      }
    },
    {
      id: 'pastel-party',
      name: 'Sweet Pastel Party',
      occasion: 'Birthday',
      tagline: 'Balloons, bunting & birthday cake',
      previewColors: ['#fef9e7', '#ec4899', '#6d28d9'],
      config: {
        artId: 'pastel-party',
        samplePortraitId: 'kid-2',
        bgStyle: 'gradient',
        bgColor: '#fef9e7',
        bgColor2: '#fde68a',
        bgGradDir: 'horizontal',
        motif: 'confetti',
        motifColor: '#a855f7',
        fontId: 'baloo',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#a855f7',
        stickerId: 'balloon',
        lines: [
          {
            text: 'Happy Birthday',
            fontId: 'pacifico',
            size: 18,
            color: '#5b21b6',
            outlineColor: '#ffffff'
          },
          {
            text: 'LEO!',
            fontId: 'baloo',
            size: 30,
            color: '#ffffff',
            outlineColor: '#9d174d',
            ribbon: { fill: '#ec4899', stroke: '#fbcfe8' }
          },
          {
            text: 'TURNS 10  •  12/7',
            fontId: 'fredoka',
            size: 14,
            color: '#5b21b6',
            outlineColor: '#ffffff',
            ribbon: { fill: '#ffffff', stroke: '#f472b6' }
          }
        ]
      }
    },
    {
      id: 'neon-confetti',
      name: 'Neon Confetti',
      occasion: 'Milestone Age',
      tagline: 'Glowing purple + party balloons',
      previewColors: ['#312e81', '#22d3ee', '#ffd60a'],
      config: {
        artId: 'neon-confetti',
        bgStyle: 'gradient',
        bgColor: '#1e1b4b',
        bgColor2: '#581c87',
        bgGradDir: 'horizontal',
        motif: 'confetti',
        motifColor: '#ffd60a',
        fontId: 'chewy',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#22d3ee',
        stickerId: 'confetti',
        lines: [
          {
            text: 'Hip Hip Hooray!',
            fontId: 'pacifico',
            size: 17,
            color: '#22d3ee',
            outlineColor: '#0f172a'
          },
          {
            text: 'ZOE TURNS 10!',
            fontId: 'chewy',
            size: 27,
            color: '#ffd60a',
            outlineColor: '#1e1b4b'
          },
          {
            text: 'DOUBLE DIGITS!',
            fontId: 'fredoka',
            size: 14,
            color: '#ffffff',
            outlineColor: '#db2777'
          }
        ]
      }
    },
    {
      id: 'gold-congrats',
      name: 'Gold Star Congrats',
      occasion: 'Achievement / Grad',
      tagline: 'Royal navy + grad cap & trophy',
      previewColors: ['#0f172a', '#1e3a8a', '#ffd60a'],
      config: {
        artId: 'gold-achievement',
        bgStyle: 'gradient',
        bgColor: '#0f172a',
        bgColor2: '#1e3a8a',
        bgGradDir: 'horizontal',
        motif: 'sparkles',
        motifColor: '#ffd60a',
        fontId: 'luckiest',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#ffd60a',
        stickerId: 'grad-cap',
        lines: [
          {
            text: 'Way To Go',
            fontId: 'pacifico',
            size: 17,
            color: '#ffd60a',
            outlineColor: '#0f172a'
          },
          {
            text: '5TH GRADE!',
            fontId: 'luckiest',
            size: 28,
            color: '#ffffff',
            outlineColor: '#1e3a8a'
          },
          {
            text: 'SO PROUD OF YOU!',
            fontId: 'fredoka',
            size: 14,
            color: '#38bdf8',
            outlineColor: '#0f172a'
          }
        ]
      }
    },
    {
      id: 'teacher-love',
      name: 'Thank a Teacher',
      occasion: 'Appreciation',
      tagline: 'Warm cream + glossy apple & hearts',
      previewColors: ['#fef3c7', '#e11d48', '#15803d'],
      config: {
        artId: 'teacher-appreciation',
        bgStyle: 'gradient',
        bgColor: '#fffbeb',
        bgColor2: '#fde68a',
        bgGradDir: 'horizontal',
        motif: 'hearts',
        motifColor: '#e11d48',
        fontId: 'baloo',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#e11d48',
        stickerId: 'apple',
        lines: [
          {
            text: 'Thank You',
            fontId: 'pacifico',
            size: 18,
            color: '#be123c',
            outlineColor: '#ffffff'
          },
          {
            text: 'MS. GARCIA!',
            fontId: 'baloo',
            size: 28,
            color: '#111827',
            outlineColor: '#ffffff'
          },
          {
            text: 'BEST TEACHER EVER!',
            fontId: 'fredoka',
            size: 14,
            color: '#0b4f26',
            outlineColor: '#ffffff'
          }
        ]
      }
    },
    {
      id: 'stinger-pride',
      name: 'Springer Spirit',
      occasion: 'School Spirit',
      tagline: 'Forest green + stadium gold stars',
      previewColors: ['#0b4f26', '#15803d', '#ffd60a'],
      config: {
        artId: 'springer-spirit',
        bgStyle: 'gradient',
        bgColor: '#0b4f26',
        bgColor2: '#15803d',
        bgGradDir: 'horizontal',
        motif: 'border',
        motifColor: '#ffd60a',
        fontId: 'montserrat',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#ffd60a',
        stickerId: 'stinger-bee',
        lines: [
          {
            text: 'Go Springer',
            fontId: 'pacifico',
            size: 18,
            color: '#ffd60a',
            outlineColor: '#052e16'
          },
          {
            text: 'STINGERS!',
            fontId: 'montserrat',
            size: 29,
            color: '#ffffff',
            outlineColor: '#052e16'
          },
          {
            text: 'WE LOVE OUR SCHOOL',
            fontId: 'fredoka',
            size: 14,
            color: '#ffd60a',
            outlineColor: '#052e16'
          }
        ]
      }
    },
    {
      id: 'team-champs',
      name: 'Team Shoutout',
      occasion: 'Sports / Club',
      tagline: 'Bold stadium blue + sports ball',
      previewColors: ['#0c4a6e', '#0284c7', '#ffd60a'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#0c4a6e',
        bgColor2: '#0284c7',
        bgGradDir: 'horizontal',
        motif: 'top-bar',
        motifColor: '#ffd60a',
        fontId: 'anton',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#ffd60a',
        stickerId: 'soccer',
        lines: [
          { text: 'GO SPRINGER', fontId: 'fredoka', size: 16, color: '#ffd60a', outlineColor: '#0c4a6e' },
          { text: 'SOCCER STARS!', fontId: 'anton', size: 27, color: '#ffffff', outlineColor: '#0c4a6e' },
          { text: 'GREAT SEASON TEAM!', fontId: 'fredoka', size: 14, color: '#fef08a', outlineColor: '#0c4a6e' }
        ]
      }
    },
    {
      id: 'sweet-hearts',
      name: 'Sweet Shoutout',
      occasion: 'Family / Friend',
      tagline: 'Berry celebration + corner hearts',
      previewColors: ['#4c0519', '#9d174d', '#fbcfe8'],
      config: {
        bgStyle: 'gradient',
        bgColor: '#4c0519',
        bgColor2: '#9d174d',
        bgGradDir: 'horizontal',
        motif: 'hearts',
        motifColor: '#fbcfe8',
        fontId: 'bubblegum',
        textOutline: true,
        textStyle: 'sticker',
        photoBorder: '#ffd60a',
        stickerId: 'heart',
        lines: [
          { text: 'We Are So Proud', fontId: 'pacifico', size: 17, color: '#fbcfe8', outlineColor: '#4c0519' },
          { text: 'OF YOU, SAM!', fontId: 'bubblegum', size: 27, color: '#ffffff', outlineColor: '#4c0519' },
          { text: 'LOVE, MOM & DAD', fontId: 'fredoka', size: 14, color: '#ffd60a', outlineColor: '#4c0519' }
        ]
      }
    }
  ];

  global.MarqueePresets = {
    WIDTH: WIDTH,
    HEIGHT: HEIGHT,
    FONTS: FONTS,
    SWATCHES: SWATCHES,
    BUILTIN_STICKERS: BUILTIN_STICKERS,
    PRESETS: PRESETS,
    MILESTONE_THEMES: MILESTONE_THEMES,
    ILLUSTRATED_BACKGROUNDS: ILLUSTRATED_BACKGROUNDS,
    getFontById: function (id) {
      for (var i = 0; i < FONTS.length; i++) {
        if (FONTS[i].id === id) return FONTS[i];
      }
      return FONTS[0];
    },
    getPresetById: function (id) {
      for (var i = 0; i < PRESETS.length; i++) {
        if (PRESETS[i].id === id) return PRESETS[i];
      }
      return PRESETS[0];
    },
    getMilestoneThemeById: function (id) {
      for (var i = 0; i < MILESTONE_THEMES.length; i++) {
        if (MILESTONE_THEMES[i].id === id) return MILESTONE_THEMES[i];
      }
      return MILESTONE_THEMES[0];
    },
    getStickerById: function (id) {
      for (var i = 0; i < BUILTIN_STICKERS.length; i++) {
        if (BUILTIN_STICKERS[i].id === id) return BUILTIN_STICKERS[i];
      }
      return null;
    }
  };
})(window);
