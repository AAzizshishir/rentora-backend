import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Req,
} from '@nestjs/common';
import { LandlordApplicationService } from './landlord-application.service.js';
import { CreateLandlordApplicationDto } from './dto/create-landlord-application.dto.js';
import { Roles } from '@thallesp/nestjs-better-auth';

@Controller('landlord-application')
export class LandlordApplicationController {
  constructor(private readonly service: LandlordApplicationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Req() req: any, @Body() dto: CreateLandlordApplicationDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('me') //
  findMine(@Req() req: any) {
    return this.service.findMine(req.user.id);
  }

  @Get()
  @Roles(['ADMIN'])
  findAll() {
    return this.service.findAll();
  }

  @Get(':id')
  @Roles(['ADMIN'])
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }
}
