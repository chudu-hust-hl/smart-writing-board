import { IsString, IsNotEmpty } from 'class-validator';

export class UpdateVideoDto {
  @IsString()
  @IsNotEmpty()
  videoUrl: string;
}