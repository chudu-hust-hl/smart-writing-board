import { IsString, IsOptional, IsNumber, IsBoolean, IsEnum, IsNotEmpty } from 'class-validator';

export class CreatePlaybackDto {
  @IsString()
  @IsNotEmpty()
  boardId: string;

  @IsString()
  @IsOptional()
  shareLinkId?: string;

  @IsString()
  @IsOptional()
  deviceInfo?: string;

  @IsNumber()
  @IsOptional()
  durationWatched?: number;

  @IsBoolean()
  @IsOptional()
  isOffline?: boolean;

  @IsEnum(['started', 'paused', 'completed'])
  @IsOptional()
  status?: string;
}