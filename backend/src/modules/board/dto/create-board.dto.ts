import { IsString, IsOptional, IsNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

class Point {
  x: number;
  y: number;
  timestamp: number;
}

class StrokeDto {
  @IsArray()
  points: Point[];

  @IsString()
  @IsOptional()
  color?: string;

  @IsOptional()
  thickness?: number;
}

export class CreateBoardDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  teacherName?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => StrokeDto)
  @IsOptional()
  strokes?: StrokeDto[];
}