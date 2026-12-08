import { createHackosServer } from './server.js';
import { seedDatabaseIfEmpty } from './db/seed.js';

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || '127.0.0.1';

const { server, db } = createHackosServer();
seedDatabaseIfEmpty(db);

server.listen(PORT, HOST, () => {
  console.log(`HackOS 4.0 server listening on http://${HOST}:${PORT}`);
});

process.on('SIGINT', () => {
  server.close(() => {
    try { db.close(); } catch { /* ignore */ }
    process.exit(0);
  });
});
