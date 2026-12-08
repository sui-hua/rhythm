import { Module } from '@nestjs/common';
import { CommonModule } from './common/common.module.js';
import { AuthModule } from './auth/auth.module.js';
import { UsersModule } from './users/users.module.js';
import { CategoriesModule } from './categories/categories.module.js';

@Module({
  imports: [
    // 公共模块
    CommonModule,
    // 认证模块
    AuthModule,
    // 用户模块
    UsersModule,
    CategoriesModule
  ],
})
export class AppModule { }
