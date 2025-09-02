import {
  IsNotEmpty,
  IsString,
  IsArray,
  IsOptional,
  IsDateString,
  IsNumber,
  Min,
  IsUrl,
} from 'class-validator';

export class CreateBookDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsNotEmpty()
  author: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  authors?: string[];

  @IsString()
  @IsOptional()
  isbn?: string;

  @IsString()
  @IsOptional()
  isbn13?: string;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  genres?: string[];

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  publisher?: string;

  @IsDateString()
  @IsOptional()
  publicationDate?: string;

  @IsNumber()
  @Min(1)
  @IsOptional()
  pageCount?: number;

  @IsString()
  @IsOptional()
  language?: string;

  @IsUrl()
  @IsOptional()
  coverImage?: string;

  @IsOptional()
  additionalInfo?: any;
}
