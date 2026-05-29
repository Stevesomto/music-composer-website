# Michael Uzomah — Sacred Music Composer Website

## Project Structure

```
uzomah-website/
│
├── index.html              ← Main HTML (all 3 pages)
├── README.md               ← This file
│
├── css/
│   └── style.css           ← All styling + responsive breakpoints
│
├── js/
│   └── main.js             ← Navigation, filters, audio, downloads
│
├── images/
│   └── composer-photo.jpg  ← ADD Michael's photo here (see below)
│
└── audio/
    ├── missa-brevis.mp3
    ├── ave-maria.mp3
    ├── panis-angelicus.mp3
    ├── psalm-23.mp3
    ├── come-lord-jesus.mp3
    ├── salve-regina.mp3
    ├── alleluia-risen.mp3
    └── mass-holy-spirit.mp3
```

---

## How to Add the Composer's Photo

### Hero Background Photo (Home Page)
1. Save Michael's photo as: `images/composer-photo.jpg`
2. Best dimensions: **1400 × 1800px** (portrait orientation)
3. The photo will appear behind his name with a dark navy overlay
4. The overlay is controlled in `css/style.css` under `.hero-overlay`
   — adjust the opacity values if you want the photo more/less visible

### About Page Photo
- Uses the same file: `images/composer-photo.jpg`
- Displayed as a side-panel portrait on desktop, full-width on mobile
- If no photo is found, initials "MU" are shown as a fallback

### Using a Different Photo for Each Section
To use separate photos:
1. Save a second image as `images/composer-portrait.jpg`
2. In `index.html`, find the About page `<img>` tag and change its `src`:
   ```html
   <img src="images/composer-portrait.jpg" alt="Michael Uzomah" ...>
   ```

---

## How to Add Real PDF Scores

1. Create a `/scores/` folder inside the project
2. Add your PDF files (e.g. `scores/missa-brevis.pdf`)
3. In `index.html`, find the PDF download button for that composition:
   ```html
   <a class="comp-btn comp-btn-pdf" href="#" onclick="fakeDownload(...)">
   ```
4. Replace `href="#"` with the real path:
   ```html
   <a class="comp-btn comp-btn-pdf" href="scores/missa-brevis.pdf" download>
   ```
5. Remove the `onclick="fakeDownload(...)"` attribute

---

## How to Add Real Audio Files

1. Place MP3 files in the `/audio/` folder
2. The `<source src="audio/filename.mp3">` tags in `index.html`
   are already pointing to the right paths
3. Similarly, update `href="audio/filename.mp3"` on the download links
4. No other changes needed — the player will work automatically

---

## Adding New Compositions

Copy this block into the `#compsGrid` div in `index.html`:

```html
<div class="comp-card" data-cat="CATEGORY">
  <!-- Categories: mass | marian | eucharistic | psalm | seasonal -->
  <div class="comp-card-top">
    <div class="comp-number" aria-hidden="true">09</div>
    <div class="comp-category">Your Category</div>
    <h3>Title of Composition</h3>
    <div class="comp-sub">Voice parts · Accompaniment</div>
  </div>
  <div class="comp-card-body">
    <div class="comp-meta">
      <span>♪ SATB</span><span>⏱ ~5 min</span><span>📄 4 pages</span>
    </div>
    <p class="comp-desc">Description of the piece.</p>
    <div class="comp-actions">
      <a class="comp-btn comp-btn-pdf" href="scores/your-file.pdf" download>⬇ PDF Score</a>
      <button class="comp-btn comp-btn-audio" onclick="toggleAudio(this,'audioN')">▶ Listen</button>
    </div>
  </div>
  <div class="audio-strip" id="audioN">
    <audio controls><source src="audio/your-file.mp3" type="audio/mpeg" /></audio>
    <a href="audio/your-file.mp3" download class="audio-dl">⬇ Download</a>
  </div>
</div>
```
Replace `audioN` with a unique ID (e.g. `audio9`).

---

## Responsive Breakpoints

| Breakpoint    | Width       | Layout changes                              |
|---------------|-------------|---------------------------------------------|
| Desktop       | > 1024px    | 3-column grids, side-by-side About hero     |
| Tablet        | ≤ 1024px    | 2-column grids, About hero stacked          |
| Mobile Large  | ≤ 768px     | 1-column, hamburger menu, hero adapts       |
| Mobile Small  | ≤ 480px     | Buttons stack, timeline simplified          |
| Very Small    | ≤ 360px     | Extra compact adjustments                   |

---

## Contact Email

Update the email address in two places in `index.html`:
1. Nav contact button: `href="mailto:michael@uzomahmusic.org"`
2. About page contact band: `href="mailto:michael@uzomahmusic.org"`

---

## Deployment

This is a static website — no server required.

- **GitHub Pages**: Push the folder, enable Pages in repo settings
- **Netlify**: Drag and drop the folder at netlify.com
- **cPanel / Hosting**: Upload all files via FTP to `public_html/`
- **Local**: Open `index.html` directly in any browser
# music-composer-website
