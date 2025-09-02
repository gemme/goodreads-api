import {
  IsString,
  IsNumber,
  Min,
  Max,
  IsOptional,
  IsDateString,
  IsBoolean,
  IsIn,
} from 'class-validator';

export class UpdateReviewDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  @IsOptional()
  rating?: number;

  @IsString()
  @IsOptional()
  title?: string;

  @IsString()
  @IsOptional()
  comment?: string;

  @IsBoolean()
  @IsOptional()
  isSpoiler?: boolean;

  @IsDateString()
  @IsOptional()
  readDate?: string;

  @IsString()
  @IsIn(['public', 'friends', 'private'])
  @IsOptional()
  visibility?: string;
}
