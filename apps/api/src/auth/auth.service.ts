import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthDto } from './dto/auth.dto.js';
import bcrypt from 'bcryptjs';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService
  ) { }

  async login(dto: AuthDto) {
    let sysUser = await this.prisma.sysUser.findUnique({
      where: {
        phone: dto.phone
      }
    })

    // 判断用户是否存在
    if (sysUser) {
      // 用户存在
      const isPasswordValid = await bcrypt.compare(dto.password, sysUser.passwordHash)
      if (!isPasswordValid) {
        throw new UnauthorizedException('手机号或密码错误')
      }
    } else {
      // 用户不存在
      const passwordHash = await bcrypt.hash(dto.password, 10)

      sysUser = await this.prisma.sysUser.create({
        data: {
          phone: dto.phone,
          passwordHash
        }
      })
    }

    this.jwtService.
  }
}
