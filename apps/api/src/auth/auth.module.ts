import { Module } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Module({
  imports: [JwtModule.registerAsync({
    global: true,
    inject: [ConfigService],
    useFactory: (config: ConfigService) => ({
      secret: config.get<string>('JWT_ACCESS_SECRET'),
      signOptions: { expiresIn: (config.get<string>('JWT_ACCESS_EXPIRES_IN')) as any },
    }),
  })],
  providers: [AuthService],
  controllers: [AuthController]
})
export class AuthModule { }
