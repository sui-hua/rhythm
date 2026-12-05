import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Public } from '../decorators/public.decorator.js';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import type { TokenPayload } from '../types/token-payload.js';
import { UserContextService } from '../context/user-context.service.js';
import type { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
    private readonly userContext: UserContextService,
  ) { }
  async canActivate(context: ExecutionContext): Promise<boolean> {
    // 查看方法是否有 public装饰器
    const isPublic = this.reflector.getAllAndOverride<boolean>(Public, [
      context.getHandler(),
      context.getClass(),
    ]);
    // 有public 装饰器 直接放行
    if (isPublic) return true

    // 获取 authorization
    const request = context.switchToHttp().getRequest<Request>();
    const authorization = request.headers.authorization;

    // 判断 authorization 不为空
    if (!authorization || !authorization.startsWith('Bearer ')) {
      throw new UnauthorizedException('未登录或登录已过期');
    }
    // 获取token
    const token = authorization.split(' ')[1];

    // 校验 token
    const payload = await this.jwt.verifyAsync<TokenPayload>(token, {
      secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
    }).catch(() => { throw new UnauthorizedException('未登录或登录已过期') });

    // 用户id存入 cls
    this.userContext.setUserId(payload.sub)

    return true;
  }
}
