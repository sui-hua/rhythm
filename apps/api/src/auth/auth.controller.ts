import { Body, Controller, HttpStatus, Post } from '@nestjs/common';
import { AuthDto } from './dto/auth.dto.js';
import { AuthService } from './auth.service.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }
  @Post('login')
  login(@Body() authDto: AuthDto) {
    return this.authService.login(authDto)
  }
}
