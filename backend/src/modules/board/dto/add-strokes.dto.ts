import { IsArray, IsString, IsNumber, ValidateNested, IsNotEmpty } from 'class-validator';
import { Type } from 'class-transformer';

export class PointDto {
  @IsNumber()
  x: number;

  @IsNumber()
  y: number;

  @IsNumber()
  timestamp: number;
}

export class StrokeDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => PointDto)
  points: PointDto[];

  @IsString()
  @IsNotEmpty()
  color: string;

  @IsNumber()
  thickness: number;
}

export class AddStrokesDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StrokeDto)
  strokes: StrokeDto[];
}