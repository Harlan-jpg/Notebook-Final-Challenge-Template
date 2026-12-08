import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';


try {
  process.loadEnvFile();
} catch {
  // No .env file: rely on the real environment.
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:3001')
      .split(',')
      .map((origin) => origin.trim()),
  });
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
