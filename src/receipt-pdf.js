'use strict';

const fs = require('node:fs');
const path = require('node:path');
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');
const { config } = require('./config');
const { buildQrPayload } = require('./normalize');

function findFonts() {
  const windir = process.env.WINDIR || 'C:\\Windows';
  const candidates = [
    [process.env.PDF_FONT_REGULAR, process.env.PDF_FONT_BOLD],
    [path.join(windir, 'Fonts', 'consola.ttf'), path.join(windir, 'Fonts', 'consolab.ttf')],
    [path.join(windir, 'Fonts', 'arial.ttf'), path.join(windir, 'Fonts', 'arialbd.ttf')],
    [
      '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf',
      '/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf'
    ],
    ['/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf']
  ];
  for (const [regular, bold] of candidates) {
    if (regular && fs.existsSync(regular)) {
      return { regular, bold: bold && fs.existsSync(bold) ? bold : regular };
    }
  }
  return null;
}

function formatAmount(kopecks) {
  return (Number(kopecks || 0) / 100)
    .toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/\u00a0/g, ' ');
}

function formatQty(value) {
  if (value === null || value === undefined || value === '') return '1';
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return number.toLocaleString('ru-RU', { maximumFractionDigits: 3 }).replace(/\u00a0/g, ' ');
}

function formatDateTime(value) {
  if (!value) return '—';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(
    date.getMinutes()
  )}`;
}

function fallbackReadable(data) {
  const r = data.receipt || {};
  const kkt = data.kkt || {};
  return {
    documentTypeLabel: r.docTypeLabel || 'КАССОВЫЙ ЧЕК',
    documentFormatDate: null,
    documentFormatVersion: null,
    meta: {
      user: '',
      address: '',
      place: kkt.name || '',
      date: r.datetime || null,
      cashier: r.cashier || null,
      fn: r.fnNumber || null,
      regNumber: kkt.regNumber || kkt.reg_number || null,
      inn: null,
      fd: r.fdNumber ?? null,
      fpd: r.fpd || null,
      shift: r.shiftNumber ?? null,
      taxation: r.taxationLabel || null,
      accounting: r.accountingLabel || null,
      accountingType: r.accountingType || null,
      cashierInn: null,
      checkNumber: r.numberInShift ?? null
    },
    items: [],
    totals: {
      totalKop: r.totalKop || 0,
      cashKop: r.cashKop || 0,
      electronicKop: r.electronicKop || 0,
      prepaidKop: r.prepaidKop || 0,
      postpaidKop: r.postpaidKop || 0,
      counterclaimsKop: r.counterclaimsKop || 0
    },
    vatTotals: []
  };
}

async function buildReceiptPdf(data) {
  const r = data.receipt || {};
  const kkt = data.kkt || {};
  const readable = data.readable || fallbackReadable(data);
  const meta = readable.meta || {};
  const totals = readable.totals || {};
  const items = Array.isArray(readable.items) ? readable.items : [];
  const vatTotals = Array.isArray(readable.vatTotals) ? readable.vatTotals : [];
  const fonts = findFonts();
  const fontName = (bold) => {
    if (!fonts) return bold ? 'Helvetica-Bold' : 'Helvetica';
    return bold ? 'Bold' : 'Regular';
  };

  let qrBuffer = null;
  try {
    qrBuffer = await QRCode.toBuffer(buildQrPayload(readable, r), {
      type: 'png',
      margin: 1,
      width: 160,
      errorCorrectionLevel: 'M'
    });
  } catch {
    qrBuffer = null;
  }

  const pageWidth = 226.77;
  const margin = 12;
  const usable = pageWidth - margin * 2;
  const itemEstimate = items.reduce((sum, item) => {
    const length = String(item.name || '').length;
    return (
      sum +
      13 +
      Math.ceil(length / 32) * 11 +
      12 +
      (item.vatRateLabel ? 9 : 0) +
      (item.vatKop !== null && item.vatKop !== undefined ? 10 : 0) +
      (item.supplierInn ? 9 : 0) +
      (Array.isArray(item.agents)
        ? item.agents.reduce((count, agent) => count + (agent.name ? 9 : 0) + (agent.phone ? 9 : 0), 0)
        : 0) +
      (item.subjectLabel ? 9 : 0) +
      (item.paymentLabel ? 9 : 0)
    );
  }, 0);
  const pageHeight = Math.min(
    4000,
    Math.max(780, 520 + itemEstimate + vatTotals.length * 10 + (qrBuffer ? 120 : 0) + 160)
  );
  const doc = new PDFDocument({
    size: [pageWidth, pageHeight],
    margin,
    info: {
      Title: `Чек ${meta.fd ?? r.fdNumber ?? ''}`.trim(),
      Author: config.appName,
      Creator: config.appName
    }
  });

  if (fonts) {
    doc.registerFont('Regular', fonts.regular);
    doc.registerFont('Bold', fonts.bold);
  }

  const chunks = [];
  const finished = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });

  const setFont = (bold, size, color = '#111111') =>
    doc.font(fontName(bold)).fontSize(size).fillColor(color);
  const center = (text, { size = 9, bold = false, gap = 1, color = '#111111' } = {}) => {
    setFont(bold, size, color);
    doc.text(String(text ?? ''), margin, doc.y, { width: usable, align: 'center', lineGap: 0.5 });
    doc.y += gap;
  };
  const left = (text, { size = 9, bold = false, color = '#111111' } = {}) => {
    setFont(bold, size, color);
    doc.text(String(text ?? ''), margin, doc.y, { width: usable, align: 'left', lineGap: 0.5 });
  };
  const row = (leftText, rightText, { size = 9, bold = false, leftRatio = 0.6, gap = 2 } = {}) => {
    const y = doc.y;
    const leftWidth = usable * leftRatio;
    const rightWidth = usable - leftWidth - 4;
    setFont(bold, size);
    doc.text(String(leftText ?? ''), margin, y, { width: leftWidth, lineGap: 0.5 });
    const afterLeft = doc.y;
    setFont(bold, size);
    doc.text(String(rightText ?? ''), margin + leftWidth + 4, y, {
      width: rightWidth,
      align: 'right',
      lineGap: 0.5
    });
    doc.y = Math.max(afterLeft, doc.y) + gap;
  };
  const separator = () => {
    const y = doc.y + 2;
    doc.save();
    doc.lineWidth(0.6).dash(2, { space: 2 }).strokeColor('#333333').moveTo(margin, y).lineTo(pageWidth - margin, y).stroke();
    doc.restore();
    doc.y = y + 7;
  };
  const ensureSpace = (height) => {
    if (doc.y + height > pageHeight - margin) {
      doc.addPage({ size: [pageWidth, pageHeight], margin });
    }
  };

  const ffdVersion = readable.documentFormatVersion || meta.documentFormatVersion || '';
  const total = totals.totalKop || 0;
  center('КАССОВЫЙ ЧЕК', { size: 11, bold: true });
  if (ffdVersion) center(`«версия ФФД ${ffdVersion}»`, { size: 8 });
  if (meta.accounting) center(meta.accounting, { size: 10, bold: true });
  separator();

  if (items.length) {
    items.forEach((item, index) => {
      left(`${index + 1}. ${item.name || 'Позиция'}`, { size: 9 });
      row(
        `${formatQty(item.quantity)} x ${formatAmount(item.priceKop)}`,
        `= ${formatAmount(item.sumKop)}`,
        { size: 8.5, leftRatio: 0.58 }
      );
      if (item.vatRateLabel) left(item.vatRateLabel, { size: 7.5, color: '#333333' });
      if (item.vatKop !== null && item.vatKop !== undefined) {
        row('сумма НДС за товар', formatAmount(item.vatKop), { size: 7.5 });
      }
      if (item.supplierInn) left(`ИНН поставщика: ${item.supplierInn}`, { size: 7.5 });
      if (Array.isArray(item.agents)) {
        for (const agent of item.agents) {
          if (agent.name) left(`Поставщик: ${agent.name}`, { size: 7.5 });
          if (agent.phone) left(`Телефон поставщика: ${agent.phone}`, { size: 7.5 });
        }
      }
      if (item.subjectLabel) left(item.subjectLabel, { size: 7.5 });
      if (item.paymentLabel) left(item.paymentLabel, { size: 7.5 });
      doc.y += 2;
    });
  } else {
    center('Позиции не загружены', { size: 8, color: '#555555' });
  }
  separator();

  const totalY = doc.y;
  setFont(true, 12);
  doc.text('ИТОГО:', margin, totalY, { width: usable * 0.45 });
  doc.text(formatAmount(total), margin + usable * 0.45, totalY, {
    width: usable * 0.55,
    align: 'right'
  });
  doc.y = Math.max(doc.y, totalY + 18);
  if (totals.cashKop) row('Наличные', formatAmount(totals.cashKop), { size: 9 });
  if (totals.electronicKop) row('Безналичные', formatAmount(totals.electronicKop), { size: 9 });
  if (totals.prepaidKop) row('Предоплата', formatAmount(totals.prepaidKop), { size: 9 });
  if (totals.postpaidKop) row('Постоплата', formatAmount(totals.postpaidKop), { size: 9 });
  if (totals.counterclaimsKop) row('Встречное предоставление', formatAmount(totals.counterclaimsKop), { size: 8.5 });
  vatTotals.forEach((vat) => row(vat.label, formatAmount(vat.amountKop), { size: 8.5 }));
  separator();

  left(`Вид налогообложения ${meta.taxation || '—'}`, { size: 8 });
  left(`РЕГ. НОМЕР ККТ: ${meta.regNumber || kkt.regNumber || '—'}`, { size: 8 });
  left(`ФН: № ${meta.fn || kkt.fnNumber || '—'}`, { size: 8 });
  left(`ФД: № ${meta.fd ?? r.fdNumber ?? '—'}`, { size: 8 });
  left(`ФПД: # ${meta.fpd || r.fpd || '—'}`, { size: 8 });
  separator();
  left(`Пользователь: ${meta.user || '—'}`, { size: 8 });
  left(`Место расчета: ${meta.place || kkt.name || '—'}`, { size: 8 });
  left(`ИНН ${meta.inn || '—'}`, { size: 8 });
  left(`Дата: ${formatDateTime(meta.date || r.datetime)}`, { size: 8 });
  left(`Чек № ${meta.checkNumber ?? r.numberInShift ?? '—'}`, { size: 8 });
  left(`Смена № ${meta.shift ?? r.shiftNumber ?? '—'}`, { size: 8 });
  left(`Кассир ${meta.cashier || r.cashier || '—'}`, { size: 8 });
  if (meta.cashierInn) left(`ИНН кассира: ${meta.cashierInn}`, { size: 8 });
  separator();

  if (qrBuffer) {
    ensureSpace(115);
    const qrSize = 92;
    const qrX = (pageWidth - qrSize) / 2;
    const qrY = doc.y;
    doc.image(qrBuffer, qrX, qrY, { width: qrSize, height: qrSize });
    doc.y = qrY + qrSize + 3;
  }

  doc.end();
  return finished;
}

function receiptPdfFilename(data) {
  const r = data.receipt || {};
  const kkt = data.kkt || {};
  const reg = String(kkt.regNumber || kkt.reg_number || 'kkt').replace(/[^0-9A-Za-z_-]+/g, '_');
  const fd = String(r.fdNumber ?? r.fd_number ?? 'doc').replace(/[^0-9A-Za-z_-]+/g, '_');
  return `check-${reg}-${fd}.pdf`;
}

module.exports = { buildReceiptPdf, receiptPdfFilename, formatAmount };
