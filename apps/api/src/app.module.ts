import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module.js';
import { AuthModule } from './auth/auth.module.js';

@Module({
  imports: [
    // 公共配置
    CommonModule,
    // 认证
    AuthModule
  ],
})
export class AppModule { }
