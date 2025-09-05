import { IsOptional, IsDateString } from 'class-validator';

export class MarkDeliveredDto {
  @IsOptional()
  @IsDateString()
  actual_delivery?: string; // If not provided, will use current timestamp
}
