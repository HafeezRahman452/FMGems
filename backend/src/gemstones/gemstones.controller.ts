import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { GemstonesService } from './gemstones.service';

@Controller()
export class GemstonesController {
  constructor(private readonly gemstonesService: GemstonesService) {}

  @Get('gemstones')
  getGemstones(@Query() query: Record<string, unknown>) {
    return this.gemstonesService.findGemstones(query);
  }

  @Get('gemstones/:id')
  getGemstoneById(@Param('id') id: string) {
    return this.gemstonesService.findGemstoneById(id);
  }

  @Get('settings')
  getSettings(@Query('shape') shape?: string) {
    return this.gemstonesService.findSettings(shape);
  }

  @Get('collections')
  getCollections(@Query('category') category?: string) {
    return this.gemstonesService.findCollections(category);
  }

  @Post('ring-quote')
  createRingQuote(@Body() body: Record<string, unknown>) {
    return this.gemstonesService.createRingQuote(body);
  }
}
