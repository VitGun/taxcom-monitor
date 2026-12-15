'use strict';

const { runMigrations, close } = require('./db');

runMigrations()
  .then(async () => {
    console.log('[db] migrations complete');
    await close();
  })
  .catch(async (error) => {
    console.error('[db] migration failed:', error.stack || error.message);
    await close().catch(() => {});
    process.exitCode = 1;
  });
