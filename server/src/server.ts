import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './database/connect.js';

async function bootstrap() {
  await connectDatabase();

  app.listen(env.port, () => {
    console.log(`[server] AWAAZ AI API running on port ${env.port}`);
  });
}

bootstrap().catch((error) => {
  console.error('[server] Failed to start', error);
  process.exit(1);
});
