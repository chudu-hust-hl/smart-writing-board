import { IsString, IsOptional } from 'class-validator';

export class UpdateShareLinkDto {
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