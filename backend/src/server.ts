import { createApp } from './app.js';
import { createDb } from './lib/db.js';
import { env } from './config/env.js';
const db = createDb();
const server = createApp(db).listen(env.PORT, '0.0.0.0', () => {
  console.log(`Thuta Nyana API: http://localhost:${env.PORT}`);
});
for (const signal of ['SIGINT', 'SIGTERM'])
  process.on(signal, () => {
    server.close(() => {
      void db.$disconnect().finally(() => process.exit(0));
    });
  });
