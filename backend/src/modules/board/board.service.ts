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


  async create(createBoardDto: CreateBoardDto): Promise<Board> {    
    const board = new this.boardModel({
      ...createBoardDto,
      strokes: createBoardDto.strokes || [],
      status: createBoardDto.strokes && createBoardDto.strokes.length > 0 ? 'uploaded' : 'draft',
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
}