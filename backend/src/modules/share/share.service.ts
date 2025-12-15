import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ShareLink } from './share.schema';
import { CreateShareLinkDto } from './dto/create-share-link.dto';
import { UpdateShareLinkDto } from './dto/update-share-link.dto';

@Injectable()
export class ShareService {
  constructor(
    @InjectModel(ShareLink.name) private shareLinkModel: Model<ShareLink>,
  ) {}

  private generateShortCode(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 6; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  async create(createShareLinkDto: CreateShareLinkDto): Promise<ShareLink> {
    let shortCode: string;
    let isUnique = false;
    
    // Generate unique short code
    while (!isUnique) {
      shortCode = this.generateShortCode();
      const existing = await this.shareLinkModel.findOne({ shortCode });
      if (!existing) {
        isUnique = true;
      }
    }

    const shareLink = new this.shareLinkModel({
      ...createShareLinkDto,
      shortCode,
      totalViews: 0,
      isArchived: false,
    });
    return shareLink.save();
  }

  async findAll(): Promise<ShareLink[]> {
    return this.shareLinkModel
      .find({ isArchived: { $ne: true } })
      .populate('boardId')
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<ShareLink> {
    const shareLink = await this.shareLinkModel
      .findById(id)
      .populate('boardId')
      .exec();
    if (!shareLink) {
      throw new NotFoundException(`ShareLink with ID ${id} not found`);
    }
    return shareLink;
  }

  async findByShortCode(shortCode: string): Promise<ShareLink> {
    const shareLink = await this.shareLinkModel
      .findOne({ shortCode, isArchived: { $ne: true } })
      .populate('boardId')
      .exec();
    if (!shareLink) {
      throw new NotFoundException(`ShareLink with code ${shortCode} not found or archived`);
    }
    return shareLink;
  }

  async update(id: string, updateShareLinkDto: UpdateShareLinkDto): Promise<ShareLink> {
    const shareLink = await this.shareLinkModel
      .findByIdAndUpdate(id, updateShareLinkDto, { new: true })
      .populate('boardId')
      .exec();
    if (!shareLink) {
      throw new NotFoundException(`ShareLink with ID ${id} not found`);
    }
    return shareLink;
  }

  async incrementViews(shortCode: string): Promise<ShareLink> {
    const shareLink = await this.shareLinkModel
      .findOneAndUpdate(
        { shortCode, isArchived: { $ne: true } },
        { $inc: { totalViews: 1 } },
        { new: true }
      )
      .populate('boardId')
      .exec();
    if (!shareLink) {
      throw new NotFoundException(`ShareLink with code ${shortCode} not found or archived`);
    }
    return shareLink;
  }

  async archive(id: string): Promise<void> {
    const result = await this.shareLinkModel
      .findByIdAndUpdate(id, { isArchived: true })
      .exec();
    if (!result) {
      throw new NotFoundException(`ShareLink with ID ${id} not found`);
    }
  }

  async remove(id: string): Promise<void> {
    const result = await this.shareLinkModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`ShareLink with ID ${id} not found`);
    }
  }

  // Analytics methods
  async getShareStats(): Promise<any> {
    const totalLinks = await this.shareLinkModel.countDocuments();
    const activeLinks = await this.shareLinkModel.countDocuments({ isArchived: { $ne: true } });
    const totalViews = await this.shareLinkModel.aggregate([
      { $group: { _id: null, total: { $sum: '$totalViews' } } }
    ]);

    return {
      totalLinks,
      activeLinks,
      totalViews: totalViews[0]?.total || 0,
    };
  }
}