import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BookDocument = Book & Document;

@Schema({ timestamps: true })
export class Book {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  author: string;

  @Prop({ type: [String] })
  authors?: string[];

  @Prop()
  isbn?: string;

  @Prop()
  isbn13?: string;

  @Prop({ type: [String], default: [] })
  genres: string[];

  @Prop()
  description?: string;

  @Prop()
  publisher?: string;

  @Prop()
  publicationDate?: Date;

  @Prop()
  pageCount?: number;

  @Prop()
  language?: string;

  @Prop()
  coverImage?: string;

  @Prop({ default: 0 })
  averageRating: number;

  @Prop({ default: 0 })
  ratingsCount: number;

  @Prop({ type: [String], default: [] })
  reviews: string[]; // ObjectIds of reviews

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object })
  additionalInfo?: any; // For any extra book metadata
}

export const BookSchema = SchemaFactory.createForClass(Book);
