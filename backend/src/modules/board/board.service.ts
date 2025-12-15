import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Board } from './schemas/board.schema';
import { CreateBoardDto } from './dto/create-board.dto';
import { UpdateBoardDto } from './dto/update-board.dto';
import { AddStrokesDto } from './dto/add-strokes.dto';
import { UpdateVideoDto } from './dto/update-video.dto';
import { SyncOfflineDataDto } from './dto/sync-offline-data.dto';

@Injectable()
export class BoardService {
  constructor(
    @InjectModel(Board.name) private boardModel: Model<Board>,
  ) {}

  private generateShortCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  private async generateUniqueShortCode(): Promise<string> {
    let code = this.generateShortCode();
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const existing = await this.boardModel.findOne({ shortCode: code }).exec();
      if (!existing) {
        return code;
      }
      code = this.generateShortCode();
      attempts++;
    }

    throw new Error('Failed to generate unique short code');
  }

  async create(createBoardDto: CreateBoardDto): Promise<Board> {
    const shortCode = await this.generateUniqueShortCode();
    
    const board = new this.boardModel({
      ...createBoardDto,
      strokes: createBoardDto.strokes || [],
      status: createBoardDto.strokes && createBoardDto.strokes.length > 0 ? 'uploaded' : 'draft',
      shortCode,
    });
    
    return board.save();
  }

  async findAll(): Promise<Board[]> {
    return this.boardModel.find().exec();
  }

  async findOne(id: string): Promise<Board> {
    const board = await this.boardModel.findById(id).exec();
    if (!board) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
    return board;
  }

  async findByShortCode(shortCode: string): Promise<Board> {
    const board = await this.boardModel.findOne({ shortCode }).exec();
    if (!board) {
      throw new NotFoundException(`Board with short code ${shortCode} not found`);
    }
    return board;
  }

  async update(id: string, updateBoardDto: UpdateBoardDto): Promise<Board> {
    const board = await this.boardModel
      .findByIdAndUpdate(id, updateBoardDto, { new: true })
      .exec();
    if (!board) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
    return board;
  }

  async remove(id: string): Promise<void> {
    const result = await this.boardModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
  }

  async addStrokes(id: string, addStrokesDto: AddStrokesDto): Promise<Board> {
    const board = await this.findOne(id);
    board.strokes.push(...addStrokesDto.strokes);
    return board.save();
  }

  async updateVideo(id: string, updateVideoDto: UpdateVideoDto): Promise<Board> {
    const board = await this.boardModel
      .findByIdAndUpdate(
        id,
        { 
          videoUrl: updateVideoDto.videoUrl,
          status: 'uploaded'
        },
        { new: true }
      )
      .exec();
    if (!board) {
      throw new NotFoundException(`Board with ID ${id} not found`);
    }
    return board;
  }

  async syncOfflineData(syncOfflineDataDto: SyncOfflineDataDto): Promise<Board> {
    const shortCode = await this.generateUniqueShortCode();
    
    // Create a new board with the synced data
    const board = new this.boardModel({
      title: `Offline Board - ${syncOfflineDataDto.clientTempId}`,
      strokes: syncOfflineDataDto.strokes,
      status: 'draft',
      shortCode,
    });
    return board.save();
  }
}