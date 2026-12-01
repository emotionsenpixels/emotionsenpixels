/* ==========================================================================
   add-on/filigrane-lot-a9m4/script.js
   Filigrane en lot : texte ou image, 9 positions, ZIP de sortie, rapport.
   Tout le traitement est côté client (canvas + JSZip).
   ========================================================================== */

(function () {
  'use strict';

  var utils = window.AddonUtils;
  var JSZip = window.JSZip;

  // ── Éléments DOM ──────────────────────────────────────────────────────
  var fileInput = document.getElementById('wm-files');
  var dropzone = document.getElementById('wm-dropzone');
  var fileListEl = document.getElementById('wm-file-list');
  var fileCountEl = document.getElementById('wm-file-count');
  var fileItemsEl = document.getElementById('wm-file-items');
  var clearFilesBtn = document.getElementById('wm-clear-files');
  var metadataOptions = document.getElementById('wm-metadata-opt');
  var exportOptions = document.getElementById('wm-export-opt');

  var statusEl = document.getElementById('wm-status');
  var progressEl = document.getElementById('wm-progress');
  var progressBar = document.getElementById('wm-progress-bar');
  var cancelBtn = document.getElementById('wm-cancel');

  var previewCard = document.getElementById('wm-preview');
  var canvas = document.getElementById('wm-canvas');
  var previewInfo = document.getElementById('wm-preview-info');

  var typeSelect = document.getElementById('wm-type');
  var textFields = document.getElementById('wm-text-fields');
  var imageFields = document.getElementById('wm-image-fields');

  var textInput = document.getElementById('wm-text');
  var fontSelect = document.getElementById('wm-font');
  var sizeInput = document.getElementById('wm-size');
  var colorInput = document.getElementById('wm-color');
  var opacityInput = document.getElementById('wm-opacity');

  var logoInput = document.getElementById('wm-logo');
  var logoSizeInput = document.getElementById('wm-logo-size');
  var logoOpacityInput = document.getElementById('wm-logo-opacity');

  var rotationInput = document.getElementById('wm-rotation');
  var tileCheckbox = document.getElementById('wm-tile');
  var positionBtns = document.querySelectorAll('.addon-pos-btn');
  var marginInput = document.getElementById('wm-margin');

  var writeMetaCheckbox = document.getElementById('wm-write-meta');
  var metaAuthorInput = document.getElementById('wm-meta-author');
  var metaRightsInput = document.getElementById('wm-meta-rights');

  var resizeCheckbox = document.getElementById('wm-resize');
  var maxWidthInput = document.getElementById('wm-max-width');
  var qualityInput = document.getElementById('wm-quality');
  var qualityVal = document.getElementById('wm-quality-val');
  var suffixInput = document.getElementById('wm-suffix');
  var sizeValue = document.getElementById('wm-size-val');
  var opacityValue = document.getElementById('wm-opacity-val');
  var logoSizeValue = document.getElementById('wm-logo-size-val');
  var logoOpacityValue = document.getElementById('wm-logo-opacity-val');
  var rotationValue = document.getElementById('wm-rotation-val');

  var processBtn = document.getElementById('wm-process');
  var downloadReportBtn = document.getElementById('wm-download-report');
  var reportCard = document.getElementById('wm-report');
  var reportContent = document.getElementById('wm-report-content');
  var errorEl = document.getElementById('wm-error');

  // ── État ──────────────────────────────────────────────────────────────
  var files = [];               // { file, url, name, size }
  var previewFile = null;       // fichier sélectionné pour l'aperçu
  var previewImg = null;        // Image object pour l'aperçu
  var logoImg = null;           // Image object pour le logo
  var currentPos = 'c';         // position courante
  var abortController = null;
  var isProcessing = false;
  var results = [];             // { name, ok, error, size }

  // ── Initialisation ────────────────────────────────────────────────────
  function init() {
    // Sélecteur de fichiers
    fileInput.addEventListener('change', function (e) {
      addFiles(Array.from(e.target.files));
    });

    // Drag & drop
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
      addFiles(Array.from(e.dataTransfer.files));
    });
    dropzone.addEventListener('click', function () {
      fileInput.click();
    });

    // Vider la liste
    clearFilesBtn.addEventListener('click', function () {
      files.forEach(function (item) { URL.revokeObjectURL(item.url); });
      files = [];
      selectPreviewFile(null);
      renderFileList();
      updatePreviewCardVisibility();
    });

    // Type de filigrane
    typeSelect.addEventListener('change', function () {
      if (typeSelect.value === 'text') {
        textFields.classList.remove('addon-hidden');
        imageFields.classList.add('addon-hidden');
      } else {
        textFields.classList.add('addon-hidden');
        imageFields.classList.remove('addon-hidden');
      }
      drawPreview();
    });

    // Logo
    logoInput.addEventListener('change', function (e) {
      if (e.target.files.length) {
        loadLogoImage(e.target.files[0]);
      }
    });

    // Tous les réglages → redessiner l'aperçu
    [textInput, fontSelect, sizeInput, colorInput, opacityInput,
     logoSizeInput, logoOpacityInput, rotationInput, tileCheckbox, marginInput].forEach(function (el) {
      el.addEventListener('input', drawPreview);
    });
    [sizeInput, opacityInput, logoSizeInput, logoOpacityInput, rotationInput].forEach(function (el) {
      el.addEventListener('input', updateRangeLabels);
    });
    qualityInput.addEventListener('input', function () {
      qualityVal.textContent = qualityInput.value + '%';
    });
    updateRangeLabels();

    // Position 9 positions
    positionBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
      positionBtns.forEach(function (b) {
        b.classList.remove('is-active');
        b.setAttribute('aria-pressed', 'false');
      });
        btn.classList.add('is-active');
      btn.setAttribute('aria-pressed', 'true');
        currentPos = btn.dataset.pos;
        drawPreview();
      });
    });

    // Boutons principaux
    processBtn.addEventListener('click', handleProcess);
    cancelBtn.addEventListener('click', function () {
      if (abortController) abortController.abort();
    });

    // Afficher/masquer selon état
    renderFileList();
  }

  // ── Gestion des fichiers ──────────────────────────────────────────────
  function addFiles(newFiles) {
    var added = 0;
    newFiles.forEach(function (f) {
      if (!f.type || !f.type.startsWith('image/')) return;
      // Éviter les doublons par nom
      if (files.some(function (x) { return x.name === f.name && x.size === f.size; })) return;
      files.push({
        file: f,
        name: f.name,
        size: f.size,
        url: URL.createObjectURL(f)
      });
      added++;
    });
    renderFileList();
    updatePreviewCardVisibility();
    if (added && !previewFile) {
      selectPreviewFile(files[0]);
    }
    utils.showStatus(statusEl, added + ' fichier(s) ajouté(s).', 'ok');
  }

  function renderFileList() {
    fileCountEl.textContent = '(' + files.length + ' fichier' + (files.length > 1 ? 's' : '') + ')';
    fileItemsEl.innerHTML = '';
    files.forEach(function (item, idx) {
      var div = document.createElement('div');
      div.className = 'addon-file-item';
      if (item === previewFile) div.classList.add('is-active');
      var name = document.createElement('span');
      name.className = 'addon-file-name';
      name.textContent = item.name;
      var size = document.createElement('span');
      size.className = 'addon-file-size';
      size.textContent = utils.formatBytes(item.size);
      var status = document.createElement('span');
      status.className = 'addon-file-status';
      status.textContent = '⬜';
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn btn-ghost';
      remove.textContent = '✕';
      remove.style.fontSize = '0.9rem';
      remove.style.padding = '0.15rem 0.5rem';
      remove.addEventListener('click', function (e) {
        e.stopPropagation();
        if (item.url) URL.revokeObjectURL(item.url);
        files.splice(idx, 1);
        if (previewFile === item) {
          previewFile = files.length ? files[0] : null;
          selectPreviewFile(previewFile);
        }
        renderFileList();
        updatePreviewCardVisibility();
      });
      div.appendChild(name);
      div.appendChild(size);
      div.appendChild(status);
      div.appendChild(remove);
      div.addEventListener('click', function () {
        selectPreviewFile(item);
        renderFileList();
        drawPreview();
      });
      fileItemsEl.appendChild(div);
    });
  }

  function selectPreviewFile(item) {
    previewFile = item;
    if (item) {
      utils.loadImage(item.url).then(function (img) {
        previewImg = img;
        drawPreview();
      }).catch(function (err) {
        utils.showStatus(errorEl, 'Impossible de prévisualiser ' + item.name + ' : ' + (err.message || err), 'err');
        errorEl.classList.remove('addon-hidden');
      });
    } else {
      previewImg = null;
      canvas.width = 0;
      canvas.height = 0;
      previewInfo.textContent = '';
      previewCard.classList.add('addon-hidden');
    }
  }

  function updatePreviewCardVisibility() {
    if (files.length === 0) {
      fileListEl.classList.add('addon-hidden');
      previewCard.classList.add('addon-hidden');
      metadataOptions.classList.add('addon-hidden');
      exportOptions.classList.add('addon-hidden');
      processBtn.disabled = true;
    } else {
      fileListEl.classList.remove('addon-hidden');
      metadataOptions.classList.remove('addon-hidden');
      exportOptions.classList.remove('addon-hidden');
      processBtn.disabled = false;
    }
  }

  function updateRangeLabels() {
    sizeValue.textContent = sizeInput.value + ' %';
    opacityValue.textContent = opacityInput.value + ' %';
    logoSizeValue.textContent = logoSizeInput.value + ' %';
    logoOpacityValue.textContent = logoOpacityInput.value + ' %';
    rotationValue.textContent = rotationInput.value + '°';
  }

  // ── Aperçu du filigrane ───────────────────────────────────────────────
  function loadLogoImage(file) {
    utils.readDataURL(file).then(function (dataURL) {
      var img = new Image();
      img.onload = function () {
        logoImg = img;
        drawPreview();
      };
      img.onerror = function () {
        utils.showStatus(errorEl, 'Impossible de charger le logo.', 'err');
        errorEl.classList.remove('addon-hidden');
      };
      img.src = dataURL;
    }).catch(function (err) {
      utils.showStatus(errorEl, 'Erreur logo : ' + (err.message || err), 'err');
      errorEl.classList.remove('addon-hidden');
    });
  }

  function drawPreview() {
    if (!previewImg) return;

    var ctx = canvas.getContext('2d');
    var w = previewImg.width;
    var h = previewImg.height;

    // Limiter la taille de l'aperçu pour les performances
    var maxPreview = 900;
    var scale = 1;
    if (w > maxPreview) { scale = maxPreview / w; }
    var cw = Math.round(w * scale);
    var ch = Math.round(h * scale);

    canvas.width = cw;
    canvas.height = ch;

    ctx.clearRect(0, 0, cw, ch);
    ctx.drawImage(previewImg, 0, 0, cw, ch);

    applyWatermarkToCanvas(ctx, cw, ch, scale);

    previewCard.classList.remove('addon-hidden');
    previewInfo.textContent = previewFile.name + ' · ' + w + ' × ' + h;
  }

  function applyWatermarkToCanvas(ctx, cw, ch, scale) {
    ctx.save();

    if (typeSelect.value === 'text') {
      drawTextWatermark(ctx, cw, ch, scale);
    } else {
      drawImageWatermark(ctx, cw, ch, scale);
    }

    ctx.restore();
  }

  function drawTextWatermark(ctx, cw, ch, scale) {
    var text = textInput.value.trim();
    if (!text) return;

    var pct = parseFloat(sizeInput.value) || 8;
    var fontSize = Math.max(10, Math.min(cw, ch) * (pct / 100));
    var opacity = parseFloat(opacityInput.value) / 100;
    var rotation = parseFloat(rotationInput.value) || 0;
    var tile = tileCheckbox.checked;

    ctx.font = '600 ' + fontSize + 'px ' + fontSelect.value;
    ctx.fillStyle = colorInput.value;
    ctx.globalAlpha = opacity;
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'center';

    var metrics = ctx.measureText(text);
    var textW = metrics.width;
    var textH = fontSize;

    var positions = getPositions(cw, ch, textW, textH, rotation, tile);

    positions.forEach(function (pos) {
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.fillText(text, 0, 0);
      ctx.restore();
    });
  }

  function drawImageWatermark(ctx, cw, ch, scale) {
    if (!logoImg) return;

    var pct = parseFloat(logoSizeInput.value) || 15;
    var opacity = parseFloat(logoOpacityInput.value) / 100;
    var rotation = parseFloat(rotationInput.value) || 0;
    var tile = tileCheckbox.checked;

    var ratio = logoImg.width / logoImg.height;
    var markW = Math.min(cw, ch) * (pct / 100);
    var markH = markW / ratio;

    var positions = getPositions(cw, ch, markW, markH, rotation, tile);

    positions.forEach(function (pos) {
      ctx.save();
      ctx.globalAlpha = opacity;
      ctx.translate(pos.x, pos.y);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.drawImage(logoImg, -markW / 2, -markH / 2, markW, markH);
      ctx.restore();
    });
  }

  /* Calcule les positions du filigrane selon la grille 9 positions,
     la rotation, le mode mosaïque et la marge. */
  function getPositions(cw, ch, w, h, rotation, tile) {
    var margin = parseFloat(marginInput.value) || 20;
    var positions = [];

    if (tile) {
      // Mosaïque : grille répétée
      var stepX = Math.max(w, cw * 0.15);
      var stepY = Math.max(h, ch * 0.15);
      for (var y = -stepY; y < ch + stepY; y += stepY) {
        for (var x = -stepX; x < cw + stepX; x += stepX) {
          positions.push({ x: x, y: y });
        }
      }
    } else {
      // Position unique
      var pos = getAnchorPosition(cw, ch, w, h);
      positions.push(pos);
    }
    return positions;
  }

  function getAnchorPosition(cw, ch, w, h) {
    var margin = parseFloat(marginInput.value) || 20;
    var x, y;
    switch (currentPos) {
      case 'nw': x = margin; y = margin; break;
      case 'n': x = cw / 2; y = margin; break;
      case 'ne': x = cw - margin; y = margin; break;
      case 'w': x = margin; y = ch / 2; break;
      case 'c': x = cw / 2; y = ch / 2; break;
      case 'e': x = cw - margin; y = ch / 2; break;
      case 'sw': x = margin; y = ch - margin; break;
      case 's': x = cw / 2; y = ch - margin; break;
      case 'se': x = cw - margin; y = ch - margin; break;
      default: x = cw / 2; y = ch / 2;
    }
    return { x: x, y: y };
  }

  // ── Traitement par lots ───────────────────────────────────────────────
  async function handleProcess() {
    if (!files.length || isProcessing) return;
    isProcessing = true;
    abortController = new AbortController();

    processBtn.disabled = true;
    cancelBtn.classList.remove('addon-hidden');
    downloadReportBtn.classList.add('addon-hidden');
    reportCard.classList.add('addon-hidden');
    errorEl.classList.add('addon-hidden');
    progressEl.classList.remove('addon-hidden');
    progressBar.style.width = '0%';
    results = [];

    utils.showStatus(statusEl, 'Traitement en cours (0 / ' + files.length + ')...', 'ok');

    try {
      var batchSize = 5;
      var zip = new JSZip();
      var folder = zip.folder('photos-filigranees');

      for (var i = 0; i < files.length; i += batchSize) {
        if (abortController.signal.aborted) throw new Error('Annulé par l’utilisateur');

        var batch = files.slice(i, i + batchSize);
        await Promise.all(batch.map(function (item) {
          return processOne(item, folder, abortController.signal);
        }));

        var done = Math.min(i + batchSize, files.length);
        progressBar.style.width = Math.round((done / files.length) * 100) + '%';
        utils.showStatus(statusEl, 'Traitement en cours (' + done + ' / ' + files.length + ')...', 'ok');

        // Petite pause pour laisser le navigateur respirer
        await utils.sleep(50);
      }

      if (abortController.signal.aborted) {
        utils.showStatus(statusEl, 'Traitement annulé.', 'ok');
        return;
      }

      // Générer le ZIP
      utils.showStatus(statusEl, 'Création de l’archive ZIP...', 'ok');
      var zipBlob = await zip.generateAsync({ type: 'blob', compression: 'DEFLATE' });

      var zipUrl = URL.createObjectURL(zipBlob);
      var a = document.createElement('a');
      a.href = zipUrl;
      a.download = 'photos-filigranees.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(zipUrl);

      // Rapport
      var okCount = results.filter(function (r) { return r.ok; }).length;
      var errCount = results.length - okCount;
      reportContent.replaceChildren();
      var summary = document.createElement('p');
      var successCount = document.createElement('strong');
      successCount.textContent = okCount;
      summary.appendChild(successCount);
      summary.appendChild(document.createTextNode(' photo(s) traitée(s) avec succès.'));
      if (errCount) {
        var failureCount = document.createElement('span');
        failureCount.className = 'is-error';
        failureCount.textContent = ' ' + errCount + ' échec(s).';
        summary.appendChild(failureCount);
      }
      reportContent.appendChild(summary);
      if (errCount) {
        var failures = document.createElement('ul');
        results.filter(function (r) { return !r.ok; }).forEach(function (r) {
          var failure = document.createElement('li');
          failure.textContent = r.name + ' : ' + r.error;
          failures.appendChild(failure);
        });
        reportContent.appendChild(failures);
      }
      reportCard.classList.remove('addon-hidden');
      downloadReportBtn.classList.remove('addon-hidden');

      utils.showStatus(statusEl, 'Terminé : ' + okCount + ' photo(s) dans le ZIP.', 'ok');
    } catch (err) {
      console.error(err);
      if (err.name === 'AbortError' || err.message === 'Annulé par l’utilisateur') {
        utils.showStatus(statusEl, 'Traitement annulé.', 'ok');
      } else {
        utils.showStatus(errorEl, 'Erreur : ' + (err.message || err), 'err');
        errorEl.classList.remove('addon-hidden');
      }
    } finally {
      isProcessing = false;
      processBtn.disabled = false;
      cancelBtn.classList.add('addon-hidden');
      progressEl.classList.add('addon-hidden');
      abortController = null;
    }
  }

  function processOne(item, folder, signal) {
    return new Promise(function (resolve) {
      if (signal.aborted) { resolve({ name: item.name, ok: false, error: 'Annulé' }); return; }
      var outputBuffer;

      utils.loadImage(item.url).then(function (img) {
        if (signal.aborted) { resolve({ name: item.name, ok: false, error: 'Annulé' }); return; }

        var w = img.width;
        var h = img.height;

        // Redimensionnement optionnel
        var scale = 1;
        if (resizeCheckbox.checked) {
          var maxW = parseInt(maxWidthInput.value, 10) || 2000;
          if (w > maxW) {
            scale = maxW / w;
          }
        }
        var cw = Math.round(w * scale);
        var ch = Math.round(h * scale);

        var canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        var ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, cw, ch);

        applyWatermarkToCanvas(ctx, cw, ch, scale);

        // Métadonnées copyright optionnelles (EXIF APP1)
        var ext = utils.getExtension(item.name).toLowerCase();
        var isJpeg = (ext === 'jpg' || ext === 'jpeg');

        if (isJpeg && writeMetaCheckbox.checked) {
          return canvasToBlob(canvas, 'image/jpeg', parseFloat(qualityInput.value) / 100).then(function (canvasBlob) {
          return utils.readArrayBuffer(canvasBlob).then(function (buf) {
            return writeExifCopyright(buf, metaAuthorInput.value, metaRightsInput.value);
          }).then(function (buf) {
            outputBuffer = buf;
          }).catch(function (err) {
            console.warn('Écriture EXIF échouée, export sans métadonnées :', err);
            return canvasToBlob(canvas, 'image/jpeg', parseFloat(qualityInput.value) / 100).then(function (b) {
              return utils.readArrayBuffer(b);
            }).then(function (buf) { outputBuffer = buf; });
          });
          });
        } else {
          return canvasToBlob(canvas, isJpeg ? 'image/jpeg' : 'image/png', isJpeg ? parseFloat(qualityInput.value) / 100 : undefined).then(function (b) {
            return utils.readArrayBuffer(b);
          }).then(function (buf) { outputBuffer = buf; });
        }
      }).then(function () {
        if (signal.aborted) { resolve({ name: item.name, ok: false, error: 'Annulé' }); return; }
        var sourceExtension = utils.getExtension(item.name).toLowerCase();
        var outExtension = sourceExtension === 'jpg' || sourceExtension === 'jpeg' ? '.jpg' : '.png';
        var outName = utils.stripExtension(item.name) + suffixInput.value + outExtension;
        folder.file(outName, outputBuffer);
        results.push({ name: item.name, ok: true, size: outputBuffer.byteLength });
        resolve({ name: item.name, ok: true });
      }).catch(function (err) {
        results.push({ name: item.name, ok: false, error: err.message || err });
        resolve({ name: item.name, ok: false, error: err.message || err });
      });
    });
  }

  window.addEventListener('beforeunload', function () {
    files.forEach(function (item) { URL.revokeObjectURL(item.url); });
  });

  /* Convertit un canvas en Blob puis résout avec le Blob. */
  function canvasToBlob(canvas, mime, quality) {
    return new Promise(function (resolve, reject) {
      canvas.toBlob(function (blob) {
        if (blob) resolve(blob);
        else reject(new Error('Impossible de créer le fichier image.'));
      }, mime, quality);
    });
  }

  /* Rapport de téléchargement (texte). */
  downloadReportBtn.addEventListener('click', function () {
    var lines = ['Rapport filigrane en lot | Emotions en pixels', 'Date : ' + new Date().toISOString(), ''];
    results.forEach(function (r) {
      lines.push((r.ok ? 'OK  ' : 'ERR ') + r.name + (r.error ? ': ' + r.error : ''));
    });
    var blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'rapport-filigrane.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  /* ── Écriture copyright EXIF (APP1) sans recompression ── */
  function writeExifCopyright(jpegBuffer, author, rights) {
    var bytes = new Uint8Array(jpegBuffer);

    // Construire les données TIFF EXIF
    var tiff = buildExifTiff(author, rights);

    // Segment APP1 : 0xFFE1 + longueur + "Exif\0\0" + TIFF
    var app1Payload = new Uint8Array(6 + tiff.length);
    app1Payload.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 0);
    app1Payload.set(tiff, 6);

    var segLen = 2 + app1Payload.length;
    var newSegment = new Uint8Array(2 + segLen);
    newSegment[0] = 0xFF;
    newSegment[1] = 0xE1;
    newSegment[2] = (segLen >> 8) & 0xFF;
    newSegment[3] = segLen & 0xFF;
    newSegment.set(app1Payload, 4);

    // Remplacer ou insérer l'APP1 (idem que l'outil métadonnées — simplifié : insérer avant le premier SOF/DQT)
    var app1Index = findApp1Index(bytes);
    var insertPos = findInsertPosition(bytes);

    var result;
    if (app1Index !== -1) {
      var seg = bytes.subarray(app1Index.start, app1Index.end);
      result = new Uint8Array(bytes.length - seg.length + newSegment.length);
      result.set(bytes.subarray(0, app1Index.start), 0);
      result.set(newSegment, app1Index.start);
      result.set(bytes.subarray(app1Index.end), app1Index.start + newSegment.length);
    } else {
      result = new Uint8Array(bytes.length + newSegment.length);
      result.set(bytes.subarray(0, insertPos), 0);
      result.set(newSegment, insertPos);
      result.set(bytes.subarray(insertPos), insertPos + newSegment.length);
    }
    return result.buffer;
  }

  function findApp1Index(bytes) {
    var i = 0;
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) i = 2;
    while (i < bytes.length - 1) {
      if (bytes[i] === 0xFF && bytes[i + 1] === 0xE1) {
        if (i + 3 < bytes.length) {
          var len = (bytes[i + 2] << 8) | bytes[i + 3];
          return { start: i, end: i + 2 + len };
        }
        break;
      } else if (bytes[i] === 0xFF && bytes[i + 1] >= 0xC0 && bytes[i + 1] <= 0xCF && bytes[i + 1] !== 0xC4 && bytes[i + 1] !== 0xC8 && bytes[i + 1] !== 0xCC) {
        break;
      } else if (bytes[i] === 0xFF && bytes[i + 1] !== 0xD8 && bytes[i + 1] !== 0xD9) {
        if (i + 3 < bytes.length) {
          var len = (bytes[i + 2] << 8) | bytes[i + 3];
          i += 2 + len;
        } else break;
      } else {
        i++;
      }
    }
    return -1;
  }

  function findInsertPosition(bytes) {
    var i = 0;
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) i = 2;
    while (i < bytes.length - 1) {
      if (bytes[i] === 0xFF && bytes[i + 1] === 0xE0) {
        if (i + 3 < bytes.length) {
          var len = (bytes[i + 2] << 8) | bytes[i + 3];
          i += 2 + len;
        } else break;
      } else if (bytes[i] === 0xFF && (bytes[i + 1] === 0xDB || (bytes[i + 1] >= 0xC0 && bytes[i + 1] <= 0xCF))) {
        return i;
      } else {
        i++;
      }
    }
    return i;
  }

  function buildExifTiff(author, rights) {
    var tiff = [];
    tiff.push(0x49, 0x49); // II little-endian
    tiff.push(0x2A, 0x00);
    tiff.push(0x08, 0x00, 0x00, 0x00); // IFD0 offset = 8

    var entries = [];
    if (author) entries.push({ tag: 0x013F, value: author + '\0' }); // Artist
    if (rights) entries.push({ tag: 0x8298, value: rights + '\0' }); // Copyright

    var numEntries = entries.length;
    var ifd0Size = 2 + numEntries * 12 + 4;

    var valuesBlock = [];
    var valueOffsets = [];
    var offsetPtr = ifd0Size;

    entries.forEach(function (entry) {
      var vb = strToBytes(entry.value);
      if (vb.length <= 4) {
        valueOffsets.push(null);
      } else {
        valueOffsets.push(offsetPtr);
        valuesBlock.push.apply(valuesBlock, vb);
        if (valuesBlock.length % 2 !== 0) valuesBlock.push(0);
        offsetPtr += vb.length + (vb.length % 2 !== 0 ? 1 : 0);
      }
    });

    var ifd0Data = [];
    ifd0Data.push((numEntries >> 8) & 0xFF, numEntries & 0xFF);

    entries.forEach(function (entry, idx) {
      var vb = strToBytes(entry.value);
      var inline = vb.length <= 4;
      var off = inline ? null : valueOffsets[idx];

      ifd0Data.push((entry.tag >> 8) & 0xFF, entry.tag & 0xFF);
      ifd0Data.push(0x00, 0x02); // type ASCII
      var count = vb.length;
      ifd0Data.push((count >>> 24) & 0xFF, (count >>> 16) & 0xFF, (count >>> 8) & 0xFF, count & 0xFF);
      if (inline) {
        for (var b = 0; b < 4; b++) ifd0Data.push(b < vb.length ? vb[b] : 0);
      } else {
        ifd0Data.push((off >>> 24) & 0xFF, (off >>> 16) & 0xFF, (off >>> 8) & 0xFF, off & 0xFF);
      }
    });

    ifd0Data.push(0, 0, 0, 0); // next IFD = 0

    var all = ifd0Data.slice();
    entries.forEach(function (entry) {
      var vb = strToBytes(entry.value);
      if (vb.length > 4) all.push.apply(all, vb);
    });

    return new Uint8Array(all);
  }

  function strToBytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i));
    return bytes;
  }

  // ── Démarrage ─────────────────────────────────────────────────────────
  init();
})();