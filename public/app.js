'use strict';

const content = document.getElementById('content');
const modal = document.getElementById('receipt-modal');
const modalBody = document.getElementById('receipt-modal-body');
const toastEl = document.getElementById('toast');

const state = {
  user: null,
  roleLabel: '',
  roleLabels: {},
  kktCache: null,
  receipts: { offset: 0, limit: 50, filters: {}, selected: new Set(), pageIds: [] },
  report: { kktId: null, from: '', to: '', result: null },
  alertTab: 'open',
  syncBusy: false,
  modalReceiptId: null
};

function hasRole(...roles) {
  return Boolean(state.user && roles.includes(state.user.role));
}

function canSendReceipts() {
  return hasRole('admin', 'accountant');
}

function showLogin() {
  state.user = null;
  document.getElementById('app-shell').hidden = true;
  document.getElementById('login-screen').hidden = false;
  const errorBox = document.getElementById('login-error');
  if (errorBox) errorBox.hidden = true;
  const input = document.getElementById('login-user');
  if (input) input.focus();
}

function showApp() {
  document.getElementById('login-screen').hidden = true;
  document.getElementById('app-shell').hidden = false;
}

function applyRoleUi() {
  document.querySelectorAll('.nav a[data-roles]').forEach((link) => {
    const roles = link.dataset.roles.split(',').map((role) => role.trim());
    link.hidden = !hasRole(...roles);
  });
  const syncBtn = document.getElementById('sync-all-btn');
  if (syncBtn) syncBtn.hidden = !hasRole('admin');
  const userEl = document.getElementById('current-user');
  if (userEl && state.user) {
    userEl.textContent = `${state.user.displayName || state.user.login} · ${state.roleLabel || state.roleLabels[state.user.role] || state.user.role}`;
  }
}

const STATE_LABELS = {
  Active: 'Подключена',
  working: 'Подключена (working)',
  Expires: 'Заканчивается оплата',
  hasError: 'Заканчивается оплата',
  Expired: 'Не оплачена',
  blocked: 'Не оплачена',
  Inactive: 'Отключена',
  deleted: 'Отключена',
  Activation: 'Подключение',
  adding: 'Подключение',
  Deactivation: 'Отключение',
  deleting: 'Отключение',
  FNChange: 'Замена ФН',
  changeFn: 'Замена ФН',
  FNSRegistration: 'Регистрация в ФНС',
  FNSRegistrationError: 'Ошибка регистрации в ФНС',
  rejected: 'Отклонена'
};
const SHIFT_LABELS = { Open: 'Открыта', Close: 'Закрыта', NoData: 'Нет данных' };
const FN_STATE_LABELS = { Active: 'Активен', Expires: 'Истекает', Expired: 'Истёк', NotActive: 'Отключён' };
const PROBLEM_LABELS = { OK: 'Норма', Warning: 'Предупреждение', Problem: 'Проблема' };
const ALERT_TYPE_LABELS = {
  offline: 'ККТ давно не в сети',
  no_receipts: 'Давно нет чеков',
  error_receipts: 'Чеки с ошибками / коррекции'
};

function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function fmtMoney(kop) {
  const value = Number(kop || 0) / 100;
  return `${value.toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ₽`;
}

function fmtAmount(kop) {
  return (Number(kop || 0) / 100)
    .toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/\u00a0/g, ' ');
}

function fmtQty(value) {
  if (value === null || value === undefined || value === '') return '1';
  const number = Number(value);
  if (!Number.isFinite(number)) return String(value);
  return number.toLocaleString('ru-RU', { maximumFractionDigits: 3 }).replace(/\u00a0/g, ' ');
}

function fmtDate(value, withTime = true) {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  const date = d.toLocaleDateString('ru-RU');
  if (!withTime) return date;
  return `${date} ${d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`;
}

function fmtDateOnly(value) {
  if (!value) return '—';
  const match = String(value).match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (match) return `${match[3]}.${match[2]}.${match[1]}`;
  return fmtDate(value, false);
}

function dateInputValue(date) {
  const pad = (n) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function defaultPeriod(days = 7) {
  const now = new Date();
  const to = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const from = new Date(now.getFullYear(), now.getMonth(), now.getDate() - days + 1);
  return { from: dateInputValue(from), to: dateInputValue(to) };
}

function relativeTime(value) {
  if (!value) return 'нет данных';
  const diff = Date.now() - new Date(value).getTime();
  if (!Number.isFinite(diff)) return '—';
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'только что';
  if (mins < 60) return `${mins} мин назад`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ч назад`;
  const days = Math.floor(hours / 24);
  return `${days} дн назад`;
}

function alertTypeLabel(type) {
  return ALERT_TYPE_LABELS[type] || type;
}

function kktStateBadge(kkt) {
  const cls = ['Active', 'working'].includes(kkt.state)
    ? 'good'
    : ['Expires', 'hasError', 'Activation', 'adding', 'FNChange', 'changeFn', 'FNSRegistration'].includes(kkt.state)
      ? 'warn'
      : 'neutral';
  return `<span class="badge ${cls}">${esc(STATE_LABELS[kkt.state] || kkt.state || 'Нет данных')}</span>`;
}

function problemBadge(level) {
  const cls = level === 'Problem' ? 'bad' : level === 'Warning' ? 'warn' : 'good';
  return `<span class="badge ${cls}">${esc(PROBLEM_LABELS[level] || 'Норма')}</span>`;
}

function toast(message, bad = false) {
  toastEl.textContent = message;
  toastEl.className = `toast${bad ? ' bad' : ''}`;
  toastEl.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toastEl.hidden = true;
  }, 5200);
}

async function api(path, options = {}) {
  const response = await fetch(path, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(options.headers || {})
    },
    body: options.body ? JSON.stringify(options.body) : undefined
  });
  let payload = null;
  const text = await response.text();
  if (text) {
    try {
      payload = JSON.parse(text);
    } catch {
      payload = { error: text };
    }
  }
  if (!response.ok) {
    const error = new Error(payload?.error || `Ошибка ${response.status}`);
    error.status = response.status;
    error.payload = payload;
    if (response.status === 401 && path !== '/api/login' && path !== '/api/me') showLogin();
    throw error;
  }
  return payload;
}

function setHeader(eyebrow, title) {
  document.getElementById('page-eyebrow').textContent = eyebrow;
  document.getElementById('page-title').textContent = title;
}

function setActiveNav(routeName) {
  document.querySelectorAll('.nav a').forEach((link) => {
    link.classList.toggle('active', link.dataset.route === routeName);
  });
}

function parseRoute() {
  const raw = (location.hash || '#/').slice(1);
  const [pathPart, queryPart = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  return { parts, query: new URLSearchParams(queryPart) };
}

async function refreshChrome() {
  try {
    const dashboard = await api('/api/dashboard');
    const last = dashboard.lastSyncRun;
    const syncText = last
      ? last.finishedAt
        ? `${fmtDate(last.finishedAt)} · ${last.status === 'success' ? 'успешно' : last.status === 'partial' ? 'частично' : last.status === 'error' ? 'ошибка' : 'выполняется'}`
        : 'выполняется…'
      : 'Синхронизация ещё не запускалась';
    document.getElementById('freshness').textContent = last ? `Обновлено: ${relativeTime(last.finishedAt || last.startedAt)}` : 'Нет данных синхронизации';
    document.getElementById('side-last-sync').textContent = syncText;
    const badge = document.getElementById('nav-alert-count');
    if (dashboard.alerts.open > 0) {
      badge.textContent = String(dashboard.alerts.open);
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
    return dashboard;
  } catch {
    document.getElementById('freshness').textContent = 'Нет связи с сервером';
    return null;
  }
}

async function renderRoute() {
  const { parts, query } = parseRoute();
  const route = parts[0] || 'dashboard';
  const redirectHome = () => {
    if (location.hash !== '#/receipts') location.hash = '#/receipts';
  };
  try {
    if (route === 'dashboard' || route === '') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('dashboard');
      await renderDashboard();
    } else if (route === 'kkt' && parts[1]) {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('kkt');
      await renderKktDetail(Number(parts[1]));
    } else if (route === 'kkt') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('kkt');
      await renderKktList();
    } else if (route === 'receipts') {
      setActiveNav('receipts');
      await renderReceiptsPage(query);
    } else if (route === 'reports') {
      if (!hasRole('admin', 'accountant')) {
        redirectHome();
        return;
      }
      setActiveNav('reports');
      await renderReportsPage(query);
    } else if (route === 'alerts') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('alerts');
      await renderAlertsPage();
    } else if (route === 'settings') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('settings');
      await renderSettingsPage();
    } else if (route === 'users') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('users');
      await renderUsersPage();
    } else if (route === 'logs') {
      if (!hasRole('admin')) {
        redirectHome();
        return;
      }
      setActiveNav('logs');
      await renderLogsPage();
    } else {
      setActiveNav('');
      setHeader('Страница', 'Не найдено');
      content.innerHTML = `<div class="card empty"><strong>Раздел не найден</strong><p>Проверьте адрес или вернитесь на <a href="#/" style="color:#2563eb">обзор</a>.</p></div>`;
    }
  } catch (error) {
    content.innerHTML = `<div class="notice bad"><strong>Не удалось загрузить раздел.</strong><div style="margin-top:6px">${esc(error.message)}</div></div>`;
  }
}

async function loadKktList() {
  if (!state.kktCache) {
    const data = await api('/api/kkt');
    state.kktCache = data.items;
  }
  return state.kktCache;
}

function invalidateKktCache() {
  state.kktCache = null;
}

function renderAlertItem(alert, withActions = false) {
  return `<li class="alert-item">
    <span class="alert-mark ${alert.severity === 'critical' ? 'critical' : ''}"></span>
    <div class="alert-body">
      <div class="alert-title"><a href="#/kkt/${alert.kktId}" style="color:#1d4ed8">${esc(alert.kktName || alert.kktRegNumber || 'ККТ')}</a> · ${esc(alertTypeLabel(alert.alertType))}</div>
      <div class="alert-desc">${esc(alert.message)}</div>
      <div class="cell-sub">${esc(alert.details?.value || '')} · открыто ${fmtDate(alert.openedAt)}${alert.lastNotifiedAt ? ` · уведомление ${fmtDate(alert.lastNotifiedAt)}` : ''}</div>
    </div>
    ${withActions && alert.status === 'open' ? `<button class="btn small" data-action="resolve-alert" data-id="${alert.id}">Закрыть</button>` : ''}
  </li>`;
}

async function renderDashboard() {
  setHeader('Мониторинг', 'Обзор');
  content.innerHTML = `<div class="loading">Загрузка обзора…</div>`;
  const [dashboard, alertsData] = await Promise.all([
    refreshChrome(),
    api('/api/alerts?status=open')
  ]);
  if (!dashboard) throw new Error('Сервер не вернул данные обзора');
  const last = dashboard.lastSyncRun;
  const syncNotice = last?.error
    ? `<div class="notice ${last.status === 'error' ? 'bad' : 'warn'} section-gap"><strong>Последняя синхронизация: ${last.status === 'error' ? 'ошибка' : 'частично'}.</strong><div style="margin-top:5px">${esc(last.error)}</div></div>`
    : '';
  content.innerHTML = `
    <div class="grid kpis">
      <div class="card kpi"><span class="kpi-accent"></span><div class="kpi-label">ККТ на мониторинге</div><div class="kpi-value">${dashboard.kkt.total}</div><div class="kpi-note">${dashboard.kkt.active} подключено · ${dashboard.kkt.stopped} остановлено</div></div>
      <div class="card kpi ${dashboard.alerts.open ? 'warn' : 'good'}"><span class="kpi-accent"></span><div class="kpi-label">Открытые предупреждения</div><div class="kpi-value">${dashboard.alerts.open}</div><div class="kpi-note">${dashboard.alerts.critical} критичных · ${dashboard.alerts.warning} предупреждений</div></div>
      <div class="card kpi ${dashboard.kkt.offline ? 'bad' : 'good'}"><span class="kpi-accent"></span><div class="kpi-label">ККТ не в сети</div><div class="kpi-value">${dashboard.kkt.offline}</div><div class="kpi-note">последний выход старше ${dashboard.thresholds.offline_hours} ч</div></div>
      <div class="card kpi"><span class="kpi-accent"></span><div class="kpi-label">Чеки сегодня</div><div class="kpi-value">${dashboard.today.receipts}</div><div class="kpi-note">приход ${fmtMoney(dashboard.today.incomeKop)} · возврат ${fmtMoney(dashboard.today.returnKop)}</div></div>
    </div>
    ${syncNotice}
    <div class="grid two section-gap">
      <section class="card">
        <div class="card-head">
          <div><h2 class="card-title">Последние предупреждения</h2><div class="card-sub">Открытые проблемы по ККТ</div></div>
          <a class="btn small" href="#/alerts">Все предупреждения</a>
        </div>
        ${alertsData.items.length ? `<ul class="list-clean">${alertsData.items.slice(0, 7).map((a) => renderAlertItem(a)).join('')}</ul>` : `<div class="empty"><strong>Открытых предупреждений нет</strong><span>Все ККТ работают в пределах заданных порогов</span></div>`}
      </section>
      <div class="grid">
        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Состояние парка ККТ</h2></div></div>
          <table class="data">
            <tbody>
              <tr><td>Подключено</td><td class="right strong">${dashboard.kkt.active}</td></tr>
              <tr><td>Остановлено / отключено</td><td class="right strong">${dashboard.kkt.stopped}</td></tr>
              <tr><td>С признаком проблемы</td><td class="right strong">${dashboard.kkt.problem}</td></tr>
              <tr><td>Ошибки по чекам за 24 ч</td><td class="right strong">${dashboard.today.errors}</td></tr>
              <tr><td>Предупреждений ещё не отправлено</td><td class="right strong">${dashboard.alerts.notNotified}</td></tr>
            </tbody>
          </table>
        </section>
        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Синхронизация</h2><div class="card-sub">Автоопрос каждые ${dashboard.syncIntervalMinutes ?? '—'} мин</div></div></div>
          <div class="small muted">Последний запуск</div>
          <div class="strong" style="margin:4px 0 8px">${last ? `${fmtDate(last.finishedAt || last.startedAt)} · ${esc(last.status)}` : 'ещё не запускалась'}</div>
          ${last?.stats ? `<div class="small muted">ККТ: ${last.stats.kktSynced || 0} из ${last.stats.kktDiscovered || 0} · смен: ${last.stats.shifts || 0} · документов: ${last.stats.documents || 0}</div>` : ''}
          ${hasRole('admin') ? '<div style="margin-top:12px"><button class="btn primary small" data-action="sync-all">Запустить синхронизацию</button></div>' : ''}
          <div class="small muted" style="margin-top:10px">Почта: ${dashboard.smtpConfigured ? 'SMTP настроен' : 'SMTP не настроен (только журнал)'}${dashboard.lastEmail ? ` · последнее письмо: ${esc(dashboard.lastEmail.status)} ${fmtDate(dashboard.lastEmail.createdAt)}` : ''}</div>
        </section>
      </div>
    </div>
    <div class="footer-note">Данные ОФД Такском · пороги предупреждений: не в сети ${dashboard.thresholds.offline_hours} ч, нет чеков ${dashboard.thresholds.no_receipt_hours} ч</div>`;
  if (!last) refreshChrome();
}

async function renderKktList() {
  setHeader('Реестр', 'ККТ');
  content.innerHTML = `<div class="loading">Загрузка списка ККТ…</div>`;
  const allItems = await loadKktList();
  const items = allItems.filter((item) => item.state === 'working');
  content.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h2 class="card-title">ККТ в мониторинге</h2><div class="card-sub" id="kkt-count">ККТ в статусе working: ${items.length} · данные обновляются из ОФД Такском</div></div>
        <div class="toolbar">
          <div class="field" style="min-width:260px"><label for="kkt-search">Поиск</label><input id="kkt-search" type="text" placeholder="Название, РНМ, заводской номер, ФН"></div>
          ${hasRole('admin') ? '<button class="btn" data-action="sync-all">Синхронизировать</button>' : ''}
        </div>
      </div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>ККТ</th><th>Мобильная касса</th><th>Состояние</th><th>Смена</th><th>Последний выход в сеть</th><th>Последний чек</th><th class="num">Чеков 30 дн.</th><th>Тревоги</th><th></th></tr></thead>
          <tbody id="kkt-tbody"></tbody>
        </table>
      </div>
    </div>`;
  const search = document.getElementById('kkt-search');
  const countEl = document.getElementById('kkt-count');
  const applyFilters = () => {
    const q = search.value.trim().toLowerCase();
    const filtered = !q
      ? items
      : items.filter((item) =>
          [item.name, item.kktRegNumber, item.kktFactoryNumber, item.fnNumber, item.outletName, item.model]
            .filter(Boolean)
            .some((v) => String(v).toLowerCase().includes(q))
        );
    document.getElementById('kkt-tbody').innerHTML = renderKktRows(filtered);
    if (countEl) countEl.textContent = `Показано ${filtered.length} из ${items.length} ККТ в статусе working · данные обновляются из ОФД Такском`;
  };
  search.addEventListener('input', applyFilters);
  applyFilters();
}

function renderKktRows(items) {
  if (!items.length) {
    return `<tr><td colspan="9"><div class="empty"><strong>ККТ не найдены</strong><span>Нажмите «Синхронизировать», чтобы загрузить список из ОФД, или измените условия поиска.</span></div></td></tr>`;
  }
  return items
    .map(
      (k) => `<tr>
      <td><a class="cell-main" href="#/kkt/${k.id}" style="color:#1d4ed8">${esc(k.name || 'Без названия')}</a>
        <div class="cell-sub">РНМ ${esc(k.kktRegNumber || '—')}${k.fnNumber ? ` · ФН ${esc(k.fnNumber)}` : ''}${k.model ? ` · ${esc(k.model)}` : ''}</div>
        ${k.outletName ? `<div class="cell-sub">${esc(k.outletName)}${k.outletAddress ? `, ${esc(k.outletAddress)}` : ''}</div>` : ''}</td>
      <td class="center"><label class="check" style="justify-content:center"><input type="checkbox" class="kkt-mobile-checkbox" data-id="${k.id}" ${k.isMobile ? 'checked' : ''} ${hasRole('admin') ? '' : 'disabled'} title="Мобильная касса"></label></td>
      <td>${kktStateBadge(k)}<div style="margin-top:4px">${problemBadge(k.problemIndicator)}</div></td>
      <td>${esc(SHIFT_LABELS[k.shiftStatus] || k.shiftStatus || '—')}</td>
      <td><div>${fmtDate(k.lastDocumentAt)}</div><div class="cell-sub">${relativeTime(k.lastDocumentAt)}</div></td>
      <td><div>${fmtDate(k.lastReceiptAt)}</div><div class="cell-sub">${relativeTime(k.lastReceiptAt)}</div></td>
      <td class="num">${k.receipts30d ?? 0}${k.errorReceipts24h ? `<div class="cell-sub" style="color:#b91c1c">ошибок 24ч: ${k.errorReceipts24h}</div>` : ''}</td>
      <td>${k.openAlerts ? `<span class="badge ${k.problemIndicator === 'Problem' ? 'bad' : 'warn'}">${k.openAlerts}</span>` : `<span class="badge good">0</span>`}</td>
      <td class="nowrap">
        <a class="btn small" href="#/kkt/${k.id}">Открыть</a>
        ${hasRole('admin') ? `<button class="btn small" data-action="sync-kkt" data-id="${k.id}" title="Загрузить смены и чеки за последние 7 дней">Обновить</button>` : ''}
      </td>
    </tr>`
    )
    .join('');
}

async function renderKktDetail(id) {
  content.innerHTML = `<div class="loading">Загрузка ККТ…</div>`;
  const data = await api(`/api/kkt/${id}`);
  const k = data.kkt;
  setHeader('Карточка ККТ', k.name || k.kktRegNumber || 'ККТ');
  content.innerHTML = `
    <div class="card">
      <div class="detail-head">
        <div>
          <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:8px">${kktStateBadge(k)} ${problemBadge(k.problemIndicator)} ${k.shiftStatus ? `<span class="badge info">Смена: ${esc(SHIFT_LABELS[k.shiftStatus] || k.shiftStatus)}</span>` : ''}${k.isMobile ? '<span class="badge info">Мобильная касса</span>' : ''}</div>
          <h2 class="detail-title">${esc(k.name || 'Без названия')}</h2>
          <div class="muted small" style="margin-top:4px">РНМ ${esc(k.kktRegNumber || '—')} · заводской № ${esc(k.kktFactoryNumber || '—')} · ФН ${esc(k.fnNumber || '—')}</div>
        </div>
        <div class="toolbar">
          <a class="btn" href="#/receipts?kktId=${k.id}">Чеки ККТ</a>
          ${hasRole('admin', 'accountant') ? `<a class="btn" href="#/reports?kkt=${k.id}">Отчёт</a>` : ''}
          ${hasRole('admin') ? `<button class="btn primary" data-action="sync-kkt" data-id="${k.id}">Синхронизировать ККТ</button>` : ''}
        </div>
      </div>
      ${k.lastSyncError ? `<div class="notice bad section-gap"><strong>Ошибка синхронизации:</strong> ${esc(k.lastSyncError)}</div>` : ''}
      <div class="info-grid">
        <div><div class="info-label">Мобильная касса</div><div class="info-value"><label class="check"><input type="checkbox" class="kkt-mobile-checkbox" data-id="${k.id}" ${k.isMobile ? 'checked' : ''} ${hasRole('admin') ? '' : 'disabled'}> признак установлен</label></div></div>
        <div><div class="info-label">Модель ККТ</div><div class="info-value">${esc(k.model || '—')}</div></div>
        <div><div class="info-label">Состояние ФН</div><div class="info-value">${esc(FN_STATE_LABELS[k.fnState] || k.fnState || '—')}</div></div>
        <div><div class="info-label">Регистрация ФН</div><div class="info-value">${fmtDate(k.fnRegDate, false)}</div></div>
        <div><div class="info-label">Срок действия ФН</div><div class="info-value">${fmtDate(k.fnExpireDate, false)}${k.fnMonthsCount ? ` <span class="muted small">(${k.fnMonthsCount} мес.)</span>` : ''}</div></div>
        <div><div class="info-label">Последний выход в сеть</div><div class="info-value">${fmtDate(k.lastDocumentAt)} <span class="muted small">${relativeTime(k.lastDocumentAt)}</span></div></div>
        <div><div class="info-label">Последний документ</div><div class="info-value">${esc(PROBLEM_LABELS[k.lastDocumentState] || k.lastDocumentState || '—')}</div></div>
        <div><div class="info-label">Последний чек</div><div class="info-value">${fmtDate(k.lastReceiptAt)} <span class="muted small">${relativeTime(k.lastReceiptAt)}</span></div></div>
        <div><div class="info-label">Оплачена по</div><div class="info-value">${fmtDate(k.cashdeskEndDate, false)}</div></div>
        <div><div class="info-label">Торговая точка</div><div class="info-value">${esc(k.outletName || '—')}<div class="cell-sub">${esc(k.outletAddress || '')}</div></div></div>
        <div><div class="info-label">Обслуживающий партнёр</div><div class="info-value">${esc(k.partnerName || '—')}<div class="cell-sub">${esc(k.partnerPhone || k.partnerContactPhone || '')}</div></div></div>
        <div><div class="info-label">Последняя синхронизация</div><div class="info-value">${fmtDate(k.lastSyncAt)}</div></div>
        <div><div class="info-label">Чеков за 30 дней</div><div class="info-value">${k.receipts30d ?? 0}${k.errorReceipts24h ? ` <span class="badge bad">ошибок 24ч: ${k.errorReceipts24h}</span>` : ''}</div></div>
      </div>
    </div>

    <div class="grid two section-gap">
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Последние чеки</h2><div class="card-sub">Нажмите на чек, чтобы открыть человекочитаемый вид</div></div><a class="btn small" href="#/receipts?kktId=${k.id}">Все чеки</a></div>
        ${data.lastReceipts.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Дата</th><th>Смена</th><th>Чек №</th><th>Кассир</th><th>Тип</th><th class="num">Сумма</th></tr></thead><tbody>${data.lastReceipts.map((r) => `<tr class="row-link" data-action="open-receipt" data-id="${r.id}"><td>${fmtDate(r.datetime)}<div class="cell-sub">ФД ${r.fdNumber}</div></td><td>${r.shiftNumber ?? '—'}</td><td>${r.numberInShift ?? '—'}</td><td>${esc(r.cashier || '—')}</td><td>${esc(r.docTypeLabel)}${r.isError ? ` <span class="badge warn">${esc(r.errorReason || 'внимание')}</span>` : ''}</td><td class="num strong">${fmtMoney(r.totalKop)}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><strong>Чеков пока нет</strong><span>Нажмите «Синхронизировать ККТ», чтобы загрузить смены и документы.</span></div>`}
      </section>
      <section class="card">
        <div class="card-head"><div><h2 class="card-title">Открытые предупреждения</h2></div></div>
        ${data.alerts.length ? `<ul class="list-clean">${data.alerts.map((a) => renderAlertItem(a)).join('')}</ul>` : `<div class="empty"><strong>Предупреждений нет</strong><span>ККТ в пределах порогов</span></div>`}
      </section>
    </div>

    <section class="card section-gap">
      <div class="card-head"><div><h2 class="card-title">Смены</h2><div class="card-sub">Последние смены, загруженные из ОФД</div></div></div>
      ${data.shifts.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>№ смены</th><th>Открыта</th><th>Закрыта</th><th class="num">Чеков</th></tr></thead><tbody>${data.shifts.map((s) => `<tr><td class="strong">${s.shiftNumber}</td><td>${fmtDate(s.openAt)}</td><td>${fmtDate(s.closeAt)}</td><td class="num">${s.receiptCount ?? '—'}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><strong>Смены не загружены</strong><span>Синхронизируйте ККТ за нужный период.</span></div>`}
    </section>
    <details class="raw card section-gap"><summary>Технические данные из ОФД</summary><pre class="raw-json">${esc(JSON.stringify({ raw: data.raw, infoRaw: data.infoRaw }, null, 2))}</pre></details>`;
}

function receiptsQueryFromState() {
  const f = state.receipts.filters;
  const params = new URLSearchParams();
  if (f.kktId) params.set('kktId', f.kktId);
  if (f.from) params.set('from', f.from);
  if (f.to) params.set('to', f.to);
  if (f.type) params.set('type', f.type);
  if (f.cashier) params.set('cashier', f.cashier);
  if (f.numberInShift) params.set('numberInShift', f.numberInShift);
  if (f.amount) params.set('amount', f.amount);
  if (f.search) params.set('search', f.search);
  if (f.onlyErrors) params.set('onlyErrors', '1');
  params.set('limit', String(state.receipts.limit));
  params.set('offset', String(state.receipts.offset));
  return params;
}

async function renderReceiptsPage(query) {
  setHeader('Документы', 'Чеки');
  content.innerHTML = `<div class="loading">Загрузка чеков…</div>`;
  const allKkt = await loadKktList();
  const kktList = allKkt.filter((k) => k.state === 'working');
  const cashiersData = await api('/api/receipts/cashiers').catch(() => ({ items: [] }));
  const cashiers = cashiersData.items || [];
  const period = defaultPeriod(30);
  const requestedKktId = query.get('kktId') || '';
  const filters = {
    kktId: kktList.some((k) => String(k.id) === String(requestedKktId)) ? requestedKktId : '',
    from: period.from,
    to: period.to,
    type: '',
    cashier: '',
    numberInShift: '',
    amount: '',
    search: '',
    onlyErrors: false
  };
  state.receipts.filters = filters;
  state.receipts.offset = 0;
  state.receipts.selected = new Set();
  state.receipts.pageIds = [];
  content.innerHTML = `
    <div class="card">
      <div class="card-head"><div><h2 class="card-title">Поиск чеков</h2><div class="card-sub">Просмотр кассовых чеков в человекочитаемом виде</div></div></div>
      <form id="receipts-filter" class="toolbar">
        <div class="field grow"><label for="rf-kkt">ККТ</label><select id="rf-kkt"><option value="">Все ККТ</option>${kktList.map((k) => `<option value="${k.id}" ${String(k.id) === String(filters.kktId) ? 'selected' : ''}>${esc(k.name || k.kktRegNumber)} · ${esc(k.kktRegNumber)}</option>`).join('')}</select></div>
        <div class="field"><label for="rf-from">С даты</label><input id="rf-from" type="date" value="${filters.from}"></div>
        <div class="field"><label for="rf-to">По дату</label><input id="rf-to" type="date" value="${filters.to}"></div>
        <div class="field"><label for="rf-type">Тип</label><select id="rf-type"><option value="">Все документы-чеки</option><option value="3">Кассовый чек</option><option value="4">БСО</option><option value="31">Чек коррекции</option><option value="41">БСО коррекции</option></select></div>
        <div class="field"><label for="rf-cashier">Кассир</label><select id="rf-cashier"><option value="">Все кассиры</option>${cashiers.map((c) => `<option value="${esc(c)}">${esc(c)}</option>`).join('')}</select></div>
        <div class="field"><label for="rf-number">Чек № в смене</label><input id="rf-number" type="text" placeholder="например 1, 3 5"></div>
        <div class="field"><label for="rf-amount">Сумма, ₽</label><input id="rf-amount" type="text" placeholder="например 1234,56"></div>
        <div class="field grow"><label for="rf-search">Поиск по тексту</label><input id="rf-search" type="text" placeholder="Позиция чека, кассир, ФД, ККТ; № чеков через запятую или пробел"></div>
        <label class="check" style="padding-bottom:8px"><input id="rf-errors" type="checkbox"> Только требующие внимания</label>
        <button class="btn primary" type="submit">Найти</button>
      </form>
    </div>
    <div id="receipts-result" class="card flush section-gap"><div class="loading">Загрузка…</div></div>`;
  document.getElementById('receipts-filter').addEventListener('submit', (event) => {
    event.preventDefault();
    state.receipts.filters = {
      kktId: document.getElementById('rf-kkt').value,
      from: document.getElementById('rf-from').value,
      to: document.getElementById('rf-to').value,
      type: document.getElementById('rf-type').value,
      cashier: document.getElementById('rf-cashier').value,
      numberInShift: document.getElementById('rf-number').value.trim(),
      amount: document.getElementById('rf-amount').value.trim(),
      search: document.getElementById('rf-search').value.trim(),
      onlyErrors: document.getElementById('rf-errors').checked
    };
    state.receipts.offset = 0;
    state.receipts.selected = new Set();
    loadReceipts();
  });
  await loadReceipts();
}

async function loadReceipts() {
  const box = document.getElementById('receipts-result');
  if (!box) return;
  box.innerHTML = `<div class="loading">Загрузка чеков…</div>`;
  try {
    const data = await api(`/api/receipts?${receiptsQueryFromState().toString()}`);
    if (!data.items.length) {
      box.innerHTML = `<div class="empty"><strong>Чеки не найдены</strong><span>Измените период или синхронизируйте ККТ за нужные даты.</span></div>`;
      return;
    }
    const from = state.receipts.offset + 1;
    const to = Math.min(state.receipts.offset + data.limit, data.total);
    state.receipts.pageIds = data.items.map((r) => r.id);
    const selected = state.receipts.selected;
    const allSelected = data.items.length > 0 && data.items.every((r) => selected.has(r.id));
    const canSend = canSendReceipts();
    box.innerHTML = `${canSend ? `<div class="selection-bar no-print">
        <div class="toolbar">
          <span class="small"><strong>Выбрано: <span id="selected-receipts-count">${selected.size}</span></strong></span>
          <button class="btn small" data-action="select-all-receipts">Выбрать все на странице</button>
          <button class="btn small" data-action="clear-receipts-selection" ${selected.size ? '' : 'disabled'}>Снять выбор</button>
        </div>
        <div class="toolbar">
          <input id="receipts-email-to" type="text" placeholder="Email получателей через запятую (пусто — из настроек)">
          <button class="btn primary small" data-action="send-receipts-email" id="send-receipts-email-btn" ${selected.size ? '' : 'disabled'}>Отправить PDF на email</button>
        </div>
      </div>` : ''}
      <div class="table-wrap"><table class="data">
      <thead><tr>${canSend ? `<th><input type="checkbox" id="receipts-check-all" aria-label="Выбрать все на странице" ${allSelected ? 'checked' : ''}></th>` : ''}<th>Дата</th><th>ККТ</th><th>Смена</th><th>Чек №</th><th>Кассир</th><th>Тип</th><th class="num">Сумма</th><th>Оплата</th></tr></thead>
      <tbody>${data.items.map((r) => `<tr class="row-link" data-action="open-receipt" data-id="${r.id}">
        ${canSend ? `<td><input type="checkbox" class="receipt-check" data-receipt-id="${r.id}" ${selected.has(r.id) ? 'checked' : ''} aria-label="Выбрать чек ${r.fdNumber}"></td>` : ''}
        <td><div class="cell-main">${fmtDate(r.datetime)}</div><div class="cell-sub">ФД ${r.fdNumber}${r.fpd ? ` · ФПД ${esc(r.fpd)}` : ''}</div></td>
        <td>${esc(r.kktName || '')}<div class="cell-sub">${esc(r.kktRegNumber || '')}</div></td>
        <td>${r.shiftNumber ?? '—'}</td>
        <td class="strong">${r.numberInShift ?? '—'}</td>
        <td>${esc(r.cashier || '—')}</td>
        <td>${esc(r.docTypeLabel)}<div class="cell-sub">${esc(r.accountingLabel || '')}${r.isError ? ` · <span style="color:#b45309">${esc(r.errorReason || 'внимание')}</span>` : ''}</div></td>
        <td class="num strong">${fmtMoney(r.totalKop)}</td>
        <td class="small muted">нал ${fmtMoney(r.cashKop)}${r.electronicKop ? `<br>безнал ${fmtMoney(r.electronicKop)}` : ''}${r.isCorrection ? '<br><span class="badge warn">коррекция</span>' : ''}</td>
      </tr>`).join('')}</tbody></table></div>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-top:1px solid #e2e8f0">
        <span class="small muted">Показано ${from}–${to} из ${data.total}</span>
        <span class="toolbar"><button class="btn small" data-action="receipts-page" data-dir="-1" ${state.receipts.offset <= 0 ? 'disabled' : ''}>← Назад</button><button class="btn small" data-action="receipts-page" data-dir="1" ${to >= data.total ? 'disabled' : ''}>Вперёд →</button></span>
      </div>`;
  } catch (error) {
    box.innerHTML = `<div class="notice bad" style="margin:14px"><strong>Не удалось загрузить чеки.</strong> ${esc(error.message)}</div>`;
  }
}

async function openReceipt(id) {
  state.modalReceiptId = id;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  modalBody.innerHTML = `<div class="loading">Загружаем чек из ОФД…</div>`;
  try {
    const data = await api(`/api/receipts/${id}`);
    renderReceiptModal(data);
  } catch (error) {
    modalBody.innerHTML = `<div class="notice bad"><strong>Не удалось открыть чек.</strong><div>${esc(error.message)}</div><div style="margin-top:12px"><button class="btn" data-action="close-receipt">Закрыть</button></div></div>`;
  }
}

function renderReceiptModal(data) {
  const r = data.receipt;
  const readable = data.readable;
  const meta = readable?.meta || {};
  const totals = readable?.totals || {
    totalKop: r.totalKop,
    cashKop: r.cashKop,
    electronicKop: r.electronicKop,
    prepaidKop: r.prepaidKop,
    postpaidKop: r.postpaidKop,
    counterclaimsKop: r.counterclaimsKop
  };
  const items = readable?.items || [];
  const vatTotals = readable?.vatTotals || [];
  const ffdVersion = readable?.documentFormatVersion || '';
  const accounting = meta.accounting || r.accountingLabel || '';
  const cashier = meta.cashier || r.cashier || '—';
  const dateValue = meta.date || r.datetime;
  const shift = meta.shift ?? r.shiftNumber ?? '—';
  const fn = meta.fn || r.fnNumber || '—';
  const reg = meta.regNumber || data.kkt?.regNumber || '—';
  const inn = meta.inn || '—';
  const fd = meta.fd ?? r.fdNumber ?? '—';
  const fpd = meta.fpd || r.fpd || '—';
  const taxation = meta.taxation || r.taxationLabel || '—';
  const user = meta.user || '—';
  const place = meta.place || data.kkt?.name || '—';
  const checkNumber = meta.checkNumber ?? r.numberInShift ?? '—';
  const cashierInn = meta.cashierInn || '—';
  const itemsHtml = items.length
    ? items
        .map(
          (item, index) => `<div class="tape-item">
            <div class="tape-item-name">${index + 1}. ${esc(item.name || 'Позиция')}</div>
            <div class="tape-row"><span>${fmtQty(item.quantity)} × ${fmtAmount(item.priceKop)}</span><span>= ${fmtAmount(item.sumKop)}</span></div>
            ${item.vatRateLabel ? `<div class="tape-small">${esc(item.vatRateLabel)}</div>` : ''}
            ${item.vatKop !== null && item.vatKop !== undefined ? `<div class="tape-row tape-small"><span>сумма НДС за товар</span><span>${fmtAmount(item.vatKop)}</span></div>` : ''}
            ${item.supplierInn ? `<div class="tape-small">ИНН поставщика: ${esc(item.supplierInn)}</div>` : ''}
            ${(item.agents || []).map((agent) => `${agent.name ? `<div class="tape-small">Поставщик: ${esc(agent.name)}</div>` : ''}${agent.phone ? `<div class="tape-small">Телефон поставщика: ${esc(agent.phone)}</div>` : ''}`).join('')}
            ${item.subjectLabel ? `<div class="tape-small">${esc(item.subjectLabel)}</div>` : ''}
            ${item.paymentLabel ? `<div class="tape-small">${esc(item.paymentLabel)}</div>` : ''}
          </div>`
        )
        .join('')
    : `<div class="tape-center tape-small">Позиции не загружены</div>`;
  const payRows = [
    ['Наличные', totals.cashKop],
    ['Безналичные', totals.electronicKop],
    ['Предоплата', totals.prepaidKop],
    ['Постоплата', totals.postpaidKop],
    ['Встречное предоставление', totals.counterclaimsKop]
  ]
    .filter(([, value]) => Number(value) > 0)
    .map(([label, value]) => `<div class="tape-row"><span>${label}</span><span>${fmtAmount(value)}</span></div>`)
    .join('');
  const vatTotalsHtml = vatTotals
    .map((row) => `<div class="tape-row"><span>${esc(row.label)}</span><span>${fmtAmount(row.amountKop)}</span></div>`)
    .join('');
  const qrHtml = data.qrDataUrl
    ? `<div class="tape-qr"><img src="${data.qrDataUrl}" alt="QR-код чека"></div>`
    : '';
  const tape = `
    <div class="receipt-tape-wrap">
      <div class="receipt-tape">
        <div class="tape-center tape-title">КАССОВЫЙ ЧЕК</div>
        ${ffdVersion ? `<div class="tape-center tape-small">«версия ФФД ${esc(ffdVersion)}»</div>` : ''}
        ${accounting ? `<div class="tape-center tape-op">${esc(accounting)}</div>` : ''}
        <div class="tape-sep"></div>
        ${itemsHtml}
        <div class="tape-sep"></div>
        <div class="tape-total"><span>ИТОГО:</span><span>${fmtAmount(totals.totalKop)}</span></div>
        ${payRows}
        ${vatTotalsHtml}
        <div class="tape-sep"></div>
        <div class="tape-fiscal">
          <div>Вид налогообложения ${esc(taxation)}</div>
          <div>РЕГ. НОМЕР ККТ: ${esc(reg)}</div>
          <div>ФН: № ${esc(fn)}</div>
          <div>ФД: № ${esc(fd)}</div>
          <div>ФПД: # ${esc(fpd)}</div>
        </div>
        <div class="tape-sep"></div>
        <div class="tape-fiscal">
          <div>Пользователь: ${esc(user)}</div>
          <div>Место расчета: ${esc(place)}</div>
          <div>ИНН ${esc(inn)}</div>
          <div>Дата: ${fmtDate(dateValue)}</div>
          <div>Чек № ${esc(checkNumber)}</div>
          <div>Смена № ${esc(shift)}</div>
          <div>Кассир ${esc(cashier)}</div>
          ${cashierInn !== '—' ? `<div>ИНН кассира: ${esc(cashierInn)}</div>` : ''}
        </div>
        ${qrHtml ? `<div class="tape-sep"></div>${qrHtml}` : ''}
      </div>
    </div>`;

  modalBody.innerHTML = `
    <button class="modal-close" data-action="close-receipt" aria-label="Закрыть">×</button>
    <div class="no-print" style="display:flex;justify-content:space-between;gap:12px;align-items:flex-start;flex-wrap:wrap;margin-bottom:14px;padding-right:36px">
      <div><div class="eyebrow">Чек · ${esc(r.docTypeLabel)}</div><div class="small muted">${esc(data.kkt?.name || '')} · ${esc(data.kkt?.regNumber || '')} · сумма ${fmtMoney(r.totalKop)}</div></div>
      <div class="receipt-modal-actions">
        ${canSendReceipts() ? `<input id="receipt-email-to" type="text" placeholder="Email (пусто — из настроек)">
        <button class="btn small primary" data-action="send-receipt-email" data-id="${r.id}">Отправить PDF</button>` : ''}
        <a class="btn small" href="/api/receipts/${r.id}/pdf">Скачать PDF</a>
        ${canSendReceipts() ? `<button class="btn small" data-action="reload-receipt" data-id="${r.id}">Загрузить из ОФД</button>` : ''}
        <button class="btn small" data-action="print-receipt">Печать</button>
      </div>
    </div>
    ${!readable ? `<div class="notice warn no-print" style="margin-bottom:12px"><strong>Человекочитаемые данные ещё не загружены.</strong> ${esc(data.infoError || 'Нажмите «Загрузить из ОФД», чтобы получить теги документа.')}</div>` : ''}
    ${tape}
    <div class="no-print">
      ${readable && readable.tags.length ? `<details class="raw"><summary>Теги фискального документа (${readable.tags.length})</summary><div class="table-wrap" style="margin-top:8px"><table class="data"><thead><tr><th>Тег</th><th>Показатель</th><th>Значение</th></tr></thead><tbody>${readable.tags.map((t) => `<tr><td class="mono">${esc(t.tag)}</td><td>${esc(t.label)}</td><td>${esc(t.display)}</td></tr>`).join('')}</tbody></table></div></details>` : ''}
      <details class="raw"><summary>Исходный JSON из ОФД</summary><pre class="raw-json">${esc(JSON.stringify({ documentInfo: data.documentInfo, documentList: data.raw }, null, 2))}</pre></details>
    </div>`;
  modal.querySelector('.modal-card').scrollTop = 0;
}

function closeReceipt() {
  modal.hidden = true;
  modalBody.innerHTML = '';
  document.body.style.overflow = '';
  state.modalReceiptId = null;
}

function reportsNav(active) {
  return `<div class="card no-print" style="padding:12px 16px;margin-bottom:16px">
    <div class="toolbar">
      <a class="btn ${active === 'kkt' ? 'primary' : ''}" href="#/reports">Отчёт по ККТ (кассиры)</a>
      <a class="btn ${active === 'turnover' ? 'primary' : ''}" href="#/reports?tab=turnover">Товарооборот (аренда)</a>
      <a class="btn ${active === 'mobile' ? 'primary' : ''}" href="#/reports?tab=mobile">Мобильные кассы</a>
    </div>
  </div>`;
}

async function renderReportsPage(query) {
  if (query.get('tab') === 'turnover') return renderTurnoverReportPage(query);
  if (query.get('tab') === 'mobile') return renderMobileReportPage(query);
  setHeader('Аналитика', 'Отчёты');
  content.innerHTML = `<div class="loading">Загрузка отчётов…</div>`;
  const kktList = (await loadKktList()).filter((k) => k.state === 'working');
  const period = defaultPeriod(7);
  const initialKkt = query.get('kkt') || (kktList[0] ? String(kktList[0].id) : '');
  state.report = { kktId: initialKkt, from: period.from, to: period.to, result: null };
  content.innerHTML = `
    ${reportsNav('kkt')}
    <div class="card no-print">
      <div class="card-head"><div><h2 class="card-title">Отчёт по ККТ: кассиры, даты и формы оплаты</h2><div class="card-sub">По каждому кассиру за дату: приход, возврат, наличные и безналичные</div></div></div>
      <form id="report-form" class="toolbar">
        <div class="field grow"><label for="rep-kkt">ККТ</label><select id="rep-kkt">${kktList.map((k) => `<option value="${k.id}" ${String(k.id) === String(initialKkt) ? 'selected' : ''}>${esc(k.name || k.kktRegNumber)} · РНМ ${esc(k.kktRegNumber)}</option>`).join('')}</select></div>
        <div class="field"><label for="rep-from">С даты</label><input id="rep-from" type="date" value="${period.from}"></div>
        <div class="field"><label for="rep-to">По дату</label><input id="rep-to" type="date" value="${period.to}"></div>
        <div class="field" style="min-width:auto"><label>Период</label><div class="toolbar" style="gap:5px"><button type="button" class="btn small" data-action="report-preset" data-days="1">Сегодня</button><button type="button" class="btn small" data-action="report-preset" data-days="7">7 дней</button><button type="button" class="btn small" data-action="report-preset" data-days="30">30 дней</button></div></div>
        <button class="btn primary" type="submit">Сформировать</button>
        ${hasRole('admin') ? '<button class="btn" type="button" data-action="report-load-period">Загрузить данные за период</button>' : ''}
      </form>
    </div>
    <div id="report-result" class="section-gap"></div>`;
  document.getElementById('report-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    await generateReport();
  });
  if (kktList.length) await generateReport();
  else document.getElementById('report-result').innerHTML = `<div class="card empty"><strong>Нет ККТ для отчёта</strong><span>Сначала синхронизируйте список ККТ.</span></div>`;
}

function previousMonthValue() {
  const now = new Date();
  const prev = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return `${prev.getFullYear()}-${String(prev.getMonth() + 1).padStart(2, '0')}`;
}

function firstNextMonthValue(month) {
  const match = String(month || '').match(/^(\d{4})-(\d{2})$/);
  if (!match) return '';
  const year = Number(match[1]);
  const monthNumber = Number(match[2]);
  const nextYear = monthNumber === 12 ? year + 1 : year;
  const nextMonth = monthNumber === 12 ? 1 : monthNumber + 1;
  return `${nextYear}-${String(nextMonth).padStart(2, '0')}-01`;
}

async function renderTurnoverReportPage(query) {
  setHeader('Аналитика', 'Отчёт по товарообороту');
  content.innerHTML = `<div class="loading">Загрузка…</div>`;
  const kktList = (await loadKktList()).filter((k) => k.state === 'working');
  const defaultMonth = previousMonthValue();
  const defaultDate = firstNextMonthValue(defaultMonth);
  const requestedTemplate = query.get('template');
  const initialTemplate = ['form1', 'form2', 'form3'].includes(requestedTemplate) ? requestedTemplate : 'form1';
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const [defaultYear, defaultMonthNumber] = defaultMonth.split('-');
  const monthOptions = monthNames
    .map((label, index) => {
      const value = String(index + 1).padStart(2, '0');
      return `<option value="${value}" ${value === defaultMonthNumber ? 'selected' : ''}>${label}</option>`;
    })
    .join('');
  const kktOptions = kktList.length
    ? kktList
        .map(
          (k) =>
            `<label class="multi-select-option"><input type="checkbox" class="turn-kkt-checkbox" value="${k.id}"><span>${esc(k.name || k.kktRegNumber)} · ${esc(k.kktRegNumber)}</span></label>`
        )
        .join('')
    : `<div class="small muted">Нет доступных ККТ</div>`;
  content.innerHTML = `
    ${reportsNav('turnover')}
    <div class="card no-print">
      <div class="card-head"><div><h2 class="card-title">Отчёт по товарообороту (Форма)</h2><div class="card-sub">Ежемесячный статистический отчёт для арендодателя по данным чеков из БД</div></div></div>
      <form id="turnover-form" class="toolbar">
        <div class="field" style="min-width:260px"><label for="turn-template">Форма отчёта</label><select id="turn-template"><option value="form1" ${initialTemplate === 'form1' ? 'selected' : ''}>Форма 1 — договор МАО-412-25-Д20</option><option value="form2" ${initialTemplate === 'form2' ? 'selected' : ''}>Форма 2 — договор АБСБ-99-26-Д22</option><option value="form3" ${initialTemplate === 'form3' ? 'selected' : ''}>Форма 3 — договор САИ-39-26-Д20</option></select></div>
        <div class="field turnover-month-field">
          <label for="turn-month-select">Месяц</label>
          <div class="turnover-month-row">
            <select id="turn-month-select" aria-label="Месяц">${monthOptions}</select>
            <input id="turn-year" type="number" min="2000" max="2100" step="1" value="${defaultYear}" aria-label="Год">
          </div>
        </div>
        <div class="field"><label for="turn-date">Дата предоставления</label><input id="turn-date" type="date" value="${defaultDate}"></div>
        <div class="field turnover-kkt-field">
          <label>ККТ (можно несколько; пусто — все)</label>
          <div class="multi-select" id="turn-kkt-dropdown">
            <button type="button" class="btn multi-select-toggle" id="turn-kkt-toggle" aria-expanded="false">Все ККТ <span aria-hidden="true">▾</span></button>
            <div class="multi-select-menu" id="turn-kkt-menu" hidden>
              <div class="multi-select-actions">
                <button type="button" class="btn small" id="turn-kkt-select-all">Выбрать все</button>
                <button type="button" class="btn small" id="turn-kkt-clear">Снять выбор</button>
              </div>
              ${kktOptions}
            </div>
          </div>
        </div>
        <button class="btn primary" type="submit" style="align-self:flex-end">Сформировать</button>
        <button class="btn" type="button" data-action="print-turnover" style="align-self:flex-end">Печать</button>
      </form>
      <div class="small muted" style="margin-top:8px">Расчёт по кассовым чекам за месяц в часовом поясе Asia/Yekaterinburg. Товарооборот (итог и разделы 2–3) считается по всем чекам, а НДС в итоге — только по ставке 5% (по позициям чека; если позиции не загружены — по полям nds5/ndsC5). Строки 20% и 10% остаются пустыми, строка «Без НДС» в Формах 1–2 не показывается; в Форме 3 строки 20%, 10% и «Без НДС» пустые, а раздел 2 не заполняется. В форме 2 продажи с наименованием «ВПД» исключаются из товарооборота и попадают в раздел 4.</div>
    </div>
    <div id="turnover-result" class="section-gap"></div>`;
  const kktMenu = document.getElementById('turn-kkt-menu');
  const kktToggle = document.getElementById('turn-kkt-toggle');
  const kktDropdown = document.getElementById('turn-kkt-dropdown');
  const kktCheckboxes = () => Array.from(document.querySelectorAll('.turn-kkt-checkbox'));
  const updateKktToggle = () => {
    const selectedCount = kktCheckboxes().filter((box) => box.checked).length;
    kktToggle.innerHTML = `${selectedCount ? `Выбрано ККТ: ${selectedCount}` : 'Все ККТ'} <span aria-hidden="true">▾</span>`;
    kktToggle.setAttribute('aria-expanded', String(!kktMenu.hidden));
  };
  kktToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    kktMenu.hidden = !kktMenu.hidden;
    updateKktToggle();
  });
  kktMenu.addEventListener('click', (event) => event.stopPropagation());
  kktMenu.addEventListener('change', updateKktToggle);
  document.getElementById('turn-kkt-select-all')?.addEventListener('click', () => {
    kktCheckboxes().forEach((box) => {
      box.checked = true;
    });
    updateKktToggle();
  });
  document.getElementById('turn-kkt-clear')?.addEventListener('click', () => {
    kktCheckboxes().forEach((box) => {
      box.checked = false;
    });
    updateKktToggle();
  });
  const closeKktOutside = (event) => {
    if (!document.body.contains(kktDropdown)) {
      document.removeEventListener('click', closeKktOutside);
      return;
    }
    if (!kktDropdown.contains(event.target)) {
      kktMenu.hidden = true;
      updateKktToggle();
    }
  };
  document.addEventListener('click', closeKktOutside);
  document.getElementById('turnover-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    await generateTurnoverReport();
  });
  await generateTurnoverReport();
}

async function generateTurnoverReport() {
  const template = document.getElementById('turn-template')?.value || 'form1';
  const monthSelect = document.getElementById('turn-month-select');
  const yearInput = document.getElementById('turn-year');
  const monthNumber = String(monthSelect?.value || '').padStart(2, '0');
  const year = Number(yearInput?.value);
  const presentationDate = document.getElementById('turn-date')?.value;
  const kktIds = Array.from(document.querySelectorAll('.turn-kkt-checkbox:checked')).map((box) => box.value);
  const box = document.getElementById('turnover-result');
  if (!box) return;
  if (!/^\d{4}$/.test(String(yearInput?.value || '').trim()) || !Number.isInteger(year) || year < 2000 || year > 2100 || !/^(0[1-9]|1[0-2])$/.test(monthNumber)) {
    box.innerHTML = `<div class="notice bad">Укажите корректные месяц и год отчёта.</div>`;
    return;
  }
  const month = `${year}-${monthNumber}`;
  box.innerHTML = `<div class="card loading">Формируем отчёт…</div>`;
  try {
    const params = new URLSearchParams({ template, month });
    if (presentationDate) params.set('presentationDate', presentationDate);
    if (kktIds.length) params.set('kktIds', kktIds.join(','));
    const data = await api(`/api/reports/turnover?${params.toString()}`);
    renderTurnoverResult(data);
  } catch (error) {
    box.innerHTML = `<div class="notice bad"><strong>Не удалось сформировать отчёт.</strong> ${esc(error.message)}</div>`;
  }
}

function renderTurnoverResult(report) {
  const box = document.getElementById('turnover-result');
  if (!box) return;
  const money = (kop) => (Number(kop || 0) / 100)
    .toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .replace(/\u00a0/g, ' ');
  const moneyCell = (kop) => (Number(kop || 0) !== 0 ? money(kop) : '');
  const countCell = (value) => (Number(value || 0) > 0 ? String(value) : '');
  const vatRows = report.vatRows.map((row) => `<tr>
    <td>${esc(row.label)}</td>
    <td class="num">${moneyCell(row.turnoverKop)}</td>
    <td class="num">${moneyCell(row.vatKop)}</td>
    <td class="center">${countCell(row.receiptCount)}</td>
    <td class="center">${countCell(row.guestCount)}</td>
  </tr>`).join('');
  const categoryRows = report.categories.length
    ? report.categories.map((row) => `<tr>
        <td>${esc(row.label)}</td>
        <td class="num">${money(row.turnoverKop)}</td>
        <td class="center">${row.receiptCount}</td>
        <td class="center">${row.guestCount}</td>
      </tr>`).join('')
    : report.template.categoriesMode === 'none'
      ? `<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>`
      : `<tr><td colspan="4" class="center">Нет данных</td></tr>`;
  const signatures = report.template.signatures.map((item) => `<div class="turnover-sign-row">
    <div>${esc(item.role)}</div>
    <div class="turnover-sign-line"></div>
    <div>${esc(item.name)}</div>
  </div>`).join('');
  box.innerHTML = `
    <div class="toolbar no-print" style="justify-content:flex-end;margin-bottom:10px">
      <span class="small muted" style="margin-right:auto">Сформировано: ${fmtDate(report.generatedAt)}</span>
      <button class="btn small primary" data-action="print-turnover">Печать</button>
    </div>
    <div class="turnover-sheet turnover-sheet-${esc(report.template.id)}">
      <div class="turnover-topline">${report.template.attachmentTop ? `<div>${esc(report.template.attachmentTop)}</div><div>${esc(report.template.attachmentBottom || '')}</div>` : esc(report.template.attachment)}</div>
      <div class="turnover-title">ОТЧЕТ ПО ТОВАРООБОРОТУ (Форма)</div>
      <div class="turnover-period">Ежемесячный статистический отчет за <span>${esc(report.period.monthLabel)}</span> месяц <span>${report.period.year}</span> год</div>
      <div class="turnover-meta">
        <div>Арендатор:</div><div>${esc(report.template.tenant)}</div>
        <div>Бренд (товарный знак, знак обслуживания):</div><div>${esc(report.template.brand)}</div>
        <div>Договор аренды:</div><div>${esc(report.template.contract)}</div>
      </div>

      <div class="turnover-section">1. Общий товарооборот в месяц (включая продажи за наличные, по банковским и кредитным картам, а также продажи по контрактам)*</div>
      <table class="turnover-table">
        <colgroup><col style="width:14%"><col style="width:32%"><col style="width:16%"><col style="width:19%"><col style="width:19%"></colgroup>
        <thead><tr><th>Ставка НДС</th><th>Товарооборот, руб.</th><th>в т.ч. НДС</th><th>Количество чеков</th><th>Кол-во гостей</th></tr></thead>
        <tbody>${vatRows}
          <tr class="total-row"><td>Итого</td><td class="num">${money(report.vatTotals.turnoverKop)}</td><td class="num">${money(report.vatTotals.vatKop)}</td><td class="center">${report.vatTotals.receiptCount}</td><td class="center">${report.vatTotals.guestCount}</td></tr>
        </tbody>
      </table>
      <div class="turnover-note">Приложение: копия Z-отчета на последний день месяца</div>

      <div class="turnover-section">2. Товарооборот по категориям (включая продажи за наличные, по банковским и кредитным картам, а также продажи по контрактам). Категории согласуются с Арендодателем (отчет по категориям предоставляется по запросу Арендодателя)</div>
      <table class="turnover-table">
        <colgroup><col style="width:42%"><col style="width:20%"><col style="width:19%"><col style="width:19%"></colgroup>
        <thead><tr><th>Обозначение категории</th><th>Товарооборот, руб.</th><th>Кол-во чеков</th><th>Кол-во гостей</th></tr></thead>
        <tbody>${categoryRows}</tbody>
      </table>

      <div class="turnover-section">3. Товарооборот по формам оплаты</div>
      <table class="turnover-table">
        <colgroup><col style="width:25%"><col style="width:25%"><col style="width:25%"><col style="width:25%"></colgroup>
        <thead><tr>
          <th>Товарооборот, всего, руб.</th>
          <th>В т.ч. товарооборот наличными денежными средствами, руб.</th>
          <th>В т.ч. товарооборот в безналичной форме с применением ККМ, руб.</th>
          <th>${esc(report.template.paymentOtherHeader || 'В т.ч. товарооборот в безналичной форме по платежным поручениям и контрактам, взаимозачетам и иным формам')}</th>
        </tr></thead>
        <tbody><tr>
          <td class="num">${money(report.paymentForms.totalKop)}</td>
          <td class="num">${money(report.paymentForms.cashKop)}</td>
          <td class="num">${money(report.paymentForms.electronicKop)}</td>
          <td class="num">${money(report.paymentForms.otherKop)}</td>
        </tr></tbody>
      </table>
      ${report.section4 ? `<div class="turnover-section">4. Не включается в товарооборот</div>
      <table class="turnover-table">
        <colgroup><col style="width:42%"><col style="width:20%"><col style="width:19%"><col style="width:19%"></colgroup>
        <thead><tr><th>Обозначение категории</th><th>Товарооборот, руб.</th><th>Кол-во чеков</th><th>Кол-во гостей</th></tr></thead>
        <tbody><tr>
          <td>${esc(report.section4.label)}</td>
          <td class="num"><input class="turnover-manual-input num" data-manual-field="turnover" type="text" inputmode="decimal" value="${esc(money(report.section4.turnoverKop))}" aria-label="Товарооборот по ВПД"></td>
          <td class="center"><input class="turnover-manual-input center" data-manual-field="receiptCount" type="text" inputmode="numeric" value="${report.section4.receiptCount}" aria-label="Количество чеков по ВПД"></td>
          <td class="center"><input class="turnover-manual-input center" data-manual-field="guestCount" type="text" inputmode="numeric" value="${report.section4.guestCount}" aria-label="Количество гостей по ВПД"></td>
        </tr></tbody>
      </table>
      <div class="small muted no-print" style="margin-top:-6px">Значения в пункте 4 можно отредактировать вручную перед печатью.</div>` : ''}

      <div class="turnover-sign">
        <div>Арендатор:</div>
        ${signatures}
        <div class="turnover-sign-row"><div>Дата предоставления</div><div class="turnover-sign-line turnout-date-line">${esc(report.presentationDate)}</div><div></div></div>
      </div>
      <div class="turnover-footnote">*Информация по Товарообороту и количеству чеков предоставляется строго по реальному времени, 00:00:00 часов первого календарного дня отчетного месяца, по 23:59:59 последнего календарного дня отчетного месяца.</div>
    </div>`;
}

async function renderMobileReportPage(query) {
  setHeader('Аналитика', 'Отчёт по мобильным кассам');
  content.innerHTML = `<div class="loading">Загрузка…</div>`;
  const kktList = (await loadKktList()).filter((k) => k.state === 'working' && k.isMobile);
  const defaultMonth = previousMonthValue();
  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
  const [defaultYear, defaultMonthNumber] = defaultMonth.split('-');
  const monthOptions = monthNames
    .map((label, index) => {
      const value = String(index + 1).padStart(2, '0');
      return `<option value="${value}" ${value === defaultMonthNumber ? 'selected' : ''}>${label}</option>`;
    })
    .join('');
  const kktOptions = kktList.length
    ? kktList
        .map(
          (k) =>
            `<label class="multi-select-option"><input type="checkbox" class="mobile-kkt-checkbox" value="${k.id}" checked><span>${esc(k.name || k.kktRegNumber)} · ${esc(k.kktRegNumber)}</span></label>`
        )
        .join('')
    : `<div class="small muted">Нет мобильных ККТ</div>`;
  content.innerHTML = `
    ${reportsNav('mobile')}
    <div class="card no-print">
      <div class="card-head"><div><h2 class="card-title">Ежемесячный отчёт по мобильным кассам</h2><div class="card-sub">По Договору оказания услуг №МАО-408-25-Д36 от 31.07.2025г. — только ККТ с признаком «Мобильная касса»</div></div></div>
      <form id="mobile-form" class="toolbar">
        <div class="field turnover-month-field">
          <label for="mobile-month-select">Месяц</label>
          <div class="turnover-month-row">
            <select id="mobile-month-select" aria-label="Месяц">${monthOptions}</select>
            <input id="mobile-year" type="number" min="2000" max="2100" step="1" value="${defaultYear}" aria-label="Год">
          </div>
        </div>
        <div class="field turnover-kkt-field">
          <label>ККТ с признаком «Мобильная касса»</label>
          <div class="multi-select" id="mobile-kkt-dropdown">
            <button type="button" class="btn multi-select-toggle" id="mobile-kkt-toggle" aria-expanded="false">Все мобильные ККТ <span aria-hidden="true">▾</span></button>
            <div class="multi-select-menu" id="mobile-kkt-menu" hidden>
              <div class="multi-select-actions">
                <button type="button" class="btn small" id="mobile-kkt-select-all">Выбрать все</button>
                <button type="button" class="btn small" id="mobile-kkt-clear">Снять выбор</button>
              </div>
              ${kktOptions}
            </div>
          </div>
        </div>
        <button class="btn primary" type="submit" style="align-self:flex-end">Сформировать</button>
        <button class="btn" type="button" data-action="print-turnover" style="align-self:flex-end">Печать</button>
      </form>
      <div class="small muted" style="margin-top:8px">В отчёт попадают только чеки прихода и возврата прихода по ККТ с признаком «Мобильная касса»; количество транзакций группируется по ФИО кассира. Пустой выбор — все мобильные ККТ.</div>
    </div>
    <div id="mobile-result" class="section-gap"></div>`;
  const kktMenu = document.getElementById('mobile-kkt-menu');
  const kktToggle = document.getElementById('mobile-kkt-toggle');
  const kktDropdown = document.getElementById('mobile-kkt-dropdown');
  const kktCheckboxes = () => Array.from(document.querySelectorAll('.mobile-kkt-checkbox'));
  const updateKktToggle = () => {
    const boxes = kktCheckboxes();
    const selectedCount = boxes.filter((box) => box.checked).length;
    kktToggle.innerHTML = `${selectedCount === boxes.length && boxes.length ? 'Все мобильные ККТ' : selectedCount ? `Выбрано ККТ: ${selectedCount}` : 'Все мобильные ККТ'} <span aria-hidden="true">▾</span>`;
    kktToggle.setAttribute('aria-expanded', String(!kktMenu.hidden));
  };
  kktToggle.addEventListener('click', (event) => {
    event.stopPropagation();
    kktMenu.hidden = !kktMenu.hidden;
    updateKktToggle();
  });
  kktMenu.addEventListener('click', (event) => event.stopPropagation());
  kktMenu.addEventListener('change', updateKktToggle);
  document.getElementById('mobile-kkt-select-all')?.addEventListener('click', () => {
    kktCheckboxes().forEach((box) => {
      box.checked = true;
    });
    updateKktToggle();
  });
  document.getElementById('mobile-kkt-clear')?.addEventListener('click', () => {
    kktCheckboxes().forEach((box) => {
      box.checked = false;
    });
    updateKktToggle();
  });
  const closeMobileKktOutside = (event) => {
    if (!document.body.contains(kktDropdown)) {
      document.removeEventListener('click', closeMobileKktOutside);
      return;
    }
    if (!kktDropdown.contains(event.target)) {
      kktMenu.hidden = true;
      updateKktToggle();
    }
  };
  document.addEventListener('click', closeMobileKktOutside);
  updateKktToggle();
  document.getElementById('mobile-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    await generateMobileReport();
  });
  if (kktList.length) await generateMobileReport();
  else document.getElementById('mobile-result').innerHTML = `<div class="card empty"><strong>Нет мобильных ККТ</strong><span>Отметьте признак «Мобильная касса» в справочнике ККТ.</span></div>`;
}

async function generateMobileReport() {
  const monthSelect = document.getElementById('mobile-month-select');
  const yearInput = document.getElementById('mobile-year');
  const monthNumber = String(monthSelect?.value || '').padStart(2, '0');
  const year = Number(yearInput?.value);
  const kktIds = Array.from(document.querySelectorAll('.mobile-kkt-checkbox:checked')).map((box) => box.value);
  const box = document.getElementById('mobile-result');
  if (!box) return;
  if (!/^\d{4}$/.test(String(yearInput?.value || '').trim()) || !Number.isInteger(year) || year < 2000 || year > 2100 || !/^(0[1-9]|1[0-2])$/.test(monthNumber)) {
    box.innerHTML = `<div class="notice bad">Укажите корректные месяц и год отчёта.</div>`;
    return;
  }
  const month = `${year}-${monthNumber}`;
  box.innerHTML = `<div class="card loading">Формируем отчёт…</div>`;
  try {
    const params = new URLSearchParams({ month });
    if (kktIds.length) params.set('kktIds', kktIds.join(','));
    const data = await api(`/api/reports/mobile-cashiers?${params.toString()}`);
    renderMobileResult(data);
  } catch (error) {
    box.innerHTML = `<div class="notice bad"><strong>Не удалось сформировать отчёт.</strong> ${esc(error.message)}</div>`;
  }
}

function renderMobileResult(report) {
  const box = document.getElementById('mobile-result');
  if (!box) return;
  const hasReturns =
    report.rows.some((row) => Number(row.returnCount || 0) > 0) ||
    Number(report.totals.returnCount || 0) > 0;
  const returnsCell = (value) => (hasReturns ? `<td class="num">${value}</td>` : '');
  const rowsHtml = report.rows.length
    ? report.rows.map((row) => `<tr>
        <td>${esc(row.cashier)}</td>
        <td class="num">${row.incomeCount}</td>
        ${returnsCell(row.returnCount)}
      </tr>`).join('')
    : `<tr><td colspan="${hasReturns ? 3 : 2}" class="center">Нет данных</td></tr>`;
  const party = (item) => `<div class="mobile-party">
      <div class="mobile-party-label">${esc(item.label)}</div>
      <div class="mobile-party-name">${esc(item.name)}</div>
    </div>
    <div class="mobile-sign-row">
      <div>${esc(item.position)}</div>
      <div>${esc(item.signatory)}</div>
    </div>`;
  box.innerHTML = `
    <div class="toolbar no-print" style="justify-content:flex-end;margin-bottom:10px">
      <span class="small muted" style="margin-right:auto">Сформировано: ${fmtDate(report.generatedAt)}</span>
      <button class="btn small primary" data-action="print-turnover">Печать</button>
    </div>
    <div class="mobile-sheet">
      <div class="mobile-title">${esc(report.template.title)}</div>
      <div class="mobile-subtitle">${esc(report.template.contract)}</div>
      <div class="mobile-period">${esc(report.periodLabel)}</div>
      <table class="mobile-table">
        <colgroup>${
          hasReturns
            ? '<col style="width:62%"><col style="width:19%"><col style="width:19%">'
            : '<col style="width:62%"><col style="width:38%">'
        }</colgroup>
        <thead>
          <tr>
            <th rowspan="2">ФИО оператора (кассира)</th>
            <th colspan="${hasReturns ? 2 : 1}">Количество транзакций</th>
          </tr>
          <tr>
            <th>Приход</th>
            ${hasReturns ? '<th>Возвраты</th>' : ''}
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="total-row"><td>Общий итог</td><td class="num">${report.totals.incomeCount}</td>${returnsCell(report.totals.returnCount)}</tr>
        </tbody>
      </table>
      <div class="mobile-parties">
        ${party(report.template.executor)}
        ${party(report.template.customer)}
      </div>
    </div>`;
}

async function generateReport() {
  const kktId = document.getElementById('rep-kkt')?.value;
  const from = document.getElementById('rep-from')?.value;
  const to = document.getElementById('rep-to')?.value;
  if (!kktId) return;
  state.report = { kktId, from, to, result: null };
  const box = document.getElementById('report-result');
  box.innerHTML = `<div class="card loading">Формируем отчёт…</div>`;
  try {
    const data = await api(`/api/kkt/${kktId}/report?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`);
    state.report.result = data;
    renderReportResult(data);
  } catch (error) {
    box.innerHTML = `<div class="notice bad"><strong>Не удалось сформировать отчёт.</strong> ${esc(error.message)}</div>`;
  }
}

function renderReportResult(report) {
  const box = document.getElementById('report-result');
  const t = report.totals;
  const forms = [
    ['cash', 'Наличные'],
    ['electronic', 'Безналичные'],
    ['prepaid', 'Предоплата (аванс)'],
    ['postpaid', 'Постоплата (кредит)'],
    ['counterclaims', 'Встречное предоставление']
  ];
  const valueCell = (form) => {
    const f = form;
    if (!f.income && !f.return) return `<span class="muted">—</span>`;
    return `<div>${fmtMoney(f.income)}</div>${f.return ? `<div class="cell-sub" style="color:#b91c1c">возврат ${fmtMoney(f.return)}</div>` : ''}`;
  };
  box.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h2 class="card-title">${esc(report.kkt.name || report.kkt.kktRegNumber)}</h2><div class="card-sub">РНМ ${esc(report.kkt.kktRegNumber || '—')} · ФН ${esc(report.kkt.fnNumber || '—')} · период ${fmtDate(report.period.from, false)} — ${fmtDate(new Date(new Date(report.period.to).getTime() - 1), false)}</div></div>
        <div class="toolbar no-print"><a class="btn small" href="/api/kkt/${report.kkt.id}/report.csv?from=${encodeURIComponent(state.report.from)}&to=${encodeURIComponent(state.report.to)}">Скачать CSV</a><button class="btn small primary" data-action="print-report">Печать</button></div>
      </div>
      <div class="grid kpis">
        <div class="card kpi" style="box-shadow:none"><span class="kpi-accent"></span><div class="kpi-label">Приход</div><div class="kpi-value" style="font-size:24px">${fmtMoney(t.incomeSum)}</div><div class="kpi-note">чеков: ${t.incomeCount}</div></div>
        <div class="card kpi warn" style="box-shadow:none"><span class="kpi-accent"></span><div class="kpi-label">Возврат прихода</div><div class="kpi-value" style="font-size:24px">${fmtMoney(t.returnSum)}</div><div class="kpi-note">чеков: ${t.returnCount}</div></div>
        <div class="card kpi good" style="box-shadow:none"><span class="kpi-accent"></span><div class="kpi-label">Итого (приход − возврат)</div><div class="kpi-value" style="font-size:24px">${fmtMoney(t.netSum)}</div><div class="kpi-note">всего чеков: ${t.incomeCount + t.returnCount}${t.otherCount ? ` · прочих: ${t.otherCount}` : ''}</div></div>
        <div class="card kpi" style="box-shadow:none"><span class="kpi-accent"></span><div class="kpi-label">Строк в отчёте</div><div class="kpi-value" style="font-size:24px">${report.rows.length}</div><div class="kpi-note">разрез: дата × кассир</div></div>
      </div>
    </div>
    <div class="card section-gap">
      <div class="card-head"><div><h2 class="card-title">Итог по формам оплаты</h2><div class="card-sub">Суммы прихода и возврата прихода за период</div></div></div>
      <div class="table-wrap"><table class="data">
        <thead><tr><th>Форма оплаты</th><th class="num">Приход</th><th class="num">Возврат прихода</th><th class="num">Итого</th></tr></thead>
        <tbody>${forms.map(([key, label]) => `<tr><td class="strong">${label}</td><td class="num">${fmtMoney(t.forms[key].income)}</td><td class="num">${fmtMoney(t.forms[key].return)}</td><td class="num strong">${fmtMoney(t.forms[key].income - t.forms[key].return)}</td></tr>`).join('')}</tbody>
      </table></div>
    </div>
    <div class="card flush section-gap">
      <div style="padding:16px 18px 0"><h2 class="card-title">Разрез по датам и кассирам</h2><div class="card-sub">В ячейках форм оплаты: сверху — приход, снизу — возврат прихода</div></div>
      ${report.rows.length ? `<div class="table-wrap" style="margin-top:10px"><table class="data">
        <thead><tr><th>Дата</th><th>Кассир</th><th class="num">Приход, чеков</th><th class="num">Приход, сумма</th><th class="num">Возврат, чеков</th><th class="num">Возврат, сумма</th><th class="num">Итого</th>${forms.map(([, label]) => `<th class="num">${label}</th>`).join('')}</tr></thead>
        <tbody>
          ${report.rows.map((row) => `<tr>
            <td class="strong">${fmtDateOnly(row.reportDate)}</td>
            <td>${esc(row.cashier)}</td>
            <td class="num">${row.incomeCount}</td>
            <td class="num strong">${fmtMoney(row.incomeSum)}</td>
            <td class="num">${row.returnCount}</td>
            <td class="num">${fmtMoney(row.returnSum)}</td>
            <td class="num strong">${fmtMoney(row.netSum)}</td>
            ${forms.map(([key]) => `<td class="num small">${valueCell(row.forms[key])}</td>`).join('')}
          </tr>`).join('')}
          <tr class="total-row">
            <td colspan="2">ИТОГО</td>
            <td class="num">${t.incomeCount}</td><td class="num">${fmtMoney(t.incomeSum)}</td>
            <td class="num">${t.returnCount}</td><td class="num">${fmtMoney(t.returnSum)}</td><td class="num">${fmtMoney(t.netSum)}</td>
            ${forms.map(([key]) => `<td class="num small">${valueCell(t.forms[key])}</td>`).join('')}
          </tr>
        </tbody>
      </table></div>` : `<div class="empty"><strong>За выбранный период чеков нет</strong><span>Если данные ещё не загружались, нажмите «Загрузить данные за период».</span></div>`}
    </div>
    <div class="footer-note">Сформировано ${fmtDate(report.generatedAt)} · источник: ОФД Такском · суммы в рублях</div>`;
}

async function renderAlertsPage() {
  setHeader('Контроль', 'Предупреждения');
  content.innerHTML = `<div class="loading">Загрузка предупреждений…</div>`;
  const data = await api(`/api/alerts?status=${state.alertTab}`);
  content.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h2 class="card-title">Предупреждения по ККТ</h2><div class="card-sub">Автоматически формируются после каждой синхронизации</div></div>
        <div class="tabs" style="margin:0;border:0">
          <button class="tab ${state.alertTab === 'open' ? 'active' : ''}" data-action="alert-tab" data-tab="open">Открытые</button>
          <button class="tab ${state.alertTab === 'all' ? 'active' : ''}" data-action="alert-tab" data-tab="all">Все</button>
        </div>
      </div>
      ${data.items.length ? `<div class="table-wrap"><table class="data">
        <thead><tr><th>Важность</th><th>ККТ</th><th>Проблема</th><th>Описание</th><th>Значение</th><th>Открыто</th><th>Статус</th><th></th></tr></thead>
        <tbody>${data.items.map((a) => `<tr>
          <td><span class="badge ${a.severity === 'critical' ? 'bad' : 'warn'}">${a.severity === 'critical' ? 'Критично' : 'Внимание'}</span></td>
          <td><a class="cell-main" href="#/kkt/${a.kktId}" style="color:#1d4ed8">${esc(a.kktName || a.kktRegNumber || 'ККТ')}</a><div class="cell-sub">РНМ ${esc(a.kktRegNumber || '—')}${a.fnNumber ? ` · ФН ${esc(a.fnNumber)}` : ''}</div></td>
          <td>${esc(alertTypeLabel(a.alertType))}</td>
          <td>${esc(a.message)}</td>
          <td class="small">${esc(a.details?.value || '')}</td>
          <td class="small">${fmtDate(a.openedAt)}${a.lastNotifiedAt ? `<div class="cell-sub">письмо: ${fmtDate(a.lastNotifiedAt)}</div>` : `<div class="cell-sub">письмо не отправлялось</div>`}</td>
          <td>${a.status === 'open' ? '<span class="badge bad">Открыто</span>' : `<span class="badge good">Закрыто</span><div class="cell-sub">${fmtDate(a.resolvedAt)}</div>`}</td>
          <td>${a.status === 'open' && canSendReceipts() ? `<button class="btn small" data-action="resolve-alert" data-id="${a.id}">Закрыть</button>` : ''}</td>
        </tr>`).join('')}</tbody>
      </table></div>` : `<div class="empty"><strong>Предупреждений нет</strong><span>${state.alertTab === 'open' ? 'Все ККТ в пределах порогов' : 'Журнал пуст'}</span></div>`}
    </div>`;
}

async function renderSettingsPage() {
  setHeader('Система', 'Настройки');
  content.innerHTML = `<div class="loading">Загрузка настроек…</div>`;
  const [settings, runs] = await Promise.all([api('/api/settings'), api('/api/sync-runs')]);
  const t = settings.thresholds;
  const a = settings.alerts;
  const s = settings.smtp;
  content.innerHTML = `
    <div class="grid two">
      <div class="grid">
        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Пороги предупреждений</h2><div class="card-sub">Проверяются после каждой синхронизации</div></div></div>
          <form id="settings-form" class="grid">
            <div class="grid" style="grid-template-columns:1fr 1fr">
              <div class="field"><label for="set-offline">ККТ не в сети, часов</label><input id="set-offline" type="number" min="1" value="${t.offline_hours}"></div>
              <div class="field"><label for="set-noreceipt">Нет чеков, часов</label><input id="set-noreceipt" type="number" min="1" value="${t.no_receipt_hours}"></div>
              <div class="field"><label for="set-cooldown">Повтор письма, часов</label><input id="set-cooldown" type="number" min="0" value="${t.alert_cooldown_hours}"></div>
              <div class="field"><label for="set-errorlook">Окно ошибок чеков, часов</label><input id="set-errorlook" type="number" min="1" value="${t.error_lookback_hours}"></div>
            </div>
            <div class="field"><label for="set-recipients">Получатели предупреждений (через запятую)</label><input id="set-recipients" type="text" value="${esc((a.recipients || []).join(', '))}" placeholder="admin@company.ru, support@company.ru"></div>
            <div class="toolbar">
              <label class="check"><input id="set-email-enabled" type="checkbox" ${a.email_enabled ? 'checked' : ''}> Отправлять письма</label>
              <label class="check"><input id="set-type-offline" type="checkbox" ${a.types.offline ? 'checked' : ''}> Не в сети</label>
              <label class="check"><input id="set-type-noreceipt" type="checkbox" ${a.types.no_receipts ? 'checked' : ''}> Нет чеков</label>
              <label class="check"><input id="set-type-error" type="checkbox" ${a.types.error_receipts ? 'checked' : ''}> Ошибки чеков</label>
            </div>
            <div style="border-top:1px solid var(--line);padding-top:14px;margin-top:4px">
              <div class="card-head" style="margin-bottom:10px">
                <div><h2 class="card-title" style="font-size:14px">Почта (SMTP)</h2><div class="card-sub">Сохраняется в базе и применяется без перезапуска</div></div>
                <span class="badge ${s.configured ? 'good' : 'warn'}">${s.configured ? 'SMTP настроен' : 'SMTP не настроен'}</span>
              </div>
              <div class="grid" style="grid-template-columns:1fr 1fr">
                <div class="field"><label for="set-smtp-host">SMTP-сервер</label><input id="set-smtp-host" type="text" value="${esc(s.host || '')}" placeholder="smtp.yandex.ru"></div>
                <div class="field"><label for="set-smtp-port">Порт</label><input id="set-smtp-port" type="number" min="1" max="65535" value="${Number(s.port) || 587}"></div>
                <div class="field"><label for="set-smtp-user">Логин SMTP</label><input id="set-smtp-user" type="text" value="${esc(s.user || '')}" autocomplete="off"></div>
                <div class="field"><label for="set-smtp-pass">Пароль SMTP</label><input id="set-smtp-pass" type="password" value="" placeholder="${s.passConfigured ? '•••••••• — оставьте пустым, чтобы не менять' : 'не задан'}" autocomplete="new-password"></div>
                <div class="field"><label for="set-smtp-from">Отправитель (MAIL_FROM)</label><input id="set-smtp-from" type="text" value="${esc(s.from || '')}" placeholder="Такском-Мониторинг &lt;noreply@example.ru&gt;"></div>
                <div class="field"><label for="set-smtp-auth-method">Авторизация SMTP</label><select id="set-smtp-auth-method"><option value="CRAM-MD5" ${s.authMethod === 'PLAIN' ? '' : 'selected'}>CRAM-MD5</option><option value="PLAIN" ${s.authMethod === 'PLAIN' ? 'selected' : ''}>PLAIN</option></select></div>
                <label class="check" style="padding-top:20px"><input id="set-smtp-secure" type="checkbox" ${s.secure ? 'checked' : ''}> SSL/TLS (secure, обычно порт 465)</label>
                <label class="check" style="padding-top:20px"><input id="set-smtp-require-tls" type="checkbox" ${s.requireTls ? 'checked' : ''}> Требовать STARTTLS (requireTLS, если SSL/TLS выключен)</label>
              </div>
            </div>
            <div><button class="btn primary" type="submit">Сохранить настройки</button></div>
          </form>
        </section>

        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Проверка почты</h2><div class="card-sub">Сначала сохраните SMTP-настройки выше, затем отправьте тестовое письмо</div></div></div>
          <div class="notice ${s.configured ? '' : 'warn'}"><strong>${s.configured ? 'SMTP настроен' : 'SMTP не настроен'}.</strong> ${s.configured ? `Сервер: ${esc(s.host)}:${s.port}, отправитель: ${esc(s.from)}` : 'Письма не будут отправляться, пока не заполните SMTP-сервер, порт и отправителя в форме выше.'}</div>
          <div class="toolbar section-gap">
            <div class="field grow"><label for="test-email-to">Получатель теста</label><input id="test-email-to" type="text" placeholder="${esc((a.recipients || []).join(', ') || 'email@example.ru')}"></div>
            <button class="btn" data-action="test-email">Отправить тестовое письмо</button>
          </div>
        </section>
      </div>

      <div class="grid">
        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Подключение к ОФД Такском</h2></div></div>
          <table class="data"><tbody>
            <tr><td>Сервер API</td><td class="right small">${esc(settings.taxcom.baseUrl)}</td></tr>
            <tr><td>Ключ интеграции</td><td class="right">${settings.taxcom.integrationTokenConfigured ? `<span class="badge good">задан</span><div class="cell-sub mono">${esc(settings.taxcom.integrationTokenMasked)}</div>` : '<span class="badge warn">не задан</span>'}</td></tr>
            <tr><td>Integrator-ID</td><td class="right">${settings.taxcom.integratorIdConfigured ? '<span class="badge good">задан</span>' : '<span class="badge warn">не задан</span>'}</td></tr>
            <tr><td>Логин / пароль</td><td class="right">${settings.taxcom.loginConfigured ? '<span class="badge good">заданы</span>' : '<span class="badge neutral">не заданы</span>'}</td></tr>
            <tr><td>Режим авторизации</td><td class="right small">${esc(settings.taxcom.authHint)}</td></tr>
            <tr><td>Расписание</td><td class="right small">каждые ${settings.sync.intervalMinutes} мин · начальная глубина ${settings.sync.initialLookbackDays} дн.</td></tr>
          </tbody></table>
          <div class="notice section-gap small">Параметры подключения к Такском меняются в <span class="mono">.env</span> с перезапуском приложения. Настройки SMTP, получателей и порогов меняются здесь, в интерфейсе. Для методов мониторинга нужен Session-Token (логин/пароль) либо разрешённая Такском пара Integration-Token + Integrator-ID.</div>
          <div style="margin-top:12px"><button class="btn small" data-action="test-taxcom">Проверить подключение к API</button></div>
        </section>

        <section class="card">
          <div class="card-head"><div><h2 class="card-title">Журнал синхронизаций</h2></div></div>
          ${runs.items.length ? `<div class="table-wrap"><table class="data"><thead><tr><th>Начало</th><th>Статус</th><th>Итог</th></tr></thead><tbody>${runs.items.slice(0, 8).map((r) => `<tr><td class="small">${fmtDate(r.startedAt)}<div class="cell-sub">${esc(r.trigger)}</div></td><td><span class="badge ${r.status === 'success' ? 'good' : r.status === 'partial' ? 'warn' : r.status === 'running' ? 'info' : 'bad'}">${esc(r.status)}</span></td><td class="small">${r.stats ? `ККТ: ${r.stats.kktSynced || 0}/${r.stats.kktDiscovered || 0}, чеков: ${r.stats.receipts || 0}` : ''}${r.error ? `<div class="cell-sub" style="color:#b91c1c">${esc(r.error).slice(0, 160)}</div>` : ''}</td></tr>`).join('')}</tbody></table></div>` : `<div class="empty"><strong>Запусков ещё не было</strong></div>`}
        </section>
      </div>
    </div>`;
  document.getElementById('settings-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/settings', {
        method: 'PUT',
        body: {
          thresholds: {
            offline_hours: Number(document.getElementById('set-offline').value),
            no_receipt_hours: Number(document.getElementById('set-noreceipt').value),
            alert_cooldown_hours: Number(document.getElementById('set-cooldown').value),
            error_lookback_hours: Number(document.getElementById('set-errorlook').value)
          },
          alerts: {
            email_enabled: document.getElementById('set-email-enabled').checked,
            recipients: document.getElementById('set-recipients').value.split(/[,;]/).map((s) => s.trim()).filter(Boolean),
            types: {
              offline: document.getElementById('set-type-offline').checked,
              no_receipts: document.getElementById('set-type-noreceipt').checked,
              error_receipts: document.getElementById('set-type-error').checked
            }
          },
          smtp: {
            host: document.getElementById('set-smtp-host').value.trim(),
            port: Number(document.getElementById('set-smtp-port').value || 587),
            secure: document.getElementById('set-smtp-secure').checked,
            requireTls: document.getElementById('set-smtp-require-tls').checked,
            authMethod: document.getElementById('set-smtp-auth-method').value,
            user: document.getElementById('set-smtp-user').value.trim(),
            pass: document.getElementById('set-smtp-pass').value,
            from: document.getElementById('set-smtp-from').value.trim()
          }
        }
      });
      toast('Настройки сохранены');
      await refreshChrome();
      await renderSettingsPage();
    } catch (error) {
      toast(error.message, true);
    }
  });
}

const LOG_LEVEL_LABELS = { debug: 'Отладка', info: 'Инфо', warn: 'Предупреждение', error: 'Ошибка' };
const LOG_SOURCE_LABELS = { taxcom: 'Такском API', sync: 'Синхронизация', server: 'Сервер' };

async function renderLogsPage() {
  setHeader('Диагностика', 'Логи');
  content.innerHTML = `<div class="loading">Загрузка логов…</div>`;
  state.logs = { items: [], total: 0, offset: 0, limit: 100, filters: { source: '', level: '', search: '' } };
  content.innerHTML = `
    <div class="card">
      <div class="card-head">
        <div><h2 class="card-title">Журнал сервера и ответов API</h2><div class="card-sub">Логи хранятся до 30 дней; тела запросов и ответов обрезаются до 8000 символов</div></div>
        <div class="toolbar">
          <button class="btn small" data-action="logs-refresh">Обновить</button>
          <button class="btn small danger" data-action="logs-clear">Очистить логи</button>
        </div>
      </div>
      <form id="logs-filter" class="toolbar">
        <div class="field"><label for="lf-source">Источник</label><select id="lf-source"><option value="">Все источники</option>${Object.entries(LOG_SOURCE_LABELS).map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join('')}</select></div>
        <div class="field"><label for="lf-level">Уровень</label><select id="lf-level"><option value="">Все уровни</option>${Object.entries(LOG_LEVEL_LABELS).map(([value, label]) => `<option value="${value}">${esc(label)}</option>`).join('')}</select></div>
        <div class="field grow"><label for="lf-search">Поиск</label><input id="lf-search" type="text" placeholder="Путь, сообщение, ошибка, текст ответа"></div>
        <button class="btn primary" type="submit" style="align-self:end">Показать</button>
      </form>
    </div>
    <div id="logs-result" class="card flush section-gap"><div class="loading">Загрузка…</div></div>`;
  document.getElementById('logs-filter').addEventListener('submit', (event) => {
    event.preventDefault();
    state.logs.filters = {
      source: document.getElementById('lf-source').value,
      level: document.getElementById('lf-level').value,
      search: document.getElementById('lf-search').value.trim()
    };
    state.logs.offset = 0;
    loadLogsPage();
  });
  await loadLogsPage();
}

async function loadLogsPage() {
  const box = document.getElementById('logs-result');
  if (!box) return;
  box.innerHTML = `<div class="loading">Загрузка логов…</div>`;
  try {
    const f = state.logs.filters;
    const params = new URLSearchParams();
    if (f.source) params.set('source', f.source);
    if (f.level) params.set('level', f.level);
    if (f.search) params.set('search', f.search);
    params.set('limit', String(state.logs.limit));
    params.set('offset', String(state.logs.offset));
    const data = await api(`/api/logs?${params.toString()}`);
    state.logs.items = data.items;
    state.logs.total = data.total;
    if (!data.items.length) {
      box.innerHTML = `<div class="empty"><strong>Логи не найдены</strong><span>Измените фильтры или выполните синхронизацию.</span></div>`;
      return;
    }
    const from = state.logs.offset + 1;
    const to = Math.min(state.logs.offset + data.items.length, data.total);
    box.innerHTML = `<div class="table-wrap"><table class="data">
      <thead><tr><th>Время</th><th>Уровень</th><th>Источник</th><th>Метод и путь</th><th class="num">Статус</th><th class="num">Длительность</th><th>Сообщение</th></tr></thead>
      <tbody>${data.items.map((log) => `<tr class="row-link" data-action="open-log" data-id="${log.id}">
        <td class="small">${fmtDate(log.createdAt)}</td>
        <td><span class="badge ${log.level === 'error' ? 'bad' : log.level === 'warn' ? 'warn' : 'info'}">${esc(LOG_LEVEL_LABELS[log.level] || log.level)}</span></td>
        <td class="small">${esc(LOG_SOURCE_LABELS[log.source] || log.source)}</td>
        <td class="small mono">${esc([log.method, log.path].filter(Boolean).join(' ') || '—')}</td>
        <td class="num">${log.status ?? '—'}</td>
        <td class="num small">${log.durationMs !== null && log.durationMs !== undefined ? `${log.durationMs} мс` : '—'}</td>
        <td class="small">${esc(log.message || '')}${log.error ? `<div class="cell-sub" style="color:#b91c1c">${esc(log.error)}</div>` : ''}</td>
      </tr>`).join('')}</tbody>
    </table></div>
    <div style="display:flex;justify-content:space-between;align-items:center;padding:11px 14px;border-top:1px solid #e2e8f0">
      <span class="small muted">Показано ${from}–${to} из ${data.total}</span>
      <span class="toolbar"><button class="btn small" data-action="logs-page" data-dir="-1" ${state.logs.offset <= 0 ? 'disabled' : ''}>← Назад</button><button class="btn small" data-action="logs-page" data-dir="1" ${to >= data.total ? 'disabled' : ''}>Вперёд →</button></span>
    </div>`;
  } catch (error) {
    box.innerHTML = `<div class="notice bad" style="margin:14px"><strong>Не удалось загрузить логи.</strong> ${esc(error.message)}</div>`;
  }
}

function openLog(id) {
  const log = state.logs?.items?.find((item) => Number(item.id) === Number(id));
  if (!log) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const pretty = (text) => {
    if (!text) return '';
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text;
    }
  };
  modalBody.innerHTML = `
    <button class="modal-close" data-action="close-receipt" aria-label="Закрыть">×</button>
    <div class="eyebrow">Лог #${esc(log.id)} · ${esc(LOG_SOURCE_LABELS[log.source] || log.source)}</div>
    <div class="small muted" style="margin:4px 0 14px 0">${fmtDate(log.createdAt)} · ${esc(LOG_LEVEL_LABELS[log.level] || log.level)}${log.actor ? ` · ${esc(log.actor)}` : ''}${log.status !== null && log.status !== undefined ? ` · HTTP ${log.status}` : ''}${log.durationMs !== null && log.durationMs !== undefined ? ` · ${log.durationMs} мс` : ''}</div>
    ${log.message ? `<div class="strong" style="margin-bottom:10px">${esc(log.message)}</div>` : ''}
    ${log.method || log.path ? `<div class="mono small" style="margin-bottom:10px">${esc([log.method, log.path].filter(Boolean).join(' '))}</div>` : ''}
    ${log.error ? `<div class="notice bad" style="margin-bottom:10px"><strong>Ошибка:</strong> ${esc(log.error)}</div>` : ''}
    ${log.requestBody ? `<details open class="raw"><summary>Тело запроса</summary><pre class="raw-json">${esc(pretty(log.requestBody))}</pre></details>` : ''}
    ${log.responseBody ? `<details open class="raw section-gap"><summary>Ответ API</summary><pre class="raw-json">${esc(pretty(log.responseBody))}</pre></details>` : ''}
    ${log.details ? `<details class="raw section-gap"><summary>Дополнительные данные</summary><pre class="raw-json">${esc(JSON.stringify(log.details, null, 2))}</pre></details>` : ''}`;
  modal.querySelector('.modal-card').scrollTop = 0;
}

async function renderUsersPage() {
  setHeader('Администрирование', 'Пользователи');
  content.innerHTML = `<div class="loading">Загрузка пользователей…</div>`;
  const data = await api('/api/users');
  const roles = data.roles || state.roleLabels || {};
  const roleOptions = (selected) =>
    Object.entries(roles)
      .map(([value, label]) => `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`)
      .join('');
  content.innerHTML = `
    <div class="card">
      <div class="card-head"><div><h2 class="card-title">Новый пользователь</h2><div class="card-sub">Пароль не короче 6 символов</div></div></div>
      <form id="user-create-form" class="toolbar">
        <div class="field grow"><label for="new-user-login">Логин</label><input id="new-user-login" type="text" required autocomplete="off"></div>
        <div class="field grow"><label for="new-user-name">Имя</label><input id="new-user-name" type="text"></div>
        <div class="field"><label for="new-user-role">Роль</label><select id="new-user-role">${roleOptions('cashier')}</select></div>
        <div class="field"><label for="new-user-pass">Пароль</label><input id="new-user-pass" type="password" required autocomplete="new-password"></div>
        <button class="btn primary" type="submit" style="align-self:end">Создать</button>
      </form>
    </div>
    <div class="card flush section-gap">
      <div class="table-wrap"><table class="data">
        <thead><tr><th>Логин</th><th>Имя</th><th>Роль</th><th>Активен</th><th>Новый пароль</th><th></th></tr></thead>
        <tbody>${data.items.map((u) => `<tr data-user-row data-id="${u.id}">
          <td class="strong">${esc(u.login)}</td>
          <td><input class="user-name-input" type="text" value="${esc(u.displayName || '')}"></td>
          <td><select class="user-role-select">${roleOptions(u.role)}</select></td>
          <td><label class="check"><input class="user-active-input" type="checkbox" ${u.active ? 'checked' : ''}></label></td>
          <td><input class="user-pass-input" type="password" placeholder="не менять" autocomplete="new-password"></td>
          <td class="nowrap"><button class="btn small primary" data-action="save-user">Сохранить</button> <button class="btn small danger" data-action="delete-user">Удалить</button></td>
        </tr>`).join('')}</tbody>
      </table></div>
    </div>`;
  document.getElementById('user-create-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    try {
      await api('/api/users', {
        method: 'POST',
        body: {
          login: document.getElementById('new-user-login').value.trim(),
          displayName: document.getElementById('new-user-name').value.trim(),
          role: document.getElementById('new-user-role').value,
          password: document.getElementById('new-user-pass').value
        }
      });
      toast('Пользователь создан');
      await renderUsersPage();
    } catch (error) {
      toast(error.message, true);
    }
  });
}

async function syncAll() {
  if (state.syncBusy) return;
  state.syncBusy = true;
  const btn = document.getElementById('sync-all-btn');
  if (btn) {
    btn.disabled = true;
    btn.textContent = 'Синхронизация…';
  }
  try {
    const result = await api('/api/sync', { method: 'POST', body: {} });
    invalidateKktCache();
    if (result.sync?.skipped) {
      toast(result.sync.reason || 'Синхронизация уже выполняется');
    } else if (result.sync?.status === 'success') {
      toast(`Синхронизация завершена: ККТ ${result.sync.stats.kktSynced}, чеков ${result.sync.stats.receipts}`);
    } else if (result.sync?.status) {
      const firstError = result.sync.stats?.errors?.[0] || 'см. журнал синхронизаций';
      toast(`Синхронизация: ${result.sync.status}. ${firstError}`, true);
    }
    if (result.notified?.status === 'sent') toast(`Отправлено писем: ${result.notified.count}`);
  } catch (error) {
    toast(`Не удалось синхронизировать: ${error.message}`, true);
  } finally {
    state.syncBusy = false;
    if (btn) {
      btn.disabled = false;
      btn.textContent = 'Синхронизировать';
    }
    await refreshChrome();
    const { parts } = parseRoute();
    if (!parts[1] || parts[0] !== 'receipts' || modal.hidden) {
      if (parts[0] !== 'reports' && parts[0] !== 'settings') await renderRoute();
      else if (parts[0] === 'settings') await renderSettingsPage();
    }
  }
}

async function syncKkt(id) {
  toast('Загружаем смены и чеки из ОФД…');
  try {
    const period = defaultPeriod(7);
    const result = await api(`/api/kkt/${id}/sync`, {
      method: 'POST',
      body: { from: period.from, to: period.to }
    });
    invalidateKktCache();
    if (result.sync?.skipped) {
      toast(result.sync.reason || 'Синхронизация уже выполняется');
    } else {
      const s = result.sync.stats || {};
      toast(`ККТ обновлена: смен ${s.shifts || 0}, документов ${s.documents || 0}, чеков ${s.receipts || 0}`);
    }
    await refreshChrome();
    await renderRoute();
  } catch (error) {
    toast(`Ошибка синхронизации ККТ: ${error.message}`, true);
  }
}

function updateReceiptSelectionUi() {
  const selected = state.receipts.selected;
  const count = document.getElementById('selected-receipts-count');
  if (count) count.textContent = String(selected.size);
  const sendBtn = document.getElementById('send-receipts-email-btn');
  if (sendBtn) sendBtn.disabled = selected.size === 0;
  const clearBtn = document.querySelector('[data-action="clear-receipts-selection"]');
  if (clearBtn) clearBtn.disabled = selected.size === 0;
  const all = document.getElementById('receipts-check-all');
  if (all) {
    all.checked =
      state.receipts.pageIds.length > 0 &&
      state.receipts.pageIds.every((id) => selected.has(Number(id)));
  }
  document.querySelectorAll('.receipt-check').forEach((input) => {
    input.checked = selected.has(Number(input.dataset.receiptId));
  });
}

async function sendSelectedReceipts(button) {
  const ids = [...state.receipts.selected];
  if (!ids.length) {
    toast('Выберите хотя бы один чек');
    return;
  }
  const to = document.getElementById('receipts-email-to')?.value.trim() || '';
  const original = button.textContent;
  button.disabled = true;
  button.textContent = `Отправляем (${ids.length})…`;
  try {
    const res = await api('/api/receipts/send-email', { method: 'POST', body: { ids, to } });
    toast(
      `Отправлено PDF на email: ${res.sent}${res.failed?.length ? `; не удалось: ${res.failed.length}` : ''} → ${res.recipients.join(', ')}`
    );
    if (res.failed?.length) console.warn('Не удалось отправить часть чеков', res.failed);
  } catch (error) {
    toast(`Не удалось отправить чеки: ${error.message}`, true);
  } finally {
    button.disabled = state.receipts.selected.size === 0;
    button.textContent = original;
  }
}

async function printReceiptPdf(id) {
  const response = await fetch(`/api/receipts/${id}/pdf`, {
    headers: { Accept: 'application/pdf' }
  });
  if (!response.ok) {
    let message = `Ошибка ${response.status}`;
    try {
      const payload = await response.json();
      if (payload?.error) message = payload.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.position = 'fixed';
  frame.style.right = '0';
  frame.style.bottom = '0';
  frame.style.width = '1px';
  frame.style.height = '1px';
  frame.style.opacity = '0';
  frame.style.pointerEvents = 'none';
  frame.style.border = '0';
  let finished = false;
  const cleanup = () => {
    if (frame.parentNode) frame.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  };
  const fallback = () => {
    if (finished) return;
    finished = true;
    const win = window.open(url, '_blank');
    if (win) win.opener = null;
    setTimeout(cleanup, 60000);
  };
  frame.onload = () => {
    setTimeout(() => {
      if (finished) return;
      try {
        const frameWindow = frame.contentWindow;
        if (!frameWindow) {
          fallback();
          return;
        }
        frameWindow.focus();
        frameWindow.print();
      } catch {
        fallback();
      }
    }, 250);
  };
  frame.src = url;
  document.body.appendChild(frame);
}

async function sendModalReceipt(button) {
  const id = Number(button.dataset.id);
  const to = document.getElementById('receipt-email-to')?.value.trim() || '';
  const original = button.textContent;
  button.disabled = true;
  button.textContent = 'Отправляем…';
  try {
    const res = await api('/api/receipts/send-email', { method: 'POST', body: { ids: [id], to } });
    toast(`Чек отправлен: ${res.recipients.join(', ')}`);
  } catch (error) {
    toast(`Не удалось отправить чек: ${error.message}`, true);
  } finally {
    button.disabled = false;
    button.textContent = original;
  }
}

document.addEventListener('click', async (event) => {
  const target = event.target.closest('[data-action]');
  if (!target) return;
  const action = target.dataset.action;
  if (action === 'logout') {
    event.preventDefault();
    try {
      await api('/api/logout', { method: 'POST', body: {} });
    } catch {
      // ignore
    }
    state.user = null;
    closeReceipt();
    location.hash = '#/';
    showLogin();
  } else if (action === 'open-log') {
    if (event.target.closest('input, button, a, select, textarea, label')) return;
    const row = target.closest('[data-id]');
    if (row) openLog(Number(row.dataset.id));
  } else if (action === 'logs-refresh') {
    event.preventDefault();
    await loadLogsPage();
  } else if (action === 'logs-page') {
    event.preventDefault();
    const dir = Number(target.dataset.dir);
    state.logs.offset = Math.max(0, state.logs.offset + dir * state.logs.limit);
    await loadLogsPage();
  } else if (action === 'logs-clear') {
    event.preventDefault();
    if (!window.confirm('Удалить все логи?')) return;
    try {
      const res = await api('/api/logs', { method: 'DELETE' });
      toast(`Удалено записей: ${res.deleted}`);
      state.logs.offset = 0;
      await loadLogsPage();
    } catch (error) {
      toast(error.message, true);
    }
  } else if (action === 'save-user') {
    event.preventDefault();
    const row = target.closest('[data-user-row]');
    if (!row) return;
    const body = {
      displayName: row.querySelector('.user-name-input').value.trim(),
      role: row.querySelector('.user-role-select').value,
      active: row.querySelector('.user-active-input').checked
    };
    const password = row.querySelector('.user-pass-input').value;
    if (password) body.password = password;
    target.disabled = true;
    try {
      await api(`/api/users/${row.dataset.id}`, { method: 'PUT', body });
      toast('Пользователь сохранён');
      await renderUsersPage();
    } catch (error) {
      toast(error.message, true);
      target.disabled = false;
    }
  } else if (action === 'delete-user') {
    event.preventDefault();
    const row = target.closest('[data-user-row]');
    if (!row) return;
    if (!window.confirm('Удалить пользователя?')) return;
    target.disabled = true;
    try {
      await api(`/api/users/${row.dataset.id}`, { method: 'DELETE' });
      toast('Пользователь удалён');
      await renderUsersPage();
    } catch (error) {
      toast(error.message, true);
      target.disabled = false;
    }
  } else if (action === 'sync-all') {
    event.preventDefault();
    await syncAll();
  } else if (action === 'sync-kkt') {
    event.preventDefault();
    const id = target.dataset.id;
    target.disabled = true;
    await syncKkt(id);
  } else if (action === 'open-receipt') {
    if (event.target.closest('input, button, a, select, textarea, label')) return;
    const row = target.closest('[data-id]');
    if (row) await openReceipt(Number(row.dataset.id));
  } else if (action === 'close-receipt') {
    closeReceipt();
  } else if (action === 'reload-receipt') {
    event.preventDefault();
    if (!state.modalReceiptId) return;
    target.disabled = true;
    target.textContent = 'Загружаем…';
    try {
      const data = await api(`/api/receipts/${state.modalReceiptId}/reload`, { method: 'POST', body: {} });
      renderReceiptModal(data);
      toast('Данные чека обновлены из ОФД');
    } catch (error) {
      toast(error.message, true);
      target.disabled = false;
      target.textContent = 'Загрузить из ОФД';
    }
  } else if (action === 'print-receipt') {
    event.preventDefault();
    if (!state.modalReceiptId) return;
    try {
      await printReceiptPdf(state.modalReceiptId);
    } catch (error) {
      toast(`Не удалось подготовить PDF чека: ${error.message}`, true);
    }
  } else if (action === 'select-all-receipts') {
    for (const id of state.receipts.pageIds) state.receipts.selected.add(Number(id));
    updateReceiptSelectionUi();
  } else if (action === 'clear-receipts-selection') {
    state.receipts.selected.clear();
    updateReceiptSelectionUi();
  } else if (action === 'send-receipts-email') {
    await sendSelectedReceipts(target);
  } else if (action === 'send-receipt-email') {
    await sendModalReceipt(target);
  } else if (action === 'print-report' || action === 'print-turnover') {
    event.preventDefault();
    window.print();
  } else if (action === 'receipts-page') {
    const dir = Number(target.dataset.dir);
    state.receipts.offset = Math.max(0, state.receipts.offset + dir * state.receipts.limit);
    await loadReceipts();
  } else if (action === 'report-preset') {
    const days = Number(target.dataset.days);
    const p = defaultPeriod(days);
    document.getElementById('rep-from').value = p.from;
    document.getElementById('rep-to').value = p.to;
  } else if (action === 'report-load-period') {
    const kktId = document.getElementById('rep-kkt').value;
    const from = document.getElementById('rep-from').value;
    const to = document.getElementById('rep-to').value;
    if (!kktId) return;
    target.disabled = true;
    target.textContent = 'Загружаем…';
    try {
      const result = await api(`/api/kkt/${kktId}/sync`, { method: 'POST', body: { from, to } });
      if (result.sync?.skipped) toast(result.sync.reason || 'Синхронизация уже выполняется');
      else toast(`Данные за период загружены: чеков ${result.sync.stats?.receipts || 0}`);
      invalidateKktCache();
      await refreshChrome();
      await generateReport();
    } catch (error) {
      toast(`Не удалось загрузить период: ${error.message}`, true);
    } finally {
      target.disabled = false;
      target.textContent = 'Загрузить данные за период';
    }
  } else if (action === 'resolve-alert') {
    event.preventDefault();
    const id = target.dataset.id;
    target.disabled = true;
    try {
      await api(`/api/alerts/${id}/resolve`, { method: 'POST', body: {} });
      toast('Предупреждение закрыто');
      await refreshChrome();
      await renderRoute();
    } catch (error) {
      toast(error.message, true);
      target.disabled = false;
    }
  } else if (action === 'alert-tab') {
    state.alertTab = target.dataset.tab;
    await renderAlertsPage();
  } else if (action === 'test-email') {
    const to = document.getElementById('test-email-to')?.value.trim();
    target.disabled = true;
    target.textContent = 'Отправляем…';
    try {
      const res = await api('/api/settings/test-email', { method: 'POST', body: to ? { to } : {} });
      toast(`Тестовое письмо отправлено: ${res.recipients.join(', ')}`);
    } catch (error) {
      toast(`Письмо не отправлено: ${error.message}`, true);
    } finally {
      target.disabled = false;
      target.textContent = 'Отправить тестовое письмо';
    }
  } else if (action === 'test-taxcom') {
    target.disabled = true;
    target.textContent = 'Проверяем…';
    try {
      await api('/api/test-taxcom', { method: 'POST', body: {} });
      toast('Подключение к API Такском работает');
    } catch (error) {
      toast(`API Такском: ${error.message}`, true);
    } finally {
      target.disabled = false;
      target.textContent = 'Проверить подключение к API';
    }
  }
});

document.addEventListener('change', async (event) => {
  if (event.target.id === 'receipts-check-all') {
    if (event.target.checked) {
      for (const id of state.receipts.pageIds) state.receipts.selected.add(Number(id));
    } else {
      for (const id of state.receipts.pageIds) state.receipts.selected.delete(Number(id));
    }
    updateReceiptSelectionUi();
  } else if (event.target.classList.contains('receipt-check')) {
    const id = Number(event.target.dataset.receiptId);
    if (event.target.checked) state.receipts.selected.add(id);
    else state.receipts.selected.delete(id);
    updateReceiptSelectionUi();
  } else if (event.target.classList.contains('kkt-mobile-checkbox')) {
    const id = Number(event.target.dataset.id);
    const isMobile = event.target.checked;
    try {
      await api(`/api/kkt/${id}/mobile`, { method: 'PUT', body: { isMobile } });
      const cached = (state.kktCache || []).find((item) => Number(item.id) === id);
      if (cached) cached.isMobile = isMobile;
      toast(isMobile ? 'ККТ отмечена как мобильная касса' : 'Признак «мобильная касса» снят');
    } catch (error) {
      event.target.checked = !isMobile;
      toast(error.message, true);
    }
  }
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !modal.hidden) closeReceipt();
});

let initialized = false;
async function initApp() {
  if (initialized) return;
  initialized = true;
  const loginForm = document.getElementById('login-form');
  loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const errorBox = document.getElementById('login-error');
    errorBox.hidden = true;
    try {
      const res = await api('/api/login', {
        method: 'POST',
        body: {
          login: document.getElementById('login-user').value.trim(),
          password: document.getElementById('login-pass').value
        }
      });
      state.user = res.user;
      state.roleLabel = res.roleLabel || '';
      document.getElementById('login-pass').value = '';
      applyRoleUi();
      showApp();
      await refreshChrome();
      await renderRoute();
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
    }
  });
  try {
    const me = await api('/api/me');
    state.user = me.user;
    state.roleLabel = me.roleLabel || '';
    state.roleLabels = me.roles || {};
  } catch {
    showLogin();
    return;
  }
  applyRoleUi();
  showApp();
  await refreshChrome();
  await renderRoute();
}

window.addEventListener('hashchange', renderRoute);
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
