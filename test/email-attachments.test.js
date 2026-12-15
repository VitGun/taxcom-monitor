'use strict';

const net = require('node:net');

function startSmtpSink() {
  return new Promise((resolve) => {
    let received = '';
    const server = net.createServer((socket) => {
      socket.write('220 localhost ESMTP\r\n');
      let buffer = '';
      let inData = false;
      let currentData = [];
      socket.on('data', (chunk) => {
        buffer += chunk.toString('binary');
        let index;
        while ((index = buffer.indexOf('\r\n')) >= 0) {
          const line = buffer.slice(0, index);
          buffer = buffer.slice(index + 2);
          if (inData) {
            if (line === '.') {
              inData = false;
              received += currentData.join('\r\n');
              currentData = [];
              socket.write('250 OK\r\n');
            } else {
              currentData.push(line);
            }
            continue;
          }
          const upper = line.toUpperCase();
          if (upper.startsWith('EHLO')) {
            socket.write('250-localhost\r\n250 OK\r\n');
          } else if (upper.startsWith('HELO')) {
            socket.write('250 OK\r\n');
          } else if (upper.startsWith('MAIL FROM') || upper.startsWith('RCPT TO')) {
            socket.write('250 OK\r\n');
          } else if (upper === 'DATA') {
            inData = true;
            currentData = [];
            socket.write('354 End data with <CR><LF>.<CR><LF>\r\n');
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
        getReceived: () => received
      });
    });
  });
}

(async () => {
  const sink = await startSmtpSink();
  process.env.SMTP_HOST = '127.0.0.1';
  process.env.SMTP_PORT = String(sink.port);
  process.env.SMTP_SECURE = 'false';
  process.env.SMTP_USER = '';
  process.env.SMTP_PASS = '';
  process.env.MAIL_FROM = 'test@localhost';

  const db = require('../src/db');
  const queries = require('../src/queries');
  const { buildReceiptPdf, receiptPdfFilename } = require('../src/receipt-pdf');
  const { sendReceiptsEmail } = require('../src/mailer');

  const ids = (
    await db.query('SELECT id FROM documents WHERE is_receipt = true ORDER BY id LIMIT 2')
  ).rows.map((row) => Number(row.id));
  const attachments = [];
  for (const id of ids) {
    const data = await queries.getReceipt(id, { loadInfo: true });
    const pdf = await buildReceiptPdf(data);
    attachments.push({ id, filename: receiptPdfFilename(data), pdf });
  }

  const result = await sendReceiptsEmail(attachments, ['recipient@example.ru']);
  await new Promise((resolve) => setTimeout(resolve, 300));
  const raw = sink.getReceived();
  const pdfCount = (raw.match(/Content-Type: application\/pdf/gi) || []).length;
  const filenames = attachments.map((item) => item.filename);
  console.log(
    `sent=${result.status} attachments=${attachments.length} pdf_parts=${pdfCount} filenames=${filenames.join(',')}`
  );
  console.log(`subject=${result.subject}`);
  if (pdfCount !== attachments.length) throw new Error('Ожидался один PDF на каждый чек');
  for (const filename of filenames) {
    if (!raw.includes(filename)) throw new Error(`В письме нет вложения ${filename}`);
  }
  sink.server.close();
  await db.close();
})().catch(async (error) => {
  console.error(error.stack || error.message);
  try {
    const db = require('../src/db');
    await db.close();
  } catch {
    // ignore
  }
  process.exitCode = 1;
});
