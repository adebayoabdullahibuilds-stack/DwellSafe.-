import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ResourceAuthorizationService } from './resource-authorization.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService, ResourceAuthorizationService],
  exports: [ResourceAuthorizationService],
})
export class AuthModule {}
