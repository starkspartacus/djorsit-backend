import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';

import { BookingStatus } from '../../../common/enums/domain.enum';
import { PaginationDto } from '../../../common/dto/pagination.dto';

export class QueryBookingDto extends PaginationDto {
  @ApiPropertyOptional({ enum: BookingStatus })
  @IsOptional()
  @IsEnum(BookingStatus)
  status?: BookingStatus;
}
