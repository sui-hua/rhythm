import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    // 公共模块
    CommonModule,
    // 认证模块
    AuthModule
  ],
})
export class AppModule { }
