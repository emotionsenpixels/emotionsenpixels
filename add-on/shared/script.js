/* ==========================================================================
   add-on/shared/script.js
   Utilitaires partagés entre les outils add-ons.
   Expose un objet global AddonUtils (pas de modules ES, pour cohérence
   avec le site principal qui utilise des balises <script> classiques).
   ========================================================================== */

(function () {
  'use strict';

  var AddonUtils = {};

  /* Formate un nombre d'octets en taille lisible */
  AddonUtils.formatBytes = function (bytes, decimals) {
    if (decimals === undefined) decimals = 2;
    if (!bytes || bytes === 0) return '0 o';
    var k = 1024;
    var dm = decimals < 0 ? 0 : decimals;
    var sizes = ['o', 'Ko', 'Mo', 'Go'];
    var i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  /* Lit un fichier comme ArrayBuffer */
  AddonUtils.readArrayBuffer = function (file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsArrayBuffer(file);
    });
  };

  /* Lit un fichier comme Data URL (prévisualisation) */
  AddonUtils.readDataURL = function (file) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onload = function () { resolve(reader.result); };
      reader.onerror = function () { reject(reader.error); };
      reader.readAsDataURL(file);
    });
  };

  /* Crée une image à partir d'une Data URL */
  AddonUtils.loadImage = function (dataURL) {
    return new Promise(function (resolve, reject) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { reject(new Error('Impossible de charger l’image')); };
      img.src = dataURL;
    });
  };

  /* Dessine une image sur un canvas et retourne le canvas */
  AddonUtils.imageToCanvas = function (img, maxWidth) {
    if (maxWidth === undefined) maxWidth = null;
    var canvas = document.createElement('canvas');
    var w = img.width;
    var h = img.height;
    if (maxWidth && w > maxWidth) {
      h = Math.round((h * maxWidth) / w);
      w = maxWidth;
    }
    canvas.width = w;
    canvas.height = h;
    var ctx = canvas.getContext('2d');
    ctx.drawImage(img, 0, 0, w, h);
    return canvas;
  };

  /* Attente simple (throttle traitement par lots) */
  AddonUtils.sleep = function (ms) {
    return new Promise(function (resolve) { setTimeout(resolve, ms); });
  };

  /* Extrait le nom sans extension */
  AddonUtils.stripExtension = function (filename) {
    var lastDot = filename.lastIndexOf('.');
    if (lastDot === -1) return filename;
    return filename.slice(0, lastDot);
  };

  /* Extrait l'extension */
  AddonUtils.getExtension = function (filename) {
    var lastDot = filename.lastIndexOf('.');
    if (lastDot === -1) return '';
    return filename.slice(lastDot + 1).toLowerCase();
  };

  /* Affiche un message de statut */
  AddonUtils.showStatus = function (element, message, type) {
    if (type === undefined) type = 'ok';
    element.textContent = message;
    element.className = 'addon-status';
    element.classList.add(type === 'ok' ? 'is-success' : 'is-error');
    element.classList.add('is-visible');
  };

  /* Masque le statut */
  AddonUtils.hideStatus = function (element) {
    element.classList.remove('is-visible');
  };

  window.AddonUtils = AddonUtils;
})();