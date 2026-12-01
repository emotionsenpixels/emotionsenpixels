/* ==========================================================================
   add-on/metadonnees-copyright/script.js
   Lecteur de métadonnées EXIF/IPTC/XMP + écriture copyright.
   Tout le traitement est côté client. L’export JPEG modifie le segment APP1
   (EXIF) sans recompression de l’image.
   ========================================================================== */

(function () {
  'use strict';

  var utils = window.AddonUtils;

  // ── Éléments DOM ──────────────────────────────────────────────────────
  var fileInput = document.getElementById('meta-file');
  var dropzone = document.getElementById('meta-dropzone');
  var previewWrapper = document.getElementById('meta-preview-wrapper');
  var previewImg = document.getElementById('meta-preview');
  var caption = document.getElementById('meta-caption');
  var statusEl = document.getElementById('meta-status');
  var errorEl = document.getElementById('meta-error');
  var metadataSection = document.getElementById('meta-metadata');
  var copyrightSection = document.getElementById('meta-copyright');

  var groupExif = document.getElementById('meta-group-exif');
  var groupIptc = document.getElementById('meta-group-iptc');
  var groupXmp = document.getElementById('meta-group-xmp');
  var groupGps = document.getElementById('meta-group-gps');

  var authorInput = document.getElementById('meta-author');
  var rightsInput = document.getElementById('meta-rights');
  var urlInput = document.getElementById('meta-url');
  var contactInput = document.getElementById('meta-contact');

  var removeGpsBtn = document.getElementById('meta-remove-gps');
  var exportBtn = document.getElementById('meta-export');

  // ── État ──────────────────────────────────────────────────────────────
  var currentFile = null;
  var currentArrayBuffer = null;
  var currentExifData = null;
  var currentPreviewUrl = null;
  var gpsRemoved = false;

  // ── Initialisation ────────────────────────────────────────────────────
  function init() {
    // Charger le copyright depuis localStorage
    loadCopyrightFromStorage();

    // Écouteurs sur les champs copyright (auto-save)
    [authorInput, rightsInput, urlInput, contactInput].forEach(function (input) {
      input.addEventListener('input', saveCopyrightToStorage);
    });

    // Sélecteur de fichier
    fileInput.addEventListener('change', function (e) {
      if (e.target.files.length) handleFile(e.target.files[0]);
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
      var files = e.dataTransfer.files;
      if (files.length) handleFile(files[0]);
    });

    // Dropzone cliquable
    dropzone.addEventListener('click', function () {
      fileInput.click();
    });

    // Boutons
    removeGpsBtn.addEventListener('click', handleRemoveGps);
    exportBtn.addEventListener('click', handleExport);
  }

  // ── localStorage ──────────────────────────────────────────────────────
  function loadCopyrightFromStorage() {
    try {
      var stored = localStorage.getItem('eep-meta-copyright');
      if (stored) {
        var data = JSON.parse(stored);
        if (data.author) authorInput.value = data.author;
        if (data.rights) rightsInput.value = data.rights;
        if (data.url) urlInput.value = data.url;
        if (data.contact) contactInput.value = data.contact;
      }
    } catch (e) {
      // Ignorer les erreurs de lecture
    }
  }

  function saveCopyrightToStorage() {
    try {
      var data = {
        author: authorInput.value,
        rights: rightsInput.value,
        url: urlInput.value,
        contact: contactInput.value
      };
      localStorage.setItem('eep-meta-copyright', JSON.stringify(data));
    } catch (e) {
      // Ignorer les erreurs d'écriture
    }
  }

  // ── Traitement du fichier ─────────────────────────────────────────────
  function handleFile(file) {
    currentFile = file;
    currentArrayBuffer = null;
    currentExifData = null;
    gpsRemoved = false;

    resetUI();

    utils.showStatus(statusEl, 'Lecture du fichier…', 'ok');
    currentPreviewUrl = URL.createObjectURL(file);

    utils.readArrayBuffer(file).then(function (buffer) {
      currentArrayBuffer = buffer;
      return utils.loadImage(currentPreviewUrl);
    }).then(function (img) {
      previewImg.src = currentPreviewUrl;
      previewImg.alt = 'Aperçu : ' + currentFile.name;
      previewWrapper.classList.remove('addon-hidden');
      previewImg.classList.add('is-visible');

      var dims = img.width + ' × ' + img.height;
      caption.textContent = currentFile.name + ' · ' + dims + ' · ' + utils.formatBytes(currentFile.size);
      caption.classList.remove('addon-hidden');

      return readExif(currentArrayBuffer);
    }).then(function (exif) {
      currentExifData = exif;
      displayMetadata(exif);
      utils.showStatus(statusEl, 'Métadonnées lues avec succès.', 'ok');
      metadataSection.classList.remove('addon-hidden');
      copyrightSection.classList.remove('addon-hidden');
    }).catch(function (err) {
      console.error(err);
      utils.showStatus(errorEl, 'Erreur : ' + (err.message || err), 'err');
      errorEl.classList.remove('addon-hidden');
      utils.hideStatus(statusEl);
    });
  }

  function resetUI() {
    if (currentPreviewUrl) {
      URL.revokeObjectURL(currentPreviewUrl);
      currentPreviewUrl = null;
    }
    previewWrapper.classList.add('addon-hidden');
    previewImg.classList.remove('is-visible');
    caption.textContent = '';
    metadataSection.classList.add('addon-hidden');
    copyrightSection.classList.add('addon-hidden');
    groupExif.innerHTML = '';
    groupIptc.innerHTML = '';
    groupXmp.innerHTML = '';
    groupGps.innerHTML = '';
    [groupExif, groupIptc, groupXmp, groupGps].forEach(function (group) {
      group.parentElement.style.display = '';
    });
    removeGpsBtn.disabled = false;
    removeGpsBtn.textContent = 'Supprimer les données GPS';
    utils.hideStatus(statusEl);
    utils.hideStatus(errorEl);
  }

  // ── Lecture EXIF avec exifr ───────────────────────────────────────────
  function readExif(arrayBuffer) {
    // exifr est exposé globalement via le bundle UMD
    if (typeof exifr === 'undefined') {
      throw new Error('La bibliothèque exifr n’est pas chargée.');
    }
    return exifr.parse(arrayBuffer, { xmp: true, iptc: true, gps: true });
  }

  // ── Affichage des métadonnées ─────────────────────────────────────────
  function displayMetadata(exif) {
    var keys = Object.keys(exif);
    if (keys.length === 0) {
      groupExif.innerHTML = '<p style="color: var(--fg-faint); font-size: 0.85rem;">Aucune métadonnée trouvée.</p>';
      return;
    }

    // EXIF (tags courants)
    var exifFields = [
      ['Make', 'Boîtier'],
      ['Model', 'Modèle'],
      ['ImageDescription', 'Description'],
      ['Artist', 'Auteur'],
      ['Copyright', 'Copyright'],
      ['DateTime', 'Date/heure'],
      ['ExposureTime', 'Vitesse'],
      ['FNumber', 'Ouverture'],
      ['ISOSpeedRatings', 'ISO'],
      ['FocalLength', 'Focale'],
      ['LensMake', 'Objectif (marque)'],
      ['LensModel', 'Objectif (modèle)'],
      ['Orientation', 'Orientation']
    ];
    renderGroup(groupExif, exifFields, exif);

    // IPTC
    var iptcFields = [
      ['ObjectName', 'Nom de l’objet'],
      ['Headline', 'Titre'],
      ['Caption', 'Légende'],
      ['Byline', 'Auteur'],
      ['CopyrightNotice', 'Copyright'],
      ['DateCreated', 'Date de création'],
      ['City', 'Ville'],
      ['Country', 'Pays']
    ];
    renderGroup(groupIptc, iptcFields, exif);

    // XMP
    var xmpFields = [
      ['xmpRights:UsageTerms', 'Conditions d’utilisation'],
      ['xmpRights:WebStatement', 'Déclaration web'],
      ['dc:creator', 'Créateur'],
      ['dc:rights', 'Droits']
    ];
    renderGroup(groupXmp, xmpFields, exif);

    // GPS
    var gpsFields = [
      ['GPSLatitude', 'Latitude'],
      ['GPSLongitude', 'Longitude'],
      ['GPSAltitude', 'Altitude'],
      ['GPSTimestamp', 'Horodatage']
    ];
    renderGroup(groupGps, gpsFields, exif);

    // Masquer les groupes vides
    [groupExif, groupIptc, groupXmp, groupGps].forEach(function (group) {
      if (group.children.length === 0 || (group.children.length === 1 && group.children[0].tagName === 'P')) {
        group.parentElement.style.display = 'none';
      }
    });
  }

  function renderGroup(container, fields, exif) {
    container.innerHTML = '';
    var hasAny = false;
    fields.forEach(function (field) {
      var key = field[0];
      var label = field[1];
      var val = exif[key];
      if (val !== undefined && val !== null && val !== '') {
        var row = document.createElement('div');
        row.className = 'addon-meta-row';
        var k = document.createElement('span');
        k.className = 'addon-meta-key';
        k.textContent = label;
        var v = document.createElement('span');
        v.className = 'addon-meta-value';
        v.textContent = String(val);
        row.appendChild(k);
        row.appendChild(v);
        container.appendChild(row);
        hasAny = true;
      }
    });
    if (!hasAny) {
      container.innerHTML = '<p style="color: var(--fg-faint); font-size: 0.85rem;">Aucune donnée.</p>';
    }
  }

  // ── Basculement des groupes ───────────────────────────────────────────
  window.metaToggleGroup = function (header) {
    var body = header.nextElementSibling;
    body.classList.toggle('is-open');
    header.classList.toggle('is-open');
    header.setAttribute('aria-expanded', String(header.classList.contains('is-open')));
  };

  // ── Suppression GPS ───────────────────────────────────────────────────
  function handleRemoveGps() {
    if (!currentArrayBuffer) return;
    gpsRemoved = true;
    utils.showStatus(statusEl, 'Les données GPS seront supprimées à l’export.', 'ok');
    removeGpsBtn.disabled = true;
    removeGpsBtn.textContent = 'GPS désactivé';
  }

  // ── Export JPEG (modification APP1 sans recompression) ────────────────
  function handleExport() {
    if (!currentArrayBuffer || !currentFile) {
      utils.showStatus(errorEl, 'Aucune image à exporter.', 'err');
      errorEl.classList.remove('addon-hidden');
      return;
    }

    exportBtn.disabled = true;
    exportBtn.textContent = 'Export en cours…';
    utils.hideStatus(errorEl);

    try {
      var jpeg = modifyJpegExif(currentArrayBuffer);
      downloadJpeg(jpeg, currentFile.name);
      utils.showStatus(statusEl, 'Export terminé : ' + utils.formatBytes(jpeg.byteLength), 'ok');
    } catch (err) {
      console.error(err);
      utils.showStatus(errorEl, 'Erreur d’export : ' + (err.message || err), 'err');
      errorEl.classList.remove('addon-hidden');
    } finally {
      exportBtn.disabled = false;
      exportBtn.textContent = 'Exporter le JPEG';
    }
  }

  /* ————————————————————————————————————————————————————————
     Manipulation du segment APP1 (EXIF) d’un fichier JPEG.
     Lit le buffer, trouve l’APP1, met à jour/insère les tags
     Artist (0x013F), Copyright (0x8298), ImageDescription (0x010E),
     optionnellement supprime le GPS IFD.
     Retourne un nouvel ArrayBuffer.
     ———————————————————————————————————————————————————————— */
  function modifyJpegExif(buffer) {
    var bytes = new Uint8Array(buffer);
    var author = authorInput.value.trim();
    var rights = rightsInput.value.trim();
    var desc = ''; // ImageDescription (non éditable ici pour simplifier)

    // Trouver tous les segments APP1 (0xFFE1)
    var app1Segments = [];
    var i = 0;
    while (i < bytes.length - 1) {
      if (bytes[i] === 0xFF && bytes[i + 1] === 0xE1) {
        // longueur du segment (2 octets, big-endian)
        if (i + 3 >= bytes.length) break;
        var segLen = (bytes[i + 2] << 8) | bytes[i + 3];
        var segEnd = i + 2 + segLen;
        if (segEnd > bytes.length) break;
        app1Segments.push({ start: i, length: segLen, end: segEnd });
        i = segEnd;
      } else if (bytes[i] === 0xFF && bytes[i + 1] >= 0xC0 && bytes[i + 1] <= 0xCF && bytes[i + 1] !== 0xC4 && bytes[i + 1] !== 0xC8 && bytes[i + 1] !== 0xCC) {
        // Début des données d'image (SOF) — stop
        break;
      } else {
        i++;
      }
    }

    // Construire le nouveau EXIF TIFF
    var newExifBytes = buildExifTiff(author, rights, desc, gpsRemoved ? null : null);

    // Pour l'instant, on remplace le premier APP1 trouvé ou on en insère un nouveau
    if (app1Segments.length > 0) {
      var seg = app1Segments[0];
      // Nouveau contenu APP1 : marqueur + longueur + "Exif\0\0" + données TIFF
      var newSegLen = 2 + 6 + newExifBytes.length;
      var newSegment = new Uint8Array(2 + newSegLen);
      newSegment[0] = 0xFF;
      newSegment[1] = 0xE1;
      newSegment[2] = (newSegLen >> 8) & 0xFF;
      newSegment[3] = newSegLen & 0xFF;
      newSegment.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 4); // "Exif\0\0"
      newSegment.set(newExifBytes, 10);

      var result = new Uint8Array(bytes.length - (seg.end - seg.start) + newSegment.length);
      result.set(bytes.subarray(0, seg.start), 0);
      result.set(newSegment, seg.start);
      result.set(bytes.subarray(seg.end), seg.start + newSegment.length);
      return result.buffer;
    } else {
      // Aucun APP1 existant : insérer avant le premier segment non-APP (avant SOF ou DQT)
      var insertPos = findInsertPosition(bytes);
      var newSegLen = 2 + 6 + newExifBytes.length;
      var newSegment = new Uint8Array(2 + newSegLen);
      newSegment[0] = 0xFF;
      newSegment[1] = 0xE1;
      newSegment[2] = (newSegLen >> 8) & 0xFF;
      newSegment[3] = newSegLen & 0xFF;
      newSegment.set([0x45, 0x78, 0x69, 0x66, 0x00, 0x00], 4);
      newSegment.set(newExifBytes, 10);

      var result = new Uint8Array(bytes.length + newSegment.length);
      result.set(bytes.subarray(0, insertPos), 0);
      result.set(newSegment, insertPos);
      result.set(bytes.subarray(insertPos), insertPos + newSegment.length);
      return result.buffer;
    }
  }

  /* Trouver la position d'insertion d'un segment APP1 (avant le premier
     marqueur de démarrage de frame ou avant les données d'entropie) */
  function findInsertPosition(bytes) {
    var i = 0;
    // SOI (0xFFD8) toujours à l'offset 0
    if (bytes[0] === 0xFF && bytes[1] === 0xD8) i = 2;
    while (i < bytes.length - 1) {
      if (bytes[i] === 0xFF && bytes[i + 1] === 0xE0) {
        // APP0 (JFIF) — sauter ce segment
        if (i + 3 < bytes.length) {
          var len = (bytes[i + 2] << 8) | bytes[i + 3];
          i += 2 + len;
        } else break;
      } else if (bytes[i] === 0xFF && bytes[i + 1] === 0xDB) {
        // DQT — insérer avant
        return i;
      } else if (bytes[i] === 0xFF && bytes[i + 1] >= 0xC0 && bytes[i + 1] <= 0xCF) {
        // SOF — insérer avant
        return i;
      } else {
        i++;
      }
    }
    return i;
  }

  /* Construire un bloc TIFF EXIF minimal avec les tags spécifiés.
     Retourne un Uint8Array.
  */
  function buildExifTiff(author, rights, desc, keepGps) {
    // Ordre des octets : little-endian (II)
    var tiff = [];
    tiff.push(0x49, 0x49); // "II"
    tiff.push(0x2A, 0x00); // magic 42
    tiff.push(0x08, 0x00, 0x00, 0x00); // offset vers IFD0 = 8

    // Préparer les entrées IFD0
    var entries = [];

    // Tag 0x010E ImageDescription (ASCII)
    if (desc) {
      entries.push({ tag: 0x010E, type: 2, count: desc.length + 1, value: desc + '\0' });
    }
    // Tag 0x013F Artist (ASCII)
    if (author) {
      entries.push({ tag: 0x013F, type: 2, count: author.length + 1, value: author + '\0' });
    }
    // Tag 0x8298 Copyright (ASCII)
    if (rights) {
      entries.push({ tag: 0x8298, type: 2, count: rights.length + 1, value: rights + '\0' });
    }

    var numEntries = entries.length;
    var ifd0Size = 2 + numEntries * 12 + 4; // numEntries + entries + nextIFD offset

    // Construire le bloc des valeurs (pour les chaînes > 4 octets)
    var valuesBlock = [];
    var valueOffsets = {};
    var offsetPtr = ifd0Size; // les valeurs commencent après IFD0

    entries.forEach(function (entry, idx) {
      var valBytes = strToBytes(entry.value);
      if (valBytes.length <= 4) {
        // Valeur inline
        valueOffsets[idx] = null; // inline
      } else {
        // Valeur à un offset
        valueOffsets[idx] = offsetPtr;
        valuesBlock.push.apply(valuesBlock, valBytes);
        // padding pour alignement pair
        if (valuesBlock.length % 2 !== 0) valuesBlock.push(0);
        offsetPtr += valuesBlock.length;
        // Recalculer (un peu simpliste mais fonctionne)
      }
    });

    // Reconstruire proprement : d'abord IFD0, puis les valeurs
    var ifd0Data = [];
    ifd0Data.push((numEntries >> 8) & 0xFF, numEntries & 0xFF);

    entries.forEach(function (entry, idx) {
      var valBytes = strToBytes(entry.value);
      var inline = valBytes.length <= 4;
      var off = inline ? null : (ifd0Size + getValuesOffsetBefore(idx, entries, strToBytes, ifd0Size));

      // Tag (2 octets)
      ifd0Data.push((entry.tag >> 8) & 0xFF, entry.tag & 0xFF);
      // Type (2 octets) — 2 = ASCII
      ifd0Data.push(0x00, 0x02);
      // Count (4 octets)
      var count = entry.count;
      ifd0Data.push((count >>> 24) & 0xFF, (count >>> 16) & 0xFF, (count >>> 8) & 0xFF, count & 0xFF);
      // Value / Offset (4 octets)
      if (inline) {
        for (var b = 0; b < 4; b++) {
          ifd0Data.push(b < valBytes.length ? valBytes[b] : 0);
        }
      } else {
        ifd0Data.push((off >>> 24) & 0xFF, (off >>> 16) & 0xFF, (off >>> 8) & 0xFF, off & 0xFF);
      }
    });

    // Next IFD offset (0 = pas d'IFD1)
    ifd0Data.push(0, 0, 0, 0);

    // Ajouter les valeurs hors-ligne
    var allBytes = ifd0Data.slice();
    entries.forEach(function (entry, idx) {
      var valBytes = strToBytes(entry.value);
      if (valBytes.length > 4) {
        allBytes.push.apply(allBytes, valBytes);
      }
    });

    return new Uint8Array(allBytes);
  }

  /* Calcule l'offset de la valeur hors-ligne pour l'entrée idx. */
  function getValuesOffsetBefore(idx, entries, strToBytesFn, ifd0Size) {
    var offset = 0;
    for (var j = 0; j < idx; j++) {
      var vb = strToBytesFn(entries[j].value);
      if (vb.length > 4) {
        offset += vb.length;
        if (offset % 2 !== 0) offset += 1;
      }
    }
    return ifd0Size + offset;
  }

  function strToBytes(str) {
    var bytes = [];
    for (var i = 0; i < str.length; i++) {
      bytes.push(str.charCodeAt(i));
    }
    return bytes;
  }

  /* Télécharge un tableau d'octets comme fichier JPEG. */
  function downloadJpeg(buffer, originalName) {
    var blob = new Blob([buffer], { type: 'image/jpeg' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    var base = utils.stripExtension(originalName) || 'photo';
    a.href = url;
    a.download = base + '-avec-copyright.jpg';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  window.addEventListener('beforeunload', function () {
    if (currentPreviewUrl) URL.revokeObjectURL(currentPreviewUrl);
  });

  // ── Démarrage ─────────────────────────────────────────────────────────
  init();
})();