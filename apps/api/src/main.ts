import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // 请求前缀
  app.setGlobalPrefix('api');
  
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
