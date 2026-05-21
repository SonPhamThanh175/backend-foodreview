import { IsString, IsNumber, IsOptional, Min, Max, IsArray, IsUrl } from 'class-validator';

export class CreateReviewDto {
  @IsString()
  restaurantId: string;

  @IsString()
  userId: string;

  @IsString()
  userName: string;

  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsString()
  content: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images?: string[];

  @IsString()
  @IsOptional()
  videoUrl?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];
}
