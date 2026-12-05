import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { LoginDto } from './dto/login.dto.js';
import bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';
import { RedisService } from '../redis/redis.service.js';
import { REDIS_KEYS } from '../redis/redis.keys.js';
import { RefreshTokenDto } from './dto/refresh-token.dto.js';
import type { TokenPayload } from '../common/types/token-payload.js';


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
   */
  async login(loginDto: LoginDto) {
    // 根据手机号查询用户
    let user = await this.prisma.sysUser.findUnique({
      where: {
        phone: loginDto.phone
      }
    })

    // 判断用户不存在
    if (!user) {
      // 创建用户
      user = await this.register(loginDto.phone, loginDto.password)

      // 签发token
      return this.issueTokens({ sub: user.id })
    }

    // 校验密码
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash)
    if (!isPasswordValid) {
      throw new UnauthorizedException('手机号或密码错误')
    }

    // 签发token
    return this.issueTokens({ sub: user.id })
  }

  /**
   * 刷新token
   */
  async refresh(refreshTokenDto: RefreshTokenDto) {
    // 校验 解析refresh token 
    const payload = await this.verifyRefreshToken(refreshTokenDto.refreshToken)
      .catch(() => { throw new UnauthorizedException('登录已失效') });

    // 从redis 拿出 refresh token
    const storedRefreshToken = await this.redis.get(REDIS_KEYS.REFRESH_TOKEN(payload.sub))

    // 判断 refresh token是否相等
    if (refreshTokenDto.refreshToken !== storedRefreshToken) {
      throw new UnauthorizedException('登录已失效')
    }

    // 签发token
    return this.issueTokens({ sub: payload.sub });
  }

  /**
   * 登出
   */
  async logout(refreshTokenDto: RefreshTokenDto) {
    // 校验 解析refresh token 如果过期直接返回
    const payload = await this.verifyRefreshToken(refreshTokenDto.refreshToken).catch(() => null);
    if (!payload) return;

    // 从redis 拿出 refresh token
    const storedRefreshToken = await this.redis.get(REDIS_KEYS.REFRESH_TOKEN(payload.sub))

    // 判断 refresh token 相等
    if (storedRefreshToken === refreshTokenDto.refreshToken) {
      // 清理 redis refresh token
      await this.redis.del(REDIS_KEYS.REFRESH_TOKEN(payload.sub))
    }
  }

  /**
   * 注册
   * @param phone 
   * @param password 
   * @returns 
   */
  private async register(phone: string, password: string) {
    const passwordHash = await bcrypt.hash(password, 10);
    return this.prisma.sysUser.create({
      data: { phone, passwordHash },
    });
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

  /**
   * 校验 RefreshToken
   * @param refreshToken 
   * @returns 
   */
  private verifyRefreshToken(refreshToken: string) {
    return this.jwt.verifyAsync<TokenPayload>(refreshToken, {
      secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
    });
  }
}
