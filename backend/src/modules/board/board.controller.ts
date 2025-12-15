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
import { BoardService } from './board.service';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { AddStrokesDto } from './dto/add-strokes.dto';
import { UpdateVideoDto } from './dto/update-video.dto';
import { SyncOfflineDataDto } from './dto/sync-offline-data.dto';

@Controller('boards')
export class BoardController {
  constructor(private readonly boardService: BoardService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  create(@Body(ValidationPipe) createBoardDto: CreateBoardDto) {
    return this.boardService.create(createBoardDto);
  }

  @Get()
  findAll() {
    return this.boardService.findAll();
  }

  @Get('code/:shortCode')
  findByShortCode(@Param('shortCode') shortCode: string) {
    return this.boardService.findByShortCode(shortCode);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.boardService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body(ValidationPipe) updateBoardDto: UpdateBoardDto,
  ) {
    return this.boardService.update(id, updateBoardDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.boardService.remove(id);
  }

  @Post(':id/strokes')
  addStrokes(
    @Param('id') id: string,
    @Body(ValidationPipe) addStrokesDto: AddStrokesDto,
  ) {
    return this.boardService.addStrokes(id, addStrokesDto);
  }

  @Post(':id/video')
  updateVideo(
    @Param('id') id: string,
    @Body(ValidationPipe) updateVideoDto: UpdateVideoDto,
  ) {
    return this.boardService.updateVideo(id, updateVideoDto);
  }

  @Post('sync')
  syncOfflineData(@Body(ValidationPipe) syncOfflineDataDto: SyncOfflineDataDto) {
    return this.boardService.syncOfflineData(syncOfflineDataDto);
  }
}