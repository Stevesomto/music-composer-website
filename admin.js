/**
 * ═══════════════════════════════════════════════
 * MICHAEL UZOMAH — ADMIN PANEL
 * File: js/admin.js
 * ═══════════════════════════════════════════════
 *
 * HOW DATA IS STORED:
 * All compositions are saved in the browser's
 * localStorage so they persist between sessions.
 *
 * HOW TO PUBLISH ON VERCEL:
 * After adding compositions here, click the
 * "Get HTML" button on each card to copy the
 * HTML block, then paste it into index.html
 * inside the #compsGrid div, then push to GitHub.
 * Vercel auto-redeploys in ~30 seconds.
 * ═══════════════════════════════════════════════
 */

/* ─── CONFIG ─────────────────────────────────── */
var DEFAULT_PASSWORD = 'admin1234'; // Change this in Settings tab
var STORAGE_KEY      = 'mu_compositions';
var PASS_KEY         = 'mu_admin_pass';

/* ─── STATE ──────────────────────────────────── */
var compositions = [];
var editingIndex = null;
var heroPhotoDataUrl = null;

/* ─── INIT ───────────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  compositions = loadCompositions();
  renderAdminList();
});

/* ═══════════════════════════════
   AUTH
═══════════════════════════════ */
function doLogin() {
  var input = document.getElementById('adminPass').value;
  var stored = localStorage.getItem(PASS_KEY) || DEFAULT_PASSWORD;

  if (input === stored) {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminApp').style.display    = 'flex';
    document.getElementById('loginError').style.display  = 'none';
    document.getElementById('adminPass').value = '';
  } else {
    document.getElementById('loginError').style.display = 'block';
    document.getElementById('adminPass').select();
  }
}

// Allow Enter key on password field
document.getElementById('adminPass').addEventListener('keydown', function (e) {
  if (e.key === 'Enter') doLogin();
});

function doLogout() {
  document.getElementById('adminApp').style.display    = 'none';
  document.getElementById('loginScreen').style.display = 'flex';
  document.getElementById('adminPass').value = '';
}

function changePassword() {
  var np  = document.getElementById('newPass').value.trim();
  var cp  = document.getElementById('confirmPass').value.trim();
  var msg = document.getElementById('passMsg');

  if (!np) {
    showMsg(msg, 'Please enter a new password.', 'red'); return;
  }
  if (np !== cp) {
    showMsg(msg, 'Passwords do not match.', 'red'); return;
  }
  if (np.length < 6) {
    showMsg(msg, 'Password must be at least 6 characters.', 'red'); return;
  }

  localStorage.setItem(PASS_KEY, np);
  document.getElementById('newPass').value    = '';
  document.getElementById('confirmPass').value = '';
  showMsg(msg, '✔ Password updated successfully.', 'green');
}

/* ═══════════════════════════════
   TAB NAVIGATION
═══════════════════════════════ */
function showTab(name) {
  document.querySelectorAll('.admin-tab').forEach(function (t) {
    t.classList.remove('active');
  });
  document.querySelectorAll('.sidebar-link').forEach(function (l) {
    l.classList.remove('active');
  });
  document.getElementById('tab-panel-' + name).classList.add('active');
  document.getElementById('tab-' + name).classList.add('active');
}

/* ═══════════════════════════════
   COMPOSITIONS — CRUD
═══════════════════════════════ */

/** Load from localStorage */
function loadCompositions() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/** Save to localStorage */
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(compositions));
  /* Dispatch storage event so index.html live-reloads if open in another tab */
  try {
    window.dispatchEvent(new StorageEvent('storage', {
      key: STORAGE_KEY,
      newValue: JSON.stringify(compositions),
      storageArea: localStorage
    }));
  } catch(e) {}
}

/** Render the admin list */
function renderAdminList() {
  var list  = document.getElementById('compAdminList');
  var empty = document.getElementById('emptyState');

  list.innerHTML = '';

  if (compositions.length === 0) {
    empty.style.display = 'block';
    return;
  }

  empty.style.display = 'none';

  compositions.forEach(function (comp, i) {
    var row = document.createElement('div');
    row.className = 'comp-admin-row';

    var categoryLabels = {
      mass: 'Mass Ordinary', marian: 'Marian',
      eucharistic: 'Eucharistic', psalm: 'Psalm', seasonal: 'Seasonal'
    };

    var audioTag = comp.audioUrl || comp.audioData
      ? '<span class="file-tag file-tag-audio">♫ Audio</span>' : '';
    var pdfTag = comp.pdfUrl || comp.pdfData
      ? '<span class="file-tag file-tag-pdf">📄 PDF</span>' : '';
    var imgTag = comp.imageData || comp.imageUrl
      ? '<span class="file-tag file-tag-img">🖼 Image</span>' : '';

    var thumbHtml = (comp.imageData || comp.imageUrl)
      ? '<img src="' + (comp.imageData || comp.imageUrl) + '" alt="thumb" />'
      : '<span class="comp-admin-thumb-placeholder">♪</span>';

    row.innerHTML =
      '<div class="comp-admin-thumb">' + thumbHtml + '</div>' +
      '<div class="comp-admin-info">' +
        '<div class="comp-admin-title">' + escHtml(comp.title) + '</div>' +
        '<div class="comp-admin-meta">' +
          '<span class="comp-admin-badge">' + (categoryLabels[comp.category] || comp.category) + '</span>' +
          (comp.voices ? '<span class="comp-admin-voices">' + escHtml(comp.voices) + '</span>' : '') +
        '</div>' +
        '<div class="comp-admin-files" style="margin-top:0.35rem;">' +
          audioTag + pdfTag + imgTag +
        '</div>' +
      '</div>' +
      '<div class="comp-admin-actions">' +
        '<button class="btn-export" onclick="exportComp(' + i + ')">Get HTML</button>' +
        '<button class="btn-edit"   onclick="openEditModal(' + i + ')">Edit</button>' +
        '<button class="btn-delete" onclick="deleteComp(' + i + ')">Delete</button>' +
      '</div>';

    list.appendChild(row);
  });
}

/* ═══════════════════════════════
   MODAL — ADD / EDIT
═══════════════════════════════ */
function openAddModal() {
  editingIndex = null;
  document.getElementById('modalTitle').textContent = 'Add New Composition';
  document.getElementById('compForm').reset();
  document.getElementById('editIndex').value = '';
  document.getElementById('fAudioName').textContent  = 'No file chosen';
  document.getElementById('fPdfName').textContent    = 'No file chosen';
  document.getElementById('fImageName').textContent  = 'No file chosen';
  document.getElementById('fAudioPreview').style.display  = 'none';
  document.getElementById('imagePreviewWrap').style.display = 'none';
  document.getElementById('fPdfPreview').textContent = '';
  openModal();
}

function openEditModal(index) {
  editingIndex = index;
  var comp = compositions[index];
  document.getElementById('modalTitle').textContent = 'Edit Composition';
  document.getElementById('editIndex').value = index;

  document.getElementById('fTitle').value    = comp.title    || '';
  document.getElementById('fCategory').value = comp.category || '';
  document.getElementById('fVoices').value   = comp.voices   || '';
  document.getElementById('fDuration').value = comp.duration || '';
  document.getElementById('fDesc').value     = comp.desc     || '';
  document.getElementById('fDesc2').value    = comp.desc2    || '';
  document.getElementById('fAudioUrl').value = comp.audioUrl || '';
  document.getElementById('fPdfUrl').value   = comp.pdfUrl   || '';

  document.getElementById('fAudioName').textContent = comp.audioData ? '(file stored)' : 'No file chosen';
  document.getElementById('fPdfName').textContent   = comp.pdfData   ? '(file stored)' : 'No file chosen';
  document.getElementById('fImageName').textContent = comp.imageData ? '(image stored)' : 'No file chosen';

  var audioPreview = document.getElementById('fAudioPreview');
  if (comp.audioData || comp.audioUrl) {
    audioPreview.src = comp.audioData || comp.audioUrl;
    audioPreview.style.display = 'block';
  } else {
    audioPreview.style.display = 'none';
  }

  var imgWrap = document.getElementById('imagePreviewWrap');
  if (comp.imageData || comp.imageUrl) {
    document.getElementById('fImagePreview').src = comp.imageData || comp.imageUrl;
    imgWrap.style.display = 'block';
  } else {
    imgWrap.style.display = 'none';
  }

  openModal();
}

function openModal() {
  document.getElementById('modalBackdrop').classList.add('open');
  document.getElementById('compModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modalBackdrop').classList.remove('open');
  document.getElementById('compModal').classList.remove('open');
  document.body.style.overflow = '';
}

function saveComposition(e) {
  e.preventDefault();

  var index = editingIndex !== null ? editingIndex : compositions.length;
  var existing = editingIndex !== null ? compositions[editingIndex] : {};

  var audioFile  = document.getElementById('fAudio').files[0];
  var pdfFile    = document.getElementById('fPdf').files[0];
  var imageFile  = document.getElementById('fImage').files[0];

  var comp = {
    title:    document.getElementById('fTitle').value.trim(),
    category: document.getElementById('fCategory').value,
    voices:   document.getElementById('fVoices').value.trim(),
    duration: document.getElementById('fDuration').value.trim(),
    desc:     document.getElementById('fDesc').value.trim(),
    desc2:    document.getElementById('fDesc2').value.trim(),
    audioUrl: document.getElementById('fAudioUrl').value.trim(),
    pdfUrl:   document.getElementById('fPdfUrl').value.trim(),
    audioData: existing.audioData || null,
    pdfData:   existing.pdfData   || null,
    imageData: existing.imageData || null,
    imageUrl:  existing.imageUrl  || null,
  };

  // Handle file reads in sequence then save
  var reads = [];

  if (audioFile) {
    reads.push(new Promise(function (res) {
      readFile(audioFile, function (data) { comp.audioData = data; res(); });
    }));
  }
  if (pdfFile) {
    reads.push(new Promise(function (res) {
      readFile(pdfFile, function (data) { comp.pdfData = data; res(); });
    }));
  }
  if (imageFile) {
    reads.push(new Promise(function (res) {
      readFile(imageFile, function (data) { comp.imageData = data; res(); });
    }));
  }

  Promise.all(reads).then(function () {
    if (editingIndex !== null) {
      compositions[editingIndex] = comp;
    } else {
      compositions.push(comp);
    }
    saveToStorage();
    renderAdminList();
    closeModal();
    showToast(editingIndex !== null ? '✔ Composition updated! Visible on site.' : '✔ Composition added! Now live on the website.');
    editingIndex = null;
  });
}

function deleteComp(index) {
  if (!confirm('Delete "' + compositions[index].title + '"? This cannot be undone.')) return;
  compositions.splice(index, 1);
  saveToStorage();
  renderAdminList();
  showToast('Composition deleted.');
}

function confirmClearAll() {
  if (!confirm('This will delete ALL compositions from the admin panel. Are you sure?')) return;
  compositions = [];
  saveToStorage();
  renderAdminList();
  showToast('All compositions cleared.');
}

/* ═══════════════════════════════
   FILE INPUT HELPERS
═══════════════════════════════ */
function readFile(file, callback) {
  var reader = new FileReader();
  reader.onload = function (e) { callback(e.target.result); };
  reader.readAsDataURL(file);
}

function handleFileSelect(input, nameId, previewId) {
  var file = input.files[0];
  if (!file) return;
  document.getElementById(nameId).textContent = file.name;

  var preview = document.getElementById(previewId);
  if (!preview) return;

  if (input.accept.includes('audio')) {
    var url = URL.createObjectURL(file);
    preview.src = url;
    preview.style.display = 'block';
  } else if (input.accept.includes('pdf')) {
    preview.textContent = '✔ PDF selected: ' + file.name;
  }
}

function handleImageSelect(input) {
  var file = input.files[0];
  if (!file) return;
  document.getElementById('fImageName').textContent = file.name;
  var reader = new FileReader();
  reader.onload = function (e) {
    document.getElementById('fImagePreview').src = e.target.result;
    document.getElementById('imagePreviewWrap').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

/* ═══════════════════════════════
   HERO PHOTO PREVIEW
═══════════════════════════════ */
function previewHeroPhoto(input) {
  var file = input.files[0];
  if (!file) return;
  document.getElementById('heroFileName').textContent = '✔ Selected: ' + file.name;

  var reader = new FileReader();
  reader.onload = function (e) {
    heroPhotoDataUrl = e.target.result;
    var img = document.getElementById('heroPreview');
    img.src = e.target.result;
    img.style.display = 'block';
    document.getElementById('heroPreviewPlaceholder').style.display = 'none';
    document.getElementById('btnDownloadHero').style.display = 'block';
  };
  reader.readAsDataURL(file);
}

function downloadHeroPhoto() {
  if (!heroPhotoDataUrl) return;
  var a = document.createElement('a');
  a.href = heroPhotoDataUrl;
  a.download = 'composer-photo.jpg';
  a.click();
}

/* ═══════════════════════════════
   HTML EXPORT
═══════════════════════════════ */
function exportComp(index) {
  var comp = compositions[index];
  var catLabels = {
    mass: 'Mass Ordinary', marian: 'Marian',
    eucharistic: 'Eucharistic', psalm: 'Psalm', seasonal: 'Seasonal'
  };
  var catLabel  = catLabels[comp.category] || comp.category;
  var audioSrc  = comp.audioUrl || (comp.audioData ? '[paste audio file path here]' : '#');
  var pdfSrc    = comp.pdfUrl   || (comp.pdfData   ? '[paste PDF file path here]'  : '#');
  var imageSrc  = comp.imageUrl || (comp.imageData ? '[paste image file path here]' : 'images/comp-placeholder.jpg');
  var uid       = 'audio' + (index + 1);
  var num       = String(index + 1).padStart(2, '0');

  var desc2Block = comp.desc2
    ? '\n              <p class="post-intro">' + escHtml(comp.desc2) + '</p>' : '';

  var html =
'        <!-- ══ COMPOSITION ' + num + ' — ' + escHtml(comp.title) + ' ══ -->\n' +
'        <article class="post-card" data-cat="' + comp.category + '">\n' +
'          <div class="post-body">\n' +
'            <div class="post-content">\n' +
'              <div class="post-meta-row">\n' +
'                <span class="post-cat-badge">' + catLabel + '</span>\n' +
(comp.voices ? '                <span class="post-voices">♪ ' + escHtml(comp.voices) + '</span>\n' : '') +
'              </div>\n' +
'              <h2 class="post-title">Introduction of the song, <em>' + escHtml(comp.title) + '</em></h2>\n' +
'              <p class="post-intro"><strong><em>' + escHtml(comp.title) + '</em></strong> ' + escHtml(comp.desc) + '</p>' +
desc2Block + '\n' +
'              <div class="post-audio-section">\n' +
'                <h3 class="post-audio-title">Listen to <em>' + escHtml(comp.title) + '</em></h3>\n' +
'                <p class="post-audio-desc">You can listen to the preview or download below.</p>\n' +
'                <div class="post-player-block" id="' + uid + '">\n' +
'                  <div class="post-player-inner">\n' +
'                    <div class="post-player-thumb">\n' +
'                      <img src="' + imageSrc + '" alt="' + escHtml(comp.title) + '" onerror="this.style.display=\'none\'" />\n' +
'                      <div class="post-player-initials">MU</div>\n' +
'                    </div>\n' +
'                    <div class="post-player-info">\n' +
'                      <span class="post-player-name">' + escHtml(comp.title) + '</span>\n' +
'                      <span class="post-player-artist">Michael Uzomah</span>\n' +
'                      <audio controls class="post-audio-el">\n' +
'                        <source src="' + audioSrc + '" type="audio/mpeg" />\n' +
'                      </audio>\n' +
'                    </div>\n' +
'                  </div>\n' +
'                </div>\n' +
'              </div>\n' +
'              <div class="post-downloads">\n' +
'                <h3 class="post-dl-title">Download</h3>\n' +
'                <div class="post-dl-row">\n' +
'                  <a href="' + audioSrc + '" download class="post-dl-btn post-dl-audio">\n' +
'                    <span class="dl-icon">♫</span>\n' +
'                    <span class="dl-text">\n' +
'                      <span class="dl-label">Download Audio</span>\n' +
'                      <span class="dl-sub">MP3 · Free Download</span>\n' +
'                    </span>\n' +
'                  </a>\n' +
'                  <a href="' + pdfSrc + '" download class="post-dl-btn post-dl-pdf">\n' +
'                    <span class="dl-icon">📄</span>\n' +
'                    <span class="dl-text">\n' +
'                      <span class="dl-label">Download PDF Score</span>\n' +
'                      <span class="dl-sub">Sheet Music · Free</span>\n' +
'                    </span>\n' +
'                  </a>\n' +
'                </div>\n' +
'              </div>\n' +
'            </div>\n' +
'            <aside class="post-sidebar">\n' +
'              <div class="post-sidebar-img-wrap">\n' +
'                <img src="' + imageSrc + '" alt="' + escHtml(comp.title) + '" class="post-sidebar-img"\n' +
'                     onerror="this.parentElement.classList.add(\'img-placeholder\')" />\n' +
'                <div class="post-sidebar-fallback" aria-hidden="true"><span>♪</span><p>Add image here</p></div>\n' +
'              </div>\n' +
'              <div class="post-sidebar-caption">\n' +
'                <strong>' + escHtml(comp.title) + '</strong><br/>\n' +
'                <em>' + (comp.voices || '') + (comp.duration ? ' · ' + comp.duration : '') + '</em>\n' +
'              </div>\n' +
'            </aside>\n' +
'          </div>\n' +
'        </article>';

  document.getElementById('exportCode').value = html;
  document.getElementById('exportBackdrop').style.display = 'block';
  document.getElementById('exportModal').style.display    = 'block';
  document.body.style.overflow = 'hidden';
}

function closeExport() {
  document.getElementById('exportBackdrop').style.display = 'none';
  document.getElementById('exportModal').style.display    = 'none';
  document.body.style.overflow = '';
}

function copyExportCode() {
  var ta  = document.getElementById('exportCode');
  var msg = document.getElementById('copyMsg');
  ta.select();
  try {
    document.execCommand('copy');
    showMsg(msg, '✔ Copied! Paste it into index.html inside #compsGrid.', 'green');
  } catch (e) {
    showMsg(msg, 'Please manually select and copy the text above.', 'red');
  }
}

/* ═══════════════════════════════
   UTILITIES
═══════════════════════════════ */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function showMsg(el, text, color) {
  el.textContent = text;
  el.style.color = color === 'green' ? '#27ae60' : '#c0392b';
  setTimeout(function () { el.textContent = ''; }, 4000);
}

function showToast(msg) {
  var existing = document.getElementById('adminToast');
  if (existing) existing.remove();

  var toast = document.createElement('div');
  toast.id = 'adminToast';
  toast.textContent = msg;
  toast.style.cssText =
    'position:fixed;bottom:2rem;right:2rem;background:var(--navy);color:var(--gold);' +
    'padding:0.9rem 1.6rem;font-size:0.82rem;font-weight:700;letter-spacing:0.1em;' +
    'text-transform:uppercase;z-index:9999;box-shadow:0 8px 30px rgba(13,27,62,0.35);' +
    'animation:fadeUp 0.3s ease;';
  document.body.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3000);
}
