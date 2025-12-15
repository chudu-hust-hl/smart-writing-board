import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  ValidationPipe,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { PlaybackService } from './playback.service';
import { CreatePlaybackDto } from './dto/create-playback.dto';
import { SyncPlaybackDto } from './dto/sync-playback.dto';

@Controller()
export class PlaybackController {
  constructor(private readonly playbackService: PlaybackService) {}

  // Playback endpoints
  @Get('playback')
  findAllPlaybacks() {
    return this.playbackService.findAll();
  }

  @Post('playback')
  @HttpCode(HttpStatus.CREATED)
  createPlayback(@Body(ValidationPipe) createPlaybackDto: CreatePlaybackDto) {
    return this.playbackService.create(createPlaybackDto);
  }

  @Post('playback/sync')
  syncOfflinePlaybacks(@Body(ValidationPipe) syncPlaybackDto: SyncPlaybackDto) {
    return this.playbackService.syncOfflinePlaybacks(syncPlaybackDto);
  }

  // Upload endpoints
  @Post('upload/video')
  @UseInterceptors(FileInterceptor('file'))
  async uploadVideo(@UploadedFile() file: any) {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }
    return this.playbackService.uploadVideo(file);
  }

  @Get('upload/video')
  getUploadStatus(@Query('fileId') fileId: string) {
    return this.playbackService.getUploadStatus(fileId);
  }

  // Analytics endpoint (bonus)
  @Get('playback/stats')
  getPlaybackStats() {
    return this.playbackService.getPlaybackStats();
  }
}