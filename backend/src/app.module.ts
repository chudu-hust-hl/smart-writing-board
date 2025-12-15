import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConfigModule } from '@nestjs/config';
import { BoardModule } from './modules/board/board.module';
import { ShareModule } from './modules/share/share.module';
import { PlaybackModule } from './modules/playback/player.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // available everywhere
      envFilePath: '.env',
    }),
    MongooseModule.forRoot(
      process.env.MONGO_URI || 'mongodb://admin:123456@localhost:27018/smartboard?authSource=admin'
    ),
    BoardModule,
    ShareModule,
    PlaybackModule,
  ],
})
export class AppModule {}
