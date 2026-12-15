import { Module } from '@nestjs/common';
import { LandlordApplicationService } from './landlord-application.service.js';
import { LandlordApplicationController } from './landlord-application.controller.js';

@Module({
  providers: [LandlordApplicationService],
  controllers: [LandlordApplicationController]
})
export class LandlordApplicationModule {}
