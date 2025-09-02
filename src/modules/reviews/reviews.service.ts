import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Review, ReviewDocument } from '../../schemas/review.schema';
import { Book, BookDocument } from '../../schemas/book.schema';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectModel(Review.name) private reviewModel: Model<ReviewDocument>,
    @InjectModel(Book.name) private bookModel: Model<BookDocument>,
  ) {}

  async create(
    createReviewDto: CreateReviewDto,
    userId: string,
  ): Promise<Review> {
    const { bookId, ...reviewData } = createReviewDto;

    // Check if book exists
    const book = await this.bookModel.findById(bookId);
    if (!book || !book.isActive) {
      throw new NotFoundException('Book not found');
    }

    // Check if user already reviewed this book
    const existingReview = await this.reviewModel.findOne({
      user: userId,
      book: bookId,
      isActive: true,
    });

    if (existingReview) {
      throw new ForbiddenException('You have already reviewed this book');
    }

    // Create review
    const review = new this.reviewModel({
      ...reviewData,
      user: userId,
      book: bookId,
    });

    await review.save();

    // Update book rating
    await this.updateBookRating(bookId);

    return review.populate('user', 'firstName lastName email');
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    bookId?: string,
    userId?: string,
  ): Promise<Review[]> {
    const skip = (page - 1) * limit;
    const query: any = { isActive: true };

    if (bookId) query.book = bookId;
    if (userId) query.user = userId;

    return this.reviewModel
      .find(query)
      .populate('user', 'firstName lastName email')
      .populate('book', 'title author')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  async findOne(id: string): Promise<Review> {
    const review = await this.reviewModel
      .findById(id)
      .populate('user', 'firstName lastName email')
      .populate('book', 'title author');

    if (!review || !review.isActive) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async update(
    id: string,
    updateReviewDto: UpdateReviewDto,
    userId: string,
  ): Promise<Review> {
    const review = await this.reviewModel.findById(id);

    if (!review || !review.isActive) {
      throw new NotFoundException('Review not found');
    }

    // Check if user owns the review

    if ((review.user as any)?.toString() !== userId) {
      throw new ForbiddenException('You can only update your own reviews');
    }

    const updatedReview = await this.reviewModel
      .findByIdAndUpdate(id, updateReviewDto, { new: true })
      .populate('user', 'firstName lastName email')
      .populate('book', 'title author');

    if (!updatedReview) {
      throw new NotFoundException('Review not found');
    }

    // Update book rating if rating changed
    if (updateReviewDto.rating !== undefined) {

      await this.updateBookRating((review.book as any)?.toString());
    }

    return updatedReview;
  }

  async remove(id: string, userId: string): Promise<Review> {
    const review = await this.reviewModel.findById(id);

    if (!review || !review.isActive) {
      throw new NotFoundException('Review not found');
    }

    // Check if user owns the review

    if ((review.user as any)?.toString() !== userId) {
      throw new ForbiddenException('You can only delete your own reviews');
    }

    const deletedReview = await this.reviewModel.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true },
    );

    if (!deletedReview) {
      throw new NotFoundException('Review not found');
    }

    // Update book rating
    await this.updateBookRating((review.book as any)?.toString());

    return deletedReview;
  }

  async likeReview(id: string, userId: string): Promise<Review> {
    const review = await this.reviewModel.findById(id);

    if (!review || !review.isActive) {
      throw new NotFoundException('Review not found');
    }

    // Remove from dislikes if present
    review.dislikes = review.dislikes.filter((id) => id.toString() !== userId);

    // Add to likes if not already present

    if (!review.likes.includes(userId as any)) {
  
      review.likes.push(userId as any);
    }

    return review.save();
  }

  async dislikeReview(id: string, userId: string): Promise<Review> {
    const review = await this.reviewModel.findById(id);

    if (!review || !review.isActive) {
      throw new NotFoundException('Review not found');
    }

    // Remove from likes if present
    review.likes = review.likes.filter((id) => id.toString() !== userId);

    // Add to dislikes if not already present

    if (!review.dislikes.includes(userId as any)) {
  
      review.dislikes.push(userId as any);
    }

    return review.save();
  }

  private async updateBookRating(bookId: string): Promise<void> {
    const reviews = await this.reviewModel.find({
      book: bookId,
      isActive: true,
    });

    if (reviews.length === 0) {
      await this.bookModel.findByIdAndUpdate(bookId, {
        averageRating: 0,
        ratingsCount: 0,
      });
      return;
    }

    const totalRating = reviews.reduce((sum, review) => sum + review.rating, 0);
    const averageRating = totalRating / reviews.length;

    await this.bookModel.findByIdAndUpdate(bookId, {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal place
      ratingsCount: reviews.length,
    });
  }

  async getBookReviews(
    bookId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Review[]> {
    const skip = (page - 1) * limit;
    return this.reviewModel
      .find({ book: bookId, isActive: true })
      .populate('user', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }

  async getUserReviews(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<Review[]> {
    const skip = (page - 1) * limit;
    return this.reviewModel
      .find({ user: userId, isActive: true })
      .populate('book', 'title author averageRating')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 })
      .exec();
  }
}
