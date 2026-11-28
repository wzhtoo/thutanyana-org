import { createApp } from './app.js';
import { createDb } from './lib/db.js';
import { env } from './config/env.js';
const db = createDb();
const host = env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1';
const server = createApp(db).listen(env.PORT, host, () => {
  console.log(`Thuta Nyana API: http://${host}:${env.PORT}`);
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.close(() => {
      void db.$disconnect().finally(() => process.exit(0));
    });
  });
