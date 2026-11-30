import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  async onModuleInit() {
    await this.$connect();
    Logger.log('数据库成功成功', PrismaService.name);
  }

  async onModuleDestroy() {
    await this.$disconnect();
    Logger.warn('数据库连接断开', PrismaService.name);
  }
}
