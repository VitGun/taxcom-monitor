'use strict';

const nodemailer = require('nodemailer');
const { config } = require('./config');
const db = require('./db');

let transporter = null;
let transporterKey = '';
let plainTransporter = null;
let plainTransporterKey = '';

function isCramUnsupportedError(error) {
  const response = String(error?.response || '');
  return (
    error?.responseCode === 504 ||
    /unrecognized authentication|unsupported auth|authentication type.*not (supported|recognized)/i.test(response)
  );
}

function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function money(kopecks) {
  return `${(Number(kopecks || 0) / 100).toLocaleString('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })} ₽`;
}

function getTransporter(smtp = config.smtp) {
  if (!smtp.host) return null;
  const secure = Boolean(smtp.secure);
  const requireTls = Boolean(smtp.requireTls) && !secure;
  const key = JSON.stringify([
    smtp.host,
    Number(smtp.port),
    secure,
    requireTls,
    smtp.user || '',
    smtp.pass || '',
    smtp.from || ''
  ]);
  if (transporter && key === transporterKey) return transporter;
  transporterKey = key;
  plainTransporter = null;
  plainTransporterKey = key;
  const baseOptions = {
    host: smtp.host,
    port: Number(smtp.port) || 587,
    secure,
    requireTLS: requireTls,
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 30000
  };
  const cramTransport = nodemailer.createTransport({
    ...baseOptions,
    auth: smtp.user ? { user: smtp.user, pass: smtp.pass, method: 'CRAM-MD5' } : undefined
  });
  if (!smtp.user) {
    transporter = cramTransport;
    return transporter;
  }
  const getPlainTransport = () => {
    if (!plainTransporter || plainTransporterKey !== key) {
      plainTransporterKey = key;
      plainTransporter = nodemailer.createTransport({
        ...baseOptions,
        auth: { user: smtp.user, pass: smtp.pass, method: 'PLAIN' }
      });
    }
    return plainTransporter;
  };
  transporter = {
    sendMail: async (message) => {
      try {
        return await cramTransport.sendMail(message);
      } catch (error) {
        if (!isCramUnsupportedError(error)) throw error;
        return getPlainTransport().sendMail(message);
      }
    },
    close: () => {
      cramTransport.close();
      if (plainTransporter) plainTransporter.close();
    }
  };
  return transporter;
}

function alertLabel(type) {
  return (
    {
      offline: 'ККТ давно не выходила в сеть',
      no_receipts: 'ККТ давно не отправляла чеки',
      error_receipts: 'Есть чеки с ошибками / коррекции'
    }[type] || type
  );
}

function buildDigest(alerts) {
  const subject = `${config.appName}: ${alerts.length} предупреждени${alerts.length === 1 ? 'е' : alerts.length < 5 ? 'я' : 'й'} по ККТ`;
  const lines = alerts.map((alert) => {
    const when = alert.details?.value ? ` (${alert.details.value})` : '';
    return `• ${alert.kkt_name || alert.kkt_reg_number} — ${alertLabel(alert.alert_type)}${when}`;
  });
  const text = [
    `Сводка предупреждений ${config.appName}`,
    '',
    ...lines,
    '',
    `Открыть приложение: ${config.appPublicUrl}`
  ].join('\n');

  const rows = alerts
    .map(
      (alert) => `
      <tr>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;">
          <a href="${escapeHtml(config.appPublicUrl)}/#/kkt/${alert.kkt_id}" style="color:#1d4ed8;text-decoration:none;font-weight:600;">
            ${escapeHtml(alert.kkt_name || alert.kkt_reg_number)}
          </a>
          <div style="color:#64748b;font-size:12px;margin-top:2px;">РНМ ${escapeHtml(alert.kkt_reg_number)}${alert.fn_number ? ` · ФН ${escapeHtml(alert.fn_number)}` : ''}</div>
        </td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;">${escapeHtml(alertLabel(alert.alert_type))}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;color:#334155;">${escapeHtml(alert.message)}</td>
        <td style="padding:10px 12px;border-bottom:1px solid #e5e7eb;white-space:nowrap;color:#334155;">${escapeHtml(alert.details?.value || '')}</td>
      </tr>`
    )
    .join('');

  const html = `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#f8fafc;padding:24px;">
    <div style="max-width:880px;margin:0 auto;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;">
      <div style="background:#0f172a;color:#fff;padding:20px 24px;">
        <div style="font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#93c5fd;">Мониторинг ККТ</div>
        <div style="font-size:22px;font-weight:700;margin-top:4px;">${escapeHtml(config.appName)}</div>
        <div style="color:#cbd5e1;margin-top:6px;">Предупреждения требуют внимания</div>
      </div>
      <div style="padding:20px 24px;">
        <div style="font-size:14px;color:#334155;margin-bottom:12px;">Всего активных предупреждений: <b>${alerts.length}</b></div>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#f1f5f9;color:#475569;text-align:left;">
              <th style="padding:9px 12px;">ККТ</th>
              <th style="padding:9px 12px;">Проблема</th>
              <th style="padding:9px 12px;">Описание</th>
              <th style="padding:9px 12px;">Значение</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
        <p style="margin:20px 0 0;"><a href="${escapeHtml(config.appPublicUrl)}" style="display:inline-block;background:#1d4ed8;color:#fff;text-decoration:none;padding:10px 16px;border-radius:8px;">Открыть мониторинг</a></p>
        <p style="color:#94a3b8;font-size:11px;margin-top:18px;">Письмо сформировано автоматически. Пороги и получатели настраиваются в разделе «Настройки».</p>
      </div>
    </div>
  </div>`;
  return { subject, text, html };
}

async function sendAlertDigest(alerts, recipientsOverride) {
  const smtp = await db.getSmtpSettings();
  const transport = getTransporter(smtp);
  const recipients = Array.isArray(recipientsOverride) && recipientsOverride.length
    ? recipientsOverride
    : smtp.recipients;
  if (!transport) return { status: 'disabled', error: 'SMTP не настроен' };
  if (!recipients.length) return { status: 'disabled', error: 'Не заданы получатели писем' };
  const { subject, text, html } = buildDigest(alerts);
  const info = await transport.sendMail({
    from: smtp.from,
    to: recipients.join(', '),
    subject,
    text,
    html
  });
  return { status: 'sent', subject, text, info, recipients };
}

function normalizeRecipients(value) {
  const source = Array.isArray(value) ? value : String(value || '').split(/[,;\n]/);
  return [...new Set(source.map((item) => String(item).trim()).filter(Boolean))];
}

async function sendTestEmail(to) {
  const smtp = await db.getSmtpSettings();
  const transport = getTransporter(smtp);
  if (!transport) throw new Error('SMTP не настроен: заполните настройки почты в разделе «Настройки»');
  const recipients = normalizeRecipients(to || smtp.recipients);
  if (!recipients.length) throw new Error('Не заданы получатели писем');
  const info = await transport.sendMail({
    from: smtp.from,
    to: recipients.join(', '),
    subject: `${config.appName}: тестовое письмо`,
    text: `Это тестовое письмо от ${config.appName}. SMTP настроен корректно.`,
    html: `<p>Это тестовое письмо от <b>${escapeHtml(config.appName)}</b>.</p><p>SMTP настроен корректно.</p>`
  });
  return { status: 'sent', info };
}

async function sendReceiptsEmail(receipts, recipients) {
  const smtp = await db.getSmtpSettings();
  const transport = getTransporter(smtp);
  if (!transport) {
    throw new Error('SMTP не настроен: заполните настройки почты в разделе «Настройки»');
  }
  const list = normalizeRecipients(recipients);
  if (!list.length) throw new Error('Не указаны получатели писем');
  if (!Array.isArray(receipts) || receipts.length === 0) {
    throw new Error('Не выбрано ни одного чека для отправки');
  }
  const attachments = receipts.map((receipt) => ({
    filename: receipt.filename,
    content: receipt.pdf,
    contentType: 'application/pdf'
  }));
  const subject = `${config.appName}: ${receipts.length === 1 ? 'чек' : 'чеки'} в PDF (${receipts.length})`;
  const names = receipts.map((receipt) => receipt.filename).join(', ');
  const text = `Во вложении ${receipts.length === 1 ? 'один PDF-файл с чеком' : `${receipts.length} PDF-файлов, по одному на чек`}:\n${names}\n\nОткрыть мониторинг: ${config.appPublicUrl}`;
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#0f172a;">
      <h2 style="margin:0 0 10px;font-size:20px;">${escapeHtml(config.appName)}</h2>
      <p style="margin:0 0 10px;">Во вложении ${receipts.length === 1 ? 'один PDF-файл с чеком' : `${receipts.length} PDF-файлов, по одному на чек`}.</p>
      <ul style="margin:0 0 14px;padding-left:20px;">${receipts.map((receipt) => `<li>${escapeHtml(receipt.filename)}</li>`).join('')}</ul>
      <p style="margin:0;"><a href="${escapeHtml(config.appPublicUrl)}" style="color:#1d4ed8;">Открыть мониторинг</a></p>
    </div>`;
  const info = await transport.sendMail({
    from: smtp.from,
    to: list.join(', '),
    subject,
    text,
    html,
    attachments
  });
  return { status: 'sent', info, recipients: list, subject };
}

module.exports = {
  sendAlertDigest,
  sendTestEmail,
  sendReceiptsEmail,
  getTransporter,
  normalizeRecipients,
  buildDigest,
  money,
  escapeHtml
};
