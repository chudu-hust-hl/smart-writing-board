import { IsArray, ValidateNested, IsString, IsOptional, IsNumber, IsBoolean, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';

export class OfflinePlaybackDto {
  @IsString()
  boardId: string;

  @IsEnum(['started', 'paused', 'completed'])
  @IsOptional()
  status?: string;

  @IsNumber()
  @IsOptional()
  durationWatched?: number;

  @IsString()
  @IsOptional()
  deviceInfo?: string;

  @IsBoolean()
  @IsOptional()
  isOffline?: boolean;
}

export class SyncPlaybackDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => OfflinePlaybackDto)
  playbacks: OfflinePlaybackDto[];
}