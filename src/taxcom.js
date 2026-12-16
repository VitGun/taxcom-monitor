'use strict';

const { config } = require('./config');
const { logEvent } = require('./logs');

class TaxcomError extends Error {
  constructor(message, options = {}) {
    super(message);
    this.name = 'TaxcomError';
    this.httpStatus = options.httpStatus || null;
    this.apiCode = options.apiCode || null;
    this.details = options.details || null;
    this.endpoint = options.endpoint || null;
  }
}

function pad(value) {
  return String(value).padStart(2, '0');
}

function toTaxcomDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) throw new Error(`Некорректная дата: ${value}`);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

function buildQuery(params) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params || {})) {
    if (value === undefined || value === null || value === '') continue;
    if (Array.isArray(value)) {
      for (const item of value) search.append(key, String(item));
    } else {
      search.append(key, String(value));
    }
  }
  const result = search.toString();
  return result ? `?${result}` : '';
}

function extractSessionToken(payload) {
  if (!payload || typeof payload !== 'object') return null;
  return (
    payload.sessionToken ||
    payload.session_token ||
    payload.SessionToken ||
    payload.token ||
    payload.access_token ||
    null
  );
}

class TaxcomClient {
  constructor(options = {}) {
    const source = options.taxcom || config.taxcom;
    this.baseUrl = String(source.baseUrl || '').replace(/\/+$/, '');
    this.integrationToken = source.integrationToken || '';
    this.integratorId = source.integratorId || '';
    this.login = source.login || '';
    this.password = source.password || '';
    this.agreementNumber = source.agreementNumber || '';
    this.timeoutMs = Number(source.timeoutMs || 30000);
    this.sessionToken = null;
    this.sessionExpiresAt = 0;
    this.lastAuthError = null;
    this.actor = options.actor || 'taxcom';
  }

  get authMode() {
    if (this.login && this.password) return 'login';
    if (this.integrationToken) return 'integration-token';
    return 'none';
  }

  get isConfigured() {
    return this.authMode !== 'none';
  }

  get authHint() {
    if (this.authMode === 'login') {
      return this.integratorId
        ? 'Авторизация по логину и паролю с Integrator-ID'
        : 'Авторизация по логину и паролю (Integrator-ID не задан)';
    }
    if (this.authMode === 'integration-token') {
      return this.integratorId
        ? 'Пара Integration-Token + Integrator-ID'
        : 'Integration-Token без Integrator-ID — часть методов может быть недоступна';
    }
    if (this.integratorId) {
      return 'Указан только Integrator-ID: для мониторинга нужны логин и пароль сотрудника (Session-Token) либо Integration-Token';
    }
    return 'Не заданы учётные данные Такском';
  }

  async getSessionToken(force = false) {
    if (!force && this.sessionToken && Date.now() < this.sessionExpiresAt) {
      return this.sessionToken;
    }
    if (!this.login || !this.password) {
      throw new TaxcomError(
        'Для получения Session-Token нужны TAXCOM_LOGIN и TAXCOM_PASSWORD. Одного Integrator-ID недостаточно для методов мониторинга.'
      );
    }
    const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
    if (this.integratorId) headers['Integrator-ID'] = this.integratorId;
    const body = { login: this.login, password: this.password };
    if (this.agreementNumber) body.agreementNumber = this.agreementNumber;
    const startedAt = Date.now();
    let response;
    try {
      response = await fetch(`${this.baseUrl}/API/v2/Login`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      logEvent({
        level: 'error',
        source: 'taxcom',
        message: 'API Login failed',
        method: 'POST',
        path: '/API/v2/Login',
        durationMs: Date.now() - startedAt,
        requestBody: body,
        error: error.message || String(error),
        actor: this.actor
      });
      throw error;
    }
    let payload;
    try {
      payload = await this.readPayload(response);
    } catch (error) {
      logEvent({
        level: 'error',
        source: 'taxcom',
        message: 'API Login response read failed',
        method: 'POST',
        path: '/API/v2/Login',
        status: response.status,
        durationMs: Date.now() - startedAt,
        requestBody: body,
        error: error.message || String(error),
        actor: this.actor
      });
      throw error;
    }
    logEvent({
      level: response.ok && !payload?.apiErrorCode ? 'info' : 'warn',
      source: 'taxcom',
      message: 'API response',
      method: 'POST',
      path: '/API/v2/Login',
      status: response.status,
      durationMs: Date.now() - startedAt,
      requestBody: body,
      responseBody: payload,
      actor: this.actor
    });
    if (!response.ok || payload?.apiErrorCode) {
      this.lastAuthError = payload?.commonDescription || `HTTP ${response.status}`;
      throw new TaxcomError(`Не удалось авторизоваться в Такском: ${this.lastAuthError}`, {
        httpStatus: response.status,
        apiCode: payload?.apiErrorCode,
        details: payload?.details,
        endpoint: '/API/v2/Login'
      });
    }
    const token = extractSessionToken(payload);
    if (!token) throw new TaxcomError('Ответ авторизации не содержит sessionToken', {
      endpoint: '/API/v2/Login'
    });
    this.sessionToken = token;
    this.sessionExpiresAt = Date.now() + 4 * 60 * 1000;
    this.lastAuthError = null;
    return token;
  }

  async readPayload(response) {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return { raw: text };
    }
  }

  buildHeaders() {
    const headers = { Accept: 'application/json' };
    if (this.sessionToken) headers['Session-Token'] = this.sessionToken;
    if (this.authMode === 'integration-token') {
      headers['Integration-Token'] = this.integrationToken;
      if (this.integratorId) headers['Integrator-ID'] = this.integratorId;
    }
    return headers;
  }

  async request(path, options = {}) {
    if (!this.isConfigured) {
      throw new TaxcomError(
        this.integratorId
          ? 'Интеграция с Такском не настроена: указан только Integrator-ID. Добавьте TAXCOM_LOGIN и TAXCOM_PASSWORD (или TAXCOM_INTEGRATION_TOKEN) в .env.'
          : 'Интеграция с Такском не настроена: заполните TAXCOM_INTEGRATOR_ID и TAXCOM_LOGIN/TAXCOM_PASSWORD либо TAXCOM_INTEGRATION_TOKEN в .env.'
      );
    }
    if (this.authMode === 'login' && !this.sessionToken) {
      await this.getSessionToken();
    }
    const method = options.method || 'GET';
    const query = buildQuery(options.query);
    const logPath = `${path}${query}`;
    const url = `${this.baseUrl}${logPath}`;
    const headers = { ...this.buildHeaders(), ...(options.headers || {}) };
    if (options.body !== undefined) headers['Content-Type'] = 'application/json';
    const startedAt = Date.now();
    let response;
    try {
      response = await fetch(url, {
        method,
        headers,
        body: options.body === undefined ? undefined : JSON.stringify(options.body),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      logEvent({
        level: 'error',
        source: 'taxcom',
        message: 'API request failed',
        method,
        path: logPath,
        durationMs: Date.now() - startedAt,
        requestBody: options.body,
        error: error.message || String(error),
        actor: this.actor
      });
      throw error;
    }
    let payload;
    try {
      payload = await this.readPayload(response);
    } catch (error) {
      logEvent({
        level: 'error',
        source: 'taxcom',
        message: 'API response read failed',
        method,
        path: logPath,
        status: response.status,
        durationMs: Date.now() - startedAt,
        requestBody: options.body,
        error: error.message || String(error),
        actor: this.actor
      });
      throw error;
    }
    logEvent({
      level: response.ok && !payload?.apiErrorCode ? 'info' : 'warn',
      source: 'taxcom',
      message: 'API response',
      method,
      path: logPath,
      status: response.status,
      durationMs: Date.now() - startedAt,
      requestBody: options.body,
      responseBody: payload,
      actor: this.actor
    });
    if (
      response.status === 401 &&
      this.authMode === 'login' &&
      !options.retriedAfterAuth
    ) {
      this.sessionToken = null;
      this.sessionExpiresAt = 0;
      await this.getSessionToken(true);
      return this.request(path, { ...options, retriedAfterAuth: true });
    }
    if (!response.ok || payload?.apiErrorCode) {
      const message =
        payload?.commonDescription ||
        payload?.message ||
        payload?.error ||
        `HTTP ${response.status}`;
      const details = payload?.details ? ` — ${payload.details}` : '';
      throw new TaxcomError(`${message}${details}`, {
        httpStatus: response.status,
        apiCode: payload?.apiErrorCode,
        details: payload?.details,
        endpoint: path
      });
    }
    return payload;
  }

  async getAccounts() {
    return this.request('/API/v2/AccountList');
  }

  async listKktMonitor(page = 1) {
    return this.request('/api/v2/kktstat/kktinfo', {
      method: 'POST',
      body: { PageNumber: page }
    });
  }

  async listDepartments() {
    return this.request('/API/v2/DepartmentList', { query: { pn: 1, ps: 100 } });
  }

  async listOutlets(departmentId) {
    return this.request('/API/v2/OutletList', {
      query: { id: departmentId || undefined, pn: 1, ps: 100 }
    });
  }

  async listKktByOutlet(outletId) {
    return this.request('/API/v2/KKTList', {
      query: { id: outletId, pn: 1, ps: 100 }
    });
  }

  async getKktInfo(fnNumber) {
    return this.request('/API/v2/KKTInfo', { query: { fn: fnNumber } });
  }

  async listShifts(fnNumber, from, to) {
    const records = [];
    let page = 1;
    while (page <= 500) {
      const payload = await this.request('/API/v2/ShiftList', {
        query: {
          fn: fnNumber,
          begin: toTaxcomDate(from),
          end: toTaxcomDate(to),
          pn: page,
          ps: 100
        }
      });
      const chunk = payload?.records || [];
      records.push(...chunk);
      const total = Number(payload?.counts?.recordCount ?? chunk.length);
      const inResponse = Number(payload?.counts?.recordInResponceCount ?? chunk.length);
      if (chunk.length === 0 || records.length >= total || inResponse === 0) break;
      page += 1;
    }
    return records;
  }

  async listDocuments(fnNumber, shiftNumber) {
    const records = [];
    let page = 1;
    while (page <= 500) {
      const payload = await this.request('/API/v2/DocumentList', {
        query: { fn: fnNumber, shift: shiftNumber, pn: page, ps: 100 }
      });
      const chunk = payload?.records || [];
      records.push(...chunk);
      const total = Number(payload?.counts?.recordCount ?? chunk.length);
      const inResponse = Number(payload?.counts?.recordInResponceCount ?? chunk.length);
      if (chunk.length === 0 || records.length >= total || inResponse === 0) break;
      page += 1;
    }
    return records;
  }

  async getDocumentInfo(fnNumber, fdNumber) {
    return this.request('/API/v2/DocumentInfo', { query: { fn: fnNumber, fd: fdNumber } });
  }

  async getDocumentUrl(fnNumber, fdNumber) {
    return this.request('/API/v2/DocumentURL', { query: { fn: fnNumber, fd: fdNumber } });
  }

  async printDocumentHtml(kktFactoryNumber, fpd) {
    const query = buildQuery({
      kktId: kktFactoryNumber,
      fp: fpd
    });
    const logPath = `/API/v2/PrintDocument/html${query}`;
    const url = `${this.baseUrl}${logPath}`;
    if (this.authMode === 'login' && !this.sessionToken) await this.getSessionToken();
    const startedAt = Date.now();
    let response;
    try {
      response = await fetch(url, {
        headers: this.buildHeaders(),
        signal: AbortSignal.timeout(this.timeoutMs)
      });
    } catch (error) {
      logEvent({
        level: 'error',
        source: 'taxcom',
        message: 'API request failed',
        method: 'GET',
        path: logPath,
        durationMs: Date.now() - startedAt,
        error: error.message || String(error),
        actor: this.actor
      });
      throw error;
    }
    const text = await response.text();
    logEvent({
      level: response.ok ? 'info' : 'warn',
      source: 'taxcom',
      message: 'API response',
      method: 'GET',
      path: logPath,
      status: response.status,
      durationMs: Date.now() - startedAt,
      responseBody: text,
      actor: this.actor
    });
    if (!response.ok) throw new TaxcomError(`Печатная форма недоступна: HTTP ${response.status}`);
    return text;
  }

  async discoverKkt() {
    try {
      const records = [];
      let page = 1;
      let pageCount = 1;
      let firstPayload = null;
      do {
        const payload = await this.listKktMonitor(page);
        if (!firstPayload) firstPayload = payload;
        const chunk = Array.isArray(payload?.Infos)
          ? payload.Infos
          : Array.isArray(payload?.infos)
            ? payload.infos
            : [];
        records.push(...chunk);
        pageCount = Math.max(1, Number(payload?.PageCount || 1));
        page += 1;
      } while (page <= pageCount && records.length > 0);
      return { source: 'kktstat', records, payload: firstPayload };
    } catch (error) {
      this.lastDiscoveryError = error;
    }

    const departmentsPayload = await this.listDepartments();
    const departments = departmentsPayload?.records || [];
    const records = [];
    for (const department of departments) {
      const outletsPayload = await this.listOutlets(department.id);
      const outlets = outletsPayload?.records || [];
      for (const outlet of outlets) {
        const kktPayload = await this.listKktByOutlet(outlet.id);
        for (const kkt of kktPayload?.records || []) {
          records.push({
            ...kkt,
            OutletId: outlet.id,
            OutletName: outlet.name,
            OutletCode: outlet.code,
            OutletAddress: outlet.address
          });
        }
      }
    }
    return { source: 'hierarchy', records, payload: null };
  }
}

module.exports = { TaxcomClient, TaxcomError, toTaxcomDate, buildQuery };
