import { ValidationPipe, type INestApplication } from '@nestjs/common';

/**
 * App-wide settings, shared by main.ts and the tests so both run the API the
 * same way.
 */
export function configureApp(app: INestApplication): void {
  // Validates every @Body() against its DTO: bad data gets 400 Bad Request.
  // whitelist strips unknown fields; forbidNonWhitelisted rejects them instead,
  // so a client cannot slip in fields such as ownerId.
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );
  app.enableCors({
    origin: (process.env.CORS_ORIGINS ?? 'http://localhost:3001')
      .split(',')
      .map((origin) => origin.trim()),
  });
}
