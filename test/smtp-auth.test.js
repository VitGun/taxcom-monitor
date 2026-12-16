'use strict';

const crypto = require('node:crypto');
const net = require('node:net');

function startSmtpAuthMock({ authMechanisms, challenge, user, pass }) {
  return new Promise((resolve) => {
    const log = [];
    let authResult = null;
    const server = net.createServer((socket) => {
      socket.write('220 localhost ESMTP\r\n');
      let buffer = '';
      let inData = false;
      let awaitingCramResponse = false;
      socket.on('data', (chunk) => {
        buffer += chunk.toString('binary');
        let index;
        while ((index = buffer.indexOf('\r\n')) >= 0) {
          const line = buffer.slice(0, index);
          buffer = buffer.slice(index + 2);
          if (inData) {
            if (line === '.') {
              inData = false;
              socket.write('250 OK\r\n');
            }
            continue;
          }
          if (awaitingCramResponse) {
            awaitingCramResponse = false;
            log.push(`AUTH_RESPONSE ${line}`);
            const decoded = Buffer.from(line, 'base64').toString('utf8');
            const expectedHash = crypto
              .createHmac('md5', pass)
              .update(Buffer.from(challenge, 'utf8').toString('latin1'), 'latin1')
              .digest('hex');
            const expected = `${user} ${expectedHash}`;
            authResult = decoded === expected;
            socket.write(authResult ? '235 Authentication successful\r\n' : '535 Authentication failed\r\n');
            continue;
          }
          const upper = line.toUpperCase();
          if (upper.startsWith('EHLO')) {
            socket.write(
              `250-localhost\r\n250-AUTH ${authMechanisms.join(' ')}\r\n250 OK\r\n`
            );
          } else if (upper === 'AUTH CRAM-MD5') {
            log.push('AUTH CRAM-MD5');
            if (!authMechanisms.includes('CRAM-MD5')) {
              socket.write('504 Unrecognized authentication type\r\n');
            } else {
              awaitingCramResponse = true;
              socket.write(`334 ${Buffer.from(challenge, 'utf8').toString('base64')}\r\n`);
            }
          } else if (upper.startsWith('AUTH PLAIN')) {
            log.push(`AUTH PLAIN ${line.slice('AUTH PLAIN'.length).trim()}`);
            authResult = true;
            socket.write('235 Authentication successful\r\n');
          } else if (upper.startsWith('MAIL FROM') || upper.startsWith('RCPT TO')) {
            socket.write('250 OK\r\n');
          } else if (upper === 'DATA') {
            inData = true;
            socket.write('354 End data\r\n');
          } else if (upper === 'QUIT') {
            socket.write('221 Bye\r\n');
            socket.end();
          } else {
            socket.write('250 OK\r\n');
          }
        }
      });
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({
        server,
        port: server.address().port,
        log,
        getAuthResult: () => authResult
      });
    });
  });
}

async function runCramScenario() {
  const user = 'mailer@example.ru';
  const pass = 's3cret-pass';
  const challenge = '<1896.697170952@example.ru>';
  const mock = await startSmtpAuthMock({
    authMechanisms: ['PLAIN', 'LOGIN', 'CRAM-MD5'],
    challenge,
    user,
    pass
  });
  const { getTransporter } = require('../src/mailer');
  const transport = getTransporter({
    host: '127.0.0.1',
    port: mock.port,
    secure: false,
    requireTls: false,
    authMethod: 'CRAM-MD5',
    user,
    pass,
    from: 'test@localhost'
  });
  const info = await transport.sendMail({
    from: 'test@localhost',
    to: 'recipient@example.ru',
    subject: 'CRAM-MD5 test',
    text: 'hello'
  });
  transport.close();
  mock.server.close();
  if (!info.accepted || !info.accepted.length) throw new Error('Письмо не принято');
  if (!mock.log.includes('AUTH CRAM-MD5')) throw new Error(`Ожидался AUTH CRAM-MD5, лог: ${mock.log.join(' | ')}`);
  if (mock.log.some((line) => line.startsWith('AUTH PLAIN'))) throw new Error('PLAIN не должен использоваться');
  if (!mock.getAuthResult()) throw new Error('Неверный ответ CRAM-MD5');
}

async function runNoPlainScenario() {
  const user = 'mailer@example.ru';
  const pass = 's3cret-pass';
  const mock = await startSmtpAuthMock({
    authMechanisms: ['PLAIN', 'LOGIN'],
    challenge: '<unused@example.ru>',
    user,
    pass
  });
  const { getTransporter } = require('../src/mailer');
  const transport = getTransporter({
    host: '127.0.0.1',
    port: mock.port,
    secure: false,
    requireTls: false,
    user,
    pass,
    from: 'test@localhost'
  });
  let failed = false;
  try {
    await transport.sendMail({
      from: 'test@localhost',
      to: 'recipient@example.ru',
      subject: 'no PLAIN test',
      text: 'hello'
    });
  } catch {
    failed = true;
  }
  transport.close();
  mock.server.close();
  if (!failed) throw new Error('Отправка должна завершаться ошибкой без CRAM-MD5');
  if (!mock.log.includes('AUTH CRAM-MD5')) throw new Error('Должна быть попытка CRAM-MD5');
  if (mock.log.some((line) => line.startsWith('AUTH PLAIN'))) {
    throw new Error('PLAIN не должен использоваться даже при отсутствии CRAM-MD5');
  }
}

async function runPlainScenario() {
  const user = 'mailer@example.ru';
  const pass = 's3cret-pass';
  const mock = await startSmtpAuthMock({
    authMechanisms: ['PLAIN', 'LOGIN', 'CRAM-MD5'],
    challenge: '<unused@example.ru>',
    user,
    pass
  });
  const { getTransporter } = require('../src/mailer');
  const transport = getTransporter({
    host: '127.0.0.1',
    port: mock.port,
    secure: false,
    requireTls: false,
    authMethod: 'PLAIN',
    user,
    pass,
    from: 'test@localhost'
  });
  const info = await transport.sendMail({
    from: 'test@localhost',
    to: 'recipient@example.ru',
    subject: 'PLAIN test',
    text: 'hello'
  });
  transport.close();
  mock.server.close();
  if (!info.accepted || !info.accepted.length) throw new Error('Письмо не принято');
  if (!mock.log.some((line) => line.startsWith('AUTH PLAIN'))) throw new Error('Ожидался AUTH PLAIN');
  if (mock.log.includes('AUTH CRAM-MD5')) throw new Error('CRAM-MD5 не должен использоваться при выборе PLAIN');
}

(async () => {
  await runCramScenario();
  await runPlainScenario();
  await runNoPlainScenario();
  console.log('smtp-auth: выбор CRAM-MD5/PLAIN работает, без CRAM-MD5 откат на PLAIN отключён');
})().catch((error) => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
