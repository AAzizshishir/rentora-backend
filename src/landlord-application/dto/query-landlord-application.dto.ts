import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { LandlordApplicationStatus } from '../../generated/prisma/enums.js';

export class QueryLandlordApplicationDto {
  @IsOptional()
  @IsEnum(LandlordApplicationStatus)
  status?: LandlordApplicationStatus;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit: number = 10;
}
