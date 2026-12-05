import { Injectable } from '@nestjs/common';
import { ClsService } from 'nestjs-cls';

@Injectable()
export class UserContextService {
  constructor(private readonly cls: ClsService) { }
  setUserId(userId: string) {
    this.cls.set('userId', userId)
  }
  getUserId(): string {
    return this.cls.get('userId')
  }
}
