import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Playback } from './playback.schema';
import { CreatePlaybackDto } from './dto/create-playback.dto';
import { SyncPlaybackDto } from './dto/sync-playback.dto';
import * as fs from 'fs';
import * as path from 'path';
import { promisify } from 'util';

const writeFile = promisify(fs.writeFile);
const mkdir = promisify(fs.mkdir);

@Injectable()
export class PlaybackService {
  private readonly uploadsPath = './uploads';

  constructor(
    @InjectModel(Playback.name) private playbackModel: Model<Playback>,
  ) {
    // Ensure uploads directory exists
    this.ensureUploadsDirectory();
  }

  private async ensureUploadsDirectory() {
    try {
      await mkdir(this.uploadsPath, { recursive: true });
    } catch (error) {
      console.error('Error creating uploads directory:', error);
    }
  }

  async create(createPlaybackDto: CreatePlaybackDto): Promise<Playback> {
    const playback = new this.playbackModel({
      ...createPlaybackDto,
      status: createPlaybackDto.status || 'started',
      isOffline: createPlaybackDto.isOffline || false,
    });
    return playback.save();
  }

  async findAll(): Promise<Playback[]> {
    return this.playbackModel
      .find()
      .populate('boardId')
      .populate('shareLinkId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async syncOfflinePlaybacks(syncPlaybackDto: SyncPlaybackDto): Promise<{ synced: number; errors: any[] }> {
    const results = { synced: 0, errors: [] };

    for (const playbackData of syncPlaybackDto.playbacks) {
      try {
        const playback = new this.playbackModel({
          ...playbackData,
          isOffline: true,
          status: playbackData.status || 'completed',
        });
        await playback.save();
        results.synced++;
      } catch (error) {
        results.errors.push({
          boardId: playbackData.boardId,
          error: error.message,
        });
      }
    }

    return results;
  }

  async uploadVideo(file: any): Promise<{ url: string; fileId: string }> {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    // Validate file type
    const allowedTypes = ['video/mp4', 'video/webm', 'video/avi', 'video/mov'];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new BadRequestException('Invalid file type. Only video files are allowed.');
    }

    // Generate unique filename
    const fileId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const fileExtension = path.extname(file.originalname);
    const fileName = `${fileId}${fileExtension}`;
    const filePath = path.join(this.uploadsPath, fileName);

    try {
      // Save file to disk
      await writeFile(filePath, file.buffer);

      return {
        url: `/uploads/${fileName}`,
        fileId: fileId,
      };
    } catch (error) {
      throw new BadRequestException('Failed to save file');
    }
  }

  async getUploadStatus(fileId: string): Promise<{ status: string; url?: string }> {
    if (!fileId) {
      throw new BadRequestException('File ID is required');
    }

    // Check if file exists in uploads directory
    const files = fs.readdirSync(this.uploadsPath);
    const file = files.find(f => f.startsWith(fileId));

    if (file) {
      return {
        status: 'completed',
        url: `/uploads/${file}`,
      };
    }

    return {
      status: 'not_found',
    };
  }

  // Analytics methods
  async getPlaybackStats(): Promise<any> {
    const totalPlaybacks = await this.playbackModel.countDocuments();
    const offlinePlaybacks = await this.playbackModel.countDocuments({ isOffline: true });
    const completedPlaybacks = await this.playbackModel.countDocuments({ status: 'completed' });

    return {
      total: totalPlaybacks,
      offline: offlinePlaybacks,
      completed: completedPlaybacks,
      onlinePercentage: totalPlaybacks > 0 ? ((totalPlaybacks - offlinePlaybacks) / totalPlaybacks * 100).toFixed(2) : 0,
    };
  }
}