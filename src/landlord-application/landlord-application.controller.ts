import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
} from '@nestjs/common';
import { LandlordApplicationService } from './landlord-application.service.js';
import { CreateLandlordApplicationDto } from './dto/create-landlord-application.dto.js';
import { Roles } from '@thallesp/nestjs-better-auth';
import { RejectLandlordApplicationDto } from './dto/reject-landlord-application.dto.js';
import type { AuthenticatedRequest } from '../common/interfaces/authenticated-request.interface.js';

@Controller('landlord-application')
export class LandlordApplicationController {
  constructor(private readonly service: LandlordApplicationService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(
    @Req() req: AuthenticatedRequest,
    @Body() dto: CreateLandlordApplicationDto,
  ) {
    return this.service.create(req.user.id, dto);
  }

  @Get('me') //
  findMine(@Req() req: AuthenticatedRequest) {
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

  @Patch('me/cancel') // tenant
  cancelMine(@Req() req: AuthenticatedRequest) {
    return this.service.cancelMine(req.user.id);
  }

  @Patch(':id/approve')
  @Roles(['ADMIN'])
  approve(@Req() req: AuthenticatedRequest, @Param('id') id: string) {
    return this.service.approve(id, req.user.id);
  }

  @Patch(':id/reject')
  @Roles(['ADMIN'])
  reject(
    @Req() req: AuthenticatedRequest,
    @Param('id') id: string,
    @Body() dto: RejectLandlordApplicationDto,
  ) {
    return this.service.reject(id, req.user.id, dto);
  }
}
