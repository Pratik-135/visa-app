import { Logger, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { WinstonModule } from 'nest-winston';
import { AppModule } from './app.module';
import { loggerInstance } from './logger/logger.winston';
import { ResponseInterceptor } from './response/response.interceptor';
import * as express from 'express';

const PORT = process.env.PORT || 5071;
const MAX_REQUEST_SIZE = '50mb';

const ALLOWED_ORIGINS = [
  'http://localhost:3000',
  'https://api.nepextravels.com',
  'https://www.nepextravels.com',
  'https://staging-nepextravels.netlify.app',
  'https://staging-api.nepextravels.com',
];

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    rawBody: true,
    logger: WinstonModule.createLogger({ instance: loggerInstance }),
  });

  app.use(express.json({ limit: MAX_REQUEST_SIZE }));
  app.use(express.urlencoded({ limit: MAX_REQUEST_SIZE, extended: true }));

  app.enableCors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);
      if (ALLOWED_ORIGINS.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true,
  });

  const globalPrefix = 'api/v1';
  app.useGlobalInterceptors(new ResponseInterceptor());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );
  app.setGlobalPrefix(globalPrefix);

  const config = new DocumentBuilder()
    .setTitle('NepexTravels')
    .setDescription('API server for NepexTravels')
    .setVersion('1.0')
    .addBearerAuth(
      { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' },
      'JWT',
    )
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('swagger/876YtC9yai', app, document);

  await app.listen(PORT);
  console.log('Server is up and running!');
  Logger.log(`Swagger UI: http://localhost:${PORT}/swagger/876YtC9yai`);
}
bootstrap();