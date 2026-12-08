import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class UserContextService {
  constructor(private readonly cls: ClsService) { }
  
  setUserId(userId: string) {
    this.cls.set('userId', userId)
  }
  
  /**
   * 仅经过 JwtAuthGuard 的路由内可用，@Public() 路由调用会拿到 undefined
   */
  getUserId(): string {
    return this.cls.get('userId')
  }
}
