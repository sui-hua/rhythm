import { Global, Module } from '@nestjs/common';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR, APP_PIPE } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ClsModule } from 'nestjs-cls';
import { JwtModule } from '@nestjs/jwt';
import { ZodSerializerInterceptor, ZodValidationPipe } from 'nestjs-zod';
import { envSchema } from '../config/env.schema.js';
import { PrismaModule } from '../prisma/prisma.module.js';
import { RedisModule } from '../redis/redis.module.js';
import { AllExceptionFilter } from './filter/all-exception.filter.js';
import { TransformInterceptor } from './interceptor/transform.interceptor.js';
import { JwtAuthGuard } from './guards/jwt-auth.guard.js';
import { UserContextService } from './context/user-context.service.js';

@Global()
@Module({
  imports: [
    // 环境配置
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: envSchema
    }),
    // 请求上下文
    ClsModule.forRoot({
      global: true,
      middleware: { mount: true }
    }),
    // JWT 
    JwtModule.register({
      global: true
    }),
    PrismaModule,
    RedisModule
  ],
  providers: [
    // 用户上下文
    UserContextService,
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
    // 响应序列化拦截器
    {
      provide: APP_INTERCEPTOR,
      useClass: ZodSerializerInterceptor
    },
    // 参数校验管道
    {
      provide: APP_PIPE,
      useClass: ZodValidationPipe
    },
    // 身份校验守卫
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard
    }
  ],
  exports: [UserContextService],
})
export class CommonModule { }
