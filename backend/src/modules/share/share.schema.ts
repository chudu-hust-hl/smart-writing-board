import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class ShareLink extends Document {
  @Prop({ type: Types.ObjectId, ref: 'Board', required: true })
  boardId: Types.ObjectId; // Liên kết tới bài giảng

  @Prop({ required: true, unique: true })
  shortCode: string; // Mã link rút gọn, ví dụ: "AB12CD"

  @Prop({ required: true })
  title: string; // Tiêu đề hiển thị

  @Prop()
  description?: string; // Mô tả ngắn nội dung bài giảng

  @Prop()
  teacherName?: string; // Tên giáo viên tạo link

  @Prop()
  thumbnailUrl?: string; // Ảnh preview (frame đầu video hoặc thumbnail)

  @Prop()
  videoUrl?: string; // Video bài giảng (EWS / Cloud)

  @Prop({ default: 0 })
  totalViews: number; // Tổng lượt xem

  @Prop({ default: false })
  isArchived?: boolean; // Đánh dấu nếu muốn ẩn link (tùy chọn)
}

export const ShareLinkSchema = SchemaFactory.createForClass(ShareLink);
