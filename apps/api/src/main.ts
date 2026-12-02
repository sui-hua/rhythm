import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { setupSwagger } from './bootstrap/swagger.setup.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  
  // 请求前缀
  app.setGlobalPrefix('api');

  // 配置 swagger
  setupSwagger(app);
  
  // 开启关机钩子
  app.enableShutdownHooks()
  
  await app.listen(process.env.PORT ?? 3000);
}
await bootstrap();
