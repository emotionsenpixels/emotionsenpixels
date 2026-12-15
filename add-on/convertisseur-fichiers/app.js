const MAX_FILE_SIZE = 50 * 1024 * 1024;
const IMAGE_FORMATS = ["png", "jpg", "webp", "bmp", "svg", "pdf"];
const PDF_FORMATS = ["png", "jpg", "webp", "txt", "md", "html"];
const IMAGE_EXTENSIONS = new Set(["png", "jpg", "jpeg", "webp", "bmp", "gif", "avif", "svg"]);
const TEXT_FORMATS = {
  txt: ["html", "md"],
  md: ["html", "txt"],
  html: ["txt", "md"],
  htm: ["txt", "md"],
  csv: ["json", "tsv", "html", "xml", "yaml"],
  tsv: ["json", "csv", "html", "xml", "yaml"],
  json: ["csv", "tsv", "xml", "yaml", "html", "txt"],
  xml: ["json", "yaml", "txt", "html"],
  yaml: ["json", "xml", "csv", "tsv", "html", "txt"],
  yml: ["json", "xml", "csv", "tsv", "html", "txt"],
  docx: ["txt", "html", "md"],
  odt: ["txt", "html", "md"],
  pptx: ["txt", "html", "md"],
  odp: ["txt", "html", "md"],
  epub: ["txt", "html", "md"],
  xlsx: ["csv", "tsv", "json", "html", "xml", "yaml"],
  xls: ["csv", "tsv", "json", "html", "xml", "yaml"],
  ods: ["csv", "tsv", "json", "html", "xml", "yaml"],
  mp3: ["wav"],
  wav: ["wav"],
  ogg: ["wav"],
  m4a: ["wav"],
  aac: ["wav"],
  flac: ["wav"],
  webm: ["wav"],
};

const themeToggle = document.querySelector("#theme-toggle");
const fileInput = document.querySelector("#file-input");
const dropzone = document.querySelector("#dropzone");
const fileCard = document.querySelector("#file-card");
const fileName = document.querySelector("#file-name");
const fileSize = document.querySelector("#file-size");
const fileIcon = document.querySelector("#file-icon");
const removeFileButton = document.querySelector("#remove-file");
const formatSelect = document.querySelector("#format-select");
const convertButton = document.querySelector("#convert-button");
const statusMessage = document.querySelector("#status");
const results = document.querySelector("#results");

let selectedFile = null;
let resultUrls = [];
let isChangingTheme = false;

function updateTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  themeToggle.setAttribute("aria-label", `Activer le thème ${isDark ? "clair" : "sombre"}`);
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#181e25" : "#f7f4ec";
}

themeToggle.addEventListener("click", () => {
  if (isChangingTheme) return;
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  const applyTheme = () => {
    updateTheme(theme);
    try {
      localStorage.setItem("format-theme", theme);
    } catch (error) {
      setStatus(`Thème modifié, mais la préférence n’a pas pu être mémorisée : ${error.message}`, "error");
    }
  };

  isChangingTheme = true;
  themeToggle.disabled = true;
  const transition = window.EepThemeTransition.run(themeToggle, applyTheme);
  const unlockThemeToggle = () => {
    themeToggle.disabled = false;
    isChangingTheme = false;
  };
  if (transition) transition.finished.then(unlockThemeToggle, unlockThemeToggle);
  else unlockThemeToggle();
});
updateTheme(document.documentElement.dataset.theme || "light");

function importWithTimeout(url, formatName) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Le module de conversion ${formatName} ne répond pas. Vérifiez votre connexion Internet et réessayez.`)), 20000);
    import(url).then(
      (module) => {
        clearTimeout(timer);
        resolve(module);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function extensionOf(name) {
  return name.includes(".") ? name.split(".").pop().toLowerCase() : "";
}

function getFormats(extension) {
  if (IMAGE_EXTENSIONS.has(extension)) {
    const sourceFormat = extension === "jpeg" ? "jpg" : extension;
    return IMAGE_FORMATS.filter((format) => format !== sourceFormat);
  }
  if (extension === "pdf") return PDF_FORMATS;
  return TEXT_FORMATS[extension] ?? [];
}

function formatBytes(bytes) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} Mo`;
}

function setStatus(message = "", kind = "") {
  statusMessage.textContent = message;
  statusMessage.className = `status${kind ? ` ${kind}` : ""}`;
}

function clearResults() {
  for (const url of resultUrls) URL.revokeObjectURL(url);
  resultUrls = [];
  results.replaceChildren();
}

function setFile(file) {
  clearResults();
  setStatus();

  if (!file) return;
  if (file.size > MAX_FILE_SIZE) {
    setStatus("Ce fichier dépasse la limite de 50 Mo.", "error");
    return;
  }

  const extension = extensionOf(file.name);
  const formats = getFormats(extension);
  if (formats.length === 0) {
    setStatus("Ce format n’est pas encore pris en charge. Consultez la liste des formats proposés sous la zone de dépôt.", "error");
    return;
  }

  selectedFile = file;
  fileName.textContent = file.name;
  fileSize.textContent = `${formatBytes(file.size)} · ${extension.toUpperCase()}`;
  fileIcon.textContent = extension.toUpperCase();
  fileCard.hidden = false;
  dropzone.hidden = true;
  formatSelect.replaceChildren(new Option("Choisissez un format", ""));

  for (const format of formats) {
    formatSelect.add(new Option(format.toUpperCase(), format));
  }
  formatSelect.disabled = false;
  convertButton.disabled = true;
  if (formats.length === 1) {
    formatSelect.value = formats[0];
    convertButton.disabled = false;
  }
}

function resetFile() {
  selectedFile = null;
  fileInput.value = "";
  fileCard.hidden = true;
  dropzone.hidden = false;
  formatSelect.replaceChildren(new Option("Choisissez un fichier d’abord", ""));
  formatSelect.disabled = true;
  convertButton.disabled = true;
  clearResults();
  setStatus();
}

function downloadBlob(blob, filename, label = filename) {
  const url = URL.createObjectURL(blob);
  resultUrls.push(url);
  const link = document.createElement("a");
  link.className = "download-link";
  link.href = url;
  link.download = filename;
  const name = document.createElement("span");
  name.textContent = label;
  const action = document.createElement("span");
  action.textContent = "Télécharger ↓";
  link.append(name, action);
  results.append(link);
}

function loadImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(url);
      resolve(image);
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Le navigateur ne parvient pas à lire cette image."));
    };
    image.src = url;
  });
}

function canvasBlob(canvas, mimeType, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("La création du fichier image a échoué."));
    }, mimeType, quality);
  });
}

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function markdownInline(text) {
  return escapeHtml(text)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/\*([^*]+)\*/g, "<em>$1</em>");
}

function markdownToHtml(markdown) {
  const blocks = [];
  let paragraph = [];
  let listType = "";
  const closeList = () => {
    if (listType) blocks.push(`</${listType}>`);
    listType = "";
  };
  const flushParagraph = () => {
    if (paragraph.length) blocks.push(`<p>${paragraph.map(markdownInline).join("<br>")}</p>`);
    paragraph = [];
  };

  for (const line of markdown.split(/\r?\n/)) {
    const heading = /^(#{1,6})\s+(.+)$/.exec(line);
    const listItem = /^\s*([-*+]|\d+\.)\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      blocks.push(`<h${level}>${markdownInline(heading[2])}</h${level}>`);
    } else if (listItem) {
      flushParagraph();
      const nextType = /^\s*\d+\./.test(line) ? "ol" : "ul";
      if (listType !== nextType) {
        closeList();
        blocks.push(`<${nextType}>`);
        listType = nextType;
      }
      blocks.push(`<li>${markdownInline(listItem[2])}</li>`);
    } else if (!line.trim()) {
      flushParagraph();
      closeList();
    } else {
      closeList();
      paragraph.push(line);
    }
  }
  flushParagraph();
  closeList();
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><body>${blocks.join("\n")}</body></html>`;
}

function htmlToText(html) {
  const parsed = new DOMParser().parseFromString(html, "text/html");
  parsed.querySelectorAll("script,style,noscript,svg,head").forEach((element) => element.remove());
  const blockTags = new Set(["ADDRESS", "ARTICLE", "BLOCKQUOTE", "BR", "DIV", "H1", "H2", "H3", "H4", "H5", "H6", "LI", "P", "PRE", "SECTION", "TR"]);
  const visit = (node) => {
    if (node.nodeType === Node.TEXT_NODE) return node.nodeValue ?? "";
    if (node.nodeType !== Node.ELEMENT_NODE && node.nodeType !== Node.DOCUMENT_FRAGMENT_NODE) return "";
    const content = [...node.childNodes].map(visit).join("");
    return blockTags.has(node.nodeName) ? `${content}\n` : content;
  };
  return visit(parsed.body).replace(/[ \t]+\n/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const character = text[index];
    if (character === '"' && quoted && text[index + 1] === '"') {
      field += '"';
      index += 1;
    } else if (character === '"') {
      quoted = !quoted;
    } else if (character === delimiter && !quoted) {
      row.push(field);
      field = "";
    } else if (character === "\n" && !quoted) {
      row.push(field.replace(/\r$/, ""));
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      field = "";
    } else {
      field += character;
    }
  }
  row.push(field.replace(/\r$/, ""));
  if (row.some((value) => value !== "")) rows.push(row);
  if (quoted) throw new Error("Ce fichier CSV contient un champ entre guillemets qui n’est pas terminé.");
  return rows;
}

function detectDelimiter(text) {
  const firstLine = text.split(/\r?\n/, 1)[0];
  const counts = { ",": 0, ";": 0, "\t": 0 };
  let quoted = false;
  for (let index = 0; index < firstLine.length; index += 1) {
    const character = firstLine[index];
    if (character === '"' && quoted && firstLine[index + 1] === '"') index += 1;
    else if (character === '"') quoted = !quoted;
    else if (!quoted && Object.hasOwn(counts, character)) counts[character] += 1;
  }
  return Object.entries(counts).sort((left, right) => right[1] - left[1])[0][0];
}

function rowsToObjects(rows) {
  const [headerRow, ...dataRows] = rows;
  if (!headerRow) throw new Error("Le tableau est vide.");
  const headers = headerRow.map((value, index) => String(value ?? "").trim() || `colonne_${index + 1}`);
  const uniqueHeaders = headers.map((header, index) => {
    let unique = header;
    let suffix = 2;
    while (headers.slice(0, index).includes(unique)) {
      unique = `${header}_${suffix}`;
      suffix += 1;
    }
    return unique;
  });
  return dataRows.map((row) => Object.fromEntries(
    uniqueHeaders.map((header, index) => [header, row[index] ?? ""]),
  ));
}

function delimitedToJson(text, delimiter) {
  return JSON.stringify(rowsToObjects(parseDelimited(text, delimiter)), null, 2);
}

function jsonToDelimited(text, delimiter) {
  const records = JSON.parse(text);
  if (!Array.isArray(records) || records.some((record) => !record || typeof record !== "object" || Array.isArray(record))) {
    throw new Error("Le JSON doit contenir une liste d’objets pour être converti en tableau.");
  }
  const headers = [...new Set(records.flatMap((record) => Object.keys(record)))];
  if (headers.length === 0) throw new Error("Aucune colonne n’a été trouvée dans ce JSON.");
  const escapeField = (value) => {
    const textValue = value !== null && typeof value === "object" ? JSON.stringify(value) : String(value ?? "");
    return /["\r\n]/.test(textValue) || textValue.includes(delimiter)
      ? `"${textValue.replace(/"/g, '""')}"`
      : textValue;
  };
  return [headers, ...records.map((record) => headers.map((header) => record[header]))]
    .map((row) => row.map(escapeField).join(delimiter))
    .join("\n");
}

function rowsToHtml(rows) {
  const [headers = [], ...data] = rows;
  const cell = (value, tag) => `<${tag}>${escapeHtml(value ?? "")}</${tag}>`;
  return `<!doctype html><html lang="fr"><meta charset="utf-8"><body><table><thead><tr>${headers.map((value) => cell(value, "th")).join("")}</tr></thead><tbody>${data.map((row) => `<tr>${headers.map((_, index) => cell(row[index], "td")).join("")}</tr>`).join("")}</tbody></table></body></html>`;
}

function parseXml(xmlText) {
  const document = new DOMParser().parseFromString(xmlText, "application/xml");
  const error = document.querySelector("parsererror");
  if (error) throw new Error(`Le fichier XML est invalide : ${error.textContent}`);
  return document;
}

function xmlElementToValue(element) {
  const children = [...element.children];
  const attributes = Object.fromEntries([...element.attributes].map(({ name, value }) => [`@${name}`, value]));
  const text = [...element.childNodes]
    .filter((node) => node.nodeType === Node.TEXT_NODE)
    .map((node) => node.nodeValue.trim())
    .filter(Boolean)
    .join(" ");
  const value = { ...attributes };
  for (const child of children) {
    const childValue = xmlElementToValue(child);
    if (Object.hasOwn(value, child.tagName)) {
      value[child.tagName] = Array.isArray(value[child.tagName]) ? [...value[child.tagName], childValue] : [value[child.tagName], childValue];
    } else {
      value[child.tagName] = childValue;
    }
  }
  if (text) value["#text"] = text;
  if (Object.keys(value).length === 0) return text || "";
  return value;
}

function jsonValueToXml(name, value) {
  const tag = /^[A-Za-z_][\w.-]*$/.test(name) ? name : "item";
  if (Array.isArray(value)) return value.map((item) => jsonValueToXml(tag, item)).join("");
  if (value !== null && typeof value === "object") {
    const attributes = Object.entries(value)
      .filter(([key]) => key.startsWith("@") && /^[A-Za-z_][\w.-]*$/.test(key.slice(1)))
      .map(([key, attribute]) => ` ${key.slice(1)}="${escapeHtml(String(attribute))}"`)
      .join("");
    const content = Object.entries(value)
      .filter(([key]) => !key.startsWith("@") && key !== "#text")
      .map(([key, child]) => jsonValueToXml(key, child))
      .join("");
    const text = value["#text"] === undefined ? "" : escapeHtml(String(value["#text"]));
    return `<${tag}${attributes}>${text}${content}</${tag}>`;
  }
  return `<${tag}>${escapeHtml(String(value ?? ""))}</${tag}>`;
}

async function loadYaml() {
  const module = await importWithTimeout("https://cdn.jsdelivr.net/npm/js-yaml@4.1.0/+esm", "YAML");
  return module.default ?? module;
}

async function convertStructuredText(text, sourceFormat, targetFormat) {
  if (sourceFormat === "json") {
    const value = JSON.parse(text);
    if (targetFormat === "csv" || targetFormat === "tsv") return jsonToDelimited(JSON.stringify(value), targetFormat === "tsv" ? "\t" : ",");
    if (targetFormat === "xml") return `<?xml version="1.0" encoding="UTF-8"?>\n${jsonValueToXml("root", value)}`;
    if (targetFormat === "yaml") return (await loadYaml()).dump(value);
    if (targetFormat === "html") return `<!doctype html><html lang="fr"><meta charset="utf-8"><body><pre>${escapeHtml(JSON.stringify(value, null, 2))}</pre></body></html>`;
    if (targetFormat === "txt") return JSON.stringify(value, null, 2);
  }
  if (sourceFormat === "xml") {
    const root = parseXml(text).documentElement;
    const value = { [root.tagName]: xmlElementToValue(root) };
    if (targetFormat === "json") return JSON.stringify(value, null, 2);
    if (targetFormat === "yaml") return (await loadYaml()).dump(value);
    if (targetFormat === "txt") return root.textContent.trim();
    if (targetFormat === "html") return `<!doctype html><html lang="fr"><meta charset="utf-8"><body><pre>${escapeHtml(root.textContent.trim())}</pre></body></html>`;
  }
  if (["yaml", "yml"].includes(sourceFormat)) {
    const yaml = await loadYaml();
    const value = yaml.load(text);
    if (targetFormat === "json") return JSON.stringify(value, null, 2);
    if (targetFormat === "xml") return `<?xml version="1.0" encoding="UTF-8"?>\n${jsonValueToXml("root", value)}`;
    if (targetFormat === "csv" || targetFormat === "tsv") return jsonToDelimited(JSON.stringify(value), targetFormat === "tsv" ? "\t" : ",");
    if (targetFormat === "txt") return yaml.dump(value);
    if (targetFormat === "html") return `<!doctype html><html lang="fr"><meta charset="utf-8"><body><pre>${escapeHtml(yaml.dump(value))}</pre></body></html>`;
  }
  return null;
}

async function convertSpreadsheet(file, targetFormat) {
  const xlsxModule = await importWithTimeout("https://cdn.jsdelivr.net/npm/xlsx@0.18.5/+esm", "tableur");
  const xlsx = xlsxModule.default ?? xlsxModule;
  const workbook = xlsx.read(await file.arrayBuffer(), { type: "array" });
  const sheetName = workbook.SheetNames[0];
  if (!sheetName) throw new Error("Aucune feuille n’a été trouvée dans ce classeur.");
  const sheet = workbook.Sheets[sheetName];
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" });
  if (rows.length === 0) throw new Error("La première feuille de ce classeur est vide.");
  const records = rowsToObjects(rows);
  let output;
  if (targetFormat === "json") output = JSON.stringify(records, null, 2);
  else if (targetFormat === "csv" || targetFormat === "tsv") output = jsonToDelimited(JSON.stringify(records), targetFormat === "tsv" ? "\t" : ",");
  else if (targetFormat === "html") output = rowsToHtml(rows);
  else if (targetFormat === "xml") output = `<?xml version="1.0" encoding="UTF-8"?>\n${jsonValueToXml("rows", records)}`;
  else output = await (await loadYaml()).dump(records);
  downloadBlob(new Blob([output], { type: `${targetFormat === "html" ? "text/html" : targetFormat === "json" ? "application/json" : "text/plain"};charset=utf-8` }), `${file.name.replace(/\.[^.]+$/, "")}.${targetFormat}`);
}

async function convertOfficeDocument(file, targetFormat) {
  const zipModule = await importWithTimeout("https://cdn.jsdelivr.net/npm/jszip@3.10.1/+esm", "document Office");
  const JSZip = zipModule.default ?? zipModule;
  const archive = await JSZip.loadAsync(await file.arrayBuffer());
  const extension = extensionOf(file.name);
  const member = extension === "docx" ? "word/document.xml" : extension === "odt" || extension === "odp" ? "content.xml" : null;
  const contentFiles = member ? [archive.file(member)].filter(Boolean) : Object.values(archive.files).filter((entry) =>
    !entry.dir && (extension === "epub" ? /\.xhtml?$/i.test(entry.name) : /^ppt\/slides\/slide\d+\.xml$/i.test(entry.name)),
  );
  const xmlDocuments = await Promise.all(contentFiles.map((entry) => entry.async("string")));
  if (xmlDocuments.length === 0) throw new Error("Le document ne contient pas de texte lisible.");
  const paragraphs = xmlDocuments.flatMap((documentXml) => {
    const xml = parseXml(documentXml);
    if (extension === "epub") return [htmlToText(documentXml)].filter(Boolean);
    return [...xml.getElementsByTagNameNS("*", "p")].map((paragraph) => {
      if (extension === "docx" || extension === "pptx") {
        return [...paragraph.getElementsByTagNameNS("*", "t")].map((text) => text.textContent).join("");
      }
      return paragraph.textContent;
    }).filter(Boolean);
  });
  const plainText = paragraphs.join("\n\n");
  const output = targetFormat === "html"
    ? `<!doctype html><html lang="fr"><meta charset="utf-8"><body>${paragraphs.map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`).join("\n")}</body></html>`
    : targetFormat === "md" ? paragraphs.join("\n\n") : plainText;
  const mimeType = targetFormat === "html" ? "text/html" : "text/plain";
  downloadBlob(new Blob([output], { type: `${mimeType};charset=utf-8` }), `${file.name.replace(/\.[^.]+$/, "")}.${targetFormat}`);
}

async function convertAudioToWav(file) {
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) throw new Error("La conversion audio n’est pas disponible dans ce navigateur.");
  const audioContext = new AudioContextClass();
  try {
    const decoded = await audioContext.decodeAudioData(await file.arrayBuffer());
    if (decoded.duration > 30 * 60) throw new Error("La durée maximale prise en charge est de 30 minutes.");
    const channels = Math.min(decoded.numberOfChannels, 2);
    const bytesPerSample = 2;
    const blockAlign = channels * bytesPerSample;
    const dataSize = decoded.length * blockAlign;
    const buffer = new ArrayBuffer(44 + dataSize);
    const view = new DataView(buffer);
    const writeString = (offset, value) => [...value].forEach((character, index) => view.setUint8(offset + index, character.charCodeAt(0)));
    writeString(0, "RIFF");
    view.setUint32(4, 36 + dataSize, true);
    writeString(8, "WAVE");
    writeString(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, channels, true);
    view.setUint32(24, decoded.sampleRate, true);
    view.setUint32(28, decoded.sampleRate * blockAlign, true);
    view.setUint16(32, blockAlign, true);
    view.setUint16(34, 16, true);
    writeString(36, "data");
    view.setUint32(40, dataSize, true);
    let offset = 44;
    for (let frame = 0; frame < decoded.length; frame += 1) {
      for (let channel = 0; channel < channels; channel += 1) {
        const sample = Math.max(-1, Math.min(1, decoded.getChannelData(channel)[frame]));
        view.setInt16(offset, sample < 0 ? sample * 0x8000 : sample * 0x7fff, true);
        offset += bytesPerSample;
      }
    }
    downloadBlob(new Blob([buffer], { type: "audio/wav" }), `${file.name.replace(/\.[^.]+$/, "")}.wav`);
  } catch (error) {
    throw new Error(`Impossible de décoder cet audio dans le navigateur : ${error.message}`);
  } finally {
    await audioContext.close();
  }
}

async function convertText(file, targetFormat) {
  const sourceFormat = extensionOf(file.name);
  if (["docx", "odt", "pptx", "odp", "epub"].includes(sourceFormat)) {
    await convertOfficeDocument(file, targetFormat);
    return;
  }
  if (["xlsx", "xls", "ods"].includes(sourceFormat)) {
    await convertSpreadsheet(file, targetFormat);
    return;
  }
  if (TEXT_FORMATS[sourceFormat]?.includes("wav")) {
    await convertAudioToWav(file);
    return;
  }

  const text = await file.text();
  let output;

  if (sourceFormat === "csv" || sourceFormat === "tsv") {
    const delimiter = sourceFormat === "tsv" ? "\t" : detectDelimiter(text);
    const rows = parseDelimited(text, delimiter);
    if (targetFormat === "json") output = JSON.stringify(rowsToObjects(rows), null, 2);
    else if (targetFormat === "csv" || targetFormat === "tsv") output = jsonToDelimited(JSON.stringify(rowsToObjects(rows)), targetFormat === "tsv" ? "\t" : ",");
    else if (targetFormat === "html") output = rowsToHtml(rows);
    else output = await convertStructuredText(JSON.stringify(rowsToObjects(rows)), "json", targetFormat);
  } else if (["json", "xml", "yaml", "yml"].includes(sourceFormat)) {
    output = await convertStructuredText(text, sourceFormat, targetFormat);
  } else if (targetFormat === "html" && sourceFormat === "md") {
    output = markdownToHtml(text);
  } else if (targetFormat === "md" && (sourceFormat === "html" || sourceFormat === "htm")) {
    output = htmlToMarkdown(text);
  } else if (targetFormat === "html") {
    output = `<!doctype html><html lang="fr"><meta charset="utf-8"><body><pre>${escapeHtml(text)}</pre></body></html>`;
  } else if (sourceFormat === "html" || sourceFormat === "htm") {
    output = htmlToText(text);
  } else if (sourceFormat === "md") {
    output = htmlToText(markdownToHtml(text));
  } else {
    output = text;
  }

  if (output === null || output === undefined) throw new Error(`Conversion ${sourceFormat.toUpperCase()} vers ${targetFormat.toUpperCase()} indisponible.`);
  const mimeType = targetFormat === "html" ? "text/html" : targetFormat === "csv" || targetFormat === "tsv" ? "text/csv" : targetFormat === "json" ? "application/json" : "text/plain";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  downloadBlob(new Blob([output], { type: `${mimeType};charset=utf-8` }), `${baseName}.${targetFormat}`);
}

function htmlToMarkdown(html) {
  const document = new DOMParser().parseFromString(html, "text/html");
  document.querySelectorAll("script,style,noscript,svg,head").forEach((element) => element.remove());
  const blocks = [...document.body.querySelectorAll("h1,h2,h3,h4,h5,h6,p,li,pre,blockquote")];
  if (blocks.length === 0) return htmlToText(html);
  return blocks.map((element) => {
    const text = element.textContent.trim();
    if (element.matches("h1,h2,h3,h4,h5,h6")) return `${"#".repeat(Number(element.tagName[1]))} ${text}`;
    if (element.tagName === "LI") return `- ${text}`;
    if (element.tagName === "BLOCKQUOTE") return `> ${text}`;
    return text;
  }).filter(Boolean).join("\n\n");
}

async function convertImage(file, format) {
  const image = await loadImage(file);
  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Impossible de préparer l’image dans ce navigateur.");

  if (format === "jpg" || format === "bmp" || format === "pdf") {
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, canvas.width, canvas.height);
  }
  context.drawImage(image, 0, 0);

  if (format === "bmp") {
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
    const rowSize = Math.ceil((canvas.width * 3) / 4) * 4;
    const pixelSize = rowSize * canvas.height;
    const buffer = new ArrayBuffer(54 + pixelSize);
    const view = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    bytes.set([66, 77]);
    view.setUint32(2, buffer.byteLength, true);
    view.setUint32(10, 54, true);
    view.setUint32(14, 40, true);
    view.setInt32(18, canvas.width, true);
    view.setInt32(22, canvas.height, true);
    view.setUint16(26, 1, true);
    view.setUint16(28, 24, true);
    view.setUint32(34, pixelSize, true);
    for (let y = 0; y < canvas.height; y += 1) {
      for (let x = 0; x < canvas.width; x += 1) {
        const source = ((canvas.height - 1 - y) * canvas.width + x) * 4;
        const target = 54 + y * rowSize + x * 3;
        bytes[target] = pixels[source + 2];
        bytes[target + 1] = pixels[source + 1];
        bytes[target + 2] = pixels[source];
      }
    }
    downloadBlob(new Blob([buffer], { type: "image/bmp" }), `${file.name.replace(/\.[^.]+$/, "")}.bmp`);
    return;
  }

  if (format === "svg") {
    const png = await canvasBlob(canvas, "image/png");
    const dataUrl = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.readAsDataURL(png);
    });
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="0 0 ${canvas.width} ${canvas.height}"><image width="${canvas.width}" height="${canvas.height}" href="${dataUrl}"/></svg>`;
    downloadBlob(new Blob([svg], { type: "image/svg+xml" }), `${file.name.replace(/\.[^.]+$/, "")}.svg`);
    return;
  }

  if (format === "pdf") {
    const baseName = file.name.replace(/\.[^.]+$/, "");
    const jpeg = await canvasBlob(canvas, "image/jpeg", 0.92);
    const pdf = createPdfFromJpegs([{
      width: canvas.width,
      height: canvas.height,
      jpeg: new Uint8Array(await jpeg.arrayBuffer()),
    }]);
    downloadBlob(pdf, `${baseName}.pdf`);
    return;
  }

  const mimeType = format === "jpg" ? "image/jpeg" : `image/${format}`;
  const blob = await canvasBlob(canvas, mimeType, format === "jpg" || format === "webp" ? 0.92 : undefined);
  const actualFormat = blob.type === mimeType ? format : "png";
  const baseName = file.name.replace(/\.[^.]+$/, "");
  downloadBlob(blob, `${baseName}.${actualFormat}`);
}

async function loadPdfJs() {
  const pdfjs = await importWithTimeout("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs", "PDF");
  pdfjs.GlobalWorkerOptions.workerSrc = "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs";
  return pdfjs;
}

function createPdfFromJpegs(pages) {
  const encoder = new TextEncoder();
  const objects = [
    encoder.encode("<< /Type /Catalog /Pages 2 0 R >>"),
    encoder.encode(`<< /Type /Pages /Kids [${pages.map((_, index) => `${3 + index * 3} 0 R`).join(" ")}] /Count ${pages.length} >>`),
  ];

  pages.forEach(({ width, height, jpeg }, index) => {
    const pageId = 3 + index * 3;
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    const pageWidth = width * 0.75;
    const pageHeight = height * 0.75;
    const content = encoder.encode(`q\n${pageWidth} 0 0 ${pageHeight} 0 0 cm\n/Im0 Do\nQ\n`);
    objects.push(
      encoder.encode(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`),
      null,
      encoder.encode(`<< /Length ${content.length} >>\nstream\n${new TextDecoder().decode(content)}endstream`),
    );
    objects[imageId - 1] = { image: jpeg, width, height };
  });

  const chunks = [encoder.encode("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n")];
  const offsets = [0];
  let length = chunks[0].length;
  for (let index = 0; index < objects.length; index += 1) {
    offsets.push(length);
    const object = objects[index];
    const prefix = encoder.encode(`${index + 1} 0 obj\n`);
    chunks.push(prefix);
    length += prefix.length;

    if (object && "image" in object) {
      const { image, width, height } = object;
      const dictionary = encoder.encode(`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`);
      const suffix = encoder.encode("\nendstream\nendobj\n");
      chunks.push(dictionary, image, suffix);
      length += dictionary.length + image.length + suffix.length;
    } else {
      const content = object ?? new Uint8Array();
      const suffix = encoder.encode("\nendobj\n");
      chunks.push(content, suffix);
      length += content.length + suffix.length;
    }
  }

  const xrefOffset = length;
  const xref = encoder.encode(`xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.slice(1).map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`).join("")}trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  chunks.push(xref);
  return new Blob(chunks, { type: "application/pdf" });
}

async function convertPdf(file, format) {
  if (format === "txt" || format === "md" || format === "html") {
    const pdfjs = await loadPdfJs();
    const document = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
    const pages = [];
    for (let pageNumber = 1; pageNumber <= document.numPages; pageNumber += 1) {
      setStatus(`Extraction de la page ${pageNumber} sur ${document.numPages}…`);
      const page = await document.getPage(pageNumber);
      const content = await page.getTextContent();
      let previousY;
      const lines = [];
      for (const item of content.items) {
        if (!("str" in item) || !item.str) continue;
        const y = item.transform[5];
        if (previousY !== undefined && Math.abs(y - previousY) > 2) lines.push("\n");
        else if (lines.length && lines[lines.length - 1] !== "\n") lines.push(" ");
        lines.push(item.str);
        previousY = y;
      }
      const pageText = lines.join("");
      pages.push(format === "md" ? `## Page ${pageNumber}\n\n${pageText}` : format === "html" ? `<section><h2>Page ${pageNumber}</h2><pre>${escapeHtml(pageText)}</pre></section>` : pageText);
    }
    const baseName = file.name.replace(/\.pdf$/i, "");
    const output = format === "html" ? `<!doctype html><html lang="fr"><meta charset="utf-8"><body>${pages.join("\n")}</body></html>` : pages.join("\n\n");
    downloadBlob(new Blob([output], { type: `${format === "html" ? "text/html" : "text/plain"};charset=utf-8` }), `${baseName}.${format}`);
    return;
  }

  const pdfjs = await loadPdfJs();
  const data = await file.arrayBuffer();
  const pdfDocument = await pdfjs.getDocument({ data }).promise;
  const baseName = file.name.replace(/\.pdf$/i, "");

  for (let pageNumber = 1; pageNumber <= pdfDocument.numPages; pageNumber += 1) {
    setStatus(`Conversion de la page ${pageNumber} sur ${pdfDocument.numPages}…`);
    const page = await pdfDocument.getPage(pageNumber);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.ceil(viewport.width);
    canvas.height = Math.ceil(viewport.height);
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Impossible de préparer une page PDF dans ce navigateur.");
    await page.render({ canvasContext: context, viewport }).promise;

    const mimeType = format === "jpg" ? "image/jpeg" : `image/${format}`;
    const blob = await canvasBlob(canvas, mimeType, format === "jpg" || format === "webp" ? 0.92 : undefined);
    downloadBlob(blob, `${baseName}-page-${pageNumber}.${format}`);
  }

}

fileInput.addEventListener("change", (event) => setFile(event.target.files?.[0]));
removeFileButton.addEventListener("click", resetFile);

formatSelect.addEventListener("change", () => {
  convertButton.disabled = !formatSelect.value;
  clearResults();
  setStatus();
});

convertButton.addEventListener("click", async () => {
  if (!selectedFile || !formatSelect.value) return;
  const file = selectedFile;
  const format = formatSelect.value;
  const extension = extensionOf(file.name);
  convertButton.disabled = true;
  formatSelect.disabled = true;
  clearResults();
  setStatus("Conversion en cours…");

  try {
    if (extension === "pdf") await convertPdf(file, format);
    else if (IMAGE_EXTENSIONS.has(extension)) await convertImage(file, format);
    else await convertText(file, format);
    setStatus("Conversion terminée. Votre fichier est prêt.", "success");
  } catch (error) {
    setStatus(error instanceof Error ? error.message : "La conversion a échoué.", "error");
  } finally {
    formatSelect.disabled = false;
    convertButton.disabled = !formatSelect.value;
  }
});

dropzone.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    fileInput.click();
  }
});

for (const eventName of ["dragenter", "dragover"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("drag-over");
  });
}
for (const eventName of ["dragleave", "drop"]) {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("drag-over");
  });
}
dropzone.addEventListener("drop", (event) => setFile(event.dataTransfer?.files?.[0]));

window.addEventListener("beforeunload", clearResults);
