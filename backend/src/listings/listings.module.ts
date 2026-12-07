import { Module } from '@nestjs/common';
import { DemoListingsProvider } from './demo-listings.provider';
import { ListingsController } from './listings.controller';
import { ListingsService } from './listings.service';
import { AuthModule } from '../auth/auth.module';
import { PropertyAuthorizationService } from '../auth/property-authorization.service';
import { PropertyController } from './property.controller';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [AuthModule, DatabaseModule],
  controllers: [ListingsController, PropertyController],
  providers: [ListingsService, DemoListingsProvider, PropertyAuthorizationService],
  exports: [ListingsService, DemoListingsProvider],
})
export class ListingsModule {}
