import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { LandlordApplicationService } from './landlord-application.service.js';
import { CreateLandlordApplicationDto } from './dto/create-landlord-application.dto.js';

@Controller('landlord-application')
export class LandlordApplicationController {
  constructor(private readonly service: LandlordApplicationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: any, @Body() dto: CreateLandlordApplicationDto) {
    return this.service.create(req.user.id, dto);
  }
}
