import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ _id: false })
export class Point {
  @Prop({ required: true }) x: number;
  @Prop({ required: true }) y: number;
  @Prop({ required: true }) timestamp: number;
}

@Schema({ _id: false })
export class Stroke {
  @Prop({ type: [Point], required: true })
  points: Point[];

  @Prop({ default: '#000000' })
  color: string;

  @Prop({ default: 2 })
  thickness: number;
}

@Schema({ timestamps: true })
export class Board extends Document {
  @Prop({ required: true })
  title: string;

  @Prop({ type: [Stroke], default: [] })
  strokes: Stroke[];

  @Prop()
  teacherName?: string;

  @Prop()
  videoUrl?: string; // URL trên EWS

  @Prop({ unique: true, sparse: true })
  shortCode?: string; // 6-character share code

  @Prop()
  thumbnailUrl?: string; // Thumbnail for preview

  @Prop({ default: 'draft', enum: ['draft', 'recorded', 'uploaded'] })
  status: string;
}

export const BoardSchema = SchemaFactory.createForClass(Board);
