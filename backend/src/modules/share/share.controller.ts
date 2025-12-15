import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  ValidationPipe,
} from '@nestjs/common';
import { ShareService } from './share.service';
import { CreateShareLinkDto } from './dto/create-share-link.dto';
import { UpdateShareLinkDto } from './dto/update-share-link.dto';

@Controller()
export class ShareController {
  constructor(private readonly shareService: ShareService) {}

  @Post('share')
  @HttpCode(HttpStatus.CREATED)
  create(@Body(ValidationPipe) createShareLinkDto: CreateShareLinkDto) {
    return this.shareService.create(createShareLinkDto);
  }

  @Get('share/:shortCode')
  findByShortCode(@Param('shortCode') shortCode: string) {
    return this.shareService.findByShortCode(shortCode);
  }

  @Get('share-links')
  findAll() {
    return this.shareService.findAll();
  }

  @Get('share-links/stats')
  getShareStats() {
    return this.shareService.getShareStats();
  }

  @Get('share-links/:id')
  findOne(@Param('id') id: string) {
    return this.shareService.findOne(id);
  }

  @Post('share-links/view/:shortCode')
  incrementViews(@Param('shortCode') shortCode: string) {
    return this.shareService.incrementViews(shortCode);
  }

  @Patch('share-links/:id')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateShareLinkDto: UpdateShareLinkDto,
  ) {
    return this.shareService.update(id, updateShareLinkDto);
  }

  @Patch('share-links/:id/archive')
  @HttpCode(HttpStatus.NO_CONTENT)
  archive(@Param('id') id: string) {
    return this.shareService.archive(id);
  }

  @Delete('share-links/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.shareService.remove(id);
  }
}