import { Body, Controller, Get, Param, Patch, Post, Query, Res } from '@nestjs/common';
import type { Response } from 'express';
import { GadgetsService } from './gadgets.service';
import { CreateGadgetDto } from './dto/create-gadget.dto';
import { UpdateGadgetDto } from './dto/update-gadget.dto';
import { QueryGadgetsDto } from './dto/query-gadgets.dto';
import { RequestIdService } from '../shared/request-id/request-id.service';

@Controller('gadgets')
export class GadgetsController {
  constructor(
    private readonly gadgetsService: GadgetsService,
    private readonly requestIdService: RequestIdService,
  ) {}

  @Get()
  findAll(@Query() query: QueryGadgetsDto, @Res({ passthrough: true }) response: Response) {
    response.setHeader('X-Request-Id', this.requestIdService.getId());
    return {
      limit: query.limit ?? null,
      limitType: typeof query.limit,
      items: this.gadgetsService.findAll(query.limit),
    };
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.gadgetsService.getById(id);
  }

  @Post()
  create(@Body() dto: CreateGadgetDto) {
    return this.gadgetsService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateGadgetDto) {
    return this.gadgetsService.update(id, dto);
  }
}
