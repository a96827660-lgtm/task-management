import { Logger, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // CORS: зөвхөн тохируулсан frontend origin-д зөвшөөрнө
  const origins = (config.get<string>('CORS_ORIGIN') ?? 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim());
  app.enableCors({ origin: origins, credentials: true });

  // DTO validation: тодорхойгүй талбарыг хүлээж авахгүй
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Task Management API')
    .setDescription(
      'Даалгаврын удирдлагын REST API. Хамгаалагдсан endpoint бүр `Authorization: Bearer <accessToken>` header шаардана.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const port = Number(config.get('PORT') ?? 3000);
  await app.listen(port);
  Logger.log(`API: http://localhost:${port}  |  Swagger: http://localhost:${port}/api/docs`, 'Bootstrap');
}

void bootstrap();
