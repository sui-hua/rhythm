import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthDto } from './dto/auth.dto.js';
import bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import type { StringValue } from 'ms';
import { RedisService } from '../redis/redis.service.js';
import ms from 'ms';
import { REDIS_KEYS } from '../redis/redis.keys.js';


@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService
  ) { }

  async login(dto: AuthDto) {
    // 根据手机号查询用户
    let user = await this.prisma.sysUser.findUnique({
      where: {
        phone: dto.phone
      }
    })

    // 判断用户是否存在
    if (user) {
      // 用户存在
      const isPasswordValid = await bcrypt.compare(dto.password, user.passwordHash)

      // 校验密码
      if (!isPasswordValid) {
        throw new UnauthorizedException('手机号或密码错误')
      }
    } else {
      // 用户不存在
      const passwordHash = await bcrypt.hash(dto.password, 10)

      // 创建用户
      user = await this.prisma.sysUser.create({
        data: {
          phone: dto.phone,
          passwordHash
        }
      })
    }

    // 生成 tokens
    const [accessToken, refreshToken] = await this.generateTokens({ sub: user.id })

    await this.redis.set(
      REDIS_KEYS.REFRESH_TOKEN(user.id),
      refreshToken,
      ms(this.config.getOrThrow<StringValue>('JWT_REFRESH_EXPIRES_IN'))
    )

    return {accessToken, refreshToken};
  }

  /**
   * 生成 Tokens
   * @param payload 
   * @returns 
   */
  async generateTokens(payload: { sub: string }): Promise<string[]> {
    const [accessToken, refreshToken] = await Promise.all([
      // access token
      this.jwt.signAsync(
        payload, {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: this.config.getOrThrow<StringValue>('JWT_ACCESS_EXPIRES_IN')
      }),
      // refresh token
      this.jwt.signAsync(
        payload, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: this.config.getOrThrow<StringValue>('JWT_REFRESH_EXPIRES_IN')
      }),
    ]);
    return [accessToken, refreshToken]
  }
}
