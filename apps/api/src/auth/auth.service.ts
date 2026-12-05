import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service.js';
import { REDIS_KEYS } from '../redis/redis.keys.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import type { TokenPayload } from './types/token-payload.js';


@Injectable()
export class AuthService {

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly redis: RedisService
  ) { }

  /**
   * 登录
   * @param dto 
   * @returns 
   */
  async login(loginDto: LoginDto) {
    // 根据手机号查询用户
    let user = await this.prisma.sysUser.findUnique({
      where: {
        phone: loginDto.phone
      }
    })

    // 判断用户是否存在
    if (user) {
      // 用户存在
      const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash)

      // 校验密码
      if (!isPasswordValid) {
        throw new UnauthorizedException('手机号或密码错误')
      }
    } else {
      // 用户不存在
      const passwordHash = await bcrypt.hash(loginDto.password, 10)

      // 创建用户
      user = await this.prisma.sysUser.create({
        data: {
          phone: loginDto.phone,
          passwordHash
        }
      })
    }

    return this.issueTokens({ sub: user.id })
  }

  /**
   * 刷新token
   */
  async refresh(refreshTokenDto: RefreshTokenDto) {
    let payload: TokenPayload;
    try {
      payload = await this.jwt.verifyAsync<TokenPayload>(refreshTokenDto.refreshToken, {
        secret: this.config.getOrThrow('JWT_REFRESH_SECRET')
      })
    } catch {
      throw new UnauthorizedException('登录已失效')
    }

    const storedRefreshToken = await this.redis.get(REDIS_KEYS.REFRESH_TOKEN(payload.sub))

    if (refreshTokenDto.refreshToken !== storedRefreshToken) {
      throw new UnauthorizedException('登录已失效')
    }

    return this.issueTokens({ sub: payload.sub });
  }

  /**
   * 签发 Tokens
   * @param payload 
   * @returns 
   */
  private async issueTokens(payload: TokenPayload): Promise<{ accessToken: string, refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      // access token
      this.jwt.signAsync(
        payload,
        {
          secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
          expiresIn: this.config.getOrThrow('JWT_ACCESS_EXPIRES_IN')
        }),
      // refresh token
      this.jwt.signAsync(
        payload,
        {
          secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
          expiresIn: this.config.getOrThrow('JWT_REFRESH_EXPIRES_IN')
        }),
    ]);

    // refresh_token 存入 redis
    await this.redis.set(
      REDIS_KEYS.REFRESH_TOKEN(payload.sub),
      refreshToken,
      this.config.getOrThrow('JWT_REFRESH_EXPIRES_IN')
    )

    return { accessToken, refreshToken }
  }
}
