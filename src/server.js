'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { config, isPrivateAddress } = require('./config');
const db = require('./db');
const { runSync, syncOneKkt } = require('./sync');
const { evaluateAlerts, notifyOpenAlerts, runAlertCycle } = require('./alerts');
const { sendTestEmail, sendReceiptsEmail, normalizeRecipients } = require('./mailer');
const { buildReceiptPdf, receiptPdfFilename } = require('./receipt-pdf');
const { TaxcomClient, TaxcomError } = require('./taxcom');
const queries = require('./queries');
const auth = require('./auth');
const users = require('./users');
const { logEvent, listLogs, clearLogs, pruneLogs } = require('./logs');

const publicDir = path.join(config.rootDir, 'public');
const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

let schedulerBusy = false;
let schedulerTimer = null;
let startupTimer = null;

function sendJson(res, status, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function sendText(res, status, text, headers = {}) {
  res.writeHead(status, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Content-Length': Buffer.byteLength(text),
    'Cache-Control': 'no-store',
    ...headers
  });
  res.end(text);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 1024 * 1024) {
        reject(new Error('Тело запроса слишком большое'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Некорректный JSON в теле запроса'));
      }
    });
    req.on('error', reject);
  });
}

function timingSafeEqualText(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));
  if (left.length !== right.length) return false;
  return crypto.timingSafeEqual(left, right);
}

function checkBasicAuth(req) {
  if (!config.appPassword) return false;
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) return false;
  let decoded = '';
  try {
    decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  } catch {
    return false;
  }
  const index = decoded.indexOf(':');
  if (index < 0) return false;
  const user = decoded.slice(0, index);
  const password = decoded.slice(index + 1);
  return timingSafeEqualText(user, config.appUser || 'admin') && timingSafeEqualText(password, config.appPassword);
}

function requireRole(req, res, roles) {
  const role = req.user?.role;
  if (!role || !roles.includes(role)) {
    sendJson(res, 403, { error: 'Недостаточно прав для этого действия' });
    return false;
  }
  return true;
}

function parseDateBound(value, endOfDay = false) {
  if (!value) return null;
  const text = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) {
    const [y, m, d] = text.split('-').map(Number);
    const date = new Date(y, m - 1, d, 0, 0, 0, 0);
    if (endOfDay) date.setDate(date.getDate() + 1);
    return date;
  }
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) throw new Error(`Некорректная дата: ${text}`);
  return date;
}

function reportPeriod(query) {
  const now = new Date();
  const defaultTo = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const defaultFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6);
  const from = parseDateBound(query.get('from'), false) || defaultFrom;
  const to = parseDateBound(query.get('to'), true) || defaultTo;
  if (from >= to) throw new Error('Начало периода должно быть раньше окончания');
  return { from, to };
}

function formatRuDateTime(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(date.getDate())}.${pad(date.getMonth() + 1)}.${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function moneyCsv(kop) {
  return (Number(kop || 0) / 100).toFixed(2).replace('.', ',');
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[;"\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}

function reportToCsv(report) {
  const rows = [];
  rows.push([
    'Дата',
    'Кассир',
    'Чеков приход',
    'Сумма приход',
    'Чеков возврат',
    'Сумма возврат',
    'Итого',
    'Наличные приход',
    'Наличные возврат',
    'Безнал приход',
    'Безнал возврат',
    'Предоплата приход',
    'Предоплата возврат',
    'Постоплата приход',
    'Постоплата возврат',
    'Встречное приход',
    'Встречное возврат'
  ]);
  for (const row of report.rows) {
    rows.push([
      String(row.reportDate || '').split('-').reverse().join('.'),
      row.cashier,
      row.incomeCount,
      moneyCsv(row.incomeSum),
      row.returnCount,
      moneyCsv(row.returnSum),
      moneyCsv(row.netSum),
      moneyCsv(row.forms.cash.income),
      moneyCsv(row.forms.cash.return),
      moneyCsv(row.forms.electronic.income),
      moneyCsv(row.forms.electronic.return),
      moneyCsv(row.forms.prepaid.income),
      moneyCsv(row.forms.prepaid.return),
      moneyCsv(row.forms.postpaid.income),
      moneyCsv(row.forms.postpaid.return),
      moneyCsv(row.forms.counterclaims.income),
      moneyCsv(row.forms.counterclaims.return)
    ]);
  }
  rows.push([
    'ИТОГО',
    '',
    report.totals.incomeCount,
    moneyCsv(report.totals.incomeSum),
    report.totals.returnCount,
    moneyCsv(report.totals.returnSum),
    moneyCsv(report.totals.netSum),
    moneyCsv(report.totals.forms.cash.income),
    moneyCsv(report.totals.forms.cash.return),
    moneyCsv(report.totals.forms.electronic.income),
    moneyCsv(report.totals.forms.electronic.return),
    moneyCsv(report.totals.forms.prepaid.income),
    moneyCsv(report.totals.forms.prepaid.return),
    moneyCsv(report.totals.forms.postpaid.income),
    moneyCsv(report.totals.forms.postpaid.return),
    moneyCsv(report.totals.forms.counterclaims.income),
    moneyCsv(report.totals.forms.counterclaims.return)
  ]);
  return `\uFEFF${rows.map((row) => row.map(csvCell).join(';')).join('\r\n')}`;
}

function serveStatic(req, res, pathname) {
  let relative = pathname === '/' ? 'index.html' : pathname.replace(/^\/+/, '');
  relative = decodeURIComponent(relative);
  const target = path.resolve(publicDir, relative);
  if (!target.startsWith(publicDir + path.sep) && target !== publicDir) {
    return sendText(res, 403, 'Доступ запрещён');
  }
  if (!fs.existsSync(target) || !fs.statSync(target).isFile()) {
    if (!path.extname(relative)) {
      return serveStatic(req, res, '/index.html');
    }
    return sendText(res, 404, 'Файл не найден');
  }
  const ext = path.extname(target).toLowerCase();
  const stat = fs.statSync(target);
  res.writeHead(200, {
    'Content-Type': mimeTypes[ext] || 'application/octet-stream',
    'Content-Length': stat.size,
    'Cache-Control': ext === '.html' ? 'no-store' : 'no-cache'
  });
  fs.createReadStream(target).pipe(res);
}

async function runScheduledCycle(trigger = 'schedule') {
  if (schedulerBusy) return { skipped: true, reason: 'Цикл уже выполняется' };
  schedulerBusy = true;
  try {
    const syncResult = await runSync({ trigger });
    const alertResult = await runAlertCycle();
    console.log(
      `[cycle:${trigger}] sync=${syncResult.status || syncResult.reason || 'ok'} alerts=${JSON.stringify(
        alertResult.stats
      )} notify=${alertResult.notified?.status || 'n/a'}`
    );
    return { sync: syncResult, alerts: alertResult };
  } catch (error) {
    console.error(`[cycle:${trigger}] failed:`, error.message || error);
    return { error: error.message || String(error) };
  } finally {
    schedulerBusy = false;
  }
}

function startScheduler() {
  const intervalMs = Math.max(1, config.sync.intervalMinutes) * 60 * 1000;
  schedulerTimer = setInterval(() => {
    runScheduledCycle('schedule').catch(() => {});
  }, intervalMs);
  startupTimer = setTimeout(() => {
    runScheduledCycle('startup').catch(() => {});
  }, 2000);
}

async function handleApi(req, res, url) {
  const method = req.method || 'GET';
  const pathname = url.pathname;

  if (method === 'POST' && pathname === '/api/login') {
    const body = await readBody(req);
    const user = await auth.authenticateUser(body.login, body.password);
    if (!user) {
      return sendJson(res, 401, { error: 'Неверный логин или пароль' });
    }
    await auth.createSession(res, user.id);
    return sendJson(res, 200, { user, roleLabel: auth.ROLE_LABELS[user.role] || user.role });
  }

  if (method === 'POST' && pathname === '/api/logout') {
    await auth.destroySession(req, res);
    return sendJson(res, 200, { ok: true });
  }

  if (method === 'GET' && pathname === '/api/me') {
    return sendJson(res, 200, {
      user: req.user,
      roleLabel: auth.ROLE_LABELS[req.user.role] || req.user.role,
      roles: auth.ROLE_LABELS
    });
  }

  if (pathname === '/api/logs') {
    if (!requireRole(req, res, ['admin'])) return;
    if (method === 'GET') {
      const q = url.searchParams;
      const result = await listLogs({
        limit: q.get('limit') || 100,
        offset: q.get('offset') || 0,
        level: q.get('level') || undefined,
        source: q.get('source') || undefined,
        search: q.get('search') || undefined,
        from: q.get('from') || undefined,
        to: q.get('to') || undefined
      });
      return sendJson(res, 200, result);
    }
    if (method === 'DELETE') {
      const deleted = await clearLogs();
      return sendJson(res, 200, { ok: true, deleted });
    }
    return sendJson(res, 405, { error: 'Метод API не найден' });
  }

  if (pathname === '/api/users' || pathname.startsWith('/api/users/')) {
    if (!requireRole(req, res, ['admin'])) return;
    if (method === 'GET' && pathname === '/api/users') {
      return sendJson(res, 200, { items: await users.listUsers(), roles: auth.ROLE_LABELS });
    }
    let userMatch = pathname.match(/^\/api\/users\/(\d+)$/);
    if (method === 'PUT' && userMatch) {
      const updated = await users.updateUser(Number(userMatch[1]), await readBody(req));
      if (!updated) return sendJson(res, 404, { error: 'Пользователь не найден' });
      return sendJson(res, 200, { user: updated });
    }
    if (method === 'DELETE' && userMatch) {
      if (req.user.id && Number(userMatch[1]) === Number(req.user.id)) {
        return sendJson(res, 400, { error: 'Нельзя удалить текущего пользователя' });
      }
      const deleted = await users.deleteUser(Number(userMatch[1]));
      if (!deleted) return sendJson(res, 404, { error: 'Пользователь не найден' });
      return sendJson(res, 200, { ok: true });
    }
    if (method === 'POST' && pathname === '/api/users') {
      const created = await users.createUser(await readBody(req));
      return sendJson(res, 201, { user: created });
    }
    return sendJson(res, 405, { error: 'Метод API не найден' });
  }

  if (method === 'GET' && pathname === '/api/health') {
    let database = 'ok';
    try {
      await db.query('SELECT 1');
    } catch (error) {
      database = `error: ${error.message}`;
    }
    const smtp = await db.getSmtpSettings();
    return sendJson(res, 200, {
      ok: database === 'ok',
      database,
      appName: config.appName,
      time: new Date().toISOString(),
      taxcomConfigured: new TaxcomClient().isConfigured,
      smtpConfigured: Boolean(smtp.host),
      lanOnly: config.lanOnly,
      authEnabled: Boolean(config.appPassword)
    });
  }

  if (method === 'GET' && pathname === '/api/dashboard') {
    return sendJson(res, 200, await queries.getDashboard());
  }

  if (method === 'GET' && pathname === '/api/kkt') {
    return sendJson(res, 200, { items: await queries.listKkt() });
  }

  let match = pathname.match(/^\/api\/kkt\/(\d+)$/);
  if (method === 'GET' && match) {
    const result = await queries.getKkt(Number(match[1]));
    if (!result) return sendJson(res, 404, { error: 'ККТ не найдена' });
    return sendJson(res, 200, result);
  }

  match = pathname.match(/^\/api\/kkt\/(\d+)\/mobile$/);
  if (match && (method === 'PUT' || method === 'PATCH')) {
    if (!requireRole(req, res, ['admin'])) return;
    const body = await readBody(req);
    const updated = await queries.setKktMobile(Number(match[1]), Boolean(body.isMobile));
    if (!updated) return sendJson(res, 404, { error: 'ККТ не найдена' });
    return sendJson(res, 200, { ok: true, kkt: updated });
  }

  match = pathname.match(/^\/api\/kkt\/(\d+)\/sync$/);
  if (method === 'POST' && match) {
    if (!requireRole(req, res, ['admin'])) return;
    const body = await readBody(req);
    const id = Number(match[1]);
    const from = body.from ? parseDateBound(body.from, false) : null;
    const to = body.to ? parseDateBound(body.to, true) : null;
    const syncResult = await syncOneKkt(id, { from, to });
    const alertResult = await evaluateAlerts();
    return sendJson(res, 200, { sync: syncResult, alerts: alertResult.stats });
  }

  if (method === 'POST' && pathname === '/api/sync') {
    if (!requireRole(req, res, ['admin'])) return;
    const body = await readBody(req);
    const from = body.from ? parseDateBound(body.from, false) : null;
    const to = body.to ? parseDateBound(body.to, true) : null;
    const syncResult = await runSync({ trigger: 'manual', from, to });
    const alertResult = await runAlertCycle();
    return sendJson(res, 200, { sync: syncResult, alerts: alertResult.stats, notified: alertResult.notified });
  }

  if (method === 'GET' && pathname === '/api/reports/turnover') {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const q = url.searchParams;
    const kktIds = String(q.get('kktIds') || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const report = await queries.getTurnoverReport({
      template: q.get('template') || 'form1',
      month: q.get('month') || undefined,
      kktIds,
      presentationDate: q.get('presentationDate') || undefined
    });
    return sendJson(res, 200, report);
  }

  if (method === 'GET' && pathname === '/api/reports/mobile-cashiers') {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const q = url.searchParams;
    const kktIds = String(q.get('kktIds') || '')
      .split(',')
      .map((value) => value.trim())
      .filter(Boolean);
    const report = await queries.getMobileCashierReport({
      month: q.get('month') || undefined,
      kktIds
    });
    return sendJson(res, 200, report);
  }

  match = pathname.match(/^\/api\/kkt\/(\d+)\/report$/);
  if (method === 'GET' && match) {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const { from, to } = reportPeriod(url.searchParams);
    const report = await queries.getReport(Number(match[1]), from, to);
    if (!report) return sendJson(res, 404, { error: 'ККТ не найдена' });
    return sendJson(res, 200, report);
  }

  match = pathname.match(/^\/api\/kkt\/(\d+)\/report\.csv$/);
  if (method === 'GET' && match) {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const { from, to } = reportPeriod(url.searchParams);
    const report = await queries.getReport(Number(match[1]), from, to);
    if (!report) return sendJson(res, 404, { error: 'ККТ не найдена' });
    const csv = reportToCsv(report);
    const filename = `otchet-KKT-${report.kkt.kktRegNumber || match[1]}-${from.toISOString().slice(0, 10)}-${to
      .toISOString()
      .slice(0, 10)}.csv`;
    res.writeHead(200, {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename.replace(/[^\w.-]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(filename)}`,
      'Content-Length': Buffer.byteLength(csv),
      'Cache-Control': 'no-store'
    });
    return res.end(csv);
  }

  if (method === 'GET' && pathname === '/api/receipts/cashiers') {
    return sendJson(res, 200, { items: await queries.listReceiptCashiers() });
  }

  if (method === 'GET' && pathname === '/api/receipts') {
    const q = url.searchParams;
    const now = new Date();
    const defaultTo = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const defaultFrom = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 29);
    const from = parseDateBound(q.get('from'), false) || defaultFrom;
    const to = parseDateBound(q.get('to'), true) || defaultTo;
    const result = await queries.listReceipts({
      kktId: q.get('kktId') || undefined,
      from,
      to,
      type: q.get('type') || undefined,
      cashier: q.get('cashier') || undefined,
      numberInShift: q.get('numberInShift') || undefined,
      amountKop: queries.parseAmountKopecks(q.get('amount')),
      onlyErrors: q.get('onlyErrors') === '1' || q.get('onlyErrors') === 'true',
      search: q.get('search') || undefined,
      limit: q.get('limit') || 50,
      offset: q.get('offset') || 0
    });
    return sendJson(res, 200, result);
  }

  match = pathname.match(/^\/api\/receipts\/(\d+)\/pdf$/);
  if (method === 'GET' && match) {
    const data = await queries.loadReceiptInfoIfNeeded(Number(match[1]));
    if (!data) return sendJson(res, 404, { error: 'Чек не найден' });
    const pdf = await buildReceiptPdf(data);
    const filename = receiptPdfFilename(data);
    res.writeHead(200, {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': pdf.length,
      'Cache-Control': 'no-store'
    });
    return res.end(pdf);
  }

  if (method === 'POST' && pathname === '/api/receipts/send-email') {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const body = await readBody(req);
    const ids = Array.isArray(body.ids)
      ? [...new Set(body.ids.map((value) => Number(value)).filter((value) => Number.isInteger(value) && value > 0))]
      : [];
    if (!ids.length) return sendJson(res, 400, { error: 'Не выбрано ни одного чека' });
    if (ids.length > 50) return sendJson(res, 400, { error: 'За один раз можно отправить не более 50 чеков' });
    let recipients = normalizeRecipients(body.to || body.recipients);
    if (!recipients.length) {
      const settings = await db.getAppSettings();
      recipients = normalizeRecipients(settings.alerts.recipients);
    }
    if (!recipients.length) {
      return sendJson(res, 400, { error: 'Не указаны получатели писем' });
    }
    const smtp = await db.getSmtpSettings();
    if (!smtp.host) {
      return sendJson(res, 400, {
        error: 'SMTP не настроен: заполните настройки почты в разделе «Настройки» и сохраните их'
      });
    }
    const attachments = [];
    const failed = [];
    for (const id of ids) {
      try {
        const data = await queries.getReceipt(id, { loadInfo: true });
        if (!data) {
          failed.push({ id, error: 'Чек не найден' });
          continue;
        }
        const pdf = await buildReceiptPdf(data);
        attachments.push({ id, filename: receiptPdfFilename(data), pdf });
      } catch (error) {
        failed.push({ id, error: error.message || String(error) });
      }
    }
    if (!attachments.length) {
      return sendJson(res, 400, { error: 'Не удалось сформировать PDF ни для одного чека', failed });
    }
    try {
      const result = await sendReceiptsEmail(attachments, recipients);
      return sendJson(res, 200, {
        ok: true,
        sent: attachments.length,
        failed,
        recipients: result.recipients,
        subject: result.subject,
        messageId: result.info?.messageId || null
      });
    } catch (error) {
      return sendJson(res, 502, { error: error.message || 'Не удалось отправить письмо', failed });
    }
  }

  match = pathname.match(/^\/api\/receipts\/(\d+)$/);
  if (method === 'GET' && match) {
    const result = await queries.loadReceiptInfoIfNeeded(Number(match[1]));
    if (!result) return sendJson(res, 404, { error: 'Чек не найден' });
    return sendJson(res, 200, result);
  }

  match = pathname.match(/^\/api\/receipts\/(\d+)\/reload$/);
  if (method === 'POST' && match) {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const result = await queries.retryReceiptInfo(Number(match[1]));
    if (!result) return sendJson(res, 404, { error: 'Чек не найден' });
    return sendJson(res, 200, result);
  }

  if (method === 'GET' && pathname === '/api/alerts') {
    const status = url.searchParams.get('status') || 'open';
    return sendJson(res, 200, { items: await queries.listAlerts({ status }) });
  }

  match = pathname.match(/^\/api\/alerts\/(\d+)\/resolve$/);
  if (method === 'POST' && match) {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    const row = await queries.resolveAlert(Number(match[1]));
    if (!row) return sendJson(res, 404, { error: 'Открытое предупреждение не найдено' });
    return sendJson(res, 200, { ok: true });
  }

  if (method === 'GET' && pathname === '/api/settings') {
    if (!requireRole(req, res, ['admin'])) return;
    return sendJson(res, 200, await queries.getSettingsView());
  }

  if (method === 'PUT' && pathname === '/api/settings') {
    if (!requireRole(req, res, ['admin'])) return;
    const body = await readBody(req);
    const updated = await queries.updateSettings(body);
    const evaluated = await evaluateAlerts();
    return sendJson(res, 200, { settings: updated, alerts: evaluated.stats });
  }

  if (method === 'POST' && pathname === '/api/settings/test-email') {
    if (!requireRole(req, res, ['admin'])) return;
    const body = await readBody(req);
    let recipients = null;
    if (body.to) {
      recipients = String(body.to)
        .split(/[,;]/)
        .map((item) => item.trim())
        .filter(Boolean);
    } else {
      const settings = await db.getAppSettings();
      recipients = settings.alerts.recipients;
    }
    if (!recipients || !recipients.length) {
      return sendJson(res, 400, { error: 'Не указаны получатели писем' });
    }
    const result = await sendTestEmail(recipients);
    return sendJson(res, 200, { ok: true, recipients, info: result.info?.messageId || null });
  }

  if (method === 'GET' && pathname === '/api/sync-runs') {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    return sendJson(res, 200, { items: await queries.listSyncRuns(30) });
  }

  if (method === 'GET' && pathname === '/api/email-log') {
    if (!requireRole(req, res, ['admin', 'accountant'])) return;
    return sendJson(res, 200, { items: await queries.listEmailLog(30) });
  }

  if (method === 'POST' && pathname === '/api/test-taxcom') {
    if (!requireRole(req, res, ['admin'])) return;
    const client = new TaxcomClient();
    const payload = await client.getAccounts();
    return sendJson(res, 200, { ok: true, accounts: payload });
  }

  return sendJson(res, 404, { error: 'Метод API не найден' });
}

async function requestHandler(req, res) {
  const started = Date.now();
  const remote = req.socket.remoteAddress || '';
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; script-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'self'"
  );

  if (config.lanOnly && !isPrivateAddress(remote)) {
    return sendText(res, 403, 'Доступ разрешён только из локальной сети');
  }

  const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  if (url.pathname.startsWith('/api/')) {
    const isPublic = url.pathname === '/api/health' || (req.method === 'POST' && url.pathname === '/api/login');
    if (!isPublic) {
      let user = null;
      try {
        user = await auth.getSessionUser(req);
      } catch {
        user = null;
      }
      if (!user && checkBasicAuth(req)) {
        user = { id: null, login: config.appUser || 'admin', displayName: 'Администратор', role: 'admin' };
      }
      if (!user) {
        return sendJson(res, 401, { error: 'Требуется авторизация', authRequired: true });
      }
      req.user = user;
    }
  }

  try {
    let result;
    if (url.pathname.startsWith('/api/')) {
      await handleApi(req, res, url);
    } else {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        sendText(res, 405, 'Метод не поддерживается');
      } else {
        serveStatic(req, res, url.pathname);
      }
    }
    result = res.statusCode;
    if (config.env.NODE_ENV !== 'test') {
      console.log(`${req.method} ${url.pathname} ${result} ${Date.now() - started}ms ${remote}`);
    }
  } catch (error) {
    const status = error instanceof TaxcomError ? 502 : 400;
    if (!res.headersSent) {
      sendJson(res, status, {
        error: error.message || String(error),
        apiCode: error.apiCode || undefined,
        endpoint: error.endpoint || undefined
      });
    } else {
      res.end();
    }
    logEvent({
      level: 'error',
      source: 'server',
      message: `${req.method} ${url.pathname} failed`,
      method: req.method,
      path: url.pathname,
      status,
      error: error.message || String(error),
      actor: req.user?.login
    });
    if (config.env.NODE_ENV !== 'test') {
      console.error(`ERROR ${req.method} ${url.pathname}:`, error.message || error);
    }
  }
}

async function start() {
  await db.runMigrations();
  try {
    const created = await auth.ensureBootstrapAdmin();
    if (created) console.log(`[auth] создан администратор ${config.appUser || 'admin'}`);
  } catch (error) {
    console.error('[auth] не удалось создать администратора:', error.message || error);
  }
  const cleanupTimer = setInterval(() => {
    db.query('DELETE FROM sessions WHERE expires_at < now()').catch(() => {});
  }, 60 * 60 * 1000);
  cleanupTimer.unref();
  const logsCleanupTimer = setInterval(() => {
    pruneLogs(30).catch(() => {});
  }, 24 * 60 * 60 * 1000);
  logsCleanupTimer.unref();
  pruneLogs(30).catch(() => {});
  const server = http.createServer((req, res) => {
    requestHandler(req, res).catch((error) => {
      console.error('Unhandled request error:', error);
      if (!res.headersSent) sendJson(res, 500, { error: 'Внутренняя ошибка сервера' });
      else res.end();
    });
  });
  server.listen(config.port, config.host, () => {
    console.log(
      `${config.appName}: http://${config.host === '0.0.0.0' ? 'localhost' : config.host}:${config.port}`
    );
    console.log(`Локальный доступ: ${config.lanOnly ? 'только частные сети' : 'без ограничения сети'}`);
  });
  if (!['1', 'true', 'yes'].includes(String(config.env.DISABLE_SCHEDULER || '').toLowerCase())) {
    startScheduler();
  }
  const shutdown = async () => {
    console.log('Остановка...');
    clearInterval(schedulerTimer);
    clearTimeout(startupTimer);
    server.close(async () => {
      await db.close().catch(() => {});
      process.exit(0);
    });
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  return server;
}

if (require.main === module) {
  start().catch((error) => {
    console.error('Не удалось запустить приложение:', error.message || error);
    process.exit(1);
  });
}

module.exports = { start, requestHandler, reportToCsv, parseDateBound };
