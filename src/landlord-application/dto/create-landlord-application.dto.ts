import {
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Min,
  MaxLength,
} from 'class-validator';

export class CreateLandlordApplicationDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  business_name?: string;

  @IsString()
  @IsNotEmpty()
  city: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  expected_listings?: number;

  @IsOptional()
  @IsUrl()
  document_url?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  message?: string;
}
