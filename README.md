# Springer Elementary Marquee Maker & Milestones Storefront

A zero-backend, 100% browser-based suite for creating, previewing, and testing exact **256 × 96 pixel `.jpg`** slides for the Springer Elementary LED marquee.

## Pages

1. **`index.html` — Milestones (`Milestones`)**
   - Live perspective-warped example gallery showing what a **\$20 milestone slide** looks like directly on the real Springer Elementary marquee photo (no LED grid moiré on small thumbnails).
   - Mobile-first 3-step builder: pick a theme, enter your child's name/message & requested display date, and optionally add a cute sticker or a circular/rounded **framed child photo** (100% local in browser memory).
   - Switchable local preview: **Sign Mock-Up** (3D perspective onto the school building photo), **LED Dots**, or **Crisp View**.
   - Guided 3-step checkout flow: download the cleanly named `256×96` JPG (plus an optional shareable real-sign preview card), copy the pre-formatted PayBee message (`≤ 140` chars) and date (`MM/DD/YYYY`), pay on PayBee, and submit the slide.

2. **`test.html` — Test Your Image (`Test Your Image`)**
   - Dedicated dropzone to preview Canva, ChatGPT, Gemini, or PowerPoint images directly on the real Springer marquee photo or at **256 × 96 LED resolution**, check readability/aspect ratio, crop/zoom/center, and export a compliant JPG.
   - Includes exact **8:3 banner specs** (`1024 × 384` or `2560 × 960`) and a 1-click copyable AI prompt.

3. **`studio.html` — Create Your Slide (`Create Your Slide`)**
   - Full slide editor for power users and volunteers: **Sign Mock-Up**, **LED Dots**, and **Crisp View** local preview modes, drag/rotate/resize text and stickers, custom backgrounds, pixel-locked QR codes, and editable `.marquee.json` project save/load.
   - Users can also click **"Open in Create Your Slide →"** from the storefront to transfer their draft directly into the full editor.

## Configuration (`js/config.js`) & Marquee Photo (`js/marquee-photo.js`)

- Edit [js/config.js](js/config.js) to update PayBee URL, milestone info URL, `submissionFormUrl` (PTA Google Drive / Form upload link), volunteer email, lead-time note, or price label.
- [js/marquee-photo.js](js/marquee-photo.js) embeds the cropped Springer marquee photo assets as inline base64 data URIs (`preview` and `card`) so `<canvas>` export remains untainted even on `file://`.

## Publish Free on GitHub Pages (3 Steps)

1. Push all files in this folder (`index.html`, `test.html`, `studio.html`, `.nojekyll`, `css/`, `js/`, `README.md`) to GitHub.
2. In the GitHub repository, open **Settings → Pages**.
3. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**. Your live link (`https://<username>.github.io/<repo>/`) will be ready in ~1 minute.
