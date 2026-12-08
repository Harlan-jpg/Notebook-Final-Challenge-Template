import { Controller, Get, UseGuards } from '@nestjs/common';
import { AppService } from './app.service.js';
import type { AuthenticatedUser } from './auth/authenticated-user.js';
import { CurrentUser } from './auth/current-user.decorator.js';
import { FirebaseAuthGuard } from './auth/firebase-auth.guard.js';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }


  @Get('authed')
  @UseGuards(FirebaseAuthGuard)
  authed(@CurrentUser() user: AuthenticatedUser) {
    return { message: 'You are authenticated', uid: user.uid, email: user.email };
  }
}
