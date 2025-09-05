import {
  Controller,
  Get,
  Patch,
  Param,
  Body,
  ParseUUIDPipe,
  Headers,
} from '@nestjs/common';

import { ShipmentsService, ShipmentWithStatus } from './shipments.service';
import { MarkDeliveredDto } from './dto/mark-delivered.dto';

@Controller('shipments')
export class ShipmentsController {
  constructor(private readonly shipmentsService: ShipmentsService) {}

  @Get()
  async findAll(
    @Headers('authorization') auth?: string
  ): Promise<ShipmentWithStatus[]> {
    const jwt = auth?.replace('Bearer ', '');
    return this.shipmentsService.findAll(jwt);
  }

  @Patch(':id/mark-delivered')
  async markDelivered(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() markDeliveredDto: MarkDeliveredDto,
    @Headers('authorization') auth?: string
  ): Promise<ShipmentWithStatus> {
    const jwt = auth?.replace('Bearer ', '');
    return this.shipmentsService.markDelivered(id, markDeliveredDto, jwt);
  }
}
