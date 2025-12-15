import { IsString, IsOptional, IsNotEmpty } from 'class-validator';

export class CreateShareLinkDto {
  @IsString()
  @IsNotEmpty()
  boardId: string;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  teacherName?: string;
}