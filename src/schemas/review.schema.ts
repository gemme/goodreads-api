import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ReviewDocument = Review & Document;

@Schema({ timestamps: true })
export class Review {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  user: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Book', required: true })
  book: Types.ObjectId;

  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop()
  title?: string;

  @Prop({ required: true })
  comment: string;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: [String], default: [] })
  likes: string[]; // ObjectIds of users who liked this review

  @Prop({ type: [String], default: [] })
  dislikes: string[]; // ObjectIds of users who disliked this review

  @Prop({ default: false })
  isSpoiler: boolean;

  @Prop()
  readDate?: Date;

  @Prop({ default: 'public' }) // public, friends, private
  visibility: string;
}

export const ReviewSchema = SchemaFactory.createForClass(Review);
