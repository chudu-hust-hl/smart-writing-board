import { IsString, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { StrokeDto } from './add-strokes.dto';

export class SyncOfflineDataDto {
  @IsString()
  @IsNotEmpty()
  clientTempId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StrokeDto)
  strokes: StrokeDto[];
}