import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsOptional, IsPositive, Min } from 'class-validator';

export class PaginationDto {
  @ApiProperty({
    default: 10,
    description: 'How many row do you need',
  })
  @IsOptional()
  @IsPositive()
  @Type(() => Number) //Esto es como hacer enableImplicitConversion:true
  limit?: number;

  @ApiProperty({
    default: 0,
    description: 'How many row do you skip',
  })
  @IsOptional()
  @Min(0)
  @Type(() => Number) //Esto es como hacer enableImplicitConversion:true
  offset?: number;
}
