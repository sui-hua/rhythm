import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module.js';
import { APP_FILTER, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { AllExceptionFilter } from './common/filter/all-exception.filter.js';
import { TransformInterceptor } from './common/interceptor/transform.interceptor.js';
import { ZodValidationPipe } from 'nestjs-zod';
import { AuthModule } from './auth/auth.module.js';
import { ClsModule } from 'nestjs-cls';
import { ConfigModule } from '@nestjs/config';
import { RedisModule } from './redis/redis.module.js';
import { envSchema } from './config/env.schema.js';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema
    }),
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true },
    }),
    RedisModule
  ],
  controllers: [],
  providers: [
    // 异常拦截过滤器
    {
      provide: APP_FILTER,
      useClass: AllExceptionFilter
    },
    // 响应拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor
    },
    // 参数校验管道
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe
    }
  ],
})
export class AppModule { }
