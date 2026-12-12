const HTML_ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function escapeHtml(value) {
  return String(value === undefined || value === null ? '' : value).replace(/[&<>"']/g, (ch) => HTML_ESCAPES[ch]);
}

function byId(id) {
  return document.getElementById(id);
}

function toggleHidden(element, hidden) {
  if (element) element.classList.toggle('hidden', hidden);
}

function safeUrl(value, fallback = '#') {
  const url = String(value || '').trim();
  if (!url) return fallback;
  if (/^(https?:|mailto:|tel:|data:image\/)/i.test(url)) return url;
  if (/^(\.?\/)?[\w\-./]+$/.test(url)) return url;
  return fallback;
}

function parseCurrency(value) {
  if (typeof value === 'number') return value;
  const clean = String(value || '').replace(/[^\d,.-]/g, '');
  const normalized = clean.includes(',') ? clean.replace(/\./g, '').replace(',', '.') : clean;
  const num = parseFloat(normalized);
  return Number.isFinite(num) ? num : 0;
}

const currencyFormatter = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

function formatCurrency(value) {
  return currencyFormatter.format(parseCurrency(value));
}

function formatDateBR(raw) {
  if (!raw) return 'A confirmar';
  const str = String(raw).trim();
  const iso = str.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;
  return str;
}

function formatTimeBR(raw) {
  if (!raw) return 'A confirmar';
  const match = String(raw).match(/(\d{1,2}):(\d{2})/);
  return match ? `${match[1].padStart(2, '0')}:${match[2]}` : String(raw);
}

function todayIso() {
  const now = new Date();
  now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
  return now.toISOString().slice(0, 10);
}

function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '');
}

function maskCPF(input) {
  const v = digitsOnly(input.value).slice(0, 11);
  input.value = v
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function maskPhone(input) {
  const v = digitsOnly(input.value).slice(0, 11);
  input.value = v
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d)(\d{4})$/, '$1-$2');
}

function isValidCpf(value) {
  const digits = digitsOnly(value);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  const checkDigit = (len) => {
    let sum = 0;
    for (let i = 0; i < len; i += 1) sum += Number(digits[i]) * (len + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return checkDigit(9) === Number(digits[9]) && checkDigit(10) === Number(digits[10]);
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || '').trim());
}

function splitLines(value) {
  return String(value || '').split('\n').map((line) => line.trim()).filter(Boolean);
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Não foi possível ler o arquivo selecionado.'));
    reader.readAsDataURL(file);
  });
}

function assertFileSize(file) {
  if (file && file.size > APP_CONFIG.maxUploadBytes) {
    throw new Error(`O arquivo "${file.name}" passa de 10 MB. Envie um arquivo menor.`);
  }
}

function compressImage(file, maxWidth = 1600, quality = 0.85) {
  assertFileSize(file);
  if (!file.type.startsWith('image/') || file.type === 'image/gif' || file.type === 'image/svg+xml') {
    return readFileAsDataUrl(file);
  }
  return readFileAsDataUrl(file).then((dataUrl) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxWidth / img.width);
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      const keepAlpha = file.type === 'image/png' || file.type === 'image/webp';
      if (!keepAlpha) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL(keepAlpha ? 'image/png' : 'image/jpeg', quality));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  }));
}

function fileExtension(fileName) {
  const parts = String(fileName || '').split('.');
  return parts.length > 1 ? parts.pop().toUpperCase() : 'ARQUIVO';
}

function downloadCsv(fileName, rows) {
  const escapeCell = (cell) => {
    const text = String(cell === undefined || cell === null ? '' : cell);
    return /[;"\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  };
  const csv = rows.map((row) => row.map(escapeCell).join(';')).join('\r\n');
  const link = document.createElement('a');
  link.href = `data:text/csv;charset=utf-8,${encodeURIComponent('﻿' + csv)}`;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  link.remove();
}

function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text);
  }
  const area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.style.position = 'fixed';
  area.style.opacity = '0';
  document.body.appendChild(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (err) {
    ok = false;
  }
  area.remove();
  return ok ? Promise.resolve() : Promise.reject(new Error('Não foi possível copiar.'));
}

function openExternal(url) {
  window.open(url, '_blank', 'noopener,noreferrer');
}
