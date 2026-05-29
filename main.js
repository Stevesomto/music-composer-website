/**
 * ═══════════════════════════════════════════════
 * MICHAEL UZOMAH — SACRED MUSIC COMPOSER
 * Main Frontend JavaScript
 * File: js/main.js
 *
 * HOW IT WORKS:
 * Compositions added in admin.html are saved to
 * localStorage. This file reads that same storage
 * and renders them live on the frontend so visitors
 * see them instantly — no copy-pasting needed.
 * ═══════════════════════════════════════════════
 */

var STORAGE_KEY = 'mu_compositions';

/* ─── DOM READY ─────────────────────────────── */
document.addEventListener('DOMContentLoaded', function () {
  setFooterYears();
  setActiveNavOnLoad();
  initScrollNavEffect();
  renderFeaturedWorks();
  renderAllCompositions();
  initHeroPhotoPlaceholder();
});

/* ═══════════════════════════════
   PAGE NAVIGATION
═══════════════════════════════ */
function showPage(name) {
  document.querySelectorAll('.page').forEach(function (p) {
    p.classList.remove('active');
  });
  document.querySelectorAll('.nav-links a').forEach(function (a) {
    a.classList.remove('active');
  });
  var targetPage = document.getElementById('page-' + name);
  if (targetPage) targetPage.classList.add('active');
  var targetNav = document.getElementById('nav-' + name);
  if (targetNav) targetNav.classList.add('active');
  window.scrollTo({ top: 0, behavior: 'smooth' });
  closeMenu();
  if (history.pushState) history.pushState(null, '', '#' + name);
}

function setActiveNavOnLoad() {
  var hash = window.location.hash.replace('#', '');
  var validPages = ['home', 'compositions', 'about'];
  if (hash && validPages.indexOf(hash) !== -1) {
    showPage(hash);
  } else {
    var homeNav = document.getElementById('nav-home');
    if (homeNav) homeNav.classList.add('active');
  }
}

window.addEventListener('popstate', function () {
  var hash = window.location.hash.replace('#', '');
  var validPages = ['home', 'compositions', 'about'];
  if (hash && validPages.indexOf(hash) !== -1) {
    document.querySelectorAll('.page').forEach(function (p) { p.classList.remove('active'); });
    document.querySelectorAll('.nav-links a').forEach(function (a) { a.classList.remove('active'); });
    var page = document.getElementById('page-' + hash);
    var nav  = document.getElementById('nav-' + hash);
    if (page) page.classList.add('active');
    if (nav)  nav.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

/* ═══════════════════════════════
   MOBILE MENU
═══════════════════════════════ */
function toggleMenu() {
  var navLinks  = document.getElementById('navLinks');
  var hamburger = document.getElementById('hamburger');
  if (navLinks)  navLinks.classList.toggle('open');
  if (hamburger) hamburger.classList.toggle('open');
}

function closeMenu() {
  var navLinks  = document.getElementById('navLinks');
  var hamburger = document.getElementById('hamburger');
  if (navLinks)  navLinks.classList.remove('open');
  if (hamburger) hamburger.classList.remove('open');
}

document.addEventListener('click', function (e) {
  var navbar = document.getElementById('navbar');
  if (navbar && !navbar.contains(e.target)) closeMenu();
});

/* ═══════════════════════════════
   NAV SCROLL EFFECT
═══════════════════════════════ */
function initScrollNavEffect() {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', function () {
    navbar.style.background = window.scrollY > 40
      ? 'rgba(13,27,62,0.99)'
      : 'rgba(13,27,62,0.97)';
  }, { passive: true });
}

/* ═══════════════════════════════
   LOAD COMPOSITIONS FROM STORAGE
═══════════════════════════════ */
function loadCompositions() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

/* ═══════════════════════════════
   RENDER — HOME FEATURED WORKS
═══════════════════════════════ */
function renderFeaturedWorks() {
  var grid    = document.getElementById('featuredWorksGrid');
  var noMsg   = document.getElementById('noFeaturedMsg');
  if (!grid) return;

  var comps = loadCompositions();
  grid.innerHTML = '';

  if (comps.length === 0) {
    if (noMsg) noMsg.style.display = 'block';
    return;
  }

  if (noMsg) noMsg.style.display = 'none';

  var catLabels = {
    mass:'Mass Ordinary', marian:'Marian',
    eucharistic:'Eucharistic', psalm:'Psalm', seasonal:'Seasonal'
  };

  /* Show up to 3 most recent compositions */
  var featured = comps.slice(-3).reverse();

  featured.forEach(function (comp) {
    var card = document.createElement('div');
    card.className = 'work-card';

    var audioBtn = (comp.audioUrl || comp.audioData)
      ? '<a class="btn-sm btn-sm-ghost" href="' + (comp.audioUrl || '#') + '" ' +
        (comp.audioData ? 'onclick="playAudioPreview(event,\'' + escAttr(comp.audioData) + '\')"' : '') +
        '>▶ Audio</a>'
      : '';

    card.innerHTML =
      '<span class="work-tag">' + escHtml(catLabels[comp.category] || comp.category) + '</span>' +
      '<h3>' + escHtml(comp.title) + '</h3>' +
      '<p>' + escHtml(comp.desc ? comp.desc.substring(0, 120) + (comp.desc.length > 120 ? '…' : '') : '') + '</p>' +
      '<div class="work-actions">' +
        (comp.pdfUrl || comp.pdfData
          ? '<a class="btn-sm btn-sm-gold" href="' + (comp.pdfUrl || '#') + '" ' +
            (comp.pdfData ? 'onclick="downloadFile(event,\'' + escAttr(comp.pdfData) + '\',\'' + escAttr(comp.title) + '.pdf\')"' : 'download') +
            '>⬇ PDF Score</a>'
          : '') +
        audioBtn +
        '<a class="btn-sm btn-sm-ghost" href="#compositions" onclick="showPage(\'compositions\'); return false;">View All →</a>' +
      '</div>';

    grid.appendChild(card);
  });
}

/* ═══════════════════════════════
   RENDER — COMPOSITIONS PAGE
═══════════════════════════════ */
function renderAllCompositions() {
  var grid  = document.getElementById('compsGrid');
  var noMsg = document.getElementById('noCompsMsg');
  if (!grid) return;

  var comps = loadCompositions();

  /* Clear existing dynamic cards (keep noCompsMsg) */
  Array.from(grid.querySelectorAll('.post-card')).forEach(function (el) {
    el.remove();
  });

  if (comps.length === 0) {
    if (noMsg) noMsg.style.display = 'block';
    return;
  }

  if (noMsg) noMsg.style.display = 'none';

  var catLabels = {
    mass:'Mass Ordinary', marian:'Marian',
    eucharistic:'Eucharistic', psalm:'Psalm', seasonal:'Seasonal'
  };

  comps.forEach(function (comp, i) {
    var article = document.createElement('article');
    article.className = 'post-card';
    article.setAttribute('data-cat', comp.category || 'mass');

    var audioSrc   = comp.audioData || comp.audioUrl || '';
    var pdfSrc     = comp.pdfData   || comp.pdfUrl   || '';
    var imageSrc   = comp.imageData || comp.imageUrl || '';
    var catLabel   = catLabels[comp.category] || comp.category || '';
    var voicesTxt  = comp.voices ? '♪ ' + escHtml(comp.voices) : '';
    var desc2Block = comp.desc2
      ? '<p class="post-intro">' + escHtml(comp.desc2) + '</p>' : '';

    var audioPlayerHtml = audioSrc
      ? '<div class="post-player-block">' +
          '<div class="post-player-inner">' +
            '<div class="post-player-thumb">' +
              (imageSrc ? '<img src="' + escAttr(imageSrc) + '" alt="" onerror="this.style.display=\'none\'"/>' : '') +
              '<div class="post-player-initials">MU</div>' +
            '</div>' +
            '<div class="post-player-info">' +
              '<span class="post-player-name">' + escHtml(comp.title) + '</span>' +
              '<span class="post-player-artist">Michael Uzomah</span>' +
              '<audio controls class="post-audio-el" id="audio-' + i + '">' +
                '<source src="' + escAttr(audioSrc) + '" type="audio/mpeg"/>' +
              '</audio>' +
            '</div>' +
          '</div>' +
        '</div>'
      : '<p style="font-size:0.8rem;color:var(--text-muted);font-style:italic;padding:0.5rem 0;">No audio available yet.</p>';

    var audioDownloadBtn = audioSrc
      ? '<a href="' + escAttr(audioSrc) + '" download="' + escAttr(comp.title) + '.mp3" class="post-dl-btn post-dl-audio">' +
          '<span class="dl-icon">♫</span>' +
          '<span class="dl-text"><span class="dl-label">Download Audio</span><span class="dl-sub">MP3 · Free Download</span></span>' +
        '</a>'
      : '<span class="post-dl-btn" style="opacity:0.35;cursor:default;background:#eee;color:#999;">' +
          '<span class="dl-icon">♫</span>' +
          '<span class="dl-text"><span class="dl-label">Audio Coming Soon</span></span>' +
        '</span>';

    var pdfDownloadBtn = pdfSrc
      ? '<a href="' + escAttr(pdfSrc) + '" download="' + escAttr(comp.title) + '.pdf" class="post-dl-btn post-dl-pdf">' +
          '<span class="dl-icon">📄</span>' +
          '<span class="dl-text"><span class="dl-label">Download PDF Score</span><span class="dl-sub">Sheet Music · Free</span></span>' +
        '</a>'
      : '<span class="post-dl-btn" style="opacity:0.35;cursor:default;background:#eee;color:#999;">' +
          '<span class="dl-icon">📄</span>' +
          '<span class="dl-text"><span class="dl-label">PDF Coming Soon</span></span>' +
        '</span>';

    var sidebarHtml = imageSrc
      ? '<img src="' + escAttr(imageSrc) + '" alt="' + escAttr(comp.title) + '" class="post-sidebar-img" onerror="this.parentElement.classList.add(\'img-placeholder\')"/>' +
        '<div class="post-sidebar-fallback" aria-hidden="true"><span>♪</span><p>Add image here</p></div>'
      : '<div class="post-sidebar-fallback" style="display:flex;"><span>♪</span><p>Add image here</p></div>';

    article.innerHTML =
      '<div class="post-body">' +
        '<div class="post-content">' +
          '<div class="post-meta-row">' +
            '<span class="post-cat-badge">' + escHtml(catLabel) + '</span>' +
            (voicesTxt ? '<span class="post-voices">' + voicesTxt + '</span>' : '') +
          '</div>' +
          '<h2 class="post-title">Introduction of the song, <em>' + escHtml(comp.title) + '</em></h2>' +
          '<p class="post-intro"><strong><em>' + escHtml(comp.title) + '</em></strong> ' + escHtml(comp.desc || '') + '</p>' +
          desc2Block +
          '<div class="post-audio-section">' +
            '<h3 class="post-audio-title">Listen to <em>' + escHtml(comp.title) + '</em></h3>' +
            '<p class="post-audio-desc">You can listen to the preview or download it below.</p>' +
            audioPlayerHtml +
          '</div>' +
          '<div class="post-downloads">' +
            '<h3 class="post-dl-title">Download</h3>' +
            '<div class="post-dl-row">' +
              audioDownloadBtn +
              pdfDownloadBtn +
            '</div>' +
          '</div>' +
        '</div>' +
        '<aside class="post-sidebar">' +
          '<div class="post-sidebar-img-wrap">' + sidebarHtml + '</div>' +
          '<div class="post-sidebar-caption">' +
            '<strong>' + escHtml(comp.title) + '</strong>' +
            '<em>' + escHtml((comp.voices || '') + (comp.duration ? ' · ' + comp.duration : '')) + '</em>' +
          '</div>' +
        '</aside>' +
      '</div>';

    grid.appendChild(article);
  });
}

/* ═══════════════════════════════
   FILTER COMPOSITIONS
═══════════════════════════════ */
function filterComps(btn, cat) {
  document.querySelectorAll('.filter-btn').forEach(function (b) {
    b.classList.remove('active');
  });
  btn.classList.add('active');

  document.querySelectorAll('.post-card, .comp-card').forEach(function (card) {
    if (cat === 'all' || card.dataset.cat === cat) {
      card.style.display = '';
      card.style.animation = 'none';
      card.offsetHeight;
      card.style.animation = 'fadeUp 0.4s ease both';
    } else {
      card.style.display = 'none';
    }
  });
}

/* ═══════════════════════════════
   AUDIO / DOWNLOAD HELPERS
═══════════════════════════════ */
function playAudioPreview(e, dataUrl) {
  e.preventDefault();
  var audio = new Audio(dataUrl);
  audio.play();
}

function downloadFile(e, dataUrl, filename) {
  e.preventDefault();
  var a = document.createElement('a');
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

/* ═══════════════════════════════
   HERO PHOTO PLACEHOLDER
═══════════════════════════════ */
function initHeroPhotoPlaceholder() {
  var heroImg     = document.getElementById('heroPhoto');
  var placeholder = document.getElementById('heroPh');
  if (!heroImg || !placeholder) return;

  if (heroImg.complete && heroImg.naturalWidth === 0) {
    placeholder.style.display = 'flex';
    heroImg.style.display = 'none';
  }
  heroImg.addEventListener('error', function () {
    placeholder.style.display = 'flex';
    heroImg.style.display = 'none';
  });
  heroImg.addEventListener('load', function () {
    placeholder.style.display = 'none';
    heroImg.style.display = 'block';
  });
}

/* ═══════════════════════════════
   FOOTER YEAR
═══════════════════════════════ */
function setFooterYears() {
  var year = new Date().getFullYear();
  document.querySelectorAll('.footer-yr').forEach(function (el) {
    el.textContent = year;
  });
}

/* ═══════════════════════════════
   UTILITIES
═══════════════════════════════ */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function escAttr(str) {
  if (!str) return '';
  /* For data URLs and file paths used in attributes */
  return String(str).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* ═══════════════════════════════
   LIVE RELOAD WHEN ADMIN SAVES
   (listens for storage changes
   from the admin tab)
═══════════════════════════════ */
window.addEventListener('storage', function (e) {
  if (e.key === STORAGE_KEY) {
    renderFeaturedWorks();
    renderAllCompositions();
  }
});
