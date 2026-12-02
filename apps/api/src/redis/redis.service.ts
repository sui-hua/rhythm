import { Injectable, Logger, OnApplicationShutdown, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Redis } from 'ioredis'

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redis: Redis;
  private readonly logger = new Logger(RedisService.name);

  constructor(private readonly config: ConfigService) {
    
  }
  onModuleInit() {
    this.redis = new Redis(this.config.getOrThrow<string>('REDIS_URL'));
    this.redis.on('connect', () => {
      this.logger.log('[Redis] 连接成功');
    });

    this.redis.on('error', (err) => {
      this.logger.error(`[Redis] 连接异常: ${err.message}`);
    });
  }

  async onModuleDestroy() {
    await this.redis.quit()
    this.logger.log('[Redis] 连接关闭')
  }

  async set(key: string, value: string, expiresInSeconds?: number): Promise<void> {
    if (expiresInSeconds) {
      await this.redis.set(key, value, 'EX', expiresInSeconds);
    } else {
      await this.redis.set(key, value);
    }
  }

  async get(key: string): Promise<string | null> {
    return this.redis.get(key);
  }

  async del(key: string): Promise<number> {
    return this.redis.del(key);
  }

}
