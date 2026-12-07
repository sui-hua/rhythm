import { Injectable } from '@nestjs/common';
import { UserContextService } from '../common/context/user-context.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class UsersService {
  constructor(
    private readonly userContext: UserContextService,
    private readonly prisma: PrismaService
  ) { }
  async profile() {
    return await this.prisma.sysUser.findUnique({
      select: {
        id: true,
        phone: true,
        name: true,
        createdAt: true,
      },
      where: {
        id: this.userContext.getUserId()
      }
    });
  }
}
