import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ShareController } from './share.controller';
import { ShareService } from './share.service';
import { ShareLink, ShareLinkSchema } from './share.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ShareLink.name, schema: ShareLinkSchema }]),
  ],
  controllers: [ShareController],
  providers: [ShareService],
  exports: [ShareService],
})
export class ShareModule {}