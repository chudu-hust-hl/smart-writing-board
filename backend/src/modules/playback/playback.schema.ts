import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Playback extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Board', required: true })
  boardId: Types.ObjectId; // Liên kết đến bài giảng gốc

  @Prop({ type: Types.ObjectId, ref: 'ShareLink' })
  shareLinkId?: Types.ObjectId; // Nếu phát từ link chia sẻ

  @Prop()
  deviceInfo?: string; // Thông tin thiết bị (mobile, tablet, desktop)

  @Prop({ default: false })
  isOffline?: boolean; // Có xem offline không

  @Prop()
  durationWatched?: number; // Số giây đã xem video (nếu có)

  @Prop({ default: 'completed', enum: ['started', 'paused', 'completed'] })
  status: string; // Trạng thái xem playback
}

export const PlaybackSchema = SchemaFactory.createForClass(Playback);
