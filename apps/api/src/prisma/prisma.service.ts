import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '../generated/prisma/client.js';
import { PrismaPg } from '@prisma/adapter-pg';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger();
  constructor(private readonly configService: ConfigService) {
    super({
      adapter: new PrismaPg({ connectionString: configService.getOrThrow('DATABASE_URL') })
    });
  }

  async onModuleInit() {
    await this.$connect();
    this.logger.log('数据库连接成功', PrismaService.name);
  }

  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.warn('数据库连接断开', PrismaService.name);
  }
}
