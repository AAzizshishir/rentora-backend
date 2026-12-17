import { IsNotEmpty, IsString, MaxLength } from 'class-validator';

export class RejectLandlordApplicationDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  rejection_reason: string;
}
