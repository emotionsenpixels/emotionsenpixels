/* ==========================================================================
   add-on/tri-de-photos/script.js
   Outil de culling (tri des photos) : parcours rapide des photos d’une séance,
   marquage garder / supprimer au clavier, export d’un script de déplacement.
   Tout le traitement est côté client. Optimisé pour plusieurs milliers de
   photos sur PC modeste (chargement à la demande, pas de mise en mémoire
   globale des images).
   ========================================================================== */

(function () {
  'use strict';

  var utils = window.AddonUtils;

  // ── Éléments DOM ────────────────────────────────────────────────
  var fileInput = document.getElementById('cu-files');
  var dropzone = document.getElementById('cu-dropzone');
  var fileList = document.getElementById('cu-file-list');
  var fileItems = document.getElementById('cu-file-items');
  var fileCountEl = document.getElementById('cu-file-count');
  var clearBtn = document.getElementById('cu-clear-files');

  var stripWrap = document.getElementById('cu-strip-wrap');
  var strip = document.getElementById('cu-strip');

  var previewSection = document.getElementById('cu-preview');
  var stage = document.getElementById('cu-stage');
  var imgEl = document.getElementById('cu-img');
  var loadingEl = document.getElementById('cu-loading');
  var currentNameEl = document.getElementById('cu-current-name');
  var currentInfoEl = document.getElementById('cu-current-info');
  var counterEl = document.createElement('div');
  counterEl.className = 'culling-image-counter';
  stage.appendChild(counterEl);

  var progressBar = document.getElementById('cu-progress-bar');
  var progressSection = document.getElementById('cu-progress');
  var statsEl = document.getElementById('cu-stats');
  var statsTextEl = document.getElementById('cu-stats-text');

  var actionsSection = document.getElementById('cu-actions');
  var keepBtn = document.getElementById('cu-keep');
  var rejectBtn = document.getElementById('cu-reject');
  var nextBtn = document.getElementById('cu-next');
  var prevBtn = document.getElementById('cu-prev');

  var exportSection = document.getElementById('cu-export');
  var sourceDirInput = document.getElementById('cu-source-dir');
  var rejectDirInput = document.getElementById('cu-reject-dir');
  var exportScriptBtn = document.getElementById('cu-export-script');
  var exportListBtn = document.getElementById('cu-export-list');
  var exportNoteEl = document.getElementById('cu-export-note');

  var reportSection = document.getElementById('cu-report');
  var reportContentEl = document.getElementById('cu-report-content');
  var errorEl = document.getElementById('cu-error');
  var statusEl = document.createElement('div');
  statusEl.className = 'addon-status addon-hidden';
  previewSection.parentNode.insertBefore(statusEl, previewSection.nextSibling);

  var keyKeepInput = document.getElementById('cu-key-keep');
  var keyRejectInput = document.getElementById('cu-key-reject');
  var keyPrevInput = document.getElementById('cu-key-prev');
  var keyNextInput = document.getElementById('cu-key-next');

  var keyOverlay = document.createElement('div');
  keyOverlay.className = 'culling-key-overlay';
  stage.appendChild(keyOverlay);

  var fullscreenEl = document.getElementById('cu-fullscreen');
  var fsBg = document.getElementById('cu-fs-bg');
  var fsImg = document.getElementById('cu-fs-img');
  var fsName = document.getElementById('cu-fs-name');
  var fsCounter = document.getElementById('cu-fs-counter');
  var fsKeep = document.getElementById('cu-fs-keep');
  var fsReject = document.getElementById('cu-fs-reject');
  var fsPrev = document.getElementById('cu-fs-prev');
  var fsNext = document.getElementById('cu-fs-next');
  var fsClose = document.getElementById('cu-fs-close');
  var fsZoomInBtn = document.getElementById('cu-fs-zoom-in');
  var fsZoomOutBtn = document.getElementById('cu-fs-zoom-out');
  var fsZoomFitBtn = document.getElementById('cu-fs-zoom-fit');
  var isFullscreen = false;
  var fsZoomLevel = 1;
  var fsFitMode = true;
  var fsZoomMax = 3;
  var fsZoomStep = 0.25;

  // ── État ─────────────────────────────────────────────────────────
  var files = [];
  var statusMap = {};      // index -> 'keep' | 'reject' | null
  var currentIndex = -1;
  var currentObjUrl = null;
  var thumbnailCache = {}; // index -> object URL (vignettes)
  var thumbnailOrder = []; // LRU
  var MAX_THUMBNAILS = 40;
  var isBusy = false;

  var settings = {
    keepKey: '1',
    rejectKey: '2',
    prevKey: 'ArrowLeft',
    nextKey: 'ArrowRight',
    sourceDir: '',
    rejectDir: 'a-supprimer'
  };

  var IMAGE_EXTS = ['jpg', 'jpeg', 'png', 'webp', 'gif', 'bmp'];
  var RAW_EXTS = ['nef', 'raw', 'cr2', 'cr3', 'arw', 'dng', 'orf', 'rw2', 'pef'];

  // ── Initialisation ──────────────────────────────────────────────
  function init() {
    fileInput.addEventListener('change', function (e) {
      addFiles(Array.from(e.target.files || []));
    });

    dropzone.addEventListener('dragover', function (e) {
      e.preventDefault();
      dropzone.classList.add('is-drag-over');
    });
    dropzone.addEventListener('dragleave', function () {
      dropzone.classList.remove('is-drag-over');
    });
    dropzone.addEventListener('drop', function (e) {
      e.preventDefault();
      dropzone.classList.remove('is-drag-over');
      addFiles(Array.from(e.dataTransfer.files || []));
    });
    dropzone.addEventListener('click', function () {
      fileInput.click();
    });

    clearBtn.addEventListener('click', clearAll);
    document.addEventListener('keydown', handleKeydown);

    keepBtn.addEventListener('click', function () { markAndAdvance('keep'); showKeyOverlay('GARDER'); });
    rejectBtn.addEventListener('click', function () { markAndAdvance('reject'); showKeyOverlay('SUPPRIMER'); });
    nextBtn.addEventListener('click', function () { navigate(currentIndex + 1); });
    prevBtn.addEventListener('click', function () { navigate(currentIndex - 1); });

    // Plein écran
    var fsBtn = document.getElementById('cu-fullscreen-btn');
    fsBtn.addEventListener('click', function () {
      if (currentIndex >= 0) openFullscreen();
    });
    stage.addEventListener('click', function () {
      if (currentIndex >= 0) openFullscreen();
    });
    fsBg.addEventListener('click', closeFullscreen);
    fsClose.addEventListener('click', closeFullscreen);
    fsZoomInBtn.addEventListener('click', fsZoomIn);
    fsZoomOutBtn.addEventListener('click', fsZoomOut);
    fsZoomFitBtn.addEventListener('click', fsZoomFit);
    fsKeep.addEventListener('click', function () { markAndAdvance('keep'); syncFullscreenImage(); updateFullscreenInfo(); });
    fsReject.addEventListener('click', function () { markAndAdvance('reject'); syncFullscreenImage(); updateFullscreenInfo(); });
    fsPrev.addEventListener('click', function () { navigate(currentIndex - 1); syncFullscreenImage(); updateFullscreenInfo(); fsFitMode = true; fsZoomLevel = 1; applyFsZoom(); });
    fsNext.addEventListener('click', function () { navigate(currentIndex + 1); syncFullscreenImage(); updateFullscreenInfo(); fsFitMode = true; fsZoomLevel = 1; applyFsZoom(); });

    keyKeepInput.addEventListener('change', function () { settings.keepKey = keyKeepInput.value.trim() || '1'; saveSettings(); updateKeyLabels(); });
    keyRejectInput.addEventListener('change', function () { settings.rejectKey = keyRejectInput.value.trim() || '2'; saveSettings(); updateKeyLabels(); });
    keyPrevInput.addEventListener('change', function () { settings.prevKey = keyPrevInput.value.trim() || 'ArrowLeft'; saveSettings(); updateKeyLabels(); });
    keyNextInput.addEventListener('change', function () { settings.nextKey = keyNextInput.value.trim() || 'ArrowRight'; saveSettings(); updateKeyLabels(); });

    exportScriptBtn.addEventListener('click', exportScript);
    exportListBtn.addEventListener('click', exportList);

    sourceDirInput.addEventListener('input', saveSettings);
    rejectDirInput.addEventListener('input', saveSettings);

    loadSettings();
    updateKeyLabels();
  }

  // ── localStorage ────────────────────────────────────────────────
  function loadSettings() {
    try {
      var stored = localStorage.getItem('eep-culling-settings');
      if (stored) {
        var data = JSON.parse(stored);
        if (data.keepKey) settings.keepKey = data.keepKey;
        if (data.rejectKey) settings.rejectKey = data.rejectKey;
        if (data.prevKey) settings.prevKey = data.prevKey;
        if (data.nextKey) settings.nextKey = data.nextKey;
        if (data.sourceDir) settings.sourceDir = data.sourceDir;
        if (data.rejectDir) settings.rejectDir = data.rejectDir;
        keyKeepInput.value = settings.keepKey;
        keyRejectInput.value = settings.rejectKey;
        keyPrevInput.value = settings.prevKey;
        keyNextInput.value = settings.nextKey;
        sourceDirInput.value = settings.sourceDir;
        rejectDirInput.value = settings.rejectDir;
      }
    } catch (e) { /* ignorer */ }
  }

  function saveSettings() {
    try {
      settings.sourceDir = sourceDirInput.value.trim();
      settings.rejectDir = rejectDirInput.value.trim();
      localStorage.setItem('eep-culling-settings', JSON.stringify(settings));
    } catch (e) { /* ignorer */ }
  }

  function updateKeyLabels() {
    keepBtn.textContent = 'Garder (' + settings.keepKey + ')';
    rejectBtn.textContent = 'Supprimer (' + settings.rejectKey + ')';
    prevBtn.textContent = '← Précédent (' + settings.prevKey + ')';
    nextBtn.textContent = 'Suivant → (' + settings.nextKey + ')';
  }

  // ── Gestion des fichiers ────────────────────────────────────────
  function addFiles(newFiles) {
    if (isBusy) return;
    var added = 0;
    for (var i = 0; i < newFiles.length; i++) {
      var f = newFiles[i];
      var ext = utils.getExtension(f.name);
      if (IMAGE_EXTS.indexOf(ext) !== -1 || RAW_EXTS.indexOf(ext) !== -1) {
        files.push(f);
        statusMap[files.length - 1] = null;
        added++;
      }
    }
    if (added === 0) {
      utils.showStatus(errorEl, 'Aucune image valide trouvée.', 'err');
      errorEl.classList.remove('addon-hidden');
      return;
    }
    fileCountEl.textContent = files.length;
    fileList.classList.remove('addon-hidden');
    renderFileList();
    renderThumbnails();
    if (currentIndex === -1) {
      navigate(0);
    }
    previewSection.classList.remove('addon-hidden');
    actionsSection.classList.remove('addon-hidden');
    exportSection.classList.remove('addon-hidden');
    stripWrap.classList.remove('addon-hidden');
    progressSection.classList.remove('addon-hidden');
    statsEl.classList.remove('addon-hidden');
    utils.hideStatus(errorEl);
    updateStats();
  }

  function clearAll() {
    files = [];
    statusMap = {};
    currentIndex = -1;
    revokeCurrent();
    revokeAllThumbnails();
    imgEl.src = '';
    strip.innerHTML = '';
    fileItems.innerHTML = '';
    fileCountEl.textContent = '0';
    fileList.classList.add('addon-hidden');
    previewSection.classList.add('addon-hidden');
    stripWrap.classList.add('addon-hidden');
    actionsSection.classList.add('addon-hidden');
    exportSection.classList.add('addon-hidden');
    reportSection.classList.add('addon-hidden');
    progressSection.classList.add('addon-hidden');
    statsEl.classList.add('addon-hidden');
    currentNameEl.textContent = 'Aucun fichier';
    currentInfoEl.textContent = '';
    counterEl.textContent = '';
    utils.hideStatus(errorEl);
    updateStats();
  }

  function renderFileList() {
    fileItems.innerHTML = '';
    for (var i = 0; i < files.length; i++) {
      var f = files[i];
      var div = document.createElement('div');
      div.className = 'culling-file-item';
      div.title = f.name;
      var name = document.createElement('span');
      name.className = 'culling-file-name';
      name.textContent = f.name;
      var size = document.createElement('span');
      size.className = 'culling-file-size';
      size.textContent = utils.formatBytes(f.size);
      var format = document.createElement('span');
      format.className = 'culling-file-format';
      format.textContent = utils.getExtension(f.name).toUpperCase();
      var statusDot = document.createElement('span');
      statusDot.className = 'culling-thumbnail-status is-undecided';
      statusDot.textContent = '·';
      statusDot.id = 'cu-status-' + i;
      div.appendChild(name);
      div.appendChild(size);
      div.appendChild(format);
      div.appendChild(statusDot);
      div.addEventListener('click', (function (idx) { return function () { navigate(idx); }; })(i));
      fileItems.appendChild(div);
    }
  }

  function updateFileStatusUI(index) {
    var dot = document.getElementById('cu-status-' + index);
    if (!dot) return;
    var s = statusMap[index];
    dot.className = 'culling-thumbnail-status';
    if (s === 'keep') {
      dot.classList.add('is-kept');
      dot.textContent = 'GARDER';
    } else if (s === 'reject') {
      dot.classList.add('is-rejected');
      dot.textContent = 'SUPPRIMER';
    } else {
      dot.classList.add('is-undecided');
      dot.textContent = '·';
    }
  }

  // ── Navigation ──────────────────────────────────────────────────
  function navigate(to) {
    if (files.length === 0) return;
    if (to < 0) to = 0;
    if (to >= files.length) to = files.length - 1;
    if (to === currentIndex) return;

    currentIndex = to;
    counterEl.textContent = (currentIndex + 1) + ' / ' + files.length;
    currentNameEl.textContent = files[currentIndex].name;
    currentInfoEl.textContent = utils.formatBytes(files[currentIndex].size) + ' · ' + utils.getExtension(files[currentIndex].name).toUpperCase();
    updateFileStatusUI(currentIndex);
    updateStats();

    // Mettre à jour la sélection dans la bande de vignettes
    var items = strip.querySelectorAll('.culling-thumbnail');
    items.forEach(function (el, i) {
      el.classList.toggle('is-current', i === currentIndex);
    });

    // Faire défiler la bande pour amener la vignette courante en vue
    var curItem = strip.querySelector('.culling-thumbnail[data-index="' + currentIndex + '"]');
    if (curItem) {
      curItem.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }

    loadMainImage(currentIndex);
    ensureThumbnailsAround(currentIndex);
  }

  function loadMainImage(index) {
    loadingEl.style.display = 'block';
    imgEl.style.display = 'none';
    counterEl.textContent = (index + 1) + ' / ' + files.length;

    var file = files[index];
    var ext = utils.getExtension(file.name);

    revokeCurrent();

    if (RAW_EXTS.indexOf(ext) !== -1) {
      loadRawPreview(file).then(function (objUrl) {
        currentObjUrl = objUrl;
        imgEl.src = objUrl;
        imgEl.onload = function () {
          loadingEl.style.display = 'none';
          imgEl.style.display = 'block';
        };
        imgEl.onerror = function () {
          loadingEl.style.display = 'none';
          utils.showStatus(errorEl, 'Impossible d’afficher l’aperçu de ' + file.name, 'err');
          errorEl.classList.remove('addon-hidden');
        };
      }).catch(function (err) {
        loadingEl.style.display = 'none';
        utils.showStatus(errorEl, 'Erreur RAW : ' + (err.message || err), 'err');
        errorEl.classList.remove('addon-hidden');
      });
    } else {
      var objUrl = URL.createObjectURL(file);
      currentObjUrl = objUrl;
      imgEl.src = objUrl;
      imgEl.onload = function () {
        loadingEl.style.display = 'none';
        imgEl.style.display = 'block';
      };
      imgEl.onerror = function () {
        loadingEl.style.display = 'none';
        utils.showStatus(errorEl, 'Impossible d’afficher ' + file.name, 'err');
        errorEl.classList.remove('addon-hidden');
      };
    }
  }

  function revokeCurrent() {
    if (currentObjUrl) {
      URL.revokeObjectURL(currentObjUrl);
      currentObjUrl = null;
    }
    imgEl.src = '';
    imgEl.onload = null;
    imgEl.onerror = null;
  }

  // ── Vignettes (chargement à la demande) ─────────────────────────
  function renderThumbnails() {
    strip.innerHTML = '';
    var fragment = document.createDocumentFragment();
    for (var i = 0; i < files.length; i++) {
      var item = document.createElement('div');
      item.className = 'culling-thumbnail';
      item.setAttribute('data-index', i);
      item.style.width = '140px';
      item.style.height = '95px';

      var wrap = document.createElement('div');
      wrap.className = 'culling-thumbnail-image-wrap';
      wrap.style.width = '140px';
      wrap.style.height = '70px';

      var img = document.createElement('img');
      img.className = 'culling-thumbnail-image';
      img.setAttribute('data-index', i);
      img.style.display = 'none';
      wrap.appendChild(img);

      var placeholder = document.createElement('div');
      placeholder.className = 'culling-thumbnail-placeholder';
      placeholder.textContent = '△';
      wrap.appendChild(placeholder);

      var statusDot = document.createElement('div');
      statusDot.className = 'culling-thumbnail-status is-undecided';
      statusDot.textContent = '·';
      statusDot.id = 'cu-thumb-status-' + i;

      item.appendChild(wrap);
      item.appendChild(statusDot);
      item.addEventListener('click', (function (idx) { return function () { navigate(idx); }; })(i));
      fragment.appendChild(item);
    }
    strip.appendChild(fragment);

    // IntersectionObserver pour charger les vignettes visibles
    if ('IntersectionObserver' in window) {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          var idx = parseInt(entry.target.getAttribute('data-index'), 10);
          if (entry.isIntersecting) {
            loadThumbnail(idx, entry.target.querySelector('.culling-thumbnail-image'));
            entry.target.querySelector('.culling-thumbnail-placeholder').style.display = 'none';
          } else {
            // Ne pas révoquer immédiatement pour éviter le clignotement lors du scroll rapide
          }
        });
      }, { root: strip, threshold: 0.1, rootMargin: '50px' });

      var items = strip.querySelectorAll('.culling-thumbnail');
      items.forEach(function (item) { observer.observe(item); });
    } else {
      // Fallback : charger les 20 premières vignettes
      for (var i = 0; i < Math.min(20, files.length); i++) {
        var img = strip.querySelector('.culling-thumbnail-image[data-index="' + i + '"]');
        if (img) loadThumbnail(i, img);
      }
    }
  }

  function ensureThumbnailsAround(centerIndex) {
    var start = Math.max(0, centerIndex - 5);
    var end = Math.min(files.length - 1, centerIndex + 5);
    for (var i = start; i <= end; i++) {
      var item = strip.querySelector('.culling-thumbnail[data-index="' + i + '"]');
      if (!item) continue;
      var img = item.querySelector('.culling-thumbnail-image');
      var placeholder = item.querySelector('.culling-thumbnail-placeholder');
      if (img && !img.src && placeholder.style.display !== 'none') {
        loadThumbnail(i, img);
        placeholder.style.display = 'none';
      }
    }
  }

  function loadThumbnail(index, imgEl) {
    if (thumbnailCache[index]) {
      imgEl.src = thumbnailCache[index];
      imgEl.style.display = 'block';
      return;
    }

    var file = files[index];
    var ext = utils.getExtension(file.name);

    var item = strip.querySelector('.culling-thumbnail[data-index="' + index + '"]');

    var loadAndDraw = function (objUrl) {
      var tmpImg = new Image();
      tmpImg.onload = function () {
        var canvas = document.createElement('canvas');
        var w = 140, h = 95;
        var sw = tmpImg.width, sh = tmpImg.height;
        var scale = Math.max(w / sw, h / sh);
        var dw = sw * scale, dh = sh * scale;
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--bg').trim();
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(tmpImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
        canvas.toBlob(function (blob) {
          var thumbUrl = URL.createObjectURL(blob);
          thumbnailCache[index] = thumbUrl;
          thumbnailOrder.push(index);
          trimThumbnails();
          imgEl.src = thumbUrl;
          imgEl.style.display = 'block';
          URL.revokeObjectURL(objUrl); // libérer l’URL source
        }, 'image/jpeg', 0.6);
      };
      tmpImg.onerror = function () {
        imgEl.style.display = 'none';
        if (item) item.querySelector('.culling-thumbnail-placeholder').textContent = '✗';
      };
      tmpImg.src = objUrl;
    };

    if (RAW_EXTS.indexOf(ext) !== -1) {
      utils.readArrayBuffer(file).then(function (buffer) {
        if (typeof exifr === 'undefined') throw new Error('exifr non chargé');
        return exifr.parse(buffer, { preview: true });
      }).then(function (data) {
        var preview = data.preview || data.thumbnail;
        if (!preview) throw new Error('Pas d’aperçu intégré');
        var blob = dataURLToBlob(preview);
        var objUrl = URL.createObjectURL(blob);
        loadAndDraw(objUrl);
      }).catch(function () {
        imgEl.style.display = 'none';
        if (item) item.querySelector('.culling-thumbnail-placeholder').textContent = 'RAW';
      });
    } else {
      var objUrl = URL.createObjectURL(file);
      loadAndDraw(objUrl);
    }
  }

  function trimThumbnails() {
    while (thumbnailOrder.length > MAX_THUMBNAILS) {
      var oldIdx = thumbnailOrder.shift();
      var oldUrl = thumbnailCache[oldIdx];
      if (oldUrl) {
        URL.revokeObjectURL(oldUrl);
        delete thumbnailCache[oldIdx];
      }
    }
  }

  function revokeAllThumbnails() {
    thumbnailOrder.forEach(function (idx) {
      var url = thumbnailCache[idx];
      if (url) URL.revokeObjectURL(url);
    });
    thumbnailCache = {};
    thumbnailOrder = [];
  }

  function dataURLToBlob(dataURL) {
    var parts = dataURL.split(',');
    var mime = parts[0].match(/:(.*?);/)[1];
    var str = atob(parts[1]);
    var n = str.length;
    var u8arr = new Uint8Array(n);
    while (n--) u8arr[n] = str.charCodeAt(n);
    return new Blob([u8arr], { type: mime });
  }

  // ── Marquage et avance ──────────────────────────────────────────
  function markAndAdvance(type) {
    if (currentIndex < 0) return;
    statusMap[currentIndex] = type;
    updateFileStatusUI(currentIndex);
    updateStats();

    // Vignette
    var thumbStatus = document.getElementById('cu-thumb-status-' + currentIndex);
    if (thumbStatus) {
      thumbStatus.className = 'culling-thumbnail-status is-' + (type === 'keep' ? 'kept' : 'rejected');
      thumbStatus.textContent = type === 'keep' ? 'GARDER' : 'SUPPRIMER';
    }

    // Avancer automatiquement
    if (currentIndex + 1 < files.length) {
      navigate(currentIndex + 1);
    }
  }

  function updateStats() {
    var keep = 0, reject = 0;
    for (var i = 0; i < files.length; i++) {
      if (statusMap[i] === 'keep') keep++;
      else if (statusMap[i] === 'reject') reject++;
    }
    var done = keep + reject;
    statsTextEl.textContent = done + ' / ' + files.length + ' traitées · ' + keep + ' garder · ' + reject + ' supprimer';
    if (files.length > 0) {
      var pct = Math.round((done / files.length) * 100);
      progressBar.style.width = pct + '%';
    }
  }

  function showKeyOverlay(text) {
    var color = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim();
    keyOverlay.textContent = text;
    keyOverlay.style.borderColor = color;
    keyOverlay.style.color = color;
    keyOverlay.style.display = 'block';
    setTimeout(function () {
      keyOverlay.style.display = 'none';
    }, 600);
  }

  // ── Plein écran ─────────────────────────────────────────────────
  function updateFullscreenInfo() {
    if (!isFullscreen) return;
    fsName.textContent = files[currentIndex].name;
    fsCounter.textContent = (currentIndex + 1) + ' / ' + files.length;
  }

  function syncFullscreenImage() {
    if (!isFullscreen) return;
    fsImg.src = imgEl.src;
  }

  function applyFsZoom() {
    if (fsFitMode) {
      fsImg.classList.add('is-fit-to-view');
      fsImg.style.transform = 'scale(1)';
    } else {
      fsImg.classList.remove('is-fit-to-view');
      fsImg.style.transform = 'scale(' + fsZoomLevel + ')';
    }
  }

  function fsZoomIn() {
    fsFitMode = false;
    fsZoomLevel = Math.min(fsZoomMax, fsZoomLevel + fsZoomStep);
    applyFsZoom();
  }

  function fsZoomOut() {
    if (fsZoomLevel <= 1) {
      fsFitMode = true;
    } else {
      fsZoomLevel = Math.max(0.25, fsZoomLevel - fsZoomStep);
    }
    applyFsZoom();
  }

  function fsZoomFit() {
    fsFitMode = true;
    fsZoomLevel = 1;
    applyFsZoom();
  }

  function fsZoomReset() {
    fsFitMode = true;
    fsZoomLevel = 1;
    applyFsZoom();
  }

  function openFullscreen() {
    if (isFullscreen || currentIndex < 0) return;
    isFullscreen = true;
    fsImg.src = imgEl.src;
    fsName.textContent = files[currentIndex].name;
    fsCounter.textContent = (currentIndex + 1) + ' / ' + files.length;
    fsFitMode = true;
    fsZoomLevel = 1;
    applyFsZoom();
    fullscreenEl.classList.remove('addon-hidden');
    document.addEventListener('keydown', handleFullscreenKeydown);
  }

  function closeFullscreen() {
    if (!isFullscreen) return;
    isFullscreen = false;
    fsFitMode = true;
    fsZoomLevel = 1;
    applyFsZoom();
    fullscreenEl.classList.add('addon-hidden');
    fsImg.src = '';
    document.removeEventListener('keydown', handleFullscreenKeydown);
  }

  function handleFullscreenKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      closeFullscreen();
      return;
    }
    // Reuse same key mappings as main view
    if (e.key === settings.keepKey || e.code === 'Numpad1') {
      e.preventDefault();
      markAndAdvance('keep');
      syncFullscreenImage();
      updateFullscreenInfo();
      showKeyOverlay('GARDER');
      return;
    }
    if (e.key === settings.rejectKey || e.code === 'Numpad2') {
      e.preventDefault();
      markAndAdvance('reject');
      syncFullscreenImage();
      updateFullscreenInfo();
      showKeyOverlay('SUPPRIMER');
      return;
    }
    if (e.key === settings.prevKey || e.code === 'ArrowLeft' || e.code === 'Numpad4') {
      e.preventDefault();
      navigate(currentIndex - 1);
      syncFullscreenImage();
      updateFullscreenInfo();
      fsFitMode = true;
      fsZoomLevel = 1;
      applyFsZoom();
      return;
    }
    if (e.key === settings.nextKey || e.code === 'ArrowRight' || e.code === 'Numpad6') {
      e.preventDefault();
      navigate(currentIndex + 1);
      syncFullscreenImage();
      updateFullscreenInfo();
      fsFitMode = true;
      fsZoomLevel = 1;
      applyFsZoom();
      return;
    }
    if (e.key === '+' || e.key === '=' || e.code === 'NumpadAdd') {
      e.preventDefault();
      fsZoomIn();
      return;
    }
    if (e.key === '-' || e.key === '_' || e.code === 'NumpadSubtract') {
      e.preventDefault();
      fsZoomOut();
      return;
    }
    if (e.key === '0' || e.key === 'r' || e.code === 'Numpad0') {
      e.preventDefault();
      fsZoomReset();
      return;
    }
  }

  // ── Clavier ─────────────────────────────────────────────────────
  function handleKeydown(e) {
    if (isBusy) return;
    // Si plein écran est ouvert, laisser le handler dédié gérer les touches
    if (isFullscreen) return;
    var key = e.key;

    // Numpad sans Verr Num : event.key peut différer, on vérifie aussi event.code
    var code = e.code;

    if (key === settings.keepKey || code === 'Numpad1') {
      e.preventDefault();
      markAndAdvance('keep');
      showKeyOverlay('GARDER');
      return;
    }
    if (key === settings.rejectKey || code === 'Numpad2') {
      e.preventDefault();
      markAndAdvance('reject');
      showKeyOverlay('SUPPRIMER');
      return;
    }
    if (key === settings.prevKey || code === 'ArrowLeft' || code === 'Numpad4') {
      e.preventDefault();
      navigate(currentIndex - 1);
      return;
    }
    if (key === settings.nextKey || code === 'ArrowRight' || code === 'Numpad6') {
      e.preventDefault();
      navigate(currentIndex + 1);
      return;
    }
  }

  // ── Export ──────────────────────────────────────────────────────
  function getRejected() {
    var rejected = [];
    for (var i = 0; i < files.length; i++) {
      if (statusMap[i] === 'reject') rejected.push({ index: i, file: files[i] });
    }
    return rejected;
  }

  function exportScript() {
    var rejected = getRejected();
    if (rejected.length === 0) {
      utils.showStatus(exportNoteEl, 'Aucune photo marquée « supprimer ».', 'err');
      exportNoteEl.classList.remove('addon-hidden');
      return;
    }
    var sourceDir = sourceDirInput.value.trim();
    var rejectDir = rejectDirInput.value.trim() || 'a-supprimer';
    if (!sourceDir) {
      utils.showStatus(exportNoteEl, 'Veuillez indiquer le dossier source des photos.', 'err');
      exportNoteEl.classList.remove('addon-hidden');
      return;
    }

    saveSettings();

    var lines = [];
    lines.push('#!/bin/bash');
    lines.push('# Script généré par l’outil Culling | Emotions en pixels');
    lines.push('# Déplace les photos marquées « supprimer » vers le dossier de rejet.');
    lines.push('');
    lines.push('SOURCE_DIR=' + quoteShell(sourceDir));
    lines.push('REJECT_DIR=' + quoteShell(rejectDir));
    lines.push('mkdir -p "$REJECT_DIR"');
    lines.push('');
    lines.push('echo "Déplacement de ' + rejected.length + ' photo(s) vers $REJECT_DIR…"');
    lines.push('');

    for (var i = 0; i < rejected.length; i++) {
      var name = rejected[i].file.name;
      lines.push('mv -- "$SOURCE_DIR"/' + quoteShell(name) + ' "$REJECT_DIR"/');
    }

    lines.push('');
    lines.push('echo "Terminé."');

    var blob = new Blob([lines.join('\n')], { type: 'text/x-shellscript' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'deplacer-rejectes.sh';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    utils.showStatus(exportNoteEl, 'Script généré : ' + rejected.length + ' photo(s) à déplacer.', 'ok');
    exportNoteEl.classList.remove('addon-hidden');

    showReport(rejected.length);
  }

  function exportList() {
    var rejected = getRejected();
    if (rejected.length === 0) {
      utils.showStatus(exportNoteEl, 'Aucune photo marquée « supprimer ».', 'err');
      exportNoteEl.classList.remove('addon-hidden');
      return;
    }
    var lines = [];
    lines.push('Photos à supprimer : Culling (Emotions en pixels)');
    lines.push('Total : ' + rejected.length);
    lines.push('');
    for (var i = 0; i < rejected.length; i++) {
      lines.push(rejected[i].file.name);
    }
    var blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'photos-a-supprimer.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    utils.showStatus(exportNoteEl, 'Liste exportée (' + rejected.length + ' photo(s)).', 'ok');
    exportNoteEl.classList.remove('addon-hidden');
  }

  function quoteShell(value) {
    return "'" + value.replace(/'/g, "'\\''") + "'";
  }

  function showReport(count) {
    reportContentEl.innerHTML =
      '<p><strong>Photos marquées « supprimer » :</strong> ' + count + '</p>' +
      '<p>Le script généré déplacera ces fichiers depuis votre dossier source vers le dossier de rejet indiqué.</p>' +
      '<p>Rendez le script exécutable (chmod +x) puis lancez-le dans un terminal.</p>';
    reportSection.classList.remove('addon-hidden');
  }

  // ── Démarrage ───────────────────────────────────────────────────
  init();
})();